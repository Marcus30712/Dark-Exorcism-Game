/* ======================= v0.77 잠든 마을 (제9막 뒤, 백작의 바로 앞) =======================
   유럽 설화의 인큐버스와 서큐버스, 카조트 『사랑에 빠진 악마』(1772). 유혹이나 노출로 그리지 않는다: 이 쌍둥이가 탐내는 것은 꿈이다.
   마을이 통째로 잠들어 침대째 광장에 나와 있다. 잠든 사람에게서 꿈 나비가 날아오른다.
   내가 먼저 닿으면 꿈이 돌아가고 쌍둥이의 체력이 줄고, 쌍둥이가 먹으면 체력을 되찾고 빨라진다. 둘은 체력 하나(h.pool)를 함께 쓴다 */
const VG = {
  B: [[-78, -86], [74, -92], [86, 64], [-82, 72], [2, 146]], // 침대 다섯의 발치
  every: 1.2, // 나비가 날아오르는 틈
  most: 14,
  life: 14,
  catch: 0.03, // 내가 잡으면 줄어드는 체력
  eat: 0.012, // 쌍둥이가 먹으면 되찾는 체력
  fast: 0.04, // 먹을 때마다 빨라지는 몫(40%까지)
  touch: 14, // 내가 잡는 거리
  near: 32, // 이 안에서는 나비가 나에게 살짝 끌려온다
  sec: 26,
  cap: 0.022, // 1초에 깎일 수 있는 몫(둘을 합쳐). 무기만으로는 오래 걸린다. 나비가 지름길
  cd: 2.2, // 공격을 마치고 쉬는 시간(난이도의 G.mods.bossCd를 곱함)
  ring: 0.45, // 이어 퍼지는 탄의 틈
  shot: 66,
  pass: 0.85 // 이어 스쳐 가는 틈
};
const villageFast = h => 1 + Math.min(0.4, h.fed * VG.fast);
const villageTwins = () => G.enemies.filter(e => e.side && !e.dead);
function villageStart(h) {
  h.F = [];
  h.fn = 0.6;
  h.fed = h.got = 0;
  h.ac = 3; // 다음 공격까지
  h.q = []; // 차례를 기다리는 것(스쳐 가기)
  h.turn = 2;
  h.boss = sideSpawn('twins', -62, -40, VG.sec, {cap: VG.cap, fly: 1, g: 1, pose: 0});
  sideSpawn('twins', 62, -40, VG.sec, {cap: VG.cap, fly: 1, g: 0, pose: 0, vk: 0.75}); // 낮은 목소리(사도 아래)
  h.pool = h.boss.maxHp;
  h.pot = {maxHp: h.boss.maxHp, cap: VG.cap};
}
/* 함께 쓰는 체력: 저마다 맞은 만큼을 모아 줄이고 둘을 같게 맞춘다. 1초의 한도도 둘을 합쳐 잰다(h.pot은 sideTub의 통) */
function villageSync(h) {
  const T = villageTwins();
  let lost = 0;
  for (const e of T) lost += h.pool - e.hp;
  h.pool -= sideTub(h.pot, lost);
  for (const e of T) e.hp = h.pool;
  if (h.pool <= 0 && T[0]) kill(T[0]);
}
function villageLose(h, f) {
  villageSync(h);
  if (h.done) return;
  h.pool = Math.min(h.boss.maxHp, h.pool - f * h.boss.maxHp);
  for (const e of villageTwins()) {
    e.hp = h.pool;
    if (f > 0) e.flash = 0.12;
  }
  if (h.pool <= 0) kill(villageTwins()[0]);
}
function villageStep(h, dt) {
  const P = G.P,
    {hw, hh} = HID.village,
    T = villageTwins();
  if (h.sp <= 0) {
    h.sp = 2.4;
    hidMob((rand() < 0.5 ? -1 : 1) * hw, rnd(-hh, hh));
  }
  villageSync(h);
  if (h.done) return;
  // 나비가 날아오른다
  h.fn -= dt;
  if (h.fn <= 0) {
    h.fn = VG.every;
    if (h.F.length < VG.most) {
      const [x, y] = VG.B[(rand() * 5) | 0];
      h.F.push({x: x + rnd(-6, 6), y: y - 34, vx: rnd(-8, 8), vy: -20, c: rand() < 0.5 ? 0 : 1, t: 0, a: rand() * TAU});
    }
  }
  for (const f of h.F) {
    f.t += dt;
    f.a += rnd(-2.4, 2.4) * dt;
    const d = Math.hypot(P.x - f.x, P.y - 8 - f.y) || 1,
      pull = d < VG.near && f.t > 0.4 ? 44 : 0,
      k = Math.min(1, dt * 2.5);
    f.vx += (Math.cos(f.a) * 17 + ((P.x - f.x) / d) * pull - f.vx) * k;
    f.vy += ((f.t < 0.7 ? -22 : Math.sin(f.a) * 14) + ((P.y - 8 - f.y) / d) * pull - f.vy) * k;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    if (Math.abs(f.x) > hw - 4 || Math.abs(f.y) > hh - 6) f.a = Math.atan2(-f.y, -f.x); // 벽에서 돌아선다
    f.x = clamp(f.x, -hw, hw);
    f.y = clamp(f.y, -hh, hh);
    if (d < VG.touch || Math.hypot(P.x - f.x, P.y - f.y) < VG.touch) {
      f.out = 1;
      h.got++;
      particle(f.x, f.y, f.c ? '#ffb0ee' : '#8ee6ff', 14, 60, 0.6);
      sfx('x_moth', f.x, false, false, 2 ** ([0, 3, 5, 7, 10][(h.got - 1) % 5] / 12)); // 이어 잡으면 다섯 음을 올라간다
      villageLose(h, VG.catch);
      if (h.done) return;
      continue;
    }
    for (const e of T)
      if (!f.out && !e.dash && !(e.at > 0) && f.t > 0.5 && Math.hypot(e.x - f.x, e.y - 22 - f.y) < 17) {
        f.out = 1;
        h.fed++;
        e.goal = null;
        particle(f.x, f.y, '#c890ff', 10, 40, 0.5);
        sfx('x_gulp', f.x);
        villageLose(h, -VG.eat);
      }
    if (f.t > VG.life) f.out = 1;
  }
  h.F = h.F.filter(f => !f.out);
  // 공격 셋을 돌려 쓴다. 앞의 것이 다 끝난 뒤에 쉬는 시간을 센다
  for (const q of h.q.splice(0)) {
    if ((q.t -= dt) > 0) h.q.push(q);
    else q.f();
  }
  if (h.q.length || T.some(e => e.dash || e.at > 0)) return;
  h.ac -= dt;
  if (h.ac <= 0 && T.length === 2) {
    h.ac = VG.cd * G.mods.bossCd;
    h.turn = (h.turn + 1) % 3;
    VG_ACT[h.turn](h, T);
    sfxBoss(T[h.turn % 2], 'act');
  }
}
/* 공격 셋. 난이도마다 수가 다르다(sideN: 쉬움 0 · 보통 1 · 어려움 2) */
const VG_ACT = [
  // 졸음 가루: 나와 그 둘레에 셋(다섯 · 일곱). 터진 자리는 잠깐 발이 느려진다
  () => {
    const P = G.P,
      a = rand() * TAU,
      n = 2 + 2 * sideN();
    for (let i = 0; i <= n; i++) {
      const d = i ? (n > 4 ? 62 : 46) : 0, // 여섯이 둘러쌀 때는 사이로 빠져나갈 틈이 나게 멀리
        q = a + (i * TAU) / n + (n === 2 ? i * 0.5 : 0);
      warn({x: P.x + Math.cos(q) * d, y: P.y + Math.sin(q) * d * 0.85, r: 24, t: 0.9 + i * 0.12, dmg: bdmg(), col: '#a88ae0', nm: 1, on2: w => G.ezones.push({x: w.x, y: w.y, r: 23, life: 2.4, max: 2.4, slow: 1, col: '#c0a4f0', nm: 1})});
    }
  },
  // 눈 무늬: 둘이 멈춰 날개의 눈을 뜬 뒤 둥글게 여덟 발씩. 이어 퍼지는 것은 앞의 것 사이로 나온다
  (h, T) => {
    for (const e of T) {
      warn({x: e.x, y: e.y - 20, r: 22, t: 0.9, dmg: 0, col: e.g ? '#ff8ad8' : '#8a9cff'});
      const a = rand() * TAU,
        L = [];
      for (let k = 0; k <= sideN(); k++) L.push([0.9 + k * VG.ring, () => ringB({x: e.x, y: e.y - 20}, 8, VG.shot, a + (k * TAU) / 16)]);
      sideAct(e, 0.91 + sideN() * VG.ring, L);
    }
  },
  // 스쳐 가기: 하나씩 번갈아, 나를 지나 반대쪽까지 줄을 그으며 날아간다. 줄은 한 번에 하나만 보인다
  (h, T) => {
    for (let k = 0; k < 2 + sideN(); k++)
      h.q.push({t: k * VG.pass, f: () => {
        const e = T[k % 2],
          P = G.P,
          {hw, hh} = HID.village;
        if (e.dead) return;
        const y0 = e.y - 8,
          a = Math.atan2(P.y - y0, P.x - e.x),
          // 나를 지나 70점 더, 벽까지만
          far = Math.min(Math.hypot(P.x - e.x, P.y - y0) + 70, ...[[Math.cos(a), e.x, hw], [Math.sin(a), y0, hh]].map(([c, p, w]) => (Math.abs(c) < 0.01 ? 1e9 : (Math.sign(c) * w - p) / c))),
          len = Math.max(50, far);
        warn({kind: 'line', x: e.x, y: y0, a, len, w: 26, t: 0.8, dmg: bdmg(), col: '#c86ad0', flat: 1});
        sideAct(e, 0.8, [[0.79, () => (e.dash = {x: e.x + Math.cos(a) * len, y: y0 + Math.sin(a) * len + 8, t: 0.8})]]);
      }});
  }
];
function villageFoe(h, e, dt) {
  const P = G.P,
    s = e.spd * villageFast(h);
  if (sideActing(e, dt)) return [0, 0];
  if (e.dash) {
    const dx = e.dash.x - e.x,
      dy = e.dash.y - e.y,
      d = Math.hypot(dx, dy);
    if ((e.dash.t -= dt) <= 0 || d < 8) {
      e.dash = null;
      return [0, 0];
    }
    const v = Math.min(360, d / dt);
    return [(dx / d) * v, (dy / d) * v];
  }
  // 저마다 다른 나비를 쫓는다
  if (e.goal && (e.goal.out || !h.F.includes(e.goal))) e.goal = null;
  if (!e.goal) {
    const o = villageTwins().find(q => q !== e),
      l = h.F.filter(f => f.t > 0.5 && !(o && o.goal === f));
    if (l.length) e.goal = l.reduce((a, f) => (Math.hypot(f.x - e.x, f.y - e.y) < Math.hypot(a.x - e.x, a.y - e.y) ? f : a));
  }
  const g = e.goal ? {x: e.goal.x, y: e.goal.y + 22} : {x: P.x + (e.g ? -70 : 70), y: P.y - 30},
    d = Math.hypot(g.x - e.x, g.y - e.y);
  return d > 4 ? [((g.x - e.x) / d) * s, ((g.y - e.y) / d) * s] : [0, 0];
}
/* 쓰러지면 둘 다 나비 떼가 되어 흩어진다 */
function villageFell(h, e) {
  h.burst = {t0: G.time, L: []};
  for (const o of G.enemies.filter(q => q.side))
    for (let i = 0; i < 16; i++) h.burst.L.push({x: o.x + vrnd(-12, 12), y: o.y - 22 + vrnd(-18, 18), a: (i / 16) * TAU + vrnd(-0.2, 0.2), v: vrnd(40, 105), c: o.g});

}
/* ── 그림 ── */
const VGA = (() => {
  const L = '#0c0810',
    art = (w, h, k, f) => {
      const c = new P2X(w, h, k, 6);
      f(c);
      return c.c.spr(L);
    };
  // 침대째 광장에 나와 잠든 사람: 덮개 · 머리 · 모자의 색
  const bed = (bl, hd, cap) =>
    art(48, 66, 0.72, c => {
      c.r(3, 2, 42, 12, '#5a3a26').r(3, 2, 42, 3, '#8a5c3a').r(5, 12, 38, 46, '#d8d0dc').r(9, 13, 30, 13, '#f2eef6').e(16, 11, 32, 26, hd).p([[14, 17], [17, 8], [26, 5], [34, 9], [33, 16]], cap).e(33, 6, 39, 12, '#f2eef6').r(19, 20, 4, 1.4, '#5a3428').r(26, 20, 4, 1.4, '#5a3428');
      c.p([[4, 29], [44, 27], [45, 60], [3, 60]], bl).p([[4, 29], [44, 27], [44, 32], [4, 34]], '#efe8f4').p([[4, 40], [18, 37], [30, 41], [44, 38], [44, 41], [30, 45], [18, 41], [4, 44]], mixHex(bl, '#ffffff', 0.18)).p([[3, 51], [16, 48], [30, 53], [45, 49], [45, 60], [3, 60]], mixHex(bl, '#000010', 0.22));
      c.r(3, 58, 42, 7, '#5a3a26').r(3, 58, 42, 2, '#8a5c3a');
    });
  // 쌍둥이: 나방 날개(눈 무늬) · 뿔 · 긴 옷 · 감은 눈. g=1은 긴 은빛 머리, g=0은 꿈을 담는 등롱. open이면 날개의 눈이 빛난다
  const twin = (g, y, open) =>
    art(96, 90, 0.7, c => {
      const W1 = g ? '#6a3470' : '#343c7c',
        W2 = g ? '#b464a4' : '#5e6cc0',
        W3 = open ? '#ffffff' : g ? '#ffc0e0' : '#b8c6ff',
        S = g ? '#d8bcd8' : '#bfb2d8',
        R1 = g ? '#2e163c' : '#171a3c',
        R2 = g ? '#54285e' : '#2c3468';
      for (const s of [-1, 1]) {
        const X = x => 48 + s * x;
        c.p([[X(5), 34], [X(22), 8 - y], [X(42), 0 - y], [X(47), 14 - y], [X(38), 34], [X(12), 44]], W1).p([[X(8), 34], [X(24), 12 - y], [X(40), 5 - y], [X(43), 15 - y], [X(33), 31], [X(13), 40]], W2).p([[X(10), 34], [X(24), 18 - y], [X(26), 20 - y], [X(12), 37]], W1);
        c.e(X(33) - 6, 9 - y, X(33) + 6, 21 - y, W3).e(X(33) - 3, 12 - y, X(33) + 3, 18 - y, open ? '#ff3a6a' : '#120a18').r(X(33) - 1, 13 - y, 2, 2, '#ffffff');
        c.p([[X(7), 42], [X(28), 40], [X(37), 54 + y], [X(28), 70 + y], [X(10), 58]], W1).p([[X(10), 44], [X(27), 43], [X(33), 54 + y], [X(26), 65 + y], [X(12), 55]], W2).e(X(25) - 3.4, 50 + y, X(25) + 3.4, 57 + y, W3);
      }
      if (g) c.p([[36, 18], [60, 18], [63, 40], [61, 56], [56, 46], [40, 46], [35, 56], [33, 40]], '#a8a0c8');
      c.p([[38, 38], [58, 38], [60, 54], [66, 82], [48, 87], [30, 82], [36, 54]], R1).p([[44, 40], [52, 40], [56, 84], [48, 87], [40, 84]], R2).p([[36, 40], [40, 34], [48, 41], [56, 34], [60, 40], [54, 46], [48, 43], [42, 46]], R2).r(46.6, 43, 3, 3, W3).l(32, 80, 48, 85, W2, 1.4).l(64, 80, 48, 85, W2, 1.4);
      c.e(38, 13, 58, 37, S).p([[38, 26], [41, 26], [42, 34], [47, 37], [43, 36]], g ? '#b896bc' : '#9a8cb8');
      if (g) c.p([[36, 30], [35, 20], [39, 11], [48, 8], [57, 11], [61, 20], [60, 30], [57, 22], [52, 16], [47, 19], [40, 20], [38, 25]], '#e6e2f6').p([[40, 13], [48, 10], [54, 13], [47, 15]], '#ffffff');
      else c.p([[37, 25], [37, 15], [42, 9], [48, 7], [55, 9], [59, 15], [59, 25], [56, 18], [51, 17], [48, 21], [44, 17], [40, 18]], '#1c1626').p([[42, 11], [48, 9], [50, 10], [44, 14]], '#4a4262');
      for (const s of [-1, 1]) {
        const X = x => 48 + s * x;
        if (g) c.l(X(7), 12, X(12), 5, '#7c6a86', 2.6).l(X(12), 5, X(11), -1, '#a898b0', 2);
        else c.p([[X(8), 14], [X(16), 14], [X(20), 8], [X(18), 2], [X(15), 7], [X(9), 9]], '#7c6a86').p([[X(18), 2], [X(20), 8], [X(18), 10]], '#b0a0b8');
      }
      c.l(41, 26, 45.6, 27, '#4a1e4a', 1.6).l(50.4, 27, 55, 26, '#4a1e4a', 1.6).r(41, 28.4, 4, 1.2, W3).r(51, 28.4, 4, 1.2, W3).l(45.6, 32.6, 50.4, 32.6, '#7a2a4a', 1.4);
      const a = open ? -12 : 0;
      c.l(38, 42, 26, 50 - y + a, R2, 5.4).e(21, 47 - y + a, 28, 54 - y + a, S).l(58, 42, 69, 50 + y + a, R2, 5.4).e(67, 47 + y + a, 74, 54 + y + a, S);
      if (!g) c.l(71, 52 + y + a, 71, 57 + y + a, '#c9a24a', 1.4).p([[64, 60 + y + a], [71, 55 + y + a], [78, 60 + y + a]], '#c9a24a').r(65, 60 + y + a, 12, 14, '#c9a24a').r(67, 62 + y + a, 8, 10, '#9fe4ff').r(69, 65 + y + a, 4, 4, '#ffffff');
    });
  return {
    beds: [bed('#6a3a70', '#e8c0a0', '#4a68a8'), bed('#2f6a62', '#e0b490', '#a84a5a'), bed('#8a4a3a', '#d8a888', '#5a8a6a'), bed('#3a4a86', '#ecc8a8', '#c89a48'), bed('#7a6a34', '#e4bc9c', '#7a4a90')],
    twin: [0, 1].map(g => [twin(g, 0, false), twin(g, 3, false), twin(g, 1, true)])
  };
})();
sideDef(
  'twins',
  {
    n: '꿈을 먹는 쌍둥이',
    st: 9,
    A: '#b464a4',
    B: '#5e6cc0',
    spd: 46,
    r: 10,
    fly: 1,
    d: '인큐버스와 서큐버스. 잠든 사람의 가슴에 앉아 꿈을 꺼내 먹는다. 둘은 목숨 하나를 나누어 쓴다.',
    src: '유럽 설화의 인큐버스와 서큐버스, 카조트 『사랑에 빠진 악마』(1772)',
    sk: [
      {n: '졸음 가루', d: '둥근 자리들에서 벗어난다. 가루가 남은 자리는 발이 느려진다.'},
      {n: '눈 무늬', d: '날개의 눈이 뜨이면 멀어졌다가 탄 사이로 빠진다.'},
      {n: '스쳐 가기', d: '하나씩 나를 지나 날아간다. 줄 밖으로 비켜선다.'}
    ]
  },
  VGA.twin[1]
);
/* 쌍둥이는 같은 이름표에 그림이 둘이라 제 그림을 고른다(07f의 drawBig이 부름) */
BIG.twins.of = e => VGA.twin[e.g === 0 ? 0 : 1];
/* 도감의 카드에는 둘이 나란히 선다(한 사람은 반 걸음 뒤에). 처음 볼 때 한 번 그린다 */
BIG.twins.card = () => {
  if (VGA.pair) return VGA.pair;
  const [l, r] = [VGA.twin[0][0], VGA.twin[1][0]],
    pd = l.pad || 0,
    w = Math.round((l.w + r.w) * 0.88),
    n = vfxCanvas(w + pd * 2, l.hgt + 7 + pd * 2, x => {
      x.drawImage(l.n, 0, 0);
      x.drawImage(r.n, w - r.w, 7);
    });
  return (VGA.pair = {...l, n, w, hgt: l.hgt + 7});
};
function villageGround(h, cx, cy) {
  const {hw, hh} = HID.village,
    top = -hh - 58;
  sideOut('villageOut', 36, cx, cy, F => {
    // 광장 밖: 어둠에 잠긴 포석
    F('#0b0b1c', 0, 0, 36, 36);
    for (let j = 0; j < 4; j++) for (let i = -1; i < 4; i++) F((i + j) % 3 ? '#12132a' : '#15172f', i * 12 + (j % 2) * 6, j * 9, 11, 8);
  });
  sideBg('village', -hw - 12, top - 20, hw * 2 + 24, hh * 2 + 92, cx, cy, (F, x2) => {
    F('#0a0a18', -hw - 12, top - 20, hw * 2 + 24, 78);
    F('#1c1f3c', -hw - 8, -hh, hw * 2 + 16, hh * 2 + 8);
    for (let y = -hh, j = 0; y < hh + 6; y += 9, j++)
      for (let x = -hw - 8 - (j % 2) * 6; x < hw + 8; x += 12) {
        const q = hash(x, y),
          l = Math.max(x, -hw - 8),
          r = Math.min(x + 11, hw + 8);
        if (r <= l) continue;
        F(q > 0.72 ? '#3c4270' : q > 0.36 ? '#353a63' : '#2f3358', l, y, r - l, 8);
        F('#4a5186', l + 1, y, r - l - 2, 1);
      }
    // 광장을 두른 집들: 창은 모두 꺼져 있다
    for (let i = 0; i < 5; i++) {
      const x = -hw - 6 + i * 53,
        y = top + (i % 2 ? 6 : 0);
      F('#4c4568', x, y + 14, 50, 44 - (i % 2 ? 6 : 0));
      for (const q of [0, 16, 32, 47]) F('#2a2242', x + q, y + 14, 3, 44 - (i % 2 ? 6 : 0));
      F('#2a2242', x, y + 34, 50, 3);
      x2.fillStyle = '#241c3c';
      x2.beginPath();
      x2.moveTo(x - 4, y + 16);
      x2.lineTo(x + 25, y - 14);
      x2.lineTo(x + 54, y + 16);
      x2.fill();
      for (let k = 0; k < 29; k++) {
        F('#6a5c94', x - 4 + k, y + 15 - k, 1, 1);
        F('#6a5c94', x + 53 - k, y + 15 - k, 1, 1);
      }
      for (const q of [7, 33]) {
        F('#1a1430', x + q, y + 20, 10, 11);
        F('#3a4a86', x + q + 1, y + 21, 8, 9);
        F('#1a1430', x + q + 4, y + 21, 1, 9);
      }
      F('#1a1430', x + 19, y + 40, 12, 18 - (i % 2 ? 6 : 0));
    }
    F('#15122c', -hw - 8, -hh, hw * 2 + 16, 2);
  });
  for (const [x, y, r] of [[-20, -30, 130], [40, 90, 120]]) hidGlow(x - cx, y - cy, r, '150,150,255', 0.2);
}
function villageDraw() {
  VG.B.forEach(([x, y], i) => {
    b.fillStyle = 'rgba(4,4,16,.45)';
    b.beginPath();
    b.ellipse(x, y + 1, 20, 6, 0, 0, TAU);
    b.fill();
    drawSpr(VGA.beds[i], x, y + 4, i % 2 === 1, false, 1);
    // 숨결: 작은 z가 떠오른다
    const k = LOW ? 0.4 : (G.time * 0.45 + i * 0.37) % 1,
      X = R(x + 13 + k * 8),
      Y = R(y - 38 - k * 14),
      s = k > 0.5 ? 4 : 3;
    b.globalAlpha = 0.85 * (1 - k);
    hidF('#d8ecff', X, Y, s, 1);
    hidF('#d8ecff', X, Y + s, s, 1);
    for (let q = 1; q < s; q++) hidF('#d8ecff', X + s - 1 - q, Y + q, 1, 1);
    b.globalAlpha = 1;
  });
}
const VG_C = [['#8ee6ff', '110,214,255'], ['#ffb0ee', '255,150,235']];
function villageMoth(x, y, c, up, a = 1) {
  const o = up ? -1 : 0;
  hidGlow(x, y, 12, VG_C[c][1], 0.7 * a);
  if (a < 1) b.globalAlpha = a;
  for (const s of [-1, 1]) {
    hidF(VG_C[c][0], x + (s > 0 ? 1 : up ? -3 : -4), y - 3 + o, up ? 2 : 3, 3);
    hidF(VG_C[c][0], x + (s > 0 ? 1 : -3), y + o, 2, 2);
    hidF('#ffffff', x + (s > 0 ? 2 : -3), y - 2 + o, 1, 1);
  }
  hidF('#ffffff', x, y - 3, 1, 5);
  b.globalAlpha = 1;
}
function villageLight(h, cx, cy) {
  for (const f of h.F) villageMoth(R(f.x - cx), R(f.y - cy), f.c, !LOW && Math.floor(G.time * 9 + f.a) % 2, Math.min(1, f.t * 2.5, (VG.life - f.t) / 1.5));
  if (h.burst) {
    const k = G.time - h.burst.t0;
    for (const f of h.burst.L) villageMoth(R(f.x + Math.cos(f.a) * f.v * k - cx), R(f.y + Math.sin(f.a) * f.v * k * 0.8 - k * k * 14 - cy), f.c, Math.floor(G.time * 9 + f.v) % 2, clamp(1.7 - k, 0, 1));
  }
  sideDim(104, 290, '8,6,26', 0.58);
}
HID.village = {
  n: '잠든 마을',
  g: '☽\uFE0E',
  at: 8,
  boss: 'twins',
  bgm: 'h05',
  hw: 126,
  hh: 176,
  d: '잠든 사람들의 꿈 나비를 쌍둥이보다 먼저 잡는다. 잡으면 쌍둥이가 약해지고, 빼앗기면 되살아난다.',
  lede: '백작의 성으로 가는 마지막 마을이 통째로 잠들어 있습니다. 침대마다 빛나는 나비가 떠오르고, 지붕 위에서 두 그림자가 그것을 셉니다.',
  win: '마을이 깨어났다',
  end: 'lose',
  start: villageStart,
  step: villageStep,
  foe: villageFoe,
  fell: villageFell,
  ground: villageGround,
  draw: villageDraw,
  light: villageLight,
  hud: () => _t('꿈 나비를 먼저 잡아라')
};
