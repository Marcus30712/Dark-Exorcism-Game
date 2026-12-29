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
  spark: [[5, 12], [2, 6], [0, 3]] // 불꽃의 수 [보통, 급소]: 한가할 때 · 붐빌 때 · 난전
};
let HF = null;
const hfLv = () => (meta.set.hit === 'off' ? 0 : meta.set.hit === 'soft' ? 1 : 2); // 설정 「타격 연출」: 끔 · 약하게 · 켬
/* 지금 판의 것. 새 판이면 새로 만든다 */
function hfGet() {
  if (!HF || HF.g !== G) HF = {g: G, t: 0, load: 0, loadT: 0, step: -1, many: 0, stopT: -9, hold: 0, kx: 0, ky: 0, sp: [], li: [], fin: null, seed: 4242};
  return HF;
}
/* 보기만 하는 것의 난수: 게임의 것(rand · vrand)을 쓰면 켜고 끌 때 싸움이 달라진다 */
function hfRnd(a, c) {
  HF.seed = (HF.seed * 16807) % 2147483647;
  return a + (HF.seed / 2147483647) * (c - a);
}
const hfSeen = (e, m = 20) => Math.abs(e.x - G.P.x) < W / 2 + m && Math.abs(e.y - G.P.y) < H / 2 + m; // 화면 안인가
const hfTall = e => (e.boss ? 54 : e.elite ? 26 : 12) * (e.boss ? 1 : entK(e)); // 몸의 키(어림). 불꽃과 번쩍임은 그 가운데에서
/* 괴물이 맞았다(hurt의 끝). crit: 급소, dot: 불 · 독처럼 저절로 닳는 피해 */
function hfHit(e, crit, dot) {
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
  // 온 화면 멈칫: 큰 한 방에만. 자주 멈추면 끊겨 보인다
  if (lv > 1 && (strong || (!busy && F.many === 6)) && F.t - F.stopT > HFK.stopGap[busy ? 1 : 0]) {
    F.stopT = F.t;
    F.hold = HFK.stop[strong ? 1 : 0];
  }
  if (LOW || !hfSeen(e)) return;
  // 불꽃: 때린 쪽으로
  const a = Math.atan2(e.y - P.y, e.x - P.x),
    y = e.y - hfTall(e) * 0.5,
    n = HFK.spark[busy][crit ? 1 : 0];
  for (let i = lv > 1 ? n : Math.ceil(n / 2); i > 0 && F.sp.length < 160; i--) {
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
/* 괴물이 쓰러졌다(kill에서 dead가 된 뒤) */
function hfFall(e) {
  if (!hfLv() || e.prop) return;
  hfGet();
}
/* 맞은 괴물의 몸: 납작해졌다 돌아온다. 가로 · 세로 배율과 그릴 자리(발). 제 모양이면 null */
function hfPose(e) {
  const q = e.hq,
    F = HF;
  if (!q || !F || F.g !== G || !hfLv()) return null;
  const t = F.t - q.t,
    u = t / HFK.squash;
  if (!(u >= 0 && u < 1)) return null;
  const s = Math.cos(u * Math.PI * 1.75) * Math.pow(1 - u, 1.3) * 0.5 * q.k,
    still = t < HFK.still && !e.boss;
  return {
    sx: 1 + s,
    sy: 1 - s * 0.8,
    x: still ? q.x + (Math.floor(F.t * 60 + 0.5) % 2 ? 1.2 : -1.2) * Math.min(1, q.k) : e.x,
    y: still ? q.y : e.y
  };
}
/* 맞아서 하얗게 번쩍임. 강적은 쉴 새 없이 맞아, 그때마다 번쩍이면 모습이 보이지 않는다: 방 보스는 0.4초(v0.77), 엘리트와 보스는 0.32초에 한 번(끔이면 맞을 때마다) */
function hitFlash(e, t) {
  const gap = e.side ? 0.4 : hfLv() && (e.boss || e.elite) ? 0.32 : 0;
  if (gap && G.time < (e.flT || 0)) return;
  e.flash = t;
  if (gap) e.flT = G.time + gap;
}
/* 이 장면에 판이 흐를 몫(0~1). 판의 걸음(1/60초)과 차례는 그대로이고 몇 걸음 갈지만 바뀐다 */
function hfPace(dt) {
  if (!G || !hfLv()) return 1;
  const F = hfGet();
  let p = 1;
  if (F.hold > 0) {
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
  return p;
}
/* 불꽃. 밤 어둠보다 위, 보스 경고 · 피해 숫자 · 괴물 탄보다 아래에 그린다(render) */
function hfDraw() {
  if (!HF || HF.g !== G || !hfLv()) return;
  for (const q of HF.sp) {
    const u = q.t / q.m;
    b.globalAlpha = 1 - u * u;
    b.strokeStyle = q.c;
    b.lineWidth = u < 0.4 ? 2 : 1;
    b.beginPath();
    b.moveTo(q.x, q.y);
    b.lineTo(q.x - q.vx * 0.04, q.y - q.vy * 0.04);
    b.stroke();
  }
  b.globalAlpha = 1;
}
