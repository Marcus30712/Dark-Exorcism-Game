/* ======================= v0.49 장판의 새 그림 =======================
   설계: docs/superpowers/specs/2026-12-24-zone-visuals-design.md
   장판마다 「재질」을 하나 고르고(ZMAT), 재질이 바닥 얼룩 · 안에 든 것 · 나고 지는 모습을 그린다.
   규칙(범위·피해·시간)은 읽기만 한다. 게임 난수(rand·Math.random)를 쓰지 않는다 — hash()·G.time만.
   진짜 범위(가로 r · 세로 r×0.75)는 늘 점선으로 그리고, 얼룩은 그 안쪽으로만 들어간다.
   새 장판을 넣을 때: kind가 있으면 ZKIND에, 없으면 기술 이름표를 ZSRC에 적는다. 안 적어도 plain으로 그려진다. */
// c = [그림자, 바닥, 속 얼룩, 가장자리, 범위 선] · k = 가장자리의 울퉁불퉁함 · thin = 바탕을 옅게(안의 그림이 주인공) · soft = 조금 옅게
const ZMAT = {
  poison: {c: ['#160a22', '#4a2278', '#7a3cb8', '#c890ff', '#e0b0ff']},
  meadow: {c: ['#1a2412', '#35582a', '#46703a', '#7fc86a', '#c8ffb0'], k: 0.14},
  ember: {c: ['#1a0c08', '#4a1c10', '#8a3414', '#ff9a4a', '#ffd0a0']},
  smoke: {c: ['#1a1a18', '#66665a', '#8e8e7e', '#dcdcc6', '#f4f4e2'], soft: 1}, // 비소 연기: 잿빛 흰색(v0.62). 보라는 독 웅덩이 · 괴물의 보라 연기와, 초록은 약초원 · 괴물의 독과, 노랑은 괴물의 번개와 헷갈린다
  tonic: {c: ['#0c1a22', '#1e4a5a', '#3a8a9a', '#8fe0e8', '#c8f8ff']},
  ink: {c: ['#08080c', '#16141c', '#2a2630', '#6a6478', '#b8b0c8'], k: 0.16},
  star: {c: ['#0a0a24', '#2a2a78', '#4444a8', '#c8a24a', '#fff6d0'], k: 0.03, soft: 1},
  gust: {c: ['#101820', '#2e4c64', '#4a7088', '#bfe0ff', '#e8f6ff'], soft: 1},
  trapfield: {c: ['#141010', '#52443a', '#6a5a4a', '#8a7a68', '#efe6d2'], thin: 1},
  leadrain: {c: ['#141010', '#52443a', '#6a5a4a', '#c9a06a', '#ffe0a8'], thin: 1},
  lens: {c: null, mix: col => ['#100c0a', '#54473a', pxMix(col, '#6a5c4a', 0.85), '#c8b890', '#fff6d0'], k: 0.03, soft: 1}, // 사진사의 삼각대: 세피아 바닥에 렌즈 빛만 살짝. 붉은 렌즈라도 바닥을 붉게 하지 않는다(괴물의 내려찍기와 헷갈린다)
  confetti: {c: ['#24101c', '#5a2c48', '#7a4062', '#ff9ac0', '#ffe0ee'], k: 0.08, bits: 1}, // 곡예사의 색종이
  plain: {c: null}
};
const ZKIND = {pool: 'poison', herb: 'meadow', fire: 'ember', gust: 'gust', rice: 'trapfield', arrows: 'leadrain', flag: 'lens', petal: 'confetti'},
  ZSRC = {arsenic: 'smoke', reagent: 'tonic', quill: 'ink', call: 'star'},
  ZPLAIN = {},
  ZDECO = {};
function zoneMat(z) {
  return ZKIND[z.kind] || (!z.kind && ZSRC[z.src]) || 'plain';
}
const zPlainCols = col => ZPLAIN[col] || (ZPLAIN[col] = [pxMix(col, '#000000', 0.85), pxMix(col, '#000000', 0.6), pxMix(col, '#000000', 0.35), col, lite(col)]);
/* 재질의 다섯 색. 정해진 색이 없으면 장판 자기 색에서 만든다(mix가 있으면 그 식으로) */
function zoneCols(M, col) {
  if (M.c) return M.c;
  if (!M.mix) return zPlainCols(col);
  const C = M.memo || (M.memo = {});
  return C[col] || (C[col] = M.mix(col));
}
const zEase = t => 1 - (1 - t) * (1 - t),
  zSeed = z => Math.abs(Math.round(z.x * 7 + z.y * 3)) % 97;
/* 울퉁불퉁한 얼룩의 둘레: 진짜 타원에서 안쪽으로만 들어간다(최대 2k) */
function zBlob(x, y, r, ry, sd, k = 0.1, n = 28) {
  const t = ZC || b;
  t.beginPath();
  for (let i = 0; i <= n; i++) {
    const j = i % n,
      a = (j / n) * TAU,
      q = 1 - 2 * k * (hash(j * 3 + 1, sd) * 0.6 + hash(j * 5 + 2, sd + 5) * 0.4),
      px = x + Math.cos(a) * r * q,
      py = y + Math.sin(a) * ry * q;
    if (i) t.lineTo(px, py);
    else t.moveTo(px, py);
  }
  t.closePath();
}
/* 진짜 범위: 가는 점선 */
function zRange(z, col, f) {
  const t = ZC || b;
  t.globalAlpha = 0.45 * f;
  t.strokeStyle = col;
  t.lineWidth = 1;
  t.setLineDash([2, 3]);
  t.beginPath();
  t.ellipse(z.x, z.y, z.r, z.r * 0.75, 0, 0, TAU);
  t.stroke();
  t.setLineDash([]);
}
/* 움직이지 않는 바닥(얼룩 겹칠·테)은 한 번만 그려 두고 다시 쓴다. 장판이 수십 개 겹쳐도 장판 하나에 그림 한두 장 붙이는 값만 든다.
   열쇠가 300개를 넘으면 모두 버리고 다시 만든다(크기·색·모양 씨앗이 정해져 있어 보통은 수십 개). */
const ZBASE = new Map();
let ZC = null;
function zBaseSpr(key, w, h, draw) {
  let c = ZBASE.get(key);
  if (c) return c;
  if (ZBASE.size > 300) ZBASE.clear();
  c = document.createElement('canvas');
  c.width = Math.max(2, Math.ceil(w / 2) * 2);
  c.height = Math.max(2, Math.ceil(h / 2) * 2);
  ZC = c.getContext('2d'); // 그리는 동안 얼룩·테 도우미가 이 그림판에 그린다
  try {
    draw(c.width / 2, c.height / 2, ZC);
  } finally {
    ZC = null;
  }
  ZBASE.set(key, c);
  return c;
}
// 그림 한 장을 (x, y)에 가운데를 맞춰 붙인다. g < 1이면 가운데서 퍼지는 중(줄여 그림)
function zPut(c, x, y, g = 1) {
  if (g >= 1) b.drawImage(c, R(x - c.width / 2), R(y - c.height / 2));
  else if (g > 0.02) b.drawImage(c, x - (c.width * g) / 2, y - (c.height * g) / 2, c.width * g, c.height * g);
}
const zKr = r => Math.round(r * 2) / 2;
/* 장판이 많이 겹치면 장판 하나의 장식 수를 줄인다 */
// 그리는 순서: 넓은 장판부터(작은 것이 위에 온다). 큰 연기가 그 안의 약초원·웅덩이를 덮지 않게.
// 그림 순서만 바꾼다. G.zones 자체의 순서(규칙이 도는 순서)는 건드리지 않는다. 같은 크기는 깔린 순서 그대로.
function zoneOrder() {
  return G.zones.length < 2 ? G.zones : G.zones.slice().sort((p, q) => q.r - p.r);
}
function zoneBudget() {
  return G.zones.length > 6 ? 0.5 : 1;
}
/* 퇴마사 장판 하나를 그린다 */
function drawZoneLook(z) {
  const key = zoneMat(z),
    M = ZMAT[key],
    c = zoneCols(M, z.col),
    age = z.max > 0 ? Math.max(0, z.max - z.life) : 9,
    g = zEase(Math.min(1, age / 0.35)), // 깔릴 때 가운데서 퍼진다
    f = Math.min(1, Math.max(0, z.life) / 0.5), // 끝나기 0.5초 전부터 옅어진다
    sd = z.follow ? 7 : zSeed(z), // 따라 움직이는 장판은 모양이 흔들리지 않게 씨앗을 묶는다
    r = z.r * g,
    ry = r * 0.75,
    k = M.k || 0.1,
    A = M.thin ? 0.75 : M.soft ? 0.8 : 1;
  if (LOW) {
    // 절약 모드: 얼룩 한 겹 + 범위 선(실선)만. 장식과 겹칠은 없다. 덫과 삼각대는 그것이 곧 기술이라 바탕에 한 번 새겨 둔다
    const lr = zKr(z.r),
      item = z.kind === 'flag' || z.kind === 'rice',
      low = zBaseSpr('pl|' + key + '|' + (M.c ? '' : z.col) + '|' + lr + '|' + sd, lr * 2 + 4, Math.max(lr * 1.5 + 4, item ? 44 : 0), (x, y, t) => {
        t.globalAlpha = 0.75 * A;
        t.fillStyle = c[1];
        zBlob(x, y, lr * 0.95, lr * 0.75 * 0.95, sd + 3, k, 12);
        t.fill();
        t.globalAlpha = 0.5;
        t.strokeStyle = c[3];
        t.lineWidth = 1;
        zEllipse(x, y, lr);
        t.stroke();
        if (M.bits) zBits(x, y, lr, lr * 0.75, sd, t);
        if (item) zoneItems({kind: z.kind, col: z.col, x, y, r: lr}, 1, t);
      });
    b.globalAlpha = f;
    zPut(low, z.x, z.y, g < 1 ? Math.max(0.3, g) : 1);
    if (z.r >= 14 && age < 1) emblem(z.src, z.x, z.y - z.r * 0.75, Math.min(1, (1 - age) * 3) * f);
    b.globalAlpha = 1;
    return true;
  }
  const zr = zKr(z.r),
    zy = zr * 0.75,
    base = zBaseSpr('p|' + key + '|' + (M.c ? '' : z.col) + '|' + zr + '|' + sd, zr * 2 + 6, zy * 2 + 8, (x, y, t) => {
      t.globalAlpha = 0.55 * A;
      t.fillStyle = c[0];
      zBlob(x, y + 1.5, zr, zy, sd, k);
      t.fill();
      t.globalAlpha = 0.7 * A;
      t.fillStyle = c[1];
      zBlob(x, y, zr * 0.95, zy * 0.95, sd + 3, k);
      t.fill();
      t.globalAlpha = 0.6 * A;
      t.fillStyle = c[2];
      zBlob(x - zr * 0.06, y - zy * 0.1, zr * 0.62, zy * 0.56, sd + 9, k + 0.06);
      t.fill();
      t.globalAlpha = 0.9 * A;
      t.strokeStyle = c[3];
      t.lineWidth = 1;
      zBlob(x, y, zr * 0.95, zy * 0.95, sd + 3, k);
      t.stroke();
      if (M.bits) zBits(x, y, zr, zy, sd, t);
    }),
    range = zBaseSpr('r|' + c[4] + '|' + zr, zr * 2 + 4, zy * 2 + 4, (x, y) => zRange({x, y, r: zr}, c[4], 1));
  b.globalAlpha = f;
  zPut(base, z.x, z.y, g);
  zPut(range, z.x, z.y);
  if (z.r >= 14 && age < 1) emblem(z.src, z.x, z.y - z.r * 0.75, Math.min(1, (1 - age) * 3) * f); // 기술 아이콘은 깔리는 순간 1초만
  const D = ZDECO[key];
  if (D && !LOW) D(z, {r, ry, f, g, age, sd, n: zoneBudget(), c}); // 절약 모드는 얼룩과 범위 선만
  b.globalAlpha = 1;
  return true;
}

/* 바닥에 깔린 색종이 조각(움직이지 않는다) */
const ZPAPER = ['#ffd86a', '#ff8ab0', '#8fd3ff', '#7fe07f', '#f2e6d2', '#c89aff'];
function zBits(x, y, r, ry, sd, t) {
  const n = Math.min(110, Math.max(16, Math.round((r * r) / 9)));
  t.globalAlpha = 0.95;
  for (let i = 0; i < n; i++) {
    const a = hash(i, sd + 121) * TAU,
      d = Math.sqrt(hash(i, sd + 122)) * 0.86,
      w = hash(i, sd + 123) < 0.5 ? 2 : 1;
    t.fillStyle = ZPAPER[i % ZPAPER.length];
    t.fillRect(R(x + Math.cos(a) * r * d), R(y + Math.sin(a) * ry * d), w, 3 - w);
  }
}
/* ---------- 재질별 장식 ---------- 작은 물건은 글자 격자 그림(ZSPR), 나머지는 점과 선. q = {r, ry, f, g, age, sd, n(예산), c} */
const ZSPR = (() => {
  const P = {w: '#fff6d0', y: '#ffd86a', o: '#e0902a', p: '#ff9ac0', P: '#c85a8a', g: '#7fd86a', G: '#3f8f3f', b: '#e8c8ff', B: '#6a2ea8', r: '#ff7a2a', R: '#8a2a10', c: '#c8f8ff', C: '#6ac0d0', s: '#fff6c0'},
    m = rows => mk(rows, P);
  return {
    flower: [m(['.w.', 'wyw', '.w.']), m(['.p.', 'pPp', '.p.']), m(['.y.', 'yoy', '.y.'])],
    bubble: [m(['b']), m(['bb', 'bb']), m(['.bb.', 'bB.b', 'b..b', '.bb.'])],
    pop: m(['b..b', '....', '....', 'b..b']),
    ember: [m(['.y.', 'yry', '.r.']), m(['r', 'R'])],
    blaze: [mk(['.y.', 'yry', '.r.'], {y: '#e0f6ff', r: '#5ab4ff'}), mk(['r', 'R'], {r: '#5ab4ff', R: '#1a3a9a'})],
    drop: m(['.c.', 'cCc', 'cwc', '.c.']),
    spark: m(['.s.', 'sss', '.s.']),
    leaf: [m(['.g', 'gG']), m(['g.', 'Gg'])],
    star: [m(['s']), m(['.s.', 'sws', '.s.']), m(['..s..', '..s..', 'sswss', '..s..', '..s..'])]
  };
})();
const zSpr = (s, x, y) => b.drawImage(s, R(x - s.width / 2), R(y - s.height / 2)),
  zN = (base, q) => Math.max(2, Math.round(base * q.n)),
  zIn = (z, q, i, sd, sx = 1.3, sy = 1.1) => [z.x + (hash(i, sd) - 0.5) * q.r * sx, z.y + (hash(i, sd + 1) - 0.5) * q.ry * sy]; // 얼룩 안의 정해진 자리
function zRipples(z, q, col, n = 3, sp = 0.45) {
  b.strokeStyle = col;
  b.lineWidth = 1;
  for (let i = 0; i < n; i++) {
    const t = (G.time * sp + i / n) % 1;
    b.globalAlpha = (1 - t) * 0.55 * q.f;
    b.beginPath();
    b.ellipse(z.x + Math.cos(i * 2.4 + q.sd) * q.r * 0.35, z.y + Math.sin(i * 1.7 + q.sd) * q.ry * 0.35, 2 + t * 7, (2 + t * 7) * 0.55, 0, 0, TAU);
    b.stroke();
  }
}
function zRise(z, q, spr, n, h = 14, sp = 0.5) { // 위로 피어오르는 것
  for (let i = 0; i < n; i++) {
    const t = (G.time * sp + i / n + q.sd * 0.07) % 1;
    b.globalAlpha = (1 - t) * 0.9 * q.f;
    zSpr(spr, z.x + Math.cos(i * 2.3 + q.sd) * q.r * 0.5 + Math.sin(t * 6 + i) * 2, z.y + Math.sin(i * 1.9 + q.sd) * q.ry * 0.4 - 4 - t * h);
  }
}
/* 불의 색 두 벌: 붉은 불, 푸른 불(스프링힐드 잭) */
const ZFIRE = {
  red: {crack: '#140604', glow: '#ff9a4a', core: '#ffb060', spr: 'ember', hi: '#ffd86a', lo: '#ff7a2a'},
  blue: {crack: '#04081a', glow: '#5ab4ff', core: '#9ad8ff', spr: 'blaze', hi: '#e0f6ff', lo: '#5ab4ff'}
};
Object.assign(ZDECO, {
  // 독: 잔물결 · 올라와 터지는 기포 · 피어오르는 독기
  poison(z, q) {
    zRipples(z, q, '#d8b0ff');
    const n = zN(Math.max(4, q.r / 6), q);
    for (let i = 0; i < n; i++) {
      const ph = (G.time * (0.6 + hash(i, q.sd + 3) * 0.5) + hash(i, q.sd)) % 1,
        [x, y] = zIn(z, q, i, q.sd + 11);
      b.globalAlpha = 0.95 * q.f;
      zSpr(ph < 0.78 ? ZSPR.bubble[Math.min(2, Math.floor(ph * 3.9))] : ZSPR.pop, x, y - ph * 3);
    }
    b.fillStyle = '#b07ae8';
    for (let i = 0; i < zN(3, q); i++) {
      const t = (G.time * 0.5 + i / 3 + q.sd * 0.1) % 1;
      b.globalAlpha = (1 - t) * 0.6 * q.f;
      b.fillRect(R(z.x + Math.cos(i * 2.1 + q.sd) * q.r * 0.5 + Math.sin(t * 6 + i) * 2), R(z.y - q.ry * 0.3 - t * 16), 2, 2);
    }
  },
  // 풀밭: 자라나는 풀과 꽃 · 차오르는 반짝임
  meadow(z, q) {
    const n = Math.min(46, zN(Math.max(8, (z.r * z.r) / 40), q)),
      L = [];
    for (let i = 0; i < n; i++) {
      const px = (hash(i, q.sd) - 0.5) * 2,
        py = (hash(i, q.sd + 4) - 0.5) * 2;
      if (px * px + py * py <= 0.8) L.push([z.x + px * q.r * 0.92, z.y + py * q.ry * 0.92, i]);
    }
    L.sort((a, c) => a[1] - c[1]);
    for (const [x, y, i] of L) {
      const grow = Math.min(1, Math.max(0, (q.age - hash(i, q.sd + 7) * 0.6) / 0.45)),
        h = Math.round((3 + hash(i, q.sd + 8) * 4) * grow * q.f),
        sw = Math.round(Math.sin(G.time * 2 + i) * 0.7);
      if (h < 1) continue;
      b.globalAlpha = q.f;
      b.fillStyle = '#3f8f3f';
      b.fillRect(R(x), R(y - h), 1, h);
      b.fillStyle = '#7fd86a';
      b.fillRect(R(x - 1 + sw), R(y - h + 1), 1, 1);
      b.fillRect(R(x + 1 + sw), R(y - h + 2), 1, 1);
      if (hash(i, q.sd + 9) < 0.38 && grow >= 1) zSpr(ZSPR.flower[i % 3], x + sw + 0.5, y - h - 1);
    }
    zRise(z, q, ZSPR.spark, zN(3, q), 12, 0.6);
  },
  // 잉걸불: 그을린 금 · 깜빡이는 불씨 · 튀어 오르는 불티
  ember(z, q) {
    const F = q.fire || ZFIRE.red;
    b.strokeStyle = F.crack;
    b.lineWidth = 1;
    b.globalAlpha = 0.85 * q.f;
    for (let i = 0; i < 4; i++) {
      let a = (i / 4) * TAU + hash(i, q.sd) * 1.2,
        x = z.x + Math.cos(a) * q.r * 0.15,
        y = z.y + Math.sin(a) * q.ry * 0.15;
      b.beginPath();
      b.moveTo(x, y);
      for (let s = 0; s < 3; s++) {
        a += (hash(i * 7 + s, q.sd + 2) - 0.5) * 1.1;
        x += Math.cos(a) * q.r * 0.22;
        y += Math.sin(a) * q.ry * 0.22;
        b.lineTo(x, y);
      }
      b.stroke();
    }
    b.globalAlpha = (0.22 + 0.12 * Math.sin(G.time * 5 + q.sd)) * q.f; // 달아오른 가운데가 숨 쉰다
    b.fillStyle = F.glow;
    zBlob(z.x, z.y, q.r * 0.5, q.ry * 0.45, q.sd + 13, 0.18);
    b.fill();
    const n = zN(Math.max(5, q.r / 3.5), q);
    for (let i = 0; i < n; i++) {
      const [x, y] = zIn(z, q, i, q.sd + 21),
        v = Math.sin(G.time * (5 + hash(i, q.sd) * 6) + i * 2.3);
      b.globalAlpha = q.f * (0.55 + 0.45 * v);
      zSpr(ZSPR[F.spr][v > 0.2 ? 0 : 1], x, y);
    }
    for (let i = 0; i < zN(4, q); i++) {
      const t = (G.time * 0.9 + i / 4 + q.sd * 0.13) % 1;
      b.globalAlpha = (1 - t) * q.f;
      b.fillStyle = t < 0.5 ? F.hi : F.lo;
      b.fillRect(R(z.x + Math.cos(i * 2.6 + q.sd) * q.r * 0.55 + Math.sin(t * 9 + i) * 1.5), R(z.y + Math.sin(i * 1.3 + q.sd) * q.ry * 0.4 - t * 15), 1, 1);
    }
  },
  // 연기: 천천히 도는 연기 덩이
  smoke(z, q) {
    const n = zN(5, q);
    for (let i = 0; i < n; i++) {
      const a = G.time * 0.35 + (i / n) * TAU + q.sd,
        d = 0.3 + 0.25 * Math.sin(G.time * 0.5 + i * 1.7),
        x = z.x + Math.cos(a) * q.r * d,
        y = z.y + Math.sin(a) * q.ry * d - 2,
        s = q.r * (0.2 + 0.07 * Math.sin(G.time * 0.8 + i));
      b.globalAlpha = 0.34 * q.f;
      b.fillStyle = q.c[3];
      for (const [dx, dy, k] of [[0, 0, 1], [s * 0.7, -s * 0.25, 0.7], [-s * 0.6, s * 0.2, 0.75]]) {
        b.beginPath();
        b.ellipse(x + dx, y + dy, s * k, s * k * 0.7, 0, 0, TAU);
        b.fill();
      }
      b.globalAlpha = 0.4 * q.f;
      b.fillStyle = q.c[4];
      b.fillRect(R(x - s * 0.3), R(y - s * 0.45), Math.max(2, Math.round(s * 0.5)), 1);
    }
  },
  // 약물: 맑은 물결 · 떠오르는 방울 · 십자 반짝임
  tonic(z, q) {
    zRipples(z, q, '#c8f8ff', 2, 0.6);
    for (let i = 0; i < zN(Math.max(3, q.r / 9), q); i++) {
      const t = (G.time * (0.4 + hash(i, q.sd) * 0.3) + hash(i, q.sd + 2)) % 1,
        [x, y] = zIn(z, q, i, q.sd + 31, 1.1, 0.9);
      b.globalAlpha = Math.min(1, (1 - t) * 1.6) * q.f;
      zSpr(ZSPR.drop, x, y - t * 9);
    }
    zRise(z, q, ZSPR.spark, zN(3, q), 13, 0.7);
  },
  // 잉크: 번지는 먹물 얼룩 · 윤기 · 튀는 방울
  ink(z, q) {
    b.fillStyle = '#050508';
    for (let i = 0; i < zN(6, q); i++) {
      const a = (i / 6) * TAU + hash(i, q.sd) * 0.8,
        d = 0.55 + hash(i, q.sd + 3) * 0.25,
        s = q.r * (0.1 + hash(i, q.sd + 5) * 0.08) * (0.85 + 0.15 * Math.sin(G.time * 1.3 + i));
      b.globalAlpha = 0.85 * q.f;
      b.beginPath();
      b.ellipse(z.x + Math.cos(a) * q.r * d, z.y + Math.sin(a) * q.ry * d, s, s * 0.7, 0, 0, TAU);
      b.fill();
    }
    b.fillStyle = '#8a84a0';
    for (let i = 0; i < zN(4, q); i++) {
      const [x, y] = zIn(z, q, i, q.sd + 41, 1, 0.8);
      b.globalAlpha = (0.35 + 0.35 * Math.sin(G.time * 2.2 + i * 1.9)) * q.f;
      b.fillRect(R(x), R(y), 3, 1);
    }
    for (let i = 0; i < zN(4, q); i++) { // 톡 튀었다 떨어지는 방울
      const t = (G.time * 0.8 + i / 4 + q.sd * 0.11) % 1,
        [x, y] = zIn(z, q, i, q.sd + 51, 1.2, 1);
      b.globalAlpha = q.f;
      b.fillStyle = '#16141c';
      b.fillRect(R(x + (t - 0.5) * 6), R(y - Math.sin(t * Math.PI) * 8), 2, 2);
      b.fillStyle = '#6a6478';
      b.fillRect(R(x + (t - 0.5) * 6), R(y - Math.sin(t * Math.PI) * 8), 1, 1);
    }
  },
  // 별빛: 천천히 도는 별자리 선과 반짝이는 별
  star(z, q) {
    const n = 6,
      pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + G.time * 0.18 + hash(i, 17) * 0.5,
        d = 0.45 + hash(i, 23) * 0.38;
      pts.push([z.x + Math.cos(a) * q.r * d, z.y + Math.sin(a) * q.ry * d]);
    }
    b.strokeStyle = '#c8a24a';
    b.lineWidth = 1;
    b.globalAlpha = 0.45 * q.f;
    b.beginPath();
    pts.forEach(([x, y], i) => (i ? b.lineTo(x, y) : b.moveTo(x, y)));
    b.stroke();
    pts.forEach(([x, y], i) => {
      const v = Math.sin(G.time * 3 + i * 1.7);
      b.globalAlpha = (0.7 + 0.3 * v) * q.f;
      zSpr(ZSPR.star[i % 3 === 0 ? (v > 0 ? 2 : 1) : v > 0.3 ? 1 : 0], x, y);
    });
    zRise(z, q, ZSPR.star[0], zN(4, q), 16, 0.5);
  },
  // 돌풍: 도는 바람 줄기와 날리는 잎
  gust(z, q) {
    b.lineWidth = 1;
    for (let i = 0; i < zN(3, q); i++) {
      const a0 = G.time * 4 + (i / 3) * TAU,
        k = 0.4 + i * 0.22;
      b.globalAlpha = 0.65 * q.f;
      b.strokeStyle = i % 2 ? '#bfe0ff' : '#e8f6ff';
      b.beginPath();
      b.ellipse(z.x, z.y, q.r * k, q.ry * k, 0, a0, a0 + 1.7);
      b.stroke();
    }
    for (let i = 0; i < zN(4, q); i++) {
      const a = G.time * 3.2 + (i / 4) * TAU,
        d = 0.5 + 0.3 * Math.sin(G.time * 1.3 + i);
      b.globalAlpha = q.f;
      zSpr(ZSPR.leaf[(Math.floor(G.time * 6) + i) % 2], z.x + Math.cos(a) * q.r * d, z.y + Math.sin(a) * q.ry * d - 3 - Math.sin(G.time * 5 + i) * 2);
    }
  },
  // 덫밭: 지금의 강철 덫 그림 + 톱니에 스치는 빛
  trapfield(z, q) {
    if (q.age < 0.25) return; // 바닥이 퍼진 뒤에 덫이 놓인다
    zoneItems(z, q.f);
    for (let i = 0; i < zN(5, q); i++) {
      const t = (G.time * 0.9 + i / 5) % 1,
        j = Math.floor(G.time * 0.9 + i / 5) + i * 5,
        m = j % Math.max(4, Math.round(z.r / 5)), // 옛 그림이 덫을 놓는 자리와 같은 식
        ox = Math.cos(m * 2.4 + z.x * 0.1) * z.r * (0.25 + 0.5 * hash(m, 3)),
        oy = Math.sin(m * 2.4 + z.x * 0.1) * z.r * 0.7 * (0.25 + 0.5 * hash(m, 5));
      b.globalAlpha = Math.sin(t * Math.PI) * q.f;
      zSpr(ZSPR.star[2], z.x + ox, z.y + oy - 2);
    }
  },
  // 납탄 비: 지금의 불빛 줄 그대로
  leadrain(z, q) {
    if (q.age < 0.25) return;
    zoneItems(z, q.f);
  },
  // 삼각대: 렌즈가 비추는 자리. 초점 틀(네 모서리)이 조여들다가 섬광이 터지며 빛이 퍼진다
  lens(z, q) {
    const t = (G.time * 0.95 + q.sd * 0.37) % 1,
      s = Math.max(0, 1 - t / 0.35), // 섬광의 세기(터진 뒤 0.35까지)
      k = t < 0.35 ? 0.62 : 0.72 - (0.1 * (t - 0.35)) / 0.65, // 틀이 천천히 조여든다
      w = q.r * k,
      h = q.ry * k,
      L = Math.max(3, Math.round(q.r * 0.2));
    b.globalAlpha = 0.45 * q.f; // 렌즈 빛
    b.fillStyle = z.col;
    zEllipse(z.x, z.y, q.r * 0.3);
    b.fill();
    b.fillStyle = q.c[4];
    if (s > 0) {
      b.globalAlpha = s * 0.45 * q.f;
      zEllipse(z.x, z.y, Math.max(1, q.r * (0.35 + 0.6 * (1 - s))));
      b.fill();
    }
    b.globalAlpha = 0.95 * q.f;
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) {
        const x = R(z.x + sx * w),
          y = R(z.y + sy * h);
        b.fillRect(sx < 0 ? x : x - L + 1, y, L, 1);
        b.fillRect(x, sy < 0 ? y : y - L + 2, 1, L - 1);
      }
    if (q.age < 0.2) return; // 빛이 퍼진 뒤에 삼각대가 선다
    zoneItems(z, q.f);
    if (s > 0.55) {
      b.globalAlpha = q.f; // 렌즈 끝에서 번쩍
      zSpr(ZSPR.star[2], z.x + 6, z.y - 15.5);
    }
  },
  // 색종이: 바닥에 깔린 조각은 바탕에 한 번만 그려 두었다(zBits). 여기서는 흩날리는 조각과 발을 감는 종이 테이프
  confetti(z, q) {
    b.lineWidth = 1;
    for (let i = 0; i < zN(3, q); i++) {
      const a = (i / 3) * TAU + hash(i, q.sd) * 1.6,
        x0 = z.x + Math.cos(a) * q.r * 0.5,
        y0 = z.y + Math.sin(a) * q.ry * 0.5,
        w = q.r * 0.5;
      b.globalAlpha = 0.9 * q.f;
      b.strokeStyle = ZPAPER[(i * 2 + q.sd) % ZPAPER.length];
      b.beginPath();
      for (let s = 0; s <= 6; s++) {
        const u = s / 6 - 0.5,
          x = x0 + u * w,
          y = y0 + Math.sin(u * 11 + G.time * 3 + i * 2) * 2;
        if (s) b.lineTo(x, y);
        else b.moveTo(x, y);
      }
      b.stroke();
    }
    for (let i = 0; i < zN(6, q); i++) { // 바닥에서 뒤집히며 반짝이는 조각
      const [x, y] = zIn(z, q, i, q.sd + 111, 1.4, 1.2);
      if (Math.sin(G.time * (3 + hash(i, q.sd) * 3) + i * 2) < 0.2) continue;
      b.globalAlpha = q.f;
      b.fillStyle = '#ffffff';
      b.fillRect(R(x), R(y), 2, 1);
    }
    zoneItems(z, q.f);
  },
  // 표에 없는 장판: 잔물결과 떠오르는 점
  plain(z, q) {
    zRipples(z, q, q.c[4], 2, 0.5);
    b.fillStyle = q.c[4];
    for (let i = 0; i < zN(3, q); i++) {
      const t = (G.time * 1.2 + i / 3) % 1;
      b.globalAlpha = (1 - t) * 0.9 * q.f;
      b.fillRect(R(z.x + Math.cos(i * 2.1 + q.sd) * q.r * 0.5), R(z.y - t * 9 + Math.sin(i * 2.1) * q.ry * 0.4), 2, 2);
    }
  }
});

/* ======================= v0.49 괴물 장판과 터진 자리 =======================
   괴물 장판은 만드는 곳이 서른 군데쯤이라 하나하나 고치지 않고, 이미 정해진 색(z.col)에서 재질을 읽는다.
   색은 장판 자기 색에서 만들고(짙음 → 밝음), 장식만 재질을 따른다.
   위험의 약속: 피해를 주는 장판은 붉은 실선 테. 느려지기만 하는 장판은 붉지 않은 실선 테. 퇴마사 장판은 점선.
   새 괴물 장판의 색이 재질과 어긋나 보이면 kind를 주고 EZMAT_FIX에 적는다. */
const EZMAT_FIX = {fire: 'ember', miasma: 'poison'},
  // 색만 읽으면 어긋나는 것. 푸른색은 모두 얼음이 되므로 물길(바다뱀)과 푸른 불(스프링힐드 잭)을 따로 적는다
  EZMAT_COL = {'#3a7ab0': 'water', '#2a6aff': 'blaze', '#e8a83a': 'water', '#c8a83a': 'water', '#7a5a3c': 'water'}, // 꿀과 기름(v0.69), 비이가 떼어 던진 흙(v0.79)은 걸쭉한 물
  // 경고도 마찬가지. 강적·엘리트의 기술을 모두 돌려 둥근 경고의 색을 뽑고 이름과 맞지 않는 것만 골랐다(v0.50)
  WMAT_COL = {
    '#8fe8ff': 'spark', '#aef0ff': 'spark', '#7ac8ff': 'spark', '#d8faff': 'spark', // 푸른 벼락
    '#7fc0ff': 'water', '#3a9ad8': 'water', '#5ac8d8': 'water', // 바닷물 · 거품
    '#5ab4ff': 'blaze', // 푸른 불
    '#9ad8ff': 'crack', '#8ab8ff': 'crack', '#dfeaff': 'crack', '#aab4c8': 'crack', // 뛰어내려 찍기
    '#7a8a4a': 'crack', '#ffe8c0': 'crack', '#e8745a': 'crack', '#e8b840': 'crack', '#ff9a5a': 'crack', // 몸통 · 이빨 · 껍데기 · 왕관 조각 · 가시
    '#7ab0d8': 'smoke', '#c8d0e0': 'smoke', '#6aff9a': 'smoke', '#9adcb8': 'smoke', '#b8d86a': 'smoke' // 비명 · 울부짖음 · 넋 · 요정의 기운
  },
  EZDECO = {},
  ZHSL = {},
  EZ_DEF = '#7a3aa0',
  EZ_RING = '#ff4a3a';
function zHsl(col) {
  if (ZHSL[col]) return ZHSL[col];
  const v = /^#[0-9a-f]{6}$/i.test(col || '') ? col : EZ_DEF,
    r = parseInt(v.slice(1, 3), 16) / 255,
    g = parseInt(v.slice(3, 5), 16) / 255,
    bl = parseInt(v.slice(5, 7), 16) / 255,
    mx = Math.max(r, g, bl),
    mn = Math.min(r, g, bl),
    d = mx - mn,
    l = (mx + mn) / 2,
    s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d) h = mx === r ? ((g - bl) / d) % 6 : mx === g ? (bl - r) / d + 2 : (r - g) / d + 4;
  h = (h * 60 + 360) % 360;
  return (ZHSL[col] = [h, s, l]);
}
/* 색 → 재질(괴물 장판). 회색은 안개, 흰색·파랑은 서리, 붉은색은 피, 주황은 불, 노랑은 번개, 초록은 독, 보라는 연기 */
function zHueMat(col) {
  const [h, s, l] = zHsl(col);
  if (s < 0.18) return l >= 0.8 ? 'frost' : 'fog';
  if (h >= 335 || h < 10) return 'blood';
  if (h < 48) return 'ember';
  if (h < 68) return 'spark';
  if (h < 170) return 'poison';
  if (h < 245) return 'frost';
  return 'smoke';
}
function ezoneMat(z) {
  return EZMAT_FIX[z.kind] || EZMAT_COL[z.col] || zHueMat(z.col || EZ_DEF);
}
/* 색 → 재질(경고·터진 자리). 기본 붉은색·붉은 계열·회색·갈색은 「내려찍기」(금) */
function warnMat(w) {
  const col = w.col || '#ff3a2a';
  if (WMAT_COL[col]) return WMAT_COL[col];
  const [, s, l] = zHsl(col),
    m = zHueMat(col);
  if (m === 'fog' || m === 'blood') return 'crack';
  if (m === 'ember' && s < 0.55) return 'crack'; // 갈색·흙빛
  if (m === 'frost' && s < 0.18 && l < 0.8) return 'crack';
  return m;
}
function ezoneBudget() {
  return G.ezones.length > 8 ? 0.5 : 1;
}
function zEllipse(x, y, r) {
  const t = ZC || b;
  t.beginPath();
  t.ellipse(x, y, Math.max(0.5, r), Math.max(0.5, r * 0.75), 0, 0, TAU);
}
/* 끊기지 않는 도트 실선 타원(번지지 않게 한 칸씩 찍는다) */
function zSolidRing(x, y, rx, ry, col) {
  const t = ZC || b;
  if (rx < 1) return;
  const n = Math.ceil((TAU * Math.max(rx, ry)) / 0.7);
  t.fillStyle = col;
  t.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    t.rect(R(x + Math.cos(a) * rx), R(y + Math.sin(a) * ry), 1, 1);
  }
  t.fill();
}
/* 괴물 장판 하나 */
function drawEZoneLook(z) {
  const key = ezoneMat(z),
    col = z.col || EZ_DEF,
    c = zPlainCols(col),
    age = z.max > 0 ? Math.max(0, z.max - z.life) : 9,
    g = zEase(Math.min(1, age / 0.2)),
    f = Math.min(1, Math.max(0, z.life) / 0.5),
    sd = zSeed(z),
    r = z.r * g,
    ry = r * 0.75,
    small = z.r < 12, // 지나간 자리에 수십 개씩 깔리는 것: 가볍게
    ring = z.slow && !z.dmg ? c[4] : EZ_RING;
  const zr = zKr(z.r),
    zy = zr * 0.75,
    mkRing = () => zBaseSpr('er|' + ring + '|' + zr, zr * 2 + 4, zy * 2 + 4, (x, y) => zSolidRing(x - 0.5, y - 0.5, zr, zy, ring)); // 진짜 범위: 또렷한 실선
  if (LOW) {
    const low = zBaseSpr('el|' + col + '|' + ring + '|' + zr, zr * 2 + 4, zy * 2 + 4, (x, y, t) => {
      t.globalAlpha = 0.6;
      t.fillStyle = c[1];
      zEllipse(x, y, zr * 0.95);
      t.fill();
      t.globalAlpha = 0.9;
      zSolidRing(x - 0.5, y - 0.5, zr, zy, ring);
    });
    b.globalAlpha = f;
    zPut(low, z.x, z.y);
    if (z.r >= 18 && !z.nm) emblem('boss', z.x, z.y - z.r * 0.75, f * 0.8);
    b.globalAlpha = 1;
    return true;
  }
  const base = zBaseSpr('e|' + col + '|' + zr + '|' + sd, zr * 2 + 6, zy * 2 + 8, (x, y, t) => {
    if (!small) {
      t.globalAlpha = 0.5;
      t.fillStyle = c[0];
      zBlob(x, y + 1.5, zr, zy, sd, 0.1);
      t.fill();
    }
    t.globalAlpha = 0.72;
    t.fillStyle = c[1];
    zBlob(x, y, zr * 0.95, zy * 0.95, sd + 3, 0.1, small ? 12 : 24);
    t.fill();
    if (!small) {
      t.globalAlpha = 0.55;
      t.fillStyle = c[2];
      zBlob(x - zr * 0.06, y - zy * 0.1, zr * 0.62, zy * 0.56, sd + 9, 0.16);
      t.fill();
      t.globalAlpha = 0.55;
      t.strokeStyle = c[3];
      t.lineWidth = 1;
      zEllipse(x, y, Math.max(1, zr - 2.5));
      t.stroke();
    }
  });
  b.globalAlpha = f;
  zPut(base, z.x, z.y, g);
  b.globalAlpha = 0.95 * f;
  zPut(mkRing(), z.x, z.y);
  if (z.r >= 18 && !z.nm) emblem('boss', z.x, z.y - z.r * 0.75, f * 0.8); // 느낌표는 가운데를 가리지 않게 위쪽 가장자리에(이어 깔리는 새 기술의 장판에는 붙이지 않는다)
  EZDECO[key](z, {r, ry, f, g, age, sd, n: ezoneBudget(), c, small});
  b.globalAlpha = 1;
  return true;
}
Object.assign(ZSPR, {
  crystal: [mk(['c', 'w', 'c'], {c: '#c8f8ff', w: '#ffffff'}), mk(['.c.', 'cwc', '.c.'], {c: '#c8f8ff', w: '#ffffff'}), mk(['..c..', '.cwc.', 'cwCwc', '.cwc.', '..c..'], {c: '#c8f8ff', w: '#ffffff', C: '#6ac0d0'})]
});
/* 작은 괴물 장판의 장식: 깜빡이는 점 둘 */
function zTiny(z, q, col) {
  b.fillStyle = col;
  for (let i = 0; i < 2; i++) {
    const t = (G.time * 1.4 + i / 2 + q.sd * 0.09) % 1;
    b.globalAlpha = (1 - t) * q.f;
    b.fillRect(R(z.x + Math.cos(i * 2.6 + q.sd) * q.r * 0.4), R(z.y + Math.sin(i * 1.9 + q.sd) * q.ry * 0.4 - t * 6), 1, 1);
  }
}
function zBub(x, y, s, col, hi) { // 속이 빈 기포
  x = R(x);
  y = R(y);
  b.fillStyle = col;
  if (s < 2) return b.fillRect(x, y, 1, 1);
  if (s < 3) return b.fillRect(x, y, 2, 2);
  b.fillRect(x + 1, y, 2, 1);
  b.fillRect(x + 1, y + 3, 2, 1);
  b.fillRect(x, y + 1, 1, 2);
  b.fillRect(x + 3, y + 1, 1, 2);
  b.fillStyle = hi;
  b.fillRect(x + 1, y + 1, 1, 1);
}
Object.assign(EZDECO, {
  // 독: 잔물결 · 끓는 기포 · 독기
  poison(z, q) {
    if (q.small) return zTiny(z, q, q.c[4]);
    zRipples(z, q, q.c[4]);
    for (let i = 0; i < zN(Math.max(3, q.r / 6), q); i++) {
      const ph = (G.time * (0.7 + hash(i, q.sd + 3) * 0.5) + hash(i, q.sd)) % 1,
        [x, y] = zIn(z, q, i, q.sd + 11);
      b.globalAlpha = (ph < 0.8 ? 0.95 : 0.5) * q.f;
      zBub(x - 2, y - 2 - ph * 3, ph < 0.8 ? 1 + ph * 3.6 : 1, q.c[4], '#ffffff');
    }
    b.fillStyle = q.c[3];
    for (let i = 0; i < zN(3, q); i++) {
      const t = (G.time * 0.5 + i / 3 + q.sd * 0.1) % 1;
      b.globalAlpha = (1 - t) * 0.6 * q.f;
      b.fillRect(R(z.x + Math.cos(i * 2.1 + q.sd) * q.r * 0.5 + Math.sin(t * 6 + i) * 2), R(z.y - q.ry * 0.3 - t * 14), 2, 2);
    }
  },
  // 피: 느린 물결 · 짙은 덩이 · 윤기
  blood(z, q) {
    if (q.small) return zTiny(z, q, q.c[4]);
    zRipples(z, q, q.c[3], 2, 0.3);
    b.fillStyle = q.c[0];
    for (let i = 0; i < zN(4, q); i++) {
      const [x, y] = zIn(z, q, i, q.sd + 61, 1.1, 0.9),
        s = q.r * (0.1 + hash(i, q.sd + 5) * 0.07);
      b.globalAlpha = 0.7 * q.f;
      b.beginPath();
      b.ellipse(x, y, s, s * 0.6, 0, 0, TAU);
      b.fill();
    }
    b.fillStyle = q.c[4];
    for (let i = 0; i < zN(4, q); i++) {
      const [x, y] = zIn(z, q, i, q.sd + 71, 1, 0.8);
      b.globalAlpha = (0.3 + 0.4 * Math.max(0, Math.sin(G.time * 1.8 + i * 2.1))) * q.f;
      b.fillRect(R(x), R(y), 3, 1);
    }
    for (let i = 0; i < zN(2, q); i++) { // 톡 떨어지는 방울
      const t = (G.time * 0.7 + i / 2 + q.sd * 0.11) % 1,
        [x, y] = zIn(z, q, i, q.sd + 81, 1, 0.8);
      b.globalAlpha = (1 - t) * q.f;
      b.fillStyle = q.c[3];
      b.fillRect(R(x), R(y - (1 - t) * 7), 1, 2);
    }
  },
  ember(z, q) {
    if (q.small) return zTiny(z, q, '#ffd86a');
    ZDECO.ember(z, q);
  },
  // 푸른 불
  blaze(z, q) {
    q.fire = ZFIRE.blue;
    if (q.small) return zTiny(z, q, q.fire.hi);
    ZDECO.ember(z, q);
  },
  // 물: 독과 같은 물결과 거품을 장판 자기 색(푸른색)으로
  water(z, q) {
    EZDECO.poison(z, q);
  },
  // 연기: 장판 색의 연기 덩이가 천천히 돈다
  smoke(z, q) {
    if (q.small) return zTiny(z, q, q.c[4]);
    const n = zN(4, q);
    for (let i = 0; i < n; i++) {
      const a = G.time * 0.4 + (i / n) * TAU + q.sd,
        d = 0.3 + 0.22 * Math.sin(G.time * 0.5 + i * 1.7),
        x = z.x + Math.cos(a) * q.r * d,
        y = z.y + Math.sin(a) * q.ry * d - 2,
        s = q.r * (0.2 + 0.06 * Math.sin(G.time * 0.8 + i));
      b.globalAlpha = 0.34 * q.f;
      b.fillStyle = q.c[3];
      for (const [dx, dy, k] of [[0, 0, 1], [s * 0.7, -s * 0.25, 0.7], [-s * 0.6, s * 0.2, 0.75]]) {
        b.beginPath();
        b.ellipse(x + dx, y + dy, s * k, s * k * 0.7, 0, 0, TAU);
        b.fill();
      }
      b.globalAlpha = 0.45 * q.f;
      b.fillStyle = q.c[4];
      b.fillRect(R(x - s * 0.3), R(y - s * 0.45), Math.max(2, Math.round(s * 0.5)), 1);
    }
  },
  // 서리: 가장자리의 성에 · 자라는 결정 · 반짝임
  frost(z, q) {
    if (q.small) return zTiny(z, q, '#ffffff');
    b.fillStyle = '#e8faff';
    const m = Math.round(zN(Math.max(8, q.r / 2), q));
    for (let i = 0; i < m; i++) { // 테 안쪽으로 난 성에
      const a = (i / m) * TAU + hash(i, q.sd) * 0.3,
        len = 1 + Math.round(hash(i, q.sd + 2) * 3 * Math.min(1, q.age * 2));
      b.globalAlpha = 0.7 * q.f;
      for (let s = 0; s < len; s++) b.fillRect(R(z.x + Math.cos(a) * (q.r - 2 - s)), R(z.y + Math.sin(a) * (q.ry - 2 - s * 0.75)), 1, 1);
    }
    for (let i = 0; i < zN(Math.max(3, q.r / 7), q); i++) {
      const [x, y] = zIn(z, q, i, q.sd + 91, 1.15, 0.95),
        grow = Math.min(2, Math.floor((q.age - hash(i, q.sd + 7) * 0.5) * 5)),
        tw = Math.sin(G.time * 3 + i * 2.2);
      if (grow < 0) continue;
      b.globalAlpha = (0.75 + 0.25 * tw) * q.f;
      zSpr(ZSPR.crystal[tw > 0.6 ? Math.min(2, grow + 1) : grow], x, y);
    }
    b.fillStyle = '#ffffff'; // 낮게 깔린 흰 김
    for (let i = 0; i < zN(3, q); i++) {
      const t = (G.time * 0.35 + i / 3 + q.sd * 0.1) % 1;
      b.globalAlpha = Math.sin(t * Math.PI) * 0.16 * q.f;
      b.beginPath();
      b.ellipse(z.x + (t - 0.5) * q.r * 0.7 + Math.cos(i * 2.2) * q.r * 0.2, z.y + Math.sin(i * 2.2 + q.sd) * q.ry * 0.35, q.r * 0.3, q.ry * 0.14, 0, 0, TAU);
      b.fill();
    }
  },
  // 안개: 낮게 깔려 흐르는 회색 띠
  fog(z, q) {
    if (q.small) return zTiny(z, q, q.c[4]);
    for (let i = 0; i < zN(5, q); i++) {
      const yy = (i / 4 - 0.5) * 0.9,
        w = Math.sqrt(Math.max(0.05, 1 - yy * yy)), // 그 높이에서의 타원 너비 안에 머문다
        dx = Math.sin(G.time * (0.35 + i * 0.07) + i * 1.9 + q.sd) * 0.22;
      b.globalAlpha = (0.2 + 0.08 * Math.sin(G.time * 0.9 + i)) * q.f;
      b.fillStyle = i % 2 ? q.c[4] : q.c[3];
      b.beginPath();
      b.ellipse(z.x + dx * q.r * w, z.y + yy * q.ry, q.r * w * 0.62, Math.max(1.5, q.ry * 0.13), 0, 0, TAU);
      b.fill();
    }
  },
  // 번개: 지직거리는 선과 튀는 불꽃
  spark(z, q) {
    if (q.small) return zTiny(z, q, '#fff6a0');
    b.lineWidth = 1;
    for (let i = 0; i < zN(3, q); i++) {
      const tk = Math.floor(G.time * 9 + i * 0.37), // 한 줄기는 1/9초마다 자리를 바꾼다
        s2 = q.sd + tk * 7 + i * 13;
      if (hash(tk, i + q.sd) < 0.25) continue;
      let a = hash(i, s2) * TAU,
        x = z.x + (hash(i, s2 + 1) - 0.5) * q.r * 0.7,
        y = z.y + (hash(i, s2 + 2) - 0.5) * q.ry * 0.7;
      b.globalAlpha = 0.9 * q.f;
      b.strokeStyle = i % 2 ? '#ffffff' : '#fff6a0';
      b.beginPath();
      b.moveTo(x, y);
      for (let s = 0; s < 3; s++) {
        a += (hash(s, s2 + 3) - 0.5) * 2.2;
        const nx = x + Math.cos(a) * q.r * 0.2,
          ny = y + Math.sin(a) * q.ry * 0.2;
        if (((nx - z.x) / q.r) ** 2 + ((ny - z.y) / q.ry) ** 2 > 0.72) break; // 범위 안에서만
        x = nx;
        y = ny;
        b.lineTo(x, y);
      }
      b.stroke();
    }
    b.fillStyle = '#fff6a0';
    for (let i = 0; i < zN(4, q); i++) {
      const [x, y] = zIn(z, q, i, q.sd + 101, 1.1, 0.9);
      b.globalAlpha = (Math.sin(G.time * (9 + i) + i * 2) > 0.3 ? 1 : 0.15) * q.f;
      b.fillRect(R(x), R(y), 1, 1);
    }
  }
});

/* ---------- 터진 자리 ---------- 보이기만 한다. 규칙 코드는 G.scars를 읽지 않는다. 24개까지, 2초 */
const SCAR_MAX = 24,
  SCAR_LIFE = 2;
function pushScar(w) {
  if (w.friendly || w.clean || w.kind === 'flood' || (w.kind !== 'line' && w.dmg === 0)) return; // 피해가 없는 둥근 경고는 행동을 알리는 표시일 뿐이라 터진 것이 없다
  const S = G.scars || (G.scars = []);
  if (w.kind === 'line') S.push({kind: 'line', x: w.x, y: w.y, a: w.a, len: w.len, w: w.w, col: w.col || '#ff3a2a', t0: G.time});
  else S.push({x: w.x, y: w.y, r: w.r, mat: warnMat(w), col: w.col || '#ff3a2a', t0: G.time});
  if (S.length > SCAR_MAX) S.splice(0, S.length - SCAR_MAX);
}
function drawScars() {
  const S = G.scars;
  if (!S || !S.length) return;
  for (let i = S.length - 1; i >= 0; i--) if (G.time < S[i].t0 || G.time - S[i].t0 >= SCAR_LIFE) S.splice(i, 1);
  if (LOW) return;
  for (const s of S) {
    const age = G.time - s.t0,
      f = 1 - age / SCAR_LIFE,
      hot = Math.max(0, 1 - age / 0.7); // 막 터진 자리는 달아올라 있다가 식는다
    if (s.kind === 'line') {
      // 줄 모양: 달려간 방향으로 긁힌 자국
      const cc = zPlainCols(s.col),
        n = Math.max(3, Math.min(12, Math.round(s.len / 20))),
        sd2 = zSeed(s);
      b.save();
      b.translate(s.x, s.y);
      b.rotate(s.a);
      for (let i = 0; i < n; i++) {
        const x = (i + hash(i, sd2) * 0.7) * (s.len / n),
          y = (hash(i, sd2 + 1) - 0.5) * (s.w - 4),
          L = Math.min(6 + hash(i, sd2 + 2) * 8, s.len - x);
        if (L <= 0) continue;
        b.globalAlpha = 0.7 * f;
        b.fillStyle = '#060404';
        b.fillRect(R(x), R(y), L, 1);
        if (hot > 0) {
          b.globalAlpha = hot * 0.8;
          b.fillStyle = cc[4];
          b.fillRect(R(x), R(y) - 1, L, 1);
        }
      }
      b.restore();
      continue;
    }
    const r = s.r * 0.8,
      ry = r * 0.75,
      sd = zSeed(s),
      c = zPlainCols(s.col),
      m = s.mat;
    b.globalAlpha = 0.42 * f;
    b.fillStyle = m === 'frost' ? '#c8e8f8' : m === 'poison' || m === 'water' ? c[1] : '#0c0808';
    zBlob(s.x, s.y, r, ry, sd, 0.2, 16);
    b.fill();
    if (m === 'frost') {
      for (let i = 0; i < Math.max(3, Math.round(s.r / 6)); i++) {
        b.globalAlpha = f;
        zSpr(ZSPR.crystal[i % 2], s.x + (hash(i, sd) - 0.5) * r * 1.2, s.y + (hash(i, sd + 1) - 0.5) * ry * 1.1);
      }
    } else if (m === 'poison' || m === 'water') {
      for (let i = 0; i < 3; i++) {
        const ph = (G.time * 0.8 + i / 3) % 1;
        b.globalAlpha = f;
        zBub(s.x + (hash(i, sd) - 0.5) * r - 2, s.y + (hash(i, sd + 1) - 0.5) * ry - 2 - ph * 2, 1 + ph * 3, c[4], '#ffffff');
      }
    } else {
      // 금·불·번개·연기: 바닥에 난 금. 처음에는 속이 달아올라 있다
      b.lineWidth = 1;
      for (const pass of [0, 1]) {
        if (pass && hot <= 0) break;
        b.strokeStyle = pass ? (m === 'crack' ? '#ffb060' : c[4]) : '#060404';
        b.globalAlpha = pass ? hot * 0.9 : 0.8 * f;
        const n = Math.max(4, Math.min(7, Math.round(s.r / 5)));
        for (let i = 0; i < n; i++) {
          let a = (i / n) * TAU + hash(i, sd) * 0.9,
            x = s.x,
            y = s.y;
          b.beginPath();
          b.moveTo(x, y);
          for (let k = 0; k < 3; k++) {
            a += (hash(i * 7 + k, sd + 2) - 0.5) * 1.0;
            x += Math.cos(a) * r * 0.3;
            y += Math.sin(a) * ry * 0.3;
            b.lineTo(x, y);
          }
          b.stroke();
        }
      }
      if (m === 'ember' || m === 'spark' || m === 'blaze') {
        b.fillStyle = m === 'ember' ? '#ff9a4a' : m === 'blaze' ? '#8fd0ff' : '#fff6a0';
        for (let i = 0; i < 4; i++) {
          b.globalAlpha = f * (0.5 + 0.5 * Math.sin(G.time * (6 + i) + i));
          b.fillRect(R(s.x + (hash(i, sd + 4) - 0.5) * r), R(s.y + (hash(i, sd + 5) - 0.5) * ry), 1, 1);
        }
      } else if (m === 'smoke') {
        b.fillStyle = c[3];
        for (let i = 0; i < 3; i++) {
          const t = (age * 0.6 + i / 3) % 1;
          b.globalAlpha = (1 - t) * 0.5 * f;
          b.fillRect(R(s.x + Math.cos(i * 2.1 + sd) * r * 0.4), R(s.y - t * 12), 2, 2);
        }
      }
    }
  }
  b.globalAlpha = 1;
}

/* ======================= v0.50 괴물 경고 · 아군 예고 =======================
   약속(바꾸지 않는 것): 범위는 또렷한 실선 테, 진행 60%부터 깜빡인다. 남은 시간은 가운데에서 커지는 밝은 속(테에 닿으면 터진다).
   괴물 것은 네 귀에 화살표와 위쪽 느낌표. 아군 예고는 금빛 가는 테, 붉은색·느낌표·화살표 없음.
   재질은 색에서 읽는다(warnMat): 금 · 불씨 · 결정 · 기포 · 번개 · 연기. */
const WDECO = {},
  W_GOLD = '#e0b048',
  W_BLINK = '#fff6d0';
function drawWarnLook(w) {
  const k = Math.min(1, Math.max(0, 1 - w.t / w.max)),
    blink = k > 0.6 && Math.floor(G.time * 16) % 2,
    col = w.friendly ? w.col || W_GOLD : w.col || '#ff3a2a',
    c = zPlainCols(col);
  if (w.kind === 'line') return drawWarnLine(w, k, blink, col, c);
  if (w.kind === 'flood') return drawWarnFlood(w, k, blink, col, c);
  const zr = zKr(w.r),
    zy = zr * 0.75,
    ry = w.r * 0.75,
    edge = w.friendly ? W_GOLD : col,
    ringCol = blink && !w.friendly ? W_BLINK : edge,
    ring = zBaseSpr('er|' + ringCol + '|' + zr, zr * 2 + 4, zy * 2 + 4, (x, y) => zSolidRing(x - 0.5, y - 0.5, zr, zy, ringCol));
  // 바닥
  b.globalAlpha = w.friendly ? 0.1 : 0.2;
  b.fillStyle = col;
  zEllipse(w.x, w.y, w.r);
  b.fill();
  // 남은 시간: 가운데에서 커지는 밝은 속과 그 가장자리 선
  if (k > 0.02) {
    b.globalAlpha = w.friendly ? 0.16 : 0.3;
    b.fillStyle = col;
    zEllipse(w.x, w.y, w.r * k);
    b.fill();
    b.globalAlpha = 0.75;
    b.strokeStyle = c[4];
    b.lineWidth = 1;
    zEllipse(w.x, w.y, Math.max(0.5, w.r * k - 0.5));
    b.stroke();
  }
  if (!LOW && !w.friendly && w.r >= 10) WDECO[warnMat(w)](w, {k, r: w.r, ry, c, sd: w.follow ? 7 : zSeed(w), f: 1, n: G.warns.length > 10 ? 0.5 : 1});
  b.globalAlpha = blink ? 1 : 0.92;
  zPut(ring, w.x, w.y);
  if (w.friendly) {
    if (w.r >= 14) emblem(w.src, w.x, w.y - ry, 0.85);
    b.globalAlpha = 1; // 떨어지는 표시
    const fy = w.y - (1 - k) * 90;
    b.fillStyle = '#fff6c0';
    b.fillRect(R(w.x - 1), R(fy - 1), 3, 3);
    b.fillStyle = W_GOLD;
    b.fillRect(R(w.x), R(fy - 6), 1, 5);
  } else {
    if (w.r >= 10) {
      b.globalAlpha = 1;
      const l = lite(col);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4,
          d = 1 + (1 - k) * 4;
        chev(w.x + Math.cos(a) * (w.r + d), w.y + Math.sin(a) * (ry + d), a + Math.PI, l);
      }
    }
    if (w.r >= 14 && nmMark(w)) emblem(w.src || 'boss', w.x, w.y - ry, 0.9); // 느낌표는 위쪽 가장자리에
  }
  b.globalAlpha = 1;
  return true;
}
/* 온 바닥 경고(v0.69): 바닥이 모두 물들고 안전한 자리만 밝게 빈다. 조여 오는 테가 그 자리의 가장자리에 닿으면 터진다.
   빈 자리는 진짜 안전한 원보다 위아래가 좁게(0.75배) 그린다: 보이는 자리 안에 서면 반드시 산다 */
function drawWarnFlood(w, k, blink, col, c) {
  const S = w.safe.map(s => [...nmSpot(s), s.r]);
  b.fillStyle = col;
  b.globalAlpha = (blink ? 0.3 : 0.2) + 0.16 * k;
  b.beginPath();
  if (w.r > 300) b.rect(w.x - 640, w.y - 640, 1280, 1280);
  else b.arc(w.x, w.y, w.r, 0, TAU);
  for (const [x, y, r] of S) {
    b.moveTo(x + r, y);
    b.ellipse(x, y, r, r * 0.75, 0, 0, TAU);
  }
  b.fill('evenodd');
  if (!LOW) {
    // 바닥을 훑는 재와 불티: 안전한 자리에는 들어가지 않는다
    const sd = zSeed(w);
    b.fillStyle = c[4];
    for (let i = 0; i < 70; i++) {
      const t = (G.time * 0.7 + hash(i, sd)) % 1,
        x = G.P.x + (hash(i, sd + 1) - 0.5) * W * 1.1 + t * 14,
        y = G.P.y + (hash(i, sd + 2) - 0.5) * H * 1.1 - t * 10;
      if (!floodHit(w, x, y, 0)) continue;
      b.globalAlpha = (1 - t) * (0.35 + 0.4 * k);
      b.fillRect(R(x), R(y), 2, 1);
    }
  }
  for (const [x, y, r] of S) {
    b.globalAlpha = w.shade ? 0.4 : 0.16 + 0.06 * Math.sin(G.time * 6);
    b.fillStyle = w.shade ? '#1a1430' : '#fff2c0'; // 그늘이면 어둡게
    zEllipse(x, y, r);
    b.fill();
    const q = r * (1 + (1 - k) * 1.8); // 남은 시간
    b.globalAlpha = 0.85;
    zSolidRing(x, y, q, q * 0.75, c[4]);
    b.globalAlpha = 1;
    zSolidRing(x, y, r, r * 0.75, blink ? '#ffffff' : '#ffe9a8');
    zSolidRing(x, y, r - 1, r * 0.75 - 1, blink ? '#ffffff' : '#ffe9a8');
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4,
        d = 5 + (1 - ((G.time * 1.6) % 1)) * 5;
      chev(x + Math.cos(a) * (r + d), y + Math.sin(a) * (r * 0.75 + d), a + Math.PI, '#fff6d0');
    }
  }
  b.globalAlpha = 1;
  return true;
}
/* 줄 모양 경고: 띠 + 진행도만큼 차오르는 짙은 띠 + 달려오는 방향의 긁힌 자국과 먼지 + 양옆 실선 + 흐르는 화살표 */
function drawWarnLine(w, k, blink, col, c) {
  const h = w.w / 2,
    edge = w.friendly ? W_GOLD : col;
  b.save();
  b.translate(w.x, w.y);
  b.rotate(w.a);
  b.globalAlpha = 0.18;
  b.fillStyle = col;
  b.fillRect(0, -h, w.len, w.w);
  b.globalAlpha = 0.3;
  b.fillRect(0, -h, R(w.len * k), w.w);
  if (!LOW && !w.friendly && w.w >= 8) {
    const n = Math.max(3, Math.min(16, Math.round(w.len / 16))),
      sd = zSeed(w);
    for (let i = 0; i < n; i++) { // 긁힌 자국: 달려올 방향으로 흐른다
      const x = (i * (w.len / n) + G.time * 46 + hash(i, sd) * 9) % w.len,
        y = (hash(i, sd + 1) - 0.5) * (w.w - 4),
        L = Math.min(7, w.len - x);
      b.globalAlpha = 0.55;
      b.fillStyle = c[0];
      b.fillRect(R(x), R(y) + 1, L, 1);
      b.globalAlpha = 0.6 + 0.3 * k;
      b.fillStyle = c[4];
      b.fillRect(R(x), R(y), L, 1);
    }
    b.fillStyle = c[4];
    for (let i = 0; i < n; i++) { // 가장자리에서 이는 먼지
      const t = (G.time * 1.6 + hash(i, sd + 2)) % 1,
        x = hash(i, sd + 3) * (w.len - 2),
        s = i % 2 ? 1 : -1;
      b.globalAlpha = (1 - t) * 0.8;
      b.fillRect(R(x), R(s * (h - 2 - t * Math.min(4, h - 2))), 1, 1);
    }
  }
  b.globalAlpha = blink ? 1 : 0.92; // 진짜 범위: 양옆 실선
  b.fillStyle = blink && !w.friendly ? W_BLINK : edge;
  b.fillRect(0, R(-h), w.len, 1);
  b.fillRect(0, R(h) - 1, w.len, 1);
  b.restore();
  b.globalAlpha = 0.9;
  const sp = (G.time * 60) % 24;
  for (let d = sp; d < w.len; d += 24) chev(w.x + Math.cos(w.a) * d, w.y + Math.sin(w.a) * d, w.a, W_BLINK);
  if (w.src === 'boss' && nmMark(w)) emblem('boss', w.x + Math.cos(w.a) * 14, w.y + Math.sin(w.a) * 14 - w.w / 2 - 6, 0.9);
  b.globalAlpha = 1;
  return true;
}
/* 갈수록 빨라지는 움직임의 위상(속도 a에서 시작해 a+c까지). 「게임 시간 × 지금 속도」로 재면 판이 길수록 한 장면에 몇 바퀴씩 건너뛴다.
   한결같은 속도 a만 게임 시간으로 재고, 빨라지는 몫은 진행도(q.k)만큼 쌓는다 */
const wPh = (w, q, a, c) => G.time * a + (w.max * c * q.k * q.k) / 2;
const wIn = (w, q, i, sd, s = 1.2) => [w.x + (hash(i, sd) - 0.5) * q.r * s, w.y + (hash(i, sd + 1) - 0.5) * q.ry * s];
Object.assign(WDECO, {
  // 내려찍기: 가운데서 금이 뻗는다. 터지기 직전에는 돌 부스러기가 튄다
  crack(w, q) {
    const n = Math.max(4, Math.min(8, Math.round(q.r / 5)));
    b.lineWidth = 1;
    for (const pass of [0, 1]) {
      b.strokeStyle = pass ? q.c[4] : '#080404';
      b.globalAlpha = pass ? 0.35 + 0.5 * q.k : 0.85;
      for (let i = 0; i < n; i++) {
        let a = (i / n) * TAU + hash(i, q.sd) * 0.9,
          x = w.x + pass * 0.6,
          y = w.y - pass * 0.6,
          left = q.k * 3; // 세 마디가 진행도만큼 드러난다
        b.beginPath();
        b.moveTo(x, y);
        for (let s = 0; s < 3 && left > 0; s++, left--) {
          const m = Math.min(1, left);
          a += (hash(i * 7 + s, q.sd + 2) - 0.5) * 1.0;
          x += Math.cos(a) * q.r * 0.3 * m;
          y += Math.sin(a) * q.ry * 0.3 * m;
          b.lineTo(x, y);
        }
        b.stroke();
      }
    }
    if (q.k > 0.6) {
      b.fillStyle = q.c[4];
      for (let i = 0; i < Math.round(5 * q.n); i++) {
        const t = (G.time * 3 + i / 5) % 1,
          [x, y] = wIn(w, q, i, q.sd + 9, 1.1);
        b.globalAlpha = 1 - t;
        b.fillRect(R(x), R(y - Math.sin(t * Math.PI) * 4), 1, 1);
      }
    }
  },
  // 불: 불씨가 테에서 가운데로 모여든다
  ember(w, q) {
    const F = q.fire || ZFIRE.red;
    b.globalAlpha = 0.12 + 0.3 * q.k * (0.7 + 0.3 * Math.sin(G.time * 9));
    b.fillStyle = F.core;
    zEllipse(w.x, w.y, q.r * (0.2 + 0.25 * q.k));
    b.fill();
    const n = Math.max(4, Math.round(Math.min(12, q.r / 2.5) * q.n));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + hash(i, q.sd) * 0.8 + G.time * 0.6,
        d = (1 - q.k) * (0.55 + hash(i, q.sd + 3) * 0.35) + 0.08,
        v = Math.sin(G.time * (7 + i) + i);
      b.globalAlpha = 0.6 + 0.4 * v;
      zSpr(ZSPR[F.spr][v > 0 ? 0 : 1], w.x + Math.cos(a) * q.r * d, w.y + Math.sin(a) * q.ry * d);
    }
  },
  blaze(w, q) {
    q.fire = ZFIRE.blue;
    WDECO.ember(w, q);
  },
  // 얼음: 테 안쪽의 성에와 자라는 결정
  frost(w, q) {
    b.fillStyle = '#e8faff';
    const m = Math.max(8, Math.round((q.r / 2) * q.n));
    for (let i = 0; i < m; i++) {
      const a = (i / m) * TAU + hash(i, q.sd) * 0.3,
        len = 1 + Math.round(hash(i, q.sd + 2) * 5 * q.k);
      b.globalAlpha = 0.75;
      for (let s = 0; s < len; s++) b.fillRect(R(w.x + Math.cos(a) * (q.r - 2 - s)), R(w.y + Math.sin(a) * (q.ry - 2 - s * 0.75)), 1, 1);
    }
    for (let i = 0; i < Math.max(3, Math.round((q.r / 7) * q.n)); i++) {
      const [x, y] = wIn(w, q, i, q.sd + 91, 1.1),
        grow = Math.floor(q.k * 3 - hash(i, q.sd + 7));
      if (grow < 0) continue;
      b.globalAlpha = 0.8 + 0.2 * Math.sin(G.time * 5 + i);
      zSpr(ZSPR.crystal[Math.min(2, grow)], x, y);
    }
  },
  // 독: 끓어오르는 기포(갈수록 많고 빠르다)
  poison(w, q) {
    const n = Math.max(2, Math.round((2 + q.k * Math.max(4, q.r / 4)) * q.n));
    for (let i = 0; i < n; i++) {
      const ph = (wPh(w, q, 0.8 + hash(i, q.sd + 3) * 0.5, 1.6) + hash(i, q.sd)) % 1,
        [x, y] = wIn(w, q, i, q.sd + 11, 1.15);
      b.globalAlpha = ph < 0.8 ? 0.95 : 0.5;
      zBub(x - 2, y - 2 - ph * 3, ph < 0.8 ? 1 + ph * 3.6 : 1, q.c[4], '#ffffff');
    }
  },
  // 물: 퍼지는 물결과 솟는 거품
  water(w, q) {
    zRipples(w, q, q.c[4], 3, 0.9);
    WDECO.poison(w, q);
  },
  // 번개: 지직거리는 선(갈수록 잦다)
  spark(w, q) {
    b.lineWidth = 1;
    for (let i = 0; i < Math.round(4 * q.n); i++) {
      const tk = Math.floor(G.time * 10 + i * 0.37),
        s2 = q.sd + tk * 7 + i * 13;
      if (hash(tk, i + q.sd) > 0.3 + q.k * 0.7) continue;
      let a = hash(i, s2) * TAU,
        x = w.x + (hash(i, s2 + 1) - 0.5) * q.r * 0.7,
        y = w.y + (hash(i, s2 + 2) - 0.5) * q.ry * 0.7;
      b.globalAlpha = 0.95;
      b.strokeStyle = i % 2 ? '#ffffff' : '#fff6a0';
      b.beginPath();
      b.moveTo(x, y);
      for (let s = 0; s < 3; s++) {
        a += (hash(s, s2 + 3) - 0.5) * 2.2;
        const nx = x + Math.cos(a) * q.r * 0.22,
          ny = y + Math.sin(a) * q.ry * 0.22;
        if (((nx - w.x) / q.r) ** 2 + ((ny - w.y) / q.ry) ** 2 > 0.75) break;
        x = nx;
        y = ny;
        b.lineTo(x, y);
      }
      b.stroke();
    }
  },
  // 연기·기운: 소용돌이치며 가운데로 감겨든다
  smoke(w, q) {
    const n = Math.max(3, Math.round(6 * q.n));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + wPh(w, q, 1.2, 2) + q.sd,
        d = 0.15 + (1 - q.k) * 0.6,
        x = w.x + Math.cos(a) * q.r * d,
        y = w.y + Math.sin(a) * q.ry * d,
        s = Math.max(1.5, q.r * 0.12);
      b.globalAlpha = 0.4;
      b.fillStyle = q.c[3];
      b.beginPath();
      b.ellipse(x, y, s, s * 0.7, 0, 0, TAU);
      b.fill();
      b.globalAlpha = 0.8;
      b.fillStyle = q.c[4];
      b.fillRect(R(x), R(y), 1, 1);
    }
  }
});
