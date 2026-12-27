/* ======================= v0.71 시작 화면 배경 =======================
   움직이는 밤하늘(별 · 달 · 구름 · 박쥐 · 안개) 앞에 미리 그린 도시와 성(TITLE_ART, 12h)을 세운다.
   화면 너비가 저마다 달라 그림은 왼쪽 반을 왼쪽 끝에, 오른쪽 반을 오른쪽 끝에 붙인다: 대성당과 시계탑은 왼쪽, 성은 달 아래.
   판의 난수는 쓰지 않는다(hash와 시간만). 설계 docs/superpowers/specs/2026-12-27-title-tavern-promo-design.md */
let titleT = 0;
/* v0.12 시작 화면의 달이 놓일 자리 — 제목 글자와 겹치지 않게.
   세로 화면: 제목 오른쪽 위 구석(v0.15 — 퇴마사 카드가 늘어 옛 자리가 가려짐). 가로 화면: 오른쪽 위 구석.
   top: 윗줄 단추의 아래 끝(v0.57). 아이폰 홈 화면 앱처럼 윗줄이 내려오면 달도 그 아래로 내려간다.
   gap: 윗줄 단추 위의 빈 높이(v0.71, 태블릿만). 달이 들어갈 만하면 그리로 올린다 — 넓은 영어 제목과 겹치지 않게.
   edge: 제목 글자의 오른쪽 끝(v0.71). 달은 그 바깥에 놓인다. 좁은 화면에서는 달의 일부가 화면 밖으로 나간다 */
function titleMoon(w, h, top = 0, gap = 0, edge = 0) {
  const out = (x, r) => Math.round(edge ? Math.min(Math.max(x, edge + r + 4), Math.max(x, w + r * 0.65)) : x);
  if (h > w) {
    const r = Math.max(14, Math.round(w * 0.07));
    const up = gap > r * 2 + 8,
      x = Math.max(w * 0.87, w * 0.79 + r + 1);
    return {x: up ? Math.round(x) : out(x, r), y: Math.round(up ? gap / 2 : Math.max(h * 0.115, top + r + 2)), r};
  }
  const r = Math.max(14, Math.round(h * 0.075));
  return {x: out(Math.max(w * 0.86, w * 0.68 + r * 2.6 + 4), r), y: Math.round(h * 0.2), r};
}
const titleImgs = {};
/* 이름표의 그림. 아직 못 읽었으면 null (글자로 담긴 그림도 읽는 데 한두 장면이 걸린다) */
let titlePic = k => {
  if (typeof Image === 'undefined') return null;
  let i = titleImgs[k];
  if (!i) {
    i = titleImgs[k] = new Image();
    i.src = 'data:image/png;base64,' + (k === 'lit' ? TITLE_ART.cloud.lit : TITLE_ART[k].png);
  }
  return i.complete && i.naturalWidth ? i : null;
};
/* 이 크기의 화면에 그림을 어떻게 나눠 붙이는가. k 그림, u 도트의 배율, w·h 도트로 센 화면,
   cut = [그림의 칸, 화면의 칸, 너비]…, at(그림의 칸) = 화면의 칸(빠진 자리면 null).
   왼쪽과 오른쪽은 늘 7의 배수만큼 어긋난다: 돌길과 울타리가 7칸마다 되풀이되어 이음매가 보이지 않는다 */
function titleParts(sw, sh) {
  const k = sh > sw ? 'm' : 'pc',
    A = TITLE_ART[k],
    u = Math.max(1, Math.round(Math.min(sw, sh) / 200)),
    w = Math.ceil(sw / u),
    h = Math.ceil(sh / u),
    D = Math.ceil((w - A.w) / 7) * 7,
    cut = [];
  let mid;
  if (D <= 0) {
    mid = w >> 1;
    cut.push([0, 0, mid], [mid - D, mid, w - mid]);
  } else {
    // 그림보다 넓은 화면: 가운데 집들을 한 번 더 놓는다
    mid = A.w >> 1;
    cut.push([0, 0, mid]);
    for (let x = mid, left = D; left > 0; ) {
      const n = Math.min(140, left);
      cut.push([mid - n, x, n]);
      x += n;
      left -= n;
    }
    cut.push([mid, mid + D, w - mid - D]);
  }
  const at = x => (D > 0 ? (x < mid ? x : x + D) : x < mid ? x : x + D >= mid ? x + D : null);
  return {k, u, w, h, cut, at};
}
const TITLE_SKY = ['#0a0c1c', '#0d1024', '#12142e', '#191a3a', '#232146', '#302a52', '#40345c', '#544262'],
  TITLE_BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; // 4×4 점무늬의 차례
let titleSky = null; // 다시 그리지 않는 하늘 한 장 {w,h,cv}
function titleCanvas(w, h) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  return cv;
}
/* 위는 남빛, 지평선으로 갈수록 보랏빛. 색이 바뀌는 자리는 점무늬로 섞는다 */
function titleSkyPic(w, h, base) {
  if (titleSky && titleSky.w === w && titleSky.h === h) return titleSky.cv;
  const cv = titleCanvas(w, h),
    c = cv.getContext('2d'),
    n = TITLE_SKY.length,
    q = base / n,
    soft = Math.min(8, Math.round(q * 0.6)); // 섞이는 높이
  for (let i = 0; i < n; i++) {
    c.fillStyle = TITLE_SKY[i];
    const y0 = Math.round(i * q);
    c.fillRect(0, y0, w, i === n - 1 ? h - y0 : Math.round((i + 1) * q) - y0);
    if (i)
      for (let y = y0 - soft; y < y0; y++) {
        const k = ((y - y0 + soft + 1) / (soft + 1)) * 16;
        for (let x = 0; x < w; x++) if (TITLE_BAY[(y & 3) * 4 + (x & 3)] < k) c.fillRect(x, y, 1, 1);
      }
  }
  titleSky = {w, h, cv};
  return cv;
}
/* 매끈한 얼룩 0~1 (달의 바다) */
function titleNoise(x, y, s) {
  const X = Math.floor(x),
    Y = Math.floor(y),
    f = x - X,
    g = y - Y,
    a = f * f * (3 - 2 * f),
    b = g * g * (3 - 2 * g);
  return (hash(X, Y + s * 57) * (1 - a) + hash(X + 1, Y + s * 57) * a) * (1 - b) + (hash(X, Y + 1 + s * 57) * (1 - a) + hash(X + 1, Y + 1 + s * 57) * a) * b;
}
const titleMoons = {};
/* 달과 점무늬 달무리. 크기마다 한 번만 그려 둔다 */
function titleMoonPic(r) {
  if (titleMoons[r]) return titleMoons[r];
  const R = Math.ceil(r * 2.7),
    cv = titleCanvas(R * 2 + 1, R * 2 + 1),
    c = cv.getContext('2d'),
    C = ['#9a927e', '#b8ae94', '#d2c8ac', '#e8dfc2', '#faf3da'],
    pit = [[-0.3, 0.45, 0.16], [0.35, -0.35, 0.12], [-0.45, -0.25, 0.1], [0.2, 0.3, 0.09]];
  for (let y = -R; y <= R; y++)
    for (let x = -R; x <= R; x++) {
      const a = x / (r + 0.3),
        b = y / (r + 0.3),
        d = Math.hypot(a, b);
      if (d > 1) {
        const k = clamp(1 - (d - 1) / 1.6, 0, 1) * 3.2,
          v = Math.floor(k + TITLE_BAY[(y & 3) * 4 + (x & 3)] / 16);
        if (v < 1) continue;
        c.fillStyle = `rgba(214,196,216,${(v * 0.06).toFixed(2)})`;
      } else {
        let t = 3.6 - Math.max(0, (a + b) * 0.6) * 1.5 - (d > 0.93 ? 1 : 0);
        const n = titleNoise(a * 2.3 + 9, b * 2.3 + 4, 5);
        t -= n > 0.68 ? 1.6 : n > 0.56 ? 1.1 : 0;
        for (const [px, py, pr] of pit) {
          const q = Math.hypot(a - px, b - py) / pr;
          if (q < 1) t -= 0.7;
          else if (q < 1.35 && a + b < px + py) t += 0.5;
        }
        c.fillStyle = C[clamp(Math.round(t), 0, 4)];
      }
      c.fillRect(x + R, y + R, 1, 1);
    }
  return (titleMoons[r] = cv);
}
function drawTitleMoon(c, M, a) {
  if (!(a > 0)) return;
  const cv = titleMoonPic(M.r);
  c.globalAlpha = a;
  c.drawImage(cv, M.x - (cv.width >> 1), M.y - (cv.height >> 1));
  c.globalAlpha = 1;
}
let titleGlow = null;
/* 가스등의 점무늬 불빛 */
function titleGlowPic() {
  if (titleGlow) return titleGlow;
  const R = 22,
    cv = titleCanvas(R * 2 + 1, R * 2 + 1),
    c = cv.getContext('2d');
  for (let y = -R; y <= R; y++)
    for (let x = -R; x <= R; x++) {
      const v = Math.floor(clamp(1 - Math.hypot(x, y) / R, 0, 1) * 3.4 + TITLE_BAY[(y & 3) * 4 + (x & 3)] / 16);
      if (v < 1) continue;
      c.fillStyle = `rgba(255,176,88,${(v * 0.07).toFixed(2)})`;
      c.fillRect(x + R, y + R, 1, 1);
    }
  return (titleGlow = cv);
}
/* 이어지는 띠를 흘려 보낸다. x0~x1만(달빛 받는 구름은 달 둘레만) */
function titleBand(c, im, A, off, y, x0, x1) {
  let s = (((x0 - off) % A.w) + A.w) % A.w;
  for (let x = x0; x < x1; ) {
    const n = Math.min(A.w - s, x1 - x);
    c.drawImage(im, s, 0, n, A.h, x, y, n, A.h);
    x += n;
    s = 0;
  }
}
let titleMoonAt = null, // 지금 달이 그려진 자리(시험이 읽는다)
  titleLitCv = null,
  titleSmall = null;
/* c: 그릴 곳, sw·sh: 그 크기, t: 흐른 시간(초), moonA: 달의 짙기(화면을 내리면 옅어진다), top·gap·edge: titleMoon */
function drawTitleScene(out, sw, sh, t, moonA = 1, top = 0, gap = 0, edge = 0) {
  const p = titleParts(sw, sh),
    {w, h, u} = p,
    A = TITLE_ART[p.k],
    base = h - A.base,
    M = titleMoon(w, h, top / u, gap / u, edge / u);
  titleMoonAt = {x: M.x * u, y: M.y * u, r: M.r * u};
  // 도트를 키우는 화면(대개 휴대폰)은 작은 판에 그려 한 번만 키워 붙인다: 조각마다 키우면 두 배 느리다
  let c = out;
  if (u > 1) {
    if (!titleSmall || titleSmall.width !== w || titleSmall.height !== h) titleSmall = titleCanvas(w, h);
    c = titleSmall.getContext('2d');
    c.imageSmoothingEnabled = false;
  }
  c.drawImage(titleSkyPic(w, h, base), 0, 0);
  // 별: 달 가까이는 비운다
  for (let i = 0; i < 70; i++) {
    const x = Math.round(hash(i, 21) * w),
      y = Math.round(hash(i, 22) * base * 0.72);
    if (Math.hypot(x - M.x, y - M.y) < M.r * 1.7) continue;
    const tw = 0.4 + 0.35 * Math.sin(t * (0.6 + hash(i, 23)) + i);
    c.fillStyle = i % 7 ? `rgba(214,220,240,${tw.toFixed(2)})` : `rgba(255,236,190,${(tw + 0.2).toFixed(2)})`;
    c.fillRect(x, y, 1, 1);
  }
  drawTitleMoon(c, M, moonA);
  // 구름: 달 앞을 지날 때는 달빛을 받는다
  const cloud = titlePic('cloud'),
    lit = titlePic('lit'),
    C = TITLE_ART.cloud,
    off = Math.floor(t * 3),
    cy = Math.round(M.y - C.h * 0.4);
  if (cloud) titleBand(c, cloud, C, off, cy, 0, w);
  if (lit && moonA > 0) {
    const R = Math.round(M.r * 1.9),
      L = titleLitCv && titleLitCv.width === R * 2 ? titleLitCv : (titleLitCv = titleCanvas(R * 2, R * 2)),
      l = L.getContext('2d');
    l.globalCompositeOperation = 'source-over';
    l.clearRect(0, 0, R * 2, R * 2);
    titleBand(l, lit, C, off - (M.x - R), cy - (M.y - R), 0, R * 2);
    l.globalCompositeOperation = 'destination-in';
    l.drawImage(titleMaskPic(R), 0, 0);
    c.globalAlpha = moonA;
    c.drawImage(L, M.x - R, M.y - R);
    c.globalAlpha = 1;
  }
  // 박쥐 세 마리
  c.fillStyle = '#08070e';
  for (let i = 0; i < 3; i++) {
    const q = (t * (0.035 + i * 0.012) + hash(i, 41)) % 1,
      x = Math.round(w * (1.1 - q * 1.2)),
      y = Math.round(M.y - M.r + i * M.r * 0.9 + Math.sin(t * 2 + i * 2) * 4),
      up = Math.sin(t * 9 + i) > 0 ? -1 : 0;
    c.fillRect(x - 4, y + up, 2, 1);
    c.fillRect(x - 2, y, 2, 1);
    c.fillRect(x - 1, y + 1, 3, 1);
    c.fillRect(x + 1, y, 2, 1);
    c.fillRect(x + 3, y + up, 2, 1);
  }
  const im = titlePic(p.k),
    gy = h - A.h;
  if (im) {
    for (const [sx, dx, n] of p.cut) c.drawImage(im, sx, 0, n, A.h, dx, gy, n, A.h);
    // 성의 창이 이따금 어두워진다
    c.fillStyle = '#5a4640';
    A.win.forEach(([x, y, ww, hh], i) => {
      const X = p.at(x);
      if (X !== null && Math.sin(t * 1.3 + i * 2.1) < -0.75) c.fillRect(X, gy + y, ww, hh);
    });
    // 굴뚝 연기
    A.smoke.forEach(([x, y], i) => {
      const X = p.at(x);
      if (X === null) return;
      for (let k = 0; k < 2; k++) {
        const s = (t * 0.16 + hash(i, 12) + k * 0.5) % 1;
        c.fillStyle = `rgba(150,150,176,${(0.3 * (1 - s)).toFixed(2)})`;
        c.fillRect(X + Math.round(s * 6), gy + y - Math.round(s * 13), 2 + (s > 0.4), 2);
      }
    });
    // 가스등: 불빛이 일렁이고 이따금 깜빡인다
    A.lamp.forEach(([x, y], i) => {
      const X = p.at(x),
        dim = Math.sin(t * 7 + i * 3) < -0.93;
      if (X === null) return;
      if (dim) {
        c.fillStyle = '#c88a40';
        c.fillRect(X - 1, gy + y - 3, 3, 7);
      }
      c.globalAlpha = dim ? 0.45 : 0.85 + 0.15 * Math.sin(t * 2.3 + i);
      c.drawImage(titleGlowPic(), X - 22, gy + y - 22);
      c.globalAlpha = 1;
    });
  }
  // 낮게 깔린 안개 두 겹이 엇갈려 흐른다
  const mist = titlePic('mist'),
    F = TITLE_ART.mist;
  if (mist) {
    c.globalAlpha = 0.3;
    titleBand(c, mist, F, Math.floor(t * -4), base - 16, 0, w);
    c.globalAlpha = 0.36;
    titleBand(c, mist, F, Math.floor(t * 3) + 90, h - F.h - 4, 0, w);
    c.globalAlpha = 1;
  }
  if (u > 1) out.drawImage(titleSmall, 0, 0, w, h, 0, 0, w * u, h * u);
}
const titleMasks = {};
/* 달빛이 닿는 둥근 자리(가장자리는 점무늬) */
function titleMaskPic(R) {
  if (titleMasks[R]) return titleMasks[R];
  const cv = titleCanvas(R * 2, R * 2),
    c = cv.getContext('2d');
  c.fillStyle = '#fff';
  for (let y = 0; y < R * 2; y++)
    for (let x = 0; x < R * 2; x++) if ((1 - Math.hypot(x + 0.5 - R, y + 0.5 - R) / R) * 40 > TITLE_BAY[(y & 3) * 4 + (x & 3)]) c.fillRect(x, y, 1, 1);
  return (titleMasks[R] = cv);
}
/* v0.15 시작 화면을 내리면 달이 단추 뒤로 비치지 않게 옅어진다: 화면 높이의 4%까지는 그대로, 16%에서 사라짐.
   v0.58 설정에서는 숨긴다(위에 붙은 머리 밑으로 달 조각만 비침) */
function titleMoonAlpha(scroll, viewH, id) {
  if (id === 'settings') return 0;
  if (!(viewH > 0)) return 1;
  return clamp(1 - (scroll / viewH - 0.04) / 0.12, 0, 1);
}
let titleSkip = false; // 창 크기가 바뀌면 resize()가 끈다: 그림판이 비므로 바로 그려야 한다
function drawTitleBg() {
  titleT += 0.016;
  // 천천히 움직이는 그림이라 두 장면에 한 번만 다시 그린다(휴대폰이 덜 뜨거워지게)
  if (titleSkip) {
    titleSkip = false;
    return;
  }
  titleSkip = true;
  const ov = $('#overlay'),
    k = W / innerWidth;
  drawTitleScene(b, W, H, titleT, titleMoonAlpha(ov.scrollTop || 0, ov.clientHeight || 0, modal), titleTop * k, innerWidth < 600 ? 0 : titleGap * k, titleEdge * k);
}
