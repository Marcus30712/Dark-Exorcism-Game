/* ======================= v0.26 보스 2페이즈 =======================
   막 보스의 체력이 50%가 되면 1.5초 동안 서로 멈추고 모습이 바뀐다(G.morph). 기술 둘이 빠지고 둘이 들어오며, 25% 필살기도 바뀐다.
   체력·피해 숫자는 그대로: 예고 bdmg(), 탄은 ebul 기본, 장판은 bkZoneDmg(). 새 무적·숨김은 없다. 「쉬움」은 새 기술의 예고가 1.3배 길다.
   그림: BIG[id] = {p1: [두 장면], p2: [두 장면]} (모두 오른쪽을 본다) */
const MORPH_T = 1.5;
const p2t = t => t * (G.diff === 'easy' ? 1.3 : 1);
/* 시안은 5칸 위로 삐져나오므로 그만큼 내려 그린다 */
class P2X {
  constructor(w, h, k, dy) {
    this.c = new SPX(w, h + dy, k);
    this.d = dy;
  }
  p(a, f) {
    this.c.p(a.map(([x, y]) => [x, y + this.d]), f);
    return this;
  }
  e(a, y0, d, y1, f) {
    this.c.e(a, y0 + this.d, d, y1 + this.d, f);
    return this;
  }
  r(x, y, w, h, f) {
    this.c.r(x, y + this.d, w, h, f);
    return this;
  }
  l(a, y0, d, y1, f, t) {
    this.c.l(a, y0 + this.d, d, y1 + this.d, f, t);
    return this;
  }
}
const bigArt = (w, h, k, dy, fn) =>
  [0, 1].map(f => {
    const c = new P2X(w, h, k, dy);
    return c.c.spr(fn(c, f));
  });
const BIG = {
  /* ── 하이드 씨: 굽은 작은 신사 → 옷을 찢고 부풀어 오른 괴물(소설의 창백한 살과 털 난 손) ── */
  dokchief: {
    p1: bigArt(54, 62, 0.8, 0, (c, f) => {
      const A = '#cbb6a0',
        D = '#8f7a68',
        K = '#2c2834',
        N = '#1c1a24',
        j = f ? 2 : 0;
      c.l(44, 30, 49 - j, 60, '#6a4a2a', 2).r(42, 28, 5, 3, '#c9a24a'); // 지팡이
      c.p([[20, 46], [26, 46], [25 - j, 59], [18 - j, 59]], '#4a4038').p([[29, 46], [35, 46], [36 + j, 59], [29 + j, 59]], '#3a322c').r(17 - j, 58, 10, 3, '#120e12').r(29 + j, 58, 10, 3, '#120e12');
      c.p([[12, 30], [18, 20], [30, 17], [38, 24], [40, 44], [36, 50], [18, 50], [10, 46]], K).p([[12, 30], [18, 20], [22, 19], [18, 50], [10, 46]], N).p([[10, 44], [18, 48], [12, 56], [8, 54]], N); // 굽은 등과 외투 자락
      c.p([[16, 22], [30, 18], [38, 25], [40, 32], [28, 30], [14, 33]], '#3e3848'); // 어깨 망토
      c.p([[31, 28], [37, 28], [36, 44], [31, 44]], '#8a2a34').p([[31, 27], [37, 27], [35, 33]], '#efe6d2').r(33, 35, 1.6, 1.6, '#e0b048').r(33, 39, 1.6, 1.6, '#e0b048');
      c.l(34, 31, 44, 31, K, 5).e(42, 27, 48, 34, A).l(44, 29, 47, 29, '#3a2a22', 1); // 털 난 손
      c.p([[24, 12], [38, 11], [41, 18], [38, 26], [28, 27], [24, 22]], A).p([[24, 12], [28, 12], [28, 26], [24, 22]], D).p([[24, 12], [27, 12], [28, 24], [25, 22]], '#3a2a22');
      c.l(32, 15, 36, 17, '#3a2a22', 1.6).l(38, 16, 41, 15, '#3a2a22', 1.4).r(33, 17, 3, 2, '#fff0a0').r(38, 17, 2, 2, '#fff0a0').r(34, 17, 1, 2, '#a01818').r(39, 17, 1, 2, '#a01818').p([[37, 18], [41, 21], [37, 21]], D).p([[31, 22], [39, 21], [37, 25], [33, 25]], '#2a0c10').r(33, 22, 5, 1.2, '#fff6e0');
      c.p([[20, 10], [42, 9], [42, 12], [20, 13]], '#15131a').p([[24, -1], [38, -2], [38, 10], [25, 10]], '#26222f').r(25, 7, 13, 2, '#8a2430').l(27, 0, 27, 6, '#4a4456', 1.4); // 실크해트
      return '#0c0a0e';
    }),
    p2: bigArt(84, 84, 0.8, 5, (c, f) => {
      const A = '#cbb6a0',
        D = '#8f7a68',
        K = '#2c2834',
        KL = '#4a4456',
        H = '#3a2a22',
        q0 = f ? -3 : 0;
      c.p([[28, 60], [36, 60], [34, 80], [24, 80]], '#4a4038').p([[44, 60], [52, 60], [58, 80], [48, 80]], '#3a322c').r(21, 78, 14, 4, '#1a1416').r(47, 78, 14, 4, '#1a1416');
      c.p([[14, 38], [20, 20], [36, 10], [54, 18], [62, 34], [56, 64], [24, 64]], K).p([[14, 38], [20, 20], [36, 10], [30, 26], [26, 64], [24, 64]], '#1c1a24').p([[36, 10], [54, 18], [58, 26], [42, 20]], KL).p([[24, 60], [18, 82], [28, 72]], K).p([[56, 60], [66, 82], [52, 72]], K).p([[40, 30], [52, 30], [50, 58], [42, 58]], '#8a2a34').p([[42, 28], [52, 28], [50, 40], [46, 36]], '#efe6d2');
      for (const y of [42, 48, 54]) c.r(45, y, 2, 2, '#e0b048');
      for (const [x, y] of [[20, 30], [24, 50], [54, 46]]) c.p([[x, y], [x + 7, y + 2], [x + 3, y + 8]], A);
      for (const s of [-1, 1]) {
        const X = x => 40 + s * x,
          o = s < 0 ? q0 : -q0 / 2,
          C = s < 0 ? D : A;
        c.p([[X(20), 24], [X(28), 28], [X(32), 46], [X(22), 46]], s < 0 ? '#1c1a24' : K).p([[X(22), 44], [X(32), 44], [X(30), 50], [X(26), 46]], KL).p([[X(23), 46], [X(31), 46], [X(34), 64 + o], [X(24), 64 + o]], C);
        for (const [a, y] of [[25, 50], [29, 54], [27, 59], [31, 60], [24, 57]]) c.l(X(a), y, X(a + 1), y + 4, H, 1.4);
        c.e(Math.min(X(22), X(37)), 60 + o, Math.max(X(22), X(37)), 74 + o, C).l(X(26), 62 + o, X(32), 61 + o, H, 2);
        for (const q of [24, 28, 32, 36]) c.l(X(q), 71 + o, X(q + 1), 80 + o, C, 2.4).l(X(q + 1), 79 + o, X(q + 1), 83 + o, '#3a2c28', 1.6);
      }
      c.p([[36, 8], [54, 6], [62, 16], [60, 28], [48, 34], [38, 26]], A).p([[36, 8], [42, 8], [42, 30], [38, 26]], D).p([[34, 14], [36, 2], [46, -2], [60, 2], [62, 8], [50, 7], [42, 10], [40, 22], [36, 24]], H).l(48, 13, 54, 15, H, 2).l(57, 15, 61, 13, H, 2);
      c.r(49, 16, 4, 3, '#fff0a0').r(57, 16, 3, 3, '#fff0a0').r(51, 17, 1.6, 2, '#a01818').r(58, 17, 1.6, 2, '#a01818').p([[54, 18], [57, 23], [53, 23]], D).p([[46, 25], [60, 24], [58, 30 - q0 / 2], [48, 31 - q0 / 2]], '#2a0c10');
      for (const x of [47, 51, 55]) c.p([[x, 25], [x + 2.6, 25], [x + 1.3, 29]], '#fff6e0');
      c.r(38, 28, 14, 3, '#b8b0a0');
      return '#100c0e';
    })
  },
  /* ── 흡혈 귀부인 → 머리칼이 솟구친 핏빛 원혼 ── */
  gumiho: {
    p1: bigArt(56, 66, 0.8, 0, (c, f) => {
      const S = '#f0e4dc',
        R1 = '#8a1c28',
        R2 = '#5c1020',
        j = f ? 1.5 : 0;
      c.p([[19, 6], [36, 6], [40, 18], [42, 38 + j], [36, 44], [34, 24], [21, 24], [18, 44], [12, 38 - j], [15, 18]], '#1a1018'); // 긴 머리
      c.p([[22, 34], [34, 34], [44, 52], [50 + j, 64], [6 - j, 64], [12, 52]], R1).p([[22, 34], [26, 34], [20, 64], [6 - j, 64], [12, 52]], R2).p([[27, 38], [31, 38], [35, 64], [24, 64]], '#b8343e');
      for (let i = 0; i < 6; i++) c.e(6 + i * 7.4, 61, 13 + i * 7.4, 66, i % 2 ? '#d8c8c0' : '#b8a8a4'); // 치마 끝 레이스
      c.p([[21, 24], [35, 24], [34, 36], [22, 36]], R1).p([[21, 24], [24, 24], [25, 36], [22, 36]], R2).p([[24, 22], [32, 22], [30, 28], [26, 28]], S).r(27, 24, 2, 2, '#e0b048').l(28, 29, 28, 35, '#d84a54', 1);
      for (const s of [-1, 1]) {
        const X = x => 28 + s * x;
        c.e(Math.min(X(6), X(12)), 23, Math.max(X(6), X(12)), 31, R1).l(X(10), 29, X(12), 38, R1, 3.4).l(X(12), 38, X(5), 43, S, 2.6).r(Math.min(X(10), X(14)), 37, 4, 2, '#d8c8c0');
      }
      c.e(24, 40, 32, 45, S).p([[24, 42], [27, 38], [30, 41]], '#c23b4a').p([[27, 38], [31, 36], [32, 40]], '#8a1c28'); // 붉은 꽃
      c.e(20, 6, 36, 24, S).p([[20, 14], [22, 7], [24, 22], [21, 20]], '#c8b4b0').p([[19, 13], [21, 5], [28, 3], [36, 6], [37, 14], [32, 9], [26, 9], [22, 14]], '#1a1018');
      c.r(23, 14, 4, 2.6, '#fff').r(30, 14, 4, 2.6, '#fff').r(24.6, 14, 2, 2.6, '#c01828').r(31.6, 14, 2, 2.6, '#c01828').l(22, 12.6, 27, 12.6, '#1a1018', 1).l(30, 12.6, 35, 12.6, '#1a1018', 1).r(26, 20, 5, 1.6, '#a01828').r(26, 21.4, 1.2, 1.6, '#fff').r(30, 21.4, 1.2, 1.6, '#fff');
      return '#0e080c';
    }),
    beast: bigArt(66, 36, 0.8, 0, (c, f) => {
      const A = '#2c2438',
        L = '#52466a',
        j = f ? 4 : -3;
      for (const [x, k] of [[14, -1], [20, 1], [40, -1], [46, 1]]) c.l(x, 22, x + k * j, 30, A, 4).l(x + k * j, 30, x + k * j * 1.7, 34, A, 3);
      c.l(10, 16, 2, 8 + j / 2, A, 3).l(2, 8 + j / 2, 6, 3 + j / 2, A, 2.4);
      c.p([[8, 14], [22, 9], [44, 11], [52, 17], [46, 26], [16, 26], [8, 22]], A).p([[9, 14], [22, 9], [44, 11], [48, 14], [22, 14]], L);
      c.p([[42, 12], [46, 4], [48, 9], [54, 8], [57, 2], [59, 10], [64, 16], [62, 21], [52, 24], [44, 20]], A).p([[46, 10], [54, 9], [58, 12], [50, 13]], L).r(52, 13, 3, 2, '#ff4a5a').r(58, 13, 3, 2, '#ff4a5a').p([[54, 18], [63, 17], [60, 22], [55, 22]], '#4a0814').r(55, 18, 1.4, 3, '#fff').r(60, 18, 1.4, 3, '#fff');
      return '#0a0610';
    }),
    p2: bigArt(84, 84, 0.8, 5, (c, f) => {
      for (let i = 0; i < 9; i++) {
        const a = -2.7 + i * 0.27 + (f ? (i % 2 ? 0.09 : -0.09) : 0);
        for (let q = 0; q < 3; q++) c.l(39 + q, 18, 40 + Math.cos(a) * (26 + (i % 3) * 5) + q, 20 + Math.sin(a) * (20 + (i % 2) * 4), '#2a1526', 2.4);
      }
      const w = f ? 2 : 0;
      c.p([[30, 28], [50, 28], [56, 44], [62 + w, 72], [54, 66], [50 - w, 78], [44, 68], [38 + w, 80], [33, 68], [26 - w, 76], [24, 64], [18 - w, 70], [24, 44]], '#a01c2c').p([[30, 28], [36, 28], [32, 66], [26 - w, 76], [24, 64], [18 - w, 70], [24, 44]], '#6a0f20').p([[36, 34], [44, 34], [42, 56], [38, 56]], '#d84a54');
      for (const s of [-1, 1]) {
        const X = x => 40 + s * x,
          o = f ? -3 : 0;
        c.l(X(9), 32, X(24), 26 + o, '#e8dcd4', 4).l(X(24), 26 + o, X(29), 36 + o, '#e8dcd4', 3);
        for (const q of [25, 29, 33]) c.l(X(q - 1), 36 + o, X(q + 1), 46 + o, '#f8f0e8', 1.6);
      }
      c.e(32, 10, 48, 28, '#f0e6de').p([[32, 18], [36, 12], [35, 27], [33, 24]], '#c8b8b4').r(34, 16, 4, 4, '#1a0508').r(42, 16, 4, 4, '#1a0508').r(35, 17, 2, 2, '#ff3a3a').r(43, 17, 2, 2, '#ff3a3a').p([[35, 22], [46, 22], [44, 27 + w], [37, 27 + w]], '#4a0810').p([[36, 22], [38, 22], [37, 26]], '#fff').p([[43, 22], [45, 22], [44, 26]], '#fff').l(37, 27, 36, 32, '#c01828', 1);
      return '#1c0810';
    })
  },
  /* ── 폭풍 사냥꾼 → 뿔 돋은 해골 기수와 뼈만 남은 말 ── */
  gangcheol: {
    p1: bigArt(78, 72, 0.8, 0, (c, f) => {
      const B = '#33344a',
        L = '#54587a',
        N = '#22233a',
        j = f ? 1 : -1;
      for (const [x, k] of [[18, -4], [26, 4], [44, -4], [51, 5]]) c.l(x, 50, x + k * j, 60, N, 4).l(x + k * j, 60, x + k * j * 1.6, 68, N, 3.4).r(x + k * j * 1.6 - 1, 67, 6, 3, '#8a90a8');
      for (let i = 0; i < 5; i++) c.l(14, 40 + i, 2 + (i % 3) * 2, 45 + i * 4 + j, i % 2 ? '#4a4e70' : '#22233a', 2);
      c.p([[13, 38], [48, 35], [55, 43], [50, 53], [20, 53], [11, 47]], B).p([[14, 38], [47, 35], [50, 40], [18, 43]], L);
      c.p([[45, 39], [54, 21], [61, 16], [66, 21], [59, 34], [55, 46]], B).p([[58, 15], [66, 17], [77, 29], [75, 34], [69, 33], [60, 25]], L).p([[58, 17], [59, 10], [64, 16]], B).r(64, 20, 3, 3, '#ff5a3a').r(73, 29, 2, 2, '#ffb08a').l(62, 28, 74, 31, '#8a6a3a', 1).l(62, 28, 46, 35, '#8a6a3a', 1);
      for (let i = 0; i < 8; i++) c.l(57 - i, 17 + i * 3, 48 - i - (i % 3) * 2, 18 + i * 3 + j, i % 2 ? '#6a6e92' : '#22233a', 2);
      // 기수: 챙 넓은 모자, 바람에 날리는 녹색 외투, 사냥 나팔
      c.p([[28, 40], [36, 40], [38, 52], [32, 54]], '#3a2a22').p([[27, 18], [40, 18], [43, 40], [26, 41]], '#2f5442').p([[27, 18], [31, 18], [30, 41], [26, 41]], '#1e382c').p([[27, 19], [15, 24], [3, 36 + j * 2], [10, 38], [6, 46 + j * 2], [26, 40]], '#264838').p([[27, 19], [15, 24], [3, 36 + j * 2], [18, 30]], '#3a6a52');
      c.r(28, 32, 14, 2, '#8a6a3a').r(34, 31.4, 3, 3, '#e0b048').l(38, 22, 48, 26, '#2f5442', 4).e(46, 23, 50, 28, '#c8a890');
      c.p([[48, 26], [55, 23], [62, 12], [57, 9], [53, 19], [47, 22]], '#d8b060').p([[57, 9], [62, 12], [64, 6]], '#f0d890');
      c.e(28, 7, 40, 20, '#c8a890').p([[28, 14], [40, 14], [38, 23], [34, 26], [30, 22]], '#5a4034').r(32, 11, 3, 2, '#ff4a3a').r(37, 11, 3, 2, '#ff4a3a').p([[21, 9], [46, 7], [45, 10], [22, 12]], '#1a1a24').p([[27, 0], [38, -1], [40, 8], [27, 9]], '#2a2a3a').r(27, 6, 13, 2, '#6a2a2a').p([[27, 6], [18, -1], [22, 6]], '#e8e0d0');
      return '#0b0c16';
    }),
    p2: bigArt(84, 84, 0.8, 5, (c, f) => {
      const B = '#cfe0e8',
        D = '#7a94a8',
        s0 = f ? -1 : 1;
      for (const [x, k0] of [[20, -5], [28, 3], [46, -3], [54, 6]]) {
        const k = k0 * s0;
        c.l(x, 58, x + k, 68, D, 3).l(x + k, 68, x + k * 1.5, 78, B, 2.4).r(x + k * 1.5 - 1, 77, 5, 3, '#5ac8ff');
      }
      c.p([[14, 46], [52, 44], [58, 52], [52, 60], [20, 60]], '#223044');
      for (let i = 0; i < 8; i++) c.l(20 + i * 4.4, 46, 18 + i * 4.4, 59, B, 1.4);
      c.l(14, 46, 54, 44, B, 2.4).l(52, 46, 62, 30, B, 5).p([[58, 26], [66, 26], [80, 38], [77, 43], [68, 42], [60, 34]], B).r(65, 30, 4, 4, '#0c1420').r(66, 31, 2, 2, '#5ac8ff').l(70, 41, 77, 42, '#0c1420', 1);
      for (let i = 0; i < 7; i++) c.l(60 - i, 28 + i * 3, 50 - i - ((i + f) % 3) * 3, 25 + i * 3, i % 2 ? '#5ac8ff' : '#b8f0ff', 2);
      for (let i = 0; i < 5; i++) c.l(14, 48, 2 + ((i + f) % 3) * 2, 50 + i * 4, i % 2 ? '#5ac8ff' : '#b8f0ff', 2);
      c.p([[26, 46], [28, 24], [42, 24], [46, 46]], '#1c2838').p([[28, 26], [16, 34], [10, 54 - f * 4], [24, 46]], '#2a3c54');
      for (const y of [29, 34, 39]) c.l(30, y, 41, y, B, 1.4);
      c.e(29, 9, 42, 23, B).r(32, 14, 3, 4, '#0c1420').r(37, 14, 3, 4, '#0c1420').r(33, 15, 1.4, 2, '#8fe8ff').r(38, 15, 1.4, 2, '#8fe8ff').r(32, 20, 8, 1, '#0c1420');
      for (const s of [-1, 1]) {
        const x = 35.5 + s * 5;
        c.l(x, 10, x + s * 8, 1, '#e8dcc0', 2).l(x + s * 4, 6, x + s * 12, 6, '#e8dcc0', 1.6).l(x + s * 7, 2, x + s * 13, -1, '#e8dcc0', 1.6);
      }
      c.l(44, 30, 58, 14, B, 2.4).p([[58, 14], [70, 2], [64, 12], [72, 10], [60, 24], [63, 15]], f ? '#ffffff' : '#fff8b0');
      return '#0a1018';
    })
  },
  /* ── 바다뱀 → 살이 찢기고 지느러미를 편 채 입을 벌린 바다뱀 ── */
  imugi: {
    p1: B4.imugi,
    p2: bigArt(80, 82, 0.8, 5, (c, f) => {
      const A = '#7a3a34',
        D = '#4a2224',
        L = '#a85a48',
        j = f ? 3 : 0;
      for (let i = 0; i < 6; i++) c.p([[22, 20 + i * 8], [4 - (i % 2) * 4 + j, 14 + i * 9 - j], [20, 28 + i * 8]], i % 2 ? '#d8603a' : '#b03a30').l(22, 22 + i * 8, 6 + j, 16 + i * 9 - j, '#ffb070', 1);
      c.p([[16, 78], [18, 44], [24, 22], [38, 12], [46, 24], [38, 40], [38, 78]], A).p([[16, 78], [18, 44], [24, 22], [28, 18], [24, 44], [24, 78]], D).p([[28, 78], [30, 46], [40, 28], [44, 28], [38, 42], [38, 78]], '#e8d8a8');
      for (let y = 36; y < 76; y += 5) c.l(30, y + 2, 38, y, '#b09a70');
      for (const [x, y] of [[21, 50], [24, 62], [22, 70]]) c.p([[x, y], [x + 5, y + 2], [x + 3, y + 6], [x - 1, y + 4]], '#ff8a5a');
      c.p([[28, 16], [44, 4], [62, 2], [76, 8], [74, 14], [56, 16], [44, 22]], L).p([[28, 16], [44, 4], [56, 3], [46, 10], [36, 18]], '#c87a60').p([[44, 24], [58, 26 - j], [72, 34 - j], [70, 40 - j], [54, 38], [40, 32]], L).p([[46, 20], [72, 14], [69, 34 - j], [48, 26]], '#3a0a10').p([[52, 24], [64, 24], [70, 30 - j], [58, 28]], '#d84a5a');
      for (let x = 52; x < 74; x += 4) c.p([[x, 15], [x + 3, 15], [x + 1.5, 22]], '#fff8e0');
      for (let x = 52; x < 70; x += 4) c.p([[x, 33 - j - (70 - x) * 0.25], [x + 3, 33 - j - (67 - x) * 0.25], [x + 1.5, 26 - j - (70 - x) * 0.2]], '#fff8e0');
      c.r(52, 6, 5, 5, '#ffe040').r(54, 6, 1.6, 5, '#300').p([[40, 8], [34, -2], [46, 5]], '#d8603a').p([[48, 5], [46, -4], [54, 3]], '#d8603a');
      return '#140808';
    })
  },
  /* ── 악몽 → 말과 악령이 한 몸이 된 불타는 악몽 ── */
  eoduk: {
    p1: B4.eoduk,
    p2: bigArt(90, 84, 0.8, 5, (c, f) => {
      const Bk = '#1c1424',
        s0 = f ? -1 : 1,
        t = f ? 2 : 0;
      for (const [x, k0] of [[20, -4], [28, 4], [48, -3], [56, 6]]) {
        const k = k0 * s0;
        c.l(x, 54, x + k, 66, Bk, 5).l(x + k, 66, x + k * 1.6, 76, Bk, 4).p([[x + k * 1.6 - 2, 78], [x + k * 1.6 + 1, 70 - t], [x + k * 1.6 + 6, 78]], '#c05aff');
      }
      c.p([[14, 36], [50, 32], [60, 44], [54, 58], [20, 58], [10, 48]], Bk).p([[16, 37], [48, 33], [52, 39], [18, 43]], '#4a2a5a');
      c.p([[48, 38], [56, 16], [64, 10], [70, 16], [62, 32], [58, 46]], Bk).p([[60, 8], [70, 10], [84, 26], [81, 33], [72, 31], [62, 20]], '#d8d0e4').p([[62, 20], [72, 31], [81, 33], [80, 30], [70, 26]], '#9a90b0').e(66, 12, 73, 20, '#0a0610').e(68, 14, 72, 18, '#ff5aff').r(79, 26, 2, 2, '#0a0610');
      for (let i = 0; i < 4; i++) c.r(72 + i * 2.4, 30 + i * 0.6, 1.4, 3, '#fff');
      for (let i = 0; i < 10; i++) c.p([[58 - i * 1.6, 10 + i * 3], [44 - i * 2 - ((i + f) % 3) * 4, 2 + i * 3.4], [54 - i * 1.6, 16 + i * 3]], i % 2 ? '#c05aff' : '#ff9aff');
      for (let i = 0; i < 6; i++) c.p([[14, 38 + i], [-2 + ((i + f) % 3) * 3, 30 + i * 6], [14, 44 + i]], i % 2 ? '#c05aff' : '#7a3aba');
      c.p([[22, 58], [26, 42], [34, 36], [44, 40], [48, 56]], '#6a3a4a').e(26, 38, 46, 56, '#8a5060').p([[28, 42], [20, 32], [33, 38]], '#8a5060').p([[42, 39], [50, 29], [46, 43]], '#8a5060').r(30, 43, 5, 4, '#ffe060').r(39, 43, 5, 4, '#ffe060').r(32, 44, 1.6, 3, '#200').r(40, 44, 1.6, 3, '#200').p([[30, 49], [44, 49], [41, 55 + t], [33, 55 + t]], '#20040c');
      for (const x of [31, 35, 39, 42]) c.p([[x, 49], [x + 2, 49], [x + 1, 52]], '#fff');
      return '#07040a';
    })
  }
};
for (const id of ['dokchief', 'gumiho', 'gangcheol']) {
  B4_KIND.add(id);
  ESPR[id] = BIG[id].p1[0]; // 도감·도움말도 같은 그림
}
/* 달리는 그림 가운데 오른쪽을 보는 것(나머지는 왼쪽) */
const RUN_RIGHT = new Set(['bk_rider', 'bk_mare', 'bk_maw']);
ESPR.bk_rider = BIG.gangcheol.p2[1];
ESPR.bk_mare = BIG.eoduk.p2[1];
ESPR.bk_maw = BIG.imugi.p2[0];
{
  const w = new SPX(30, 24, 0.86); // 뜯어낸 벽돌 벽
  w.p([[2, 6], [10, 1], [22, 3], [29, 9], [26, 21], [14, 23], [3, 18]], '#9a4a38');
  for (const [x, y, n] of [[4, 6, 7], [13, 6, 7], [22, 7, 5], [8, 12, 7], [17, 12, 8], [5, 17, 6], [13, 17, 8]]) w.r(x, y, n, 3.4, (x + y) % 2 ? '#b8604a' : '#a8523e');
  for (const y of [10, 15, 20]) w.l(4, y, 26, y, '#d8c8b0', 1);
  ESPR.bk_wall = w.spr('#2a120c');
  const h = new SPX(28, 22, 0.9); // 성난 바다뱀의 등
  for (let i = -8; i <= 8; i += 4) h.p([[12 + i, 9 + Math.abs(i) / 2], [10 + i, 0 + Math.abs(i) / 2], [17 + i, 8 + Math.abs(i) / 2]], i % 8 ? '#d8603a' : '#b03a30');
  h.e(1, 6, 27, 38, '#4a2224').e(3, 7, 22, 30, '#7a3a34').r(8, 12, 3, 2, '#ff8a5a').r(16, 14, 3, 2, '#ff8a5a').r(0, 20, 28, 2, '#9fd0dc');
  ESPR.bk_hump2 = h.spr('#140808');
  const y = new SPX(22, 14, 0.9); // 어둠 속의 눈
  y.p([[1, 7], [7, 1], [15, 1], [21, 7], [15, 13], [7, 13]], '#f0e0ff').e(7, 2, 15, 12, '#c05aff').r(10, 3, 2.4, 8, '#14061e').r(8, 4, 2, 2, '#fff');
  ESPR.bk_eye = y.spr('#1a0a24');
}

/* ======================= 변신 ======================= */
/* v0.30 단계가 바뀌는 체력과, 단계마다 1초에 깎일 수 있는 최대 체력(BOSS_CAP의 몇 배인지는 bossCap).
   v0.29까지는 필살기가 끝나기를 기다리는 사이 체력이 계속 깎여 3단계가 1~3초 만에 끝났다 */
const PHASE_AT = [0.7, 0.4],
  PHASE_CAP = [BOSS_CAP, 0.04, 0.03];
const bossCap = e => (e.side ? e.cap || SIDE_CAP : e.mid ? (e.p2 ? 0.06 : MID_CAP) : PHASE_CAP[e.p2 || 0]);
/* v0.28 다음 모습과 그때의 체력. e.p2 = 지금까지 변신한 횟수(0·1·2). 3단계 표가 없으면 50%에 한 번 */
function phaseNext(e) {
  const D = e.def,
    n = e.p2 || 0;
  if (!D.p2 || (e.mid && !D.midP2)) return null; // v0.47 중간 보스 열은 변신한다. 막 보스가 중간 보스로 나오면 그대로
  if (!n) return {to: D.p2, at: D.p3 ? PHASE_AT[0] : 0.5};
  return n === 1 && D.p3 ? {to: D.p3, at: PHASE_AT[1]} : null;
}
const phaseNow = e => (e.p2 ? (e.p2 === 2 ? e.def.p3 : e.def.p2) : null);
function phase2Start(e) {
  const N = phaseNext(e);
  if (e.def.p3) e.ults = e.ults.filter(u => u <= N.at); // 건너뛴 단계의 필살기가 쌓이지 않게
  bkWispOff(e);
  bkBeastOff(e);
  b4BoxOff();
  e.act = null;
  nmMorph(e); // v0.69
  e.ulting = false;
  e.inv = e.hidden = false;
  G.pull = null;
  G.wind = null;
  G.dark = 0;
  G.ebul.length = 0;
  G.warns = G.warns.filter(w => w.friendly);
  G.ezones.length = 0;
  G.fx = G.fx.filter(f => f.t !== 'runner');
  for (const q of G.enemies) if (q.clone) q.dead = true;
  G.morph = {e, t: MORPH_T, to: N.to, n: (e.p2 || 0) + 1};
  e.flash = 0;
  const d = document.createElement('div');
  d.className = 'ult';
  d.innerHTML = _t('<small>{who}, 모습을 바꾸다</small>{name}', {who: bnm(e), name: N.to.n});
  $('#toast').innerHTML = '';
  $('#toast').appendChild(d);
  bossTalk(e, e.p2 ? 'p3' : 'p2'); // v0.33
  flash('255,240,220', 0.35);
  sfxBoss(e, 'morph'); // v0.60 빨려 들다 터지고(0.95초), 새 모습이 운다
}
/* 변신하는 동안 update가 부른다. 다른 것은 모두 멈춘다 */
function morphTick(dt) {
  const M = G.morph,
    e = M.e,
    half = M.t > MORPH_T * 0.4;
  M.t -= dt;
  if (vrand() < 0.5) particle(e.x + vrnd(-22, 22), e.y - vrnd(0, 44), M.to.col, 1, 40, 0.5);
  for (const p of G.fx) {
    if (p.t !== 'p') continue;
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  G.fx = G.fx.filter(p => p.life > 0);
  if (G.flash) {
    G.flash.t -= dt;
    if (G.flash.t <= 0) G.flash = null;
  }
  if (half && M.t <= MORPH_T * 0.4) {
    e.p2 = M.n;
    particle(e.x, e.y - 24, M.to.col, 34, 130, 0.8);
    sfxBoss(e, 'cry');
  }
  if (M.t > 1e-6) return;
  const D = M.to,
    drop = D.drop || e.def.skills; // 3단계에는 1단계 기술이 하나도 남지 않는다
  G.morph = null;
  e.p2 = M.n;
  lateNote(e); // v0.72 어려움의 제4막부터: 엘리트를 불러낸다
  e.skills = e.skills.filter(k => !drop.includes(k)).concat(D.add);
  e.first = D.add[(rand() * D.add.length) | 0]; // 변신 직후에는 새 기술부터
  e.si = 0;
  e.last = null;
  e.ultI = 0;
  e.cd = 0.9;
  if (!/^[「“]/.test(D.say)) toast(D.say, 'red'); // 보스가 하는 말은 말풍선으로(v0.33), 풀이글만 여기
}
/* 하이드의 뛰는 높이 등 그림만 움직이는 값은 e.hop */
function drawBig(e) {
  const S = BIG[e.kind],
    M = G.morph && G.morph.e === e ? G.morph : null,
    fl = e.flash > 0 || (M && Math.floor(M.t * 14) % 2 === 0),
    beast = e.form0 && S.beast,
    f = Math.floor(G.time * (beast || (e.mid && e.act) || e.act === 'skyRide' || e.act === 'trample' || e.act === 'nightGallop' ? 9 : e.p2 ? 4 : 2.6)) % 2,
    s = e.side ? (S.of ? S.of(e) : S.p1)[e.pose ? 1 + e.pose : f] : (beast || (e.p2 === 2 ? S.p3 : e.p2 ? S.p2 : S.p1))[f], // v0.77 곁가지 막의 보스: pose는 공격하는 모습, of는 이름표 하나에 그림이 둘인 것(쌍둥이)
    sh = M ? vrnd(-1.5, 1.5) : 0;
  if (e.kind === 'samdu') {
    // 록은 내려다본 그림: 머리가 퇴마사 쪽을 본다
    b.fillStyle = 'rgba(0,0,0,0.28)';
    b.beginPath();
    b.ellipse(e.x, e.y + 32, 42 - f * 7, 9, 0, 0, TAU);
    b.fill();
    b.save();
    b.translate(R(e.x + sh), R(e.y - 6));
    if (G.P.y >= e.y) b.scale(1, -1);
    drawSpr(s, 0, s.hgt / 2, false, fl, 1);
    b.restore();
    return;
  }
  if (e.kind === 'imugi') {
    for (let i = e.segs.length - 1; i >= 2; i -= 3) {
      const q = e.segs[i];
      drawSpr(e.p2 ? ESPR.bk_hump2 : ESPR.bk_hump, q.x, q.y + Math.sin(G.time * 3 - i) * 1.5 + 3, false, fl, 1);
    }
  } else {
    b.fillStyle = 'rgba(0,0,0,0.38)';
    b.beginPath();
    b.ellipse(e.x, e.y + 2, s.w * 0.34, 5, 0, 0, TAU);
    b.fill();
  }
  if (e.act && BSK[e.act].mv === 0 && Math.floor(G.time * 10) % 2) {
    b.fillStyle = 'rgba(255,60,40,0.3)';
    b.beginPath();
    b.ellipse(e.x, e.y + 2, s.w * 0.4, 7, 0, 0, TAU);
    b.fill();
  }
  const fly = (e.kind === 'gumiho' && e.p2 === 1) || (e.kind === 'geuseunde' && e.p2) ? 4 + Math.sin(G.time * 2.4) * 2 : 0;
  drawSpr(s, e.x + sh, e.y + 4 - (e.hop || 0) - fly, e.vx < 0, fl, 1);
  if (e.kind === 'imugi') {
    b.fillStyle = 'rgba(159,208,220,0.8)';
    for (let i = -4; i <= 4; i++) b.fillRect(R(e.x + i * 5 - 2), R(e.y + 3) + ((i + f) & 1), 4, 1);
  }
}

/* ======================= 새 기술 ======================= */
/* 여러 번 되풀이하는 기술의 뼈대: n번, 사이 gap초, 끝나고 end초 쉼 */
const p2Rep = (label, n, gap, end, mv, fn, first) => ({
  label,
  start(e) {
    e.k = 0;
    e.kt = 0.15;
    if (first) first(e);
  },
  tick(e, dt) {
    e.kt -= dt;
    if (e.kt > 0) return false;
    if (e.k >= n) return true;
    fn(e, e.k);
    e.k++;
    e.kt = p2t(e.k >= n ? end : gap);
    return false;
  },
  mv
});
/* 벽 조각 하나를 던진다: 보스의 손에서 (x,y)까지 날아가 떨어진다 */
function p2Wall(e, x, y, t) {
  G.fx.push({t: 'runner', spr: 'bk_wall', x: e.x, y: e.y - 26, vx: (x - e.x) / t, vy: (y - e.y + 26) / t, life: t, max: t, sc: 1});
  warn({
    x,
    y,
    r: 25,
    t,
    dmg: bdmg(),
    col: '#c8705a',
    fx: 'slam',
    on2: w => {
      for (let i = 0; i < 8; i++) ebul(w.x, w.y, (i / 8) * TAU + 0.3, 72, {col: '#c8705a'}); // 벽돌 조각
      particle(w.x, w.y, '#d8c8b0', 12, 60, 0.5);
    }
  });
}
/* 지붕에서 뛰어내린다: 예고가 끝날 때 그 자리에 내려선다 */
function p2Leap(e, x, y, r, t) {
  e.lp = {x0: e.x, y0: e.y, x, y, t, max: t};
  warn({
    x,
    y,
    r,
    t,
    dmg: bdmg(),
    col: '#cbb6a0',
    fx: 'slam',
    on2: () => ringB(e, 12, 62, rand(), rand() * TAU)
  });
}
function p2LeapTick(e, dt) {
  const L = e.lp;
  if (!L) return;
  L.t -= dt;
  const k = 1 - Math.max(0, L.t) / L.max,
    m = Math.max(0, (k - 0.55) / 0.45); // 웅크렸다가 뒤쪽 절반에만 난다
  e.x = L.x0 + (L.x - L.x0) * m;
  e.y = L.y0 + (L.y - L.y0) * m;
  e.vx = L.x - L.x0;
  e.hop = Math.sin(m * Math.PI) * 46;
  if (L.t <= 0) {
    e.lp = null;
    e.hop = 0;
  }
}
const p2WithLeap = S => {
  const t0 = S.tick,
    s0 = S.start;
  S.start = e => {
    e.lp = null;
    e.hop = 0;
    s0(e);
  };
  S.tick = (e, dt) => {
    p2LeapTick(e, dt);
    return t0(e, dt) && !e.lp;
  };
  return S;
};
Object.assign(BSK, {
  /* ── 하이드 ── */
  wallThrow: p2Rep('벽 뜯어 던지기', 4, 0.62, 1.1, 0.25, e => {
    const P = G.P,
      q = e.k % 2 && P.moving ? 34 : 0; // 한 번은 발밑, 한 번은 가는 길 앞
    p2Wall(e, P.x + P.dirx * q, P.y + P.diry * q, p2t(0.9));
  }),
  roofLeap: p2WithLeap(p2Rep('지붕에서 뛰어내리기', 3, 1.15, 0.9, 0, e => p2Leap(e, G.P.x, G.P.y, 32, p2t(0.95)))),
  rampage: p2WithLeap(
    p2Rep(
      '고삐가 풀리다',
      7,
      0.95,
      1.1,
      0,
      (e, i) => {
        const P = G.P;
        if (i % 2 === 0) p2Leap(e, P.x, P.y, 34, p2t(0.85));
        else for (const s of [-1, 1]) p2Wall(e, P.x - P.diry * s * 40, P.y + P.dirx * s * 40, p2t(0.85));
      },
      () => toast(_t('지팡이도 약병도 던져 버렸다. 멈추지 말고 달려라'), 'red')
    )
  ),

  /* ── 흡혈 귀부인 ── */
  hairLash: p2Rep('머리칼 채찍', 3, 0.85, 1.0, 0, (e, i) => {
    // 머리칼 여덟 가닥. 다음 번에는 사이사이를 후려친다
    const a = i ? e.da + (i % 2 ? TAU / 16 : 0) : (e.da = angTo(e, G.P));
    for (let j = 0; j < 8; j++) bkLine(e.x, e.y - 8, a + (j / 8) * TAU, 185, 15, p2t(0.8), bdmg(), '#c04a7a');
  }),
  bloodPool: {
    label: '피 웅덩이',
    start(e) {
      const P = G.P,
        o = rand() * TAU;
      e.pools = [];
      for (let i = 0; i < 4; i++) {
        const a = o + (i / 4) * TAU,
          x = P.x + Math.cos(a) * 66,
          y = P.y + Math.sin(a) * 52,
          t = p2t(0.9);
        e.pools.push({x, y});
        warn({x, y, r: 18, t, dmg: bdmg(), col: '#d8303e', on2: w => G.ezones.push({x: w.x, y: w.y, r: 17, life: 4.2, max: 4.2, dmg: bkZoneDmg(), col: '#a01c2c'})});
      }
      e.k = 0;
      e.kt = p2t(1.4);
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt > 0) return false;
      if (e.k >= 8) return true;
      // 웅덩이가 차례로 핏방울을 뿜는다
      const q = e.pools[e.k % 4],
        a = angTo(q, G.P);
      for (let j = -1; j <= 1; j++) ebul(q.x, q.y, a + j * 0.3, 78, {col: '#ff5a6a'});
      particle(q.x, q.y, '#d8303e', 6, 40, 0.4);
      e.k++;
      e.kt = 0.36;
      return false;
    },
    mv: 0.4
  },
  bloodRing: p2Rep(
    '핏빛 고리',
    3,
    2.5,
    1.0,
    0.2,
    e => {
      // 핏방울 고리가 셋, 바깥에서 안으로 조여 온다. 고리마다 같은 쪽에 틈이 있다
      const P = G.P,
        x = P.x,
        y = P.y,
        gap = rand() * TAU;
      [104, 70, 36].forEach((r, q) => {
        const n = Math.round(r / 5.6);
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU;
          if (Math.abs(Math.atan2(Math.sin(a - gap), Math.cos(a - gap))) < 0.62 + q * 0.12) continue;
          warn({x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.86, r: 13, t: p2t(0.9 + q * 0.4), dmg: bdmg(), col: '#d8303e'});
        }
      });
      warn({x, y, r: 26, t: p2t(2.1), dmg: bdmg(), col: '#ff5a6a', fx: 'slam'});
    },
    () => toast(_t('핏빛 고리가 조여 온다. 틈으로 빠져나가라'), 'red')
  ),

  /* ── 폭풍 사냥꾼 ── */
  thunderSpear: p2Rep('번개 창', 3, 0.8, 1.1, 0.3, e => {
    const P = G.P,
      a = angTo(e, P),
      t = p2t(0.75);
    bkLine(e.x, e.y - 16, a, 300, 13, t, bdmg(), '#fff3a0');
    warn({
      x: P.x,
      y: P.y,
      r: 24,
      t: t + p2t(0.25),
      dmg: bdmg(),
      col: '#8fe8ff',
      fx: 'bolt',
      on2: w => {
        for (let i = 0; i < 6; i++) ebul(w.x, w.y, a + (i / 6) * TAU + 0.5, 75, {col: '#8fe8ff'});
      }
    });
  }),
  deadRiders: p2Rep('죽은 기수들', 4, 1.15, 1.2, 0.2, (e, i) => {
    // 죽은 기수들이 나란히 지나간다. 한 번은 옆에서, 한 번은 위아래에서
    const P = G.P,
      a = [0, Math.PI / 2, Math.PI, -Math.PI / 2][i],
      px = -Math.sin(a),
      py = Math.cos(a),
      t = p2t(0.95),
      sh = rnd(-14, 14);
    for (const q of [-1, 0, 1]) {
      const x = P.x - Math.cos(a) * 220 + px * (q * 62 + sh),
        y = P.y - Math.sin(a) * 220 + py * (q * 62 + sh);
      bkLine(x, y, a, 440, 24, t, bdmg(), '#8fe8ff');
      bkRunner('bk_rider', x, y + 14, a, 440, t, 0.55, 1);
    }
  }),
  stormEye: {
    label: '폭풍의 눈',
    start(e) {
      e.k = 6;
      e.kt = p2t(0.9);
      e.eye = {x: G.P.x, y: G.P.y, a: rand() * TAU, n: 0};
      toast(_t('폭풍의 눈 안에 머물러라. 눈은 천천히 움직인다'), 'red');
    },
    tick(e, dt) {
      const E = e.eye;
      e.k -= dt;
      e.kt -= dt;
      E.a += Math.sin(e.k * 1.3) * dt * 0.9;
      E.x += Math.cos(E.a) * 20 * dt;
      E.y += Math.sin(E.a) * 20 * dt;
      E.n -= dt;
      if (E.n <= 0) {
        E.n = 0.25;
        G.fx.push({t: 'ring', x: E.x, y: E.y, r: 46, maxR: 52, col: '#fff3a0', life: 0.3, max: 0.3});
      }
      if (e.kt <= 0 && e.k > 0.9) {
        e.kt = 0.055;
        // 예고가 끝날 때의 눈 자리에서 멀리 떨어진 곳에만 벼락이 떨어진다
        const t = p2t(0.75),
          cx = E.x + Math.cos(E.a) * 20 * t,
          cy = E.y + Math.sin(E.a) * 20 * t,
          x = E.x + rnd(-W / 2, W / 2),
          y = E.y + rnd(-H / 2, H / 2);
        if (Math.hypot(x - cx, y - cy) > 68 && Math.hypot(x - E.x, y - E.y) > 62)
          warn({x, y, r: 16, t, dmg: bdmg(), col: '#8fe8ff', fx: vrand() < 0.4 ? 'bolt' : undefined});
      }
      return e.k <= 0;
    },
    mv: 0.15
  },

  /* ── 바다뱀 ── */
  finSpray: p2Rep('지느러미 가시', 4, 0.7, 0.9, 0.35, (e, i) => {
    // 가시 다발 다섯 갈래. 다발 사이가 비어 있고 번갈아 돈다
    if (!i) e.da = angTo(e, G.P);
    for (let q = 0; q < 5; q++) for (let j = 0; j < 4; j++) ebul(e.x, e.y - 14, e.da + (q / 5) * TAU + (i % 2 ? TAU / 10 : 0) + (j - 1.5) * 0.1, 98, {col: '#ff9a5a'});
    if (i % 2 === 0) warn({x: G.P.x, y: G.P.y, r: 20, t: p2t(0.8), dmg: bdmg(), col: '#ff9a5a', fx: 'slam'});
  }),
  maelstrom: {
    label: '소용돌이',
    start(e) {
      e.k = 4;
      e.kt = p2t(0.5);
      e.da = rand() * TAU;
      G.pull = {src: e, spd: 30};
      toast(_t('물살이 끌어당긴다. 거슬러 헤엄쳐라'), 'red');
    },
    tick(e, dt) {
      e.k -= dt;
      e.kt -= dt;
      e.da += 1.5 * dt;
      if (e.kt <= 0 && e.k > 0) {
        e.kt = 0.2;
        for (let i = 0; i < 3; i++) ebul(e.x, e.y - 6, e.da + (i / 3) * TAU, 72, {col: '#7fc0ff'});
      }
      if (e.k <= 0) {
        G.pull = null;
        return true;
      }
      return false;
    },
    mv: 0
  },
  seaMaw: p2Rep(
    '바다가 입을 벌리다',
    4,
    1.45,
    1.1,
    0,
    e => {
      // 물속으로 들어가 퇴마사 밑에서 입을 벌리고 솟는다
      const x = G.P.x,
        y = G.P.y,
        t = p2t(1.15);
      particle(e.x, e.y, '#7fc0ff', 14, 60, 0.5);
      warn({
        x,
        y,
        r: 44,
        t,
        dmg: bdmg(),
        col: '#3a9ad8',
        fx: 'slam',
        on2: w => {
          e.x = w.x;
          e.y = w.y;
          ringB(e, 18, 68, rand(), rand() * TAU);
          particle(w.x, w.y, '#bfe8ff', 26, 110, 0.7);
        }
      });
    },
    () => toast(_t('발밑의 물이 검어진다. 검은 원에서 벗어나라'), 'red')
  ),

  /* ── 악몽 ── */
  dreamFire: {
    label: '꿈불',
    start(e) {
      e.k = 0;
      e.kt = 0.2;
      e.da = angTo(e, G.P) + 0.5;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt > 0) return false;
      if (e.k >= 34) return true;
      // 보랏빛 불이 두 팔 나선으로 번져 나온다
      const r = 20 + e.k * 4.6,
        a = e.da + e.k * 0.34;
      for (const s of [0, Math.PI])
        warn({x: e.x + Math.cos(a + s) * r, y: e.y + Math.sin(a + s) * r, r: 11, t: p2t(0.55), dmg: 0, col: '#c05aff', on2: w => (G.ezones.push({x: w.x, y: w.y, r: 11, life: 2.2, max: 2.2, dmg: bkZoneDmg(), col: '#a04ae0'}), sfx('b_fire', w.x))}); // v0.60 불이 옮겨붙는 소리
      e.k++;
      e.kt = e.k >= 34 ? 0.8 : 0.075;
      return false;
    },
    mv: 0
  },
  manyEyes: p2Rep('어둠 속의 눈', 2, 1.7, 1.5, 0.35, () => {
    // 어둠 속에서 눈 다섯이 뜨고, 뜬 차례대로 퇴마사가 서 있던 곳을 쏘아본다
    const P = G.P,
      o = rand() * TAU;
    for (let i = 0; i < 5; i++) {
      const a = o + (i / 5) * TAU,
        x = P.x + Math.cos(a) * 96,
        y = P.y + Math.sin(a) * 78,
        t = p2t(0.8 + i * 0.16);
      G.fx.push({t: 'runner', spr: 'bk_eye', x, y: y + 4, vx: 0, vy: 0, life: t + 0.25, max: t + 0.25, sc: 1});
      bkLine(x, y, angTo({x, y}, {x: P.x + rnd(-16, 16), y: P.y + rnd(-16, 16)}), 210, 13, t, bdmg(), '#e08aff');
    }
  }),
  wakeless: p2Rep(
    '깨지 못하는 꿈',
    7,
    0.85,
    1.4,
    0.2,
    () => {
      // 어둠 속에서 말들이 사방에서 달려든다
      const P = G.P,
        a = rand() * TAU,
        x = P.x - Math.cos(a) * 210,
        y = P.y - Math.sin(a) * 210,
        t = p2t(1.0);
      bkLine(x, y, a, 420, 26, t, bdmg(), '#c05aff');
      bkRunner('bk_mare', x, y + 14, a, 420, t, 0.55, 1);
    },
    () => {
      G.dark = p2t(6);
      toast(_t('등불이 꺼진다. 발굽 소리가 나는 줄을 피하라'), 'red');
    }
  )
});
/* 표: n = 2페이즈 이름, say = 변신한 뒤 한마디, drop·add = 빠지고 들어오는 기술, ults = 25%의 필살기 */
Object.assign(BOSS.dokchief, {
  p2: {n: '고삐 풀린 하이드', say: '「이제 숨을 필요가 없군. 이게 진짜 나다」', col: '#cbb6a0', drop: ['caneFlurry', 'potion'], add: ['wallThrow', 'roofLeap'], ults: [{n: '고삐가 풀리다', sk: 'rampage'}]}
});
Object.assign(BOSS.gumiho, {
  p2: {n: '핏빛 원혼', say: '「내 진짜 얼굴을 본 사람은 아침을 보지 못했지」', col: '#d8303e', drop: ['prowl', 'languor'], add: ['hairLash', 'bloodPool'], ults: [{n: '핏빛 고리', sk: 'bloodRing'}]}
});
Object.assign(BOSS.gangcheol, {
  p2: {n: '뼈만 남은 사냥꾼', say: '「사냥은 끝나지 않는다. 뼈만 남아도」', col: '#8fe8ff', drop: ['huntHorn', 'hail'], add: ['thunderSpear', 'deadRiders'], ults: [{n: '폭풍의 눈', sk: 'stormEye'}]}
});
Object.assign(BOSS.imugi, {
  p2: {n: '성난 바다뱀', say: '찢긴 비늘 사이로 붉은 지느러미가 펼쳐진다', col: '#ff9a5a', drop: ['rearStrike', 'kelp'], add: ['finSpray', 'maelstrom'], ults: [{n: '바다가 입을 벌리다', sk: 'seaMaw'}]}
});
Object.assign(BOSS.eoduk, {
  p2: {n: '불타는 악몽', say: '말과 악령이 한 몸이 되었다. 이제 뛰어내리지 않는다', col: '#c05aff', drop: ['keyhole', 'impLeap'], add: ['dreamFire', 'manyEyes'], ults: [{n: '깨지 못하는 꿈', sk: 'wakeless'}]}
});
