/* ======================= v0.21 퇴마사 새 디자인 =======================
   직업마다 윤곽이 다른 몸(26×28칸)을 새로 그린다. 다리와 윗몸을 따로 그려 걷기·숨쉬기·기울기를 만든다.
   교수 = 긴 망토와 등불 지팡이 · 의사 = 앞치마와 왕진 가방 · 사냥꾼 = 털 깃 어깨 망토와 긴 총 · 묘지기 = 굽은 등과 어깨의 삽
   판정(맞는 범위)은 건드리지 않는다. 조력자·클럽 식구는 예전 틀(charGrid)을 쓴다. */
const EX_TOK = {},
  EX_PAL = {};
const exTok = c => {
  if (!EX_TOK[c]) {
    const t = String.fromCharCode(0xe000 + Object.keys(EX_TOK).length);
    EX_TOK[c] = t;
    EX_PAL[t] = c;
  }
  return EX_TOK[c];
};
const exDk = (c, t = 0.42) => pxMix(c, '#06050c', t),
  exLt = (c, t = 0.24) => pxMix(c, '#fff2dc', t);
/* v0.24 싸움터에서는 20% 작게. 그림을 줄이면 도트가 뭉개지므로, 같은 도형을 0.8배 좌표로 다시 칠한다.
   선택 화면·전직 창·과업 휘장은 원래 크기(26×28)를 쓴다. */
const EX_K = 0.8,
  EX_W2 = 21,
  EX_H2 = 23,
  EX_DY = 0.6; // 신발 밑창이 맨 아랫줄에 닿도록
class PX8 extends PX {
  constructor() {
    super(EX_W2, EX_H2);
  }
  d(x, y, c) {
    return super.d(Math.floor(x * EX_K + 0.01), Math.floor(y * EX_K + EX_DY), c);
  }
  r(x, y, w, h, c) {
    const x0 = Math.round(x * EX_K),
      y0 = Math.round(y * EX_K + EX_DY),
      x1 = Math.max(x0 + 1, Math.round((x + w) * EX_K)),
      y1 = Math.max(y0 + 1, Math.round((y + h) * EX_K + EX_DY));
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) super.d(i, j, c);
    return this;
  }
  l(x0, y0, x1, y1, c, t = 1) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * EX_K),
      m = Math.max(1, Math.round(t * EX_K));
    for (let i = 0; i <= n; i++) {
      const x = Math.round((x0 + ((x1 - x0) * i) / n) * EX_K),
        y = Math.round((y0 + ((y1 - y0) * i) / n) * EX_K + EX_DY);
      for (let j = 0; j < m; j++) for (let k = 0; k < m; k++) super.d(x + k, y + j, c);
    }
    return this;
  }
  e(cx, cy, rx, ry, c) {
    cx *= EX_K;
    cy = cy * EX_K + EX_DY;
    rx *= EX_K;
    ry *= EX_K;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
        if (((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1) super.d(x, y, c);
    return this;
  }
  o(cx, cy, rx, ry, c) {
    for (let i = 0; i < 60; i++) super.d(Math.round((cx + Math.cos((i / 60) * Math.PI * 2) * rx) * EX_K), Math.round((cy + Math.sin((i / 60) * Math.PI * 2) * ry) * EX_K + EX_DY), c);
    return this;
  }
  p(pts, c) {
    const q = pts.map(([x, y]) => [x * EX_K, y * EX_K + EX_DY]);
    for (let y = 0; y < this.h; y++) {
      const xs = [];
      for (let i = 0; i < q.length; i++) {
        const [x0, y0] = q[i],
          [x1, y1] = q[(i + 1) % q.length];
        if (y0 <= y + 0.5 !== y1 <= y + 0.5) xs.push(x0 + ((y + 0.5 - y0) * (x1 - x0)) / (y1 - y0));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) super.d(x, y, c);
    }
    return this;
  }
}
/* --- 모자: (x, y) = 얼굴 왼쪽 위, 얼굴 폭 6칸 --- */
const EX_HAT = {
  tophat: (g, x, y, H, h) => g.r(x - 2, y - 1, 10, 1, exDk(H)).r(x, y - 6, 6, 5, H).r(x, y - 2, 6, 1, h).r(x + 1, y - 6, 1, 4, exLt(H)),
  mortar: (g, x, y, H, h) => g.r(x, y - 2, 6, 2, H).r(x - 3, y - 4, 12, 1, exLt(H, 0.12)).r(x - 2, y - 3, 10, 1, exDk(H)).r(x + 8, y - 3, 1, 4, h).r(x + 7, y + 1, 2, 2, h),
  grayhair: (g, x, y, H) => g.r(x, y - 2, 6, 2, H).r(x - 1, y - 1, 2, 6, H).r(x - 2, y + 1, 2, 5, exDk(H, 0.2)).r(x + 5, y - 1, 1, 2, H).r(x + 1, y - 3, 4, 1, exLt(H)),
  deerstalker: (g, x, y, H, h) => g.r(x, y - 3, 6, 2, H).r(x + 1, y - 4, 4, 1, exLt(H)).r(x - 2, y - 1, 10, 1, h).r(x + 1, y - 3, 1, 2, h).r(x + 4, y - 3, 1, 2, h).r(x - 1, y, 1, 4, H).r(x + 2, y - 5, 2, 1, h),
  bowler: (g, x, y, H) => g.r(x - 1, y - 1, 9, 1, exDk(H, 0.3)).r(x, y - 3, 6, 2, H).r(x + 1, y - 4, 4, 1, H).r(x + 1, y - 3, 2, 1, exLt(H, 0.4)).r(x, y - 2, 6, 1, exDk(H, 0.5)),
  custodian: (g, x, y, H, h) => g.r(x - 1, y - 1, 8, 1, exDk(H)).r(x, y - 5, 6, 4, H).r(x + 1, y - 6, 4, 1, H).r(x + 2, y - 7, 2, 1, h).r(x + 3, y - 4, 2, 2, h).r(x, y - 5, 1, 4, exLt(H)),
  wig: (g, x, y, H) => {
    g.r(x - 1, y - 3, 8, 3, H).r(x - 2, y - 1, 3, 9, H).r(x + 6, y - 1, 2, 7, H).r(x, y - 4, 6, 1, H);
    for (const [i, j] of [[-2, 1], [-1, 3], [-2, 5], [-1, 7], [6, 1], [7, 3], [1, -3], [4, -3]]) g.d(x + i, y + j, exDk(H, 0.25));
  },
  bicorne: (g, x, y, H, h) => g.p([[x - 4, y - 1], [x - 1, y - 4], [x + 3, y - 6], [x + 7, y - 4], [x + 10, y - 1]], H).r(x - 4, y - 1, 14, 1, h).r(x + 2, y - 5, 2, 3, h).d(x + 2, y - 4, '#c23b2a'),
  flatcap: (g, x, y, H, h) => g.r(x - 1, y - 2, 7, 2, H).r(x, y - 3, 5, 1, exLt(H)).r(x + 5, y - 1, 3, 1, exDk(H)),
  headmirror: (g, x, y) => g.r(x - 1, y - 1, 8, 1, '#3a2a24').e(x + 4, y - 2, 1.6, 1.6, '#e8f4ff').d(x + 4, y - 2, '#8fb8d8'),
  hood: (g, x, y, H) => g.r(x - 1, y - 3, 8, 3, H).r(x, y - 4, 6, 1, exLt(H)).r(x - 2, y - 1, 3, 9, H).r(x + 6, y - 1, 1, 6, exDk(H)).r(x, y, 1, 5, exDk(H, 0.6)).r(x + 1, y - 1, 5, 1, exDk(H, 0.6)),
  feathercap: (g, x, y, H, h) => g.r(x - 3, y - 1, 12, 1, exDk(H, 0.2)).r(x, y - 4, 6, 3, H).r(x, y - 2, 6, 1, h).l(x + 5, y - 4, x + 8, y - 7, '#f2ecd8').d(x + 7, y - 5, '#c8bda4'),
  wreath: (g, x, y, H, h) => {
    g.r(x, y - 1, 6, 1, h).r(x - 1, y - 2, 8, 1, '#4f8a4a');
    for (const s of [-1, 1]) {
      const X = s < 0 ? x : x + 5;
      g.l(X, y - 2, X + s * 3, y - 6, '#efe2c0').l(X + s, y - 4, X + s * 4, y - 4, '#efe2c0').d(X + s, y - 6, '#efe2c0');
    }
  },
  furcap: (g, x, y, H, h) => {
    g.r(x - 1, y - 3, 8, 3, H).r(x, y - 4, 6, 1, exLt(H)).r(x - 1, y - 1, 8, 1, h).l(x - 2, y - 1, x - 3, y + 6, H, 2);
    for (const j of [1, 3, 5]) g.d(x - 3, y + j, h);
    g.d(x + 1, y - 3, exDk(H, 0.3)).d(x + 4, y - 3, exDk(H, 0.3));
  },
  kerchief: (g, x, y, H) => g.r(x - 1, y - 2, 8, 2, H).r(x, y - 3, 6, 1, exLt(H)).p([[x - 1, y - 1], [x - 5, y + 1], [x - 4, y + 3], [x - 1, y + 2]], exDk(H, 0.2)).d(x + 1, y - 2, '#efe6d2').d(x + 4, y - 2, '#efe6d2'),
  slouch: (g, x, y, H, h) => g.p([[x - 4, y + 1], [x + 9, y + 1], [x + 7, y - 1], [x - 2, y - 2]], exLt(H, 0.1)).r(x, y - 4, 6, 3, H).r(x + 1, y - 5, 3, 1, H).r(x, y - 2, 6, 1, h),
  watchhat: (g, x, y, H, h) => g.r(x - 2, y - 1, 10, 1, exDk(H, 0.2)).r(x, y - 4, 6, 3, H).r(x, y - 2, 6, 1, h).e(x + 3, y - 3, 1, 1, h).r(x + 1, y - 5, 4, 1, exLt(H))
};
/* --- 손에 든 것: (x, y) = 앞손 자리 --- */
const EX_ITEM = {
  hoopring: (g, x, y) => g.o(x + 1, y - 2, 3, 4, '#e0b048').o(x + 1, y - 2, 2, 3, '#c23b2a'), // v0.40 손에 든 작은 굴렁쇠
  jknife: (g, x, y) => g.r(x + 1, y - 8, 1, 7, '#dfe6f0').d(x + 1, y - 9, '#ffffff').r(x, y - 1, 3, 1, '#c9a24a').r(x + 1, y, 1, 3, '#7a2018'), // 던지는 칼
  drumstick: (g, x, y) => g.l(x, y + 2, x + 3, y - 5, '#a8743a').e(x + 3, y - 6, 1.5, 1.5, '#efe6d2'), // 북채
  camera: (g, x, y) => g.r(x - 1, y - 3, 5, 5, '#5a4030').r(x - 1, y - 3, 5, 1, '#8a6a4a').r(x + 4, y - 2, 2, 3, '#c9a24a').d(x + 5, y - 1, '#c8f0ff'), // v0.39 손에 든 작은 카메라
  platebox: (g, x, y) => g.r(x, y - 4, 4, 7, '#6a4a2a').r(x + 1, y - 3, 2, 5, '#9ad0ff').d(x + 1, y - 3, '#ffffff'), // 유리 건판
  mlantern: (g, x, y) => g.r(x - 1, y - 3, 4, 6, '#3a3430').r(x, y - 5, 2, 2, '#5a5450').r(x, y - 1, 2, 2, '#ffd27a').r(x + 3, y - 1, 2, 2, '#c9a24a').d(x + 5, y - 1, '#fff6c0').d(x + 5, y, '#ffe08a'), // 환등기
  pen: (g, x, y) => g.p([[x + 3, y - 8], [x + 4, y - 4], [x + 1, y], [x, y - 1]], '#f2ecd8').l(x, y + 1, x + 3, y - 7, '#b8a888').d(x - 1, y + 2, '#1a1418'),
  book: (g, x, y) => g.r(x, y - 3, 5, 6, '#7a2a24').r(x + 1, y - 3, 3, 5, '#efe2c0').r(x + 2, y - 3, 1, 5, '#b8a878'),
  lens: (g, x, y) => g.l(x, y + 1, x + 2, y - 2, '#8a5a2b').e(x + 3, y - 4, 2, 2, '#c9a24a').e(x + 3, y - 4, 1, 1, '#c8f0ff'),
  staff: (g, x, y) => g.r(x + 1, y - 11, 1, 22, '#8a5a2b').r(x, y - 13, 3, 3, '#e0b048').d(x + 1, y - 12, '#fff6d0'),
  sword: (g, x, y) => g.l(x + 1, y - 1, x + 4, y - 11, '#e6e8f0').l(x + 2, y - 1, x + 5, y - 11, '#9aa0ac').r(x - 1, y, 5, 1, '#e0b048').d(x + 1, y + 1, '#4a3a30'),
  bag: (g, x, y) => g.l(x + 1, y, x + 3, y - 5, '#c8ccd6').r(x, y - 1, 2, 2, '#efe6d2').r(x + 3, y - 7, 1, 2, '#7fe0c0'), // 가방은 뒷손, 앞손엔 주사기
  saw: (g, x, y) => g.p([[x, y - 1], [x + 5, y - 6], [x + 5, y - 3], [x + 1, y + 1]], '#c8ccd6').d(x + 2, y - 2, '#7a808c').d(x + 4, y - 4, '#7a808c').r(x - 1, y, 2, 2, '#6a4420'),
  vial: (g, x, y) => g.e(x + 2, y, 2, 2, '#7fe07f').r(x + 1, y - 4, 2, 3, '#cfe4ea').r(x + 1, y - 5, 2, 1, '#8a5a2b').d(x + 1, y - 1, '#eaffea').d(x + 2, y - 7, '#9af09a').d(x + 3, y - 9, '#7fe07f'),
  gun: g => g.l(4, 23, 9, 18, '#6a3a1c', 2).l(9, 18, 12, 15, '#4a2a18', 2).l(11, 16, 23, 5, '#aab0bc').l(12, 16, 23, 6, '#6a7080').r(12, 17, 2, 1, '#c9a24a'),
  huntinghorn: (g, x, y) => g.o(x + 1, y - 1, 3, 3, '#e0a03a').o(x + 1, y - 1, 2, 2, '#9a6a1a').p([[x + 2, y - 3], [x + 5, y - 6], [x + 5, y - 1]], '#ffd86a'),
  trap: (g, x, y) => {
    g.o(x + 1, y + 1, 4, 3, '#aab0bc').r(x - 3, y + 1, 9, 1, '#6a7080').r(x, y + 1, 3, 1, '#c23b2a');
    for (let i = -2; i < 5; i += 2) g.d(x + i, y - 3, '#f0f2f8');
  },
  spear: (g, x, y) => g.r(x + 1, y - 10, 1, 21, '#8a5a2b').p([[x + 1.5, y - 16], [x + 3.5, y - 12], [x + 1.5, y - 9], [x - 0.5, y - 12]], '#e6e8f0').r(x, y - 9, 3, 1, '#4f8a4a'),
  scope: (g, x, y) => g.l(x - 1, y - 1, x + 4, y - 5, '#c9a24a', 2).d(x + 5, y - 5, '#c8f0ff').d(x + 1, y - 2, '#7a5a1a'),
  shovel: (g, x, y) => g.r(x, y - 2, 4, 5, '#4a3a30').r(x, y - 2, 4, 1, '#c9a24a').r(x + 1, y - 1, 2, 3, '#ffd27a'),
  gravelamp: (g, x, y) => g.r(x, y - 3, 5, 7, '#3a3430').r(x, y - 3, 5, 1, '#8a8494').r(x + 1, y - 1, 3, 4, '#9ad0ff').r(x + 2, y, 1, 2, '#ffffff').o(x + 2, y - 5, 1, 1, '#8a8494')
};
const EX_SKIN = {professor: '#ecc4a0', doctor: '#efc3a0', hunter: '#d8a27a', gravedigger: '#c4a088', photographer: '#e8c0a0', acrobat: '#f0c8a8'};
/* 다리: 든 발(up 1 = 뒤쪽, 2 = 앞쪽) */
function exLegs(g, b, up, A) {
  const X = {professor: [9, 14], doctor: [9, 14], hunter: [8, 15], gravedigger: [8, 15], photographer: [10, 14], acrobat: [9, 14]}[b],
    boot = b === 'hunter' ? '#5a3a20' : '#2a2430';
  X.forEach((x, i) => {
    const y = up === i + 1 ? -2 : 0,
      w = b === 'hunter' || b === 'gravedigger' ? 4 : 3,
      f = up === i + 1 ? 1 : 0;
    g.r(x + f, 21 + y, w, 5, exDk(A, 0.5)).r(x + f, 24 + y, w, 3, boot).r(x + f, 24 + y, w, 1, b === 'hunter' ? '#a8804a' : exLt(boot, 0.12));
    for (let q = 0; q < w; q++) g.d(x + f + q, 27 + y, 'k');
  });
}
/* 윗몸: sw = 옷자락 흔들림(−1·0·1), arm = 뒷손 오르내림 */
function exUpper(g, L, sw, arm) {
  const b = L.b,
    A = pxMix(L.A, '#8a86a8', 0.12), // 아주 어두운 옷도 밤바닥에서 보이게 살짝 띄움
    D = exDk(A),
    B = exLt(A),
    T = L.T || '#efe6d2',
    n = L.n || 0,
    gold = L.h && L.h !== L.H ? L.h : '#c9a24a',
    sk = EX_SKIN[b],
    skd = exDk(sk, 0.24),
    hat = L.hat === 'beak' ? 'hood' : L.hat,
    H = pxMix(L.H || '#1a1a22', '#8a86a8', 0.12),
    h = L.h || '#8a2430';
  let fx = 10,
    fy = 7; // 얼굴 자리
  if (b === 'gravedigger') {
    fx = 12;
    fy = 8;
  }
  if (n === 5) g.p([[7, 11], [17, 11], [21 + sw, 25], [3 + sw, 25]], L.C && L.C !== L.A ? exDk(L.C, 0.2) : exDk(L.aura || gold, 0.45)).r(3 + sw, 25, 18, 1, L.aura || gold); // 5차: 등 뒤의 긴 망토
  if (b === 'professor') {
    if (L.item !== 'staff') g.r(4, 9, 1, 18, '#8a5a34').r(3, 5, 3, 1, '#c9a24a').r(3, 6, 3, 3, '#ffd27a').d(4, 7, '#fff6d8').d(4, 4, '#c9a24a');
    g.p([[9, 11], [16, 11], [19 + sw, 25], [6 + sw, 25]], A).p([[9, 11], [11, 11], [9 + sw, 25], [6 + sw, 25]], D).p([[11, 11], [16, 11], [14, 19], [12, 19]], '#efe6d2').r(12, 12, 2, 6, T === '#e8e2d0' ? '#8a2430' : exDk(T, 0.12)).r(9, 19, 8, 1, gold);
    g.p([[6, 14], [9, 11], [16, 11], [19, 14], [18, 16], [15, 13], [10, 13], [7, 16]], B).r(4, 14 + arm, 2, 2, sk).r(5, 12 + arm, 2, 3, A);
    if (!L.noarm) g.r(18, 14, 2, 3, A); // noarm: 움직이는 팔을 따로 그리는 중(v0.38)
  } else if (b === 'doctor') {
    const AP = L.item === 'vial' ? '#8a5c3c' : '#ece8dc';
    g.p([[8, 11], [17, 11], [19 + sw, 24], [6 + sw, 24]], A).p([[8, 11], [10, 11], [8 + sw, 24], [6 + sw, 24]], D).p([[10, 13], [16, 13], [17 + sw, 23], [8 + sw, 23]], AP).p([[10, 13], [11, 13], [10 + sw, 23], [8 + sw, 23]], exDk(AP, 0.22)).r(10, 11, 1, 3, AP).r(15, 11, 1, 3, AP).r(11, 11, 4, 2, T).r(9, 18, 8, 1, exDk(AP, 0.35));
    if (L.item === 'saw' || !n) g.r(13, 19, 3, 2, '#a8242c').d(12, 21, '#a8242c').d(14, 22, '#a8242c');
    if (L.item === 'vial') g.r(11, 20, 1, 2, '#7fe07f').r(13, 20, 1, 2, '#c080ff').r(15, 20, 1, 2, '#ff8a4a');
    g.r(5, 12, 3, 6 + arm, B).r(5, 18 + arm, 2, 2, sk);
    if (!L.noarm) g.r(17, 12, 3, 4, B);
    if (L.item !== 'staff' && L.item !== 'vial') g.r(1, 19 + arm, 7, 5, '#6a3c24').r(1, 19 + arm, 7, 1, '#a86a40').r(3, 18 + arm, 3, 1, '#2a1a10').r(4, 21 + arm, 1, 2, '#e0b048');
  } else if (b === 'hunter') {
    if (L.item !== 'gun' && !L.bare) EX_ITEM.gun(g); // bare: 지금 손에 들고 휘두르는 중(v0.35)
    const C = L.C && L.C !== L.A ? L.C : exLt(pxMix(L.A, '#8a6238', 0.45), 0.1);
    g.p([[8, 14], [17, 14], [18 + sw, 23], [7 + sw, 23]], A).r(7, 19, 11, 1, '#3a2618').r(12, 19, 2, 1, gold);
    g.p([[9, 11], [16, 11], [21 + sw, 18], [4 + sw, 18]], C).p([[9, 11], [11, 11], [8 + sw, 18], [4 + sw, 18]], exDk(C, 0.3)).r(4 + sw, 18, 17, 1, exDk(C, 0.45));
    for (let i = 0; i < 5; i++) g.d(6 + i * 3 + sw, 16, exLt(C, 0.3));
    g.e(12.5, 11.5, 5, 1.6, '#b89a6c').r(9, 10, 7, 1, '#dcc49a').r(5, 18 + arm, 2, 2, sk);
    if (!L.noarm) g.r(18, 15, 2, 2, sk);
  } else if (b === 'photographer') {
    // v0.39 사진사: 무릎까지 오는 프록코트와 조끼, 어깨 뒤로 솟은 삼각대, 뒷손의 상자 카메라
    g.l(2, 3, 6, 21, '#8a5a2b').l(5, 1, 7, 21, '#a8743a').l(8, 3, 8, 21, '#6a4a2a').r(4, 5, 5, 1, '#c9a24a');
    g.p([[9, 11], [17, 11], [19 + sw, 24], [7 + sw, 24]], A).p([[9, 11], [11, 11], [9 + sw, 24], [7 + sw, 24]], D).p([[12, 11], [16, 11], [16, 19], [12, 19]], T).r(14, 12, 1, 7, exDk(T, 0.3));
    g.d(14, 13, gold).d(14, 17, gold).l(10, 11, 17, 19, '#3a2618');
    g.r(1, 15 + arm, 7, 6, '#4a3424').r(1, 15 + arm, 7, 1, '#7a5a3a').r(0, 17 + arm, 1, 3, '#c9a24a').d(0, 18 + arm, '#c8f0ff').r(6, 13, 3, 3 + arm, B);
    if (!L.noarm) g.r(17, 12, 3, 4, B);
  } else if (b === 'acrobat') {
    // v0.40 곡마단 곡예사: 몸에 붙는 마름모 무늬 무대옷과 주름 깃, 등 뒤의 큰 굴렁쇠
    g.o(12, 13, 11, 11, '#c9a24a').o(12, 13, 10, 10, '#8a6a2a');
    g.p([[9, 11], [16, 11], [18 + sw, 21], [7 + sw, 21]], A).p([[9, 11], [11, 11], [9 + sw, 21], [7 + sw, 21]], D);
    for (let i = 0; i < 3; i++) g.d(12, 13 + i * 3, T).d(14, 14 + i * 3, T).d(13, 12 + i * 3, B).d(15, 13 + i * 3, B);
    g.r(7 + sw, 20, 11, 1, gold).r(8, 10, 9, 2, '#efe6d2').d(8, 12, '#efe6d2').d(12, 12, '#efe6d2').d(16, 12, '#efe6d2');
    g.r(5, 12 + arm, 3, 5, B).r(5, 17 + arm, 2, 2, sk);
    if (!L.noarm) g.r(17, 12, 2, 4, B);
  } else {
    // 묘지기: 굽은 등, 기운 외투, 어깨의 삽
    if (L.item !== 'gun' && !L.bare) g.l(4, 4, 11, 19, '#a8743a').p([[1, 0], [6, 0], [6, 3], [4, 6], [1, 4]], '#9aa0ac').r(2, 1, 1, 3, '#dfe3ea');
    g.p([[5, 15], [7, 11], [11, 9], [17, 12], [19 + sw, 25], [5 + sw, 25]], A).p([[5, 15], [7, 11], [9, 10], [8, 18], [8 + sw, 25], [5 + sw, 25]], D).p([[7, 11], [11, 9], [14, 11], [9, 13]], B);
    g.r(9, 21, 3, 3, exLt(D, 0.2)).r(14, 17, 3, 3, exDk(T, 0.35)).l(6, 18, 18, 19, '#c0a468').r(12, 19, 1, 3, '#c0a468');
    if (!L.noarm) g.r(18, 16, 3, 2, sk);
  }
  if (n >= 3) for (let i = 0; i < 12; i += 2) g.d((b === 'hunter' ? 5 : 7) + i + sw, b === 'hunter' ? 17 : 24, gold);
  if (n >= 4) g.r(6, 12, 3, 1, gold).r(16, 12, 3, 1, gold).d(6, 13, gold).d(18, 13, gold);
  if (n >= 2 && b !== 'gravedigger') g.d(13, 21, gold).d(13, 15, gold);
  // 얼굴
  g.r(fx, fy, 6, 5, sk).r(fx, fy, 1, 5, skd);
  if (L.hat === 'beak') {
    g.r(fx, fy, 6, 5, '#ece2c8').r(fx, fy, 1, 5, '#8a7450').r(fx + 3, fy + 1, 2, 2, '#9c1f26').d(fx + 4, fy + 1, '#ff8a7a');
  } else if (b === 'professor') {
    g.d(fx + 2, fy + 1, '#1a1418').r(fx + 4, fy + 1, 2, 2, '#ffe08a').d(fx + 4, fy + 1, '#fffbe0').r(fx + 1, fy + 3, 5, 1, '#ded8cc').r(fx + 1, fy + 4, 5, 2, '#c8c2b6').r(fx + 2, fy + 6, 3, 1, '#c8c2b6');
  } else if (b === 'doctor') {
    g.r(fx - 1, fy, 1, 4, '#a8482a').r(fx + 1, fy + 1, 2, 2, '#8ff0dc').r(fx + 4, fy + 1, 2, 2, '#8ff0dc').d(fx + 3, fy + 1, '#c9a24a').d(fx + 2, fy + 2, '#1a3a3a').d(fx + 5, fy + 2, '#1a3a3a').r(fx + 2, fy + 4, 3, 1, '#a8482a');
    if (hat === 'headmirror') g.r(fx - 1, fy - 2, 7, 2, '#a8482a').r(fx + 4, fy - 3, 2, 1, '#d06a3c');
  } else if (b === 'hunter') {
    g.d(fx + 2, fy + 1, '#1a1418').d(fx + 5, fy + 1, '#1a1418').r(fx, fy + 3, 6, 2, '#3e2618').r(fx + 1, fy + 5, 4, 1, '#3e2618').r(fx + 3, fy + 3, 2, 1, '#7a4a2c').r(fx + 4, fy, 1, 2, '#b8443a');
  } else if (b === 'acrobat') {
    g.d(fx + 2, fy + 1, '#1a1418').d(fx + 5, fy + 1, '#1a1418').d(fx + 1, fy + 3, '#e07a8a').d(fx + 5, fy + 3, '#e07a8a').r(fx + 2, fy + 4, 3, 1, '#b8443a').r(fx - 1, fy + 1, 1, 5, exDk(H, 0.2));
  } else if (b === 'photographer') {
    g.d(fx + 2, fy + 1, '#1a1418').r(fx + 4, fy + 1, 2, 2, '#c9a24a').d(fx + 5, fy + 1, '#c8f0ff').r(fx + 1, fy + 3, 5, 1, '#5a3a24').d(fx, fy + 4, '#5a3a24').d(fx + 5, fy + 4, '#5a3a24');
  } else {
    g.d(fx + 2, fy + 1, '#1a1418').d(fx + 5, fy + 1, n === 5 ? '#ffffff' : '#bfe6ff').r(fx, fy + 3, 6, 2, '#a8a298').r(fx + 1, fy + 5, 5, 2, '#8f8a80').r(fx + 2, fy + 7, 3, 1, '#8f8a80');
  }
  (EX_HAT[hat] || EX_HAT.bowler)(g, fx, fy, H, h);
  if (L.hat === 'beak') g.p([[fx + 5, fy], [fx + 8, fy + 1], [fx + 12, fy + 6], [fx + 8, fy + 4], [fx + 5, fy + 5]], '#cdbb92').l(fx + 6, fy + 1, fx + 11, fy + 5, '#ece2c8'); // 부리는 두건 앞으로
  const it = L.item === 'bag' && b === 'hunter' ? 'trap' : L.item; // 덫사냥꾼은 강철 덫
  if (it && EX_ITEM[it]) EX_ITEM[it](g, 20, L.hat === 'beak' ? 20 : 16); // 부리를 가리지 않게 약병은 낮게
  if (L.noarm) return;
  if (L.item !== 'gun') g.r(19, L.hat === 'beak' ? 19 : 16, 2, 2, sk);
  else g.r(8, 18, 2, 2, sk).r(16, 12, 2, 2, sk);
}
/* 한 장: up 든 발 · sw 옷자락 · arm 뒷손 · bob 윗몸이 내려앉음 · lean 윗몸 기울기 */
function exGrid(L, up = 0, sw = 0, arm = 0, bob = 0, lean = 0, small = false) {
  const EX_W = small ? EX_W2 : 26,
    EX_H = small ? EX_H2 : 28,
    lo = small ? new PX8() : new PX(EX_W, EX_H),
    hi = small ? new PX8() : new PX(EX_W, EX_H);
  if (L.fl) {
    // v0.52 마지막 전직: 사람마다 따로 그린 그림(04j)
    const F = FL_ART[L.fl];
    F.legs(lo, up);
    F.body(hi, sw, arm, L.bare);
    if (!L.noarm) F.held(hi, arm);
  } else {
    exLegs(lo, L.b, up, L.A);
    exUpper(hi, L, sw, arm);
  }
  const rows = [];
  for (let y = 0; y < EX_H; y++) {
    let r = '';
    for (let x = 0; x < EX_W; x++) {
      const uy = y - bob,
        ux = x - lean,
        c = (uy >= 0 && ux >= 0 && ux < EX_W && hi.m[uy * EX_W + ux]) || lo.m[y * EX_W + x];
      r += !c ? '.' : c.length === 1 ? c : exTok(c);
    }
    rows.push(r);
  }
  return rows;
}
function exFrames(L, small = false) {
  const pad = g => g.map(r => '.' + r + '.'),
    G0 = (...a) => exGrid(L, ...[0, 0, 0, 0, 0].map((v, i) => a[i] || v), small);
  return {
    stand: pad(G0()),
    walk: [G0(0, 1, 0), G0(1, 0, -1, 1), G0(0, -1, 0), G0(2, 0, 1, 1)].map(pad),
    breathe: pad(G0(0, 0, 0, 1)),
    leanF: pad(G0(0, -1, 0, 0, 1)),
    leanB: pad(G0(0, 1, 0, 0, -1))
  };
}
for (const cid in CHARS) {
  CHARS[cid].look.b = cid;
  for (const br of CHARS[cid].branches)
    br.tiers.forEach((t, i) => {
      t.look.b = cid;
      t.look.n = i + 1;
    });
}
