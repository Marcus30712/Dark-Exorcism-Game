/* v0.80 타격 연출: 때리는 순간과 쓰러뜨리는 순간 (설계 docs/superpowers/specs/2026-12-29-hit-feel-design.md)
   보이고 들리는 것과 판이 흐르는 빠르기만 바꾼다. 피해 · 자리 · 게임 난수는 건드리지 않는다: hurt와 kill이 알려 주면(hfHit · hfFall)
   HF에 적어 두고, render가 읽어 그린다. HF.t는 보이는 것의 시계(초)로 frame()이 장면마다 부르는 hfPace만 돌린다 */
const HFK = {
  squash: 0.24, // 납작해졌다 돌아오는 시간(초)
  still: 0.1, // 그 가운데 맞은 자리에서 떠는 시간
  gap: [0.12, 0.3, 0.6], // 다시 찌그러지기까지: 작은 괴물 · 엘리트 · 보스. 늘 맞는 몸이 젤리처럼 흔들리지 않게
  stop: [0.05, 0.07], // 온 화면이 멈추는 시간: 한 번에 여섯 이상 · 강적의 급소
  stopGap: [0.5, 1.3], // 그 사이: 한가할 때 · 붐빌 때
  busy: [12, 40], // 최근에 맞은 수의 문턱(1초에 48 · 160번쯤). 붐빌수록 덜 그린다: 다 그리면 빛과 숫자가 퇴마사를 덮는다
  spark: [[5, 12], [2, 6], [0, 3]], // 불꽃의 수 [보통, 급소]: 한가할 때 · 붐빌 때 · 난전
  sparks: [160, 90, 40], // 한꺼번에 떠 있는 불꽃
  light: [6, 3, 2], // 별과 물결을 한 번에 그리는 수(난전에서는 강적의 것만)
  apart: 30, // 별과 별 사이(칸)
  pop: [6, 3, 3], // 튀는 숫자의 수
  kick: 0.2, // 화면이 밀리는 사이(초)
  // 마무리 한 방. 둘씩인 것은 [엘리트, 보스]
  fin: {
    hold: 0.13, // 온 화면이 멈추고 흑백인 시간
    inv: 0.034, // 그 가운데 처음, 뒤집힌 빛깔(두 장면)
    slow: [0.52, 0.75], // 느린 화면에서 제 빠르기로 돌아오는 시간
    pace: 0.25, // 가장 느린 때의 빠르기
    zoom: [0.06, 0.1], // 당겨 보기
    r: [105, 170], // 큰 물결이 퍼지는 넓이
    ring: 0.55, // 큰 물결이 퍼지는 시간
    gap: 5, // 엘리트의 마무리는 이만큼에 한 번(초). 그 사이에는 물결만
    see: 0.6 // 쓰러뜨린 직후에 뜨는 창은 이때까지 기다린다: 마무리를 가리지 않게
  }
};
let HF = null;
const hfLv = () => (meta.set.hit === 'off' ? 0 : meta.set.hit === 'soft' ? 1 : 2); // 설정 「타격 연출」: 끔 · 약하게 · 켬
/* 지금 판의 것. 새 판이면 새로 만든다 */
function hfGet() {
  if (!HF || HF.g !== G) HF = {g: G, t: 0, load: 0, loadT: 0, step: -1, many: 0, stopT: -9, hold: 0, kickT: -9, kx: 0, ky: 0, sp: [], li: [], pops: [], big: [], fin: null, rt: 0, finT: -9, seed: 4242};
  return HF;
}
/* 보기만 하는 것의 난수: 게임의 것(rand · vrand)을 쓰면 켜고 끌 때 싸움이 달라진다 */
function hfRnd(a, c) {
  HF.seed = (HF.seed * 16807) % 2147483647;
  return a + (HF.seed / 2147483647) * (c - a);
}
const hfSeen = (e, m = 20) => Math.abs(e.x - G.P.x) < W / 2 + m && Math.abs(e.y - G.P.y) < H / 2 + m; // 화면 안인가
const hfTall = e => (e.boss ? 54 : e.elite ? 26 : 12) * (e.boss ? 1 : entK(e)); // 몸의 키(어림). 불꽃과 번쩍임은 그 가운데에서
/* 괴물이 맞았다(hurt의 끝). crit: 급소, dot: 불 · 독처럼 저절로 닳는 피해, num: 방금 띄운 피해 숫자 */
function hfHit(e, crit, dot, num) {
  const lv = hfLv();
  if (!lv || dot || e.prop) return;
  const F = hfGet(),
    P = G.P,
    kind = e.boss ? 2 : e.elite ? 1 : 0,
    strong = crit && kind > 0;
  F.load = F.load * Math.exp(-4 * Math.max(0, G.time - F.loadT)) + 1;
  F.loadT = G.time;
  F.many = F.step === G.time ? F.many + 1 : 1;
  F.step = G.time;
  const busy = F.load < HFK.busy[0] ? 0 : F.load < HFK.busy[1] ? 1 : 2;
  // 찌그러짐: 보스는 급소일 때만, 조금
  if ((kind < 2 || crit) && !(e.hq && F.t - e.hq.t < HFK.gap[kind])) e.hq = {t: F.t, k: kind === 2 ? 0.16 : kind ? (crit ? 0.71 : 0.47) : crit ? 1.15 : 0.95, x: e.x, y: e.y};
  if (!hfSeen(e)) return;
  // 온 화면 멈칫: 큰 한 방에만. 자주 멈추면 끊겨 보이고, 화면 밖의 것에 멈추면 까닭을 알 수 없다
  if (lv > 1 && (strong || (!busy && F.many === 6)) && F.t - F.stopT > HFK.stopGap[busy ? 1 : 0]) {
    F.stopT = F.t;
    F.hold = HFK.stop[strong ? 1 : 0];
  }
  const a = Math.atan2(e.y - P.y, e.x - P.x),
    y = e.y - hfTall(e) * 0.5;
  if (crit) {
    if (!LOW) sfx('i_thud', e.x); // 낮은 「쿵」을 하나 더 겹친다. 절약 모드는 소리 자리가 여덟뿐이라 무기의 소리를 밀어낸다
    // 급소: 튀는 숫자, 때린 쪽으로 밀리는 화면, 별 모양 번쩍임과 물결
    if (num && (F.pops = F.pops.filter(t => F.t - t < num.max)).length < HFK.pop[busy]) F.pops.push(((num.pop = 1), F.t)); // 튀어 오른 때만 적는다: 숫자가 통째로 치워져도 자리가 막히지 않게
    if (lv > 1 && meta.set.shake && (busy < 2 || strong) && F.t - F.kickT > HFK.kick) {
      const v = strong ? 2.2 : 1.3;
      F.kickT = F.t;
      F.kx += Math.cos(a) * v;
      F.ky += Math.sin(a) * v;
      const over = Math.hypot(F.kx, F.ky) / 3;
      if (over > 1) (F.kx /= over), (F.ky /= over);
    }
    if (!LOW && (busy < 2 || strong) && F.li.length < HFK.light[busy] && !F.li.some(q => Math.hypot(q.x - e.x, q.y - y) < HFK.apart)) {
      const k = [];
      for (let i = 0; i < 14; i++) k.push(i % 2 ? hfRnd(0.26, 0.36) : hfRnd(0.7, 1.25)); // 꼭짓점 일곱: 십자나 다섯 꼭짓점의 별이 되지 않게
      F.li.push({x: e.x - Math.cos(a) * 3, y, r: (strong ? 28 : 19) * (busy ? 0.72 : 1), t: 0, m: 0.2, star: lv > 1 && meta.set.flash, k, a0: hfRnd(0, 1)});
    }
  }
  if (LOW) return;
  // 불꽃: 때린 쪽으로
  const n = HFK.spark[busy][crit ? 1 : 0];
  for (let i = lv > 1 ? n : Math.ceil(n / 2); i > 0 && F.sp.length < HFK.sparks[busy]; i--) {
    const g = a + hfRnd(-0.75, 0.75),
      v = hfRnd(90, crit ? 280 : 190);
    F.sp.push({
      x: e.x + hfRnd(-3, 3),
      y: y + hfRnd(-3, 3),
      vx: Math.cos(g) * v,
      vy: Math.sin(g) * v,
      t: 0,
      m: hfRnd(0.12, crit ? 0.32 : 0.22),
      c: ['#ffffff', '#ffe28a', '#ff9a3c'][i % 3]
    });
  }
}
/* 엘리트나 보스가 쓰러졌다(kill에서 dead가 된 뒤, 방 보스는 sideDown에서). small: 물결만(몰아내기만 한 오를라).
   무엇이든 보였으면 e.hfin: 보스가 쓰러질 때의 하얀 번쩍임을 대신한다 */
function hfFall(e, small) {
  const lv = hfLv();
  if (!lv || e.prop || e.clone || e.evt || !(e.boss || e.elite) || !hfSeen(e, 0)) return;
  const F = hfGet(),
    K = HFK.fin,
    big = e.boss ? 1 : 0,
    y = e.y - hfTall(e) * 0.45,
    full = lv > 1 && !small && (big || F.rt - F.finT > K.gap); // 5초 규칙이 보스의 마무리 도중에 쓰러진 엘리트도 거른다
  e.hfin = true;
  sfx('i_finish', e.x, !!big);
  F.big.push({x: e.x, y, r: K.r[big], t: full ? -0.1 : 0});
  for (let i = LOW ? 0 : (big ? 46 : 26) / (lv > 1 ? 1 : 2); i > 0; i--) {
    const g = hfRnd(0, TAU),
      v = hfRnd(60, big ? 260 : 190);
    F.sp.push({x: e.x, y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, t: 0, m: hfRnd(0.25, 0.6), c: i % 3 ? '#ffd76a' : '#ffffff'});
  }
  if (!full) return;
  F.finT = F.rt;
  F.hold = 0;
  F.fin = {e, x: e.x, y, t: 0, big, slow: K.slow[big]};
}
/* 지금 보여 주는 마무리 */
const hfFin = () => (HF && G && HF.g === G && hfLv() > 1 ? HF.fin : null);
/* 온 화면이 멈춘 흑백의 순간인가: 이때는 별 · 불꽃 · 피해 숫자를 그리지 않는다. 그 빛에 실루엣이 묻힌다 */
const hfStill = () => !!hfFin() && HF.fin.t < HFK.fin.hold;
/* 쓰러뜨린 직후에 뜨는 창이 기다릴 시간(초) */
const hfWait = () => (hfFin() ? Math.max(0, HFK.fin.see - HF.fin.t) : 0);
/* 당겨 보기: 쓰러진 자리를 가운데 두고 키운다(viewTurn이 읽는 모양) */
function hfView() {
  const N = hfFin();
  if (!N || !meta.set.shake || (G.hid && HID[G.hid.k].roll)) return null; // 기우는 배: 기울기가 0이 되는 순간 그림이 뛴다
  const K = HFK.fin,
    z = 1 + K.zoom[N.big] * clamp(1 - (N.t - 0.05) / (K.hold + N.slow - 0.05), 0, 1),
    k = S * DPR;
  return {c: z, s: 0, x: clamp(N.x - RCX, 0, W) * k, y: clamp(N.y - RCY, 0, H) * k}; // 가운데가 화면 밖이면 그 가장자리에 그리지 않은 띠가 남는다
}
/* 흑백 한 장면: 멈춘 동안 쓰러진 몸을 하얗게 그리고, 둘레에 빛살을 뒤집어 칠한 뒤, 캔버스에 CSS 필터를 건다(점마다 셈하지 않아 가볍다).
   render의 끝에서 장면마다 부른다: 때가 지났거나, 판이 끝났거나, 설정을 껐으면 여기서 풀린다 */
let hfFilt = '';
function hfFilter(f) {
  if (f !== hfFilt) cvs.style.filter = hfFilt = f;
}
function hfInk() {
  const N = hfFin(),
    hold = hfStill(),
    bw = hold && meta.set.flash;
  if (hold) {
    b.save();
    b.translate(-RCX, -RCY);
    hfBody(N);
    if (bw) {
      b.globalCompositeOperation = 'difference';
      b.fillStyle = '#fff';
      b.beginPath();
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * TAU + Math.sin(i * 7.3) * 0.09,
          w = 0.016 + 0.05 * Math.abs(Math.sin(i * 3.1)),
          r = (N.big ? 84 : 50) + 22 * Math.sin(i * 5.7);
        b.moveTo(N.x + Math.cos(a) * r, N.y + Math.sin(a) * r);
        b.lineTo(N.x + Math.cos(a - w) * (W + H), N.y + Math.sin(a - w) * (W + H));
        b.lineTo(N.x + Math.cos(a + w) * (W + H), N.y + Math.sin(a + w) * (W + H));
        b.closePath();
      }
      b.fill();
      b.globalCompositeOperation = 'source-over';
    }
    b.restore();
  }
  hfFilter(!bw ? '' : `grayscale(1) brightness(1.12) contrast(18)${N.t < HFK.fin.inv ? ' invert(1)' : ''} sepia(1) brightness(0.94)`);
}
/* 쓰러진 순간의 몸. 판에서는 이미 치워졌으므로 여기서 그린다 */
function hfBody(N) {
  const e = N.e,
    was = e.flash;
  e.flash = 1;
  if (e.boss && B4_KIND.has(e.kind)) drawB4(e);
  else {
    const s = ESPR2[e.spr2 || e.kind] ? ESPR2[e.spr2 || e.kind][eliteFrame(e)] : ESPR[e.spr] || ESPR[e.kind],
      big = BIGEL.has(e.kind);
    drawSpr(s, e.x + (Math.floor(N.t * 60) % 2 ? 1 : -1), e.y, e.left && !big ? e.vx > 0 : e.vx < 0, true, big ? 1 : e.sc * entK(e));
  }
  e.flash = was;
}
/* 맞은 괴물의 몸: 납작해졌다 돌아온다. 가로 · 세로 배율과 그릴 자리(발). 제 모양이면 null */
const HF_SQ = Array.from({length: 33}, (_, i) => Math.cos((i / 32) * Math.PI * 1.75) * Math.pow(1 - i / 32, 1.3) * 0.5); // 한 장면에 수십 마리라 미리 셈해 둔다
function hfPose(e) {
  const q = e.hq,
    F = HF;
  if (!q || !F || F.g !== G || !hfLv()) return null;
  const t = F.t - q.t,
    u = t / HFK.squash;
  if (!(u >= 0 && u < 1)) {
    if (!e.elite && !e.boss) e.hq = null; // 끝난 것은 다시 묻지 않는다(강적은 다음까지의 간격을 재느라 남긴다)
    return null;
  }
  const s = HF_SQ[(u * 32) | 0] * q.k,
    still = t < HFK.still && !e.boss && Math.hypot(e.x - q.x, e.y - q.y) < 10; // 달려드는 엘리트가 맞은 자리에 남아 보이면 엉뚱한 데서 부딪힌다
  return {
    sx: 1 + s,
    sy: 1 - s * 0.8,
    x: still ? q.x + (Math.floor(F.t * 60 + 0.5) % 2 ? 1.2 : -1.2) * Math.min(1, q.k) : e.x,
    y: still ? q.y : e.y
  };
}
/* 맞아서 하얗게 번쩍임(때는 e.whT: flT는 제10막의 불 엘리트가 쓴다). 강적은 쉴 새 없이 맞아, 그때마다 번쩍이면 모습이 보이지 않는다: 방 보스는 0.4초(v0.77), 엘리트와 보스는 0.32초에 한 번(끔이면 맞을 때마다) */
function hitFlash(e, t) {
  if (e.keep) return; // v0.84 화면을 덮는 거인의 갑옷은 하얗게 번쩍이지 않는다(쓰러뜨릴 수 없으니 맞은 티도 덜 낸다)
  const gap = e.side ? 0.4 : hfLv() && (e.boss || e.elite) ? 0.32 : 0;
  if (gap && G.time < (e.whT || 0)) return;
  e.flash = t;
  if (gap) e.whT = G.time + gap;
}
/* 이 장면에 판이 흐를 몫(0~1). 판의 걸음(1/60초)과 차례는 그대로이고 몇 걸음 갈지만 바뀐다 */
function hfPace(dt) {
  if (!G || !hfLv()) return 1;
  const F = hfGet();
  const N = F.fin,
    K = HFK.fin;
  let p = 1;
  F.rt += dt;
  for (const q of F.big) q.t += dt;
  if (F.big.length) F.big = F.big.filter(q => q.t < K.ring);
  if (N) {
    N.t += dt;
    const v = (N.t - K.hold) / N.slow;
    p = v < 0 ? 0 : K.pace + (1 - K.pace) * Math.min(1, v) ** 2;
    if (v >= 1) F.fin = null;
    F.hold = 0; // 마무리 도중의 급소가 적어 둔 멈칫을, 느린 화면이 풀린 뒤에 쓰지 않는다
    dt *= Math.max(p, 0.35); // 불꽃도 함께 느려진다. 큰 물결은 진짜 시간으로
  } else if (F.hold > 0) {
    p = 0;
    F.hold = F.hold - dt > 1e-6 ? F.hold - dt : 0;
  }
  F.t += dt;
  for (const q of F.sp) {
    q.t += dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.vx *= 1 - 5 * dt;
    q.vy = q.vy * (1 - 5 * dt) + 120 * dt;
  }
  if (F.sp.length) F.sp = F.sp.filter(q => q.t < q.m);
  for (const q of F.li) q.t += dt;
  if (F.li.length) F.li = F.li.filter(q => q.t < q.m);
  if (F.kx || F.ky) {
    const v = Math.exp(-16 * dt);
    F.kx = Math.abs(F.kx * v) < 0.05 ? 0 : F.kx * v;
    F.ky = Math.abs(F.ky * v) < 0.05 ? 0 : F.ky * v;
  }
  return p;
}
/* 베는 자국: 꼬리에서 머리까지 [각, 바깥 반지름, 안 반지름]. 앞이 두껍고 두 끝이 뾰족한 초승달이 휘두른 쪽으로 지나간다.
   옆으로 베는 것은 위에서 아래로, 한 바퀴는 손이 도는 쪽으로(13c의 spin: 오른쪽을 보면 시계 반대쪽). u = 지나온 때(0~1) */
function hfMoon(f, u, face, th = 0.4, R0 = 0.99) {
  const whole = f.half > 2.5,
    s = whole ? (face < 0 ? 1 : -1) : Math.cos(f.a) >= -1e-9 ? 1 : -1,
    half = whole ? Math.PI : f.half * 1.12,
    from = whole ? (face < 0 ? Math.PI - HM_REST : HM_REST) : f.a - half * s,
    head = clamp(u * 2.1, 0, 1),
    tail = clamp(u * 2.1 - 0.95, 0, 1),
    n = whole ? 40 : 18,
    out = [];
  if (head - tail < 0.01) return out;
  for (let i = 0; i <= n; i++) {
    const v = i / n,
      w = f.r * th * (whole ? 0.5 : 1) * Math.sin(Math.PI * Math.pow(v, 1.7));
    out.push([from + 2 * half * s * (tail + (head - tail) * v), f.r * R0, f.r * R0 - w]);
  }
  return out;
}
function hfSlash(f, k) {
  const u = 1 - k,
    fade = (f.half > 2.5 ? 0.8 : 1) * (1 - u * u);
  for (const [th, R0, col, al] of [
    [0.4, 0.99, f.col || '#86b4d0', 0.6],
    [0.24, 0.96, f.col ? '#fff0cc' : '#f2faff', 0.95]
  ]) {
    const L = hfMoon(f, u, G.P.face, th, R0);
    if (!L.length) continue;
    b.globalAlpha = al * fade;
    b.fillStyle = col;
    b.beginPath();
    for (const [z, r] of L) b.lineTo(f.x + Math.cos(z) * r, f.y - 3 + Math.sin(z) * r * 0.92);
    for (let i = L.length - 1; i >= 0; i--) b.lineTo(f.x + Math.cos(L[i][0]) * L[i][2], f.y - 3 + Math.sin(L[i][0]) * L[i][2] * 0.92);
    b.fill();
  }
  b.globalAlpha = 1;
}
/* 튀는 급소 숫자: 1.9배로 하얗게 나타나 0.08초에 제 크기의 금빛이 된다 */
function hfNum(f, k) {
  const u = 1 - k,
    z = u < 0.16 ? 1.9 - 0.9 * (u / 0.16) : 1;
  b.save();
  b.globalAlpha = clamp(k * 2.4, 0, 1);
  b.translate(R(f.x), R(f.y) - 3);
  b.scale(z, z);
  b.font = '13px Silkscreen, monospace';
  b.textAlign = 'center';
  b.fillStyle = '#1a0608';
  for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) b.fillText(f.v, x, y);
  b.fillStyle = u < 0.12 ? '#ffffff' : '#ffb02e';
  b.fillText(f.v, 0, 0);
  b.restore();
}
/* 번지는 빛: 한 번만 만들어 늘려 쓴다 */
let hfGlowSpr = null;
function hfGlow(x, y, r, al) {
  if (!hfGlowSpr) {
    hfGlowSpr = document.createElement('canvas');
    hfGlowSpr.width = hfGlowSpr.height = 64;
    const c = hfGlowSpr.getContext('2d'),
      g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,240,190,1)');
    g.addColorStop(1, 'rgba(255,190,90,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  }
  b.globalCompositeOperation = 'lighter';
  b.globalAlpha = al;
  b.drawImage(hfGlowSpr, x - r, y - r, r * 2, r * 2);
  b.globalCompositeOperation = 'source-over';
  b.globalAlpha = 1;
}
function hfRing(x, y, r, w, al, col) {
  b.globalAlpha = al;
  b.strokeStyle = col;
  b.lineWidth = w;
  b.beginPath();
  b.ellipse(x, y, r, r * 0.82, 0, 0, TAU);
  b.stroke();
}
/* 괴물 탄이 이 둘레에 있는가: 있으면 번쩍이지 않는다. 밝은 빛 위에서는 탄이 묻힌다 */
const hfShot = (x, y, r) => G.ebul.some(q => Math.abs(q.x - x) < r && Math.abs(q.y - y) < r);
const HF_COL = ['#ffffff', '#ffe28a', '#ff9a3c', '#ffd76a']; // 불꽃의 빛깔
/* 별 · 물결 · 불꽃. 밤 어둠보다 위, 보스 경고 · 피해 숫자 · 괴물 탄보다 아래에 그린다(render) */
function hfDraw() {
  if (!HF || HF.g !== G || !hfLv() || hfStill()) return;
  for (const q of HF.big) {
    if (q.t < 0) continue;
    const u = q.t / HFK.fin.ring,
      r = q.r * Math.sqrt(u);
    hfGlow(q.x, q.y, q.r * 0.88, (hfShot(q.x, q.y, q.r * 0.88) ? 0.25 : 0.7) * (1 - u));
    hfRing(q.x, q.y, r, 7 * (1 - u) + 0.6, 1 - u, '#fff6d8');
    hfRing(q.x, q.y, r * 0.72, 3 * (1 - u) + 0.4, 0.7 * (1 - u), '#ffcf6a');
  }
  for (const q of HF.li) {
    const u = q.t / q.m,
      star = q.star && !hfShot(q.x, q.y, q.r * 1.5);
    if (star) hfGlow(q.x, q.y, q.r * 1.5, 0.75 * (1 - u));
    if (q.t > 0.03) hfRing(q.x, q.y, q.r * (0.62 + 0.62 * Math.sqrt(u)), 2.6 * (1 - u) + 0.4, 0.85 * (1 - u), '#fff2c4');
    if (!star || q.t > 0.07) continue;
    b.globalAlpha = q.t < 0.05 ? 1 : 0.6;
    for (const [z, c] of [[1, '#ffb64a'], [0.72, '#ffffff']]) {
      b.fillStyle = c;
      b.beginPath();
      q.k.forEach((v, i) => {
        const g = q.a0 + (i / 14) * TAU,
          h = q.r * 0.66 * v * z * (0.8 + 4 * q.t);
        b.lineTo(q.x + Math.cos(g) * h, q.y + Math.sin(g) * h);
      });
      b.fill();
    }
  }
  // 불꽃: 네모를 이은 짧은 줄. 나이가 들면 가늘어지고, 끝에는 점만 남는다(선으로 그으면 두 배 느리다)
  if (HF.sp.length) b.globalAlpha = 1;
  for (const c of HF.sp.length ? HF_COL : []) {
    b.fillStyle = c;
    for (const q of HF.sp) {
      if (q.c !== c) continue;
      const u = q.t / q.m,
        z = u < 0.4 ? 2 : 1;
      for (let i = u < 0.75 ? 3 : 0; i >= 0; i--) b.fillRect(R(q.x - q.vx * 0.0133 * i), R(q.y - q.vy * 0.0133 * i), z, z);
    }
  }
  b.globalAlpha = 1;
}
