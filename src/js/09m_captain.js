/* ======================= v0.79 방황하는 배 (제4막 뒤) =======================
   설계: docs/superpowers/specs/2026-12-28-side-acts-design.md
   출처: 네덜란드인 유령선 전설 — 『블랙우드 매거진』(1821)의 「반더데켄의 편지」(심판의 날까지라도 항구에 들지 않겠다고 맹세한 선장, 받을 사람이 모두 죽은 편지 묶음),
   토머스 무어의 시(1804: 바람 없는 바다를 달리는 배, 창백한 푸른 불). 20세기 영화의 유령 선장(문어 얼굴 · 갈고리 손)의 생김새는 쓰지 않는다.
   7초마다 선장이 키를 돌려 갑판이 번갈아 기운다: 나도 괴물도 통도 미끄러진다. 난간이 부서진 틈으로 밀려나면 바다에 빠진다.
   통은 갑판을 끝까지 가로지른다 → 통과 나 사이에 선장을 세우면 통이 선장을 들이받는다(v0.79에 더한 요령) */
const SH = {
  first: 3.4, // 처음 키를 돌리는 때
  every: 7,
  cue: 0.9, // 키가 도는 동안(예고)
  tilt: 3, // 기운 동안
  ease: 0.45, // 기울고 바로 서는 데 걸리는 시간
  me: 40, // 내가 미끄러지는 빠르기(초당 칸). 걸음의 walk배를 넘지 않는다: 발이 느려져도 거슬러 걸을 수 있게
  walk: 0.65,
  mob: 54,
  gem: 26,
  roll: 165, // 통이 구르는 빠르기
  rows: [-128, -44, 40, 124], // 통이 구르는 줄
  gap: [[-1, -110, -62], [-1, 58, 106], [1, -26, 22], [1, 138, 172]], // [쪽, 위, 아래] 난간이 부서진 곳. 통의 줄과 겹치지 않는다
  w: 14, // 통이 치는 자리의 반 너비와 반 높이(발밑 기준)
  h: 11,
  big: 1.35, // 선장은 몸이 커서 조금 더 멀리까지
  fall: 0.2, // 바다에 빠지면 · 통에 치이면 잃는 체력(최대 체력)
  bump: 0.1,
  hit: 0.1, // 통이 선장을 치면
  stun: 1.1,
  back: 1, // 부서진 통이 다시 내려오는 데
  sec: 24,
  cap: 0.02,
  mobs: 2.4,
  cd: 0.8, // 공격을 마치고 쉬는 시간(난이도의 G.mods.bossCd를 곱함) · 체력이 절반 아래일 때
  cd2: 0.5,
  room: 2, // 다음에 기울 때까지 이만큼 남아야 공격을 시작한다
  hook: 0.5, // 이어 던지는 갈고리 · 이어 퍼지는 편지의 틈
  post: 0.55,
  tell: 0.8, // 기운 동안 편지를 뿌리기 전에 팔을 들고 서 있는 시간
  slow: 58, // 편지의 빠르기
  view: 0.03 // 화면이 함께 기우는 각(「화면 흔들림」을 끄면 기울지 않는다)
};
const shipGap = (side, y) => SH.gap.some(g => g[0] === side && y > g[1] && y < g[2]);
/* 지금 갑판이 기운 만큼(-1~1. 왼쪽이 음수) */
const shipLean = h => h.tl.d * h.tl.k;
function shipStart(h) {
  h.tl = {s: 0, d: -1, t: 0, k: 0}; // s 0 평평 · 1 키가 돈다 · 2 기움, d 기우는 쪽, k 기운 만큼
  h.nt = SH.first;
  h.B = [];
  for (const r of SH.rows) shipBarrel(h, r, true);
  h.X = []; // 부서지는 통 · 물보라의 그림
  h.L = []; // 던진 갈고리의 그림
  h.D = [];
  h.wh = 0; // 키의 각
  h.boss = sideSpawn('captain', 0, -HID.ship.hh + 52, SH.sec, {cap: SH.cap, cd: 1, turn: 2, at: 0, pose: 0, stun: 0});
}
/* 통 하나를 낮은 쪽 난간 곁에 내려놓는다(처음에는 왼쪽. 다음에 기울 쪽의 반대편) */
function shipBarrel(h, row, now) {
  h.B.push({x: h.tl.d * (HID.ship.hw - 12), y: row + rnd(-5, 5), row, v: 0, q: rand() * 4, down: now ? 0 : 0.5, hit: 0});
}
function shipBreak(h, b2) {
  h.B = h.B.filter(q => q !== b2);
  h.back = SH.back;
  h.X.push({k: 'bar', x: b2.x, y: b2.y, t0: G.time});
  particle(b2.x, b2.y - 8, '#a07048', 16, 90, 0.6);
  sfx('x_smash', b2.x);
}
/* 바다에 빠졌다: 그림과 소리 */
function shipSplash(h, x, y) {
  h.X.push({k: 'sea', x, y, t0: G.time});
  sfx('x_splash', x);
}
function shipStep(h, dt) {
  const P = G.P,
    e = h.boss,
    z = h.tl,
    {hw, hh} = HID.ship;
  G.ebul = G.ebul.filter(q => Math.abs(q.x) < hw + 14 && Math.abs(q.y) < hh + 14);
  if (h.sp <= 0) {
    h.sp = SH.mobs;
    for (const s of [-1, 1]) hidMob(s * hw, rnd(-hh, hh)); // 뱃전을 기어오른다
  }
  // 키와 기울기
  if (z.s === 0 && h.t >= h.nt) {
    Object.assign(z, {s: 1, d: -z.d, t: SH.cue + h.nt - h.t, k: 0});
    h.nt += SH.every;
    sideCut(e);
    e.pose = e.stun > 0 ? 0 : 1;
    sfx('x_helm');
  } else if (z.s) {
    z.t -= dt;
    if (z.t <= 0 && z.s === 1) {
      z.s = 2;
      z.t += SH.tilt;
      e.pose = 0;
      h.post = 9;
      if (sideN() && !(e.stun > 0)) {
        // 기운 동안에도 편지는 흩뿌린다(보통부터). 팔을 들고 서서 예고한다
        h.post = SH.tell;
        e.pose = 1;
        warn({x: e.x, y: e.y - 26, r: 20, t: SH.tell + 0.1, dmg: 0, col: '#f0e6c8', sb: e});
        h.pw = G.warns[G.warns.length - 1];
      }
      h.B.forEach(q => (q.hit = 0));
      sfx('x_lean', z.d * 60);
      sfx('x_roll', -z.d * 60);
    } else if (z.t <= 0) Object.assign(z, {s: 0, k: 0});
    if (z.s === 2) z.k = clamp(Math.min((SH.tilt - z.t) / SH.ease, z.t / SH.ease), 0, 1);
  }
  h.wh += dt * (z.s === 1 ? z.d * 9 : z.s ? z.d * 1.2 * z.k : 0);
  const k = shipLean(h),
    rail = (o, m) => {
      // 난간에 닿았는가. 틈이면 true(빠진다), 성한 난간이면 거기서 멈춘다
      if (o.x * z.d < hw - 1) return false;
      if (z.s === 2 && z.k > 0.5 && shipGap(z.d, o.y)) return true;
      o.x = z.d * Math.min(hw + m, Math.abs(o.x));
      return false;
    };
  if (k) {
    P.x += k * Math.min(SH.me, SH.walk * 62 * P.spd * playerMoveMul()) * dt;
    if (rail(P, 0) && !h.out) {
      shipSplash(h, P.x, P.y);
      hidHurt(SH.fall);
      if (h.done) return;
      // 마지막 체력이었어도(h.out) 이 걸음은 끝까지 셈한다: 같은 걸음에 통이 선장을 쓰러뜨리면 이긴 것이다
      if (!h.out) {
        toast(_t('난간 틈으로 떨어졌다'), 'red');
        P.x = 0;
        P.iframe = 1.4;
        if (P.trail) P.trail.length = 0;
      }
    }
    for (const o of G.enemies) {
      if (o.dead || o.side) continue;
      o.x += k * SH.mob * (o.fly ? 0.4 : 1) * dt;
      if (rail(o, 6)) {
        shipSplash(h, o.x, o.y);
        hurt(o, o.maxHp * 4, 0, 0, 0, true);
      }
    }
    for (const g of G.gems) g.x = clamp(g.x + k * SH.gem * dt, -hw + 4, hw - 4); // 보석은 난간에 걸린다
    for (const q of G.ebul) if (q.lt) q.vx += k * 34 * dt; // 편지는 기운 쪽으로 흩날린다
  }
  // 통
  if (h.back > 0 && z.s === 0 && (h.back -= dt) <= 0) for (const r of SH.rows) if (!h.B.some(q => q.row === r)) shipBarrel(h, r);
  for (const q of h.B.slice()) {
    q.down = Math.max(0, q.down - dt);
    q.v = k ? clamp(q.v + k * 460 * dt, -SH.roll, SH.roll) : q.v * Math.exp(-4 * dt);
    q.x += q.v * dt;
    q.q += (q.v * dt) / 7;
    if (Math.abs(q.x) > hw - 12) {
      q.x = Math.sign(q.x) * (hw - 12);
      if (Math.abs(q.v) > 60) sfx('x_thud', q.x);
      q.v *= -0.2;
    }
    if (Math.abs(q.v) < 50) continue;
    const on = (o, m) => Math.abs(o.x - q.x) < SH.w * m && Math.abs(o.y - q.y) < SH.h * m;
    if (!e.dead && on(e, SH.big)) {
      sideCut(e);
      h.post = 9; // 뿌리려던 편지도 거둔다
      h.pw = null;
      e.stun = SH.stun;
      if (meta.set.shake) G.shake = 4;
      toast(_t('통이 선장을 들이받았다'), 'gold');
      shipBreak(h, q);
      sideLose(e, SH.hit);
      if (h.done) return;
      continue;
    }
    if (!q.hit && !h.out && P.iframe <= 0 && on(P, 0.9)) {
      q.hit = 1;
      sfx('x_thud', q.x); // 통은 멀쩡하다
      hidHurt(SH.bump);
      if (h.done) return;
    }
    for (const o of G.enemies) if (!o.dead && !o.side && !o.fly && on(o, 1)) hurt(o, o.maxHp * 4, 0, 0, 0, true);
  }
  // 기운 동안의 편지: 팔을 들고 서 있다가 흩뿌린다
  if (z.s === 2 && h.pw && (h.post -= dt) <= 0) {
    h.post = 9;
    G.warns = G.warns.filter(w => w !== h.pw);
    h.pw = null;
    e.pose = 0;
    shipPost(e, 6 + sideN());
  }
}
/* 방이 끝난 뒤의 1.8초: 갑판은 스르르 바로 서고 통은 멎는다 */
function shipAfter(h, dt) {
  h.tl.k = Math.max(0, h.tl.k - dt / 0.6);
  h.tl.s = 0;
  for (const q of h.B) {
    q.v *= Math.exp(-5 * dt);
    q.x = clamp(q.x + q.v * dt, 12 - HID.ship.hw, HID.ship.hw - 12);
    q.q += (q.v * dt) / 7;
  }
}
/* 편지를 둥글게 흩뿌린다. 받을 사람은 모두 죽었다 */
function shipPost(e, n, a = rand() * TAU) {
  sfx('x_post', e.x);
  for (let i = 0; i < n; i++) ebul(e.x, e.y - 30, a + (i / n) * TAU, SH.slow, {spr: 'sd_letter0', lt: 1});
}
/* 공격 셋(갑판이 평평할 때). 난이도마다 잇는 수가 다르다: 쉬움 한 번 · 보통 두 번 · 어려움 세 번 */
const SH_ACT = [
  // 녹슨 갈고리: 줄에 맨 쇠갈고리를 던진다. 이어 던질 때마다 나를 다시 겨눈다
  (h, e) => {
    const L = [];
    for (let k = 0; k <= sideN(); k++)
      L.push([k * SH.hook, () => {
        const a = Math.atan2(G.P.y - e.y + 6, G.P.x - e.x);
        warn({kind: 'line', x: e.x, y: e.y - 6, a, len: 200, w: 18, t: 0.8, dmg: bdmg(), col: '#c08a5a', flat: 1, sb: e, nm: k ? 1 : 0, on2: w => (h.L.push({x: w.x, y: w.y, a: w.a, t0: G.time}), sfx('x_hook', e.x))});
      }]);
    sideAct(e, sideN() * SH.hook + 0.8, L);
  },
  // 받을 이 없는 편지: 묶음을 풀어 둥글게. 이어지는 것은 앞의 것 사이로
  (h, e) => {
    const n = [8, 10, 12][sideN()],
      a = rand() * TAU,
      L = [[0, () => warn({x: e.x, y: e.y - 26, r: 20, t: 0.8, dmg: 0, col: '#f0e6c8', sb: e})]];
    for (let k = 0; k <= sideN(); k++) L.push([0.8 + k * SH.post, () => shipPost(e, n, a + ((k / 2) * TAU) / n)]);
    sideAct(e, 0.82 + sideN() * SH.post, L);
  },
  // 돛대의 푸른 불: 내 둘레에 떨어져 갑판을 태운다
  (h, e) => {
    const P = G.P,
      n = 2 + sideN(),
      a = rand() * TAU,
      {hw, hh} = HID.ship;
    for (let i = 0; i < n; i++) {
      const q = a + (i * TAU) / Math.max(1, n - 1),
        d = i ? 46 : 0;
      warn({x: clamp(P.x + Math.cos(q) * d, -hw, hw), y: clamp(P.y + Math.sin(q) * d * 0.85, -hh, hh), r: 21, t: 0.9 + i * 0.12, dmg: bdmg(), col: '#5ab4ff', sb: e, nm: i ? 1 : 0, on2: w => G.ezones.push({x: w.x, y: w.y, r: 19, life: 2, max: 2, dmg: bkZoneDmg(), col: '#2a6aff'})});
    }
    sideAct(e, 0.95, []);
  }
];
function shipFoe(h, e, dt) {
  const P = G.P;
  if (e.stun > 0) {
    e.stun -= dt;
    return [0, 0];
  }
  if (h.tl.s === 1 || h.pw) return [0, 0]; // 키를 돌리라고 가리키는 동안, 편지를 뿌리려고 팔을 든 동안
  if (sideActing(e, dt)) return [0, 0];
  if (!h.tl.s && h.nt - h.t > SH.room && (e.cd -= dt) <= 0) {
    e.cd = (e.hp < e.maxHp / 2 ? SH.cd2 : SH.cd) * G.mods.bossCd;
    e.turn = (e.turn + 1) % 3;
    SH_ACT[e.turn](h, e);
    sfxBoss(e, 'act');
    return [0, 0];
  }
  const a = angTo(e, P);
  return Math.hypot(P.x - e.x, P.y - e.y) > 22 ? [Math.cos(a) * e.spd, Math.sin(a) * e.spd] : [0, 0];
}
/* 쓰러지면 키가 멎고 배는 안개로 풀리며, 편지가 모두 날아간다 */
function shipFell(h, e) {
  h.D.push({x: e.x, y: e.y, t0: G.time, f: e.vx < 0});
  h.pw = null;
  h.burst = Array.from({length: 34}, (_, i) => ({x: e.x + vrnd(-14, 14), y: e.y - 30 + vrnd(-24, 24), a: -Math.PI / 2 + vrnd(-1.3, 1.3), v: vrnd(40, 130), q: i & 1}));
  particle(e.x, e.y - 24, '#a8d8cc', 36, 70, 1.2);
}
/* ── 그림 ── */
const SHA = (() => {
  const L = '#0c0810',
    art = (w, h, k, f, o = L) => {
      const c = new P2X(w, h, k, 6);
      f(c);
      return c.c.spr(o);
    };
  /* 선장: 챙 넓은 모자와 젖은 깃털, 레이스 깃, 긴 외투(17세기 네덜란드 배의 차림). 따개비가 붙고 자락은 물안개로 흩어진다. 손에는 부치지 못한 편지 묶음 */
  const man = (j, act) =>
    art(96, 116, 0.7, c => {
      const N1 = '#122026',
        N2 = '#1f363c',
        N3 = '#33565a',
        N4 = '#4f8280',
        M = '#6fb8aa',
        W1 = '#8fa89c',
        W2 = '#c6d8c8',
        W3 = '#eef8ea',
        F1 = '#7d9f94',
        F2 = '#b4d0c0',
        G1 = '#b89a4a',
        G2 = '#f0d888',
        V1 = '#5a2430',
        V2 = '#8c3c44';
      c.p([[34, 88], [44, 88], [43 - j, 108], [33 - j, 108]], '#161418').p([[50, 88], [60, 88], [63 + j, 108], [53 + j, 108]], '#1c1a1e').p([[31, 86], [46, 86], [45, 94], [32, 94]], '#2e2826').p([[49, 86], [63, 86], [62, 94], [50, 94]], '#383230').r(31 - j, 107, 15, 4, '#0e0c10').r(52 + j, 107, 15, 4, '#0e0c10'); // 장화
      c.p([[30, 42], [62, 42], [67, 62], [70, 90], [63, 98], [56, 90], [50, 100], [42, 92], [35, 102], [27, 94], [18, 104], [10, 98], [2, 106], [8, 90], [20, 76], [26, 58]], N2).p([[30, 42], [40, 42], [36, 66], [36, 96], [27, 94], [18, 104], [10, 98], [2, 106], [8, 90], [20, 76], [26, 58]], N1).p([[56, 42], [62, 42], [67, 62], [70, 90], [64, 95], [61, 66]], N3); // 바람에 날리는 외투
      c.p([[42, 46], [54, 46], [57, 88], [50, 96], [44, 90]], V1).p([[45, 46], [51, 46], [53, 84], [47, 84]], V2);
      for (let y = 52; y < 84; y += 7) c.r(47, y, 2.6, 2.6, G2).r(58, y - 1, 2.4, 2.4, G1).r(38.6, y - 1, 2.4, 2.4, G1);
      c.r(36, 70, 26, 4.4, '#2a1c14').r(45, 69, 7, 6.4, G1).r(47, 71, 3, 2.4, '#2a1c14');
      for (const [x, y, w] of [[7, 99, 5], [1, 104, 3], [19, 103, 4], [27, 94, 3.4], [35, 101, 3.4], [12, 95, 3]]) c.e(x - w, y - w * 0.7, x + w, y + w * 0.7, '#2f5a5a').e(x - w * 0.7, y - w * 0.6, x + w * 0.4, y + w * 0.2, N4); // 물안개로 흩어지는 끝
      for (const [x, y] of [[4, 109], [14, 110], [22, 109], [30, 105]]) c.r(x, y, 2, 1.4, M);
      for (const [x, y, r] of [[29, 50, 2.4], [33, 47, 1.8], [27, 60, 2.2], [64, 74, 2.2], [66, 82, 1.8], [23, 78, 2]]) c.e(x - r, y - r, x + r, y + r, W1).r(x - 0.6, y - 0.6, 1.2, 1.2, '#26343a'); // 따개비
      c.p([[29, 40], [38, 36], [47, 42], [57, 36], [65, 40], [66, 48], [58, 47], [52, 53], [47, 47], [41, 53], [36, 47], [28, 48]], W1).p([[31, 40], [38, 37.6], [47, 43.6], [57, 37.6], [63, 40], [64, 45], [57, 44], [52, 49], [47, 45], [41, 49], [36, 44], [30, 45]], W3); // 레이스 깃
      if (act) {
        c.l(31, 46, 17, 38, N2, 9).l(17, 38, 9, 24, N3, 8).p([[4, 22], [14, 18], [18, 27], [8, 31]], V2).e(4, 11, 13, 20, F2);
        c.l(61, 46, 76, 38, N3, 9).l(76, 38, 87, 26, N4, 7.6).p([[80, 22], [90, 28], [85, 36], [76, 30]], V2).e(84, 13, 93, 22, F2).l(89, 15, 95, 7, F2, 2.6);
      } else {
        c.l(31, 46, 21, 60 + j, N2, 9).l(21, 60 + j, 32, 68 + j, N3, 8).p([[27, 61 + j], [35, 65 + j], [32, 74 + j], [24, 70 + j]], V2).e(33, 64 + j, 41, 72 + j, F2);
        c.p([[35, 56 + j], [50, 60 + j], [47, 72 + j], [32, 68 + j]], '#e8dcb8').l(36, 58 + j, 48, 61.4 + j, '#b8a878', 1).l(35, 62 + j, 47, 65.4 + j, '#b8a878', 1).l(41, 57 + j, 38.6, 69.6 + j, '#a83a44', 1.8).r(38.6, 62 + j, 4, 4, '#c8505a');
        c.l(61, 46, 70, 60 - j, N3, 9).l(70, 60 - j, 73, 75 - j, N4, 7.6).p([[67, 70 - j], [79, 68 - j], [80, 77 - j], [69, 79 - j]], V2).e(70, 77 - j, 79, 86 - j, F2);
      }
      // 핏기 없는 얼굴과 바람에 날리는 수염
      c.e(36, 14, 58, 40, F1).p([[42, 16], [57, 16], [58, 28], [54, 38], [44, 38]], F2).p([[36, 26], [40, 30], [41, 38], [37, 34]], '#5e7f76');
      c.p([[38, 31], [46, 33], [55, 31], [57, 36], [52, 44], [44, 50], [32, 54], [18, 52], [27, 46], [33, 40]], W1).p([[42, 33], [54, 32], [55, 36], [50, 42], [42, 47], [30, 51], [36, 44], [41, 38]], W2).l(44, 40, 30, 49, W3, 1.2).l(49, 38, 38, 46.6, W3, 1.2).l(44, 34.4, 53, 34, '#4c6a62', 1.6);
      c.r(43, 22.6, 5.4, 4.6, '#16262a').r(51, 22.6, 5, 4.6, '#16262a').r(44.6, 23.6, 3, 2.8, '#d8fff0').r(52.2, 23.6, 3, 2.8, '#d8fff0').l(42, 21, 48.6, 22.4, '#5e7f76', 1.6).l(50.6, 22.4, 56.6, 21, '#5e7f76', 1.6).p([[49, 25], [51.6, 25], [52.6, 30.4], [48.6, 30.4]], '#98b8aa');
      c.p([[24, 18], [35, 12], [60, 11], [72, 14], [66, 19], [48, 19.6], [32, 21]], '#0f191e').p([[27, 17], [36, 13], [59, 12], [68, 14], [58, 16], [36, 17]], '#26414a').p([[36, 14], [38, -1], [46, -5], [55, -3], [58, 13]], '#16262c').p([[38, 12], [40, 0], [46, -3], [48, 12]], '#26414a').r(36.4, 9, 21.8, 3.4, V2).r(49, 8, 4.6, 5, G1).r(50.2, 9.6, 2, 2, '#2a1c14').l(25, 17.6, 36, 13, M, 1);
      c.p([[40, 8], [30, 0], [18, -2], [8, 4], [18, 4], [26, 7], [36, 12]], W1).p([[38, 8], [29, 2], [18, 0], [24, 4], [34, 10]], W3);
    });
  /* 옆으로 누워 구르는 통: 널의 줄이 옆으로 흘러가고 앞마구리가 돈다 */
  const barrel = [0, 1, 2, 3].map(q =>
    art(26, 34, 0.86, c => {
      c.p([[4, 4], [22, 4], [25, 14], [23, 26], [3, 26], [1, 14]], '#4a2f1e').p([[5, 4], [21, 4], [23.4, 14], [21.6, 25], [4.4, 25], [2.6, 14]], '#7a5232').p([[5, 4], [10, 4], [8.6, 25], [4.4, 25], [2.6, 14]], '#9a6c42');
      for (let i = 0; i < 5; i++) {
        const x = 4 + ((i * 4.6 + q * 1.15) % 19);
        c.l(x, 5, x + (x - 13) * 0.08, 14, '#4a2f1e', 1).l(x + (x - 13) * 0.08, 14, x, 25, '#4a2f1e', 1);
      }
      c.r(2.4, 7.6, 21.4, 2.8, '#6a7482').r(2.4, 18.6, 21.4, 2.8, '#6a7482').r(3.4, 7.6, 6, 2.8, '#a4b0be').r(3.4, 18.6, 6, 2.8, '#a4b0be').r(5 + ((q * 5) % 17), 13, 2.6, 2.6, '#20140c');
      c.e(3, 21, 23, 33, '#4a2f1e').e(4.4, 22.2, 21.6, 31.8, '#8a6040');
      const a = q * 0.62 + 0.2,
        C = Math.cos(a),
        S = Math.sin(a);
      for (const k of [-0.5, 0, 0.5]) c.l(13 + C * 8 - S * 7 * k, 27 + S * 4.4 + C * 4 * k, 13 - C * 8 - S * 7 * k, 27 - S * 4.4 + C * 4 * k, '#5a3a24', 1);
    })
  );
  const stave = art(18, 8, 0.86, c => c.p([[1, 3], [9, 1], [17, 3], [17, 6], [9, 4.4], [1, 6]], '#7a5232').l(2, 3.6, 16, 3.6, '#a67848', 1));
  /* 키: 바퀴살 여덟. 여섯 장면이면 한 칸(45도)을 돈다 */
  const wheel = [0, 1, 2, 3, 4, 5].map(q =>
    art(64, 64, 0.8, c => {
      const a0 = (q / 6) * (TAU / 8) + 0.2,
        ring = (r, w, f) => {
          for (let i = 0; i < 40; i++) {
            const a = (i / 40) * TAU,
              b2 = ((i + 1.2) / 40) * TAU;
            c.l(32 + Math.cos(a) * r, 32 + Math.sin(a) * r, 32 + Math.cos(b2) * r, 32 + Math.sin(b2) * r, f(Math.sin(a) < 0), w);
          }
        };
      for (let i = 0; i < 8; i++) {
        const a = a0 + (i / 8) * TAU,
          C = Math.cos(a),
          S = Math.sin(a);
        c.l(32, 32, 32 + C * 24, 32 + S * 24, '#6a4428', 4).l(32 + C * 22, 32 + S * 22, 32 + C * 31, 32 + S * 31, '#4a2c1a', 4.6).l(32, 32, 32 + C * 22, 32 + S * 22, '#a87448', 1.4);
      }
      ring(20, 5.4, u => (u ? '#9a6a40' : '#6a4428'));
      ring(20.4, 1.6, u => (u ? '#c89058' : '#8a5a34'));
      c.e(25, 25, 39, 39, '#8a5a34').e(27, 27, 37, 37, '#c8a050').e(29.6, 29.6, 34.4, 34.4, '#5a3a20');
    })
  );
  const letter = [0, 1].map(q =>
    art(16, 14, 0.9, c => {
      if (q) c.p([[1, 6], [8, 1], [15, 5], [8, 12]], '#f0e6c8').l(4, 6, 11, 5.6, '#a89868', 1).l(5, 8, 10, 7.8, '#a89868', 1).r(8, 8.6, 2.6, 2.6, '#b8404a');
      else c.r(1, 2, 14, 9, '#f0e6c8').l(1, 2, 8, 7.4, '#c0b080', 1.1).l(15, 2, 8, 7.4, '#c0b080', 1.1).r(6.6, 5.6, 3, 3, '#b8404a');
    }, '#3a2a1c')
  );
  letter.forEach((s, i) => (ESPR['sd_letter' + i] = s));
  const hook = art(18, 20, 0.9, c => c.l(9, 0, 9, 12, '#8a7466', 2.6).l(9, 12, 3, 15, '#8a7466', 2.4).l(3, 15, 2, 9, '#8a7466', 2.2).l(9, 12, 15, 15, '#8a7466', 2.4).l(15, 15, 16, 9, '#8a7466', 2.2).l(8, 1, 8, 11, '#c8b4a0', 1).e(6, -4, 12, 2, '#8a7466'));
  return {man: [man(0), man(2), man(0, 1)], barrel, stave, wheel, letter, hook};
})();
sideDef(
  'captain',
  {
    n: '항구에 닿지 못하는 선장',
    st: 4,
    A: '#33565a',
    B: '#8c3c44',
    spd: 38,
    r: 10,
    d: '세상 끝 날까지 항구에 들지 않겠다고 맹세한 뒤로 뭍에 닿지 못한다. 편지의 받을 사람은 모두 죽었다.',
    src: '네덜란드인 유령선 전설(『블랙우드 매거진』, 1821)',
    sk: [
      {n: '녹슨 갈고리', d: '던질 줄을 벗어난다'},
      {n: '받을 이 없는 편지', d: '기운 쪽으로 흩날린다. 사이로 빠진다'},
      {n: '돛대의 푸른 불', d: '떨어진 자리가 탄다. 물러난다'}
    ]
  },
  SHA.man
);
/* 바다와 갑판 */
function shipGround(h, cx, cy, t) {
  const {hw, hh} = HID.ship,
    top = -hh - 62,
    m = (v, n) => ((v % n) + n) % n;
  hidF('#0a1a20', 0, 0, W, H);
  for (let j = -1; j < H / 16 + 2; j++)
    for (let i = -1; i < W / 40 + 2; i++) {
      const q = hash(i, j),
        x = i * 40 + (j % 2) * 20 - m(cx, 40),
        y = m(j * 16 + t * 46 - cy, H + 40) - 20;
      hidF(q > 0.6 ? '#143238' : '#10282e', x, y, 22 + q * 14, 3);
      if (q > 0.74) {
        hidF('#2f6468', x + 4, y - 1, 14, 1);
        hidF('#7fb8b4', x + 7, y - 2, 6, 1);
      }
    }
  // 뱃전의 거품. 기운 쪽은 물이 높이 오른다
  const lean = shipLean(h);
  for (const s of [-1, 1])
    for (let y = -12; y < H + 12; y += 3) {
      const k = Math.floor((y + cy - t * 60) / 3),
        Y = R(k * 3 + t * 60 - cy),
        q = 0.5 + 0.5 * Math.sin(k * 0.31 + s) * Math.sin(k * 0.113),
        w = 4 + q * 9 + hash(k, s) * 3 + Math.max(0, lean * s) * 9,
        X = s > 0 ? hw + 11 - cx : -hw - 11 - cx - w;
      hidF('#1d4a50', X, Y, w, 3);
      hidF('#4f8f8e', s > 0 ? X : X + w * 0.45, Y, w * 0.55, 2);
      if (hash(k, 9) > 0.55 - Math.max(0, lean * s) * 0.3) hidF('#cfe9e2', s > 0 ? X + w * 0.3 : X + w * 0.5, Y, 2 + q * 3, 1);
    }
  sideBg('ship', -hw - 16, top - 6, hw * 2 + 32, hh * 2 + 96, cx, cy, (F, x) => {
    F('#161c1c', -hw - 10, top + 10, hw * 2 + 20, hh * 2 + 74);
    // 갑판: 배의 길이를 따라 깐 널. 물에 젖어 검푸르다
    for (let i = 0, X = -hw - 4; X < hw + 4; i++, X += 12) {
      const w = Math.min(11, hw + 4 - X);
      F(['#3d5350', '#364a48', '#435b57'][(i * 7) % 3], X, -hh, w, hh * 2 + 10);
      F('#1f2b2b', X + 11, -hh, 1, hh * 2 + 10);
      F('#506a65', X, -hh, 1, hh * 2 + 10);
      for (let q = 0; q < 5; q++) {
        const y = -hh + ((hash(i, q + 3) * 80 + q * 84) | 0);
        if (y > hh) continue;
        F('#1f2b2b', X, y, w, 1);
        F('#6f8a84', X + 2, y + 2, 1, 1);
        F('#6f8a84', X + 8, y + 2, 1, 1);
      }
    }
    // 고인 물
    x.globalAlpha = 0.2;
    x.fillStyle = '#9fd8d0';
    for (const [X, Y, r] of [[-56, -86, 30], [50, 0, 34], [-34, 84, 28], [66, -106, 22], [30, 154, 26]]) {
      x.beginPath();
      x.ellipse(X, Y, r, r * 0.34, 0.2, 0, TAU);
      x.fill();
    }
    x.globalAlpha = 1;
    // 통이 오래 굴러 닳은 줄: 밝은 자국이 갑판을 가로지른다(어디로 구르는지 바닥이 일러 준다)
    x.globalAlpha = 0.2;
    for (const r of SH.rows)
      for (let X = -hw; X < hw; X += 7) {
        const q = hash(X, r);
        F('#8fb0a6', X, r - 6 + q * 3, 6, 1);
        F('#8fb0a6', X, r + 4 - q * 3, 6, 1);
        if (q > 0.6) F('#1f2b2b', X, r - 1 + q * 2, 5, 1);
      }
    x.globalAlpha = 1;
    // 짐칸의 창살
    F('#1a2222', -24, -24, 48, 44);
    F('#4c4030', -22, -22, 44, 40);
    F('#0c1012', -19, -19, 38, 34);
    for (let X = -19; X < 19; X += 8) F('#5e5040', X + 5, -19, 2, 34);
    for (const Y of [-11, -3, 5]) F('#4c4030', -19, Y, 38, 2);
    // 뒷갑판의 벽: 붉은 불이 켜진 창, 난간
    F('#241c1a', -hw - 6, top + 14, hw * 2 + 12, 48);
    for (let X = -hw - 6; X < hw + 6; X += 11) {
      F('#33272a', X, top + 14, 10, 48);
      F('#3e3033', X, top + 14, 1, 48);
    }
    for (const Y of [top + 12, -hh - 5]) {
      F('#5a4632', -hw - 6, Y, hw * 2 + 12, 5);
      F('#7e6444', -hw - 6, Y, hw * 2 + 12, 1);
    }
    for (const X of [-84, 84, -46, 46]) {
      F('#17100f', X - 11, top + 23, 22, 24);
      F('#7a1c18', X - 9, top + 25, 18, 20);
      F('#c8402a', X - 7, top + 28, 14, 16);
      F('#ff9a54', X - 4, top + 33, 8, 10);
      F('#17100f', X - 1, top + 25, 2, 20);
      F('#c8a050', X - 12, top + 47, 24, 2);
    }
    // 찢어진 돛 자락
    for (const [X, w, d] of [[-hw + 4, 60, 34], [-34, 68, 24], [54, 64, 38]]) {
      const P2 = [[X, top - 6], [X + w, top - 6]],
        poly = (a, c) => {
          x.fillStyle = c;
          x.beginPath();
          a.forEach(([p, q], i) => (i ? x.lineTo(p, q) : x.moveTo(p, q)));
          x.fill();
        };
      for (let k = 6; k >= 0; k--) P2.push([X + (w * k) / 6, top + 6 + d * (0.35 + 0.65 * hash(X, k)) * (k % 2 ? 1 : 0.62)]);
      poly(P2, '#5f7470');
      poly(P2.map(([a, q]) => [a * 0.98 + X * 0.02 + 1, q - 4]), '#8ba29a');
      for (let k = 1; k < 6; k++) F('#6f8680', X + (w * k) / 6, top - 6, 1, 14 + d * 0.3);
      F('#1e2a2a', X + w * 0.4, top + 1, 5, 7);
    }
    // 뱃전의 난간. 부서진 곳은 비어 있고 부러진 끝이 남는다
    for (const s of [-1, 1]) {
      const X = s < 0 ? -hw - 10 : hw + 2,
        gs = SH.gap.filter(g => g[0] === s);
      for (let y = -hh - 2; y < hh + 10; y++) {
        const g = gs.find(q => y > q[1] && y < q[2]);
        if (g) {
          const e = Math.min(y - g[1], g[2] - y);
          if (e < 7 && hash(y, s) > e / 7) F('#7e6444', X + 1 + hash(y, 4) * 4, y, 3, 1);
          else F('#0c1416', X, y, 8, 1);
          continue;
        }
        const q = m(y, 22);
        F('#4a3828', X, y, 8, 1);
        F('#8a6c48', s < 0 ? X + 6 : X, y, 2, 1);
        F('#6a5238', s < 0 ? X + 2 : X + 3, y, 3, 1);
        if (q < 5) F('#a88458', X - 1, y, 10, 1);
        if (q === 5) F('#2a1e16', X - 1, y, 10, 1);
      }
      x.globalAlpha = 0.6;
      for (const g of gs) for (let y = g[1] + 3, k = 0; y < g[2] - 2; y += 5, k++) F('#1f2b2b', s < 0 ? -hw - 2 : hw - 10 + hash(k, g[1]) * 6, y, 6 + hash(g[1], k) * 6, 1);
      x.globalAlpha = 1;
    }
  });
  for (const X of [-84, 84, -46, 46]) hidGlow(X - cx, top + 36 - cy, 34, '255,90,50', 0.42);
}
function shipDraw(h) {
  const z = h.tl,
    t = G.time,
    {hw, hh} = HID.ship,
    e = h.boss;
  // 기우는 쪽으로 흐르는 꺾쇠
  if (z.s && !h.done) {
    const a = z.s === 1 ? 0.35 + 0.35 * Math.sin(t * 16) : 0.55 * z.k,
      off = LOW ? 0 : (t * (z.s === 1 ? 24 : 70)) % 36;
    b.strokeStyle = '#c8f4ec';
    b.lineWidth = 2;
    for (const y of [-150, -86, -2, 82, 160])
      for (let i = 0; i < 7; i++) {
        const u = i * 36 + off - 122,
          x = u * z.d,
          s = clamp((hw - Math.abs(u)) / 26, 0, 1);
        if (s <= 0) continue;
        b.globalAlpha = a * s;
        b.beginPath();
        b.moveTo(R(x), y - 7);
        b.lineTo(R(x + 8 * z.d), y);
        b.lineTo(R(x), y + 7);
        b.stroke();
      }
    b.globalAlpha = 1;
  }
  // 틈: 기우는 쪽의 틈만 붉게 일러 준다
  if (z.s && !h.done)
    for (const g of SH.gap)
      if (g[0] === z.d) {
        b.globalAlpha = 0.34 + 0.2 * Math.sin(t * 12);
        hidF('#ff5a3a', z.d > 0 ? hw - 3 : -hw, g[1] + 1, 3, g[2] - g[1] - 2);
        b.globalAlpha = 1;
      }
  // 키
  const n = SHA.wheel.length,
    q = Math.floor((h.wh / (TAU / 8)) * n);
  shadow(0, -hh + 34, 22);
  drawSpr(SHA.wheel[((q % n) + n) % n], 0, -hh + 34, false, false, 1);
  // 통
  for (const o of [...h.B].sort((a, c) => a.y - c.y)) {
    const f = ((Math.floor(o.q) % 4) + 4) % 4,
      lift = o.down * o.down * 240,
      fast = Math.abs(o.v) > 50;
    shadow(o.x, o.y, 11);
    if (z.s === 1) {
      // 곧 구를 통: 가늘게 떨고, 구를 쪽에 밝은 줄이 선다
      const g = b.createLinearGradient(o.x, 0, o.x + z.d * 90, 0);
      g.addColorStop(0, 'rgba(255,200,120,.4)');
      g.addColorStop(1, 'rgba(255,200,120,0)');
      b.fillStyle = g;
      b.fillRect(R(Math.min(o.x, o.x + z.d * 90)), R(o.y - 9), 90, 14);
    }
    if (fast && !LOW) {
      b.globalAlpha = 0.7;
      for (let k = 1; k < 5; k++) hidF(k % 2 ? '#a9c8c0' : '#dfeee6', o.x - Math.sign(o.v) * (15 + k * 8) - 3, o.y - 3 - ((k * 5 + f) % 9), 7 - k, 2);
      b.globalAlpha = 1;
    }
    drawSpr(SHA.barrel[f], o.x + (z.s === 1 && !LOW ? Math.sin(t * 50) * 0.8 : 0), o.y + 3 - lift, false, false, 1);
  }
  // 부서지는 통 · 물보라
  h.X = h.X.filter(o => t - o.t0 < 0.7);
  for (const o of h.X) {
    const k = (t - o.t0) / 0.7;
    b.globalAlpha = 1 - k * k;
    if (o.k === 'bar')
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU + 0.4,
          s = SHA.stave;
        b.save();
        b.translate(R(o.x + Math.cos(a) * 40 * k), R(o.y - 8 + Math.sin(a) * 22 * k - Math.sin(k * Math.PI) * 16));
        b.rotate(a + k * 7);
        b.drawImage(s.n, -s.w / 2, -s.hgt / 2);
        b.restore();
      }
    else
      for (let i = 0; i < 12; i++) {
        const a = hash(i, 3) * TAU,
          d = 6 + hash(i, 5) * 20;
        hidF(i % 3 ? '#8fd0c8' : '#e6fbf4', o.x + Math.sign(o.x) * 12 + Math.cos(a) * d * k, o.y - Math.sin(k * Math.PI) * (10 + hash(i, 7) * 22) + Math.sin(a) * 6, 2, 3);
      }
    b.globalAlpha = 1;
  }
  // 던진 갈고리: 줄을 따라 뻗었다가 돌아온다
  h.L = h.L.filter(o => t - o.t0 < 0.3);
  for (const o of h.L) {
    const k = Math.sin(((t - o.t0) / 0.3) * Math.PI) * 200,
      s = SHA.hook;
    for (let i = 8; i < k; i += 6) hidF(i % 12 ? '#6a5a50' : '#a89080', o.x + Math.cos(o.a) * i - 1, o.y - 8 + Math.sin(o.a) * i, 3, 2);
    b.save();
    b.translate(R(o.x + Math.cos(o.a) * k), R(o.y - 8 + Math.sin(o.a) * k));
    b.rotate(o.a - Math.PI / 2);
    b.drawImage(s.n, -s.n.width / 2, -6);
    b.restore();
  }
  // 비틀거리는 선장의 머리 위
  if (e && !e.dead && e.stun > 0)
    for (let i = 0; i < 3; i++) {
      const a = t * 6 + (i * TAU) / 3;
      hidF('#ffe08a', e.x + Math.cos(a) * 13 - 1, e.y - 84 + Math.sin(a) * 4, 3, 3);
      hidF('#fff8e0', e.x + Math.cos(a) * 13, e.y - 83 + Math.sin(a) * 4, 1, 1);
    }
  // 쓰러진 선장은 물안개로 흩어진다
  for (const o of h.D) {
    const k = clamp((t - o.t0) / 1.4, 0, 1);
    for (let i = 0; i < 9; i++) hidGlow(o.x + Math.cos(i * 1.7) * (10 + k * 34), o.y - 26 + Math.sin(i * 2.3) * 26 - k * 18, 16 + k * 14, '150,220,206', 0.3 * (1 - k));
    drawSpr(SHA.man[2], o.x, o.y + 4 - k * 10, o.f, false, 1, 1 - k);
  }
  const f = LOW ? 0 : Math.floor(t * 7) & 1;
  for (const o of G.ebul) if (o.lt) o.spr = 'sd_letter' + f;
  if (h.t < 3.2 && e && !e.dead && !h.done) BUBQ.push({x: e.x - RCX, y: e.y - 86 - RCY, txt: _t('이 편지를 부쳐 주시오. 나는 내릴 수 없소.'), col: '#6fb8aa', shy: 1, a: clamp((3.2 - h.t) * 3, 0, 1) * clamp(h.t * 4 - 1, 0, 1)});
}
function shipLight(h, cx, cy) {
  const {hw} = HID.ship,
    k = shipLean(h),
    t = LOW ? 0 : G.time;
  // 기운 쪽 뱃전으로 넘어오는 물보라
  if (k) {
    const s = Math.sign(k);
    b.globalAlpha = 0.8 * Math.abs(k);
    for (let i = 0; i < 40; i++) {
      const u = (t * 1.7 + hash(i, 1)) % 1,
        x = s * (hw + 8 - u * (14 + hash(i, 2) * 22)),
        y = (hash(i, 3 + Math.floor(t * 1.7 + hash(i, 1))) - 0.5) * (H + 60) + G.P.y;
      hidF(i % 3 ? '#8fcac2' : '#e4faf4', x - cx, y - Math.sin(u * Math.PI) * 12 - cy, 2 + (i & 1), 2);
    }
    b.globalAlpha = 1;
  }
  if (h.burst && h.D[0]) {
    const u = G.time - h.D[0].t0;
    for (const o of h.burst) {
      const s = SHA.letter[(Math.floor(u * 8) + o.q) & 1];
      b.globalAlpha = clamp(1.8 - u, 0, 1);
      b.drawImage(s.n, R(o.x + Math.cos(o.a) * o.v * u + Math.sin(u * 4 + o.v) * 5 - cx - s.w / 2), R(o.y + Math.sin(o.a) * o.v * u - cy - s.hgt / 2));
    }
    b.globalAlpha = 1;
  }
  sideDim(104, 300, '4,14,18', 0.55);
  // 이기면 배가 안개로 풀린다
  if (h.done === 'win' && h.D[0]) {
    const u = clamp((G.time - h.D[0].t0 - 0.25) / 1.3, 0, 1);
    b.fillStyle = `rgba(92,122,126,${0.62 * u})`;
    b.fillRect(0, 0, W, H);
    if (!LOW) for (let i = 0; i < 12; i++) hidGlow(((hash(i, 5) * (W + 160) + t * (9 + i * 2)) % (W + 160)) - 80, hash(i, 6) * H, 60 + hash(i, 7) * 50, '176,206,204', 0.2 * u);
  }
}
HID.ship = {
  n: '방황하는 배',
  g: '⚓\uFE0E',
  at: 3,
  boss: 'captain',
  bgm: 'h07',
  hw: 118,
  hh: 176,
  d: '갑판이 번갈아 기울어 모두 미끄러진다. 난간 틈으로 떨어지면 크게 다친다. 구르는 통과 나 사이에 선장을 세우면 통이 들이받는다.',
  lede: '안개 낀 부두에 돛이 찢긴 배 한 척이 대어 있습니다. 갑판의 사내가 편지 묶음을 내밉니다. 「뭍에 닿거든 부쳐 주시오.」',
  win: '배가 항구에 닿았다',
  end: 'lose',
  start: shipStart,
  step: shipStep,
  after: shipAfter,
  foe: shipFoe,
  fell: shipFell,
  ground: shipGround,
  draw: shipDraw,
  light: shipLight,
  roll: h => (meta.set.shake ? shipLean(h) * SH.view : 0),
  hud: h => (h.tl.s ? _t('갑판이 기운다 · 거슬러 걸어라') : _t('선장을 통이 구를 줄로 꾀어라'))
};
