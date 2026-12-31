/* ======================= v0.83 빙하의 틈 (제7막 뒤) =======================
   설계: docs/superpowers/specs/2026-12-28-side-acts-design.md · 출처: 안데르센 「얼음 처녀」(1861)
   눈처럼 흰 긴 머리, 깊은 호수 빛의 망토, 타고 다니는 가는 전나무 가지, 푸른 유리 같은 얼음 속에 선 채로 얼어 있는 사냥꾼과 여인은 동화의 글 그대로다. 글에 없는 관은 그리지 않는다.
   멈춰 서면 서리가 낀다. 2초면 얼어붙고, 움직이면 녹는다. 머리 위에서 고드름이 떨어져 기둥처럼 박힌다.
   처녀는 가지를 타고 곧장 미끄러져 온다 → 고드름 기둥을 사이에 두면 들이받고 금이 간다(v0.83에 더한 요령) */
const IM = {
  full: 2, // 가만히 서 있으면 서리가 가득 차는 데
  melt: 0.9, // 움직이면 다 녹는 데
  calm: 1.5, // 들어선 뒤와 얼음이 깨진 뒤, 서리가 끼지 않는 동안
  ice: 1.2, // 얼어 있는 시간 · 그때 잃는 체력(최대 체력)
  hit: 0.15,
  first: 2.2, // 고드름: 처음 떨어지는 때 · 그 뒤의 틈 · 예고 · 맞는 넓이
  drop: 3.4,
  cue: 1,
  r: 17,
  pil: 9, // 기둥이 서 있는 시간: 저절로 떨어진 것 · 처녀가 부른 것
  call: 5,
  old: 1.5, // 사라지기 전에 금이 가 있는 동안
  max: 6,
  apart: 30, // 기둥끼리 이만큼은 떨어진다: 사이로 늘 빠져나갈 수 있게
  body: 9, // 기둥의 굵기. 나와 졸개는 비켜 돈다
  aim: 0.4, // 미끄럼: 줄이 나를 따라오는 동안 · 멎은 뒤 기다리는 시간 · 빠르기 · 길이 · 너비
  slide: 0.75,
  v: 330,
  len: 300,
  w: 22,
  bump: 14, // 줄에서 이만큼 안에 선 기둥에 부딪힌다
  crash: 0.09, // 들이받으면 잃는 체력 · 비틀거리는 시간
  stun: 1.2,
  next: 0.5, // 이어 미끄러지는 틈 · 이어 부는 숨의 틈
  blow: 0.6,
  chill: 0.35, // 눈송이에 맞으면 더 끼는 서리
  far: [58, 104, 44, 92], // 나에게서 떨어져 맴도는 거리: 옆으로 적어도 · 많아야, 위아래로 적어도 · 많아야(화면에 몸이 다 보이는 만큼)
  sec: 24,
  cap: 0.015,
  mobs: 2.6,
  cd: 1, // 공격을 마치고 쉬는 시간(난이도의 G.mods.bossCd를 곱함) · 체력이 절반 아래일 때
  cd2: 0.65
};
function riftStart(h) {
  h.fr = 0; // 서리가 낀 만큼(0~1)
  h.calm = IM.calm;
  h.dp = IM.first;
  h.S = []; // 고드름 기둥 {x, y, t0 박힌 때, t 남은 시간}
  h.I = []; // 떨어지는 고드름 {w 예고}
  h.F = []; // 처녀가 뿜은 눈송이
  h.X = []; // 부서지는 얼음의 그림
  h.D = [];
  G.P.iceT = 0;
  riftPillar(h, -52, -36, IM.pil);
  riftPillar(h, 48, 30, IM.pil);
  h.boss = sideSpawn('maiden', 0, -HID.rift.hh + 48, IM.sec, {cap: IM.cap, cd: 1.3, turn: 3, at: 0, pose: 0, stun: 0, sl: null});
}
/* 기둥을 세운다. 이미 선 것과 가까우면 세우지 않는다. 여섯이 넘으면 가장 오래된 것이 무너진다(처녀가 들이받을 것은 남긴다) */
function riftPillar(h, x, y, t) {
  if (h.S.some(q => Math.hypot(q.x - x, q.y - y) < IM.apart)) return;
  if (h.S.length >= IM.max) riftBreak(h, h.S.find(q => !q.hold) || h.S[0], 'melt');
  h.S.push({x, y, t0: G.time, t});
}
function riftBreak(h, q, k) {
  h.S = h.S.filter(p => p !== q);
  h.X.push({k, x: q.x, y: q.y, t0: G.time});
}
/* 고드름 하나가 떨어진다: 예고 동그라미가 끝나면 맞고, 그 자리에 기둥이 선다 */
function riftDrop(h, x, y, life, o) {
  const {hw, hh} = HID.rift;
  warn({x: clamp(x, 12 - hw, hw - 12), y: clamp(y, 14 - hh, hh - 6), r: IM.r, t: IM.cue, dmg: bdmg(), col: '#8fd8f0', ...o, on2: w => {
    if (h.done) return;
    riftPillar(h, w.x, w.y, life);
    h.X.push({k: 'snow', x: w.x, y: w.y, t0: G.time});
    sfx('x_icicle', w.x);
  }});
  h.I.push({w: G.warns[G.warns.length - 1]});
}
/* 서리: 움직이려 하지 않으면 낀다(벽이나 기둥에 막힌 제자리걸음은 움직이는 것) */
function riftFrost(h, dt) {
  const P = G.P;
  if (P.iceT > 0) {
    P.moving = false;
    P.iframe = Math.max(P.iframe, P.iceT, 0.3); // 얼어 있는 동안은 얼음이 막아 준다: 한꺼번에 쓰러지지 않게
    h.fr = 1;
    if ((P.iceT -= dt) > 0) return;
    P.iceT = h.fr = 0;
    h.calm = IM.calm;
    h.X.push({k: 'thaw', x: P.x, y: P.y, t0: G.time});
    sfx('x_thaw', P.x);
    return;
  }
  h.calm = Math.max(0, h.calm - dt);
  const was = h.fr;
  if (P.moving) h.fr = Math.max(0, h.fr - dt / IM.melt);
  else if (!h.calm) h.fr += dt / IM.full;
  if (was < 0.3 && h.fr >= 0.3) sfx('x_frost', P.x);
  if (h.fr < 1) return;
  // 얼어붙는다
  P.iceT = IM.ice;
  h.fr = 1; // 이미 무적이면(의학 전서) 얼기만 하고 다치지 않는다. 눈송이 때문에 얼면 눈송이만큼만 다친다
  sfx('x_ice', P.x);
  toast(_t('얼어붙었다'), 'red');
  hidHurt(IM.hit);
}
function riftStep(h, dt) {
  const P = G.P,
    e = h.boss,
    {hw, hh} = HID.rift;
  if (h.sp <= 0) {
    h.sp = IM.mobs;
    for (const s of [-1, 1]) hidMob(s * hw, rnd(-hh, hh));
  }
  // 고드름: 하나는 내 발밑, 나머지는 둘레에
  if ((h.dp -= dt) <= 0) {
    h.dp += IM.drop;
    const a = rand() * TAU;
    riftDrop(h, P.x, P.y, IM.pil);
    for (let i = 0; i < sideN(); i++) riftDrop(h, P.x + Math.cos(a + i * 2.6) * 74, P.y + Math.sin(a + i * 2.6) * 80, IM.pil, {nm: 1});
  }
  h.I = h.I.filter(q => G.warns.includes(q.w));
  for (const q of h.S.slice()) if ((q.t -= dt) <= 0) riftBreak(h, q, 'melt');
  // 기둥은 나와 졸개를 밀어낸다. 발밑에 박힌 것이면 옆으로 비켜난다
  const out = (o, r) => {
    for (const q of h.S) {
      const dx = o.x - q.x,
        dy = o.y - q.y,
        d = Math.hypot(dx, dy),
        m = IM.body + r;
      if (d >= m) continue;
      const a = (d > 0.5 ? Math.atan2(dy, dx) : q.x > 0 ? Math.PI : 0) + (o === P ? 0 : 0.06); // 졸개는 조금씩 돌아간다: 곧장 막히면 거기 멈춘다
      o.x = q.x + Math.cos(a) * m;
      o.y = q.y + Math.sin(a) * m;
    }
  };
  out(P, 4);
  for (const o of G.enemies) if (!o.dead && !o.side && !o.fly) out(o, 2);
  // 눈송이: 맞으면 서리가 더 끼고(맞은 탄은 life가 꼭 0이다), 기둥과 벽에서 부서진다
  h.F = h.F.filter(q => {
    if (q.life === 0 && q.hz && !(P.iceT > 0) && !h.calm) h.fr = Math.min(1, h.fr + IM.chill);
    if (q.life <= 0) return false;
    if (Math.abs(q.x) > hw + 6 || Math.abs(q.y) > hh + 10 || h.S.some(s => Math.hypot(s.x - q.x, s.y - 3 - q.y) < IM.body + 2)) {
      particle(q.x, q.y, '#dff6ff', 3, 40, 0.3);
      q.life = -1;
      G.ebul = G.ebul.filter(b2 => b2 !== q);
      return false;
    }
    return true;
  });
  if (!e.dead) riftFrost(h, dt);
}
function riftAfter(h, dt) {
  G.P.iceT = 0;
  h.I = []; // 떨어지던 고드름은 예고와 함께 사라진다: 공중에 멎어 있지 않게
  h.fr = Math.max(0, h.fr - dt / 0.4);
}
/* 눈송이 하나 */
function riftFlake(h, x, y, a) {
  ebul(x, y, a, 74, {spr: 'im_flake'});
  h.F.push(G.ebul[G.ebul.length - 1]);
}
/* 미끄럼의 줄: 나를 향해, 방의 끝까지. 줄 위에 기둥이 있으면 거기까지만 */
function riftAim(h, e, q) {
  const P = G.P,
    {hw, hh} = HID.rift,
    a = Math.atan2(P.y - e.y, P.x - e.x),
    c = Math.cos(a),
    s = Math.sin(a);
  let len = Math.min(IM.len, c > 0.01 ? (hw - e.x) / c : c < -0.01 ? (-hw - e.x) / c : 999, s > 0.01 ? (hh - e.y) / s : s < -0.01 ? (-hh - e.y) / s : 999),
    hit = null;
  for (const p of h.S) {
    const u = (p.x - e.x) * c + (p.y - e.y) * s,
      v = Math.abs((p.y - e.y) * c - (p.x - e.x) * s);
    if (v < IM.bump && u > 16 && u - 8 < len) {
      len = u - 8;
      hit = p;
    }
  }
  if (q.hit && q.hit !== hit) q.hit.hold = 0;
  if (hit) {
    hit.hold = 1;
    hit.t = Math.max(hit.t, 2); // 들이받을 기둥이 그 전에 녹아 없어지지 않게
  }
  Object.assign(q, {a, len, hit});
  Object.assign(q.w, {x: e.x, y: e.y - 3, a, len});
}
/* 이어 미끄러지는 수는 난이도를 따른다 */
function riftSled(h, e, n) {
  warn({kind: 'line', x: e.x, y: e.y - 3, a: 0, len: 10, w: IM.w, t: IM.aim + IM.slide, dmg: bdmg(), col: '#c4f0fa', flat: 1, sb: e, nm: n < e.sn ? 1 : 0});
  e.sl = {n, s: 0, t: IM.aim + IM.slide, w: G.warns[G.warns.length - 1], hit: null};
  e.pose = 1;
  riftAim(h, e, e.sl);
  sfx('x_sled', e.x);
}
function riftSlide(h, e, dt) {
  const q = e.sl;
  if (q.s === 0) {
    q.t -= dt;
    if (q.t > IM.slide) riftAim(h, e, q);
    if (q.t > 0) return [0, 0];
    Object.assign(q, {s: 1, x: e.x, y: e.y});
    e.soft = 1; // 다친 것은 줄에서 이미 셈했다
    sfx('x_slide', e.x);
  }
  if (q.s === 1) {
    if (Math.hypot(e.x - q.x, e.y - q.y) < q.len - 2) {
      if (!LOW) h.X.push({k: 'trail', x: e.x, y: e.y, t0: G.time, d: Math.cos(q.a) < 0 ? 1 : -1});
      return [Math.cos(q.a) * IM.v, Math.sin(q.a) * IM.v];
    }
    if (q.hit && h.S.includes(q.hit)) {
      riftCrash(h, e, q.hit);
      return [0, 0];
    }
    Object.assign(q, {s: 2, t: IM.next});
    e.pose = 0;
  }
  if ((q.t -= dt) <= 0) {
    e.soft = 0; // 멈춰 선 곳이 내 곁이면 그동안 비켜설 틈을 준다
    if (q.n > 0) riftSled(h, e, q.n - 1);
    else e.sl = null;
  }
  return [0, 0];
}
/* 기둥을 들이받았다 */
function riftCrash(h, e, p) {
  riftBreak(h, p, 'smash');
  sideCut(e);
  e.sl = null;
  e.pose = 3;
  e.stun = IM.stun;
  e.soft = 1; // 기둥 바로 뒤에 선 내가 비틀거리는 몸에 스쳐 다치지 않게
  if (meta.set.shake) G.shake = 4;
  toast(_t('처녀가 고드름을 들이받았다'), 'gold');
  particle(p.x, p.y - 20, '#c8f4ff', 26, 120, 0.7);
  sfx('x_pillar', p.x);
  sideLose(e, IM.crash);
}
const IM_ACT = [
  // 가지 미끄럼: 전나무 가지를 타고 곧장. 이어 미끄러질 때마다 나를 다시 겨눈다
  (h, e) => riftSled(h, e, (e.sn = sideN())),
  // 서리 숨결: 부채꼴로 뿜는 눈송이. 이어지는 것은 앞의 것 사이로
  (h, e) => {
    const n = [5, 7, 9][sideN()],
      L = [[0, () => warn({x: e.x, y: e.y - 30, r: 18, t: 0.8, dmg: 0, col: '#dff6ff', sb: e})]];
    for (let k = 0; k <= sideN(); k++)
      L.push([0.8 + k * IM.blow, () => {
        const a = Math.atan2(G.P.y - e.y + 24, G.P.x - e.x);
        sfx('x_breath', e.x);
        for (let i = 0; i < n; i++) riftFlake(h, e.x, e.y - 24, a + ((i + (k % 2) / 2) / (n - 1) - 0.5) * 1.25);
      }]);
    sideAct(e, 0.85 + sideN() * IM.blow, L);
    e.pose = 2;
  },
  null, // 다시 미끄럼(아래)
  // 고드름 부르기: 내 둘레에 한꺼번에. 남는 기둥은 방패가 된다
  (h, e) => {
    const P = G.P,
      n = [3, 5, 7][sideN()],
      a = rand() * TAU;
    for (let i = 0; i < n; i++) {
      const q = a + (i * TAU) / (n - 1),
        d = i ? 46 + (i % 2) * 18 : 0;
      riftDrop(h, P.x + Math.cos(q) * d, P.y + Math.sin(q) * d, IM.call, {t: 0.9 + i * 0.09, sb: e, nm: i ? 1 : 0});
    }
    sideAct(e, 1, []);
    e.pose = 2;
  }
];
IM_ACT[2] = IM_ACT[0];
function riftFoe(h, e, dt) {
  const P = G.P;
  if (e.stun > 0) {
    if ((e.stun -= dt) <= 0) {
      e.pose = e.soft = 0;
      e.cd = 0.4;
    }
    return [0, 0];
  }
  if (e.sl) return riftSlide(h, e, dt);
  if (sideActing(e, dt)) return [0, 0];
  if ((e.cd -= dt) <= 0) {
    e.cd = (e.hp < e.maxHp / 2 ? IM.cd2 : IM.cd) * G.mods.bossCd;
    e.turn = (e.turn + 1) % 4;
    IM_ACT[e.turn](h, e);
    sfxBoss(e, 'act');
    return [0, 0];
  }
  // 나를 가운데 두고 미끄러지듯 맴돈다
  const {hw, hh} = HID.rift,
    X = clamp(W / 2 - 54, IM.far[0], IM.far[1]),
    Y = clamp(H / 2 - 78, IM.far[2], IM.far[3]),
    a = Math.atan2((e.y - P.y) / Y, (e.x - P.x) / X) + 0.5,
    x = clamp(P.x + Math.cos(a) * X, 20 - hw, hw - 20) - e.x,
    y = clamp(P.y + Math.sin(a) * Y, 40 - hh, hh - 8) - e.y,
    d = Math.hypot(x, y);
  return d > 3 ? [(x / d) * e.spd, (y / d) * e.spd] : [0, 0];
}
/* 쓰러지면 갈라진 틈으로 햇살이 쏟아지고, 처녀는 물안개로 녹아 오른다. 전나무 가지만 남는다 */
function riftFell(h, e) {
  h.D.push({x: e.x, y: e.y, t0: G.time, f: G.P.x < e.x});
  G.P.iceT = 0;
  for (const q of h.S) h.X.push({k: 'melt', x: q.x, y: q.y, t0: G.time + 0.15});
  h.S = [];
  h.I = [];
  particle(e.x, e.y - 24, '#dff6ff', 40, 70, 1.2);
}
/* ── 그림 ── */
/* 점마다 자리를 옮겨 그리는 판: 몸을 숙이거나 종을 기울일 때. m(x, y) → [x, y] */
class MapX {
  constructor(c, m) {
    this.c = c;
    this.m = m;
  }
  p(a, f) {
    this.c.p(a.map(([x, y]) => this.m(x, y)), f);
    return this;
  }
  l(x0, y0, x1, y1, f, t) {
    this.c.l(...this.m(x0, y0), ...this.m(x1, y1), f, t);
    return this;
  }
  e(x0, y0, x1, y1, f) {
    const [x, y] = this.m((x0 + x1) / 2, (y0 + y1) / 2),
      w = (x1 - x0) / 2,
      h = (y1 - y0) / 2;
    this.c.e(x - w, y - h, x + w, y + h, f);
    return this;
  }
  r(x, y, w, h, f) {
    const [a, b2] = this.m(x + w / 2, y + h / 2);
    this.c.r(a - w / 2, b2 - h / 2, w, h, f);
    return this;
  }
}
const IMA = (() => {
  const L = '#0c0810',
    LI = '#0b2230', // 얼음의 테
    art = (w, h, k, f, o = LI) => {
      const c = new P2X(w, h, k, 6);
      f(c);
      return c.c.spr(o);
    },
    T1 = '#0e2f3c',
    T2 = '#17505e',
    T3 = '#268089',
    T4 = '#5cbcb8',
    T5 = '#c2f4ea',
    W1 = '#8fa9c0',
    W2 = '#cfe0ee',
    W3 = '#ffffff',
    F1 = '#86aabe',
    F2 = '#cfe6ef',
    F3 = '#eefaff';
  /* 전나무 가지: 굽은 줄기에 곁가지가 어긋나게 나고, 끝이 썰매처럼 들린다 */
  const fir = c => {
    const st = x => (x < 80 ? 115 - x * 0.02 : x < 122 ? 113.4 - (x - 80) * 0.05 : 111.3 - Math.pow((x - 122) / 34, 1.6) * 20);
    for (let i = 0; i < 12; i++) {
      const x = 16 + i * 11.6,
        y = st(x),
        tx = x - 13 + i * 0.35,
        ty = y + (i % 2 ? 6 : -8);
      c.l(x, y, tx, ty, '#33241a', 1.6);
      for (let q = 0; q < 5; q++) {
        const X = x + ((tx - x) * q) / 4,
          Y = y + ((ty - y) * q) / 4;
        c.l(X, Y, X - 6, Y - 4, q % 2 ? '#2f7a52' : '#1d4a38', 1.5).l(X, Y, X - 6.4, Y + 3, q % 2 ? '#1d4a38' : '#276446', 1.5);
      }
    }
    for (let x = 10; x < 154; x += 2) c.l(x, st(x), x + 2.4, st(x + 2.4), '#33241a', 3.4);
    for (let x = 10; x < 154; x += 2) c.l(x, st(x) - 1, x + 2.4, st(x + 2.4) - 1, '#7a5636', 1.2);
    for (let i = 0; i < 15; i++) c.l(18 + i * 9.4, st(18 + i * 9.4), 13 + i * 9.4, st(18 + i * 9.4) - 6, '#3f9464', 1.4);
    for (const [x, w] of [[24, 8], [118, 9], [142, 6]]) c.e(x - w, st(x) - 4.6, x + w, st(x) - 0.6, '#d9ecf6').r(x - w * 0.5, st(x) - 4.6, w, 1.2, W3);
  };
  /* 얼음 처녀. act 0 서 있음 · 1 미끄러짐 · 2 숨을 붊 · 3 금이 가 비틀거림. 여윈 얼굴에 눈은 총구처럼 어둡다 */
  const lady = (j, act) => {
    const lean = [0, 0.4, 0.1, -0.16][act],
      sq = [0, 0.22, 0, 0.05][act],
      c0 = new P2X(172, 124, 0.6, 6),
      c = new MapX(c0, (x, y) => [x + 14 + (108 - y) * lean, y + Math.max(0, 108 - y) * sq]),
      hand = (x, y, tips, f) => {
        for (const [a, q] of tips) c.l(x, y, a, q, f, 1.6);
      };
    fir(c0);
    // 등 뒤로 길게 날리는 머리. 끝은 얼어 바늘이 된다
    c.p([[68, 6], [54, 7], [40, 11 + j], [22, 8 + j], [36, 19], [10, 23 - j], [32, 31], [0, 40 + j], [28, 45], [6, 58 - j], [34, 59], [18, 74 + j], [46, 66], [38, 82], [58, 60], [64, 42], [72, 24]], W1);
    c.p([[68, 8], [56, 10], [43, 15 + j], [30, 13 + j], [42, 23], [18, 27 - j], [40, 35], [10, 43 + j], [36, 48], [16, 60 - j], [42, 57], [32, 70], [54, 56], [62, 40], [68, 24]], W2);
    for (const [x, y, a, q] of [[62, 14, 34, 15 + j], [60, 22, 22, 27 - j], [58, 31, 14, 42 + j], [57, 40, 22, 58 - j], [57, 48, 36, 68 + j], [64, 10, 46, 11 + j]]) c.l(x, y, a, q, W3, 1.6);
    for (const [x, y, a, q] of [[30, 11 + j, 18, 5 + j], [20, 26 - j, 5, 22 - j], [12, 42 + j, -5, 41 + j], [18, 59 - j, 2, 62 - j], [30, 70 + j, 15, 80 + j]]) c.l(x, y, a, q, '#9fe4f2', 2).l(x - 2, y, a, q, F3, 1);
    // 망토: 깊은 호수의 빛. 자락은 물처럼 흘러 고드름이 된다
    c.p([[60, 40], [80, 40], [87, 56], [90, 76], [100, 98], [96, 108], [80, 104], [68, 110], [54, 104], [40, 111], [26, 104], [10, 109], [0, 100], [18, 92], [34, 76], [48, 58]], T2);
    c.p([[60, 40], [68, 40], [60, 62], [50, 84], [42, 104], [40, 111], [26, 104], [10, 109], [0, 100], [18, 92], [34, 76], [48, 58]], T1).p([[74, 42], [80, 42], [86, 58], [89, 78], [97, 98], [90, 103], [82, 82], [78, 60]], T3);
    for (const [a, q, d, e, f, t] of [[66, 50, 52, 100, T3, 2.6], [71, 50, 65, 105, T3, 2.2], [76, 56, 78, 100, T4, 1.8], [60, 58, 36, 99, T3, 1.6], [52, 68, 20, 101, T2, 2.2], [82, 62, 91, 98, T4, 1.6], [69, 62, 59, 101, T4, 1.2], [58, 70, 30, 104, T2, 2]]) c.l(a, q, d, e, f, t);
    for (const [x, y] of [[70, 60], [63, 76], [79, 72], [55, 91], [71, 91], [86, 88], [40, 93], [48, 79], [26, 101], [84, 98]]) c.r(x, y, 1.6, 3.4, T5); // 물결의 반짝임
    for (const [x, y, w, q] of [[8, 105, 5, 7], [25, 103, 5, 9], [40, 107, 5, 8], [54, 103, 5, 9], [68, 107, 5, 8], [82, 103, 5, 9], [95, 105, 4.6, 7]]) c.p([[x - w, y - 1], [x + w, y - 1], [x, y + q]], '#9fdfe8').p([[x - w * 0.3, y - 1], [x + w * 0.5, y - 1], [x, y + q - 2]], F3);
    // 왼팔: 망토를 여민다 · 뒤로 뻗는다 · 들어 올린다
    if (act === 1) {
      c.l(62, 48, 46, 57, T1, 8).l(46, 57, 31, 52, T2, 6.4).l(32, 52, 23, 48, F2, 3);
      hand(24, 48, [[15, 43], [13, 48], [16, 53]], F2);
    } else if (act === 3) {
      c.l(62, 48, 48, 44, T1, 8).l(48, 44, 38, 30, T2, 6.4).l(38, 30, 35, 22, F2, 3);
      hand(35, 22, [[29, 14], [34, 11], [40, 14]], F2);
    } else c.l(61, 48, 51, 62, T1, 9).l(51, 62, 63, 70, T1, 7.4).l(53, 62, 63, 68.6, T3, 1.4).p([[61, 65], [70, 68], [71, 73], [63, 74]], F1).l(64, 68, 71, 70, F2, 1.6).l(64, 71, 71, 73, F2, 1.6);
    // 어깨의 얼음 깃
    for (const [x, y, a, q] of [[58, 43, 46, 36], [61, 41, 52, 30], [80, 41, 90, 31], [83, 44, 96, 38]]) c.p([[x - 3, y + 3], [x + 3, y + 3], [a, q]], '#8fd2e2').l(x, y + 1, a, q, F3, 1.2);
    c.p([[57, 43], [66, 38], [76, 38], [84, 43], [79, 49], [70, 53], [61, 49]], '#a8dfe8').p([[62, 42], [70, 40], [80, 43], [70, 48]], F3);
    // 오른팔: 내민 긴 손가락
    if (act === 1) {
      c.l(80, 47, 94, 50, T2, 8).l(94, 50, 107, 43, T3, 6.4).l(106, 44, 114, 39, F2, 3);
      hand(114, 39, [[123, 32], [125, 36], [124, 41]], F3);
    } else if (act === 2) {
      c.l(80, 48, 93, 52, T2, 8).l(93, 52, 97, 40, T3, 6.4).l(97, 41, 98, 34, F2, 3.2);
      hand(98, 34, [[107, 28], [108, 32], [107, 36]], F3);
    } else if (act === 3) {
      c.l(80, 48, 94, 44, T2, 8).l(94, 44, 102, 30, T3, 6.4).l(102, 31, 104, 24, F2, 3);
      hand(104, 24, [[100, 16], [105, 14], [110, 17]], F3);
    } else {
      const o = -j * 0.5;
      c.l(80, 48, 92, 58 + o, T2, 8).l(92, 58 + o, 104, 54 + o, T3, 6.4).l(94, 56 + o, 103, 52.6 + o, T4, 1.4).l(103, 55 + o, 111, 52 + o, F2, 3);
      hand(111, 52 + o, [[121, 48 + o], [122, 53 + o], [119, 58 + o]], F3);
    }
    // 얼굴
    c.p([[62, 14], [72, 8], [82, 12], [84, 22], [80, 32], [74, 38.6], [68, 35], [62, 26]], F1).p([[67, 13], [74, 9.6], [82, 14], [83, 22], [79, 30], [74, 37], [70, 32], [66, 24]], F2).p([[74, 12], [81, 14], [82, 18], [76, 18]], F3).p([[69, 27], [73, 28], [74, 34], [71, 32]], F1);
    c.p([[67.6, 18.4], [74, 18], [74.6, 25.4], [71, 26.8], [68, 24.6]], '#07121e').p([[77, 18], [82.4, 18.6], [82, 24.6], [79.6, 26.6], [77, 25]], '#07121e').r(71.2, 21, 1.8, 1.8, '#8ff2ff').r(79.2, 21, 1.8, 1.8, '#8ff2ff');
    c.l(66.6, 16.4, 74, 17, '#4f7d98', 1.4).l(77, 17, 83, 16.6, '#4f7d98', 1.4).l(75.8, 23, 76.8, 28.6, F1, 1.3);
    if (act === 2) c.e(73, 29.6, 79, 35, '#07121e');
    else c.l(71.6, 31.6, 79, 31.2, '#2d5f80', 1.6).r(74, 33, 3, 1, F1);
    // 가르마에서 흘러내린 앞머리
    c.p([[60, 30], [58, 16], [63, 6], [72, 1], [82, 4], [88, 13], [87, 22], [83, 13], [76, 9], [69, 14], [66, 24], [63, 38]], W2).p([[62, 16], [66, 7], [73, 3], [82, 6.6], [75, 7], [68, 12], [64, 22]], W3);
    c.l(61, 26, 58, 46, W2, 3).l(60, 30, 55, 52, W3, 1.4).l(86, 13, 89, 26, W2, 2.4).l(88, 22, 91, 38 + j * 0.5, W3, 1.4).l(74, 3, 77, 10, W1, 1.2);
    if (act === 3) for (const [x, y, a, q] of [[70, 11, 76, 21], [76, 21, 71, 31], [76, 21, 83, 27], [66, 56, 74, 68], [74, 68, 68, 84], [74, 68, 86, 77], [62, 72, 52, 88]]) c.l(x, y, a, q, '#0b2a3a', 1.8).l(x + 1, y, a + 1, q, W3, 1);
    return c0.c.spr(L);
  };
  /* 고드름: 떨어지는 것 · 바닥에 박힌 기둥(금이 간 것까지) · 부서진 조각 · 눈송이 · 나를 가둔 얼음 */
  const I1 = '#1d5c78',
    I2 = '#3f9ab6',
    I3 = '#8bd6e4',
    I4 = '#e9fdff';
  const icicle = art(22, 60, 0.8, c => c.p([[2, 0], [20, 0], [18, 18], [14, 40], [11, 58], [8, 40], [4, 18]], I2).p([[2, 0], [9, 0], [9, 20], [10, 50], [8, 40], [4, 18]], I1).p([[10, 0], [15, 0], [13, 20], [11, 48]], I3).l(12, 2, 11.4, 34, I4, 1.4).r(4, 6, 1.6, 6, I3));
  const pillar = [0, 1].map(old =>
    art(40, 62, 0.8, c => {
      c.e(4, 48, 36, 60, '#bfe2ee').e(8, 49, 32, 57, '#f3fbff');
      c.p([[8, 6], [15, 1], [21, 5], [28, 0], [33, 8], [31, 26], [27, 44], [24, 55], [16, 55], [13, 42], [9, 24]], I2).p([[8, 6], [15, 1], [17, 20], [18, 55], [16, 55], [13, 42], [9, 24]], I1).p([[20, 6], [28, 0], [27, 18], [23, 44], [20, 52]], I3).p([[8, 6], [15, 1], [21, 5], [28, 0], [33, 8], [22, 11]], I4);
      c.l(24, 12, 22, 40, I4, 1.6).l(29, 12, 27, 30, I3, 1.4);
      for (const [x, y, w] of [[6, 53, 5], [30, 52, 6], [21, 57, 5]]) c.p([[x, y], [x + w * 0.5, y - w], [x + w, y], [x + w * 0.6, y + 2]], I3).l(x + w * 0.3, y - 1, x + w * 0.5, y - w + 1, I4, 1);
      if (old) for (const [x, y, a, q] of [[16, 12, 23, 24], [23, 24, 16, 38], [23, 24, 30, 29], [16, 38, 21, 48]]) c.l(x, y, a, q, '#0b3a50', 1.6);
    })
  );
  const shard = [
    [[[1, 12], [6, 1], [14, 6], [9, 14]], [[4, 10], [7, 3], [10, 6]]],
    [[[2, 4], [13, 2], [9, 14]], [[4, 5], [10, 4], [8, 9]]],
    [[[2, 9], [10, 2], [14, 11]], [[5, 8], [10, 4], [11, 8]]]
  ].map(([a, q]) => art(16, 16, 0.9, c => c.p(a, I3).p(q, I4)));
  const flake = [0, 1].map(q =>
    art(13, 13, 0.9, c => {
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI + q * 0.5,
          C = Math.cos(a) * 5,
          S = Math.sin(a) * 5;
        c.l(6.5 - C, 6.5 - S, 6.5 + C, 6.5 + S, '#dff6ff', 1.4);
      }
      c.r(5.4, 5.4, 2.2, 2.2, '#ffffff');
    }, '#3a7c98')
  );
  const ice = art(36, 44, 0.9, c => {
    c.p([[5, 9], [12, 2], [25, 1], [32, 8], [34, 30], [30, 41], [7, 41], [2, 31]], I3).p([[5, 9], [12, 2], [14, 20], [9, 41], [7, 41], [2, 31]], I2).p([[25, 1], [32, 8], [34, 30], [30, 41], [26, 41], [27, 18]], '#b9ecf5').p([[12, 2], [25, 1], [22, 7], [14, 8]], I4);
    c.l(16, 10, 13, 32, I4, 2).l(20, 12, 19, 22, I4, 1.4).l(29, 14, 29, 32, I4, 1.4).p([[0, 42], [6, 34], [11, 42]], I4).p([[25, 42], [31, 33], [36, 42]], I4).p([[12, 42], [17, 37], [22, 42]], '#b9ecf5');
  });
  const twig = art(172, 124, 0.6, fir, L);
  ESPR.im_flake = flake[0];
  return {lady: [lady(0, 0), lady(2, 0), lady(0, 1), lady(0, 2), lady(0, 3)], icicle, pillar, shard, flake, ice, twig};
})();
sideDef(
  'maiden',
  {
    n: '얼음 처녀',
    st: 7,
    A: '#cfe0ee',
    B: '#268089',
    spd: 40,
    r: 12,
    d: '빙하의 궁전에 사는 얼음의 여왕. 가는 전나무 가지를 타고 다닌다. 입을 맞춘 이는 두 번 다시 움직이지 못한다.',
    src: '안데르센 「얼음 처녀」(1861)',
    sk: [
      {n: '가지 미끄럼', d: '고드름 뒤에 서면 들이받는다'},
      {n: '서리 숨결', d: '눈송이에 맞으면 서리가 더 낀다'},
      {n: '고드름 부르기', d: '떨어진 기둥은 방패가 된다'}
    ]
  },
  IMA.lady
);
/* 가장 작은 화면에서도 바닥의 결이 보이게: 넓은 결 · 금 · 공기 방울 · 눈더미 · 켜켜이 눌린 옆벽 · 푸른 유리 같은 윗벽 */
function riftGround(h, cx, cy) {
  const {hw, hh} = HID.rift,
    top = -hh - 66;
  sideOut('riftOut', 56, cx, cy, F => {
    F('#0a1a26', 0, 0, 56, 56);
    for (let i = 0; i < 7; i++) {
      F(hash(i, 3) > 0.5 ? '#0f2636' : '#0c202e', i * 8, 0, 7, 56);
      F('#17384a', i * 8, 0, 1, 56);
      F('#12303f', i * 8 + 2, (hash(i, 3) * 50) | 0, 4, 1);
    }
  });
  sideBg('rift', -hw - 22, top - 6, hw * 2 + 44, hh * 2 + 96, cx, cy, (F, x) => {
    const poly = (a, c) => {
        x.fillStyle = c;
        x.beginPath();
        a.forEach(([p, q], i) => (i ? x.lineTo(p, q) : x.moveTo(p, q)));
        x.fill();
      },
      inside = f => {
        x.save();
        x.beginPath();
        x.rect(-hw - 6, -hh, hw * 2 + 12, hh * 2 + 10);
        x.clip();
        f();
        x.restore();
      };
    F('#0a1a26', -hw - 22, top - 6, hw * 2 + 44, hh * 2 + 96);
    F('#2b4f68', -hw - 6, -hh, hw * 2 + 12, hh * 2 + 10);
    inside(() => {
      for (let i = 0; i < 46; i++) {
        const X = -hw + hash(i, 1) * hw * 2,
          Y = -hh + hash(i, 2) * hh * 2,
          w = 26 + hash(i, 3) * 40,
          q = hash(i, 4),
          d = 8 + hash(i, 5) * 13;
        poly([[X - w, Y], [X - w * 0.3, Y - d], [X + w * 0.8, Y - d * 0.5], [X + w, Y + d * 0.4], [X + w * 0.2, Y + d], [X - w * 0.6, Y + d * 0.7]], q > 0.72 ? '#3b6a86' : q > 0.33 ? '#335d78' : '#254459');
      }
    });
    // 갈라진 금: 어두운 금 하나에 밝은 모서리 하나
    const crack = (X, Y, a, n, w) => {
      for (let i = 0; i < n; i++) {
        const q = hash(X + i, Y),
          nx = X + Math.cos(a) * 7,
          ny = Y + Math.sin(a) * 5;
        for (let k = 0; k < 7; k++) {
          const px = X + ((nx - X) * k) / 7,
            py = Y + ((ny - Y) * k) / 7;
          if (Math.abs(px) > hw + 4 || py < -hh || py > hh + 8) continue;
          F('#122c3e', px, py, w, w);
          F('#6fa9c0', px, py + w, w, 1);
        }
        X = nx;
        Y = ny;
        a += (q - 0.5) * 1.5;
        if (q > 0.82 && w > 1) crack(X, Y, a + 1, (n / 2) | 0, 1);
      }
    };
    for (const q of [[-hw, -70, 0.3, 20, 2], [hw, 30, 2.8, 18, 2], [-60, hh, -1.2, 20, 2], [30, -hh, 1.4, 16, 2], [-hw, 120, -0.2, 12, 1]]) crack(...q);
    for (let i = 0; i < 60; i++) {
      const X = -hw + hash(i, 31) * hw * 2,
        Y = -hh + hash(i, 33) * hh * 2;
      F('#7fbccc', X, Y, 1, 1);
      if (i % 4 === 0) F('#a8d8e2', X + 2, Y - 2, 2, 1), F('#a8d8e2', X + 1, Y - 1, 1, 1);
    }
    // 벽 밑에 쌓인 눈
    inside(() => {
      for (const [X, Y, w, d] of [[-100, -168, 34, 9], [-46, -174, 26, 6], [88, -170, 44, 8], [-114, -20, 12, 30], [114, -92, 11, 40], [114, 92, 13, 30], [-108, 158, 28, 20], [-20, 180, 54, 8], [84, 176, 42, 12]]) {
        for (const [k, c, o] of [[1, '#4d7b95', 2], [0.9, '#86afc2', 0], [0.7, '#b4d2de', -2], [0.44, '#deeff5', -4]])
          for (let i = 0; i < 26; i++) {
            const a = hash(i, X) * TAU,
              q = Math.sqrt(hash(Y, i)) * k,
              r = (3 + hash(i, i + X) * 6) * (0.5 + k * 0.5),
              px = X + Math.cos(a) * w * q,
              py = Y + Math.sin(a) * d * q + o;
            F(c, px - r, py - r * 0.4, r * 2, r * 0.8);
            F(c, px - r * 0.7, py - r * 0.62, r * 1.4, r * 1.24);
          }
        for (let i = 0; i < 9; i++) F('#ffffff', X + (hash(i, Y) - 0.5) * w, Y - 3 + (hash(X, i) - 0.5) * d * 0.7, 2, 1);
      }
    });
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const X = s < 0 ? -hw - 22 + i * 5 : hw + 17 - i * 5;
        F(['#0f2a3a', '#174054', '#22586c', '#3a7e92'][i], X, -hh - 4, 5, hh * 2 + 20);
        for (let y = -hh; y < hh + 10; y += 9 + i * 3) F(['#174054', '#22586c', '#3a7e92', '#7cc0cf'][i], X + ((hash(y, i) * 3) | 0), y, 2, 5);
      }
    F('#1a4a60', -hw - 6, top, hw * 2 + 12, 66);
    for (let X = -hw - 6, i = 0; X < hw + 6; i++) {
      const w = 9 + ((hash(i, 7) * 13) | 0),
        q = hash(i, 9);
      F(q > 0.6 ? '#2c6c82' : q > 0.3 ? '#235c72' : '#1d5066', X, top, Math.min(w, hw + 6 - X), 66);
      F('#4c94a8', X, top, 1, 66);
      F('#123a4e', X + w - 1, top, 1, 66);
      X += w;
    }
    // 얼음 속에 선 채로 얼어 있는 사냥꾼과 여인
    const man = (X, Y, hunter) => {
      const D = '#0b2333',
        E = '#1f5468',
        B2 = (...L) => L.forEach(([c, a, d, w, q]) => F(c, X + a, Y + d, w, q));
      poly([[X - 13, Y - 36], [X - 6, Y - 43], [X + 8, Y - 43], [X + 15, Y - 34], [X + 14, Y + 6], [X + 8, Y + 12], [X - 9, Y + 12], [X - 14, Y + 5]], '#2f7690');
      poly([[X - 13, Y - 36], [X - 6, Y - 43], [X - 3, Y - 43], [X - 10, Y + 12], [X - 14, Y + 5]], '#4c9ab0');
      poly([[X + 11, Y - 38], [X + 15, Y - 34], [X + 14, Y + 6], [X + 11, Y + 9]], '#245f76');
      if (hunter) B2([D, -3, -25, 7, 7], [D, -7, -27, 15, 2], [D, -4, -32, 9, 5], [E, -6, -35, 2, 6], [D, -6, -18, 13, 13], [D, -8, -17, 3, 11], [D, 7, -17, 3, 9], [D, 9, -30, 1, 40], [E, -4, -17, 1, 12], [E, -6, -9, 13, 1], [D, -5, -5, 5, 13], [D, 1, -5, 5, 13], [D, -6, 7, 6, 2], [D, 1, 7, 6, 2]);
      else {
        B2([D, -3, -26, 7, 8], [D, -4, -28, 9, 5], [D, -5, -24, 2, 7], [D, 4, -24, 2, 7], [D, -5, -18, 11, 9], [D, -7, -17, 3, 9], [D, 6, -17, 3, 9], [D, -4, -11, 9, 3]);
        poly([[X - 5, Y - 9], [X + 6, Y - 9], [X + 10, Y + 8], [X - 9, Y + 8]], D);
        poly([[X - 2, Y - 8], [X + 3, Y - 8], [X + 4, Y + 5], [X - 3, Y + 5]], E);
        B2([E, -2, -23, 1, 3], [E, 2, -23, 1, 3]);
      }
    };
    man(-88, -hh - 14, 1);
    man(-64, -hh - 13, 0);
    man(72, -hh - 14, 1);
    man(98, -hh - 13, 0);
    x.globalAlpha = 0.28;
    for (const [X, w] of [[-104, 4], [-36, 5], [-24, 3], [56, 4], [118, 5]]) poly([[X, top + 8], [X + w, top + 8], [X + w - 14, -hh], [X - 14, -hh]], '#bff0f8');
    x.globalAlpha = 1;
    // 갈라진 틈: 저 위 하늘의 장밋빛이 새어 든다
    poly([[2, top - 6], [46, top - 6], [40, top + 12], [34, top + 28], [30, top + 46], [25, top + 58], [21, top + 42], [15, top + 26], [9, top + 10]], '#081622');
    poly([[8, top - 6], [40, top - 6], [35, top + 11], [30, top + 27], [26, top + 44], [23, top + 38], [18, top + 24], [13, top + 9]], '#2c2f56');
    poly([[12, top - 6], [36, top - 6], [31, top + 10], [26, top + 27], [21, top + 18], [16, top + 6]], '#8a5a78');
    poly([[17, top - 6], [31, top - 6], [27, top + 8], [24, top + 16], [20, top + 6]], '#f0a890');
    for (let i = 0; i < 22; i++) {
      const X = -hw - 2 + i * 11.2,
        l = 10 + hash(i, 41) * 22,
        w = 5 + hash(i, 43) * 4;
      if (X > 0 && X < 44) continue;
      poly([[X - 1, top + 6], [X + w + 1, top + 6], [X + w / 2, top + 9 + l]], '#123a4e');
      poly([[X, top + 6], [X + w, top + 6], [X + w / 2, top + 6 + l]], '#5fb0c2');
      poly([[X + w * 0.45, top + 6], [X + w * 0.8, top + 6], [X + w / 2, top + 4 + l]], '#d6f6fb');
    }
    F('#0d2c3c', -hw - 6, -hh - 3, hw * 2 + 12, 3);
    F('#a9ccd8', -hw - 6, -hh, hw * 2 + 12, 2);
    riftBeam(x, 1);
  });
  hidGlow(23 - cx, top + 14 - cy, 46, '255,176,150', 0.4);
  hidGlow(40 - cx, -90 - cy, 120, '150,226,240', 0.14);
}
/* 틈에서 바닥으로 비껴 내리는 빛. k배로 밝게(밝을 때는 갈라진 틈 속에서부터). (0, 0)이 방 가운데 */
function riftBeam(x, k) {
  for (let i = k > 1 ? -14 : 0; i < 68; i++) {
    const f = Math.max(0, i / 68),
      X = 23 - f * 84,
      w = 15 + f * 21 + Math.min(0, i) * 0.8;
    for (const [q, al, c] of [[1, 0.13, '#ffc4ac'], [0.55, 0.12, '#ffe2cc']]) {
      x.globalAlpha = Math.min(1, k * al * Math.pow(1 - f, 0.8));
      x.fillStyle = c;
      x.fillRect(Math.round(X - w * q), -HID.rift.hh - 10 + i * 4, Math.round(w * 2 * q), 4);
    }
  }
  x.globalAlpha = 1;
}
const riftPil = q => {
  const u = G.time - q.t0,
    k = q.t < IM.old && !LOW && Math.floor(G.time * 14) % 5 === 0 ? 1 : 0; // 녹아 없어지기 전에 바르르 떤다
  shadow(q.x, q.y, 12);
  // 바로 앞에 선 기둥에 내가 통째로 가려지면 비쳐 보이게 한다: 기둥 뒤에 숨는 것이 이 방의 요령이다
  const hide = q.y > G.P.y && q.y - G.P.y < 46 && Math.abs(q.x - G.P.x) < 18;
  drawSpr(IMA.pillar[q.t < IM.old ? 1 : 0], q.x + k, q.y + 5 + (u < 0.12 && !LOW ? -3 * (1 - u / 0.12) : 0), false, false, 1, hide ? 0.55 : 1);
};
function riftDraw(h) {
  const t = G.time,
    P = G.P;
  h.X = h.X.filter(q => t - q.t0 < 0.9);
  for (const q of h.X) {
    const u = t - q.t0;
    if (q.k === 'trail' && u < 0.45) {
      // 미끄러진 자국: 날리는 눈가루
      b.globalAlpha = 1 - u / 0.45;
      for (let i = 0; i < 4; i++) hidF(i % 2 ? '#ffffff' : '#bfe4f0', q.x + q.d * (6 + hash(q.x, i) * 22), q.y - 2 - hash(i, q.x) * 12 * u * 3, 2, 2);
      b.globalAlpha = 1;
    } else if (q.k === 'snow' && u < 0.4) {
      b.globalAlpha = 1 - u / 0.4;
      for (let i = 0; i < 12; i++) hidF('#eefaff', q.x + Math.cos(i * 0.52) * (8 + u * 50), q.y + Math.sin(i * 0.52) * (5 + u * 26) - u * 12, 2, 2);
      b.globalAlpha = 1;
    }
  }
  for (const q of h.S) if (q.y <= P.y) riftPil(q); // 내 앞에 선 기둥은 나를 가린다(riftLight)
  for (const d of h.D) {
    // 녹아 오르는 처녀: 가지만 남는다
    const u = t - d.t0;
    shadow(d.x, d.y, 30);
    drawSpr(IMA.twig, d.x, d.y, d.f, false, 1);
    if (u < 1) {
      const s = IMA.lady[4],
        im = d.f ? s.f : s.n,
        H2 = Math.max(1, Math.round(im.height * (1 - u * 0.55)));
      b.globalAlpha = 1 - u;
      b.drawImage(im, 0, 0, im.width, im.height, R(d.x - im.width / 2), R(d.y + 1 - H2), im.width, H2);
      b.globalAlpha = 1;
    }
    for (let i = 0; i < (LOW ? 8 : 22); i++) {
      const v = (u * 0.7 + hash(i, 3)) % 1;
      b.globalAlpha = (1 - v) * 0.7;
      hidF(i % 3 ? '#dff6ff' : '#ffd8c4', d.x - 34 + hash(i, 1) * 68 + Math.sin(u * 3 + i) * 4, d.y - 6 - v * 70, 3, 2);
    }
    b.globalAlpha = 1;
  }
}
/* 화면 가장자리에서 자라는 성에: 네 단계를 한 번씩만 그려 둔다 */
const RIFT_EDGE = [];
function riftEdge(fr) {
  const k = Math.min(3, (fr * 4) | 0);
  let c = RIFT_EDGE[k];
  if (!c || c.width !== W || c.height !== H)
    c = RIFT_EDGE[k] = vfxCanvas(W, H, x => {
      const n = Math.round((W + H) / 5),
        g = (k + 1) / 4;
      for (let i = 0; i < n; i++) {
        const s = i % 4,
          q = hash(i, 5),
          l = (7 + hash(i, 8) * 26) * (0.35 + Math.pow(Math.abs(q - 0.5) * 2, 1.4)) * (0.45 + g * 0.75),
          p = q * (s < 2 ? H : W),
          [x0, y0, a0] = [[0, p, 0], [W, p, Math.PI], [p, H, -Math.PI / 2], [p, 0, Math.PI / 2]][s],
          a = a0 + (hash(i, 6) - 0.5) * 1.1,
          C = Math.cos(a),
          S2 = Math.sin(a);
        for (let u = 0; u < l; u++) {
          const f = 1 - u / l;
          x.globalAlpha = 0.25 + 0.75 * f;
          x.fillStyle = u < l * 0.4 ? '#ffffff' : '#c4ecf6';
          x.fillRect(R(x0 + C * u), R(y0 + S2 * u), f > 0.66 ? 2 : 1, 1);
          if (u % 4 === 2) for (const m of [-0.95, 0.95]) for (let v = 1; v < 1 + f * 5; v++) x.fillRect(R(x0 + C * u + Math.cos(a + m) * v), R(y0 + S2 * u + Math.sin(a + m) * v), 1, 1);
        }
      }
    });
  b.globalAlpha = clamp(fr * 1.5, 0, 0.8);
  b.drawImage(c, 0, 0);
  b.globalAlpha = 1;
}
function riftLight(h, cx, cy) {
  const P = G.P,
    t = G.time,
    x = P.x - cx,
    y = P.y - cy;
  b.save();
  b.translate(-cx, -cy);
  for (const q of h.S) if (q.y > P.y) riftPil(q);
  // 떨어지는 고드름
  for (const {w} of h.I) {
    const k = clamp(w.t / 0.32, 0, 1);
    if (k < 1) drawSpr(IMA.icicle, w.x, w.y + 2 - k * k * 170, false, false, 1);
    else if (!LOW) for (let i = 0; i < 2; i++) hidF('#dff6ff', w.x - 5 + hash(i, w.x) * 10, w.y - 8 - ((t * 60 + i * 30) % 40), 1, 2); // 먼저 부스러기가 떨어진다
  }
  for (const q of h.X) {
    const u = t - q.t0,
      n = q.k === 'smash' ? 11 : q.k === 'melt' ? 5 : q.k === 'thaw' ? 8 : 0;
    if (u < 0 || u > 0.75) continue;
    if (q.k === 'smash' && u < 0.16) {
      hidGlow(q.x, q.y - 22, 34, '190,244,255', 0.8 * (1 - u / 0.16));
      drawSpr(IMA.pillar[1], q.x + (LOW ? 0 : (Math.floor(u * 60) % 3) - 1), q.y + 5, false, false, 1, 1 - u / 0.16);
    }
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * hash(i, q.x),
        v = (q.k === 'melt' ? 34 : 80) * (0.5 + hash(q.y, i));
      drawSpr(IMA.shard[i % 3], q.x + Math.cos(a) * v * u + hash(i, 2) * 8 - 4, q.y - (q.k === 'thaw' ? 8 : 22) + Math.sin(a) * v * u + 210 * u * u, i % 2 === 0, false, 1, clamp(1.6 - u * 2.1, 0, 1));
    }
  }
  if (P.iceT > 0) drawSpr(IMA.ice, P.x + (P.iceT < 0.3 && !LOW ? (Math.floor(t * 40) % 3) - 1 : 0), P.y + 6, false, false, 1, 0.6);
  b.restore();
  sideDim(110, 290, '4,14,24', 0.5);
  if (h.D.length) {
    // 햇살이 쏟아진다
    b.save();
    b.translate(-cx, -cy);
    b.globalCompositeOperation = 'lighter';
    riftBeam(b, 2.6 * clamp((t - h.D[0].t0) / 0.5, 0, 1));
    b.restore();
  }
  if (h.fr <= 0) return;
  riftEdge(h.fr);
  if (P.iceT > 0) return;
  // 발목에서 자라는 얼음과 둘레의 눈금
  for (const [X, w, l] of [[-8, 4, 12], [-4, 4, 17], [3, 5, 14], [7, 4, 9]]) {
    b.fillStyle = 'rgba(150,226,240,.85)';
    b.beginPath();
    b.moveTo(x + X - w / 2, y + 2);
    b.lineTo(x + X + w / 2, y + 2);
    b.lineTo(x + X * 1.25, y + 2 - l * h.fr * 1.2);
    b.fill();
  }
  const hot = h.fr > 0.65 && !LOW && Math.floor(t * 8) % 2;
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * TAU - Math.PI / 2;
    hidF(i / 40 < h.fr ? (hot ? '#ffffff' : '#9fe8f8') : 'rgba(10,30,44,.6)', x + Math.cos(a) * 17, y - 9 + Math.sin(a) * 15, 2, 2);
  }
}
HID.rift = {
  n: '빙하의 틈',
  g: '❄\uFE0E',
  at: 6,
  boss: 'maiden',
  bgm: 'h08',
  hw: 118,
  hh: 176,
  d: '가만히 서 있으면 얼어붙는다. 움직이면 녹는다. 떨어져 박힌 고드름을 사이에 두면, 미끄러져 오던 얼음 처녀가 들이받는다.',
  lede: '빙하가 갈라진 틈 아래에서 등불 하나가 깜박입니다. 「얼음 속에 선 사람들은 모두, 잠깐만 쉬어 가려던 이들이었소.」',
  win: '햇살이 스며들었다',
  end: 'lose',
  start: riftStart,
  step: riftStep,
  after: riftAfter,
  foe: riftFoe,
  fell: riftFell,
  ground: riftGround,
  draw: riftDraw,
  light: riftLight,
  hud: h => (G.P.iceT > 0 ? _t('얼어붙었다') : h.fr > 0.35 ? _t('멈추지 마라') : h.boss && h.boss.stun > 0 ? _t('얼음 처녀가 비틀거린다') : _t('멈추면 얼어붙는다 · 고드름 뒤로'))
};
