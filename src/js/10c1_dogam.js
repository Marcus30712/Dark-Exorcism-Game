/* ======================= v0.76 괴물 도감의 카드 =======================
   설계: docs/superpowers/specs/2026-12-28-bestiary-cards-design.md
   도감 책자(docs/assets/bestiary)의 카드를 게임 안으로 옮겼다. 막(.dg-a)과 괴물(.dg-t)을 고르면 카드(.dg-c) 한 장이 바뀐다.
   글은 모든 괴물의 것을 겹쳐 두고 고른 것만 보인다(.on) → fitWin이 가장 긴 글로 재고, 고를 때 다시 그리지 않는다.
   그림은 고른 것 하나만 dgPaint가 그린다: 배경 → 빛무리 · 그림자 → 괴물 → 앞(안개 · 물결 · 구름) → 글이 놓이는 바탕으로 스며듦.
   자리와 빛은 책자를 그린 규칙 그대로다. 좌표는 배경의 칸(180×149)이고, 게임 난수는 쓰지 않는다 */
const DG_W = 180,
  DG_H = 149;
/* 놓이는 자리. 적지 않으면 땅(발밑에 그림자, 발목에 안개) */
const DG_AT = {
  ineo: 'sea',
  tanju: 'sea',
  imugi: 'sea',
  keunmegi: 'sea',
  cheongu: 'cloud',
  bulgae: 'cloud',
  geumhyeol: 'sky',
  inmyeonjo: 'sky',
  haejungjo: 'sky',
  mamyeongjo: 'sky',
  geuseunsae: 'sky',
  samdu: 'sky',
  twins: 'sky'
};
/* 스스로 빛나는 괴물 뒤의 빛무리: [색, 반지름(칸), 세기, 가운데 높이(키의 몫)] */
const DG_GLOW = {
  gwihwa: ['90,180,255', 30, 0.6, 0.5],
  gwigok: ['120,220,255', 28, 0.6, 0.42],
  taejagwi: ['255,232,160', 66, 0.62, 0.5],
  jigwi: ['255,128,40', 68, 0.62, 0.5],
  hwama: ['255,118,28', 72, 0.62, 0.5],
  bulgae: ['255,150,50', 58, 0.5, 0.55],
  keunmegi: ['120,255,230', 34, 0.5, 0.8],
  bulgasari: ['255,130,50', 34, 0.5, 0.45],
  jangjamari: ['255,170,70', 26, 0.5, 0.84]
};
/* 떼로 나오는 일반 괴물 열셋의 자리: [가운데 x, 발밑 y, 배율], 뒤에서 앞으로. 키가 작은 것일수록 크게 */
// prettier-ignore
const DG_FLOCK = {
  low: [[12, 105, 2], [39, 101, 2], [67, 104, 2], [114, 101, 2], [141, 105, 2], [168, 102, 2], [21, 118, 3], [60, 116, 3], [120, 117, 3], [159, 119, 3], [37, 135, 5], [143, 136, 5], [90, 140, 6]],
  mid: [[14, 105, 1], [37, 101, 1], [61, 104, 1], [121, 101, 1], [144, 105, 1], [167, 102, 1], [23, 118, 2], [61, 115, 2], [120, 116, 2], [158, 119, 2], [36, 136, 4], [145, 137, 4], [90, 140, 5]],
  tall: [[14, 106, 1], [37, 102, 1], [61, 105, 1], [121, 102, 1], [144, 106, 1], [167, 103, 1], [26, 120, 2], [61, 118, 2], [122, 119, 2], [155, 121, 2], [42, 137, 3], [140, 138, 3], [90, 140, 4]],
  sky: [[16, 59, 1], [42, 39, 1], [71, 50, 1], [115, 41, 1], [142, 54, 1], [164, 37, 1], [25, 91, 2], [64, 74, 2], [120, 70, 2], [156, 87, 2], [41, 122, 3], [141, 118, 3], [90, 109, 4]],
  sea: [[14, 114, 1], [37, 111, 1], [61, 113, 1], [121, 111, 1], [144, 114, 1], [167, 112, 1], [26, 123, 2], [62, 121, 2], [121, 122, 2], [155, 124, 2], [43, 137, 3], [139, 138, 3], [90, 143, 4]]
};
const DG_BASE = {sea: 147, cloud: 118, sky: 113}; // 홀로 서는 괴물의 발밑(땅은 141)
let dgSel = null; // 고른 괴물. 게임을 켜 둔 동안 기억한다
const dgAll = () => STAGES.flatMap((s, i) => dogamOf(i + 1));
const dgSpr = id => (BIG[id] && BIG[id].p1 ? (BIG[id].card ? BIG[id].card() : BIG[id].p1[0]) : ESPR2[id] ? ESPR2[id][0] : ESPR[id]);
/* br 밝기(멀수록 어둡다) · sh 그림자 · fl 뒤집음 */
function dgSpots(id) {
  const at = DG_AT[id];
  if (EN[id].c !== 'n') return [{x: 90, y: DG_BASE[at] || 141, z: 3, br: 1, sh: !at, fl: false}];
  const h = ESPR[id].hgt;
  return DG_FLOCK[at || (h <= 7 ? 'low' : h <= 10 ? 'mid' : 'tall')].map(([x, y, z], i) => ({
    x,
    y,
    z,
    br: i < 6 ? 0.6 : i < 10 ? 0.8 : i < 12 ? 0.94 : 1,
    sh: !at && i > 5,
    fl: i % 2 === 1
  }));
}

/* ── 달: 찰수록 높은 등급. 곁가지 보스는 둘레만 빛나는 월식 ── 1 밝음 · 0 그늘 · -1 달의 밖 */
function dgLit(c, i, j) {
  const u = i - 6,
    v = j - 6;
  if (u * u + v * v > 41) return -1;
  if (c === 's') return u * u + v * v > 22 ? 1 : 0;
  return u > Math.sqrt(Math.max(0, 42 - v * v)) * {n: 0.55, e: 0, m: -0.55, b: -1.1}[c] - 0.01 ? 1 : 0;
}
const dgMoons = {};
function dgMoon(c) {
  if (dgMoons[c]) return dgMoons[c];
  const m = document.createElement('canvas'),
    pit = (i, j) => c !== 'n' && ['8,4', '5,8', '9,8', '4,4'].includes(i + ',' + j);
  m.width = m.height = 13;
  const x = m.getContext('2d');
  for (let j = 0; j < 13; j++)
    for (let i = 0; i < 13; i++) {
      const l = dgLit(c, i, j);
      if (l < 0) continue;
      x.fillStyle = l ? (pit(i, j) ? '#d8c68e' : '#f2e3b4') : '#30334f';
      x.fillRect(i, j, 1, 1);
    }
  return (dgMoons[c] = m.toDataURL());
}

/* ── 그림 칸 ── */
const dgPics = {};
const DG_BGK = {twins: '10'}; // 제 막이 아닌 배경: 백작의 성 앞 마을의 큰 달
const dgKey = id => DG_BGK[id] || (DG_AT[id] === 'sea' && EN[id].st === 4 ? '4w' : String(EN[id].st));
function dgPic(k) {
  let p = dgPics[k];
  if (!p) {
    p = dgPics[k] = new Image();
    p.onload = () => dgSel && dgKey(dgSel) === k && dgDraw();
    p.src = DOGAM_BG[k][1];
  }
  return p.complete && p.naturalWidth ? p : null;
}
/* 배경을 모두 읽어 둔다(막을 넘길 때 빈 그림이 스치지 않게). decode()는 부르지 않는다: 사파리는 푸는 동안 그 그림을 아무것도 없는 것으로 그려, 처음 연 도감의 풍경이 빈 채로 남았다 */
const dgReady = () => Promise.all(Object.keys(DOGAM_BG).map(k => dgPic(k) || new Promise(f => dgPics[k].addEventListener('load', f, {once: true}))));
const dgCv = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
/* 그림에 색을 a만큼 덮은 것: 멀리 있는 괴물의 어두움과 못 만난 괴물의 그림자 */
function dgShade(im, col, a) {
  if (!a) return im;
  const c = dgCv(im.width, im.height),
    x = c.getContext('2d');
  x.drawImage(im, 0, 0);
  x.globalCompositeOperation = 'source-atop';
  x.globalAlpha = a;
  x.fillStyle = col;
  x.fillRect(0, 0, c.width, c.height);
  return c;
}
const dgMade = {}; // 한 번 만든 앞 그림(물결 · 구름)과 빛무리
const dgMake = (k, w, h, f) => {
  if (!dgMade[k]) f((dgMade[k] = dgCv(w, h)).getContext('2d'));
  return dgMade[k];
};
/* 물결: 물마루 아래는 물이 덮고, 아래로 갈수록 글의 바탕으로 어두워진다 */
function dgSea(st) {
  const [deep, mid, hi, foam, sd] = st === 4 ? ['#103038', '#235058', '#5c9a96', '#dcefe4', 1.3] : ['#1b2b3e', '#33506a', '#8fa9b8', '#e7eff1', 2.1];
  return dgMake('sea' + st, DG_W, DG_H, x => {
    const y0 = 132,
      put = (c, a, i, j, w = 1) => ((x.fillStyle = c), (x.globalAlpha = a), x.fillRect(i, j, w, 1)),
      top = [...Array(DG_W).keys()].map(i => Math.round(y0 + Math.sin(i * 0.075 + sd) * 2.4 + Math.sin(i * 0.19 + sd * 2) * 1.3));
    top.forEach((t, i) => {
      for (let j = t; j < DG_H; j++) put(deep, j - t < 9 ? 0.8 + (j - t) * 0.02 : 1, i, j);
    });
    for (let j = y0 + 3; j < DG_H; j += 3)
      for (let n = 0; n < 9; n++) {
        const a = Math.max(0, Math.round(hash(n, j + 13) * 200 - 10)),
          w = 6 + Math.round(hash(j, n) * 16);
        for (let i = a; i < Math.min(DG_W, a + w); i++) if (j > top[i] + 2) put(hash(n + 5, j) > 0.7 ? hi : mid, 0.9, i, j);
      }
    top.forEach((t, i) => {
      put(foam, 0.95, i, t);
      put(hi, 0.95, i, t + 1);
      if (hash(i, 9) > 0.82) put(foam, 1, i, t - 1 - Math.floor(hash(i, 3) * 3));
    });
  });
}
/* 구름 띠: 여섯 겹으로 옅어지는 물결 모양. 가운데 줄은 h */
const DG_CLOUD = 14;
const dgCloud = () =>
  dgMake('cloud', DG_W, DG_CLOUD * 2 + 9, x => {
    for (let j = 0; j < DG_CLOUD * 2 + 9; j++)
      for (let i = 0; i < DG_W; i++) {
        const w = Math.sin(i * 0.045 + 2.3) * 3.9 + Math.sin(i * 0.11 + 4.6) * 1.8,
          q = (((i & 1) * 2 + (j & 1) * 3) % 4) / 4 - 0.4,
          d = Math.abs(j - DG_CLOUD - 4 + w) / DG_CLOUD;
        if (d < 1) {
          x.fillStyle = `rgba(196,200,216,${((Math.max(0, Math.ceil((1 - d) * 6 + q)) / 6) * 0.92).toFixed(3)})`;
          x.fillRect(i, j, 1, 1);
        }
      }
  });
const DG_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dgHalo = ([rgb, r, a]) =>
  dgMake('halo' + rgb + r, r * 2 + 1, r * 2 + 1, x => {
    for (let j = 0; j <= 2 * r; j++)
      for (let i = 0; i <= 2 * r; i++) {
        const d = Math.hypot(i - r, j - r) / r,
          v = d < 1 ? Math.max(0, Math.min(7, Math.ceil((1 - d) * 7 + (DG_BAYER[(j & 3) * 4 + (i & 3)] / 16 - 0.47) * 0.9))) / 7 : 0;
        if (v) {
          x.fillStyle = `rgba(${rgb},${(v * v * a).toFixed(3)})`;
          x.fillRect(i, j, 1, 1);
        }
      }
  });
/* 그림 칸 W×H점에 얼마나 크게 그리나. k 배경 한 칸의 점 · C, R 칸에 드는 배경의 칸과 줄 · lift 발밑의 높이 · f 낮은 칸에서 줄이는 몫 · v 가장 앞에 선 것을 키우는 배수(소수는 버리고 그린다)
   낮은 칸에서는 떼는 통째로, 홀로 선 것은 발밑을 두고 몸만 줄인다(하늘과 구름의 것은 먼저 내려온다) */
function dgFit(id, W, H) {
  const {width: w, height: h} = dgSpr(id).n,
    S = dgSpots(id),
    at = DG_AT[id],
    k = Math.max(W / DG_W, H / DG_H),
    C = W / k,
    R = H / k;
  let lift = DG_H - S[0].y,
    f;
  if (EN[id].c !== 'n') {
    if (at === 'cloud' || at === 'sky') lift = Math.max(9, Math.min(lift, R - 5 - h * S[0].z));
    f = Math.min(1, (R - 5 - lift) / (h * S[0].z), (C - 10) / (w * S[0].z));
  } else f = Math.min(1, (R - 5) / Math.max(...S.map(s => DG_H - s.y + h * s.z)), (C - 6) / Math.max(...S.map(s => w * s.z)));
  return {k, C, R, lift, f, v: Math.max(...S.map(s => s.z)) * f * k};
}
/* 화면의 한 점에 몇 점씩 그리나. 괴물은 정수 배로 키우므로 낮거나 좁은 칸에서는 더 촘촘히 그려 줄인다(안 그러면 반만 하게 작아진다). 몸이 커서 버리는 소수가 4분의 1을 넘으면 두 배로 촘촘히(거인의 갑옷, v0.84) */
function dgDense(id, w, h, dpr) {
  const D = Math.max(dpr || 1, h < 120 ? 4 : w < 300 || h < 220 ? 2 : 1),
    {v} = dgFit(id, Math.round(w * D), Math.round(h * D)); // 그림판의 크기 그대로(반올림 전의 값으로 재면 2에서 모자라는 1.9995를 놓친다)
  return Math.floor(v) / v < 0.75 ? D * 2 : D;
}
/* 한 장을 그린다. cv의 크기(화면의 점)에 맞춰 배경을 아래에 붙여 채우고, 넘치는 위와 양옆을 자른다. 배경을 아직 못 읽었으면 false */
function dgPaint(cv, id, seen) {
  const e = EN[id],
    at = DG_AT[id],
    bg = dgPic(dgKey(id));
  if (!bg) return false;
  const W = cv.width,
    H = cv.height,
    x = cv.getContext('2d'),
    {k, C, R, lift, f} = dgFit(id, W, H),
    src = seen ? dgSpr(id).n : dgShade(dgSpr(id).n, '#07060c', 1),
    w = src.width,
    h = src.height,
    S = dgSpots(id),
    one = e.c !== 'n';
  // 배경: 칸이 고르게 보이도록 정수로 키운 뒤 맞는 크기로 줄인다
  {
    const n = Math.ceil(k),
      o = dgCv(Math.ceil(C) * n, Math.ceil(R) * n),
      q = o.getContext('2d');
    q.imageSmoothingEnabled = false;
    q.drawImage(bg, (DG_W - C) / 2, DG_H - R, C, R, 0, 0, o.width, o.height);
    x.imageSmoothingEnabled = true;
    x.drawImage(o, 0, 0, W, H);
    x.imageSmoothingEnabled = false;
  }
  const fx = one ? 1 : Math.min(1, ...S.map(s => (s.x === 90 ? 1 : (C / 2 - 1 - (w * s.z * f) / 2) / Math.abs(s.x - 90)))), // 양옆이 잘린 만큼 떼를 가운데로 모은다
    px = Math.max(1, Math.round(k)); // 그림자와 거품의 한 칸
  for (const s of S) {
    const z = Math.max(1, Math.floor(s.z * f * k)),
      X = Math.round(W / 2 + (s.x - 90) * k * fx),
      Y = Math.round(H - (one ? lift : (DG_H - s.y) * f) * k),
      im = dgShade(src, '#04040c', seen ? 1 - s.br : 0),
      gl = DG_GLOW[id];
    if (gl) {
      const r = gl[1] * (one ? f : (s.z / 4) * f) * k;
      x.globalAlpha = s.br;
      x.drawImage(dgHalo(gl), X - r, Y - h * z * gl[3] - r, r * 2, r * 2);
      x.globalAlpha = 1;
    }
    if (s.sh) {
      x.fillStyle = 'rgba(4,4,10,.4)';
      for (let j = -4; j <= 4; j++) {
        const r = Math.round((w * z * 0.44 * Math.sqrt(1 - (j * j) / 21)) / px) * px;
        x.fillRect(X - r, Y + j * px, r * 2, px);
      }
    }
    const cut = at === 'sea' && !one && s.z < 3 ? Math.round(h * 0.3) : 0; // 먼 인어는 물 위로 나온 만큼만
    x.save();
    x.translate(X, Y - h * z);
    if (s.fl) x.scale(-1, 1);
    x.drawImage(im, 0, 0, w, h - cut, -Math.round((w * z) / 2), 0, w * z, (h - cut) * z);
    x.restore();
    if (cut) {
      const n = Math.round((w * z * 0.75) / px);
      for (let i = -n; i < n; i++) {
        x.globalAlpha = 0.55 + s.br * 0.4;
        x.fillStyle = '#e8f6ee';
        if (hash(i + n, 3) > 0.12) x.fillRect(X + i * px, Y - cut * z, px, px);
        x.fillStyle = '#5c9a96';
        if (hash(i + n, 5) > 0.3) x.fillRect(X + i * px, Y - cut * z + px, px, px);
      }
      x.globalAlpha = 1;
    }
  }
  const lay = (im, y, a) => ((x.globalAlpha = a), x.drawImage(im, (DG_W - C) / 2, 0, C, im.height, 0, y, W, im.height * k), (x.globalAlpha = 1));
  if (at === 'sea') lay(dgSea(e.st), H - DG_H * k, 1);
  else if (at === 'cloud') lay(dgCloud(), H - (lift + 5 + DG_CLOUD + 4) * k, 1);
  else if (!at) {
    // 발목의 안개: 배경의 맨 아래 서른 줄을 아래로 갈수록 짙게 다시 덮는다
    const n = Math.min(30, Math.floor(R)),
      o = dgCv(W, Math.round(n * k)),
      q = o.getContext('2d'),
      g = q.createLinearGradient(0, 0, 0, o.height);
    q.imageSmoothingEnabled = false;
    q.drawImage(bg, (DG_W - C) / 2, DG_H - n, C, n, 0, 0, W, o.height);
    q.globalCompositeOperation = 'destination-in';
    for (const [p, a] of [
      [0, 0],
      [0.5, 0.25],
      [0.8, 0.62],
      [1, 1]
    ])
      g.addColorStop(p, `rgba(0,0,0,${a})`);
    q.fillStyle = g;
    q.fillRect(0, 0, W, o.height);
    x.drawImage(o, 0, H - o.height);
  }
  if (e.st === 7)
    for (let i = 0; i < 34; i++) {
      // 앞에 날리는 눈
      x.fillStyle = `rgba(255,255,255,${(0.6 + hash(i, 11) * 0.4).toFixed(2)})`;
      const s = hash(i, 13) > 0.8 ? 2 * px : px;
      x.fillRect(Math.round((hash(i, 17) * W) / px) * px, Math.round((hash(17, i) * (H - 16 * k)) / px) * px, s, s);
    }
  // 아래 끝은 글이 놓이는 바탕으로 스며든다
  const c = parseInt(DOGAM_BG[dgKey(id)][0].slice(1), 16);
  for (let j = 0, n = 15; j < n; j++) {
    x.fillStyle = `rgba(${c >> 16},${(c >> 8) & 255},${c & 255},${Math.pow((j + 1) / n, 1.5).toFixed(3)})`;
    x.fillRect(0, H - (n - j) * px, W, px);
  }
  return true;
}
/* 고른 괴물을 지금 칸의 크기에 맞춰 그린다. 칸의 크기가 바뀌는 때(고르기 · 창 크기 · 글꼴)마다 부른다 */
function dgDraw() {
  const s = $('#codex').querySelector('.dg-s'),
    c = s && s.querySelector('canvas');
  if (!c || !s.clientWidth || !s.clientHeight || !dgSel) return;
  if (!dgPics[10]) dgReady(); // 처음 열 때 열한 장을 모두 읽기 시작한다
  const {width: w, height: h} = s.getBoundingClientRect(), // 칸의 높이는 반 점일 수 있다: clientHeight는 반올림해서, 촘촘히 그릴수록 그림이 칸과 어긋난다(v0.84)
    D = dgDense(dgSel, w, h, window.devicePixelRatio);
  c.width = Math.round(w * D);
  c.height = Math.round(h * D);
  dgPaint(c, dgSel, !!meta.seen[dgSel]);
}

/* 이름은 언제나 한 줄이다: 칸보다 길면 그만큼 작게(영어의 긴 이름, 좁은 휴대폰). fitWin이 줄인 정도를 바꿀 때마다 부른다.
   글자의 너비가 크기에 꼭 비례하지는 않아(사파리 엔진에서 2.6점이 남았다) 줄인 것은 다시 잰다 */
function dgNames() {
  let L = [...$('#codex').querySelectorAll('.dg-x h4')];
  for (const h of L) h.style.fontSize = '';
  for (let n = 0; n < 4 && L.length; n++) {
    const r = L.map(h => [h.scrollWidth / h.clientWidth, parseFloat(getComputedStyle(h).fontSize)]);
    L = L.filter((h, i) => r[i][0] > 1 && (h.style.fontSize = Math.floor((r[i][1] / r[i][0]) * 2) / 2 - (n ? 0.5 : 0) + 'px'));
  }
}

/* ── 글과 고르는 곳 ── */
const dgCat = c => ({n: _t('일반'), e: _t('엘리트'), m: _t('중간 보스'), b: _t('막 보스'), s: _t('곁가지 보스')})[c];
/* 어디에서 만나는가: 막의 이름, 곁가지 보스는 「제1막 뒤 · 이발소 지하실」 */
const dgWhere = id => {
  const h = EN[id].c === 's' && Object.values(HID).find(h => h.boss === id),
    s = STAGES[EN[id].st - 1];
  return h ? _t('{s} 뒤 · {n}', {s: s.sub, n: h.n}) : actT(s);
};
function dgText(id) {
  const e = EN[id],
    m = meta.seen[id],
    n = m && {k: (+m.k || 0).toLocaleString()}, // 쓰러뜨릴 수 없는 갑옷은 「따돌림」(v0.84)
    row = (k, l, t) => `<p class="dg-v"><i class="${k}">${l}</i><span>${t}</span></p>`;
  return (
    `<div class="dg-h"><img src="${dgMoon(e.c)}" alt=""><div><b>${dgCat(e.c)}</b><small>${dgWhere(id)}</small></div>` +
    `${m ? `<em>${e.keep ? _t('따돌림 {k}', n) : _t('퇴치 {k}', n)}</em>` : ''}<h4>${m ? e.n : '???'}</h4></div>` +
    `<div class="dg-b"><p>${m ? e.d : _t('아직 만나지 못했다.')}</p>` +
    (m
      ? (ELITE_RAGE[id] ? row('r', _t('성나면'), ELITE_RAGE[id].d) : '') +
        (e.sk || []).map(q => row('n', _t('공격'), `<b>${qt(q.n)}</b> ${q.d}`)).join('') + // 곁가지 보스의 공격 셋
        (NEWM[id] || []).map((q, i) => row(i ? 'h' : 'n', i ? _t('어려움') : _t('보통부터'), `<b>${qt(q.n)}</b> ${q.d}`)).join('') +
        `<p class="dg-o">${_t('출처: {s}', {s: e.src})}</p>`
      : '') +
    '</div>'
  );
}
/* 고르는 칸의 그림. 도트마다 한 번만 만든다(설정 「그림 다듬기」를 바꾸면 도트가 다른 것이 되어 새로 만든다) */
const dgTiles = new Map();
function dgTile(id) {
  const c = dgSpr(id).n;
  if (!dgTiles.has(c)) dgTiles.set(c, big(c, 1));
  return dgTiles.get(c);
}
function dgHTML() {
  if (!dgSel) dgSel = dgAll()[0];
  const at = EN[dgSel].st;
  return (
    `<div class="dg"><div class="dg-l"><div class="dg-a" role="group" aria-label="${_t('막|도감')}">` +
    STAGES.map((s, i) => `<button data-a="${i + 1}" aria-pressed="${i + 1 === at}" aria-label="${actT(s)}">${i + 1}</button>`).join('') +
    '</div>' +
    STAGES.map(
      (s, i) =>
        `<div class="dg-r${i + 1 === at ? ' on' : ''}" data-r="${i + 1}"><span><small>${s.sub}</small>${s.name}</span>${dogamOf(i + 1)
          .map(id => {
            const m = meta.seen[id];
            return `<button class="dg-t${m ? '' : ' unk'}" data-k="${id}" aria-pressed="${id === dgSel}" aria-label="${m ? EN[id].n : '???'} · ${dgCat(EN[id].c)}"><img src="${dgTile(id)}" alt=""><img class="dg-m" src="${dgMoon(EN[id].c)}" alt=""></button>`;
          })
          .join('')}</div>`
    ).join('') +
    `</div><div class="dg-c" style="--dgb:${DOGAM_BG[at][0]}"><div class="dg-s"><canvas aria-hidden="true"></canvas></div><div class="dg-xs">` +
    dgAll()
      .map(id => `<div class="dg-x${id === dgSel ? ' on' : ''}" data-d="${id}">${dgText(id)}</div>`)
      .join('') +
    `</div><button class="dg-p" aria-label="${_t('앞 괴물')}">‹</button><button class="dg-n" aria-label="${_t('다음 괴물')}">›</button></div></div>`
  );
}
function dgPick(id) {
  dgSel = id;
  const b = $('#codexBody'),
    st = String(EN[id].st),
    c = b.querySelector('.dg-c');
  viewPick(b, id);
  for (const a of b.querySelectorAll('[data-a]')) a.setAttribute('aria-pressed', a.dataset.a === st);
  for (const r of b.querySelectorAll('[data-r]')) r.classList.toggle('on', r.dataset.r === st);
  if (c) c.style.setProperty('--dgb', DOGAM_BG[st][0]);
  dgDraw();
}
const dgAct = n => dgPick(dogamOf(n)[0]);
const dgGo = s => {
  const L = dgAll();
  dgPick(L[(L.indexOf(dgSel) + s + L.length) % L.length]);
};
$('#codexBody').addEventListener('click', e => {
  const b = e.target.closest('[data-k],[data-a],.dg-p,.dg-n');
  if (!b || codexTab !== 'dogam') return;
  if (b.dataset.k) dgPick(b.dataset.k);
  else if (b.dataset.a) dgAct(+b.dataset.a);
  else dgGo(b.className === 'dg-p' ? -1 : 1);
});
