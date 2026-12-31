/* ======================= v0.83 종 없는 암초 (제8막 뒤) =======================
   설계: docs/superpowers/specs/2026-12-28-side-acts-design.md · 출처: 로버트 사우디 「인치케이프 바위」(1802)
   암초를 알리던 종을 심술로 끊은 해적이 안개 낀 밤, 제가 없앤 종소리를 찾지 못하고 그 바위에 부딪힌다. 끊긴 종은 물방울을 올리며 가라앉는다: 여기까지가 시의 글이다.
   해적의 생김새는 시에 없다. 훔친 종을 짊어진 모습과 고래 갈비뼈 종틀은 게임이 지었다(시에서 종은 바위에 띄운 부표에 달려 있다). 해적의 이름도, 종을 단 사람의 이름도 쓰지 않는다.
   안개가 짙다: 내 둘레와 울린 종의 둘레만 보인다. 뱃사람들은 종으로만 가서 줄에 매달리고, 매달린 만큼 줄이 풀린다. 다 풀리면 종을 잃고 밀려난다.
   내가 종에 닿으면 크게 울린다 → 뱃사람은 떨어져 나가고, 곁의 해적은 짊어진 종들이 함께 울려 비틀거린다(v0.83에 더한 요령) */
const BT = {
  first: 1, // 종이 처음 저절로 울리는 때 · 그 뒤의 틈
  ring: 3,
  see: 1.6, // 그때 둘레가 보이는 시간 · 넓이
  r: 108,
  me: 46, // 안개 속에서도 늘 보이는 내 둘레
  crew: 2.2, // 뱃사람이 기어오르는 틈 · 걸음 · 줄을 잡는 거리
  walk: 32,
  grab: 34,
  hang: 6, // 한꺼번에 매달리는 수
  pull: 1.8, // 하나가 1초에 푸는 줄(처음에 100)
  clang: 7, // 내가 다시 울릴 수 있는 틈 · 들어선 뒤 처음 울릴 수 있는 때
  ready: 2.5,
  near: 20, // 종에 닿는 거리
  blast: 96, // 큰 종소리가 닿는 넓이
  clear: 3, // 그 뒤 안개가 모두 걷혀 있는 동안
  daze: 1.4, // 떨어져 나간 뱃사람이 정신을 차리는 데
  hit: 0.1, // 종들이 함께 울리면 해적이 잃는 체력 · 비틀거리는 시간
  stun: 1.2,
  spot: [32, 13], // 해적이 줄을 끊으려고 서는 자리(종의 왼쪽이나 오른쪽)
  up: 0.9, // 도끼를 치켜드는 시간 · 한 번에 끊는 줄
  chop: 7,
  reach: 46, // 내가 이만큼 안에 있으면 줄 대신 나를 친다 · 길이 · 너비 · 이어 치는 틈
  len: 56,
  w: 46,
  again: 0.55,
  wave: 0.6, // 떨어진 종에서 물결이 이어 퍼지는 틈
  sec: 24,
  cap: 0.02,
  cd: 1, // 공격을 마치고 쉬는 시간(난이도의 G.mods.bossCd를 곱함) · 체력이 절반 아래일 때
  cd2: 0.65
};
const REEF_SLOT = [[-28, -26], [29, -30], [-42, -10], [44, -12], [-15, -5], [17, -3]]; // 매달리는 자리
/* 그 자리가 지금 보이는가(안개에 가리지 않았는가) */
function reefSeen(x, y) {
  const h = G.hid,
    d = (a, c) => Math.hypot(x - a, y - c);
  return !!h.done || h.all > 0 || d(G.P.x, G.P.y) < BT.me || (h.B.see > 0 && d(0, 0) < BT.r) || h.W.some(w => d(w.x, w.y) < w.r);
}
function reefStart(h) {
  h.B = {rope: 100, t: BT.first, cd: BT.ready, see: 0, s0: -9, big: 0, n: 0}; // 종: 남은 줄, 저절로 울릴 때까지, 내가 울릴 수 있을 때까지, 둘레가 보이는 시간, 울린 때, 매달린 수
  h.all = 0; // 안개가 모두 걷혀 있는 시간
  h.fog = 1; // 안개의 짙기(그림)
  h.W = []; // 떨어진 종 둘레의 걷힌 자리
  h.T = []; // 해적이 던진 종
  h.C = []; // 떨어지는 포탄
  h.V = []; // 종소리의 물결(그림)
  h.X = []; // 물보라와 끊긴 줄(그림)
  h.D = [];
  G.P.y = 72; // 종에서 떨어져 시작한다
  hidWith();
  h.boss = sideSpawn('thief', 0, -HID.reef.hh + 50, BT.sec, {cap: BT.cap, cd: 1.2, turn: 3, at: 0, pose: 0, stun: 0});
}
/* 뱃사람 하나가 물가를 기어오른다 */
function reefCrew(h, x, y) {
  const e = spawnEnemy('crew', x, y, {novr: 1, hw: reefWalk, hang: -1, dz: 0});
  e.spd = BT.walk * rnd(0.9, 1.1);
  h.X.push({k: 'sea', x, y, t0: G.time});
  return e;
}
/* 뱃사람의 걸음: 나는 보지도 않고 종으로만 간다. 자리가 없으면 그 앞에서 기다린다 */
function reefWalk(e, spd) {
  const d = Math.hypot(e.x, e.y);
  return e.hang >= 0 || e.dz > 0 || d < BT.grab ? [0, 0] : [(-e.x / d) * spd, (-e.y / d) * spd];
}
/* 줄을 rope만큼 잃는다. 다 풀리면 종이 가라앉고 밀려난다(이 걸음에 해적이 쓰러지면 이긴 것) */
function reefRope(h, n) {
  const B = h.B,
    was = B.rope;
  if (h.out) return;
  B.rope = Math.max(0, was - n);
  if (was > 30 && B.rope <= 30 && B.rope) toast(_t('줄이 얼마 남지 않았다'), 'red');
  if (B.rope) return;
  h.out = true;
  h.fall = G.time;
  G.P.iframe = 9;
  toast(_t('줄이 끊겨 종이 가라앉았다'), 'red');
  sfx('x_sink');
}
/* 종이 울린다. big = 내가 부딪혀 울린 것 */
function reefToll(h, big) {
  Object.assign(h.B, {see: BT.see, s0: G.time, big});
  h.V.push({x: 0, y: -20, r: big ? BT.blast : BT.r, big, t0: G.time});
  sfx(big ? 'x_toll' : 'x_buoy');
}
function reefClang(h) {
  const e = h.boss;
  h.B.cd = BT.clang;
  h.B.t = Math.max(h.B.t, BT.ring);
  h.all = BT.clear;
  reefToll(h, 1);
  for (const o of G.enemies) {
    if (o.kind !== 'crew' || o.dead || Math.hypot(o.x, o.y) > BT.blast) continue;
    const a = Math.atan2(o.y + 14, o.x);
    Object.assign(o, {hang: -1, spr2: null, dz: BT.daze, soft: 1, kx: Math.cos(a) * 440, ky: Math.sin(a) * 440});
  }
  if (!e || e.dead || Math.hypot(e.x, e.y) > BT.blast) return;
  sideCut(e);
  Object.assign(e, {stun: BT.stun, pose: 3, soft: 1});
  if (meta.set.shake) G.shake = 4;
  toast(_t('짊어진 종들이 함께 울렸다'), 'gold');
  sideLose(e, BT.hit);
}
/* 던진 종이 떨어졌다: 그 자리에서 울려 물결이 퍼지고, 둘레의 안개가 잠깐 걷힌다 */
function reefWaves(h, q) {
  const n = [8, 10, 12][sideN()];
  sfx('x_buoy', q.x, false, false, 1.26);
  h.V.push({x: q.x, y: q.y - 6, r: 40, big: 0, t0: G.time});
  for (let i = 0; i < n; i++) ebul(q.x, q.y - 6, q.a + ((i + (q.k % 2) / 2) / n) * TAU, 58, {spr: 'bt_wave'});
  q.k++;
  q.t += BT.wave;
}
function reefStep(h, dt) {
  const P = G.P,
    B = h.B,
    {hw, hh} = HID.reef;
  if (h.sp <= 0) {
    h.sp += BT.crew;
    const a = rand() * TAU;
    if (G.enemies.length < 30) reefCrew(h, clamp(Math.cos(a) * hw * 1.35, -hw, hw), clamp(Math.sin(a) * hh * 1.35, -hh, hh));
  }
  // 종
  B.see = Math.max(0, B.see - dt);
  B.cd = Math.max(0, B.cd - dt);
  h.all = Math.max(0, h.all - dt);
  if ((B.t -= dt) <= 0) {
    B.t += BT.ring;
    reefToll(h, 0);
  }
  if (!B.cd && Math.hypot(P.x, P.y) < BT.near) reefClang(h);
  if (h.done) return; // 종소리에 해적이 쓰러졌다
  // 줄에 매달린 뱃사람
  const L = G.enemies.filter(e => e.kind === 'crew' && !e.dead),
    free = new Set(REEF_SLOT.keys());
  for (const e of L) free.delete(e.hang);
  B.n = 0;
  for (const e of L) {
    if (e.dz > 0) {
      if ((e.dz -= dt) <= 0) e.soft = 0;
      continue;
    }
    if (e.hang < 0) {
      if (Math.hypot(e.x, e.y) > BT.grab + 1 || !free.size) continue;
      const s = [...free].sort((a, c) => Math.hypot(REEF_SLOT[a][0] - e.x, REEF_SLOT[a][1] - e.y) - Math.hypot(REEF_SLOT[c][0] - e.x, REEF_SLOT[c][1] - e.y))[0];
      free.delete(s);
      Object.assign(e, {hang: s, soft: 1, spr2: 'crewh'}); // 매달린 뱃사람은 닿아도 다치지 않는다: 종에 다가가는 것이 벌이 되지 않게
      sfx('x_rope', e.x);
    }
    const [x, y] = REEF_SLOT[e.hang],
      k = Math.min(1, dt * 10);
    e.x += (x - e.x) * k;
    e.y += (y - e.y) * k;
    e.kx = e.ky = 0;
    if (!(e.frz > 0)) B.n++; // 얼어붙은 손은 줄을 풀지 못한다
  }
  if (B.n) reefRope(h, B.n * BT.pull * dt);
  // 던진 종과 포탄
  for (const q of h.T) if (q.s && (q.t -= dt) <= 0 && q.k <= sideN()) reefWaves(h, q);
  h.T = h.T.filter(q => !q.s || q.k <= sideN() || q.t > -0.6);
  h.W = h.W.filter(w => (w.t -= dt) > 0);
  h.C = h.C.filter(q => G.warns.includes(q.w));
  G.ebul = G.ebul.filter(q => Math.abs(q.x) < hw + 20 && Math.abs(q.y) < hh + 20);
  const k = h.all > 0 ? 7 : 2;
  h.fog += ((h.all > 0 ? 0 : 1) - h.fog) * Math.min(1, dt * k);
}
function reefAfter(h, dt) {
  h.fog = Math.max(0, h.fog - dt * 3);
  h.C = []; // 날아오던 것은 예고와 함께 사라진다: 공중에 멎어 있지 않게
  h.T = h.T.filter(q => q.s);
}
const BT_ACT = [
  // 도끼질: 종 곁에서 치켜들었다가 줄을 끊는다. 내가 가까우면 나를 크게 친다(이어 칠 때마다 다시 겨눈다)
  (h, e) => {
    const P = G.P;
    if (Math.hypot(P.x - e.x, P.y - e.y) >= BT.reach) {
      e.rope = 1;
      sideAct(e, BT.up + 0.35, [
        [BT.up, () => {
          e.pose = 2;
          h.X.push({k: 'cut', x: Math.sign(e.x || 1) * 20, y: -30, t0: G.time});
          sfx('x_snap');
          reefRope(h, BT.chop);
        }]
      ]);
      return;
    }
    e.rope = 0;
    const n = sideN(),
      L = [];
    for (let k = 0; k <= n; k++) {
      L.push([k * BT.again, () => {
        warn({kind: 'line', x: e.x, y: e.y - 4, a: Math.atan2(P.y - e.y, P.x - e.x), len: BT.len, w: BT.w, t: 0.8, dmg: bdmg(), col: '#aab4c8', flat: 1, sb: e, nm: k ? 1 : 0, on2: () => {
          e.pose = 2;
          sfx('x_axe', e.x);
        }});
      }]);
      if (k) L.push([0.8 + (k - 1) * BT.again + 0.2, () => (e.pose = 1)]);
    }
    sideAct(e, 1.05 + n * BT.again, L);
  },
  // 안개 속의 대포: 도끼를 들어 신호하면 배에서 쏜다. 하나는 내 발밑, 나머지는 둘레에
  (h, e) => {
    const P = G.P,
      {hw, hh} = HID.reef,
      n = 3 + sideN(),
      a = rand() * TAU;
    h.gun = G.time;
    sfx('x_gun', 30);
    for (let i = 0; i < n; i++) {
      const q = a + (i * TAU) / (n - 1),
        d = i ? 46 + (i % 2) * 18 : 0;
      warn({x: clamp(P.x + Math.cos(q) * d, 10 - hw, hw - 10), y: clamp(P.y + Math.sin(q) * d * 0.9, 12 - hh, hh - 8), r: 21, t: 1 + i * 0.1, dmg: bdmg(), col: '#ffa050', nm: i ? 1 : 0});
      h.C.push({w: G.warns[G.warns.length - 1]});
    }
    sideAct(e, 0.9, []);
  },
  null, // 다시 도끼질(아래)
  // 훔친 종 던지기: 내가 있던 자리로
  (h, e) => {
    const P = G.P,
      {hw, hh} = HID.reef,
      q = {x0: e.x, y0: e.y - 50, x: clamp(P.x, 14 - hw, hw - 14), y: clamp(P.y, 18 - hh, hh - 8), a: rand() * TAU, t0: G.time, s: 0, k: 0, t: 0};
    warn({x: q.x, y: q.y, r: 22, t: 1, dmg: bdmg(), col: '#ffe8c0', on2: () => {
      if (h.done) return;
      q.s = 1;
      h.W.push({x: q.x, y: q.y, r: 52, t: 1.2 + sideN() * BT.wave});
      reefWaves(h, q);
    }});
    h.T.push(q);
    sfx('x_throw', e.x);
    sideAct(e, 0.8, []);
    e.pose = 2;
  }
];
BT_ACT[2] = BT_ACT[0];
function reefFoe(h, e, dt) {
  const P = G.P,
    s = e.x < 0 ? -1 : 1;
  if (e.stun > 0) {
    if ((e.stun -= dt) <= 0) {
      e.pose = e.soft = 0;
      e.cd = 0.4;
    }
    const d = Math.hypot(e.x, e.y) || 1,
      k = e.stun > BT.stun - 0.3 ? 80 : 0; // 종소리에 밀려난다
    return [(e.x / d) * k, (e.y / d) * k];
  }
  if (sideActing(e, dt)) return e.rope ? [-s * 0.03, 0] : [0, 0]; // 줄을 끊을 때는 종을 본다
  const x = s * BT.spot[0] - e.x,
    y = BT.spot[1] - e.y,
    d = Math.hypot(x, y),
    next = (e.turn + 1) % 4;
  // 도끼질은 종 곁에 닿았거나 내가 곁에 있을 때만
  if ((e.cd -= dt) <= 0 && (next % 2 || d < 4 || Math.hypot(P.x - e.x, P.y - e.y) < BT.reach)) {
    e.cd = (e.hp < e.maxHp / 2 ? BT.cd2 : BT.cd) * G.mods.bossCd;
    e.turn = next;
    e.rope = 0;
    BT_ACT[next](h, e);
    sfxBoss(e, 'act');
    return [0, 0];
  }
  return d > 2 ? [(x / d) * e.spd, (y / d) * e.spd] : [0, 0];
}
/* 쓰러지면 짊어진 종의 무게에 끌려 물속으로 가라앉는다: 종틀 앞의 웅덩이나 물가 가운데 가까운 쪽으로 */
function reefFell(h, e) {
  const {hw, hh} = HID.reef,
    s = e.x < 0 ? -1 : 1,
    side = Math.abs(e.x) / hw > Math.abs(e.y) / hh,
    [X, Y] = Math.hypot(e.x, e.y) < 84 ? [s * 56, 26] : side ? [s * (hw + 18), e.y] : [e.x, Math.sign(e.y) * (hh + 16)];
  h.D.push({x: e.x, y: e.y, X, Y, t0: G.time, f: e.x < 0});
  sfx('x_sink', X);
}
/* ── 그림 ── */
const BTA = (() => {
  const L = '#0c0810',
    art = (w, h, k, f, m, o = L) => {
      const c = new P2X(w, h, k, 6);
      f(m ? new MapX(c, m) : c);
      return c.c.spr(o);
    },
    B1 = '#4a2f16', // 놋쇠
    B2 = '#7c5522',
    B3 = '#b08434',
    B4 = '#e6c062',
    B5 = '#fff0b0',
    S1 = '#6f7f6c', // 물에 불은 살갗
    S2 = '#9fae90',
    S3 = '#c8d2b0',
    C1 = '#5c1c28', // 두건과 줄무늬
    C2 = '#8f2f3a',
    C3 = '#c05048',
    N1 = '#141826', // 겉옷
    N2 = '#242c42',
    N3 = '#3c4868';
  /* 종 하나. 위 가운데가 (x, y), 높이 40 · 너비 46(s배). lit = 울려서 밝다 */
  const bell1 = (c, x, y, s, lit) => {
    const Q = a => a.map(([p, q]) => [x + p * s, y + q * s]),
      l = (a, d, e, f, col, t) => c.l(x + a * s, y + d * s, x + e * s, y + f * s, col, t * s);
    c.p(Q([[-7, 0], [7, 0], [13, 6], [15, 20], [18, 30], [23, 38], [-23, 38], [-18, 30], [-15, 20], [-13, 6]]), lit ? B3 : B2);
    c.p(Q([[5, 1], [13, 6], [15, 20], [18, 30], [23, 38], [9, 38], [7, 20]]), lit ? B2 : B1);
    c.p(Q([[-10, 4], [-4, 2], [-6, 20], [-11, 35], [-17, 35], [-12, 20]]), lit ? B5 : B3);
    l(-9, 6, -10.5, 22, lit ? '#ffffff' : B4, 2);
    c.p(Q([[-23, 37], [23, 37], [24, 42], [-24, 42]]), lit ? B4 : B3);
    l(-21, 38.4, -4, 38.4, lit ? '#ffffff' : B4, 1.6);
    l(-15, 27, 16, 27, B1, 1.4);
    l(-13, 9, 13, 9, B1, 1.2);
  };
  /* 종을 떼어 가는 해적. act 0 걷기 · 1 도끼를 치켜듦 · 2 내려침 · 3 종소리에 귀를 막고 비틀거림.
     등에는 큰 종 하나, 허리와 수염에는 작은 종들. 소리가 나지 않게 큰 종에는 헝겊을 물렸다 */
  const thief = (j, act) => {
    const lean = [0.06, -0.1, 0.26, -0.12][act],
      ring = act === 3 ? 1 : 0,
      c0 = new P2X(140, 116, 0.7, 6),
      c = new MapX(c0, (x, y) => [x + (104 - y) * lean, y]);
    c.p([[24, 12], [40, 12], [36, 6], [28, 6]], B1).e(27, 3, 37, 12, B2);
    bell1(c, 32, 11, 1.32, ring);
    c.p([[18, 24], [22, 20], [21, 34], [16, 40]], '#4c8a74').p([[46, 44], [50, 42], [54, 54], [49, 54]], '#3b705e'); // 푸른 녹
    c.p([[24, 66], [40, 66], [43, 74], [36, 72], [32, 79], [28, 73], [22, 76]], '#b8ae96').p([[27, 66], [37, 66], [35, 71], [30, 71]], '#e6dcc2');
    // 다리와 접어 내린 장화
    c0.p([[46, 80], [59, 80], [57 - j, 100], [45 - j, 100]], N1).p([[62, 80], [75, 80], [78 + j, 100], [66 + j, 100]], N2);
    c0.p([[44 - j, 92], [59 - j, 92], [58 - j, 109], [44 - j, 109]], '#2a1c14').p([[65 + j, 92], [80 + j, 92], [82 + j, 109], [66 + j, 109]], '#3a281a');
    c0.r(43 - j, 91, 17, 4.6, '#5a3e26').r(64 + j, 91, 17, 4.6, '#6e4e30').r(43 - j, 107, 20, 3.6, '#120c0a').r(65 + j, 107, 21, 3.6, '#120c0a');
    // 줄무늬 저고리 · 짧은 겉옷 · 허리띠 · 종을 멘 밧줄
    c.p([[46, 42], [62, 36], [78, 40], [86, 54], [84, 80], [66, 86], [46, 84], [42, 60]], '#b9ae92').p([[72, 40], [78, 40], [86, 54], [84, 80], [76, 83], [80, 60]], '#d8ceb0');
    for (let y = 46; y < 84; y += 7) c.l(47, y + 1, 84, y - 1, C2, 2.6);
    c.p([[44, 42], [56, 37], [57, 60], [54, 86], [44, 84], [40, 60]], N2).p([[44, 42], [49, 40], [48, 62], [47, 85], [44, 84], [40, 60]], N1).p([[77, 40], [83, 46], [88, 58], [87, 78], [81, 80], [82, 58]], N3);
    c.p([[42, 74], [86, 72], [87, 80], [42, 82]], '#2e1c12').r(63, 72, 9, 8, B4).r(65.4, 74.4, 4, 3.4, '#2e1c12');
    c.l(48, 41, 82, 72, '#8a6e44', 4).l(48, 40, 82, 71, '#d0b27a', 1.4);
    for (let i = 0; i < 7; i++) c.l(50 + i * 4.8, 40.6 + i * 4.4, 52 + i * 4.8, 44 + i * 4.4, '#5e4628', 1.2);
    for (const [x, s] of [[49, 0.3], [58, 0.34], [79, 0.32]]) bell1(c, x + ring * 2, 82, s, ring);
    // 도끼와 두 팔
    const axe = (x0, y0, x1, y1, a) => {
      const C = Math.cos(a),
        S = Math.sin(a),
        Q = (u, v) => [x1 + u * C - v * S, y1 + u * S + v * C];
      c.l(x0, y0, x1, y1, '#3a2616', 4.4).l(x0, y0, x1, y1, '#8a643c', 1.8);
      c.p([Q(-4, -5), Q(12, -13), Q(18, -4), Q(18, 6), Q(12, 14), Q(-4, 5)], '#4a5562').p([Q(2, -7), Q(12, -13), Q(18, -4), Q(18, 6), Q(12, 14), Q(10, 0)], '#8e9cab');
      c.p([Q(12, -13), Q(18, -4), Q(18, 6), Q(12, 14), Q(15, 0)], '#e4eef6').p([Q(-4, -4), Q(-9, -3), Q(-9, 3), Q(-4, 4)], '#39424e');
    };
    if (act === 1) {
      axe(84, 40, 104, -2, -0.35);
      c.l(80, 46, 90, 34, N3, 10).l(90, 34, 91, 24, S2, 8).e(84, 16, 97, 28, S3).l(86, 22, 95, 20, S1, 1.4);
      c.l(50, 46, 66, 34, N2, 9).l(66, 34, 82, 34, S1, 7).e(79, 29, 90, 40, S2);
    } else if (act === 2) {
      axe(78, 60, 112, 78, 0.95);
      c.l(80, 46, 88, 58, N3, 10).l(88, 58, 94, 66, S2, 8).e(88, 60, 101, 72, S3);
      c.l(50, 46, 66, 56, N2, 9).l(66, 56, 80, 60, S1, 7).e(76, 55, 87, 66, S2);
    } else if (act === 3) {
      axe(116, 66, 100, 98, 2.1);
      c.l(80, 46, 92, 40, N3, 10).l(92, 40, 84, 26, S2, 8).e(76, 17, 88, 29, S3);
      c.l(50, 46, 44, 34, N2, 9).l(44, 34, 55, 24, S1, 7).e(51, 17, 62, 28, S2);
    } else {
      axe(86, 92 - j, 102, 34 - j, -0.15);
      c.l(80, 46, 92, 58 - j, N3, 10).l(92, 58 - j, 96, 66 - j, S2, 8).e(89, 61 - j, 102, 73 - j, S3).l(92, 65 - j, 100, 64 - j, S1, 1.3).l(92, 69 - j, 100, 68 - j, S1, 1.3);
      c.l(49, 45, 42, 52, N2, 9).l(42, 52, 50, 46, S1, 6).e(47, 40, 57, 50, S2);
    }
    // 얼굴 · 종을 매단 땋은 수염 · 두건 · 귀고리
    c.p([[54, 16], [62, 8], [74, 8], [82, 16], [82, 28], [76, 36], [62, 36], [55, 28]], S1).p([[60, 14], [74, 10], [81, 17], [81, 27], [75, 34], [65, 33], [60, 26]], S2).p([[72, 14], [79, 16], [80, 24], [74, 22]], S3);
    c.p([[56, 26], [62, 29], [72, 30], [82, 27], [84, 36], [80, 46], [75, 56], [70, 47], [66, 57], [61, 46], [56, 38]], '#14121a').p([[60, 30], [70, 33], [80, 30], [80, 38], [75, 48], [70, 42], [66, 50], [62, 42]], '#2c2834');
    c.l(66, 34, 66, 48, '#4a4456', 1.3).l(75, 33, 75, 47, '#4a4456', 1.3);
    bell1(c, 66, 54, 0.26, 1);
    bell1(c, 76, 53, 0.26, 1);
    c.p([[66, 19], [72, 19.6], [71.6, 24], [66.6, 23.6]], '#141018').p([[76, 19.6], [81, 19], [80.6, 23.4], [76.4, 24]], '#141018').r(68.4, 20.4, 2.4, 2.4, '#ffc94a').r(77.4, 20.4, 2.2, 2.2, '#ffc94a');
    c.l(64, 17, 73, 19, '#14121a', 2.2).l(75.6, 19, 82, 16.6, '#14121a', 2.2).p([[73, 20], [76.6, 20], [79, 27], [73.6, 27.6]], S3).l(73.6, 27.6, 78.6, 27.4, S1, 1.2).l(68, 25, 72, 28, '#5e4a48', 1);
    c.p([[52, 18], [55, 6], [66, 0], [78, 2], [84, 12], [84, 17], [70, 13], [58, 17]], C2).p([[52, 18], [55, 6], [66, 0], [70, 1], [60, 8], [57, 17]], C1).p([[70, 2], [78, 3], [83, 11], [74, 9]], C3);
    c.p([[53, 13], [42, 8 + j], [32, 13 + j], [42, 16], [34, 22 + j], [46, 21], [54, 18]], C2).p([[52, 14], [43, 11 + j], [37, 14 + j], [46, 16]], C3);
    for (const [x, y] of [[62, 6], [70, 5], [77, 8], [66, 11]]) c.r(x, y, 2, 2, '#e6dcc2');
    c.e(56, 27, 61, 33, B4).e(57.2, 28.4, 59.8, 31.6, '#14121a');
    return c0.c.spr(L);
  };
  /* 따라온 뱃사람: 물에 불은 살갗, 바닷말이 걸린 줄무늬 옷. hang = 줄에 매달린 모습 */
  const crew = (j, hang) =>
    art(30, 40, 0.72, c => {
      if (hang) c.l(12, 28, 9 + j, 38, '#1c2234', 4.4).l(18, 28, 16 - j, 39, '#263048', 4.4).p([[8, 15], [22, 15], [22, 30], [8, 30]], '#c2b898').l(8, 19, 22, 19, C2, 2).l(8, 24, 22, 24, C2, 2);
      else {
        c.l(12, 28, 10 - j, 38, '#1c2234', 4.4).l(19, 28, 21 + j, 38, '#263048', 4.4).p([[8, 15], [23, 15], [23, 30], [8, 30]], '#c2b898').l(8, 19, 23, 19, C2, 2).l(8, 24, 23, 24, C2, 2);
        c.l(9, 17, 5, 26, S1, 3.4).l(22, 17, 27, 21, S2, 3.4).l(26, 24, 30, 12, '#c8d4e0', 1.8);
      }
      c.e(8, 3, 23, 18, S1).e(11, 5, 22, 17, S2).r(14, 9, 3, 2.6, '#ffe07a').r(19, 9, 2.6, 2.6, '#ffe07a').l(14, 14, 20, 14, '#2a3028', 1.2);
      c.p([[7, 9], [9, 2], [18, 0], [24, 5], [24, 8]], '#2f5a7a').p([[7, 7], [1, 5 + j], [2, 10 + j], [8, 10]], '#2f5a7a').l(10, 4, 20, 3, '#5a90b4', 1.4);
      c.l(9, 13, 7, 17, '#3f6a4a', 1.6).l(22, 14, 24, 18, '#3f6a4a', 1.4);
      if (hang) c.l(8, 18, 4, 8, S1, 3.2).l(4, 8, 12, -3, S1, 3).l(23, 18, 26, 8, S2, 3.2).l(26, 8, 17, -4, S2, 3);
    });
  /* 큰 종: 가운데 · 왼쪽 · 오른쪽으로 흔들린 모습과, 그 셋이 밝은 모습 */
  const bell = [0, 0.3, -0.3, 0, 0.36, -0.36].map((a, i) => {
    const X = 40,
      Y = 8,
      C = Math.cos(a),
      S = Math.sin(a),
      lit = i > 2;
    return art(80, 74, 0.64, c => {
      c.l(X, 2, X, 12, '#2a2f38', 4);
      bell1(c, X, 11, 1.2, lit);
      c.e(34, 57, 46, 68, '#2a2018').e(36, 58, 43, 65, lit ? B4 : '#6a5434').p([[52, 26], [57, 24], [60, 38], [55, 40]], '#4c8a74').p([[27, 48], [31, 44], [33, 52], [28, 54]], '#3b705e');
    }, (x, y) => [X + (x - X) * C - (y - Y) * S, Y + (x - X) * S + (y - Y) * C]);
  });
  const small = [0, 1].map(lit => art(30, 32, 0.8, c => (c.e(12, 0, 18, 6, B2), bell1(c, 15, 4, 0.56, lit), c.e(13, 26, 17, 30, B1)))); // 던진 종
  /* 종틀: 고래 갈비뼈 둘을 맞대어 세운 문과, 바위에 매어 둔 뗏목 */
  const stand = art(150, 128, 0.64, c => {
    const W2 = '#7a5a3a',
      N = '#b9b49a',
      ND = '#77725c';
    c.p([[14, 100], [136, 100], [146, 122], [4, 122]], '#46301e');
    for (let i = 0; i < 8; i++) {
      const x = 6 + i * 17.4,
        u = 15 + i * 15.1;
      c.p([[u, 101], [u + 14, 101], [x + 16, 118], [x, 118]], i % 2 ? W2 : '#6c4e32').l(u + 1, 102, x + 1, 117, '#a67e52', 1.2).r(u + 4, 107, 2, 1.6, '#46301e');
    }
    c.p([[4, 118], [146, 118], [144, 125], [6, 125]], '#33231a');
    for (const s of [-1, 1]) {
      const X = x => 75 + s * x;
      c.p([[X(58), 116], [X(50), 116], [X(46), 90], [X(41), 60], [X(31), 32], [X(14), 13], [X(0), 8], [X(0), 0], [X(18), 4], [X(38), 22], [X(51), 54], [X(56), 88]], N);
      c.p([[X(58), 116], [X(54), 116], [X(51), 90], [X(46), 58], [X(35), 28], [X(16), 8], [X(18), 4], [X(38), 22], [X(51), 54], [X(56), 88]], s < 0 ? '#ece6ca' : ND);
      for (const [x, y] of [[49, 80], [44, 56], [34, 34]]) c.l(X(x), y, X(x + 4), y - 1, ND, 1.2);
      for (const y of [104, 108, 112]) c.l(X(47), y, X(60), y - 1, '#8a6e44', 2.2);
    }
    c.p([[66, 0], [84, 0], [86, 10], [64, 10]], '#8a6e44').l(66, 3, 84, 3, '#d0b27a', 1.4).l(66, 7, 85, 7, '#5e4628', 1.4);
  });
  /* 안개 너머의 배 */
  const ship = art(230, 110, 0.8, c => {
    const K = '#1b2530',
      K2 = '#26333f',
      K3 = '#32424e';
    for (const [x, t] of [[62, -1.2], [116, -2.4], [166, 1.2]]) {
      c.l(x, 78, x, 13 + t, K, 4.6).l(x - 28, 16 + t, x + 28, 15 + t, K, 3);
      c.p([[x - 27, 17 + t], [x + 27, 16 + t], [x + 24, 34], [x + 13, 42], [x + 4, 36], [x - 6, 48], [x - 16, 39], [x - 24, 46]], K2).p([[x - 27, 17 + t], [x - 8, 17 + t], [x - 11, 42], [x - 16, 39], [x - 24, 46]], K3);
      c.l(x - 26, 17 + t, x - 34, 78, K, 1).l(x + 26, 17 + t, x + 34, 78, K, 1);
    }
    c.l(196, 74, 228, 54, K, 4).p([[14, 62], [30, 60], [34, 76], [196, 74], [212, 72], [198, 98], [184, 108], [36, 108], [22, 98]], K2).p([[14, 62], [30, 60], [34, 76], [34, 88], [24, 88]], K3).l(28, 88, 202, 86, K3, 2.4).l(30, 98, 196, 97, K, 2);
    for (let i = 0; i < 8; i++) c.r(48 + i * 17, 89, 8, 7, '#0c1218').r(49 + i * 17, 90, 6, 5, '#141c24');
    for (const x of [20, 26]) c.r(x, 68, 4, 6, '#ffb454');
    c.r(33, 52, 5, 8, '#2a2018').r(34, 53, 3, 5, '#ffd27a');
  }, null, '#10171e');
  /* 바위에 대어 놓은 쪽배 */
  const boat = art(90, 40, 0.72, c => {
    c.p([[4, 16], [86, 16], [76, 34], [14, 34]], '#3a2a1e').p([[4, 16], [86, 16], [84, 20], [6, 20]], '#7a5a3e').p([[10, 22], [80, 22], [77, 27], [13, 27]], '#4e3828');
    c.p([[12, 17], [78, 17], [72, 20], [18, 20]], '#1c130d').l(30, 12, 8, 36, '#8a6a48', 1.8).l(58, 12, 82, 37, '#8a6a48', 1.8).r(38, 15, 14, 3, '#6a4c32');
  });
  const ball = art(12, 12, 0.9, c => c.e(1, 1, 11, 11, '#1a1e26').e(2.4, 2.4, 9, 9, '#39424e').r(4, 3.6, 2.6, 2, '#9aa8b8'));
  /* 소리의 물결 한 알: 가운데가 빈 놋쇠빛 고리 */
  const wave = art(11, 11, 0.9, c => c.e(0.6, 0.6, 10.4, 10.4, B4).e(1.6, 1.4, 7, 6, '#fff8dc').e(3.4, 3.4, 7.8, 7.8, '#5a3c14'), null, '#3a240c');
  ESPR.bt_wave = wave;
  return {thief: [thief(0, 0), thief(2, 0), thief(0, 1), thief(0, 2), thief(0, 3)], crew: [crew(0), crew(2)], hang: [crew(0, 1), crew(1.6, 1)], bell, small, stand, ship, boat, ball};
})();
EN.crew = {n: '따라온 뱃사람', c: 'n', t: 'evt', A: '#9fae90', B: '#8f2f3a', hp: 34, spd: 30, dmg: 10, r: 6, xp: 3, helper: 1, d: '해적이 시키는 대로 종의 줄에 매달린다.', src: '사우디 「인치케이프 바위」(1802)'};
ESPR.crew = BTA.crew[0];
ESPR2.crew = BTA.crew;
ESPR2.crewh = BTA.hang;
sideDef(
  'thief',
  {
    n: '종을 떼어 가는 해적',
    st: 8,
    A: '#8f2f3a',
    B: '#9fae90',
    spd: 34,
    r: 13,
    d: '암초를 알리는 종을 심술로 끊어 간 해적. 안개 낀 밤, 제가 없앤 종소리를 찾지 못하고 그 바위에 부딪혔다.',
    src: '사우디 「인치케이프 바위」(1802)',
    sk: [
      {n: '도끼질', d: '종의 줄을, 가까우면 나를 친다'},
      {n: '안개 속의 대포', d: '배가 번쩍이면 비켜선다'},
      {n: '훔친 종 던지기', d: '퍼지는 물결 사이로 빠진다'}
    ]
  },
  BTA.thief
);
/* 바위의 물가: 모가 둥근 네모를 물결이 갉아 먹은 모양 */
const REEF_SHORE = (() => {
  const P = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * TAU,
      C = Math.cos(a),
      S = Math.sin(a),
      k = 1 / Math.pow(Math.pow(Math.abs(C), 3.4) + Math.pow(Math.abs(S), 3.4), 1 / 3.4),
      q = 1 + 0.05 * Math.sin(a * 5 + 1) + 0.04 * Math.sin(a * 9 + 2) + 0.025 * hash(i, 2);
    P.push([C * k * 127 * q, S * k * 159 * q]);
  }
  return P;
})();
/* 바다: 밀려오는 잔물결. 바위: 비스듬한 켜 · 갈라진 틈 · 물웅덩이 · 바닷말과 따개비 · 부서진 배의 널 */
function reefGround(h, cx, cy) {
  const {hw, hh} = HID.reef,
    t = LOW ? 0 : G.time,
    m = (v, n) => ((v % n) + n) % n;
  hidF('#101c24', 0, 0, W, H);
  for (let j = -1; j < H / 13 + 2; j++)
    for (let i = -1; i < W / 34 + 2; i++) {
      const q = hash(i + Math.floor(cx / 34), j + Math.floor(cy / 13)),
        x = i * 34 - m(cx, 34) + ((j + Math.floor(cy / 13)) & 1) * 16 + Math.sin(t * 0.8 + q * 9) * 4,
        y = j * 13 - m(cy, 13);
      hidF(q > 0.6 ? '#1c323c' : '#16272f', x, y, 16 + q * 12, 2);
      if (q > 0.72) hidF('#3f6470', x + 3, y - 1, 9, 1);
    }
  // 바위를 핥는 물거품
  for (let k = 0; k < (LOW ? 1 : 3); k++)
    for (let i = 0; i < 64; i++) {
      const [x0, y0] = REEF_SHORE[i],
        [x1, y1] = REEF_SHORE[(i + 1) % 64],
        d = 1.03 + k * 0.035 + 0.012 * Math.sin(t * 1.6 + i * 0.5 + k);
      if (Math.abs(x0 * d - cx - W / 2) > W / 2 + 14 || Math.abs(y0 * d - cy - H / 2) > H / 2 + 14) continue;
      for (let q = 0; q < 4; q++) if (hash(i * 4 + q, k) > 0.22 + k * 0.2) hidF(['#cfe6ea', '#8fb6c0', '#5a8592'][k], (x0 + ((x1 - x0) * q) / 4) * d - cx, (y0 + ((y1 - y0) * q) / 4) * d - cy, 4 - k, 2);
    }
  sideBg('reef', -hw - 30, -hh - 30, hw * 2 + 60, hh * 2 + 60, cx, cy, (F, x) => {
    const poly = (a, c) => {
        x.fillStyle = c;
        x.beginPath();
        a.forEach(([p, q], i) => (i ? x.lineTo(p, q) : x.moveTo(p, q)));
        x.fill();
      },
      pool = (X, Y, r, d, c) => {
        x.fillStyle = c;
        x.beginPath();
        x.ellipse(X, Y, r, d, 0, 0, TAU);
        x.fill();
      };
    poly(REEF_SHORE.map(([a, q]) => [a * 1.02, q * 1.02 + 5]), '#15181c');
    poly(REEF_SHORE, '#34373a');
    x.save();
    x.beginPath();
    REEF_SHORE.forEach(([a, q], i) => (i ? x.lineTo(a, q) : x.moveTo(a, q)));
    x.clip();
    for (let i = 0; i < 80; i++) {
      const X = -hw + hash(i, 51) * hw * 2,
        Y = -hh + hash(i, 52) * hh * 2,
        w = 20 + hash(i, 53) * 34,
        d = 6 + hash(i, 54) * 11,
        q = hash(i, 55);
      poly([[X - w, Y + 3], [X - w * 0.5, Y - d], [X + w * 0.6, Y - d * 0.8], [X + w, Y - 1], [X + w * 0.4, Y + d], [X - w * 0.7, Y + d * 0.7]], q > 0.7 ? '#4e4c48' : q > 0.4 ? '#43433f' : q > 0.2 ? '#3c3e40' : '#2b2e32');
      if (q > 0.4) F('#6b675d', X - w * 0.45, Y - d + 1, w * 0.9, 1);
      F('#22252a', X - w * 0.6, Y + d * 0.7, w * 0.9, 1);
    }
    for (let i = 0; i < 9; i++) {
      let X = -hw + hash(i, 61) * hw * 2,
        Y = -hh + hash(i, 62) * hh * 2,
        a = 0.5 + hash(i, 63) * 0.5;
      for (let k = 0; k < 26; k++) {
        F('#1b1d21', X, Y, 2, 2);
        F('#5d5a52', X, Y + 2, 2, 1);
        X += Math.cos(a) * 2.4;
        Y += Math.sin(a) * 2.4;
        a += (hash(i, k) - 0.5) * 0.5;
      }
    }
    // 물웅덩이. 가운데의 큰 것에 종틀의 뗏목이 떠 있다
    for (const [X, Y, r, d] of [[0, 13, 74, 27], [-78, -84, 25, 11], [72, -70, 19, 9], [-76, 78, 20, 10], [86, 84, 22, 10], [10, 122, 30, 10], [30, -120, 22, 8]]) {
      pool(X, Y, r + 2, d + 2, '#1a1c20');
      pool(X, Y + 1, r, d, '#1f4852');
      pool(X - r * 0.1, Y + d * 0.2, r * 0.72, d * 0.55, '#2f6872');
      F('#8fc6cc', X - r * 0.5, Y - d * 0.1, r * 0.5, 1);
      F('#8fc6cc', X - r * 0.2, Y + d * 0.55, r * 0.35, 1);
      if (r > 50) for (const [a, q] of [[-0.86, 0.3], [0.62, 0.62], [0.2, 0.8], [-0.4, 0.86]]) F('#5fa0aa', X + a * r, Y + q * d, 12, 1);
    }
    for (let i = 0; i < 54; i++) {
      const a = hash(i, 71) * TAU,
        k = 0.66 + hash(i, 72) * 0.32,
        X = Math.cos(a) * hw * k,
        Y = Math.sin(a) * hh * k;
      if (i % 3 === 0)
        for (let q = 0; q < 6; q++) {
          F(q % 2 ? '#5c6a30' : '#434e24', X + q * 3 - 8, Y + Math.sin(q + i) * 2, 3, 3);
          F('#8a9648', X + q * 3 - 7, Y + Math.sin(q + i) * 2, 1, 1);
        }
      else if (i % 3 === 1)
        for (let q = 0; q < 7; q++) {
          const u = X + hash(i, q) * 13,
            v = Y + hash(q, i) * 8;
          F('#8f8b7a', u, v, 2, 2);
          F('#d0ccb8', u, v, 1, 1);
        }
      else
        for (let q = 0; q < 4; q++) {
          F('#20203a', X + q * 4, Y + (q % 2) * 3, 4, 2);
          F('#4c4c78', X + q * 4 + 1, Y + (q % 2) * 3, 2, 1);
        }
    }
    for (const [X, Y, a, l] of [[-92, -10, 0.5, 30], [-86, -2, 0.2, 24], [96, 24, 2.5, 28], [54, -134, 0.3, 26], [-40, 138, -0.3, 30]]) {
      x.save();
      x.translate(X, Y);
      x.rotate(a);
      F('#1d1510', -l / 2, 1, l, 6);
      F('#5a4430', -l / 2, 0, l, 5);
      F('#7c6044', -l / 2, 0, l, 1);
      F('#2c2018', -l / 2 + 4, 2, 1, 2);
      F('#2c2018', l / 2 - 5, 2, 1, 2);
      x.restore();
    }
    x.restore();
  });
}
/* 종틀과 줄과 종. 줄은 세 가닥: 남은 만큼만 성하고, 끊긴 가닥은 끝이 풀려 있다 */
function reefStand(h) {
  const B = h.B,
    t = G.time,
    u = t - B.s0,
    A = Math.exp(-u * (B.big ? 0.9 : 1.6)) * (B.big ? 1.2 : 0.75),
    s = Math.sin(u * 7) * A,
    k = Math.abs(s) < 0.22 ? 0 : s > 0 ? 1 : 2,
    lit = !B.cd || u < 0.5 ? 3 : 0,
    n = Math.ceil(B.rope / 34),
    low = (1 - B.rope / 100) * 7,
    sh = B.n && !LOW ? Math.sin(t * 22) * 0.8 : 0; // 매달린 뱃사람들이 잡아 흔든다
  drawSpr(BTA.stand, 0, 13, false, false, 1);
  for (let i = 0; i < 3; i++) {
    b.strokeStyle = ['#d0b27a', '#a88a58', '#8a6e44'][i];
    b.lineWidth = i ? 1 : 1.5;
    b.beginPath();
    b.moveTo(2 + i * 2, -65);
    if (i < n) b.lineTo(30 + i * 2 + sh, -2);
    else {
      b.lineTo(8 + i * 2, -50 + i);
      b.moveTo(30 + i * 2, -2);
      b.lineTo(22 + i * 2, -18 + i * 2);
    }
    b.stroke();
    if (i >= n) for (const [x, y] of [[8 + i * 2, -50 + i], [22 + i * 2, -19 + i * 2]]) hidF('#e8d09a', x - 2, y, 5, 1), hidF('#e8d09a', x, y - 2, 1, 4);
  }
  if (h.fall === undefined) return drawSpr(BTA.bell[k + lit], sh, -17 + low, false, false, 1);
  // 줄이 다 풀렸다: 뚝 떨어져 웅덩이로 가라앉는다
  const v = t - h.fall,
    y = Math.min(24, -10 + 260 * v * v);
  if (v < 1.1) {
    b.save();
    b.beginPath();
    b.rect(-60, -90, 120, 114);
    b.clip();
    drawSpr(BTA.bell[v < 0.12 ? 0 : 2], 0, y + Math.max(0, v - 0.36) * 70, false, false, 1);
    b.restore();
  }
  reefBubbles(0, 26, v - 0.36);
}
/* 가라앉는 것 위로 올라오는 물방울 */
function reefBubbles(x, y, u) {
  if (u < 0) return;
  for (let i = 0; i < (LOW ? 6 : 14); i++) {
    const v = u * 1.4 - hash(i, 5) * 0.9;
    if (v < 0) continue;
    const q = v % 1,
      X = x - 20 + hash(i, 7) * 40 + Math.sin(v * 6 + i) * 2,
      Y = y - q * 15,
      r = 1 + ((hash(i, 9) * 3) | 0);
    b.globalAlpha = 1 - q;
    hidF('#cfeef2', X - r, Y, r * 2, 1);
    hidF('#cfeef2', X - r, Y - r * 2, r * 2, 1);
    hidF('#8fc6cc', X - r - 1, Y - r * 2 + 1, 1, r * 2 - 1);
    hidF('#ffffff', X + r, Y - r * 2 + 1, 1, r * 2 - 1);
  }
  b.globalAlpha = 1;
}
/* 물보라 */
function reefSplash(x, y, u, n) {
  b.globalAlpha = clamp(1.4 - u * 2, 0, 1);
  for (let i = 0; i < n; i++) {
    const a = hash(i, x) * TAU,
      v = 14 + hash(y, i) * 26;
    hidF(i % 3 ? '#cfe6ea' : '#8fb6c0', x + Math.cos(a) * v * u, y + Math.sin(a) * v * u * 0.5 - (60 * u - 110 * u * u), 2, 2);
  }
  b.globalAlpha = 1;
}
function reefDraw(h) {
  const t = G.time,
    P = G.P;
  drawSpr(BTA.boat, -62, 150, false, false, 1);
  shadow(0, 14, 46);
  reefStand(h);
  h.X = h.X.filter(q => t - q.t0 < 0.8);
  for (const q of h.X) if (q.k === 'sea') reefSplash(q.x, q.y, t - q.t0, 14);
  for (const q of h.T)
    if (q.s) {
      // 떨어져 박힌 종: 울릴 때마다 밝아졌다가, 다 울리면 물에 녹슨 빛으로 스러진다
      const k = q.k > sideN() ? clamp((q.t + 0.6) / 0.5, 0, 1) : 1;
      shadow(q.x, q.y, 10);
      drawSpr(BTA.small[q.t > BT.wave - 0.3 && q.k ? 1 : 0], q.x + (LOW ? 0 : Math.sin(t * 30) * (q.t > BT.wave - 0.3 ? 1 : 0)), q.y + 4, false, false, 1, k);
    }
  for (const d of h.D) {
    // 짊어진 종에 끌려 물속으로
    const u = t - d.t0,
      k = clamp(u / 0.45, 0, 1),
      x = d.x + (d.X - d.x) * k * k,
      y = d.y + (d.Y - d.y) * k * k,
      v = Math.max(0, u - 0.45);
    if (v < 1) {
      b.save();
      b.beginPath();
      b.rect(x - 80, y - 120, 160, 122);
      b.clip();
      drawSpr(BTA.thief[4], x, y + 4 + v * 90, d.f, false, 1);
      b.restore();
    }
    if (v > 0 && v < 0.7) reefSplash(d.X, d.Y, v, 26);
    reefBubbles(d.X, d.Y + 2, v - 0.2);
  }
  if (P.y < 4 && P.y > -62 && Math.abs(P.x) < 48) h.back = 1;
  else h.back = 0;
}
/* 안개: 화면을 덮는 한 장에 구멍을 낸다. 한 점씩 큼직하게 그려 도트 그림과 어울린다 */
let REEF_FOG = null;
function reefFog(h, cx, cy) {
  if (h.fog < 0.02) return;
  const t = LOW ? 0 : G.time,
    P = G.P,
    B = h.B;
  if (!REEF_FOG || REEF_FOG.width !== W || REEF_FOG.height !== H) REEF_FOG = vfxCanvas(W, H, () => {});
  const x = REEF_FOG.getContext('2d');
  if (!x) return;
  x.globalCompositeOperation = 'source-over';
  x.globalAlpha = 1;
  x.clearRect(0, 0, W, H);
  x.fillStyle = 'rgba(112,130,140,.9)';
  x.fillRect(0, 0, W, H);
  const n = LOW ? 14 : Math.round(26 + (W * H) / 9000);
  for (let i = 0; i < n; i++) {
    const q = hash(i, 81),
      r = 16 + q * 30,
      X = ((((hash(i, 82) * (W + 120) - cx * 0.6 + t * (4 + q * 7)) % (W + 120)) + W + 120) % (W + 120)) - 60,
      Y = ((((hash(i, 83) * (H + 60) - cy * 0.6) % (H + 60)) + H + 60) % (H + 60)) - 30;
    x.globalAlpha = 0.12 + q * 0.12;
    x.fillStyle = q > 0.5 ? '#a9bac2' : '#566a76';
    x.beginPath();
    x.ellipse(X, Y, r * 1.8, r * 0.5, 0, 0, TAU);
    x.fill();
  }
  x.globalCompositeOperation = 'destination-out';
  const hole = (X, Y, r, e) => {
    for (let k = 0; k < 5 && r > 2; k++) {
      const q = r + e * (1 - (k + 1) / 5);
      x.globalAlpha = [0.24, 0.34, 0.5, 0.75, 1][k];
      x.beginPath();
      x.ellipse(X - cx, Y - cy, q, q * 0.92, 0, 0, TAU);
      x.fill();
    }
  };
  hole(P.x, P.y - 10, BT.me - 4, 18);
  const u = BT.see - B.see;
  if (B.see > 0) hole(0, -8, BT.r * Math.min(1, u / 0.22, B.see / 0.3) - 4, 26); // 물결을 따라 열리고, 스르르 닫힌다
  if (h.all > 0) hole(0, -8, (BT.clear - h.all) * 900, 40);
  for (const w of h.W) hole(w.x, w.y - 6, w.r * Math.min(1, w.t / 0.3), 16);
  x.globalAlpha = 1;
  b.globalAlpha = Math.min(1, h.fog);
  b.drawImage(REEF_FOG, 0, 0);
  b.globalAlpha = 1;
}
function reefLight(h, cx, cy) {
  const t = G.time,
    P = G.P,
    B = h.B;
  b.save();
  b.translate(-cx, -cy);
  if (h.back) {
    // 종 뒤로 돌아간 내 앞에 종틀을 비쳐 보이게 덧그린다(내 둘레만: 앞에 선 해적까지 가리지 않게)
    b.save();
    b.beginPath();
    b.rect(R(P.x - 13), R(P.y - 30), 26, 34);
    b.clip();
    b.globalAlpha = 0.62;
    reefStand(h);
    b.restore();
  }
  b.restore();
  sideDim(130, 300, '8,14,20', 0.42);
  reefFog(h, cx, cy);
  b.save();
  b.translate(-cx, -cy);
  // 안개 너머의 배와 포의 불빛
  b.globalAlpha = 0.5;
  drawSpr(BTA.ship, 34, -HID.reef.hh, false, false, 1);
  b.globalAlpha = 1;
  const g = h.gun === undefined ? 9 : t - h.gun;
  for (let i = 0; i < 3; i++) {
    const v = g - i * 0.1;
    if (v >= 0 && v < 0.35) hidGlow(-20 + i * 28, -HID.reef.hh - 14, 24, '255,190,110', 0.9 * (1 - v / 0.35));
  }
  // 안개 속의 눈: 어디서 오는지는 보인다
  for (const e of G.enemies) {
    if (e.dead || reefSeen(e.x, e.y)) continue;
    const s = e.vx < 0 ? -1 : 1,
      [y, w, d] = e.side ? [63, 3, 5] : [21, 2, 3];
    b.globalAlpha = Math.min(1, h.fog) * 0.95;
    for (const q of [1, 1 + d]) hidF(e.side ? '#ffc94a' : '#fff0a0', e.x + s * q - (s < 0 ? w : 0), e.y - y, w, 2);
    if (e.side) for (const [q, v] of [[-16, 34], [4, 22], [12, 20]]) hidF('#e6c062', e.x + s * q, e.y - v, 2, 2); // 짊어진 종의 반짝임
    b.globalAlpha = 1;
  }
  if (!h.done && h.fall === undefined) {
    // 종은 안개 속에서도 어렴풋이 보인다. 울릴 수 있으면 금빛
    hidGlow(0, -38, B.cd ? 26 : 52, '255,226,140', B.cd ? 0.22 : 0.42 + (LOW ? 0 : 0.14 * Math.sin(t * 6)));
    if (h.boss && h.boss.at > 0 && h.boss.rope && h.boss.pose === 1) {
      // 줄을 노리고 도끼를 치켜들었다
      const s = h.boss.x < 0 ? -1 : 1;
      emblem('boss', s * 20, -58, 0.9);
      if (!LOW && Math.floor(t * 12) % 2) hidF('#ff5a3a', s * 20 - 6, -31, 13, 2), hidF('#ff5a3a', s * 20 - 1, -36, 3, 12);
    }
    // 남은 줄
    const p = B.rope / 100;
    hidF('#120e14', -23, 19, 46, 5);
    hidF('#3a2c1c', -22, 20, 44, 3);
    hidF(p > 0.5 ? '#e0b048' : p > 0.3 || Math.floor(t * 8) % 2 ? '#e8743a' : '#ffd0a0', -22, 20, 44 * p, 3);
    hidF('rgba(255,255,255,.35)', -22, 20, 44 * p, 1);
  }
  for (const q of h.X)
    if (q.k === 'cut' && t - q.t0 < 0.5) {
      // 끊긴 줄의 올이 튄다
      const u = t - q.t0;
      b.globalAlpha = 1 - u * 2;
      for (let i = 0; i < 12; i++) {
        const a = hash(i, 3) * TAU;
        hidF(i % 3 ? '#e8d09a' : '#ffffff', q.x + Math.cos(a) * u * 70, q.y + Math.sin(a) * u * 60 + 90 * u * u, 3, 1);
      }
      b.globalAlpha = 1;
    }
  // 종소리의 물결
  h.V = h.V.filter(q => t - q.t0 < 0.9);
  for (const q of h.V) {
    const u = (t - q.t0) / 0.9;
    for (const [d, a] of q.big ? [[0, 0.95], [0.13, 0.55], [0.26, 0.3]] : [[0, 0.6], [0.16, 0.25]]) {
      const v = u - d,
        r = q.r * Math.min(1, v * 1.7);
      if (v <= 0 || r < 6) continue;
      b.globalAlpha = a * (1 - Math.max(0, v - 0.5) * 2);
      b.fillStyle = '#fff0b8';
      const n = Math.round(r * (LOW ? 1 : 2));
      for (let i = 0; i < n; i++) b.fillRect(R(q.x + Math.cos((i / n) * TAU) * r), R(q.y + 12 + Math.sin((i / n) * TAU) * r * 0.92), q.big && !d ? 2 : 1, q.big && !d ? 2 : 1);
    }
  }
  b.globalAlpha = 1;
  // 날아오는 종과 포탄: 안개에 가리지 않는다
  for (const q of h.T)
    if (!q.s) {
      const u = clamp(t - q.t0, 0, 1);
      drawSpr(BTA.small[Math.floor(t * 9) % 2], q.x0 + (q.x - q.x0) * u, q.y0 + (q.y - q.y0) * u - Math.sin(u * Math.PI) * 56 + 4, false, false, 1);
    }
  for (const {w} of h.C) {
    const k = clamp(w.t / 0.3, 0, 1);
    if (k < 1) drawSpr(BTA.ball, w.x + k * 26, w.y + 4 - k * 190, false, false, 1);
  }
  b.restore();
}
HID.reef = {
  n: '종 없는 암초',
  g: '♪',
  at: 7,
  boss: 'thief',
  bgm: 'h09',
  hw: 118,
  hh: 150,
  d: '1분 동안 종을 지킨다. 뱃사람이 매달리면 줄이 풀린다. 종에 부딪혀 울리면 떨어지고, 곁의 해적도 비틀거린다. 해적을 쓰러뜨리면 이긴다.',
  lede: '안개 속에서 종소리가 띄엄띄엄 들려옵니다. 「종이 울리는 동안은 배가 무사하오. 오늘 밤 누가 그 종을 떼러 온다더군.」',
  win: '종이 제자리에 남았다',
  end: 'win',
  start: reefStart,
  step: reefStep,
  after: reefAfter,
  foe: reefFoe,
  fell: reefFell,
  ground: reefGround,
  draw: reefDraw,
  light: reefLight,
  edge: (h, cx, cy) => h.fall === undefined && edgeArrow(0, -24, cx, cy, '#ffe08a'),
  hud: h => {
    const p = Math.ceil(h.B.rope),
      e = h.boss;
    if (e && e.stun > 0) return _t('해적이 비틀거린다 · 줄 {p}%', {p});
    return !h.B.cd && e && Math.hypot(e.x, e.y) < BT.blast ? _t('종을 울려라 · 줄 {p}%', {p}) : _t('종을 지켜라 · 줄 {p}%', {p});
  }
};
