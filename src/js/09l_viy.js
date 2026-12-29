/* ======================= v0.79 분필 동그라미의 밤 (제2막 뒤) =======================
   설계: docs/superpowers/specs/2026-12-28-side-acts-design.md · 출처: 니콜라이 고골 「비이」(1835)
   검은 흙에 덮인 땅딸막한 몸, 뿌리 같은 팔다리, 쇠 얼굴과 쇠손가락, 땅까지 늘어진 눈꺼풀은 소설의 글 그대로다. 교회와 성상은 그리지 않고 버려진 방앗간으로 옮겼다.
   9초마다 졸개들이 눈꺼풀을 들어 올린다. 뜬 동안 분필 동그라미 밖에 있으면 들켜서 크게 다치고 눈은 바로 감긴다.
   안에 있으면 끝까지 나를 찾느라 뜨고 있고, 뜬 눈은 두 배로 아프다 → 숨은 채로 때리는 것이 놀이의 핵심이다. 동그라미는 한 번 쓰면 지워지고 다른 자리에 그려진다 */
const VY = {
  first: 5, // 처음 들어 올리는 때
  every: 9, // 들어 올리기 시작하는 틈
  cue: 1.6, // 들어 올리는 동안
  open: 2.4, // 뜬 동안
  r: 34, // 동그라미의 반지름(가로). 세로는 k배
  k: 0.86,
  seen: 0.2, // 들키면 잃는 체력(최대 체력)
  call: 5, // 들키면 몰려나오는 졸개
  weak: 2, // 뜬 눈이 받는 피해
  shut: 0.018, // 1초에 깎일 수 있는 몫: 감은 동안 · 뜬 동안
  wide: 0.1,
  sec: 24,
  mobs: 2.2,
  draw: 1, // 새 동그라미를 다 긋는 데
  cd: 0.9, // 공격을 마치고 쉬는 시간(난이도의 G.mods.bossCd를 곱함) · 체력이 절반 아래일 때
  cd2: 0.6,
  room: 2.3, // 다음에 들어 올릴 때까지 이만큼 남아야 공격을 시작한다
  root: 0.4, // 이어 솟는 뿌리 · 이어 가리키는 쇠손가락의 틈
  point: 0.5,
  away: 18, // 비이는 동그라미의 금에서 이만큼 밖에 멈춘다
  stand: 60 // 눈을 뜰 때 서는 자리: 동그라미의 가운데에서
};
/* 동그라미의 가운데에서 잰 거리(가로로 고친 값) */
const viyFar = (c, o) => Math.hypot(o.x - c.x, (o.y - c.y) / VY.k);
/* 내가 안에 있는가. 금을 밟은 것까지는 봐준다 */
const viyIn = h => viyFar(h.C, G.P) < VY.r + 2;
function viyStart(h) {
  h.boss = sideSpawn('viy', 0, -HID.chalk.hh + 46, VY.sec, {cap: VY.shut, cd: 1, turn: 2, at: 0, pose: 0});
  h.nx = VY.first;
  h.gz = {s: 0, t: VY.first}; // s 0 감음 · 1 들어 올림 · 2 뜸, t 남은 시간
  h.R = []; // 솟은 뿌리의 그림
  h.L = []; // 날아가는 흙덩이의 그림
  h.D = [];
  h.C = viyRing(h);
}
/* 다음 동그라미의 자리: 나에게서 걸어갈 만하고(75~150칸), 옛 자리와 비이에게서 떨어진 곳. 다 맞는 데가 없으면 가장 덜 어긋난 곳 */
function viyRing(h) {
  const E = HID.chalk,
    P = G.P,
    d = (x, y, q) => Math.hypot(x - q.x, y - q.y);
  let best = null;
  for (let i = 0; i < 80 && !(best && !best.bad); i++) {
    const x = rnd(-1, 1) * (E.hw - VY.r - 6),
      y = rnd(76 - E.hh, E.hh - VY.r - 4), // 위쪽은 비이가 끌려와 설 자리를 남긴다
      p = d(x, y, P),
      bad = Math.max(0, 75 - p) + Math.max(0, p - 150) + (h.C ? Math.max(0, 80 - d(x, y, h.C)) : 0) + Math.max(0, 62 - d(x, y, h.boss)) * 1.5;
    if (!best || bad < best.bad) best = {x, y, bad};
  }
  return {x: best.x, y: best.y, t0: G.time, seed: 1 + ((rand() * 90) | 0)};
}
/* 졸개들이 비이를 동그라미 앞으로 끌고 온다(소설에서도 원 앞에 데려다 세운다). 동그라미 둘레를 돌아 늘 위쪽에 서므로 뜬 눈이 나와 함께 보인다 */
function viyLead(h) {
  const e = h.boss,
    c = h.C,
    x = clamp((e.x - c.x) * 0.5, -34, 34),
    a0 = Math.atan2((e.y - c.y) / VY.k, e.x - c.x),
    a1 = Math.atan2(-Math.sqrt(VY.stand ** 2 - x * x), x);
  let d = a1 - a0;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  h.lead = {a: a0, d, r: Math.max(viyFar(c, e), VY.r + VY.away), t: h.gz.t - 0.35};
  e.soft = 1; // 끌려오는 동안과 찾는 동안은 부딪혀도 다치지 않는다
}
function viyLift(h) {
  const e = h.boss;
  sideCut(e);
  h.nx += VY.every;
  h.gz = {s: 1, t: VY.cue + h.gz.t};
  viyLead(h);
  h.say = {txt: _t('눈꺼풀을 들어 올려라. 보이지 않는다.'), t: G.time + 1.5};
  sfx('x_lids', e.x);
}
function viyOpen(h) {
  const e = h.boss;
  h.gz = {s: 2, t: VY.open + h.gz.t};
  e.pose = 2;
  e.weak = VY.weak;
  e.cap = VY.wide;
  h.cut = Array.from({length: sideN()}, (_, i) => 0.35 + i * 0.8); // 동그라미를 가르는 뿌리의 때
  sfx('x_gaze', e.x);
}
function viyShut(h) {
  const e = h.boss;
  e.pose = 0;
  e.weak = e.soft = 0;
  e.cap = VY.shut;
  e.cd = 0.5;
  h.gz = {s: 0, t: Math.max(0.5, h.nx - h.t)};
  h.old = {...h.C, gone: G.time};
  h.C = viyRing(h);
}
/* 들켰다: 크게 다치고, 벽에서 졸개가 몰려나오고, 눈은 바로 감긴다 */
function viySeen(h) {
  const e = h.boss,
    {hw, hh} = HID.chalk;
  h.say = {txt: _t('저기 있다!'), t: G.time + 1.4};
  sfx('x_seen', e.x);
  hidHurt(VY.seen);
  if (h.done || h.out) return;
  toast(_t('비이의 눈에 띄었다'), 'red');
  for (let i = 0; i < VY.call; i++) hidMob(i % 2 ? hw : -hw, clamp(G.P.y + rnd(-110, 110), -hh, hh));
  viyShut(h);
}
/* 뜬 눈이 찾는 동안, 뿌리 하나가 동그라미를 가른다: 밖으로 나가지 말고 안에서 비켜선다 */
function viyCut(h) {
  const c = h.C,
    P = G.P,
    a = (h.ca = h.ca === undefined ? rand() * TAU : h.ca + 0.9);
  warn({kind: 'line', x: P.x - Math.cos(a) * 46, y: P.y - Math.sin(a) * 46, a, len: 92, w: 13, t: 0.95, dmg: bdmg(), col: '#a8743c', flat: 1, sb: h.boss, nm: 1, cx: c.x, cy: c.y, on2: w => {
    for (let i = 0; i < 5; i++) h.R.push({x: w.x + Math.cos(w.a) * (10 + i * 18), y: w.y + Math.sin(w.a) * (10 + i * 18), t0: G.time + i * 0.02});
  }});
}
function viyStep(h, dt) {
  const P = G.P,
    e = h.boss,
    z = h.gz,
    {hw, hh} = HID.chalk;
  if (!h.C.on) (h.C.on = 1), sfx('x_chalk', h.C.x); // 처음 것은 창이 닫힌 뒤에야 들리므로 만들 때가 아니라 여기서 낸다
  if (h.sp <= 0) {
    h.sp = VY.mobs;
    for (const s of [-1, 1]) hidMob(s * hw, rnd(-hh, hh));
  }
  z.t -= dt;
  if (z.s === 1) e.pose = z.t < 0.55 ? 3 : 0; // 막판에 눈꺼풀이 젖혀진다
  if (z.s === 0 && z.t <= 0) viyLift(h);
  else if (z.s === 1 && z.t <= 0) viyOpen(h);
  else if (z.s === 2) {
    if (!viyIn(h) && P.iframe <= 0) viySeen(h); // 맞은 직후의 무적은 잠깐 봐줄 뿐이다: 풀릴 때 아직 밖이면 들킨다
    else if (z.t <= 0) viyShut(h);
    else if (h.cut.length && VY.open - z.t >= h.cut[0]) h.cut.shift(), viyCut(h);
  }
  if (h.done) return;
  // 비이는 동그라미에 들어서지 못한다. 불이 켜진 동안(들어 올릴 때부터 감을 때까지)은 졸개도
  const c = h.C,
    out = (o, r, v) => {
      const d = viyFar(c, o) || 0.01;
      if (d >= r) return;
      const k = Math.min(r - d, v * dt) / d;
      o.x += (o.x - c.x) * k + (d < 1 ? v * dt : 0);
      o.y += (o.y - c.y) * k;
    };
  out(e, VY.r + VY.away, 90);
  if (h.gz.s) for (const o of G.enemies) if (!o.dead && !o.side) out(o, VY.r + 7, 170);
}
/* 공격 셋(눈이 감긴 동안만). 가리키는 대로 땅이 움직인다. 난이도마다 잇는 수가 다르다: 쉬움 한 번 · 보통 두 번 · 어려움 세 번 */
const VY_ACT = [
  // 땅속뿌리: 비이의 발밑에서 나를 향해 차례로 솟는다. 이어지는 줄은 조금 비껴서
  (h, e) => {
    const L = [];
    for (let k = 0; k <= sideN(); k++)
      L.push([k * VY.root, () => {
        const {hw, hh} = HID.chalk,
          a = angTo(e, G.P) + [0, 0.42, -0.42][k];
        for (let i = 0; i < 6; i++) {
          const x = e.x + Math.cos(a) * (32 + i * 29),
            y = e.y + Math.sin(a) * (32 + i * 29);
          if (Math.abs(x) > hw + 8 || Math.abs(y) > hh + 8) break;
          warn({x, y, r: 16, t: 0.74 + i * 0.11, dmg: bdmg(), col: '#a8743c', sb: e, nm: i || k ? 1 : 0, on2: w => h.R.push({x: w.x, y: w.y, t0: G.time})});
        }
      }]);
    sideAct(e, sideN() * VY.root + 0.85, L);
  },
  // 흙덩이: 몸의 검은 흙을 떼어 던진다. 떨어진 자리에서는 발이 느려진다
  (h, e) => {
    const P = G.P,
      n = [3, 4, 6][sideN()],
      a = rand() * TAU,
      {hw, hh} = HID.chalk;
    for (let i = 0; i < n; i++) {
      const q = a + (i * TAU) / (n - 1),
        d = i ? 44 + (i % 2) * 16 : 0,
        x = clamp(P.x + Math.cos(q) * d, -hw, hw),
        y = clamp(P.y + Math.sin(q) * d * 0.85, -hh, hh),
        t = 0.9 + i * 0.1;
      h.L.push({x0: e.x, y0: e.y - 44, x, y, t0: G.time, t, s: i});
      warn({x, y, r: 19, t, dmg: bdmg(), col: '#8a6844', sb: e, nm: i ? 1 : 0, on2: w => G.ezones.push({x: w.x, y: w.y, r: 20, life: 2.6, max: 2.6, slow: 1, col: '#7a5a3c'})});
    }
    sideAct(e, 0.9, []);
  },
  // 쇠손가락: 가리킨 줄을 따라 땅이 갈라진다. 이어질 때마다 나를 다시 가리킨다
  (h, e) => {
    const L = [];
    for (let k = 0; k <= sideN(); k++) L.push([k * VY.point, () => warn({kind: 'line', x: e.x, y: e.y - 6, a: Math.atan2(G.P.y - e.y + 6, G.P.x - e.x), len: 220, w: 20, t: 0.8, dmg: bdmg(), col: '#c8c8cc', flat: 1, sb: e, nm: k ? 1 : 0})]);
    sideAct(e, sideN() * VY.point + 0.8, L);
  }
];
function viyFoe(h, e, dt) {
  if (h.gz.s === 1) {
    const q = h.lead,
      u = clamp(1 - (h.gz.t - 0.35) / q.t, 0, 1),
      k = u * u * (3 - 2 * u),
      a = q.a + q.d * k,
      r = q.r + (VY.stand - q.r) * k;
    return [(h.C.x + Math.cos(a) * r - e.x) / dt, (h.C.y + Math.sin(a) * r * VY.k - e.y) / dt];
  }
  if (h.gz.s) return [0, 0]; // 찾는 동안은 서 있다
  const P = G.P;
  if (sideActing(e, dt)) return [0, 0];
  e.cd -= dt;
  if (e.cd <= 0 && h.gz.t > VY.room) {
    e.cd = (e.hp < e.maxHp / 2 ? VY.cd2 : VY.cd) * G.mods.bossCd;
    e.turn = (e.turn + 1) % 3;
    VY_ACT[e.turn](h, e);
    sfxBoss(e, 'act');
    return [0, 0];
  }
  const a = angTo(e, P),
    s = e.spd * (0.65 + 0.35 * Math.sin(h.t * 5)); // 휜 다리로 비척거리며 온다
  return Math.hypot(P.x - e.x, P.y - e.y) > 26 ? [Math.cos(a) * s, Math.sin(a) * s] : [0, 0];
}
/* 쓰러지면 닭이 운다. 몸은 흙더미로 무너지고 졸개는 벽 틈으로 달아난다 */
function viyFell(h, e) {
  h.D.push({x: e.x, y: e.y, t0: G.time});
  // 달아나는 것은 그림뿐이다(괴물은 이긴 순간 모두 거둔다). 눈꺼풀을 들던 둘도 함께
  h.run = G.enemies
    .filter(o => !o.side && !o.dead)
    .slice(0, 16)
    .map(o => ({s: ESPR[o.spr] || ESPR[o.kind], x: o.x, y: o.y}));
  if (h.gz.s) for (const s of [-1, 1]) h.run.push({s: VYA.gnome[0], g: 1, x: e.x + s * 39, y: e.y + 3});
  h.run.forEach((o, i) => Object.assign(o, {t0: G.time, d: o.x < 0 ? -1 : 1, v: 95 + (i % 5) * 16}));
  h.gz = {s: 0, t: 9};
  particle(e.x, e.y - 24, '#5a4634', 40, 80, 1.1);
  sfx('x_cock');
}
/* ── 그림 ── */
const VYA = (() => {
  const L = '#0c0810',
    art = (w, h, k, f) => {
      const c = new P2X(w, h, k, 6);
      f(c);
      return c.c.spr(L);
    };
  /* 비이. lid: 0 늘어진 눈꺼풀 · 1 반쯤 들림 · 2 뜬 눈. point면 쇠손가락으로 가리킨다. 머리에 솟은 뿌리는 땅속 임금의 관처럼 */
  const viy = (j, lid, point) =>
    art(128, 104, 0.7, c => {
      const E1 = '#17120f',
        E2 = '#2a211a',
        E3 = '#40332a',
        R1 = '#4c3826',
        R2 = '#74583a',
        R3 = '#9a7a52',
        I1 = '#3a424e',
        I2 = '#67727f',
        I3 = '#9caab8',
        I4 = '#d6e0ea',
        S1 = '#564b45',
        S2 = '#81746a',
        S3 = '#a89c8e';
      for (const s of [-1, 1]) {
        // 휜 다리: 굵은 뿌리가 발가락으로 갈라진다
        const X = x => 64 + s * x,
          q = s < 0 ? j : -j;
        c.l(X(12), 74, X(24), 84 - q, R1, 12).l(X(24), 84 - q, X(19), 98, R1, 10).l(X(14), 75, X(25), 84 - q, R2, 5).l(X(25), 84 - q, X(20), 96, R2, 4);
        for (const [a, y, t] of [[34, 101, 4], [27, 103, 4], [16, 103, 4], [9, 101, 3.4]]) c.l(X(20), 96, X(a), y, R1, t).l(X(20), 95, X(a), y - 1.4, R2, 1.4);
      }
      // 몸: 넓은 흙더미와 비어져 나온 잔뿌리
      c.p([[34, 40], [44, 26], [64, 20], [84, 26], [94, 40], [100, 62], [94, 80], [78, 88], [50, 88], [34, 80], [28, 62]], E1).p([[40, 40], [50, 28], [66, 23], [82, 29], [90, 42], [94, 60], [86, 74], [64, 80], [46, 74], [36, 60]], E2);
      for (const [x, y, w] of [[36, 48, 7], [86, 46, 8], [90, 62, 6], [33, 64, 6], [42, 78, 8], [76, 80, 9], [58, 82, 7], [82, 34, 6], [44, 32, 6]]) c.p([[x, y], [x + w * 0.5, y - w * 0.45], [x + w, y], [x + w * 0.8, y + w * 0.5], [x + w * 0.2, y + w * 0.5]], E3).r(x + w * 0.3, y - 1, w * 0.3, 1.2, '#5e4c3e');
      for (const [x, y, a, b2] of [[37, 56, 30, 62], [92, 54, 99, 60], [46, 84, 42, 92], [82, 84, 87, 91], [62, 86, 62, 93]]) c.l(x, y, a, b2, R2, 1.6);
      // 팔: 마디진 뿌리. 손가락 하나는 쇠
      for (const s of [-1, 1]) {
        const X = x => 64 + s * x;
        if (s > 0 && point) {
          c.l(X(28), 42, X(40), 34, R1, 11).l(X(40), 34, X(50), 38, R1, 8).l(X(29), 40, X(40), 32, R2, 4).l(X(40), 32, X(49), 36, R3, 2.4).e(X(50) - 5, 34, X(50) + 5, 44, R1).e(X(50) - 3, 35, X(50) + 3, 41, R2);
          c.l(X(50), 42, X(54), 48, R1, 3).l(X(48), 43, X(50), 50, R1, 3).l(X(52), 38, X(62), 36.4, I2, 4.6).l(X(52), 36.6, X(62), 35.2, I4, 1.8);
          continue;
        }
        c.l(X(29), 42, X(42), 54 + j, R1, 11).l(X(42), 54 + j, X(40), 72 + j, R1, 8).l(X(30), 41, X(43), 52 + j, R2, 4).l(X(43), 53 + j, X(41), 70 + j, R3, 2.4).e(Math.min(X(38), X(46)), 50 + j, Math.max(X(38), X(46)), 58 + j, R2);
        for (const [a, y] of [[48, 83], [42, 86], [36, 85], [31, 81]]) c.l(X(40), 71 + j, X(a), y + j, R1, 3.4).l(X(40), 70 + j, X(a), y - 1.6 + j, R2, 1.4);
        if (s > 0) c.l(X(43), 73 + j, X(49), 84 + j, I2, 3.4).l(X(44), 73 + j, X(49.6), 83 + j, I4, 1.2);
      }
      // 쇠 얼굴과 뿌리의 관
      for (const [x, y, a, b2, t] of [[46, 20, 38, 6, 4], [53, 16, 50, 0, 4], [63, 14, 65, -5, 4.6], [73, 16, 79, 0, 4], [82, 20, 91, 7, 4], [50, 10, 44, 5, 2], [77, 9, 84, 6, 2], [65, 4, 60, -2, 2]]) c.l(x, y, a, b2, R1, t).l(x, y, a, b2, R2, t * 0.4);
      c.p([[43, 24], [50, 13], [64, 9], [78, 13], [85, 24], [84, 42], [76, 54], [64, 58], [52, 54], [44, 42]], I1).p([[47, 24], [53, 15], [64, 12], [75, 15], [81, 24], [79, 40], [72, 50], [64, 54], [56, 50], [49, 40]], I2).p([[53, 15], [64, 12], [70, 13.4], [60, 18], [52, 26], [48, 26]], I3);
      c.p([[61, 25], [67, 25], [70, 39], [64, 43], [58, 39]], I3).p([[61, 25], [64, 25], [62, 40], [58, 39]], I4).p([[58, 39], [64, 43], [70, 39], [68, 42], [64, 45], [60, 42]], I1).r(54, 47, 20, 4, '#120d10');
      for (let x = 55; x < 73; x += 3.2) c.r(x, 47, 1.8, 1.8, I3).r(x + 1, 49.6, 1.8, 1.4, I2); // 쇠 이빨
      for (const [x, y] of [[49, 21], [78, 21], [51, 45], [76, 45], [64, 16]]) c.r(x, y, 2, 2, I4); // 못
      for (const [x, y, h] of [[52, 41, 7], [76, 34, 9], [66, 18, 6]]) c.r(x, y, 1.6, h, '#8c4c2c'); // 녹물
      for (const s of [-1, 1]) {
        const X = x => 64 + s * x;
        if (lid === 2) {
          // 뜬 눈: 어두운 눈구멍 속의 바늘 같은 눈동자
          c.p([[X(3), 27], [X(8), 20], [X(20), 18.6], [X(23), 27], [X(20), 38], [X(10), 40.6], [X(4), 36]], '#0a0709').e(X(12) - 7.4, 22.4, X(12) + 7.4, 37.4, '#c9b93e').e(X(12) - 6.6, 23.2, X(12) + 6.6, 36.4, '#f4ec9c').e(X(12) - 4.4, 25.6, X(12) + 4.4, 34.2, '#e0a52c').e(X(12) - 3.2, 26.8, X(12) + 3.2, 33, '#fff8d0').e(X(12) - 1.5, 28, X(12) + 1.5, 31.8, '#140806');
          c.l(X(18.6), 26, X(16), 28, '#b8402c', 1).l(X(18.8), 32, X(16.4), 31, '#b8402c', 1).l(X(6), 34.6, X(8), 32.8, '#b8402c', 1).l(X(4), 25.4, X(20), 19.6, '#20262e', 2.4);
          // 갈래 막대에 걸려 천막처럼 들린 눈꺼풀
          c.p([[X(4), 23], [X(12), 18.6], [X(24), 17], [X(40), 17], [X(47), 22.6], [X(56), 21.6], [X(61), 27], [X(60), 46], [X(56), 58], [X(53), 49], [X(49), 57], [X(46), 44], [X(42), 48], [X(39), 34], [X(30), 26], [X(18), 23.4], [X(8), 25]], S1);
          c.p([[X(7), 22.6], [X(13), 20], [X(24), 18.6], [X(39), 18.8], [X(46), 24.4], [X(56), 23.6], [X(58.6), 28], [X(57), 44], [X(54), 45], [X(50), 49], [X(46.4), 38], [X(42), 40], [X(39.6), 30], [X(30), 23.6], [X(18), 21.4]], S2);
          c.l(X(22), 19.6, X(38), 20.4, S3, 1.6).l(X(48), 26, X(56), 25.4, S3, 1.6).l(X(41), 24, X(45), 37, S1, 1.4).l(X(47), 28, X(50), 45, S1, 1.2).l(X(54), 28, X(55), 42, S1, 1.2);
          for (const [x, y] of [[60, 46], [57, 57], [54, 50], [50, 57], [47, 46], [43, 48]]) c.l(X(x), y, X(x + 1.4), y + 6, '#140e10', 1.3); // 속눈썹
        } else if (lid === 1) {
          // 반쯤 들린 눈꺼풀: 아래에서부터 젖혀지며 어둠 속의 빛이 샌다
          c.p([[X(4), 30], [X(21), 28], [X(20), 38], [X(10), 40], [X(4), 36]], '#0a0709').l(X(8), 36, X(17), 35, '#d8c050', 1.8);
          c.p([[X(3.4), 24], [X(9), 18], [X(18), 17], [X(25), 23], [X(36), 38], [X(48), 58], [X(53), 74], [X(47), 73], [X(45), 80], [X(38), 72], [X(35), 79], [X(28), 66], [X(20), 50], [X(10), 36], [X(4), 33]], S1);
          c.p([[X(5.6), 25], [X(10), 20], [X(17), 19], [X(23), 25], [X(34), 40], [X(45), 58], [X(49), 70], [X(44), 70], [X(38), 67], [X(29), 61], [X(22), 48], [X(12), 34], [X(6), 31]], S2);
          c.l(X(14), 22, X(30), 42, S3, 1.8).l(X(30), 42, X(42), 62, S3, 1.6).l(X(10), 27, X(27), 50, S1, 1.2).l(X(27), 50, X(38), 68, S1, 1.2).l(X(22), 28, X(40), 53, S1, 1.2);
          for (const [x, y] of [[52, 74], [47, 74], [44, 80], [38, 73], [34, 79], [29, 68]]) c.l(X(x), y, X(x + 1.6), y + 5, '#140e10', 1.3);
        } else {
          // 땅까지 늘어진 눈꺼풀: 주름진 휘장처럼. 끝의 속눈썹이 바닥을 쓴다
          c.p([[X(3.4), 24], [X(9), 18], [X(18), 17], [X(24), 24], [X(27), 42], [X(27), 64], [X(31), 88], [X(33), 100], [X(27), 98], [X(24), 103], [X(19), 98], [X(14), 102], [X(9), 97], [X(8), 80], [X(5.4), 58], [X(4), 38]], S1);
          c.p([[X(5.6), 25], [X(10), 20], [X(17), 19], [X(21.6), 25], [X(24), 42], [X(24), 64], [X(27), 88], [X(28), 95], [X(24), 98], [X(19), 94], [X(14), 97.4], [X(11), 93], [X(10.4), 80], [X(8), 58], [X(6.8), 38]], S2);
          c.p([[X(11), 22], [X(15), 21], [X(17), 44], [X(15.6), 70], [X(18), 92], [X(15), 93], [X(12.6), 72], [X(11.6), 44]], S3).l(X(21), 34, X(22.4), 66, S1, 1.4).l(X(22.4), 66, X(25), 90, S1, 1.4).l(X(8.4), 44, X(10.6), 78, S1, 1.2);
          for (const [y, a, b2] of [[29, 6.4, 20], [35, 7, 21], [43, 7.6, 23], [53, 8.4, 23], [64, 9, 23.6], [75, 10, 25], [85, 10.6, 26]]) c.l(X(a), y, X((a + b2) / 2), y + 2.4, S1, 1.1).l(X((a + b2) / 2), y + 2.4, X(b2), y + 0.4, S1, 1.1);
          for (const [x, y] of [[9, 97], [13, 101], [16.6, 100], [20, 98.4], [23.6, 102], [27, 98], [31.6, 99.6]]) c.l(X(x), y, X(x + 1.8), y + 5, '#140e10', 1.5);
        }
      }
    });
  /* 땅속 졸개: 갈래 막대로 눈꺼풀을 받친다. up이 아니면 막대를 비껴 들고 뛴다 */
  const gnome = (j, up) =>
    art(34, 96, 0.72, c => {
      if (up) c.l(17, 84, 15, 14, '#4a3624', 3).l(16, 84, 14.4, 14, '#8a6a48', 1.2).l(15, 16, 9, 3, '#4a3624', 2.8).l(15, 16, 22, 3, '#4a3624', 2.8).l(14, 14, 9, 4, '#8a6a48', 1);
      else c.l(4, 86, 29, 44, '#4a3624', 3).l(4, 85, 28, 44, '#8a6a48', 1.2).l(29, 44, 29, 35, '#4a3624', 2.6).l(29, 44, 34, 39, '#4a3624', 2.6);
      c.l(12, 84, 10 - j, 94, '#4a3a2c', 4.4).l(21, 84, 23 + j, 94, '#4a3a2c', 4.4).e(7, 68, 26, 88, '#4a3c30').e(10, 69, 23, 84, '#66543f').e(6, 53, 27, 72, '#6a5744').e(8, 54, 24, 68, '#8a7256').p([[4, 58], [8, 56], [8, 63]], '#6a5744').p([[29, 58], [25, 56], [25, 63]], '#6a5744');
      c.r(10, 60, 4.4, 4, '#fbeb86').r(18, 60, 4.4, 4, '#fbeb86').r(12, 61, 1.8, 2.2, '#1a1008').r(19.6, 61, 1.8, 2.2, '#1a1008').l(12, 67, 21, 67, '#20160e', 1.3).l(12, 54, 9, 49, '#8a6a48', 1.5).l(20, 54, 23, 48, '#8a6a48', 1.5);
      if (up) c.l(9, 74, 14, 58, '#66543f', 3.4).l(24, 74, 17, 48, '#66543f', 3.4).e(13, 45, 19, 51, '#8a7256').e(11, 55, 17, 61, '#8a7256');
      else c.l(9, 74, 8, 81, '#66543f', 3.4).l(24, 74, 20, 62, '#66543f', 3.4).e(5, 78, 11, 84, '#8a7256').e(16, 58, 22, 64, '#8a7256');
    });
  /* 솟아오른 뿌리 */
  const root = art(20, 30, 0.8, c => {
    c.p([[4, 30], [8, 12], [12, 0], [13, 12], [16, 30]], '#4c3826').p([[7, 29], [10, 13], [12, 3], [12, 14], [12, 29]], '#8a6a46').l(8, 20, 2, 12, '#4c3826', 2.6).l(13, 18, 18, 9, '#4c3826', 2.6).l(8, 19, 3, 12.6, '#8a6a46', 1).p([[0, 30], [4, 26], [16, 26], [20, 30]], '#2a211a');
  });
  const clod = art(16, 14, 0.9, c => {
    c.p([[1, 8], [4, 2], [10, 0], [15, 5], [14, 11], [8, 14], [2, 12]], '#2a211a').p([[4, 7], [7, 3], [11, 3], [12, 7], [8, 9]], '#584636').l(12, 11, 16, 14, '#74583a', 1.4);
  });
  /* 무너진 흙더미: 뿌리의 관과 쇠 얼굴 한 조각이 남는다 */
  const heap = art(92, 40, 0.8, c => {
    c.p([[2, 38], [14, 24], [30, 14], [46, 9], [64, 15], [80, 26], [90, 38]], '#17120f').p([[8, 37], [18, 26], [32, 17], [46, 12], [62, 18], [76, 28], [84, 37]], '#2f251d');
    for (const [x, y, w] of [[18, 30, 8], [34, 22, 7], [58, 24, 9], [70, 32, 8], [44, 30, 10]]) c.p([[x, y], [x + w / 2, y - w * 0.4], [x + w, y], [x + w * 0.7, y + w * 0.4]], '#4a3b30');
    for (const [x, y, a, b2] of [[30, 16, 22, 4], [40, 11, 36, -2], [52, 11, 57, -1], [62, 16, 71, 6]]) c.l(x, y, a, b2, '#4c3826', 3.4).l(x, y, a, b2, '#8a6a46', 1.2);
    c.p([[40, 20], [47, 16], [55, 19], [56, 29], [48, 34], [41, 29]], '#67727f').p([[42, 21], [47, 18], [52, 20], [46, 26]], '#9caab8').r(43, 30, 9, 1.8, '#120d10');
  });
  return {man: [viy(0, 0), viy(2, 0), viy(0, 0, 1), viy(0, 2), viy(0, 1)], gnome: [gnome(0, 0), gnome(3, 0), gnome(0, 1)], root, clod, heap};
})();
sideDef(
  'viy',
  {
    n: '눈꺼풀이 긴 비이',
    st: 2,
    A: '#74583a',
    B: '#67727f',
    spd: 26,
    r: 12,
    d: '땅속 것들의 우두머리. 눈꺼풀이 땅까지 늘어져 제 손으로는 뜨지 못한다. 졸개들이 들어 올린다.',
    src: '고골 「비이」(1835)',
    sk: [
      {n: '땅속뿌리', d: '줄지어 솟는다. 옆으로 비킨다'},
      {n: '흙덩이', d: '떨어진 자리는 발이 느려진다'},
      {n: '쇠손가락', d: '가리킨 줄을 벗어난다'}
    ]
  },
  VYA.man
);
/* 톱니바퀴(윗벽의 방아 장치) */
function viyGear(x, X, Y, r, n, c1, c2, c3) {
  x.save();
  x.translate(X, Y);
  for (let i = 0; i < n; i++) {
    x.save();
    x.rotate((i / n) * TAU + 0.1);
    x.fillStyle = c1;
    x.fillRect(r - 2, -2.5, 7, 5);
    x.restore();
  }
  for (const [w, c, q, a, z] of [[7, c1, r - 2, 0, TAU], [3, c2, r - 1, Math.PI * 0.9, Math.PI * 1.9]]) {
    x.lineWidth = w;
    x.strokeStyle = c;
    x.beginPath();
    x.arc(0, 0, q, a, z);
    x.stroke();
  }
  for (let i = 0; i < 6; i++) {
    x.save();
    x.rotate((i / 6) * TAU + 0.35);
    x.fillStyle = c1;
    x.fillRect(0, -2.5, r - 4, 5);
    x.fillStyle = c3;
    x.fillRect(4, -1.5, r - 9, 1);
    x.restore();
  }
  for (const [q, c] of [[6, c2], [2.4, '#17120f']]) {
    x.fillStyle = c;
    x.beginPath();
    x.arc(0, 0, q, 0, TAU);
    x.fill();
  }
  x.restore();
}
/* 버려진 방앗간: 판돌 바닥, 톱니바퀴와 자루, 기대어 세운 맷돌, 창으로 든 달빛 */
function viyGround(h, cx, cy) {
  const {hw, hh} = HID.chalk,
    top = -hh - 60;
  sideOut('millOut', 48, cx, cy, F => {
    F('#0b0c0e', 0, 0, 48, 48);
    for (let j = 0; j < 4; j++) for (let i = -1; i < 3; i++) F((i + j * 2) % 3 ? '#121417' : '#15181b', i * 22 + (j % 2) * 11 + 1, j * 12 + 1, 20, 10);
  });
  sideBg('mill', -hw - 14, top - 6, hw * 2 + 28, hh * 2 + 84, cx, cy, (F, x) => {
    F('#141210', -hw - 14, top - 6, hw * 2 + 28, hh * 2 + 84);
    F('#262a2b', -hw - 6, -hh, hw * 2 + 12, hh * 2 + 8);
    for (let y = -hh, j = 0; y < hh + 8; y += 17, j++)
      for (let X = -hw - 6 - ((j * 13) % 27), i = 0; X < hw + 6; i++) {
        const w = 22 + ((hash(j, i) * 12) | 0),
          l = Math.max(X, -hw - 6),
          r = Math.min(X + w - 1, hw + 6),
          q = hash(i * 3.1, j * 1.7);
        X += w;
        if (r <= l) continue;
        F(q > 0.76 ? '#4a504e' : q > 0.4 ? '#424846' : '#3b4140', l, y, r - l, 16);
        F('#575e5b', l + 1, y, r - l - 2, 1);
        F('#2f3433', l, y + 15, r - l, 1);
        if (q > 0.55 && r - l > 18) {
          F('#343938', l + 4 + q * 6, y + 5, 5, 1);
          F('#343938', l + 8 + q * 6, y + 6, 3, 1);
        }
      }
    // 엎질러진 밀가루와 짚
    x.globalAlpha = 0.16;
    x.fillStyle = '#e8e6d8';
    for (const [X, Y, r] of [[-84, -118, 26], [88, 96, 22], [-70, 134, 18]])
      for (let k = 0; k < 5; k++) {
        x.beginPath();
        x.ellipse(X + hash(X, k) * 16 - 8, Y + hash(Y, k) * 10 - 5, r * (0.5 + hash(k, X) * 0.6), r * 0.4 * (0.6 + hash(k, Y) * 0.6), 0, 0, TAU);
        x.fill();
      }
    x.globalAlpha = 1;
    for (let i = 0; i < 90; i++) {
      const X = -hw + hash(i, 21) * (hw * 2 - 6),
        Y = -hh + 6 + hash(i, 23) * (hh * 2 - 8);
      if (Math.abs(X) < 60 && Math.abs(Y) < 110 && i % 4) continue;
      F(['#8a7a44', '#6e6238', '#a08f56'][i % 3], X, Y, 5, 1);
      F('#8a7a44', X + 4, Y + 1, 2, 1);
    }
    // 창으로 든 달빛 한 줄기
    x.globalAlpha = 0.1;
    x.fillStyle = '#cfe0ff';
    for (const [a, b2, c, d, e] of [[34, 66, 30, -34, 40], [40, 60, 18, -20, 24]]) {
      x.beginPath();
      x.moveTo(a, -hh);
      x.lineTo(b2, -hh);
      x.lineTo(c, e);
      x.lineTo(d, e);
      x.fill();
    }
    x.globalAlpha = 1;
    // 윗벽: 널벽 · 들보 · 달이 든 창 · 톱니바퀴 · 자루
    F('#33291f', -hw - 6, top, hw * 2 + 12, 60);
    for (let X = -hw - 6, i = 0; X < hw + 6; X += 13, i++) {
      const w = Math.min(12, hw + 6 - X);
      F(i % 2 ? '#3b2f24' : '#372c21', X, top, w, 60);
      F('#241c15', X + 12, top, 1, 60);
    }
    F('#4c3b2a', -hw - 6, top + 3, hw * 2 + 12, 7);
    F('#5e4a35', -hw - 6, top + 3, hw * 2 + 12, 1);
    F('#1c1610', -hw - 6, top + 10, hw * 2 + 12, 2);
    F('#17120f', -hw - 6, -hh - 3, hw * 2 + 12, 4);
    F('#1c1610', 34, top + 15, 32, 30);
    F('#24365a', 37, top + 18, 26, 24);
    x.fillStyle = '#e9eed6';
    x.beginPath();
    x.arc(56, top + 26, 5, 0, TAU);
    x.fill();
    F('#c4ccb4', 54, top + 25, 2, 2);
    F('#c4ccb4', 57, top + 28, 2, 1);
    F('#1c1610', 48, top + 18, 2, 24);
    F('#5e4a35', 33, top + 44, 34, 3);
    viyGear(x, -58, top + 33, 25, 16, '#6a5038', '#9a7a54', '#7e6244');
    viyGear(x, -17, top + 24, 13, 9, '#5c4530', '#86684a', '#6e5439');
    F('#4c3b2a', -21, top + 38, 7, 22);
    for (const [X, Y, w, h2, c] of [[82, -hh - 18, 22, 25, '#a89a78'], [98, -hh - 12, 20, 22, '#93866a'], [86, -hh - 30, 19, 16, '#b8aa88']]) {
      F('#2a241c', X - 1, Y - 1, w + 2, h2 + 2);
      F(c, X, Y, w, h2);
      F('#d0c4a2', X + 2, Y + 1, w - 6, 2);
      F('#7a6e54', X + w - 4, Y + 2, 4, h2 - 2);
      F('#7a6e54', X + 6, Y - 4, w - 12, 4);
    }
    // 기대어 세운 맷돌
    for (const [X, Y, r] of [[-100, -hh - 4, 17], [-98, hh - 12, 15]]) {
      for (const [q, c, a] of [[r + 1.6, '#1a1c1c', 0], [r, '#6e7472', 0], [r - 2, '#868d8a', 1]]) {
        x.fillStyle = c;
        x.beginPath();
        x.arc(X - a * 1.4, Y - a * 1.6, q, 0, TAU);
        x.fill();
      }
      x.strokeStyle = '#5a605e';
      x.lineWidth = 1;
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * TAU;
        x.beginPath();
        x.moveTo(X + Math.cos(a) * 4, Y + Math.sin(a) * 4);
        x.lineTo(X + Math.cos(a + 0.35) * (r - 2), Y + Math.sin(a + 0.35) * (r - 2));
        x.stroke();
      }
      x.fillStyle = '#1a1c1c';
      x.beginPath();
      x.arc(X, Y, 3.4, 0, TAU);
      x.fill();
    }
  });
  hidGlow(56 - cx, top + 26 - cy, 40, '210,224,255', 0.5);
  hidGlow(10 - cx, -60 - cy, 96, '190,206,255', 0.12);
}
/* 분필 동그라미. a 그려진 몫(0~1), lit 불이 켜진 밝기, gone 지워진 몫. 표는 점 · 빗금 · 반달뿐이다(십자와 별을 넣지 않는다) */
function viyRingDraw(c, a, lit, gone = 0) {
  const {x, y, seed} = c,
    N = 84,
    r = VY.r;
  if (lit > 0) hidGlow(x, y, r * 1.7, '255,250,210', 0.34 * lit);
  for (const [q, w, al] of [[r, 2, 1], [r - 7, 1, 0.8]])
    for (let i = 0; i < N * a; i++) {
      const t = (i / N) * TAU - Math.PI / 2,
        k = hash(i * 1.3 + seed, q);
      if (k > 0.93 || hash(i * 0.7, seed + q) < gone * 1.25) continue;
      b.globalAlpha = al * (0.62 + 0.38 * k) * (1 - gone * 0.7);
      hidF(k > 0.4 ? '#f6f4ea' : '#cfd0c8', x + Math.cos(t) * q - w / 2, y + Math.sin(t) * q * VY.k - w / 2 + gone * 2 * k, w + (k > 0.7 ? 1 : 0), w);
    }
  b.globalAlpha = 0.9 * (1 - gone);
  for (let i = 0; i < 12 * a; i++) {
    const t = (i / 12) * TAU - Math.PI / 2 + 0.26,
      X = R(x + Math.cos(t) * (r - 3.5)),
      Y = R(y + Math.sin(t) * (r - 3.5) * VY.k),
      F = (p, q, w, h) => hidF('#f6f4ea', X + p, Y + q, w, h);
    if (i % 3 === 0) F(-1, -1, 2, 2);
    else if (i % 3 === 1) F(-1, -2, 1, 2), F(0, 0, 1, 2);
    else F(-1, -1, 3, 1), F(-1, 0, 1, 1), F(1, 0, 1, 1);
  }
  b.globalAlpha = 1;
}
/* 나를 놓친 졸개의 머리 위 */
function viyLost(x, y) {
  hidF('#241a0e', x - 4, y - 1, 8, 9);
  ['.###.', '#...#', '...#.', '..#..', '.....', '..#..'].forEach((r, j) => [...r].forEach((c, i) => c === '#' && hidF('#ffe9a0', x - 3 + i, y + j, 1, 1)));
}
function viyDraw(h) {
  const e = h.boss,
    z = h.gz,
    t = G.time;
  // 동그라미: 새로 긋는 것과 지워지는 것
  if (h.old && t - h.old.gone < 0.9) viyRingDraw(h.old, 1, 0, clamp((t - h.old.gone) / 0.9, 0, 1));
  const lit = z.s ? (LOW ? 1 : 0.8 + 0.2 * Math.sin(t * 9)) : 0;
  if (!h.done) viyRingDraw(h.C, clamp((t - h.C.t0) / VY.draw, 0, 1), lit);
  if (!h.done && t - h.C.t0 < VY.draw && !LOW) {
    // 저절로 움직이는 분필 토막
    const a = ((t - h.C.t0) / VY.draw) * TAU - Math.PI / 2,
      x = h.C.x + Math.cos(a) * VY.r,
      y = h.C.y + Math.sin(a) * VY.r * VY.k;
    hidGlow(x, y, 9, '255,255,240', 0.7);
    hidF('#ffffff', x - 1, y - 5, 3, 5);
  }
  // 두 눈의 빛이 바닥을 훑는다
  if (z.s === 2 && e && !e.dead) {
    const k = clamp((VY.open - z.t) * 5, 0, 1) * clamp(z.t * 6, 0, 1);
    b.save();
    b.globalCompositeOperation = 'lighter';
    for (const s of [-1, 1]) {
      const x = e.x + s * 8,
        y = e.y - 48,
        a = Math.PI / 2 - s * (0.5 + 0.42 * Math.sin(t * 2.6 + s)),
        g = b.createRadialGradient(x, y, 10, x, y, 220);
      g.addColorStop(0, `rgba(255,232,120,${0.6 * k})`);
      g.addColorStop(0.5, `rgba(255,214,96,${0.28 * k})`);
      g.addColorStop(1, 'rgba(255,206,80,0)');
      b.fillStyle = g;
      b.beginPath();
      b.moveTo(x, y);
      b.lineTo(x + Math.cos(a - 0.27) * 240, y + Math.sin(a - 0.27) * 240);
      b.lineTo(x + Math.cos(a + 0.27) * 240, y + Math.sin(a + 0.27) * 240);
      b.fill();
    }
    b.restore();
  }
  // 눈꺼풀을 든 졸개 둘: 달려와 받치고, 감기면 달아난다
  if (e && !e.dead && !h.done) {
    const up = z.s === 1 ? VY.cue - z.t : z.s === 2 ? 9 : h.old ? -(t - h.old.gone) : -9; // 달려온 시간(양수) · 달아난 시간(음수)
    const far = up >= 0 ? 60 * (1 - clamp(up / 0.8, 0, 1)) : up > -0.7 ? -up * 120 : null;
    if (far !== null)
      for (const s of [-1, 1]) {
        const x = e.x + s * (39 + far),
          y = e.y + 3;
        shadow(x, y - 1, 7);
        drawSpr(VYA.gnome[up > 0.8 ? 2 : LOW ? 0 : (t * 9) & 1], x, y, up < 0 ? s < 0 : s > 0, false, 1, up < 0 ? clamp(1 + up / 0.7, 0, 1) : 1);
      }
  }
  // 닭이 울면 벽 틈으로 달아난다
  if (h.run)
    for (const o of h.run) {
      const u = t - o.t0,
        x = o.x + o.d * o.v * u;
      if (Math.abs(x) > HID.chalk.hw + 10) continue;
      shadow(x, o.y - 1, 5);
      drawSpr(o.g ? VYA.gnome[LOW ? 0 : (t * 11) & 1] : o.s, x, o.y - (LOW ? 0 : Math.abs(Math.sin(u * 16 + o.v)) * 2), o.d < 0, false, 1, clamp(1.5 - u, 0, 1));
    }
  // 솟은 뿌리
  h.R = h.R.filter(r => t - r.t0 < 0.5);
  for (const r of h.R) {
    const k = (t - r.t0) / 0.5;
    if (k < 0) continue;
    const q = k < 0.2 ? k / 0.2 : k > 0.7 ? (1 - k) / 0.3 : 1,
      s = VYA.root,
      H2 = Math.max(1, Math.round(s.n.height * q));
    b.drawImage(s.n, 0, 0, s.n.width, H2, R(r.x - s.n.width / 2), R(r.y + 5 - H2), s.n.width, H2);
  }
  // 무너진 흙더미
  for (const d of h.D) {
    const k = clamp((t - d.t0) / 0.5, 0, 1);
    shadow(d.x, d.y, 34);
    if (k < 1) {
      const s = VYA.man[3],
        H2 = Math.max(1, Math.round(s.n.height * (1 - k)));
      b.globalAlpha = 1 - k * 0.6;
      b.drawImage(s.n, 0, 0, s.n.width, s.n.height, R(d.x - s.n.width / 2 - k * 6), R(d.y + 4 - H2), s.n.width + k * 12, H2);
      b.globalAlpha = k;
    }
    drawSpr(VYA.heap, d.x, d.y + 5, false, false, 1, k);
    b.globalAlpha = 1;
  }
  if (z.s === 2 && !h.done) for (const o of G.enemies) if (!o.dead && !o.side && viyFar(h.C, o) < 110) viyLost(R(o.x), R(o.y - 26));
  if (h.say && t < h.say.t && e && !e.dead) BUBQ.push({x: e.x - RCX, y: e.y - 78 - RCY, txt: h.say.txt, col: '#c9b93e', shy: 1, a: clamp((h.say.t - t) * 4, 0, 1)});
}
function viyLight(h, cx, cy) {
  const e = h.boss,
    t = G.time;
  // 날아가는 흙덩이
  h.L = h.L.filter(q => t - q.t0 < q.t);
  for (const q of h.L) {
    const k = (t - q.t0) / q.t,
      s = VYA.clod;
    b.drawImage(s.n, R(q.x0 + (q.x - q.x0) * k - cx - s.n.width / 2), R(q.y0 + (q.y - q.y0) * k - Math.sin(k * Math.PI) * 46 - cy - s.n.height / 2));
  }
  if (h.gz.s === 2 && e && !e.dead) for (const s of [-1, 1]) hidGlow(e.x + s * 8 - cx, e.y - 53 - cy, 13, '255,226,110', LOW ? 0.4 : 0.36 + 0.1 * Math.sin(t * 7));
  sideDim(100, 280, '6,8,12', 0.58);
}
HID.chalk = {
  n: '분필 동그라미의 밤',
  g: '◯',
  at: 1,
  boss: 'viy',
  bgm: 'h06',
  hw: 118,
  hh: 176,
  d: '졸개들이 비이의 눈꺼풀을 들어 올린다. 뜬 동안 분필 동그라미 안에 숨는다. 들키면 크게 다친다. 눈을 뜬 비이는 두 배로 다친다.',
  lede: '황무지의 버려진 방앗간에서 하룻밤만 지새워 달라는 부탁입니다. 「무엇이 들어오든 분필 동그라미에서 나오지 마십시오.」',
  win: '닭이 울었다',
  end: 'lose',
  start: viyStart,
  step: viyStep,
  foe: viyFoe,
  fell: viyFell,
  ground: viyGround,
  draw: viyDraw,
  light: viyLight,
  edge: (h, cx, cy) => edgeArrow(h.C.x, h.C.y, cx, cy, '#f6f4ea'),
  hud: h => (h.gz.s === 2 ? _t('아직 나오지 마라') : h.gz.s ? _t('동그라미 안에 숨어라') : _t('분필 동그라미를 찾아라'))
};
