/* ======================= v0.77 이발소 지하실 (제1막 뒤) =======================
   『진주 목걸이』(1846~47, 런던의 싸구려 연재소설)의 회전의자 이발사. 이름은 쓰지 않고, 20세기 뮤지컬 · 영화의 생김새(흰 머리 한 줄기)도 쓰지 않는다.
   바닥에 뚜껑문이 다섯. 차례로 떨다가 열린다: 졸개는 빠지면 사라지고, 이발사는 체력을 크게 잃고 다른 문으로 올라온다. 나도 빠지면 다친다.
   열릴 문의 건너편에 서서 이발사가 문 위를 지나게 꾀는 것이 놀이의 핵심이다 */
const BB = {
  T: [[4, -100], [-70, -22], [74, -28], [-50, 74], [54, 84]], // 문 다섯의 가운데
  w: 21, // 문 위로 치는 자리(발밑 기준)의 반 너비와 반 높이. 이발사는 1.25배(큰 몸), 나는 0.8배(아슬아슬하면 봐준다)
  h: 13,
  big: 1.25,
  me8: 0.8,
  shake: 1, // 떠는 시간
  open: 1.7, // 열려 있는 시간
  every: 3.6, // 문이 떨기 시작하는 틈
  two: 25, // 이 초부터 둘씩
  lose: 0.18, // 이발사가 빠지면 잃는 체력
  me: 0.2, // 내가 빠지면 잃는 체력(최대 체력)
  down: 1.4, // 이발사가 아래에 있는 시간
  sec: 24, // 보스의 체력(sideHp)
  cap: 0.022, // 1초에 깎일 수 있는 몫: 무기만으로는 40초 넘게 걸린다. 문에 빠뜨리는 것이 지름길
  cd: 1.9, // 공격을 마치고 쉬는 시간(난이도의 G.mods.bossCd를 곱함) · 체력이 절반 아래일 때
  cd2: 1.4,
  fan: 0.27, // 면도칼 사이의 벌어짐과 빠르기
  fly: 128,
  wave: 0.5, // 이어 던지는 면도칼 · 이어 휘두르는 띠 · 이어 차는 의자의 틈
  strop: 0.45,
  kick: 0.55
};
const bbOn = (t, x, y, k = 1) => Math.abs(x - t.x) < BB.w * k && Math.abs(y - t.y) < BB.h * k;
function barberStart(h) {
  h.T = BB.T.map(([x, y]) => ({x, y, s: 0, t: 0, c: 0, sh: 0})); // s 0 닫힘 · 1 떨림 · 2 열림, c 의자가 없는 동안, sh 의자가 들썩이는 동안(곧 걷어찬다)
  h.tn = 2.2;
  h.last = null;
  h.D = []; // 떨어지는 것의 그림
  h.ch = []; // 미끄러지는 의자
  h.boss = sideSpawn('barber', -30, -HID.barber.hh + 34, BB.sec, {cap: BB.cap, cd: 1.6, turn: 2, at: 0, pose: 0});
}
/* 다음에 열릴 문: 넷에 셋은 이발사에게 가장 가까운 것(꾈 수 있게), 나머지는 아무것이나. 잇달아 같은 것은 없다 */
function barberDoor(h) {
  const e = h.boss,
    l = h.T.filter(t => !t.s && t !== h.last);
  if (!l.length) return;
  const t = rand() < 0.75 && !e.hidden ? l.reduce((a, q) => (Math.hypot(q.x - e.x, q.y - e.y) < Math.hypot(a.x - e.x, a.y - e.y) ? q : a)) : l[(rand() * l.length) | 0];
  t.s = 1;
  t.t = BB.shake;
  h.last = t;
  sfx('x_creak', t.x);
}
/* 떨어지는 것의 그림. e를 주면 그 자리에서 문까지 0.25초 미끄러져 간 뒤에 떨어진다 */
const bbFall = (h, t, s, flip, e) => h.D.push({t0: G.time + (e ? 0.25 : 0), x: t.x, y: t.y, s, flip, ...(e && {fx: e.x, fy: e.y})});
function barberDrop(h, t) {
  const P = G.P,
    e = h.boss;
  for (const o of G.enemies.slice())
    if (!o.dead && !o.boss && !o.fly && bbOn(t, o.x, o.y)) {
      bbFall(h, t, ESPR[o.spr] || ESPR[o.kind], o.vx < 0);
      sfx('x_fall', t.x);
      hurt(o, o.maxHp * 4, 0, 0, 0, true);
    }
  if (!e.dead && !e.hidden && bbOn(t, e.x, e.y, BB.big)) {
    bbFall(h, t, BIG.barber.p1[0], e.vx < 0);
    sfx('x_fall', t.x);
    sideCut(e);
    if (meta.set.shake) G.shake = 4;
    toast(_t('이발사가 제 문에 빠졌다'), 'big');
    sideLose(e, BB.lose);
    if (e.dead || h.done) return;
    e.hidden = e.inv = true;
    e.down = BB.down;
  }
  if (P.iframe <= 0 && !h.out && bbOn(t, P.x, P.y, BB.me8)) {
    // 나도 빠졌다: 다치고, 이발사에게서 가장 먼 닫힌 문 곁으로 올라온다
    bbFall(h, t, charSpr(playerLook()), P.face < 0);
    sfx('x_fall', t.x);
    hidHurt(BB.me);
    if (h.done || h.out) return;
    const q = h.T.filter(q => !q.s).sort((a, c) => Math.hypot(c.x - e.x, c.y - e.y) - Math.hypot(a.x - e.x, a.y - e.y))[0] || {x: 0, y: 120};
    P.x = q.x;
    P.y = q.y + 26;
    P.iframe = 1.4;
    if (P.trail) P.trail.length = 0;
  }
}
/* 이발사가 다른 닫힌 문으로 올라온다: 나와 너무 가깝지 않은 것 가운데 가장 가까운 문 */
function barberUp(h, e) {
  const P = G.P,
    d = q => Math.hypot(q.x - P.x, q.y - P.y),
    l = h.T.filter(q => !q.s).sort((a, c) => d(a) - d(c)),
    q = l.find(q => d(q) > 46) || l[l.length - 1] || h.T[0];
  e.x = q.x;
  e.y = q.y + 4;
  e.hidden = e.inv = false;
  e.cd = 1.2;
  sfx('x_trap', e.x);
  particle(e.x, e.y - 4, '#c8a070', 14, 60, 0.5);
}
function barberStep(h, dt) {
  const e = h.boss;
  G.ebul = G.ebul.filter(q => Math.abs(q.x) < HID.barber.hw + 8 && Math.abs(q.y) < HID.barber.hh + 8); // 면도칼은 벽에서 멎는다
  if (h.sp <= 0) {
    h.sp = 1.7;
    for (const s of [-1, 1]) hidMob(s * HID.barber.hw, rnd(-140, 160));
  }
  h.tn -= dt;
  if (h.tn <= 0) {
    h.tn = BB.every;
    for (let i = 0; i < (h.t > BB.two ? 2 : 1); i++) barberDoor(h);
  }
  if (e.hidden && (e.down -= dt) <= 0) barberUp(h, e);
  for (const t of h.T) {
    t.c = Math.max(0, t.c - dt);
    t.sh = Math.max(0, t.sh - dt);
    if (!t.s) continue;
    t.t -= dt;
    if (t.s === 1) {
      if (t.t > 0) continue;
      t.s = 2;
      t.t = BB.open;
      sfx('x_trap', t.x);
    }
    barberDrop(h, t);
    if (h.done) return;
    if (t.t <= 0) t.s = 0;
  }
}
/* 공격 셋. 모두 멈춰 서서 0.7초 넘게 예고한 뒤에 나간다. 난이도마다 잇는 수가 다르다: 쉬움 한 번 · 보통 두 번 · 어려움 세 번 */
const BB_ACT = [
  // 면도칼 셋(체력이 절반 아래면 다섯): 치켜든 동안 날아올 줄이 가늘게 보인다. 이어 던지는 것은 칼과 칼 사이가 나를 본다
  (h, e) => {
    const n = e.hp < e.maxHp / 2 ? 3 : 2,
      L = [];
    for (let k = 0; k <= sideN(); k++) {
      const A = [];
      L.push(
        [k * BB.wave, () => {
          const a = angTo({x: e.x, y: e.y - 14}, G.P) + (k % 2 ? BB.fan / 2 : 0);
          for (let i = -n; i <= n; i++) A.push(a + i * BB.fan);
          for (const q of A) warn({kind: 'line', x: e.x, y: e.y - 14, a: q, len: 150, w: 5, t: 0.75, dmg: 0, col: '#dfe6ee', sb: e, nm: 1}); // nm: 이어진 경고는 느낌표를 하나만(nmMark)
        }],
        [k * BB.wave + 0.75, () => {
          sfx('x_blade', e.x);
          for (const q of A) ebul(e.x + Math.cos(q) * 12, e.y - 14 + Math.sin(q) * 10, q, BB.fly, {spr: 'sd_razor0', rz: 1});
        }]
      );
    }
    sideAct(e, sideN() * BB.wave + 0.76, L);
  },
  // 가죽 숫돌띠: 코앞을 후려친다. 이어 휘두르면 더 멀리, 내 쪽으로 닿는다
  (h, e) => {
    const L = [];
    for (let k = 0; k <= sideN(); k++)
      L.push([k * BB.strop, () => {
        const P = G.P,
          a = angTo(e, P),
          d = k ? clamp(Math.hypot(P.x - e.x, P.y - e.y), 26 + k * 16, 34 + k * 34) : 26,
          x = e.x + Math.cos(a) * d,
          y = e.y - 4 + Math.sin(a) * d * 0.85;
        warn({x, y, r: 34, t: 0.8, dmg: bdmg(), col: '#c8794a', fx: 'slam', sb: e, on2: () => (h.st = {x0: e.x + (x > e.x ? 9 : -9), y0: e.y - 20, x, y, t0: G.time})});
      }]);
    sideAct(e, sideN() * BB.strop + 0.8, L);
  },
  // 걷어찬 의자: 닫힌 문의 의자가 내 쪽으로 미끄러진다. 이어 차는 것은 앞의 줄과 직각으로 만나지 않는 문에서
  (h, e) => {
    const pick = b0 => {
        const P = G.P;
        return h.T.filter(t => !t.s && !t.c && !t.sh && Math.hypot(t.x - P.x, t.y - P.y) > 40)
          .map(t => [t, Math.atan2(P.y - t.y, P.x - t.x), Math.hypot(t.x - e.x, t.y - e.y)])
          .filter(q => b0 === null || Math.abs(Math.cos(q[1] - b0)) > 0.4)
          .sort((a, c) => a[2] - c[2])[0];
      },
      kick = b0 => {
        const q = pick(b0);
        if (!q) return b0;
        const [t, a] = q;
        warn({kind: 'line', x: t.x, y: t.y, a, len: 180, w: 24, t: 0.85, dmg: bdmg(), col: '#d8584a', flat: 1, sb: e, on2: () => (h.ch.push({x: t.x, y: t.y, a, t0: G.time}), (t.c = 2.4), sfx('x_chair', t.x))});
        t.sh = 0.85;
        return a;
      };
    let last = null;
    if (!pick(null)) return BB_ACT[1](h, e);
    const L = [];
    for (let k = 0; k <= sideN(); k++) L.push([k * BB.kick, () => (last = kick(last))]);
    sideAct(e, sideN() * BB.kick + 0.85, L);
  }
];
function barberFoe(h, e, dt) {
  if (e.hidden) return [0, 0];
  const P = G.P;
  if (sideActing(e, dt)) return [0, 0];
  // 곁의 문이 떠는 동안에는 새 공격을 시작하지 않는다: 나만 보고 걸어온다(꾈 수 있게)
  if (!h.T.some(t => t.s === 1 && Math.hypot(t.x - e.x, t.y - e.y) < 100)) e.cd -= dt;
  if (e.cd <= 0) {
    e.cd = (e.hp < e.maxHp / 2 ? BB.cd2 : BB.cd) * G.mods.bossCd;
    e.turn = (e.turn + 1) % 3;
    BB_ACT[e.turn](h, e);
    sfxBoss(e, 'act');
    return [0, 0];
  }
  const a = angTo(e, P),
    s = e.spd * (e.hp < e.maxHp / 2 ? 1.2 : 1);
  return Math.hypot(P.x - e.x, P.y - e.y) > 8 ? [Math.cos(a) * s, Math.sin(a) * s] : [0, 0];
}
/* 쓰러지면 가장 가까운 뚜껑문이 그 아래에서 열려 떨어진다 */
function barberFell(h, e) {
  const t = h.T.reduce((a, q) => (Math.hypot(q.x - e.x, q.y - e.y) < Math.hypot(a.x - e.x, a.y - e.y) ? q : a));
  t.s = 2;
  t.t = 9;
  bbFall(h, t, BIG.barber.p1[2], e.vx < 0, e);
  sfx('x_trap', t.x);
  sfx('x_fall', t.x);
}
/* ── 그림 ── */
const BBA = (() => {
  const L = '#0c0810',
    art = (w, h, k, f) => {
      const c = new P2X(w, h, k, 6);
      f(c);
      return c.c.spr(L);
    };
  /* 이발사: 구레나룻 · 줄무늬 조끼 · 앞치마 · 양손의 면도칼. up이면 두 손을 치켜든다 */
  const man = (j, up) =>
    sideFlip(
      art(66, 80, 0.72, c => {
        const y1 = up ? 0 : 15; // 내린 손은 가슴 앞에 온다
        c.p([[24, 56], [32, 56], [31 - j, 74], [22 - j, 74]], '#2a2632').p([[35, 56], [43, 56], [45 + j, 74], [36 + j, 74]], '#221e2a').r(19 - j, 73, 13, 4, '#120e12').r(36 + j, 73, 13, 4, '#120e12');
        c.p([[19, 28], [47, 28], [50, 44], [47, 60], [20, 60], [16, 44]], '#e6dcc8').p([[24, 28], [43, 28], [44, 50], [23, 50]], '#3a5a4c');
        for (let x = 26; x < 43; x += 5) c.r(x, 29, 1.6, 20, '#7a9a78');
        c.p([[24, 38], [43, 38], [48, 68], [19, 68]], '#cfc6b6').p([[24, 38], [29, 38], [26, 68], [19, 68]], '#a49a8c').r(23, 38, 21, 2, '#8a7f72').p([[31, 50], [36, 52], [35, 58], [31, 57]], '#8d7a68').r(37, 60, 5, 3, '#a08a76');
        // 왼팔(앞): 치켜들거나 가슴 앞
        c.l(20, 31, 9, 38 - j, '#e6dcc8', 7).l(9, 38 - j, 7, 28 - j + y1, '#e6dcc8', 6).e(3, 20 - j + y1, 11, 28 - j + y1, '#d8b496');
        c.p([[5, 22 - j + y1], [1, 4 - j + y1], [5, 1 - j + y1], [9, 20 - j + y1]], '#dfe6ee').l(8, 19 - j + y1, 4, 2 - j + y1, '#ffffff', 1.4).r(4, 21 - j + y1, 6, 4, '#3a2a22');
        // 오른팔
        if (up) c.l(46, 31, 58, 36, '#d2c8b4', 7).l(58, 36, 60, 26, '#d2c8b4', 6).e(56, 18, 64, 26, '#c8a284').p([[58, 20], [60, 2], [64, 1], [63, 19]], '#b8c2ce').l(62, 18, 62, 3, '#eef4fa', 1.2).r(57, 19, 6, 4, '#3a2a22');
        else c.l(46, 31, 57, 40 + j, '#d2c8b4', 7).l(57, 40 + j, 60, 47 + j, '#d2c8b4', 6).e(56, 46 + j, 64, 54 + j, '#c8a284').p([[58, 52 + j], [54, 68 + j], [58, 71 + j], [62, 54 + j]], '#b8c2ce').l(61, 54 + j, 58, 69 + j, '#eef4fa', 1.2).r(57, 50 + j, 6, 4, '#3a2a22');
        // 얼굴 · 구레나룻 · 머리(밝은 것을 꽂지 않는다: 멀리서 보면 20세기 영화의 흰 머리 한 줄기로 보인다)
        c.e(23, 6, 43, 28, '#dcb898').p([[22, 14], [26, 12], [27, 26], [30, 30], [24, 27]], '#5a2c1c').p([[44, 14], [40, 12], [39, 26], [36, 30], [42, 27]], '#4a2418');
        c.p([[21, 15], [20, 7], [27, 0], [36, -2], [44, 3], [46, 12], [43, 14], [38, 8], [28, 8], [24, 13]], '#6a3420').p([[24, 8], [30, 1], [37, 0], [32, 5]], '#8f4c2c').r(36, 40, 2, 7, '#5a3a26').r(39, 40, 2, 7, '#5a3a26').r(36, 45, 5, 3, '#4a2e1e'); // 앞치마 주머니의 가위 손잡이
        c.l(26, 14, 31, 16, '#3a1c12', 1.8).l(40, 14, 35, 16, '#3a1c12', 1.8).r(27, 17, 3.4, 2.6, '#fff4c0').r(35, 17, 3.4, 2.6, '#fff4c0').r(29, 17, 1.4, 2.6, '#8a1c1c').r(35.6, 17, 1.4, 2.6, '#8a1c1c').p([[27, 23], [39, 22], [37, up ? 28 : 26], [29, up ? 28 : 26]], '#3a1418').r(29, 23, 8, 1.3, '#f0e6d0');
      })
    );
  const chair = art(34, 42, 0.8, c => {
    c.r(14, 28, 6, 8, '#8a8a98').e(7, 33, 27, 40, '#6a6a78').e(9, 33, 25, 38, '#9a9aaa').p([[8, 2], [26, 2], [27, 22], [7, 22]], '#7a2230').p([[10, 3], [24, 3], [25, 20], [9, 20]], '#a63242').r(11, 4, 12, 3, '#c85a62').p([[5, 20], [29, 20], [30, 29], [4, 29]], '#8a2836').r(5, 20, 24, 2.4, '#c04a56').r(3, 14, 3.4, 11, '#d8a850').r(28, 14, 3.4, 11, '#d8a850').r(12, -3, 10, 5, '#a63242');
  });
  const pole = art(12, 46, 0.8, c => {
    c.r(2, 6, 8, 34, '#efe8da');
    for (let y = 2; y < 40; y += 9) c.p([[2, y + 9], [10, y + 3], [10, y + 7], [2, y + 13]], '#b83238');
    c.r(1, 3, 10, 4, '#d8a850').r(1, 39, 10, 4, '#d8a850').e(3, -3, 9, 4, '#d8a850');
  });
  // 날아가는 면도칼: 네 방향을 돌려 가며 보인다
  const razor = [0, 1, 2, 3].map(q =>
    art(14, 14, 1, c => {
      const T = ([x, y]) => (q === 0 ? [x, y] : q === 1 ? [13 - y, x] : q === 2 ? [13 - x, 13 - y] : [y, 13 - x]),
        P2 = a => a.map(T);
      c.p(P2([[1, 5], [8, 4], [8, 8], [2, 8]]), '#dfe6ee').p(P2([[1, 5], [8, 4], [8, 5.4], [1, 6.2]]), '#ffffff').p(P2([[8, 5], [12, 8], [11, 10], [8, 8]]), '#5a3a26');
    })
  );
  razor.forEach((s, i) => (ESPR['sd_razor' + i] = s));
  return {man: [man(0, false), man(2, false), man(0, true)], chair, pole};
})();
sideDef(
  'barber',
  {
    n: '회전의자 이발사',
    st: 1,
    A: '#cfc6b6',
    B: '#3a5a4c',
    spd: 40,
    r: 10,
    d: '의자를 돌리면 손님이 사라진다. 단골은 없지만 의자는 늘 비어 있다.',
    src: '『진주 목걸이』(1846~47, 런던의 싸구려 연재소설)의 뚜껑문 위 회전의자',
    sk: [
      {n: '면도칼 세례', d: '두 손을 치켜들면 옆으로 비켜 칼과 칼 사이로 빠진다.'},
      {n: '가죽 숫돌띠', d: '코앞부터 후려치고, 이어 휘두를수록 멀리 닿는다. 옆으로 비켜선다.'},
      {n: '걷어찬 의자', d: '의자 하나가 줄을 따라 미끄러진다. 줄 밖으로 나간다.'}
    ]
  },
  BBA.man
);
const BB_WOOD = ['#745236', '#644529', '#7b583b'];
function barberGround(h, cx, cy) {
  const {hw, hh} = HID.barber,
    top = -hh - 54;
  sideOut('barberOut', 48, cx, cy, F => {
    // 이발소 밖: 밤의 벽돌
    F('#0e0b10', 0, 0, 48, 48);
    for (let j = 0; j < 6; j++) for (let i = -1; i < 4; i++) F((i * 3 + j) % 4 ? '#17121a' : '#1b151d', i * 16 + (j % 2) * 8 + 1, j * 8 + 1, 14, 6);
  });
  sideBg('barber', -hw - 14, top - 6, hw * 2 + 28, hh * 2 + 76, cx, cy, F => {
    F('#22150f', -hw - 14, top - 6, hw * 2 + 28, hh * 2 + 76);
    F('#6b4a30', -hw - 6, -hh, hw * 2 + 12, hh * 2 + 6);
    for (let i = 0, x = -hw - 6; x < hw + 6; i++, x += 15) {
      const w = Math.min(14, hw + 6 - x);
      F(BB_WOOD[i % 3 ? i % 2 : 2], x, -hh, w, hh * 2 + 6);
      F('#432c1c', x + 14, -hh, 1, hh * 2 + 6);
      for (let q = 0; q < 6; q++) {
        const y = -hh + ((hash(i, q) * 90 + q * 74) | 0);
        if (y > hh) continue;
        F('#432c1c', x, y, w, 1);
        F('#94704c', x + 2, y + 2, 1, 1);
        F('#94704c', x + 11, y + 2, 1, 1);
      }
    }
    // 흩어진 머리카락
    for (let i = 0; i < 74; i++) {
      const x = -hw + hash(i, 7) * (hw * 2 - 4),
        y = -hh + 4 + hash(i, 9) * (hh * 2 - 8),
        c = ['#2a1a14', '#8a5a30', '#3a2018'][i % 3];
      F(c, x, y, 3, 1);
      F(c, x + 2, y + 1, 1, 1);
    }
    // 윗벽: 벽지 · 허리 판자 · 거울과 병 · 가스등
    F('#3b4f44', -hw - 6, top, hw * 2 + 12, 54);
    for (let x = -hw - 6; x < hw + 6; x += 10) F('#445a4e', x, top, 4, 34);
    F('#4a2f20', -hw - 6, top + 34, hw * 2 + 12, 20);
    for (let x = -hw; x < hw; x += 26) F('#3e2719', x, top + 38, 20, 12);
    F('#8a5c3a', -hw - 6, top + 33, hw * 2 + 12, 2);
    F('#22150f', -hw - 6, -hh, hw * 2 + 12, 3);
    for (const x of [-78, 0, 78]) {
      F('#b98a44', x - 17, top + 4, 34, 27);
      F('#5e7680', x - 14, top + 7, 28, 21);
      F('#86a2ac', x - 10, top + 7, 5, 21);
      F('#86a2ac', x - 2, top + 7, 2, 21);
      F('#8a5c3a', x - 19, top + 31, 38, 3);
      for (let i = 0; i < 6; i++) F(['#b04a4a', '#5a9a78', '#d8b060', '#6a78b8', '#c8c8cc', '#8a4a8a'][i], x - 16 + i * 6, top + 26, 3, 5);
    }
    for (const x of [-39, 39]) {
      F('#c9a24a', x - 1, top + 12, 2, 12);
      F('#ffeab0', x - 3, top + 6, 6, 7);
    }
  });
  for (const x of [-39, 39]) hidGlow(x - cx, top + 10 - cy, 62, '255,206,120', 0.5);
  for (const [x, y] of [[-60, -70], [64, -46], [0, 80]]) hidGlow(x - cx, y - cy, 88, '255,196,110', 0.2);
}
/* 뚜껑문 하나 */
function barberHatch(h, t) {
  const {x, y} = t,
    shake = t.s === 1 && !LOW ? Math.round(Math.sin(G.time * 60)) : 0;
  if (t.s === 2) {
    hidF('#1a100c', x - 24, y - 17, 48, 36);
    hidF('#050305', x - 21, y - 14, 42, 30);
    hidF('#3a2a22', x - 21, y - 14, 42, 5);
    hidF('#241812', x - 21, y - 9, 42, 3);
    for (let i = 0; i < 4; i++) hidF('#2c1c14', x - 4, y - 5 + i * 5, 8, 1); // 아래로 내려가는 사다리
    b.fillStyle = '#8a5c38';
    b.beginPath();
    b.moveTo(x - 24, y - 17);
    b.lineTo(x - 31, y - 33);
    b.lineTo(x + 31, y - 33);
    b.lineTo(x + 24, y - 17);
    b.fill();
    hidF('#b07c50', x - 31, y - 34, 62, 2);
    for (const q of [-12, 0, 12]) hidF('#5a3a24', x + q, y - 32, 1, 14);
    for (const q of [-17, 12]) hidF('#d8a850', x + q, y - 19, 5, 4);
    // 떨어지는 것들: 작아지며 어두워진다
    b.save();
    b.beginPath();
    b.rect(x - 34, y - 70, 68, 86);
    b.clip();
    for (const q of h.D) {
      const k = (G.time - q.t0) / 0.5;
      if (q.x !== x || q.y !== y || k >= 1 || k < 0) continue;
      b.save();
      b.globalAlpha = 1 - k * k;
      b.translate(R(x), R(y + 6 + k * 10));
      b.rotate((q.flip ? -1 : 1) * k * 2.4);
      const z = 1 - k * 0.55;
      b.drawImage(q.flip ? q.s.f : q.s.n, (-q.s.w * z) / 2, -q.s.hgt * z, q.s.w * z, q.s.hgt * z);
      b.restore();
    }
    b.restore();
    hidF('#c89048', x - 24, y - 17, 48, 1);
    hidF('#c89048', x - 24, y + 18, 48, 1);
    hidF('#c89048', x - 24, y - 17, 1, 36);
    hidF('#c89048', x + 23, y - 17, 1, 36);
    return;
  }
  const w = t.s === 1;
  hidF('#2a1a12', x - 24, y - 17, 48, 36);
  hidF(w ? '#a5733f' : '#84583a', x - 22 + shake, y - 15, 44, 32);
  for (const q of [-11, 0, 11]) hidF('#5a3a24', x + q + shake, y - 15, 1, 32);
  for (const q of [-17, 12]) hidF('#d8a850', x + q, y - 17, 5, 3);
  hidF('#d8a850', x - 3, y + 12, 6, 3);
  if (w) {
    // 곧 열린다: 금빛 테가 밝아진다
    const k = 1 - t.t / BB.shake;
    b.globalAlpha = 0.55 + 0.45 * k;
    b.strokeStyle = '#ffe08a';
    b.lineWidth = 2;
    b.strokeRect(R(x) - 26, R(y) - 19, 52, 40);
    b.globalAlpha = 1;
    hidGlow(x, y, 40, '255,214,110', 0.25 + 0.4 * k);
    for (const [a, q] of [[-32, -12], [-34, 2], [30, -12], [32, 2]]) hidF('#ffe08a', x + a, y + q + shake, 2, 7);
  }
  if (t.c > 0) return;
  const s = BBA.chair;
  shadow(x, y + 8, 11);
  b.save();
  b.translate(R(x + shake), R(y + 9));
  if ((w || t.sh > 0) && !LOW) b.rotate(Math.sin(G.time * 40) * (t.sh > 0 ? 0.16 : 0.09));
  b.drawImage(s.n, -s.w / 2 - (s.pad || 0), -s.hgt - (s.pad || 0));
  b.restore();
}
function barberDraw(h) {
  for (const x of [-90, 90]) drawSpr(BBA.pole, x, 10 - HID.barber.hh, false, false, 1);
  for (const t of h.T) if (!t.s) barberHatch(h, t);
  for (const t of h.T) if (t.s) barberHatch(h, t);
  // 쓰러진 이발사가 문으로 끌려간다
  for (const q of h.D) {
    const k = 1 - (q.t0 - G.time) / 0.25;
    if (q.fx === undefined || k >= 1) continue;
    const x = q.fx + (q.x - q.fx) * k * k,
      y = q.fy + (q.y + 6 - q.fy) * k * k;
    shadow(x, y + 2, 13);
    drawSpr(q.s, x, y + 4, q.flip, k < 0.4, 1);
  }
  // 후려친 숫돌띠
  if (h.st && G.time - h.st.t0 < 0.16) {
    const {x0, y0, x, y, t0} = h.st,
      k = (G.time - t0) / 0.16;
    b.save();
    b.globalAlpha = 1 - k * k;
    b.lineCap = 'round';
    for (const [w, c] of [[7, '#2c1a12'], [4, '#8a4f2c'], [1.5, '#d89a60']]) {
      b.strokeStyle = c;
      b.lineWidth = w;
      b.beginPath();
      b.moveTo(x0, y0);
      b.quadraticCurveTo((x0 + x) / 2 + (y - y0) * 0.3 * (1 - k), (y0 + y) / 2 - (x - x0) * 0.3 * (1 - k), x, y);
      b.stroke();
    }
    b.restore();
  }
  // 걷어찬 의자
  for (const q of h.ch) {
    const k = (G.time - q.t0) / 0.35;
    if (k < 1) {
      const x = q.x + Math.cos(q.a) * 180 * k,
        y = q.y + Math.sin(q.a) * 180 * k,
        s = BBA.chair;
      shadow(x, y + 4, 10);
      b.save();
      b.translate(R(x), R(y - 10));
      b.rotate(k * 12);
      b.drawImage(s.n, -s.w / 2, -s.hgt / 2);
      b.restore();
    }
  }
  // 면도칼은 돌며 날아간다
  const f = LOW ? 0 : Math.floor(G.time * 14) % 4;
  for (const q of G.ebul) if (q.rz) q.spr = 'sd_razor' + f;
}
HID.barber = {
  n: '이발소 지하실',
  g: '✂\uFE0E',
  at: 0,
  boss: 'barber',
  trial: true,
  bgm: 'h04',
  hw: 118,
  hh: 176,
  d: '이발소 바닥의 뚜껑문이 차례로 열린다. 이발사가 그 위를 지나게 꾀어 떨어뜨린다. 나도 빠지면 다친다.',
  lede: '문 닫을 시간이 지난 이발소에 불이 켜져 있습니다. 이발사가 빈 의자를 돌려 보입니다. 「마지막 손님이시군요. 금방 끝납니다.」',
  win: '이발소의 불이 꺼졌다',
  end: 'lose',
  start: barberStart,
  step: barberStep,
  foe: barberFoe,
  fell: barberFell,
  ground: barberGround,
  draw: barberDraw,
  light: () => sideDim(96, 270, '10,4,8', 0.62),
  hud: () => _t('이발사를 뚜껑문 위로 꾀어라')
};
