/* ======================= v0.22 바다뱀 · 악몽 · 록 · 밤의 백작 =======================
   그림과 기술을 새로 만든다(사용자 요청: 조선판과 너무 비슷함).
   바다뱀 = 물 위로 솟은 목과 등(1848년 목격 보고) · 악몽 = 유령 말과 올라탄 악령 · 록 = 내려다본 흰 새 · 백작 = 박쥐 날개 망토의 늙은 귀족
   피해 숫자는 그대로: 예고 bdmg(), 탄은 ebul 기본, 장판은 bkZoneDmg(). 새 무적·숨김은 없다. */
class SPX {
  // 배율을 주어 그리는 PX. 좌표는 시안(큰 그림) 기준
  constructor(w, h, k) {
    this.g = new PX(Math.ceil(w * k) + 2, Math.ceil(h * k) + 2);
    this.k = k;
  }
  p(pts, c) {
    this.g.p(pts.map(([x, y]) => [x * this.k + 1, y * this.k + 1]), c);
    return this;
  }
  e(x0, y0, x1, y1, c) {
    const k = this.k;
    this.g.e(((x0 + x1) / 2) * k + 1, ((y0 + y1) / 2) * k + 1, ((x1 - x0) / 2) * k, ((y1 - y0) / 2) * k, c);
    return this;
  }
  r(x, y, w, h, c) {
    const k = this.k;
    this.g.r(Math.round(x * k) + 1, Math.round(y * k) + 1, Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), c);
    return this;
  }
  l(x0, y0, x1, y1, c, t = 1) {
    const k = this.k;
    this.g.l(x0 * k + 1, y0 * k + 1, x1 * k + 1, y1 * k + 1, c, Math.max(1, Math.round(t * k)));
    return this;
  }
  spr(line) {
    const {w, h, m} = this.g,
      a = m.slice();
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (!m[i] && ((x && m[i - 1]) || (x < w - 1 && m[i + 1]) || (y && m[i - w]) || (y < h - 1 && m[i + w]))) a[i] = line;
      }
    this.g.a = a;
    return variants(pxCanvas(this.g));
  }
}
const B4 = {
  // f = 움직임 장면
  imugi: [0, 1].map(f => {
    const c = new SPX(48, 50, 0.86),
      j = f * 2;
    for (let i = 0; i < 11; i++) c.l(15 - i / 2, 4 + i * 4, 5 - i / 2 - (i % 3) * 2 + j, 8 + i * 4, i % 2 ? '#3f8a58' : '#2f6b46', 3);
    c.p([[6, 50], [8, 28], [14, 12], [24, 6], [30, 14], [24, 24], [24, 50]], '#5a584c').p([[6, 50], [8, 28], [14, 12], [17, 10], [13, 28], [12, 50]], '#3d3c34').p([[16, 50], [18, 28], [24, 16], [28, 16], [24, 26], [24, 50]], '#d8cda8');
    for (let y = 22; y < 48; y += 4) c.l(18, y + 2, 25, y, '#a09672');
    c.p([[16, 6], [26, 0], [36, 3], [46, 9], [45, 12], [30, 13], [20, 14]], '#6a6858').p([[16, 6], [26, 0], [36, 3], [30, 5], [20, 9]], '#86836e').p([[30, 13], [44, 12], [40, 18 + j], [28, 18]], '#d8cda8');
    for (let x = 32; x < 44; x += 4) c.p([[x, 12], [x + 2.6, 12], [x + 1.3, 16]], '#fffbe8');
    c.r(28, 4, 4, 4, '#eaff9a').r(30, 4, 1.4, 4, '#101010').r(42, 7, 2, 1, '#101010');
    return c.spr('#14181c');
  }),
  eoduk: [0, 1].map(f => nightmareSpr(f, true)),
  eodukBare: [0, 1].map(f => nightmareSpr(f, false)),
  samdu: [0, 1].map(f => {
    const c = new SPX(130, 78, 0.64),
      A = '#c4bdac',
      Bq = '#efeadc',
      D = '#7a7468',
      L = '#9c9484',
      q = f ? 0.72 : 1,
      up = f ? 9 : 0;
    for (const s of [-1, 1]) {
      const X = x => 65 + s * x * (x > 10 ? q : 1),
        Y = (x, y) => y + (x > 20 ? up * (x / 60) : 0),
        P = l => l.map(([x, y]) => [X(x), Y(x, y)]);
      for (let i = 0; i < 7; i++) c.p(P([[60 - i * 6, 28 + i], [54 - i * 6, 30 + i], [57 - i * 7, 50 - i], [62 - i * 7, 48 - i]]), i % 2 ? L : D);
      c.p(P([[4, 30], [22, 16], [44, 14], [63, 26], [58, 34], [40, 36], [22, 44], [5, 46]]), A).p(P([[4, 30], [22, 16], [44, 14], [56, 21], [40, 22], [22, 26], [5, 38]]), Bq);
    }
    for (const k of [-10, -5, 0, 5, 10]) c.p([[65 + k / 2 - 2, 54], [65 + k / 2 + 3, 54], [65 + k + 4, 74], [65 + k - 3, 74]], k % 10 ? L : D);
    c.p([[57, 24], [73, 24], [74, 48], [65, 60], [56, 48]], Bq).p([[61, 28], [69, 28], [69, 46], [65, 54], [61, 46]], A).e(57, 10, 73, 27, Bq).p([[60, 13], [70, 13], [67, 2], [65, 0], [63, 2]], '#e0aa48').r(64, 4, 2, 7, '#8a5a1a').r(58, 14, 4, 4, '#c23b2a').r(68, 14, 4, 4, '#c23b2a');
    return c.spr('#1a1712');
  }),
  geuseunde: [0, 1].map(f => {
    const c = new SPX(80, 86, 0.74),
      w = f ? -3 : 0;
    for (const s of [-1, 1]) {
      const X = x => 40 + s * x,
        P = l => l.map(([x, y]) => [X(x + (x > 20 ? w : 0)), y]);
      c.p(P([[5, 22], [17, 12], [38, 22], [35, 36], [37, 50], [28, 47], [26, 64], [17, 57], [12, 78], [4, 78]]), '#2c2440').p(P([[5, 22], [17, 12], [38, 22], [20, 24]]), '#443862');
      for (const [x, y] of [[37, 24], [35, 48], [25, 62], [13, 75]]) c.l(X(7), 25, X(x + (x > 20 ? w : 0)), y, '#5a4c80');
      c.r(X(17) - 1, 8, 2, 6, '#b0a4d0');
    }
    c.p([[33, 22], [47, 22], [50, 46], [47, 80], [33, 80], [30, 46]], '#15121e').p([[33, 22], [36, 22], [35, 78], [33, 80], [30, 46]], '#2a2438').p([[38, 22], [43, 22], [41, 36], [39, 36]], '#efe8d4').r(39, 24, 3, 3, '#b02a34');
    for (const y of [40, 46, 52]) c.r(39.5, y, 2, 2, '#a8a2b4');
    c.r(34, 80, 5, 3, '#0a0810').r(42, 80, 5, 3, '#0a0810');
    c.p([[33, 6], [47, 6], [48, 14], [43, 21], [37, 21], [32, 14]], '#e6e3d8').p([[33, 6], [36, 6], [36, 19], [32, 14]], '#aeada6').p([[32, 9], [28, 2], [35, 8]], '#e6e3d8').p([[48, 9], [52, 2], [45, 8]], '#e6e3d8').p([[32, 8], [34, 1], [40, 4], [46, 1], [48, 8], [43, 5], [37, 5]], '#f6f4ee');
    c.r(35, 10, 3, 3, '#ff4a3a').r(42, 10, 3, 3, '#ff4a3a').p([[40, 15], [32, 20], [37, 17.6], [43, 17.6], [48, 20]], '#ffffff').r(37.5, 18.5, 1.4, 3, '#ffffff').r(41.5, 18.5, 1.4, 3, '#ffffff');
    for (const s of [-1, 1]) {
      const x = 40 + s * 11;
      c.e(x - 2, 50, x + 2, 55, '#e6e3d8');
      for (const k of [-1.6, 1.6]) c.l(x + k, 54, x + k + s, 60, '#e6e3d8');
    }
    return c.spr('#0b0912');
  })
};
function nightmareSpr(f, imp) {
  const c = new SPX(82, 66, 0.76),
    j = f ? 1 : -1,
    B = '#332c48',
    L = '#52477a',
    N = '#2a2440';
  for (let i = 0; i < 6; i++) c.l(15, 30 + i, 2 + (i % 3) * 2, 36 + i * 3 + j * 2, i % 2 ? '#a89ed0' : '#6a5f94', 2);
  for (const [x, k] of [[18, -4], [26, 4], [42, -4], [49, 5]]) c.l(x, 42, x + k * j, 52, N, 4).l(x + k * j, 52, x + k * j * 1.6, 59, N, 4).r(x + k * j * 1.6 - 1, 59, 6, 3, '#b0a4d0');
  c.p([[14, 28], [48, 26], [54, 34], [50, 44], [20, 44], [12, 38]], B).p([[16, 28], [46, 26], [49, 31], [18, 34]], L);
  for (let i = 0; i < 5; i++) c.l(24 + i * 5, 35, 23 + i * 5, 42, '#6a5f94');
  c.p([[44, 30], [54, 10], [62, 6], [66, 12], [58, 24], [54, 36]], B).p([[58, 5], [66, 8], [78, 20], [76, 25], [70, 24], [60, 16]], L).p([[58, 7], [59, 0], [64, 6]], B).e(63, 9, 68, 14, '#ffffff').r(74, 20, 2, 2, '#ff8a6a').l(70, 24, 76, 25, '#f4eeda');
  for (let i = 0; i < 9; i++) c.l(57 - i, 6 + i * 3, 47 - i - (i % 3) * 2, 8 + i * 3 + j, i % 2 ? '#a89ed0' : '#dcd8ee', 2);
  if (imp) impArt(c, 0, 0);
  return c.spr('#0d0a14');
}
function impArt(c, x, y) {
  c.e(24 + x, 10 + y, 40 + x, 29 + y, '#7a5042').e(26 + x, 13 + y, 34 + x, 26 + y, '#a06e58').e(27 + x, 2 + y, 41 + x, 15 + y, '#8a5c4a').p([[28 + x, 6 + y], [21 + x, 1 + y], [31 + x, 3 + y]], '#8a5c4a').p([[39 + x, 4 + y], [46 + x, 0 + y], [41 + x, 8 + y]], '#8a5c4a');
  c.r(30 + x, 6 + y, 4, 3, '#ffe08a').r(36 + x, 6 + y, 4, 3, '#ffe08a').r(32 + x, 11 + y, 6, 1, '#1a1014').r(33 + x, 11 + y, 1.4, 2, '#fff').r(37 + x, 11 + y, 1.4, 2, '#fff').l(38 + x, 18 + y, 47 + x, 23 + y, '#8a5c4a', 3).l(28 + x, 26 + y, 38 + x, 29 + y, '#5a382e', 4);
}
for (const id of ['imugi', 'eoduk', 'samdu', 'geuseunde']) ESPR[id] = B4[id][0]; // 도감·이야기·카드 뉴스도 같은 그림
{
  const im = new SPX(30, 32, 0.76);
  impArt(im, -20, 0);
  ESPR.bk_imp = im.spr('#0d0a14');
  const h = new SPX(26, 18, 0.86);
  h.e(1, 2, 25, 34, '#4a483e').e(3, 3, 20, 26, '#6a6858');
  for (let i = -8; i <= 8; i += 4) h.l(13 + i, 4 + Math.abs(i) / 2, 11 + i, 0 + Math.abs(i) / 2, '#3f8a58', 2);
  h.r(0, 16, 26, 2, '#9fd0dc');
  ESPR.bk_hump = h.spr('#14181c');
  const s = new SPX(54, 44, 0.8); // 록이 채 온 배
  s.p([[4, 26], [50, 26], [43, 40], [11, 40]], '#8a5a34').p([[4, 26], [50, 26], [48, 30], [6, 30]], '#c08a54').r(26, 3, 2, 23, '#6a4428').p([[28, 5], [44, 21], [28, 21]], '#e8e0cc').p([[25, 8], [12, 22], [25, 22]], '#c8bfa8').r(14, 33, 3, 3, '#2a1a10').r(24, 33, 3, 3, '#2a1a10').r(34, 33, 3, 3, '#2a1a10');
  ESPR.bk_ship = s.spr('#1a1410');
  const x = new SPX(30, 24, 0.9); // 백작의 흙 상자: 뚜껑이 열려 흙과 붉은 빛이 보인다
  x.p([[2, 9], [28, 9], [26, 23], [4, 23]], '#8a5a3a').p([[2, 9], [28, 9], [27, 12], [3, 12]], '#c08a5a').r(4, 5, 22, 4, '#3a2418').e(6, 3, 24, 9, '#5a3a26').r(9, 4, 3, 2, '#ff5a4a').r(17, 5, 4, 2, '#ff5a4a').r(13, 3, 2, 2, '#ffb0a0').r(9, 14, 12, 1, '#5a3422').r(9, 18, 12, 1, '#5a3422').r(7, 9, 2, 14, '#9aa0ac').r(21, 9, 2, 14, '#9aa0ac');
  ESPR.bk_box = x.spr('#ff5a4a');
}
/* 네 보스 그리기: 두 장을 번갈아. 바다뱀은 몸통 자리(segs)에 등이 솟고, 악몽은 악령이 뛰어내린 동안 말만 */
function drawB4(e) {
  if (BIG[e.kind] && (e.p2 || (G.morph && G.morph.e === e) || !B4[e.kind])) {
    drawBig(e); // v0.26
    return;
  }
  const fl = e.flash > 0,
    f = Math.floor(G.time * ({eoduk: e.act === 'nightGallop' ? 10 : 4, samdu: 5}[e.kind] || 2.4)) % 2;
  if (e.kind === 'imugi') {
    for (let i = e.segs.length - 1; i >= 2; i -= 3) {
      const s = e.segs[i],
        y = s.y + Math.sin(G.time * 3 - i) * 1.5;
      drawSpr(ESPR.bk_hump, s.x, y + 3, false, fl, 1);
    }
    const y = R(e.y + 6);
    drawSpr(B4.imugi[f], e.x, y, e.vx < 0, fl, 1);
    b.fillStyle = 'rgba(159,208,220,0.8)';
    for (let i = -3; i <= 3; i++) b.fillRect(R(e.x + i * 5 - 2), y - 1 + ((i + f) & 1), 4, 1);
    return;
  }
  if (e.kind === 'eoduk') {
    b.fillStyle = 'rgba(0,0,0,0.35)';
    b.beginPath();
    b.ellipse(e.x, e.y + 3, 22 * (e.sc / 2.5), 5, 0, 0, TAU);
    b.fill();
    drawSpr((e.act === 'impLeap' ? B4.eodukBare : B4.eoduk)[f], e.x, e.y + 4, e.vx < 0, fl, e.sc / 2.5);
    return;
  }
  if (e.kind === 'samdu') {
    const s = B4.samdu[f],
      up = G.P.y < e.y; // 머리가 퇴마사 쪽을 본다
    b.fillStyle = 'rgba(0,0,0,0.28)';
    b.beginPath();
    b.ellipse(e.x, e.y + 26, 34 - f * 6, 8, 0, 0, TAU);
    b.fill();
    b.save();
    b.translate(R(e.x), R(e.y - 6));
    if (!up) b.scale(1, -1);
    drawSpr(s, 0, s.hgt / 2, false, fl, 1);
    b.restore();
    return;
  }
  for (const q of G.enemies) {
    if (!q.box || q.dead) continue;
    // 부숴야 할 상자: 붉은 빛과 백작에게 이어지는 핏빛 줄
    b.globalAlpha = 0.3 + Math.sin(G.time * 7) * 0.12;
    b.fillStyle = '#ff3a3a';
    b.beginPath();
    b.ellipse(q.x, q.y - 4, 20, 14, 0, 0, TAU);
    b.fill();
    b.fillStyle = '#ff6a5a';
    b.globalAlpha = 0.8;
    for (let i = 0; i < 12; i++) {
      const t = (i / 12 + G.time * 0.5) % 1;
      b.fillRect(R(q.x + (e.x - q.x) * t), R(q.y - 8 + (e.y - 24 - q.y + 8) * t), 2, 2);
    }
    b.globalAlpha = 1;
  }
  b.fillStyle = 'rgba(0,0,0,0.4)';
  b.beginPath();
  b.ellipse(e.x, e.y + 2, 18, 5, 0, 0, TAU);
  b.fill();
  drawSpr(B4.geuseunde[f], e.x, e.y + 3, e.vx < 0, fl, 1);
}
const B4_KIND = new Set(['imugi', 'eoduk', 'samdu', 'geuseunde']);
/* 땅·물에서 솟는 그림(보이기만 한다) */
const bkRise = (spr, x, y, arrive) =>
  G.fx.push({t: 'runner', spr, x, y: y + 9, vx: 0, vy: -22, wait: Math.max(0, arrive - 0.12), life: 0.5, max: 0.5, sc: 1});

Object.assign(BSK, {
  /* ── 바다뱀 ── */
  humps: {
    label: '등이 줄지어 솟다',
    start(e) {
      e.k = 3;
      e.kt = 0;
      e.da = angTo(e, G.P);
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        // 퇴마사를 지나는 한 줄로 등이 차례차례 솟는다. 줄 사이로 비키면 된다
        const P = G.P,
          a = e.da + (3 - e.k) * 1.05;
        for (let i = 0; i < 7; i++) {
          const q = (i - 3) * 34,
            x = P.x + Math.cos(a) * q,
            y = P.y + Math.sin(a) * q,
            t = 0.8 + i * 0.1;
          warn({x, y, r: 15, t, dmg: bdmg(), col: '#7fc0ff', fx: 'slam'});
          bkRise('bk_hump', x, y, t);
        }
        e.k--;
        e.kt = 0.95;
      }
      return e.k <= 0 && e.kt < -0.6;
    },
    mv: 0.4
  },
  kelp: {
    label: '발을 묶는 해초',
    start(e) {
      const P = G.P;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + rand(),
          d = i ? 52 : 0;
        G.ezones.push({x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d * 0.8, r: 24, life: 4.5, max: 4.5, slow: 1, col: '#2f6b46'});
      }
      e.k = 3;
      e.kt = 0.9;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        // 발이 묶인 사이 물보라를 뿜는다
        const a = angTo(e, G.P);
        for (let i = -2; i <= 2; i++) ebul(e.x, e.y - 14, a + i * 0.24, 80, {col: '#7fc0ff'});
        e.k--;
        e.kt = 0.7;
      }
      return e.k <= 0;
    },
    mv: 0.4
  },
  tailWave: {
    label: '꼬리로 큰 물결',
    start(e) {
      e.k = 4;
      e.kt = 0.5;
      e.sd = rand() < 0.5 ? 1 : -1;
      toast(_t('꼬리가 물을 친다. 물결의 틈으로 빠져나가라'), 'red');
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        // 화면 끝에서 물결 벽이 밀려온다. 틈이 한 곳 있고, 물결마다 방향이 바뀐다
        const P = G.P,
          side = e.k % 2 ? e.sd : -e.sd,
          up = e.k <= 2,
          gap = rnd(-50, 50);
        for (let q = -150; q <= 150; q += 12) {
          if (Math.abs(q - gap) < 26) continue;
          if (up) ebul(P.x + q, P.y - side * 170, side > 0 ? Math.PI / 2 : -Math.PI / 2, 95, {col: '#7fc0ff', life: 4});
          else ebul(P.x - side * 170, P.y + q, side > 0 ? 0 : Math.PI, 95, {col: '#7fc0ff', life: 4});
        }
        G.shake = Math.max(G.shake, 3);
        e.k--;
        e.kt = 1.5;
      }
      return e.k <= 0 && e.kt < 0;
    },
    mv: 0.2
  },

  /* ── 악몽 ── */
  nightGallop: {
    label: '유령 말의 질주',
    start(e) {
      e.k = 3;
      e.ph = 0;
      e.mt = 0;
    },
    tick: (e, dt) =>
      bkPasses(e, dt, {
        len: 230,
        w: 24,
        warnT: 0.75,
        sp: 300,
        runT: 0.75,
        rest: 0.25,
        col: '#8a7ac0',
        dust: '#8a7ac0',
        dropEvery: 0.15,
        // 발굽이 닿은 자리에 푸른 불꽃이 잠깐 남는다
        drop: e2 => G.ezones.push({x: e2.x, y: e2.y, r: 10, life: 1.6, max: 1.6, dmg: bkZoneDmg(), col: '#6a5ac0'})
      }),
    mv: 0
  },
  impLeap: {
    label: '뛰어내리는 악령',
    start(e) {
      e.k = 4;
      e.kt = 0.2;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        const P = G.P,
          x = P.x + (P.moving ? P.dirx * 22 : 0),
          y = P.y + (P.moving ? P.diry * 22 : 0);
        warn({
          x,
          y,
          r: 24,
          t: 0.85,
          dmg: bdmg(),
          col: '#c08a6a',
          fx: 'slam',
          on2: w => {
            for (let i = 0; i < 6; i++) ebul(w.x, w.y, (i / 6) * TAU, 65, {col: '#c08a6a'});
          }
        });
        bkFall('bk_imp', x, y, 0.85, 1);
        e.k--;
        e.kt = 0.8;
      }
      return e.k <= 0 && e.kt < -0.2;
    },
    mv: 0.5
  },
  curtains: {
    label: '침대 휘장',
    start(e) {
      e.k = 0;
      e.kt = 0.3;
      e.cx0 = G.P.x;
      e.cy0 = G.P.y;
      toast(_t('검은 휘장이 양쪽에서 좁혀 온다. 가운데로'), 'red');
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt > 0) return false;
      if (e.k < 5) {
        // 양쪽 휘장이 다섯 번에 걸쳐 가운데로 좁혀 온다. 가운데는 끝까지 비어 있다
        const o = 124 - e.k * 23;
        for (const s of [-1, 1]) bkLine(e.cx0 + s * o, e.cy0 - 190, Math.PI / 2, 380, 24, 0.75, bdmg(), '#7a4ab0');
        e.k++;
        e.kt = e.k < 5 ? 0.6 : 1.0;
        return false;
      }
      if (e.k === 5) {
        // 다 좁혀지면 가운데에 올라앉는다. 이제는 옆으로 비켜야 한다
        warn({x: e.cx0, y: e.cy0, r: 40, t: 1.1, dmg: bdmg(), col: '#c08a6a', fx: 'slam', on2: w => {
          for (let i = 0; i < 12; i++) ebul(w.x, w.y, (i / 12) * TAU, 70, {col: '#8a7ac0'});
        }});
        bkFall('bk_imp', e.cx0, e.cy0, 1.1, 2);
        e.k++;
        e.kt = 1.4;
        return false;
      }
      return true;
    },
    mv: 0.2
  },

  /* ── 록 ── */
  shadowTalon: {
    label: '그림자 뒤의 발톱',
    start(e) {
      e.k = 3;
      e.kt = 0;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        // 날개 그림자가 덮치고, 발톱 자국 세 줄이 긁힌다
        const P = G.P,
          a = rand() * Math.PI,
          nx = -Math.sin(a),
          ny = Math.cos(a);
        for (const o of [-22, 0, 22]) bkLine(P.x + nx * o - Math.cos(a) * 60, P.y + ny * o - Math.sin(a) * 60, a, 120, 9, 0.85 + (o + 22) * 0.004, bdmg(), '#d8cfb8');
        bkRunner('samdu', P.x - Math.cos(a) * 200, P.y - Math.sin(a) * 200, a, 400, 0.9, 0.5, 1);
        e.k--;
        e.kt = 1.0;
      }
      return e.k <= 0 && e.kt < -0.2;
    },
    mv: 0.6
  },
  gust: {
    label: '날갯짓 돌풍',
    start(e) {
      const a = angTo(e, G.P);
      G.wind = {x: Math.cos(a) * 34, y: Math.sin(a) * 34, t: 3};
      e.da = a;
      e.k = 5;
      e.kt = 0.4;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (vrand() < 0.7) particle(G.P.x + vrnd(-90, 90), G.P.y + vrnd(-70, 70), '#e8e2d0', 1, 40);
      if (e.kt <= 0 && e.k > 0) {
        // 바람을 타고 깃이 두 줄씩 날아온다
        const px = -Math.sin(e.da),
          py = Math.cos(e.da);
        for (const o of [-1.5, -0.5, 0.5, 1.5]) {
          const q = o * 38 + (e.k % 2 ? 10 : -10);
          ebul(e.x + px * q, e.y + py * q, e.da, 105, {col: '#efeadc', life: 4});
        }
        e.k--;
        e.kt = 0.55;
      }
      return e.k <= 0;
    },
    mv: 0.15
  },
  wreck: {
    label: '배를 떨어뜨리다',
    start(e) {
      e.k = 2;
      e.kt = 0;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        const x = G.P.x,
          y = G.P.y;
        warn({
          x,
          y,
          r: 44,
          t: 1.35,
          dmg: bdmg(),
          col: '#c08a54',
          fx: 'slam',
          on2: w => {
            for (let i = 0; i < 14; i++) ebul(w.x, w.y, (i / 14) * TAU + 0.2, i % 2 ? 60 : 90, {col: '#c08a54'}); // 부서진 널빤지
          }
        });
        bkFall('bk_ship', x, y + 6, 1.35, 2);
        e.k--;
        e.kt = 1.6;
      }
      return e.k <= 0 && e.kt < 0;
    },
    mv: 0.4
  },

  /* ── 밤의 백작 ── */
  hypnoEye: {
    label: '최면의 눈',
    start(e) {
      e.k = 3.6;
      e.kt = 0.4;
      e.da = angTo(e, G.P);
      toast(_t('그의 눈을 보지 마라'), 'red');
    },
    tick(e, dt) {
      const P = G.P,
        dx = e.x - P.x,
        dy = e.y - P.y,
        d = Math.hypot(dx, dy) || 1;
      e.k -= dt;
      e.kt -= dt;
      e.da += 0.9 * dt;
      if ((P.dirx * dx + P.diry * dy) / d > 0.35) P.slowT = Math.max(P.slowT || 0, 0.25); // 백작 쪽을 보면 발이 느려진다
      if (e.kt <= 0) {
        e.kt = 0.22;
        for (let i = 0; i < 3; i++) ebul(e.x, e.y - 40, e.da + (i / 3) * TAU, 70, {col: '#ff5a4a'}); // 소용돌이 세 갈래
      }
      return e.k <= 0;
    },
    mv: 0
  },
  soilBox: {
    label: '고향의 흙 상자',
    start(e) {
      const P = G.P,
        a0 = rand() * TAU;
      b4BoxOff();
      e.boxes = [];
      for (let i = 0; i < 2; i++) {
        const a = a0 + i * Math.PI,
          q = spawnEnemy('kkeomeok', P.x + Math.cos(a) * 62, P.y + Math.sin(a) * 48, {novr: 1, spr: 'bk_box', box: 1, sc: 1, r: 9, heavy: 1, fly: 0});
        q.ai = null;
        q.spd = 0;
        q.hp = q.maxHp = Math.max(q.maxHp * 5, playerDps() * 0.7);
        e.boxes.push(q);
      }
      e.k = 5;
      toast(_t('흙 상자를 부숴라. 그대로 두면 백작이 기운을 되찾는다'), 'red');
    },
    tick(e, dt) {
      e.k -= dt;
      const L = (e.boxes || []).filter(q => !q.dead);
      if (!L.length) return true;
      for (const q of L) {
        q.kx = q.ky = 0;
        if (vrand() < 0.35) particle(q.x + (e.x - q.x) * vrand(), q.y + (e.y - q.y) * vrand() - 8, '#c23b4a', 1, 14, 0.4);
      }
      if (e.k > 0) return false;
      for (const q of L) {
        e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.03); // 상자 하나에 체력 3%
        q.dead = true;
        particle(q.x, q.y, '#c23b4a', 12, 50, 0.5);
      }
      return true;
    },
    mv: 0.4
  },
  wingSweep: {
    label: '박쥐 날개 휩쓸기',
    start(e) {
      b4BoxOff();
      e.k = 0;
      e.kt = 0.4;
      e.da = angTo(e, G.P);
      e.sd = rand() < 0.5 ? 1 : -1;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt > 0) return false;
      if (e.k >= 26) return true;
      if (e.k === 13) e.sd = -e.sd; // 되돌아 휩쓴다
      const i = e.k % 13;
      bkLine(e.x, e.y - 8, e.da + e.sd * (i - 6) * 0.24, 230, 24, 0.7, bdmg(), '#8a5ac0');
      if (i % 4 === 0) ebul(e.x, e.y - 20, angTo(e, G.P) + rnd(-0.2, 0.2), 130, {col: '#5a3a6a', life: 3, spr: 'bk_bat'});
      e.k++;
      e.kt = e.k === 13 ? 0.9 : e.k === 26 ? 0.9 : 0.11;
      return false;
    },
    mv: 0
  }
});
function b4BoxOff() {
  for (const q of G.enemies) if (q.box) q.dead = true;
}
/* 악몽: 「열쇠 구멍」으로 줄어든 채 넘어가는 일을 막는다 */
for (const k of ['nightGallop', 'impLeap', 'curtains']) {
  const s0 = BSK[k].start;
  BSK[k].start = e => {
    bkWispOff(e);
    s0(e);
  };
}
Object.assign(BOSS, {
  imugi: {skills: ['straightPass', 'rearStrike', 'humps', 'kelp'], ults: [{n: '꼬리로 큰 물결', sk: 'tailWave'}]},
  eoduk: {skills: ['pressDown', 'keyhole', 'nightGallop', 'impLeap'], ults: [{n: '침대 휘장', sk: 'curtains'}]},
  samdu: {skills: ['boulderDrop', 'shadowTalon', 'gust', 'wreck'], ults: [{n: '짝이 온다', sk: 'mate'}]},
  geuseunde: {skills: ['nightChildren', 'batSwarm', 'mist', 'wallCrawl', 'hypnoEye', 'soilBox'], ults: [{n: '박쥐 날개 휩쓸기', sk: 'wingSweep'}], thr: [0.7, 0.4, 0.15]}
});
/* 아무도 쓰지 않게 된 조선판 기술 */
for (const k of ['coil', 'ascend', 'gazeGrow', 'blackout', 'dive', 'grow', 'eclipse']) delete BSK[k];
