/* ======================= v0.84 무너지는 성 (밤의 백작이 쓰러진 바로 뒤) =======================
   설계: docs/superpowers/specs/2026-12-28-side-acts-design.md · 출처: 호레이스 월폴 『오트란토 성』(1764)
   검은 깃털이 달린 거대한 투구가 안뜰에 떨어져 포석을 뚫고, 회랑에는 갑옷 신은 발이, 층계 난간에는 갑옷 낀 손이 나타나고, 백 사람이 거대한 칼을 메고 온다.
   끝에는 천둥이 치고 땅이 흔들리고 뒤에서 갑옷이 부딪는 소리가 나더니 벽이 무너진다: 여기까지가 소설의 글 그대로다. 소설 끝의 성인과 하늘로 오르는 장면은 쓰지 않는다.
   갑옷이 달려오는 것과 꺼지는 바닥은 게임이 지었다.
   위로 달린다. 등 뒤에서 바닥이 꺼진다. 잡히면 크게 다치고 앞으로 던져진다. 갑옷은 쓰러뜨릴 수 없고, 버티는 힘을 다 깎으면 무릎을 꿇어 바닥이 잠깐 멎는다.
   길이도 꺼지는 빠르기도 그 사람의 걸음으로 잰다: 느린 묘지기도 빠른 사람도 같은 시간이 걸린다 */
const CS = {
  run: 30, // 곧장 달려 이만큼 걸리는 길이(초)
  wait: 1.6, // 들어선 뒤 바닥이 꺼지기 시작하는 때 · 그때 등 뒤의 거리
  first: 92,
  v0: 0.68, // 꺼지는 빠르기(내 걸음의 몇 배): 처음 · 성문 앞
  v1: 0.84,
  gap: 76, // 이보다 멀어지면 그만큼 빨리 따라온다 · 가장 빠를 때
  rush: 0.6,
  vmax: 1.7,
  lose: 0.25, // 잡히면 잃는 체력 · 던져지는 거리 · 떠 있는 시간 · 내린 뒤 다치지 않는 시간
  toss: 84,
  air: 0.42,
  safe: 1.2,
  pit: 0.15, // 구멍을 밟으면 잃는 체력
  row: [1.75, 2.15], // 장애물 줄과 줄 사이(달리는 초)
  way: 60, // 지날 틈
  crack: 1.1, // 금 간 바닥이 떨다가 꺼지는 데 · 떨기 시작하는 거리(달리는 초)
  see: 1.45,
  kneel: 2.6, // 무릎을 꿇은 동안
  hand: 0.95, // 내려치는 손: 예고 · 넓이 · 이어 치는 틈 · 떨어진 손이 길을 막는 시간과 굵기
  hr: 28,
  again: 0.6,
  stay: 1.3,
  hb: 13,
  helm: 1.15, // 투구: 예고 · 넓이 · 길을 막는 시간과 굵기
  mr: 34,
  rest: 5,
  mb: 18,
  blade: 1, // 칼: 예고 · 두께 · 이어 긋는 틈
  bw: 22,
  slash: 0.55,
  stone: [1.3, 0.8], // 천장에서 돌이 떨어지는 틈: 처음 · 성문 앞
  mob: 1.8, // 달아나는 졸개가 나오는 틈 · 그 걸음(내 걸음의 몇 배)
  flee: 0.62,
  sec: 15, // 갑옷이 버티는 힘(막 보스를 쓰러뜨린 힘 × 초) · 1초에 깎일 수 있는 몫
  cap: 0.065,
  cd: 1.5, // 공격을 마치고 쉬는 시간(난이도의 G.mods.bossCd를 곱함) · 절반을 지난 뒤
  cd2: 1
};
const csWalk = () => 62 * G.P.spd; // 1초에 걷는 거리
const csGo = h => clamp((h.y0 - G.P.y) / (h.y0 - h.gy), 0, 1); // 얼마나 왔나
/* 길을 짠다. 장애물 한 줄 = {k, y0, y1, L: [[x0, x1], …] 막힌 곳, gx 지날 틈의 가운데}
   col 쓰러진 기둥(한쪽 벽에서) · wall 무너진 벽(가운데가 뚫림) · pit 꺼진 구멍 · crack 금 간 바닥(다가가면 떨다가 구멍이 된다) */
function castleRows(h) {
  const {hw} = HID.castle,
    v = csWalk(),
    R0 = [];
  let y = h.y0 - v * 2.5,
    g = 0,
    last = '';
  while (y - 42 > h.gy + v * 1.8) {
    const ks = ['col', 'wall', 'pit', 'crack'].filter(k => k !== last && (R0.length > 1 || k !== 'crack')),
      k = ks[(rand() * ks.length) | 0],
      far = R0.length ? (R0[R0.length - 1].y0 - y) * 0.75 : 60, // 이웃한 틈은 그 사이를 달리는 동안 옮겨 갈 수 있는 거리
      d = {col: 14, wall: 18, pit: 38, crack: 42}[k];
    let L;
    if (k === 'col') {
      // 기둥은 한쪽 벽에 붙어 있다: 뚫린 쪽이 갈 수 있는 곳이어야 한다
      const w = rnd(68, 92),
        s = Math.abs(hw - w / 2 - g) <= far ? (Math.abs(w / 2 - hw - g) <= far ? (g > 0 ? -1 : g < 0 ? 1 : rand() < 0.5 ? -1 : 1) : 1) : -1;
      g = s * (hw - w / 2);
      L = [s > 0 ? [-hw, hw - w] : [w - hw, hw]];
    } else if (k === 'wall') {
      g = clamp(g + rnd(-far, far), CS.way / 2 + 6 - hw, hw - CS.way / 2 - 6);
      L = [[-hw, g - CS.way / 2], [g + CS.way / 2, hw]];
    } else {
      // 구멍은 한쪽으로나 양쪽으로 돌아간다. 지날 수 없는 좁은 틈은 막아 둔다
      const w = rnd(84, 116),
        side = (a, c) => [a + hw >= CS.way && [(a - hw) / 2, -1], hw - c >= CS.way && [(c + hw) / 2, 1]].filter(q => q && Math.abs(q[0] - g) <= far);
      let a = 0,
        to = [];
      for (let i = 0; i < 12 && !to.length; i++) to = side((a = rnd(-hw, hw - w)), a + w);
      if (!to.length) to = side((a = g < 0 ? hw - w : -hw), a + w); // 가까운 쪽을 틔운다
      L = [[a + hw < CS.way ? -hw : a, hw - a - w < CS.way ? hw : a + w]];
      g = to.length ? to.sort((p, q) => Math.abs(p[0] - g) - Math.abs(q[0] - g))[0][0] : g < 0 ? (L[0][0] - hw) / 2 : (L[0][1] + hw) / 2;
    }
    R0.push({k, y0: y - d, y1: y, L, gx: g, t: null, id: R0.length});
    last = k;
    y -= d + v * rnd(...CS.row);
  }
  R0.push({k: 'gate', y0: h.gy - 8, y1: h.gy + 8, L: [[-hw, -36], [36, hw]], gx: 0, t: null, id: R0.length}); // 성문: 가운데 아치만 뚫려 있다
  return R0;
}
const csHole = o => o.k === 'pit' || (o.k === 'crack' && o.t !== null && o.t <= 0);
/* 그 자리에 설 수 있는가(여유 m) */
function castleOpen(h, x, y, m = 7) {
  if (Math.abs(x) > HID.castle.hw - 2 || y > h.fy - m) return false;
  for (const o of h.O) if (y > o.y0 - m && y < o.y1 + m && o.L.some(([a, c]) => x > a - m && x < c + m)) return false;
  for (const q of h.H) if (Math.hypot(x - q.x, y - q.y) < q.r + m) return false;
  return true;
}
/* 가장 가까운 설 자리. 되도록 앞쪽으로 */
function castleSafe(h, x, y) {
  let best = null;
  for (let j = 0; j <= 14; j++)
    for (let i = -13; i <= 13; i++) {
      const X = clamp(x, 8 - HID.castle.hw, HID.castle.hw - 8) + i * 14,
        Y = y - (j - 3) * 10,
        c = Math.abs(i * 14) + Math.abs(j - 3) * 10 * (j < 3 ? 1.6 : 1);
      if ((!best || c < best[2]) && castleOpen(h, X, Y)) best = [X, Y, c];
    }
  return best || [clamp(x, -60, 60), y];
}
function castleStart(h) {
  const P = G.P,
    L = csWalk() * CS.run;
  h.y0 = L / 2;
  h.gy = -L / 2; // 성문
  h.hh = L / 2 + 90; // 이 방만 길이가 사람마다 다르다(updHid · sideStep)
  h.fy = h.y0 + CS.first; // 여기부터 아래가 꺼졌다
  h.v = 0;
  h.O = castleRows(h);
  h.H = []; // 길을 막은 손과 투구
  h.B = []; // 지나간 칼
  h.X = []; // 떨어지는 것과 먼지(그림)
  h.kneel = 0;
  h.fly = null; // 던져지는 중
  h.n = 0; // 잡힌 수
  h.st = 2.4;
  P.y = h.y0;
  hidWith();
  h.boss = sideSpawn('armour', 0, h.fy + 14, CS.sec, {cap: CS.cap, keep: 1, soft: 1, cd: 3, turn: 2, at: 0, pose: 0});
}
/* 앞으로 던져진다. f = 잃는 체력(최대 체력의 몇) */
function castleToss(h, f, y) {
  const P = G.P;
  h.n++;
  hidHurt(f);
  if (h.done || h.out) return;
  const [X, Y] = castleSafe(h, P.x, y);
  h.fly = {x: P.x, y: P.y, X, Y, t: 0};
  P.iframe = Math.max(P.iframe, CS.air + CS.safe);
  sfx('x_caught', P.x);
  if (meta.set.shake) G.shake = 5;
}
/* 나와 졸개를 기둥과 벽, 떨어진 손과 투구 밖으로 민다 */
function castlePush(h, o, r) {
  for (const q of h.O) {
    if (q.k === 'pit' || q.k === 'crack' || o.y < q.y0 - r || o.y > q.y1 + r) continue;
    for (const [a, c] of q.L) {
      if (o.x < a - r || o.x > c + r) continue;
      const up = o.y - (q.y0 - r),
        dn = q.y1 + r - o.y,
        lf = a <= -HID.castle.hw ? 1e9 : o.x - (a - r),
        rt = c >= HID.castle.hw ? 1e9 : c + r - o.x,
        m = Math.min(up, dn, lf, rt);
      if (m === up) o.y -= up;
      else if (m === dn) o.y += dn;
      else if (m === lf) o.x -= lf;
      else o.x += rt;
    }
  }
  for (const q of h.H) {
    const dx = o.x - q.x,
      dy = (o.y - q.y) * 1.3,
      d = Math.hypot(dx, dy) || 1;
    if (d < q.r + r) {
      o.x = q.x + (dx / d) * (q.r + r);
      o.y = q.y + ((dy / d) * (q.r + r)) / 1.3;
    }
  }
}
/* 달아나는 걸음: 위로, 앞줄의 뚫린 곳 쪽으로. spd는 엔진이 셈한 지금 걸음이라, 얼면 서고 느려지면 느려진다 */
function castleFlee(e, spd) {
  const h = G.hid,
    v = csWalk() * CS.flee * (spd / (e.spd || 1)),
    o = h && h.O && h.O.find(q => e.y > q.y1 && e.y - q.y1 < 60);
  if (!o || !o.L.some(([a, c]) => e.x > a - 8 && e.x < c + 8)) return [0, -v];
  return [Math.sign(o.gx - e.x) * v, -v * 0.4];
}
function castleStep(h, dt) {
  const P = G.P,
    e = h.boss,
    {hw} = HID.castle,
    v = csWalk(),
    go = csGo(h),
    lerp = (a, c) => a + (c - a) * go;
  // 던져지는 동안
  if (h.fly) {
    const f = h.fly;
    f.t += dt;
    const k = Math.min(1, f.t / CS.air);
    P.x = f.x + (f.X - f.x) * k;
    P.y = f.y + (f.Y - f.y) * k;
    P.air = Math.sin(k * Math.PI) * 26;
    if (k >= 1) {
      h.fly = null;
      P.air = 0;
      h.X.push({k: 'dust', x: P.x, y: P.y, t0: G.time});
    }
  }
  if (P.y < h.gy - 12) {
    // 잡히는 걸음이라도 문을 지났으면 이긴 것
    h.ex = e.x;
    h.sy = e.y;
    if (G.rs.seen.armour) G.rs.seen.armour.k++; // 도감의 「따돌림」
    sfx('x_gate');
    return hidEnd(true);
  }
  // 꺼지는 바닥
  if (h.kneel > 0) {
    if ((h.kneel -= dt) <= 0) Object.assign(e, {pose: 0, cd: 0.9, hp: e.maxHp, tub: 0});
    else e.hp = Math.max(1, e.maxHp * (1 - h.kneel / CS.kneel));
  } else if (h.t > CS.wait) {
    const g = h.fy - P.y;
    h.v = v * playerMoveMul() * Math.min(CS.vmax, lerp(CS.v0, CS.v1) + Math.max(0, g / CS.gap - 1) * CS.rush);
    h.fy -= h.v * dt;
  }
  if (h.t > CS.wait && !h.rum) (h.rum = 1), sfx('x_quake');
  // 무너지는 소리: 바닥이 꺼지는 동안 이어 난다
  if (h.kneel <= 0 && h.v && (h.cr = (h.cr || 1.4) - dt) <= 0) (h.cr = 0.75 + hash(Math.round(h.fy), 2) * 0.5), sfx('x_crumble', (hash(Math.round(h.fy), 3) - 0.5) * 160);
  // 금 간 바닥
  for (const o of h.O)
    if (o.k === 'crack') {
      if (o.t === null) {
        if (P.y - o.y1 < v * CS.see && P.y > o.y0) (o.t = CS.crack), sfx('x_crack', (o.L[0][0] + o.L[0][1]) / 2);
      } else if (o.t > 0 && (o.t -= dt) <= 0) {
        h.X.push({k: 'drop', o, t0: G.time});
        sfx('x_crumble', (o.L[0][0] + o.L[0][1]) / 2);
      }
    }
  h.H = h.H.filter(q => (q.t -= dt) > 0 && q.y < h.fy);
  if (!h.fly) {
    castlePush(h, P, P.r);
    P.x = clamp(P.x, -hw, hw);
    const o = h.O.find(o => csHole(o) && P.y > o.y0 + 3 && P.y < o.y1 - 2 && o.L.some(([a, c]) => P.x > a + 3 && P.x < c - 3));
    if (P.y > h.fy - 2) castleToss(h, CS.lose, h.fy - CS.toss);
    else if (o) castleToss(h, CS.pit, o.y0 - 20);
  }
  if (h.done || h.out) return;
  // 졸개들도 성문으로 달아난다: 나를 쫓지 않지만 부딪히면 다친다. 꺼진 바닥에서는 떨어진다
  if (h.sp <= 0) {
    h.sp += CS.mob;
    const s = rand() < 0.5 ? -1 : 1,
      [x, y] = castleSafe(h, s * (hw - 10), P.y - rnd(30, 150)),
      l = curStg().early.concat(curStg().late);
    if (y > h.gy + 30 && G.enemies.length < 24) spawnEnemy(l[(rand() * l.length) | 0], x, y, {hw: castleFlee, novr: 1});
  }
  for (const o of G.enemies) {
    if (o.dead || o.side) continue;
    castlePush(h, o, o.r * 0.7);
    if (o.y < h.fy + 2 && !h.O.some(q => csHole(q) && o.y > q.y0 + 4 && o.y < q.y1 - 4 && q.L.some(([a, c]) => o.x > a + 4 && o.x < c - 4))) continue;
    h.X.push({k: 'mob', x: o.x, y: o.y, spr: o.spr2 || o.spr || o.kind, f: o.vx < 0, t0: G.time});
    hurt(o, o.maxHp * 2, 0, 0, 0, true);
  }
  // 꺼진 자리에 있던 것: 구슬은 날아오고, 물건은 방을 나서면 받는다. 내 장판은 사라진다
  for (const q of G.gems) if (q.y > h.fy - 8) q.mag = true;
  if (G.items.some(q => q.y > h.fy - 4)) {
    for (const q of G.items) if (q.y > h.fy - 4) h.items.push(Object.assign(q, {x: h.px + 8, y: h.py}));
    G.items = G.items.filter(q => !h.items.includes(q));
  }
  G.zones = G.zones.filter(z => z.follow || z.y < h.fy + 6);
  G.ebul = G.ebul.filter(q => Math.abs(q.x) < hw + 16);
  // 천장에서 떨어지는 돌
  if ((h.st -= dt) <= 0 && P.y > h.gy + v) {
    h.st = lerp(...CS.stone) * rnd(0.8, 1.2);
    warn({x: rnd(12 - hw, hw - 12), y: P.y - rnd(0.2, 1.5) * v, r: 13, t: 0.95, dmg: bdmg() * 0.6, col: '#b8ae98', nm: 1});
    h.X.push({k: 'stone', w: G.warns[G.warns.length - 1], t0: G.time});
  }
}
/* 화면 위쪽에서 가릴 만큼을 빼고, 앞으로 이만큼은 보인다 */
const csAhead = () => H / 2 + castleCam() - 46;
const castleCam = () => Math.round(H * (H < 300 ? 0.18 : 0.13));
/* 앞쪽에서 물건이 떨어져도 되는 자리: 장애물 줄과 겹치지 않게 비켜 놓는다(틈을 막아 갇히지 않게) */
function castleSpot(h, y, r) {
  for (let i = 0; i < 12; i++) {
    const Y = y + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 9;
    if (!h.O.some(o => Y > o.y0 - r && Y < o.y1 + r)) return Y;
  }
  return y;
}
const CS_ACT = [
  // 내려치는 손: 달리는 쪽을 앞질러 내려친다. 떨어진 손은 잠깐 길을 막는다
  (h, e) => {
    const n = sideN(),
      L = [];
    for (let i = 0; i <= n; i++)
      L.push([i * CS.again, () => {
        const P = G.P,
          {hw} = HID.castle,
          v = csWalk(),
          s = i % 2 ? (P.x > 0 ? -1 : 1) * 46 : 0,
          x = clamp(P.x + (P.moving ? P.dirx : 0) * v * 0.5 + s, 26 - hw, hw - 26),
          y = Math.max(h.gy + 40, P.y + (P.moving ? Math.min(0.2, P.diry) : 0) * Math.min(v * 0.8, csAhead()));
        warn({x, y, r: CS.hr, t: CS.hand, dmg: bdmg(), col: '#aab4c8', sb: e, nm: i ? 1 : 0, on2: () => {
          if (h.done) return;
          h.H.push({k: 'hand', x, y, r: CS.hb, t: CS.stay, T: CS.stay, f: i % 2});
          h.X.push({k: 'dust', x, y, t0: G.time});
          sfx('x_hand', x);
        }});
        h.X.push({k: 'hand', w: G.warns[G.warns.length - 1], t0: G.time, f: i % 2});
      }]);
    sideAct(e, 0.5 + n * CS.again, L);
  },
  // 거대한 칼: 복도를 가로질러 긋는다
  (h, e) => {
    const n = sideN(),
      L = [];
    for (let i = 0; i <= n; i++)
      L.push([i * CS.slash, () => {
        const P = G.P,
          {hw} = HID.castle,
          v = csWalk(),
          y = Math.max(h.gy + 30, P.y - Math.min(v * (0.95 - i * 0.1), csAhead()));
        warn({kind: 'line', x: -hw, y, a: 0, len: hw * 2, w: CS.bw, t: CS.blade, dmg: bdmg(), col: '#aab4c8', flat: 1, sb: e, nm: i ? 1 : 0, on2: () => {
          h.B.push({y, s: i % 2 ? -1 : 1, t0: G.time});
          sfx('x_slash');
        }});
      }]);
    sideAct(e, 0.9 + n * CS.slash, L);
    e.pose = 3;
  },
  // 검은 깃털 투구: 내 앞에 떨어져 길을 막고 깃털을 흩뿌린다
  (h, e) => {
    const P = G.P,
      {hw} = HID.castle,
      v = csWalk(),
      n = [8, 10, 12][sideN()],
      x = clamp(P.x + rnd(-24, 24), 34 - hw, hw - 34),
      y = Math.max(h.gy + 50, castleSpot(h, P.y - Math.min(v * 1.35, csAhead()), CS.mb + 8));
    warn({x, y, r: CS.mr, t: CS.helm, dmg: bdmg(), col: '#aab4c8', sb: e, on2: () => {
      if (h.done) return;
      h.H.push({k: 'helm', x, y, r: CS.mb, t: CS.rest, T: CS.rest});
      h.X.push({k: 'dust', x, y, t0: G.time, big: 1});
      if (meta.set.shake) G.shake = 5;
      sfx('x_casque', x);
      const a = Math.atan2(P.y - y, P.x - x) + Math.PI / n; // 나는 깃털과 깃털 사이에 있다: 그대로 지나가면 된다
      for (let i = 0; i < n; i++) ebul(x, y - 8, a + (i / n) * TAU, 54, {spr: 'cs_plume'});
    }});
    h.X.push({k: 'helm', w: G.warns[G.warns.length - 1], t0: G.time});
    sideAct(e, 1.5, []);
    e.pose = 2;
  }
];
function castleKneel(h, e) {
  sideCut(e);
  h.kneel = CS.kneel;
  e.pose = 4;
  if (meta.set.shake) G.shake = 5;
  toast(_t('갑옷이 무릎을 꿇었다'), 'gold');
  sfx('x_kneel', e.x);
}
function castleFoe(h, e, dt) {
  const P = G.P;
  e.y = h.fy + 14; // 꺼진 자리에서 솟아 있다
  if (h.kneel > 0) return [0, 0];
  if (e.hp <= 1.5) {
    castleKneel(h, e);
    return [0, 0];
  }
  const x = clamp(P.x * 0.6, -46, 46) - e.x,
    vx = Math.abs(x) > 2 ? Math.sign(x) * 26 : 0;
  if (sideActing(e, dt)) return [vx * 0.4, 0];
  if ((e.cd -= dt) <= 0 && P.y > h.gy + csWalk() * 1.2) {
    e.turn = (e.turn + 1) % 3;
    e.cd = (csGo(h) > 0.5 ? CS.cd2 : CS.cd) * G.mods.bossCd;
    CS_ACT[e.turn](h, e);
    sfxBoss(e, 'act');
  }
  return [vx, 0];
}
/* 이긴 뒤: 바닥은 성문까지 마저 꺼지고, 나는 문밖에 서 있다. 밀려날 때는 그대로 멎는다 */
function castleAfter(h, dt) {
  const P = G.P;
  P.air = 0;
  if (h.done !== 'win') return;
  h.fy = Math.max(h.gy + 4, h.fy - 300 * dt);
  P.y = clamp(P.y, h.gy - 34, h.gy - 12);
  P.x = clamp(P.x, -32, 32);
}
const castleLeft = h => Math.max(0, Math.ceil((G.P.y - h.gy) / 14)); // 남은 걸음
/* ── 그림 ── */
const CSA = (() => {
  const L = '#0a0a12',
    art = (w, h, k, f, o = L) => {
      const c = new P2X(w, h, k, 6);
      f(c);
      return c.c.spr(o);
    },
    K1 = '#262c3a', // 쇠: 어두운 데 · 바탕 · 밝은 데 · 빛
    K2 = '#465064',
    K3 = '#6e7a90',
    K4 = '#a2aec0',
    K5 = '#e2eaf4',
    G1 = '#6a4a1c', // 금테
    G2 = '#b48a38',
    G3 = '#f0d078',
    V1 = '#0a1420', // 갑옷 속의 어둠과 빛
    V2 = '#2f7f9c',
    V3 = '#a8f0ff',
    F1 = '#0c0a14', // 깃털
    F2 = '#1e1a2c',
    F3 = '#3a3450',
    F4 = '#6a6088';
  /* 검은 깃털 하나: 뿌리 (x, y)에서 휘어 (X, Y)까지 */
  const plume = (c, x, y, X, Y, bend, w) => {
    const P = [],
      Q = [],
      n = 9;
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        mx = (x + X) / 2 + bend,
        my = (y + Y) / 2 - Math.abs(bend) * 0.5,
        px = (1 - t) * (1 - t) * x + 2 * t * (1 - t) * mx + t * t * X,
        py = (1 - t) * (1 - t) * y + 2 * t * (1 - t) * my + t * t * Y,
        dx = 2 * (1 - t) * (mx - x) + 2 * t * (X - mx),
        dy = 2 * (1 - t) * (my - y) + 2 * t * (Y - my),
        d = Math.hypot(dx, dy) || 1,
        r = w * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.92)) * (0.8 + 0.2 * Math.sin(i * 2.7));
      P.push([px - (dy / d) * r, py + (dx / d) * r]);
      Q.unshift([px + (dy / d) * r * 0.8, py - (dx / d) * r * 0.8]);
    }
    c.p([...P, ...Q], F1);
    c.p([...P.slice(1, 8), ...P.slice(2, 8).reverse().map(([a, d]) => [a + 2.2, d + 2.6])], F3);
    for (let i = 2; i < n; i++) c.l(P[i][0], P[i][1], (P[i][0] + Q[n - i][0]) / 2, (P[i][1] + Q[n - i][1]) / 2 + 2, i % 2 ? F2 : F4, 1.3);
  };
  /* 투구: 가운데 (x, y). 얼굴 가리개는 오른쪽으로 뾰족하다(참새 부리꼴). 눈구멍은 비스듬한 틈 하나 */
  const helmet = (c, x, y, lit = 1, feather = 1, dx = 0) => {
    const p = (a, f) => c.p(a.map(([q, r]) => [x + q, y + r]), f),
      l = (a, d, e, f, col, t) => c.l(x + a, y + d, x + e, y + f, col, t);
    if (feather) {
      plume(c, x - 7, y - 17, x - 58 + dx, y + 12, -16, 9);
      plume(c, x - 6, y - 18, x - 66 + dx, y - 10, -10, 10);
      plume(c, x - 3, y - 20, x - 58 + dx, y - 32, -10, 10);
      plume(c, x, y - 21, x - 36 + dx, y - 46, -10, 9);
    }
    p([[-22, 4], [-20, -10], [-12, -19], [2, -22], [14, -17], [20, -6], [21, 8], [14, 20], [-14, 20]], K2);
    p([[-22, 4], [-20, -10], [-12, -19], [-6, -20], [-12, -8], [-13, 8], [-10, 20], [-14, 20]], K1);
    p([[-4, -21], [2, -22], [14, -17], [19, -8], [4, -13]], K4);
    l(-6, -19, 8, -19, K5, 1.6);
    p([[6, -8], [20, -7], [33, 3], [24, 13], [14, 20], [4, 18], [2, 4]], K3); // 얼굴 가리개
    p([[14, 6], [33, 3], [24, 13], [14, 20], [4, 18]], K2);
    p([[6, -8], [20, -7], [28, -1], [8, -4]], K4);
    p([[4, -2], [29, 0], [28, 3.6], [5, 3]], V1);
    if (lit) {
      l(9, 0.7, 26, 1.8, V3, 2);
      l(8, 0.7, 14, 0.9, '#ffffff', 2);
    }
    for (const [q, r] of [[12, 9], [17, 8], [22, 7], [13, 13], [18, 12]]) c.r(x + q, y + r, 1.7, 1.7, V1);
    c.e(x + 1, y - 4, x + 7, y + 2, G2).e(x + 2.4, y - 3, x + 5.6, y, G3);
    p([[-15, 17], [15, 17], [18, 23], [-18, 23]], G2);
    l(-14, 18.6, 14, 18.6, G3, 1.4);
    c.p([[x - 8, y - 20], [x + 4, y - 22], [x + 5, y - 17], [x - 7, y - 15]], G2).r(x - 5, y - 20.5, 7, 1.6, G3);
  };
  /* 장갑 낀 손: 손바닥 가운데 (x, y), a만큼 돌림. open = 손가락을 폄 */
  const glove = (c, x, y, a, open, s = 1, side = 1) => {
    const C = Math.cos(a) * s,
      S = Math.sin(a) * s,
      q = (u, v) => [x + u * C - v * side * S, y + u * S + v * side * C];
    c.p([q(-20, -10), q(-8, -7), q(-8, 7), q(-20, 10)], K2).p([q(-20, -10), q(-8, -7), q(-8, -3), q(-20, -4)], K4).l(...q(-20, -10), ...q(-20, 10), G2, 2.4 * s);
    c.p([q(-9, -8), q(6, -9), q(8, 8), q(-9, 8)], K3).p([q(-9, -8), q(6, -9), q(6, -5), q(-9, -4)], K5).p([q(-9, 4), q(8, 3), q(8, 8), q(-9, 8)], K1);
    if (open === 2) {
      // 갈고리처럼 굽혀 움켜쥐려는 손
      for (const [v, u1, w1, u2, w2] of [[-8, 18, -17, 27, -11], [-3, 22, -7, 31, 0], [2, 21, 4, 28, 12], [7, 16, 13, 20, 22]]) {
        c.l(...q(5, v), ...q(u1, w1), K2, 5.4 * s).l(...q(u1, w1), ...q(u2, w2), K2, 4.6 * s).l(...q(5, v), ...q(u1, w1), K3, 3.4 * s).l(...q(u1, w1), ...q(u2, w2), K3, 2.8 * s);
        c.l(...q(7, v - 1), ...q(u1 - 1, w1 - 1), K5, 1.2 * s).l(...q(u1 + 1, w1), ...q(u2, w2), K4, 1.2 * s);
        for (const [a2, d2] of [q(6, v), q(u1, w1)]) c.e(a2 - 2 * s, d2 - 2 * s, a2 + 2 * s, d2 + 2 * s, G2);
      }
      c.l(...q(-4, 8), ...q(2, 19), K2, 5.4 * s).l(...q(2, 19), ...q(10, 23), K2, 4.6 * s).l(...q(-3, 9), ...q(2, 18), K4, 1.6 * s).l(...q(3, 19), ...q(10, 22), K4, 1.4 * s);
      return;
    }
    const f = open ? [[-8, 24, -13], [-3, 28, -4], [2, 27, 5], [7, 22, 13]] : [[-8, 15, -8], [-3, 17, -3], [2, 17, 3], [7, 14, 8]];
    for (const [v, u, w] of f) {
      c.l(...q(5, v), ...q((5 + u) / 2 + 2, (v + w) / 2), K2, 5 * s).l(...q((5 + u) / 2, (v + w) / 2), ...q(u, w), K3, 4.2 * s);
      c.l(...q(6, v - 1), ...q(u - 3, w - 1), K5, 1.3 * s);
      c.e(q(6, v)[0] - 2 * s, q(6, v)[1] - 2 * s, q(6, v)[0] + 2 * s, q(6, v)[1] + 2 * s, G2);
    }
    c.l(...q(-4, 8), ...q(5, open ? 19 : 13), K2, 5 * s).l(...q(-3, 8), ...q(5, open ? 18 : 12), K4, 1.6 * s);
  };
  /* 갑옷의 팔: 어깨 → 팔꿈치 → 손목. 조각 사이는 비어 있고 푸른 빛이 샌다 */
  const arm = (c, a, d, e, back) => {
    const m = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t],
      seg = (p, q, w) => {
        c.l(...p, ...q, back ? K1 : K2, w).l(...m(p, q, 0.06), ...m(p, q, 0.94), back ? K2 : K3, w * 0.66);
        const n = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
          u = (-(q[1] - p[1]) / n) * w * 0.26,
          v = ((q[0] - p[0]) / n) * w * 0.26,
          s = v > 0 ? -1 : 1;
        c.l(p[0] + u * s, p[1] + v * s, q[0] + u * s, q[1] + v * s, back ? K3 : K5, w * 0.14);
      };
    c.l(...a, ...d, V1, 9).l(...m(a, d, 0.8), ...d, V2, 4).l(...d, ...e, V1, 8).l(...m(d, e, 0.86), ...e, V3, 2.6);
    seg(m(a, d, 0.1), m(a, d, 0.78), 15);
    seg(m(d, e, 0.16), m(d, e, 0.88), 13);
    c.e(d[0] - 8, d[1] - 8, d[0] + 8, d[1] + 8, back ? K2 : K3).e(d[0] - 5, d[1] - 6, d[0] + 4, d[1] + 2, back ? K3 : K5).e(d[0] - 2.5, d[1] - 2.5, d[0] + 2.5, d[1] + 2.5, G2);
  };
  const pauldron = (c, x, y, s) => {
    const q = a => a.map(([u, v]) => [x + u * s, y + v]);
    c.p(q([[-16, 2], [-10, -13], [6, -17], [20, -8], [24, 8], [16, 17], [-8, 14]]), K2);
    c.p(q([[-10, -13], [6, -17], [20, -8], [14, -5], [0, -9]]), K5).p(q([[-14, 0], [0, -6], [17, -2], [22, 6], [2, 2]]), K3);
    for (const v of [4, 10]) c.l(x - 9 * s, y + v, x + 19 * s, y + v + 2, K1, 1.5).l(x - 8 * s, y + v + 1.6, x + 18 * s, y + v + 3.4, K4, 1);
    c.l(x - 8 * s, y + 14, x + 16 * s, y + 17, G2, 2.4).l(x - 6 * s, y + 13.6, x + 13 * s, y + 16.2, G3, 1);
    c.e(x + 2 * s - 4, y - 8, x + 2 * s + 4, y, G2).e(x + 2 * s - 2.4, y - 7, x + 2 * s + 1.6, y - 3, G3);
  };
  /* 거인의 갑옷: 꺼진 바닥에서 허리 위만 솟아 있다. act 0 손을 뻗어 쫓아옴 · 1 손을 던져 손목이 비었다 · 2 투구를 던져 목이 비었다 · 3 칼을 휘두름 · 4 무릎 */
  const armour = (j, act) => {
    const dn = act === 4 ? 20 : 0,
      c = new P2X(196, 146, 0.66, 6),
      X = 94 + (act === 3 ? -6 : 0),
      Y = 100 + dn + (act === 4 ? 0 : j * 0.8);
    // 뒤쪽 팔: 꺼진 가장자리를 짚고 있다
    if (act === 3) arm(c, [X - 36, Y - 6], [X - 12, Y + 12], [X + 26, Y + 2], 1);
    else {
      arm(c, [X - 38, Y - 6], [X - 64, Y + 2 - dn * 0.4], [X - 66, Y + 17 - dn * 0.9], 1);
    }
    pauldron(c, X - 40, Y - 6, -1);
    // 가슴
    c.p([[X - 46, Y - 14], [X - 22, Y - 24], [X + 22, Y - 24], [X + 46, Y - 12], [X + 40, Y + 14], [X + 28, Y + 46], [X - 26, Y + 46], [X - 40, Y + 14]], K2);
    c.p([[X - 46, Y - 14], [X - 22, Y - 24], [X - 14, Y - 22], [X - 22, Y + 6], [X - 16, Y + 46], [X - 26, Y + 46], [X - 40, Y + 14]], K1);
    c.p([[X + 4, Y - 22], [X + 22, Y - 24], [X + 42, Y - 12], [X + 36, Y + 10], [X + 14, Y + 14], [X + 6, Y]], K3).p([[X + 12, Y - 19], [X + 30, Y - 17], [X + 36, Y - 8], [X + 20, Y - 6]], K5);
    c.p([[X + 8, Y + 17], [X + 34, Y + 14], [X + 26, Y + 40], [X + 8, Y + 40]], K3).l(X + 13, Y + 20, X + 12, Y + 34, K5, 1.6);
    c.p([[X - 38, Y + 12], [X, Y + 18], [X + 38, Y + 11], [X + 37, Y + 15], [X, Y + 22], [X - 37, Y + 16]], G1).l(X - 34, Y + 14.6, X, Y + 20, G2, 1.6).l(X, Y + 20, X + 34, Y + 13.6, G3, 1.6);
    for (const [a, d] of [[-32, -2], [31, 3]]) c.r(X + a, Y + d, 2, 2, K5);
    // 금이 가서 속의 빛이 새는 자리
    const L1 = [[-20, -20], [-14, -11], [-17, -4], [-9, 1], [-12, 9]], L2 = [[-14, -11], [-6, -13]], L3 = [[2, 24], [-4, 30], [0, 36]];
    for (const q of [L1, L2, L3]) for (let i = 1; i < q.length; i++) c.l(X + q[i - 1][0], Y + q[i - 1][1], X + q[i][0], Y + q[i][1], V1, 2.6);
    for (const q of [L1, L2, L3]) for (let i = 1; i < q.length; i++) c.l(X + q[i - 1][0], Y + q[i - 1][1], X + q[i][0], Y + q[i][1], i % 2 ? V3 : V2, 1);
    // 목
    c.p([[X - 17, Y - 30], [X + 19, Y - 30], [X + 26, Y - 18], [X - 24, Y - 18]], G1).p([[X - 15, Y - 28], [X + 17, Y - 28], [X + 22, Y - 21], [X - 20, Y - 21]], G2).e(X - 15, Y - 34, X + 17, Y - 25, V1);
    if (act === 2) {
      // 빈 목에서 푸른 불이 오른다
      c.p([[X - 11, Y - 28], [X - 13, Y - 44], [X - 6, Y - 39], [X - 2, Y - 66], [X + 5, Y - 44], [X + 12, Y - 56], [X + 13, Y - 28]], '#1f5f78').p([[X - 7, Y - 28], [X - 7, Y - 38], [X - 1, Y - 34], [X + 1, Y - 54], [X + 5, Y - 37], [X + 9, Y - 43], [X + 9, Y - 28]], V2).p([[X - 3, Y - 28], [X, Y - 42], [X + 5, Y - 28]], V3);
    } else {
      c.e(X - 10, Y - 33, X + 12, Y - 26, V2);
      helmet(c, X + 4, Y - 46 + (act === 4 ? 6 : 0), act === 4 ? 0 : 1, 1, j * 2);
    }
    // 앞쪽 팔
    if (act === 1) {
      arm(c, [X + 40, Y - 6], [X + 68, Y - 16], [X + 66, Y - 50], 0);
      c.e(X + 57, Y - 62, X + 75, Y - 48, V1).e(X + 60, Y - 60, X + 72, Y - 51, V2).e(X + 63, Y - 59, X + 69, Y - 54, V3);
      pauldron(c, X + 40, Y - 8, 1);
    } else if (act === 3) {
      // 두 손으로 자루를 쥔 거대한 칼: 날은 그림 밖으로 뻗는다
      c.p([[X + 46, Y - 14], [X + 60, Y], [X + 118, Y - 74], [X + 106, Y - 102], [X + 98, Y - 92]], K3).p([[X + 53, Y - 7], [X + 60, Y], [X + 118, Y - 74], [X + 106, Y - 102]], K5).l(X + 54, Y - 12, X + 106, Y - 80, K2, 2);
      c.l(X + 36, Y - 14, X + 60, Y + 10, G2, 5.5).l(X + 37, Y - 14, X + 58, Y + 7, G3, 1.6).e(X + 31, Y - 20, X + 39, Y - 12, G2).e(X + 57, Y + 7, X + 65, Y + 15, G2);
      arm(c, [X + 40, Y - 6], [X + 58, Y + 26], [X + 44, Y + 10], 0);
      glove(c, X + 38, Y + 8, -0.75, 0, 1);
      glove(c, X + 27, Y + 19, -0.75, 0, 1);
      pauldron(c, X + 40, Y - 8, 1);
    } else if (act === 4) {
      arm(c, [X + 40, Y - 4], [X + 64, Y - 6], [X + 69, Y - 2], 0);
      pauldron(c, X + 40, Y - 5, 1);
    } else {
      const u = act === 2 ? -6 : 0;
      arm(c, [X + 40, Y - 6], [X + 68, Y - 14 + u], [X + 72 - j, Y - 44 + u], 0);
      glove(c, X + 74 - j, Y - 57 + u, -1.3, 2, 1.12, -1);
      pauldron(c, X + 40, Y - 8, 1);
    }
    // 허리를 두른 깨진 바닥 조각과 먼지
    const q = '#3a3038',
      w = '#574a50',
      o = '#7d6c6c';
    for (const [x, y, r] of [[-54, 137, 15], [-32, 141, 17], [-6, 138, 18], [22, 141, 17], [46, 137, 16], [66, 142, 11], [-72, 143, 11]]) c.p([[94 + x - r, y + 5], [94 + x - r * 0.6, y - r * 0.55], [94 + x + r * 0.5, y - r * 0.7], [94 + x + r, y + 3], [94 + x + r * 0.6, y + 9], [94 + x - r * 0.7, y + 9]], q).p([[94 + x - r * 0.6, y - r * 0.55], [94 + x + r * 0.5, y - r * 0.7], [94 + x + r * 0.8, y - 1], [94 + x - r * 0.4, y + 1]], w).l(94 + x - r * 0.5, y - r * 0.5, 94 + x + r * 0.45, y - r * 0.62, o, 1.4);
    // 바닥 조각을 짚은 손
    if (act !== 3) glove(c, 27, 125, 1.5, 1, 1, -1);
    if (act === 4) glove(c, 164, 126, 1.62, 1, 1);
    return c.c.spr(L);
  };
  /* 떨어진 손: 손등이 보인다 */
  const hand = art(66, 50, 0.72, c => {
    c.p([[4, 6], [26, 10], [26, 40], [4, 44]], K2).p([[4, 6], [26, 10], [26, 19], [4, 18]], K5).p([[4, 32], [26, 32], [26, 40], [4, 44]], K1).l(5, 6, 5, 44, G2, 3).l(9, 8, 9, 42, G3, 1);
    glove(c, 40, 25, 0, 1, 1);
  });
  /* 떨어진 투구: 포석에 반쯤 박혀 있다 */
  const helm = art(108, 92, 0.72, c => {
    helmet(c, 64, 66, 1, 1, 0);
    c.p([[36, 84], [92, 84], [98, 92], [30, 92]], '#1a1820').p([[40, 82], [50, 78], [54, 88], [38, 90]], '#5a4e54').p([[78, 82], [90, 80], [94, 90], [80, 90]], '#6b5e62').p([[54, 86], [76, 85], [74, 91], [58, 91]], '#433a42');
  });
  const feather = art(13, 7, 0.9, c => c.p([[0, 3], [4, 0.6], [10, 0.4], [12.6, 2.6], [9, 5.6], [3, 5.8]], F2).l(1, 3, 12, 2.6, '#cfc4ff', 1.1).l(4, 1, 9, 1, '#8478b8', 1), '#8f84c8');
  ESPR.cs_plume = feather;
  return {armour: [armour(0, 0), armour(3, 0), armour(0, 1), armour(0, 2), armour(0, 3), armour(0, 4)], hand, helm, feather, helmet, plume, glove, art};
})();
/* ── 성의 바닥과 벽 ── */
const CSP = 160, // 바닥 그림 한 장의 길이 · 반너비
  CSW = 136;
const CS_PIC = {};
/* 바닥 그림 석 장: yard 안뜰의 자갈 · hall 긴 홀(양탄자) · porch 문간의 판석. 벽까지 함께 그려 둔다 */
function castlePic(k) {
  return (
    CS_PIC[k] ||
    (CS_PIC[k] = vfxCanvas(CSW * 2, CSP, x => {
      x.translate(CSW, 0);
      const F = (c, a, d, w, h) => ((x.fillStyle = c), x.fillRect(Math.round(a), Math.round(d), Math.round(w), Math.round(h))),
        hw = HID.castle.hw + 8,
        q = {yard: 1, hall: 2, porch: 3}[k];
      F('#15101a', -CSW, 0, CSW * 2, CSP);
      if (k === 'yard') {
        for (let j = 0; j < 16; j++) {
          let X = -hw - (j % 2) * 7;
          for (let i = 0; X < hw; i++) {
            const w = 11 + hash(i + 3, j + 40) * 8,
              c = hash(i, j + 7);
            F(c > 0.75 ? '#574a54' : c > 0.4 ? '#463b46' : '#3a303b', X + 1, j * 10 + 1, w - 2, 8);
            F(c > 0.6 ? '#766673' : '#5c4e5a', X + 2, j * 10 + 1, w - 5, 1);
            F('#241c26', X + 1, j * 10 + 8, w - 2, 1);
            X += w;
          }
        }
        for (let i = 0; i < 12; i++) F('#6e7a52', -hw + hash(i, 91) * hw * 2, hash(i, 92) * CSP, 3, 2);
      } else {
        const tw = k === 'hall' ? 26 : 36,
          th = k === 'hall' ? 20 : 32;
        for (let j = 0; j * th < CSP; j++)
          for (let i = -5; i < 5; i++) {
            const o = (i + j) & 1,
              c = hash(i + 9, j + q * 11),
              X = i * tw + (k === 'porch' ? (j % 2) * 18 : 0),
              Y = j * th;
            if (X > hw || X + tw < -hw - 18) continue;
            if (k === 'hall') F(o ? '#4a4252' : '#332c3b', X, Y, tw, th);
            else F(c > 0.6 ? '#4f4448' : c > 0.3 ? '#463c42' : '#3c3339', X, Y, tw, th);
            F(o || k === 'porch' ? '#665b6e' : '#453c4e', X + 1, Y + 1, tw - 3, 1);
            F('#1c1622', X, Y + th - 1, tw, 1);
            F('#1c1622', X + tw - 1, Y, 1, th);
            if (c > 0.82) for (let n = 0; n < 5; n++) F('#1c1622', X + 5 + n * 3, Y + 5 + n * 2 + ((n * c * 9) & 1), 2, 1);
          }
        if (k === 'hall') {
          F('#3a0f1a', -35, 0, 70, CSP);
          F('#70202f', -32, 0, 64, CSP);
          F('#842a3a', -22, 0, 44, CSP);
          for (const s of [-1, 1]) F('#b48a38', s * 29 - 1, 0, 2, CSP), F('#7a5a22', s * 25, 0, 1, CSP);
          for (let j = 0; j < 4; j++)
            for (let n = -9; n <= 9; n++) {
              const w = 9 - Math.abs(n);
              F(n % 3 ? '#a03c48' : '#b48a38', -w, j * 40 + 20 + n, w * 2, 1);
              if (w > 4) F('#70202f', -w + 4, j * 40 + 20 + n, w * 2 - 8, 1);
            }
          for (let i = 0; i < 40; i++) F('#5a1826', -30 + hash(i, 31) * 58, hash(i, 32) * CSP, 3, 1);
        }
      }
      // 벽: 굵은 돌과 벽감
      for (const s of [-1, 1]) {
        const X = s < 0 ? -CSW : hw;
        F('#1a141e', X, 0, CSW - hw, CSP);
        for (let j = 0; j < 14; j++)
          for (let i = 0; i < 2; i++) {
            const c = hash(i + j * 3, q + 60 + s),
              Y = j * 12,
              U = X + i * 13 - (j % 2) * 5;
            F(c > 0.6 ? '#5d5260' : c > 0.3 ? '#4f4553' : '#433a47', U + 1, Y + 1, 11, 10);
            F('#7a6c7c', U + 1, Y + 1, 10, 1);
          }
        F('#0c0810', s < 0 ? -hw - 2 : hw, 0, 2, CSP);
        F('#8a7a8a', s < 0 ? -hw - 3 : hw + 2, 0, 1, CSP);
        for (const Y of [24, 104]) {
          // 기둥받침
          F('#0c0810', s * hw - (s < 0 ? 0 : 7), Y - 9, 7, 20);
          F('#6b5f6e', s * hw - (s < 0 ? 0 : 6), Y - 8, 6, 18);
          F('#978797', s * hw - (s < 0 ? 0 : 6), Y - 8, 6, 2);
        }
      }
      // 왼쪽 창에서 드는 달빛: 세로 살만 있는 창
      if (k === 'hall')
        for (let n = 0; n < 3; n++) {
          x.fillStyle = 'rgba(150,180,230,.13)';
          x.beginPath();
          x.moveTo(-hw, 54 + n * 9);
          x.lineTo(-hw, 60 + n * 9);
          x.lineTo(26, 84 + n * 9);
          x.lineTo(26, 76 + n * 9);
          x.fill();
        }
    }))
  );
}
/* 성의 바깥 어둠 */
function castleOut(cx, cy, y1) {
  const T = 48,
    c = CS_PIC.out || (CS_PIC.out = vfxCanvas(T, T, x => {
      const F = (q, a, d, w, h) => ((x.fillStyle = q), x.fillRect(a, d, w, h));
      F('#130e18', 0, 0, T, T);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) F(hash(i, j + 77) > 0.5 ? '#1b1522' : '#17111d', i * 16 - (j % 2) * 8 + 1, j * 12 + 1, 14, 10);
    })),
    m = v => ((v % T) + T) % T;
  for (let y = -m(R(cy)); y < y1; y += T) {
    const q = Math.min(T, y1 - y);
    for (let x = -m(R(cx)); x < W; x += T) if (x < -CSW - cx || x + T > CSW - cx) b.drawImage(c, 0, 0, T, q, x, y, T, q);
  }
}
/* 성벽 위로 보이는 새벽: 하늘 · 먼 산 · 숲 */
function castleDawn(h, cx, cy) {
  const y = R(h.gy - 112 - cy); // 성벽의 윗선
  if (y < 0) return;
  const C = ['#241f3c', '#33284a', '#4a3052', '#6e3c56', '#97505a', '#c26c5c', '#e69468', '#ffc484'],
    n = C.length;
  hidF(C[0], 0, 0, W, y);
  C.forEach((c, i) => hidF(c, 0, y - (n - i) * 13, W, 14));
  hidGlow(-cx, y - 4, 110, '255,214,150', 0.55);
  for (let i = Math.floor(cx / 26) - 1; i * 26 < cx + W + 26; i++) {
    const a = 12 + hash(i, 201) * 20,
      d = 5 + hash(i, 203) * 9;
    b.fillStyle = '#3a2a48';
    b.beginPath();
    b.moveTo(i * 26 - cx - 26, y + 4);
    b.lineTo(i * 26 - cx, y - a);
    b.lineTo(i * 26 - cx + 30, y + 4);
    b.fill();
    b.fillStyle = '#1c1628';
    for (let k = 0; k < 3; k++) {
      const X = i * 26 - cx + k * 9;
      b.beginPath();
      b.moveTo(X - 6, y + 4);
      b.lineTo(X, y - d - hash(i, k) * 7);
      b.lineTo(X + 6, y + 4);
      b.fill();
    }
  }
}
/* 앞의 장면: 안뜰 → 긴 홀 → 문간 */
const castleSec = (h, y) => {
  const p = (h.y0 - y) / (h.y0 - h.gy);
  return p < 0.14 ? 'yard' : p < 0.8 ? 'hall' : 'porch';
};
/* 그 높이가 언제 꺼졌나(무릎 꿇은 동안에도 떨어지던 것은 마저 떨어진다) */
function castleWhen(h, y) {
  const L = h.Q || [];
  for (let i = L.length - 1; i > 0; i--)
    if (y <= L[i - 1][0]) {
      const [a, t0] = L[i - 1],
        [d, t1] = L[i];
      if (y > d) return t0 + ((a - y) / (a - d || 1)) * (t1 - t0);
    }
  return y > (L.length ? L[L.length - 1][0] : h.fy) ? -9 : G.time;
}
function castleGround(h, cx, cy) {
  const t = G.time,
    T = 16,
    fy = h.fy,
    L = h.Q || (h.Q = [[fy, t]]),
    X0 = R(-CSW - cx);
  if (L[L.length - 1][0] !== fy) L.push([fy, t]);
  if (L.length > 90) L.splice(0, 30);
  // 꺼진 어둠: 아래로 갈수록 깊다
  hidF('#06050b', 0, 0, W, H);
  const v0 = R(fy - cy);
  for (let i = 0; i < 6; i++) hidF(['#1d1626', '#181220', '#130e1a', '#0f0b15', '#0b0811', '#08060d'][i], 0, v0 - 14 + i * 13, W, 13);
  if (!LOW)
    for (let i = 0; i < 26; i++) {
      const q = hash(i, 12),
        u = (t * (0.25 + q * 0.3) + q) % 1;
      hidF(q > 0.6 ? '#3a3044' : '#241d2e', hash(i, 13) * W, v0 + 90 - u * 104, 2, 2);
    }
  if (h.boss) hidGlow(h.boss.x - cx, v0 + 22, 104, '70,150,205', h.kneel > 0 ? 0.14 : 0.3 + (LOW ? 0 : 0.05 * Math.sin(t * 5)));
  for (let k = Math.floor((fy + 10) / 46); k * 46 < cy + H + 20; k++) {
    // 벽에서 부러져 나온 들보와 늘어진 사슬
    const y = k * 46 + 30 - cy,
      a = clamp(1 - (k * 46 + 30 - fy) / 150, 0, 1);
    if (y < v0 + 12 || !a) continue;
    b.globalAlpha = a * 0.85;
    for (const s of [-1, 1]) {
      const q = hash(k, s + 41),
        n = 20 + q * 34,
        x = s < 0 ? -112 - cx : 112 - n - cx;
      if (q > 0.35) hidF('#2b2130', x, y, n, 7), hidF('#4a3b48', x, y, n, 2), hidF('#17111c', s < 0 ? x + n - 2 : x, y + 1, 2, 5);
      else for (let j = 0; j < 7; j++) hidF(j % 2 ? '#4a4250' : '#362f3e', s * 96 - cx + Math.sin(t * 1.4 + k + j * 0.3) * (LOW ? 0 : j * 0.5), y + j * 5, j % 2 ? 2 : 4, 4);
    }
    b.globalAlpha = 1;
  }
  const e0 = Math.floor((fy - 40) / T) * T; // 여기까지는 성하다
  castleOut(cx, cy, Math.min(H, R(fy - 22 - cy)));
  castleDawn(h, cx, cy);
  for (let x = 0; x < W; x += 12) {
    if (x > X0 && x < X0 + CSW * 2) continue;
    const q = hash(Math.floor((x + cx) / 12), 5) * 16;
    hidF('#130e18', x, R(fy - 22 - cy), 12, q);
    hidF('#2a2030', x, R(fy - 22 - cy + q), 12, 3);
  }
  for (let k = Math.floor(cy / CSP); k * CSP < Math.min(cy + H, e0); k++) {
    const y = k * CSP,
      n = Math.min(CSP, e0 - y);
    if (y + CSP < h.gy - 6 && y < h.gy) continue;
    if (n > 0) b.drawImage(castlePic(castleSec(h, y + CSP / 2)), 0, 0, CSW * 2, n, X0, R(y - cy), CSW * 2, n);
  }
  // 떨다가 떨어지는 조각
  for (let y = e0; y < fy + T * 2; y += T) {
    if (y < cy - T || y > cy + H + 60) continue;
    const pic = castlePic(castleSec(h, Math.floor(y / CSP) * CSP + CSP / 2)),
      sy = ((y % CSP) + CSP) % CSP;
    for (let i = 0; i < (CSW * 2) / T; i++) {
      const q = hash(i, y),
        ly = y + 8 + (q - 0.5) * 26,
        up = ly < fy,
        x = X0 + i * T;
      if (up) {
        const k = LOW || h.done === 'lose' || h.kneel > 0 ? 0 : clamp(1 - (fy - ly) / 34, 0, 1) * 1.6,
          a = R(Math.sin(t * 41 + q * 50) * k),
          d = R(Math.cos(t * 37 + q * 70) * k);
        b.drawImage(pic, i * T, sy, T, T, x + a, R(y - cy) + d, T, T);
        // 아래가 빈 조각의 옆면
        if (y + T + 8 + (hash(i, y + T) - 0.5) * 26 >= fy) {
          hidF('#5b4c58', x + a, R(y - cy) + d + T, T, 2);
          hidF('#33283a', x + a, R(y - cy) + d + T + 2, T, 5);
          hidF('#1c1524', x + a, R(y - cy) + d + T + 7, T, 3);
        }
      } else {
        const u = t - castleWhen(h, ly);
        if (u > 0.85) continue;
        const k = 1 - u * 0.5,
          n = T * k;
        b.globalAlpha = clamp(1.5 - u * 1.7, 0, 1);
        b.drawImage(pic, i * T, sy, T, T, R(x + (T - n) / 2 + (q - 0.5) * 14 * u), R(y - cy + (T - n) / 2 + 130 * u * u), Math.ceil(n), Math.ceil(n));
        b.globalAlpha = 1;
      }
    }
  }
}
/* 벽감의 갑옷 · 촛대 · 쓰러진 기둥 · 깨진 벽돌. CSA의 도구로 그린다 */
const CSB = (() => {
  const {art, helmet, plume} = CSA,
    M1 = '#5a5260',
    M2 = '#857a8a',
    M3 = '#b4a8b6',
    M4 = '#e4dae4',
    /* 벽감에 선 갑옷 한 벌 */
    suit = k =>
      art(40, 72, 0.6, c => {
        c.p([[10, 66], [18, 66], [18, 44], [11, 44]], '#465064').p([[22, 66], [30, 66], [29, 44], [22, 44]], '#6e7a90').r(8, 65, 11, 4, '#262c3a').r(21, 65, 11, 4, '#465064');
        c.p([[8, 22], [32, 22], [33, 32], [29, 46], [11, 46], [7, 32]], '#6e7a90').p([[8, 22], [15, 22], [14, 46], [11, 46], [7, 32]], '#465064').p([[24, 23], [31, 24], [30, 31], [24, 30]], '#e2eaf4').r(10, 43, 20, 3, '#b48a38');
        c.l(7, 25, 5, 42, '#465064', 5).l(33, 25, 35, 42, '#6e7a90', 5).e(2, 40, 8, 47, '#a2aec0').e(32, 40, 38, 47, '#a2aec0');
        if (k !== 1) {
          c.p([[13, 19], [13, 9], [19, 4], [26, 7], [31, 13], [26, 20]], '#6e7a90').p([[13, 19], [13, 9], [17, 6], [17, 20]], '#465064').l(21, 12, 29, 13, '#0a1420', 2.2).l(18, 5, 24, 6, '#e2eaf4', 1.4);
          if (k === 2) c.l(22, 12.4, 28, 13, '#a8f0ff', 1.3);
        } else c.e(14, 16, 26, 22, '#0a1420');
      }),
    lamp = [0, 1].map(j =>
      art(26, 62, 0.6, c => {
        c.r(11.4, 20, 3.4, 36, '#7a5a22').r(11.8, 20, 1.2, 36, '#f0d078').p([[5, 60], [21, 60], [16, 54], [10, 54]], '#b48a38').l(4, 22, 22, 22, '#b48a38', 2.6).l(4, 14, 4, 22, '#b48a38', 2).l(22, 14, 22, 22, '#b48a38', 2);
        for (const x of [4, 13, 22]) c.r(x - 1.8, 10, 3.6, 7, '#f4ecd8').p([[x - 2, 10], [x + j, 1 + (x === 13 ? -1 : 1)], [x + 2.2, 10]], '#ffb040').p([[x - 1, 10], [x + j * 0.6, 5], [x + 1, 10]], '#fff4c0');
      })
    ),
    /* 누운 기둥: 몸통 한 토막 · 머리 · 부러진 끝 */
    drum = art(40, 34, 0.8, c => {
      c.p([[0, 4], [40, 4], [40, 30], [0, 30]], M2).r(0, 4, 40, 4, M4).r(0, 9, 40, 2, M3).r(0, 14, 40, 2.4, M1).r(0, 17, 40, 2, M3).r(0, 22, 40, 2.4, M1).r(0, 26, 40, 4, '#3f3846').l(39, 4, 39, 30, '#3f3846', 1.6).l(1, 5, 1, 29, M3, 1.2).l(14, 5, 18, 12, M1, 1.2).l(18, 12, 15, 17, M1, 1.2);
    }),
    head = art(34, 44, 0.8, c => {
      c.p([[2, 8], [12, 4], [12, 40], [2, 36]], M3).p([[12, 0], [24, 0], [24, 43], [12, 43]], M2).p([[24, 3], [33, 3], [33, 40], [24, 40]], M3).r(12, 0, 12, 3, M4).r(24, 3, 9, 3, M4).r(2, 30, 10, 6, M1).r(12, 36, 12, 7, '#3f3846').r(24, 34, 9, 6, M1).e(13, 6, 23, 16, M4).e(15.5, 8.5, 20.5, 13.5, M1).e(13, 26, 23, 36, M3).e(15.5, 28.5, 20.5, 33.5, M1);
    }),
    snap = art(26, 36, 0.8, c => c.p([[0, 4], [14, 4], [20, 9], [15, 14], [24, 19], [17, 25], [20, 30], [0, 30]], M2).p([[0, 4], [14, 4], [17, 8], [0, 8]], M4).p([[0, 26], [18, 26], [20, 30], [0, 30]], '#3f3846').r(0, 14, 15, 2.2, M1).r(0, 21, 17, 2.2, M1).p([[14, 4], [20, 9], [15, 14], [24, 19], [17, 25], [20, 30], [16, 30], [13, 25], [19, 19], [11, 14], [15, 9]], '#c8bcc8')),
    /* 무너진 벽돌 더미 */
    rub = [0, 1, 2].map(k =>
      art(42, 44, 0.8, c => {
        const B = [[2, 28, 18, 13], [20, 30, 20, 12], [8, 16, 19, 13], [25, 19, 14, 12], [13, 5 + k * 2, 15, 12]];
        B.forEach(([x, y, w, h], i) => {
          const a = hash(i, k + 3),
            s = (a - 0.5) * 5;
          c.p([[x, y + s], [x + w, y - s], [x + w, y + h - s], [x, y + h]], a > 0.5 ? '#6b5f6e' : '#574c5a').p([[x, y + s], [x + w, y - s], [x + w - 1, y + 3 - s], [x + 1, y + 3 + s]], '#a090a2').p([[x, y + h - 3], [x + w, y + h - 3 - s], [x + w, y + h - s], [x, y + h]], '#322b38');
        });
      })
    ),
    /* 성문: 안에서 본 벽. 가운데 아치는 뚫려 있다 */
    gate = art(300, 128, 1, c => {
      for (let j = 0; j < 11; j++)
        for (let i = -1; i < 16; i++) {
          const X = i * 20 + (j % 2) * 10,
            Y = 8 + j * 11,
            a = hash(i + 4, j + 21),
            in1 = X + 19 > 112 && X < 188 && Y > 26,
            col = a > 0.6 ? '#5d5260' : a > 0.3 ? '#4f4553' : '#433a47';
          if (in1) {
            if (X < 112) c.r(X, Y, 112 - X, 10, col);
            else if (X + 19 > 188) c.r(188, Y, X + 19 - 188, 10, col);
            continue;
          }
          c.r(X, Y, 19, 10, col).r(X, Y, 18, 1.4, '#7f7080');
        }
      for (let i = 0; i < 10; i++) c.r(4 + i * 30, 0, 17, 9, '#4f4553').r(4 + i * 30, 0, 17, 1.6, '#8a7a8a');
      // 아치의 홍예돌
      for (let i = 0; i <= 12; i++) {
        const a = Math.PI + (i / 12) * Math.PI,
          x = 150 + Math.cos(a) * 42,
          y = 66 + Math.sin(a) * 40;
        c.p([[x - 7, y - 6], [x + 7, y - 6], [x + 6, y + 7], [x - 6, y + 7]], i % 2 ? '#8a7a8c' : '#75677a').l(x - 6, y - 5, x + 6, y - 5, '#b8a8ba', 1.4);
      }
      for (const x of [106, 184]) for (let j = 0; j < 5; j++) c.r(x, 72 + j * 11, 12, 10, j % 2 ? '#8a7a8c' : '#75677a').r(x, 72 + j * 11, 11, 1.6, '#b8a8ba');
    });
  /* 성문 양옆으로 이어지는 성벽 */
  const side = art(100, 128, 1, c => {
    for (let j = 0; j < 11; j++)
      for (let i = -1; i < 6; i++) {
        const X = i * 20 + (j % 2) * 10,
          a = hash(i + 40, j + 21);
        c.r(X, 8 + j * 11, 19, 10, a > 0.6 ? '#5d5260' : a > 0.3 ? '#4f4553' : '#433a47').r(X, 8 + j * 11, 18, 1.4, '#7f7080');
      }
    for (let i = 0; i < 4; i++) c.r(4 + i * 25, 0, 14, 9, '#4f4553').r(4 + i * 25, 0, 14, 1.6, '#8a7a8a');
  });
  return {suit: [suit(0), suit(1), suit(2)], lamp, drum, head, snap, rub, gate, side};
})();
/* 벽감마다 갑옷이나 촛대. 바닥이 꺼지면 기울어 떨어진다 */
function castleProps(h, up) {
  const t = G.time,
    y0 = RCY - 20,
    y1 = RCY + H + 40;
  for (let k = Math.floor(y0 / 80); k * 80 < y1; k++)
    for (const s of [-1, 1]) {
      const y = k * 80 + 64,
        q = hash(k, s + 7),
        x = s * 121;
      if (y < h.gy + 60 || y > h.y0 + 60 || y > y1 || castleSec(h, y) === 'yard') continue;
      const u = y - 4 > h.fy ? t - castleWhen(h, y - 4) : 0;
      if (u > 0.9) continue;
      const lamp = (k + (s > 0 ? 1 : 0)) % 2,
        sp = lamp ? CSB.lamp[LOW ? 0 : (Math.floor(t * 7 + k) & 1)] : CSB.suit[u > 0 ? 2 : q > 0.75 ? 1 : 0];
      if (up) {
        if (lamp && !u) hidGlow(x - RCX, y - 28 - RCY, 42, '255,190,110', 0.42 + (LOW ? 0 : 0.06 * Math.sin(t * 9 + k)));
        continue;
      }
      if (!lamp && !u) hidF('#0c0810', x - 11, y - 44, 22, 46), hidF('#1a141e', x - 9, y - 42, 18, 42);
      b.save();
      b.translate(x, y + 130 * u * u);
      b.rotate(s * -u * 1.4);
      drawSpr(sp, 0, 0, s > 0, false, 1, clamp(1.2 - u * 1.3, 0, 1));
      b.restore();
    }
}
/* 꺼진 구멍의 가장자리: 줄마다 다르게 톱니진 다각형 */
function castleHole(o, a, c, k) {
  const P = [],
    n = 14,
    w = c - a,
    H0 = o.y1 - o.y0,
    e = i => (hash(o.id * 31 + i, 3) - 0.5) * 7;
  for (let i = 0; i <= n; i++) P.push([a + (w * i) / n, o.y0 + e(i) * 0.7]);
  for (let i = 1; i < 5; i++) P.push([c + (c >= HID.castle.hw ? 0 : e(i + 20) * 0.7), o.y0 + (H0 * i) / 5]);
  for (let i = n; i >= 0; i--) P.push([a + (w * i) / n, o.y1 + e(i + 40) * 0.7]);
  for (let i = 4; i > 0; i--) P.push([a - (a <= -HID.castle.hw ? 0 : e(i + 60) * 0.7), o.y0 + (H0 * i) / 5]);
  b.beginPath();
  P.forEach(([x, y], i) => {
    const X = (a + c) / 2 + (x - (a + c) / 2) * k,
      Y = (o.y0 + o.y1) / 2 + (y - (o.y0 + o.y1) / 2) * k;
    i ? b.lineTo(X, Y) : b.moveTo(X, Y);
  });
  b.closePath();
}
function castleObst(h, o) {
  const t = G.time;
  if (o.y1 < RCY - 40 || o.y0 > RCY + H + 40 || o.y0 > h.fy + 6) return;
  if (o.k === 'gate') return;
  for (const [a, c] of o.L) {
    const L0 = a <= -HID.castle.hw ? a - 8 : a,
      R1 = c >= HID.castle.hw ? c + 8 : c;
    if (o.k === 'col') {
      // 벽에서 쓰러져 나온 기둥. 뚫린 쪽 끝에 기둥머리가 있다
      const s = a <= -HID.castle.hw ? 1 : -1;
      b.fillStyle = 'rgba(0,0,0,.4)';
      b.fillRect(R(L0), R(o.y1 - 2), R(R1 - L0), 5);
      let x = s > 0 ? R1 - 14 : L0 + 14;
      drawSpr(CSB.head, x, o.y1 + 5, s < 0, false, 1);
      for (x -= s * 28; s > 0 ? x > L0 - 16 : x < R1 + 16; x -= s * 31) drawSpr(CSB.drum, x, o.y1 + 1, false, false, 1);
    } else if (o.k === 'wall') {
      b.fillStyle = 'rgba(0,0,0,.4)';
      b.fillRect(R(L0), R(o.y1 - 2), R(R1 - L0), 5);
      const n = Math.max(1, Math.round((R1 - L0) / 26));
      for (let i = 0; i < n; i++) drawSpr(CSB.rub[(i + o.id) % 3], L0 + ((i + 0.5) * (R1 - L0)) / n, o.y1 + 3, (i + o.id) % 2 > 0, false, 1);
    } else if (csHole(o)) {
      const u = o.k === 'crack' ? clamp(-o.t / 0.22, 0.2, 1) : 1;
      b.save();
      castleHole(o, L0, R1, u);
      b.fillStyle = '#07060c';
      b.fill();
      b.clip();
      hidF('#5b4c58', L0 - 6, o.y0 - 4, R1 - L0 + 12, 7);
      hidF('#3a2e40', L0 - 6, o.y0 + 3, R1 - L0 + 12, 7);
      hidF('#1f1828', L0 - 6, o.y0 + 10, R1 - L0 + 12, 7);
      for (let i = 0; i * 14 < R1 - L0; i++) hidF('#231b2c', L0 + i * 14 + ((o.id * 5) % 9), o.y0 - 2, 1, 14);
      b.restore();
      castleHole(o, L0, R1, u);
      b.strokeStyle = '#8f7f8e';
      b.lineWidth = 1;
      b.stroke();
      if (o.k === 'crack' && o.t > -0.8)
        for (let i = 0; i < 12; i++) {
          // 떨어지는 조각
          const v = -o.t,
            n = 9 * (1 - v);
          b.globalAlpha = clamp(1 - v * 1.2, 0, 1);
          hidF(i % 2 ? '#574a54' : '#463b46', L0 + hash(i, o.id) * (R1 - L0) - n / 2, o.y0 + 6 + hash(o.id, i) * (o.y1 - o.y0 - 10) + v * v * 60, n, n);
        }
      b.globalAlpha = 1;
    } else {
      // 금 간 바닥: 다가가기 전에는 금만, 떨리면 붉은 테와 틈의 빛
      const on = o.t !== null,
        k = on && !LOW ? Math.sin(t * 46) * 1.4 : 0,
        p = on ? 1 - o.t / CS.crack : 0;
      b.save();
      castleHole(o, L0, R1, 1);
      b.fillStyle = on ? `rgba(160,40,30,${0.16 + p * 0.22})` : 'rgba(10,6,14,.28)';
      b.fill();
      b.clip();
      b.strokeStyle = on ? (p > 0.55 && Math.floor(t * 12) % 2 ? '#ffb080' : '#2a0c10') : '#140e18';
      b.lineWidth = on ? 1 + p * 2 : 1;
      b.beginPath();
      for (let i = 0; i < 9; i++) {
        let x = L0 + ((i + 0.5) * (R1 - L0)) / 9 + k,
          y = o.y0 - 2;
        b.moveTo(x, y);
        for (let j = 0; j < 6; j++) {
          x += (hash(i * 7 + j, o.id) - 0.5) * 22;
          y += (o.y1 - o.y0) / 5;
          b.lineTo(x, y);
        }
      }
      b.stroke();
      b.restore();
      if (on) {
        castleHole(o, L0, R1, 1);
        b.strokeStyle = '#ff5a40';
        b.lineWidth = 1.4;
        b.stroke();
      }
    }
  }
}
/* 성문과 그 너머의 새벽 */
function castleGate(h) {
  const y = h.gy + 8,
    t = G.time;
  if (y < RCY - 30) return;
  // 문 너머: 새벽 하늘 아래의 다리
  const C = ['#ffe9c0', '#ffd8a0', '#ffc080', '#f0a070', '#c88070'];
  for (let i = 0; i < 7; i++) hidF(C[Math.max(0, 4 - i)], -38, y - 100 + i * 9, 76, 10);
  hidF('#6a5648', -38, y - 40, 76, 42);
  for (let i = 0; i < 6; i++) hidF(i % 2 ? '#8a7058' : '#7a6250', -38, y - 40 + i * 7, 76, 6), hidF('#b89a78', -38, y - 40 + i * 7, 76, 1);
  for (let k = 1; k * 100 + 50 < W / 2 + Math.abs(RCX + W / 2) + 100; k++) for (const s of [-1, 1]) drawSpr(CSB.side, s * (100 + k * 100), y + 2, false, false, 1); // 넓은 화면: 성벽이 이어진다
  drawSpr(CSB.gate, 0, y + 2, false, false, 1);
}
function castleDraw(h) {
  const t = G.time,
    P = G.P;
  castleGate(h);
  castleProps(h, 0);
  for (const o of h.O) castleObst(h, o);
  // 떨어진 손과 투구
  for (const q of h.H) {
    const k = q.t < 0.3 ? q.t / 0.3 : 1; // 사라질 때는 위로 끌려 올라간다
    shadow(q.x, q.y + 2, q.k === 'hand' ? 14 : 20);
    drawSpr(q.k === 'hand' ? CSA.hand : CSA.helm, q.x, q.y + (q.k === 'hand' ? 12 : 10) - (1 - k) * 40, !!q.f, false, 1, k);
  }
  h.X = h.X.filter(q => t - q.t0 < (q.w ? 3 : 1.2));
  for (const q of h.X) {
    const u = t - q.t0;
    if (q.k === 'mob') {
      if (u < 0.8) drawSpr(ESPR2[q.spr] ? ESPR2[q.spr][0] : ESPR[q.spr], q.x, q.y + 150 * u * u, q.f, false, 1 - u * 0.5, 1 - u);
    } else if (q.k === 'dust')
      for (let i = 0; i < (LOW ? 7 : 16); i++) {
        const a = (i / 16) * TAU + hash(i, 4),
          v = (q.big ? 46 : 30) * (0.6 + hash(i, 5) * 0.6) * (1 - Math.exp(-u * 4));
        if (u > 0.7) break;
        b.globalAlpha = 0.6 * (1 - u / 0.7);
        const n = 3 + u * 9;
        hidF(i % 3 ? '#8f8290' : '#b8aab4', q.x + Math.cos(a) * v - n / 2, q.y + Math.sin(a) * v * 0.55 - n / 2, n, n * 0.7);
      }
    b.globalAlpha = 1;
  }
  // 던져지는 동안의 그림자
  if (h.fly) shadow(P.x, P.y + 1, 6);
  // 문턱에서 무너지는 갑옷
  if (h.done === 'win' && h.dt !== undefined) {
    const u = 1.8 - h.dt - 0.3,
      y = h.gy + 34;
    if (u < 0) drawSpr(CSA.armour[1], h.ex || 0, y + (Math.max(h.sy || y, y) - y) * clamp(-u / 0.3, 0, 1), false, false, 1);
    else
      for (let i = 0; i < 9; i++) {
        const S = CSA.armour[2].n,
          w = Math.floor(S.width / 3),
          k = Math.floor(S.height / 3),
          a = hash(i, 8) - 0.5;
        if (u > 1.1) break;
        b.save();
        b.globalAlpha = clamp(1.2 - u, 0, 1);
        b.translate((h.ex || 0) - S.width / 2 + ((i % 3) + 0.5) * w + a * 60 * u, y - S.height + (Math.floor(i / 3) + 0.5) * k + 170 * u * u - 20 * u);
        b.rotate(a * 4 * u);
        b.drawImage(S, (i % 3) * w, Math.floor(i / 3) * k, w, k, -w / 2, -k / 2, w, k);
        b.restore();
      }
  }
}
/* 하늘에서 떨어지는 손 · 투구 · 돌, 지나가는 칼날, 꺼지는 가장자리의 먼지, 새벽빛 */
function castleLight(h, cx, cy) {
  const t = G.time,
    go = csGo(h);
  sideDim(120, 300, '8,6,16', 0.5);
  castleProps(h, 1);
  // 가장자리에서 피어오르는 먼지
  const v0 = R(h.fy - cy);
  if (v0 < H + 60)
    for (let i = 0; i < (LOW ? 10 : 30); i++) {
      const q = hash(i, 21),
        u = (t * (0.5 + q * 0.5) + q * 7) % 1,
        n = 6 + u * 20;
      b.globalAlpha = (h.kneel > 0 ? 0.12 : 0.26) * (1 - u) * Math.min(1, u * 5);
      hidF(q > 0.5 ? '#9a8c98' : '#6b5f6c', ((i * 37 + q * 60) % (CSW * 2)) - CSW - cx - n / 2, v0 + 8 - u * 34 - n / 2, n, n * 0.6);
    }
  b.globalAlpha = 1;
  // 새벽빛: 문이 가까워지면 밝아진다
  if (h.gy - cy > -140) {
    hidGlow(-cx, h.gy - 24 - cy, 92, '255,216,150', 0.75);
    hidGlow(-cx, h.gy + 34 - cy, 60, '255,216,150', 0.35);
  }
  b.save();
  b.translate(-cx, -cy);
  for (const q of h.X) {
    if (!q.w || !(q.w.t > 0) || !G.warns.includes(q.w)) continue;
    const k = clamp(q.w.t / (q.k === 'stone' ? 0.32 : 0.28), 0, 1);
    if (k >= 1) continue;
    if (q.k === 'stone') hidF('#0c0810', q.w.x - 6, q.w.y - 7 - k * 200, 12, 11), hidF('#8a7c88', q.w.x - 5, q.w.y - 6 - k * 200, 10, 9), hidF('#c4b6c0', q.w.x - 5, q.w.y - 6 - k * 200, 8, 2);
    else drawSpr(q.k === 'hand' ? CSA.hand : CSA.helm, q.w.x, q.w.y + 12 - k * 230, !!q.f, false, 1);
  }
  // 복도를 가로지르는 칼날
  h.B = h.B.filter(q => t - q.t0 < 0.42);
  for (const q of h.B) {
    const u = (t - q.t0) / 0.42,
      x = -q.s * 130 + q.s * 300 * Math.min(1, u * 2.2),
      l = 170,
      a = 1 - Math.max(0, u - 0.45) / 0.55;
    b.globalAlpha = 0.35 * a;
    hidF('#dfe9f5', Math.min(-q.s * 130, x), q.y - 5, Math.abs(x + q.s * 130), 10);
    b.globalAlpha = a;
    b.fillStyle = '#0a0a12';
    b.beginPath();
    b.moveTo(x + q.s * 2, q.y);
    b.lineTo(x - q.s * 22, q.y - 11);
    b.lineTo(x - q.s * l, q.y - 11);
    b.lineTo(x - q.s * l, q.y + 11);
    b.lineTo(x - q.s * 22, q.y + 11);
    b.fill();
    b.fillStyle = '#a2aec0';
    b.beginPath();
    b.moveTo(x, q.y);
    b.lineTo(x - q.s * 22, q.y - 9);
    b.lineTo(x - q.s * l, q.y - 9);
    b.lineTo(x - q.s * l, q.y + 9);
    b.lineTo(x - q.s * 22, q.y + 9);
    b.fill();
    hidF('#f0f6ff', Math.min(x - q.s * 20, x - q.s * l), q.y - 9, l - 20, 3);
    hidF('#5a667a', Math.min(x - q.s * 26, x - q.s * l), q.y - 1, l - 26, 3);
  }
  b.globalAlpha = 1;
  b.restore();
}
sideDef(
  'armour',
  {
    n: '거인의 갑옷',
    st: 10,
    keep: 1, // 쓰러뜨릴 수 없다: 도감에는 「퇴치」 대신 「따돌림」
    A: '#6e7a90',
    B: '#b48a38',
    spd: 26,
    r: 15,
    d: '성 곳곳에 투구와 손과 발로 흩어져 나타나던 거인의 갑옷. 성이 무너지는 밤 하나로 일어섰다. 쓰러뜨릴 수 없다.',
    src: '월폴 『오트란토 성』(1764)',
    sk: [
      {n: '내려치는 손', d: '달리는 앞을 노린다. 비켜 간다'},
      {n: '거대한 칼', d: '복도를 가로질러 긋는다'},
      {n: '검은 깃털 투구', d: '길을 막고 깃털을 흩뿌린다'}
    ]
  },
  CSA.armour
);
HID.castle = {
  n: '무너지는 성',
  g: '♖',
  at: 9,
  boss: 'armour',
  bgm: 'h10',
  hw: 104,
  hh: 1300, // 길이는 사람마다 다르다(h.hh)
  d: '등 뒤에서 바닥이 꺼진다. 잡히면 크게 다치고 앞으로 던져진다. 갑옷은 쓰러뜨릴 수 없고, 버티는 힘을 다 깎으면 잠깐 멎는다. 성문까지 달린다.',
  lede: '백작이 쓰러지자 성이 울기 시작합니다. 벽감의 갑옷들이 고개를 돌립니다. 성문은 아직 열려 있습니다.',
  win: '성문을 빠져나왔다',
  lost: '성문에 닿지 못했다', // 졌을 때(없으면 「문밖으로 밀려났다」: 성문으로 나가는 방에서는 「나왔다」는 말이 모두 이긴 것으로 읽힌다)
  end: 'lose',
  go: '성문으로 달린다', // 「들어간다 / 지나친다」 대신
  by: ['곧장 끝맺음으로', '샛길로 나간다', '갑옷이 깨어나기 전에 성을 나선다.'],
  start: castleStart,
  step: castleStep,
  after: castleAfter,
  foe: castleFoe,
  ground: castleGround,
  draw: castleDraw,
  light: castleLight,
  cam: castleCam,
  hud: h => {
    if (h.kneel > 0) return _t('지금 벌려라 · 성문까지 {n}걸음', {n: castleLeft(h)});
    return _t('성문까지 {n}걸음', {n: castleLeft(h)});
  }
};
