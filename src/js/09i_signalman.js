/* ======================= v0.78 유령 열차의 보스: 터널의 신호수 =======================
   설계: docs/superpowers/specs/2026-12-28-side-acts-design.md · 출처: 찰스 디킨스 「신호수」(1866)
   15초가 지나면 지붕에 내려선다. 그때부터 굴다리에는 굴이 둘이고 하나는 벽돌로 막혀 있다. 두 굴에 등이 걸리는데 막힌 쪽의 등만 흔들린다.
   신호수는 나를 따라온다 → 막힌 굴 앞에 서 있다가 뚫린 굴로 비키면 신호수가 벽에 부딪힌다. 굴다리의 규칙은 09e의 hidTrain. */
const HB2 = {
  from: 15, // 이 초부터 굴이 둘
  x: 46, // 두 굴의 가운데(± 칸). 가운데에 서면 휴대폰 화면(201칸)에 함께 보인다
  gap: 26, // 굴의 반폭
  see: 1.2, // 굴다리가 오기 몇 초 전부터 등이 보이는가
  hit: 0.12, // 신호수가 벽에 부딪히면
  stun: 1.2,
  mobs: 1.5, // 신호수가 있는 동안 졸개가 나오는 틈
  sec: 20,
  cap: 0.03,
  cd: 2.1,
  cd2: 1.6,
  lamp: 0.42, // 이어 던지는 틈
  band: 1, // 급행의 띠를 예고하는 시간(적어도). bandTimes를 본다
  ring: 0.55
};
const hbGap = w => (w.two ? HB2.gap : HB.gap);
/* 등을 거는 높이(화면 칸): 할 일 글과 체력 막대의 바로 아래. 눕힌 휴대폰은 거기가 내가 선 높이라 할 일 글의 위에 건다 */
const hudLow = () => {
  const at = q => {
      const n = $(q),
        r = n && n.getBoundingClientRect && typeof innerHeight === 'number' ? n.getBoundingClientRect() : null;
      return r && r.bottom > 0 ? [(r.top / innerHeight) * H, (r.bottom / innerHeight) * H] : null;
    },
    bar = at('#bossbar'),
    task = at('#evbar');
  if (!bar) return 88;
  return bar[1] + 12 < H * 0.4 || !task ? bar[1] + 12 : Math.max(26, task[0] - 30);
};
/* 굴다리가 오기 전의 등 */
function signalCue(h) {
  h.sg = {open: rand() < 0.5 ? -1 : 1, t0: G.time, y: hudLow()};
  sfx('x_lamp');
}
/* 지금 보이는 등: 막힌 쪽만 흔들린다(sw) */
function trainLamps(h) {
  const w = h.sg || h.bridges.find(q => q.two && !q.past);
  return w ? [-1, 1].map(s => ({x: s * HB2.x, sw: s !== w.open})) : [];
}
/* 지붕에 내려선다: 내 코앞은 비킨다 */
function signalLand(h) {
  const P = G.P,
    y = P.y > -40 ? P.y - 88 : P.y + 88;
  h.D = [];
  h.L = [];
  h.boss = sideSpawn('signal', 0, clamp(y, -HID.train.hh + 12, HID.train.hh - 12), HB2.sec, {cap: HB2.cap, cd: 1.5, next: 0, turn: 0, at: 0, pose: 0, stun: 0});
  particle(h.boss.x, h.boss.y - 20, '#c8d0dc', 26, 70, 0.8);
  toastBig(EN.signal.n, _t('흔들리는 등은 거짓이다'), 2.2);
}
/* 굴다리가 e를 지났다 */
function signalWall(h, e) {
  sideCut(e);
  e.stun = HB2.stun;
  particle(e.x, e.y - 20, '#8a5a50', 18, 90, 0.6);
  if (meta.set.shake) G.shake = 4;
  sfx('x_wall', e.x);
  toast(_t('신호수가 벽에 부딪혔다'), 'gold');
  sideLose(e, HB2.hit);
}
/* 다음 굴다리가 내게 닿기까지 몇 초인가 */
function trainNext(h) {
  const w = h.bridges.find(q => !q.past),
    P = G.P;
  if (w) return (P.y + 6 - w.y) / w.v;
  return h.t + h.bt < HID_T - 3 ? h.bt + (Math.max(H / 2, 250) + 46) / (135 + (h.t + h.bt) * 1.3) : 99;
}
/* 급행의 띠마다 예고할 시간. 첫 띠는 내가 띠 밖까지 뛰는 데 걸리는 만큼(가장자리에 선 느린 묘지기도 피할 수 있게), 가운데를 덮는 셋째는 조금 길게 */
function bandTimes() {
  const P = G.P,
    v = 62 * P.spd * (P.slowT > 0 ? 0.6 : 1);
  return [clamp(0.45 + Math.max(0, Math.abs(P.x) - 32) / v, HB2.band, 2.4), HB2.band, HB2.band + 0.25].slice(0, sideN() + 1);
}
const SG_ACT = [
  // 던진 등불: 내 발밑에 떨어져 타오른다. 이어 던지는 것은 조금 빗나간다
  (h, e) => {
    const L = [];
    for (let k = 0; k <= sideN(); k++)
      L.push([k * HB2.lamp, () => {
        const P = G.P,
          q = rand() * TAU,
          x = clamp(P.x + (k ? Math.cos(q) * 24 : 0), -HID.train.hw, HID.train.hw),
          y = clamp(P.y + (k ? Math.sin(q) * 24 : 0), -HID.train.hh, HID.train.hh);
        h.L.push({x0: e.x + (P.x < e.x ? -22 : 22), y0: e.y - 46, x, y, t0: G.time, t: 0.9});
        warn({x, y, r: 22, t: 0.9, dmg: bdmg(), col: '#ff7a3a', sb: e, nm: k ? 1 : 0, on2: w => G.ezones.push({x: w.x, y: w.y, r: 20, life: 2.4, max: 2.4, dmg: bkZoneDmg(), col: '#ff8a3a'})});
      }]);
    sideAct(e, sideN() * HB2.lamp + 0.5, L);
  },
  // 지나가는 급행: 옆 철길의 급행이 지붕의 셋째 몫을 훑는다. 내가 선 쪽 → 건너편 → 가운데
  (h, e) => {
    const s0 = G.P.x < 0 ? -1 : 1,
      T = bandTimes(),
      L = [];
    let at = 0;
    for (let k = 0; k <= sideN(); k++) {
      const s = [s0, -s0, 0][k];
      L.push([at, () =>
        warn({kind: 'line', x: s * 78, y: -HID.train.hh - 40, a: Math.PI / 2, len: HID.train.hh * 2 + 80, w: 76, t: T[k], dmg: bdmg(), col: '#d8b890', flat: 1, sb: e, nm: k ? 1 : 0, on2: () => ((h.X = {s, t0: G.time}), sfx('x_express', s * 78))})]);
      at += T[k];
    }
    sideAct(e, at, L);
  },
  // 종소리: 둥글게 퍼진다. 이어지는 것은 앞의 것 사이로
  (h, e) => {
    const n = [8, 10, 12][sideN()],
      L = [[0, () => warn({x: e.x, y: e.y - 22, r: 20, t: 0.8, dmg: 0, col: '#ffd070', sb: e})]],
      a0 = rand() * TAU;
    for (let k = 0; k <= sideN(); k++)
      L.push([0.8 + k * HB2.ring, () => {
        sfx('x_bell', e.x);
        for (let i = 0; i < n; i++) ebul(e.x, e.y - 20, a0 + ((i + k / 2) / n) * TAU, 62);
      }]);
    sideAct(e, 0.85 + sideN() * HB2.ring, L);
  }
];
function signalFoe(h, e, dt) {
  const P = G.P;
  if (e.stun > 0) {
    e.stun -= dt;
    return [0, 0];
  }
  if (sideActing(e, dt)) return [0, 0];
  e.cd -= dt;
  if (e.cd <= 0) {
    e.cd = (e.hp < e.maxHp / 2 ? HB2.cd2 : HB2.cd) * G.mods.bossCd;
    e.turn = e.next;
    // 굴다리가 닿을 때 띠가 뚫린 굴을 덮고 있으면 피할 곳이 없다 → 그때는 다른 것을 하고 급행은 다음으로 미룬다
    if (e.turn === 1 && trainNext(h) < bandTimes().reduce((a, t) => a + t, 0) + 0.6) e.turn = e.alt = e.alt === 2 ? 0 : 2;
    else e.next = (e.next + 1) % 3;
    SG_ACT[e.turn](h, e);
    sfxBoss(e, 'act');
    return [0, 0];
  }
  const a = angTo(e, P);
  return Math.hypot(P.x - e.x, P.y - e.y) > 20 ? [Math.cos(a) * e.spd, Math.sin(a) * e.spd] : [0, 0];
}
/* 쓰러지면 연기로 흩어지고 등만 지붕에 남아 꺼진다 */
function signalFell(h, e) {
  h.D.push({x: e.x, y: e.y, t0: G.time});
  h.bridges = []; // 멈춘 굴다리가 화면에 남지 않게
  h.sg = null;
  particle(e.x, e.y - 20, '#8a94a8', 30, 60, 1.1);
}
/* ── 그림 ── */
const SGA = (() => {
  const L = '#0c0810',
    art = (w, h, k, f) => {
      const c = new P2X(w, h, k, 6);
      f(c);
      return c.c.spr(L);
    },
    lamp = (c, x, y, s) => c.l(x, y - 3 * s, x, y, '#caa050', 1.4).r(x - 4 * s, y, 8 * s, 2.4 * s, '#d8a850').r(x - 3.6 * s, y + 2.4 * s, 7.2 * s, 9 * s, '#c02a1c').r(x - 2.2 * s, y + 3.4 * s, 4.4 * s, 7 * s, '#ff5a34').r(x - s, y + 5 * s, 2 * s, 4 * s, '#ffe0a8').r(x - 4.4 * s, y + 11 * s, 8.8 * s, 2.4 * s, '#b8862e');
  /* 긴 철도 외투와 납작한 모자. 왼팔로 눈을 가리고 오른팔의 붉은 등을 흔든다(소설의 그 몸짓). 자락은 터널의 연기로 흩어진다 */
  const man = (j, up) =>
    art(80, 102, 0.72, c => {
      c.p([[23, 78], [31, 78], [29 - j, 100], [19 - j, 100]], '#141824').p([[37, 78], [45, 78], [49 + j, 100], [39 + j, 100]], '#10131d');
      c.p([[20, 37], [48, 37], [53, 64], [56, 86], [49, 94], [44, 87], [38, 96], [31, 88], [25, 95], [20, 87], [12, 92], [14, 64]], '#2c3448').p([[20, 37], [28, 37], [24, 64], [25, 94], [20, 87], [12, 92], [14, 64]], '#1e2434').p([[44, 38], [48, 37], [53, 64], [56, 86], [50, 90], [47, 64]], '#3c4660');
      c.p([[13, 88], [20, 82], [25, 94], [19, 99]], '#54627e').p([[31, 86], [38, 82], [44, 88], [38, 98]], '#4a5874').p([[49, 84], [56, 84], [58, 94], [50, 96]], '#54627e');
      c.l(34, 41, 35, 84, '#161a28', 1.6);
      for (let y = 44; y < 76; y += 8) c.r(27.4, y, 3, 3, '#e0b048').r(38, y, 3, 3, '#e0b048');
      c.e(24, 10, 44, 38, '#93a0b8').p([[24, 24], [44, 24], [42, 34], [35, 38], [27, 34]], '#74829c').p([[30, 28], [39, 28], [38, 34], [31, 34]], '#12141e').r(31, 28, 7, 1.4, '#c8d2e0'); // 핏기 없는 얼굴, 외치는 입
      c.p([[21, 35], [29, 38], [34, 42], [40, 38], [48, 35], [50, 41], [34, 47], [18, 41]], '#465272').p([[21, 35], [29, 38], [34, 42], [34, 47], [18, 41]], '#39435e'); // 세운 깃
      c.p([[21, 12], [23, 1], [45, 1], [48, 12]], '#232a3c').p([[23, 1], [30, 1], [28, 12], [21, 12]], '#1a2030').r(21, 8, 27, 4, '#8c2430').p([[23, 12], [49, 12], [54, 16.5], [27, 15]], '#0c0e16').r(32, 3, 5, 5, '#e0b048').r(33, 4, 2, 2, '#fff0b0'); // 모자
      c.l(19, 42, 9, 31, '#39435e', 8).l(9, 31, 32, 21, '#56648a', 7.4).l(10, 28.6, 31, 18.6, '#6e7ea6', 1.4).r(29, 17, 3, 8, '#caa050').e(31, 15.4, 45, 24.6, '#c4d0e0').l(34, 17.6, 45, 18.6, '#e6eef8', 1.6).l(35, 21, 45, 21.6, '#8d9bb4', 1); // 왼팔이 눈을 가린다
      if (up) {
        c.l(47, 41, 60, 34, '#343e56', 8).l(60, 34, 65, 19, '#465272', 7).e(61, 10, 69, 19, '#c4d0e0');
        lamp(c, 71, 17, 1.2);
      } else {
        c.l(47, 41, 58, 51 + j, '#343e56', 8).l(58, 51 + j, 61, 61 + j, '#465272', 7).e(57, 60 + j, 65, 67 + j, '#c4d0e0');
        lamp(c, 62, 69 + j, 1.2);
      }
    });
  const lantern = art(20, 26, 1, c => {
    c.l(10, -6, 10, 3, '#5a6070', 1.6);
    lamp(c, 10, 4, 1.4);
  });
  return {man: [man(0, false), man(2, false), man(0, true)], lantern};
})();
sideDef(
  'signal',
  {
    n: '터널의 신호수',
    st: 3,
    A: '#56648a',
    B: '#c02a1c',
    spd: 34,
    r: 10,
    d: '한 팔로 눈을 가리고 다른 팔을 흔든다. 그 등이 비친 터널에서는 곧 사고가 난다.',
    src: '찰스 디킨스 「신호수」(1866)',
    sk: [
      {n: '던진 등불', d: '발밑에서 비켜선다. 불이 남는다'},
      {n: '지나가는 급행', d: '띠가 덮지 않는 칸으로 간다'},
      {n: '터널의 종소리', d: '둥근 탄 사이로 빠진다'}
    ]
  },
  SGA.man
);
Object.assign(HID.train, {
  boss: 'signal',
  foe: signalFoe,
  fell: signalFell,
  draw: signalDraw,
  hud: h => (h.t >= HB2.from ? _t('흔들리는 등은 거짓이다') : _t(HID.train.tip))
});
/* 굴이 둘인 굴다리(화면 좌표). 뚫린 쪽을 빛으로 일러 주지 않는다: 등이 말해 준다 */
function signalBridge(w, cx, cy) {
  const y = R(w.y - cy),
    lo = R(-HID.train.hw - 8 - cx),
    hi = R(HID.train.hw + 8 - cx),
    C = [-1, 1].map(s => [R(s * HB2.x - HB2.gap - cx), R(s * HB2.x + HB2.gap - cx), s === w.open]);
  if (!w.past) {
    const n = Math.min(H, Math.max(90, P2H(y)));
    b.fillStyle = 'rgba(255,60,40,.22)';
    b.fillRect(lo, y, C[0][0] - lo, 84);
    b.fillRect(C[0][1], y, C[1][0] - C[0][1], 84);
    b.fillRect(C[1][1], y, hi - C[1][1], 84);
    b.fillStyle = 'rgba(255,220,120,.15)';
    for (const [l, r] of C) b.fillRect(l, y, r - l, n);
  }
  if (y < -10) return;
  const brick = (a, z, dark) => {
    hidF(dark ? '#140c10' : '#1a1822', a, y - HB.up, z - a, HB.up + HB.down);
    for (let k = 0; k < 4; k++)
      for (let x = -((cx + 9000) % 18) - (k % 2) * 9; x < W; x += 18) {
        const p = Math.max(a, x + 1),
          q = Math.min(z, x + 17);
        if (q > p) hidF(dark ? (k % 2 ? '#5a3a34' : '#6a463c') : k % 2 ? '#4a4658' : '#565066', p, y - HB.up + 1 + k * 10, q - p, 8);
      }
  };
  brick(0, C[0][0]);
  brick(C[0][1], C[1][0]);
  brick(C[1][1], W);
  for (const [l, r, ok] of C) {
    if (!ok) brick(l, r, 1);
    hidF('#1a1822', l - 1, y - 46, r - l + 2, 14);
    for (let i = 0; i < 7; i++) hidF(i % 2 ? '#7a7288' : '#8e86a0', l + (i * (r - l)) / 7, y - 45 + Math.abs(i - 3) * 1.6, (r - l) / 7 - 1, 11);
  }
}
/* 등 둘: 굴다리가 화면에 들어올 때까지는 체력 막대 아래에 매달려 있다가 굴의 이맛돌로 옮겨 간다 */
function signalLamps(h, cx, cy) {
  const w = h.bridges.find(q => q.two && !q.past);
  for (const q of trainLamps(h)) {
    const x = R(q.x - cx),
      top = h.sg ? h.sg.y : w.top,
      y = R(Math.max(top, w ? w.y - cy - HB.up : -99)),
      a = q.sw && !LOW ? Math.sin(G.time * 7) * 0.55 : q.sw ? 0.5 : 0,
      s = SGA.lantern.n;
    hidF('#5a6070', x - 1, y - 5, 2, 4);
    hidGlow(x - Math.sin(a) * 18, y + 16, q.sw ? 26 : 30, '255,80,50', 0.5);
    b.save();
    b.translate(x, y);
    b.rotate(a);
    b.drawImage(s, -s.width / 2, -6);
    b.restore();
    if (q.sw) {
      // 흔들린 자취: 멈춘 한 장면으로도 흔들리는 줄 알게
      b.strokeStyle = 'rgba(255,190,130,.75)';
      b.lineWidth = 1;
      for (const [r, k] of [[26, 0.62], [30, 0.5]]) {
        b.beginPath();
        b.arc(x, y, r, Math.PI / 2 - k, Math.PI / 2 + k);
        b.stroke();
      }
    }
  }
}
/* 지붕 위의 것(게임 좌표): 날아가는 등 · 지나가는 급행 · 남은 등 */
function signalDraw(h) {
  if (!h.boss) return;
  for (const q of h.L) {
    const k = (G.time - q.t0) / q.t;
    if (k >= 1) continue;
    const x = q.x0 + (q.x - q.x0) * k,
      y = q.y0 + (q.y - q.y0) * k - Math.sin(k * Math.PI) * 34;
    hidGlow(x, y - 8, 20, '255,100,60', 0.55);
    drawSpr(SGA.lantern, x, y + 6, Math.floor(k * 8) % 2 === 1, false, 0.7);
  }
  if (h.X && G.time - h.X.t0 < 0.5) {
    const k = (G.time - h.X.t0) / 0.5,
      x = h.X.s * 78,
      y0 = G.P.y - H / 2 - 20;
    b.globalAlpha = 1 - k;
    for (let i = 0; i < 9; i++) {
      const u = x - 34 + i * 8.5;
      b.fillStyle = i % 3 ? 'rgba(230,220,210,.5)' : 'rgba(255,190,110,.75)';
      b.fillRect(R(u), R(y0 + ((hash(i, 3) + k * 2.4) % 1) * H), i % 3 ? 5 : 2, 46);
    }
    b.fillStyle = 'rgba(255,240,220,.28)';
    b.fillRect(R(x - 38), R(y0), 76, H + 40);
    b.globalAlpha = 1;
  }
  for (const q of h.D) {
    const k = G.time - q.t0,
      f = clamp(1 - (k - 0.5) / 1.1, 0, 1);
    hidGlow(q.x, q.y - 6, 30 * (0.6 + 0.4 * f), '255,90,60', 0.6 * f);
    drawSpr(SGA.lantern, q.x, q.y + 4 - Math.max(0, 14 - k * 60), false, false, 0.8, f > 0 ? 1 : 0.7);
  }
}
