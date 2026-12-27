/* ======================= 분위기 층 (v18.2~) =======================
   v18.3: 흔들리는 풀(vfxGrass, 바닥 뒤) · 막별 날씨(vfxWeather, 어둠 다음·빛 번짐 전)
   v18.4: 바닥 무늬(vfxGroundChunks: 128px 바닥 조각을 미리 구워 덮음, drawGround가 부름)
   보기만 하는 효과: 막이 갈수록 깊어지는 밤, 막별 어둠 색, 빛나는 물건, 괴물 탄·경고 장판의 빛, 잔해.
   게임 규칙·맞는 범위는 건드리지 않는다. 설계: docs/specs/2026-11-01-분위기-층.md
   - 엔진이 부르는 곳: 바닥 뒤 vfxGround(cx,cy) · 피해 숫자·괴물 탄 직전 vfxLight(cx,cy) · kill 안 vfxDebris(e) · bossDown 10막 G.dawnT
   - 무거운 그림은 미리 굽는다: 어둠(화면 크기·밤 단계가 바뀔 때만), 빛 번짐(색마다 한 장), 새벽빛 */
// night: 어둠 세기(0~1) · tint: 어둠 색(막의 색감) · lamp: 빛나는 물건 · dawn: 막 보스 뒤 새벽
const STAGE_VFX = [
  {
    night: 0.2,
    tint: '#101828',
    lamp: 'gas',
    weather: 'mist',
    ground: {k: 'puddle', c: ['#12161e', '#5a6a80', '#1a2028']},
    grass: ['#2a3430', '#3a4840', '#52625a']
  }, // 1 안개 낀 런던 골목 · 가스등과 젖은 돌길
  {
    night: 0.28,
    tint: '#1a1226',
    lamp: 'firefly',
    weather: 'mote',
    ground: {k: 'leaf', c: ['#221a2a', '#6a4a7a', '#4a5a3a']},
    grass: ['#3a2f48', '#5a4a6a', '#7a6a8a']
  }, // 2 황무지 오솔길 · 히스 꽃과 날벌레
  {
    night: 0.32,
    tint: '#141418',
    lamp: 'lantern',
    weather: 'snow',
    ground: {k: 'gravel', c: ['#34343a', '#52525c', '#1e1e22']},
    grass: ['#2e3430', '#444c46', '#5e6860']
  }, // 3 늑대 우는 고갯길 · 싸락눈
  {
    night: 0.4,
    tint: '#0c1820',
    lamp: 'lantern',
    weather: 'mist',
    ground: {k: 'puddle', c: ['#0c141c', '#6a9ab0', '#16222c']},
    grass: ['#26383a', '#3a5258', '#5a7a7a']
  }, // 4 안개 낀 부두 · 물안개
  {
    night: 0.48,
    tint: '#10161a',
    lamp: 'candelabra',
    weather: 'leaf',
    ground: {k: 'crack', c: ['#1c2420', '#3a463e']},
    grass: null
  }, // 5 폐허가 된 수도원 · 지는 잎과 금 간 판석
  {
    night: 0.5,
    tint: '#1a180c',
    lamp: 'brazier',
    weather: 'ash',
    ground: {k: 'dry', c: ['#24200f', '#4a4230']},
    grass: ['#4a4224', '#625a30', '#7e7440']
  }, // 6 역병 도는 마을 · 재
  {
    night: 0.5,
    tint: '#101a28',
    lamp: 'snow',
    weather: 'snow',
    ground: {k: 'drift', c: ['#8a94a8', '#a8b2c6']},
    grass: null
  }, // 7 알프스 빙하 골짜기 · 눈
  {
    night: 0.52,
    tint: '#0c141c',
    lamp: 'brazier',
    weather: 'spray',
    ground: {k: 'gravel', c: ['#2a3138', '#48525c', '#161b20']},
    grass: ['#2a3a34', '#3e5248', '#587062']
  }, // 8 북해 절벽 · 물보라
  {
    night: 0.6,
    tint: '#0a060c',
    lamp: 'neokbul',
    weather: 'dust',
    ground: {k: 'crack', c: ['#16121a', '#3a3040']},
    grass: ['#2e2a34', '#423c4a', '#5a5266']
  }, // 9 지하 묘지 · 먼지
  {
    night: 0.56,
    tint: '#1a0c12',
    lamp: 'candelabra',
    dawn: true,
    weather: 'glow',
    ground: {k: 'bakseok', c: ['#3a2228', '#24141a']},
    grass: null
  } // 10 백작의 성 안뜰 · 불티 · 보스 뒤 새벽
];
// v18.3 날씨(보기만): n=입자 수(켬) · c=색 · vx,vy=흐름(px/초) · sw=흔들림 · w,h=입자 크기 · a=불투명도 · fog=[색,덩어리 수,불투명도] · sky=위쪽 빛
const VFX_WX = {
  none: {n: 0},
  glow: {n: 0, sky: '255,150,90'},
  leaf: {n: 36, c: '#9ab85a', vx: 22, vy: 26, sw: 10, w: 2, h: 1, a: 0.85},
  dust: {n: 60, c: '#9a8058', vx: 70, vy: 5, sw: 3, w: 3, h: 1, a: 0.35},
  mist: {n: 0, fog: ['200,215,230', 4, 0.13]},
  ash: {n: 70, c: '#a0a0a8', vx: 5, vy: 12, sw: 6, w: 1, h: 1, a: 0.6},
  mote: {n: 50, c: '#c8b060', vx: 6, vy: -3, sw: 8, w: 1, h: 1, a: 0.55, fog: ['190,170,90', 2, 0.08]},
  snow: {n: 110, c: '#eef4ff', vx: -10, vy: 30, sw: 8, w: 1, h: 1, a: 0.85},
  spray: {n: 50, c: '#bfe0ff', vx: 12, vy: -20, sw: 4, w: 1, h: 1, a: 0.6},
  soul: {n: 20, c: '#b08ad8', vx: 4, vy: -6, sw: 12, w: 1, h: 1, a: 0.6, fog: ['150,110,200', 3, 0.11]}
};
// 빛나는 물건: post=땅에 선 것(몸체를 그림), float=떠다니는 빛 · c=빛 색 · r=빛 반지름 · d=격자 칸(96px)마다 나올 확률
const VFX_LAMP = {
  gas: {post: 1, c: '255,205,120', r: 56, d: 0.18},
  lantern: {post: 1, c: '255,180,95', r: 50, d: 0.16},
  brazier: {post: 1, c: '255,135,55', r: 54, d: 0.15},
  candelabra: {post: 1, c: '255,195,110', r: 48, d: 0.16},
  firefly: {float: 14, c: '210,255,140', r: 10},
  snow: {float: 10, c: '220,235,255', r: 12},
  neokbul: {float: 12, c: '140,200,255', r: 16}
};
let VFX_WARN_UP = false; // 밤이면 보스 경고 장판을 어둠 위(괴물 위)에 그린다: 어둠에 묻히지 않게
const VFXS = {
  chunks: new Map(),
  chunkSi: -1,
  rs: 12345,
  debris: [],
  lastT: 0,
  dk: {key: ''},
  glow: {},
  dawn: null,
  fog: {},
  sky: null,
  tuft: {}
};
function vfxRnd() {
  VFXS.rs = (VFXS.rs * 1103515245 + 12345) % 2147483648;
  return VFXS.rs / 2147483648;
} // 보기만 하는 효과는 게임 난수를 쓰지 않는다: 효과를 켜도 게임 진행이 같게
function vfxLevel() {
  const v = meta.set.vfx;
  return v === 'off' ? 'off' : v === 'soft' ? 'soft' : 'on';
}
function vfxSi() {
  const s = curStg();
  const i = STAGES.indexOf(s);
  return i < 0 ? 0 : i;
}
function vfxNightBase() {
  const lv = vfxLevel();
  if (lv === 'off' || !G) return 0;
  return STAGE_VFX[vfxSi()].night * (lv === 'soft' ? 0.5 : 1);
}
function vfxNight() {
  return vfxNightBase() * (1 - vfxDawn());
}
function vfxDawn() {
  if (!G) return 0;
  const V = STAGE_VFX[vfxSi()];
  return V.dawn && G.dawnT != null ? clamp((G.time - G.dawnT) / 3, 0, 1) : 0;
}
const vfxCanvas = (w, h, f) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  if (x) f(x, w, h);
  return c;
};
function vfxGlowImg(c) {
  return (
    VFXS.glow[c] ||
    (VFXS.glow[c] = vfxCanvas(32, 32, x => {
      const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
      g.addColorStop(0, `rgba(${c},1)`);
      g.addColorStop(1, `rgba(${c},0)`);
      x.fillStyle = g;
      x.fillRect(0, 0, 32, 32);
    }))
  );
}
const vfxHex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(',');
function vfxWeatherN() {
  const lv = vfxLevel();
  if (lv === 'off' || !G || LOW) return 0;
  const X = VFX_WX[STAGE_VFX[vfxSi()].weather] || VFX_WX.none;
  return Math.min(120, Math.round(X.n * Math.max(1, (W * H) / (400 * 225)) * (lv === 'soft' ? 0.5 : 1)));
} // 넓은 화면(휴대폰 세로)은 넓이만큼 늘리되 120까지
function vfxFogImg(c) {
  return (
    VFXS.fog[c] ||
    (VFXS.fog[c] = vfxCanvas(128, 128, x => {
      const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, `rgba(${c},1)`);
      g.addColorStop(1, `rgba(${c},0)`);
      x.fillStyle = g;
      x.fillRect(0, 0, 128, 128);
    }))
  );
}
// 날씨: 입자는 상태 없이 번호와 시각으로 자리를 계산한다(저장·할당 없음). 카메라를 조금 따라가 세상에 붙어 보이게
function vfxWeather(cx, cy, soft) {
  const X = VFX_WX[STAGE_VFX[vfxSi()].weather] || VFX_WX.none,
    t = G.time;
  if (X.sky) {
    if (!VFXS.sky || VFXS.sky.width !== W || VFXS.sky.height !== H || VFXS.sky.c !== X.sky) {
      VFXS.sky = vfxCanvas(W, H, x => {
        const g = x.createLinearGradient(0, 0, 0, H * 0.7);
        g.addColorStop(0, `rgba(${X.sky},0.22)`);
        g.addColorStop(1, `rgba(${X.sky},0)`);
        x.fillStyle = g;
        x.fillRect(0, 0, W, H);
      });
      VFXS.sky.c = X.sky;
    }
    b.globalAlpha = soft;
    b.drawImage(VFXS.sky, 0, 0);
  }
  if (X.fog) {
    const [c, k, a] = X.fog,
      img = vfxFogImg(c);
    for (let i = 0; i < k; i++) {
      const r = 110 + i * 24,
        fx = ((((i * 137 + t * (6 + i * 2) - cx * 0.5) % (W + 2 * r)) + W + 2 * r) % (W + 2 * r)) - r,
        fy = ((((i * 89 + Math.sin(t * 0.2 + i) * 20 - cy * 0.5) % (H + 2 * r)) + H + 2 * r) % (H + 2 * r)) - r;
      b.globalAlpha = a * soft;
      b.drawImage(img, fx - r, fy - r, r * 2, r * 2);
    }
  }
  const n = vfxWeatherN();
  if (n) {
    b.fillStyle = X.c;
    const WW = W + 20,
      HH = H + 20;
    for (let i = 0; i < n; i++) {
      const ph = hash(i, 13) * TAU,
        sp = 0.6 + hash(i, 14) * 0.8;
      const x =
          ((((hash(i, 11) * WW * 3 + X.vx * sp * t + Math.sin(t * 1.3 * sp + ph) * X.sw - cx * 0.35) % WW) + WW) % WW) -
          10,
        y = ((((hash(i, 12) * HH * 3 + X.vy * sp * t - cy * 0.35) % HH) + HH) % HH) - 10;
      b.globalAlpha = X.a * (0.6 + 0.4 * Math.sin(t * 2 + ph));
      /* 약하게는 개수만 절반(진하기는 그대로) */ b.fillRect(R(x), R(y), X.w, X.h);
    }
  }
  b.globalAlpha = 1;
}
// 흔들리는 풀: 흔들림 5단계를 미리 그려 두고 고른다. 퇴마사 둘레(14px)는 밀려 눕는다(그때만 점으로 그림)
function vfxTuft(gp, v, ph) {
  const k = vfxSi() * 100 + v * 10 + ph; // 숫자 번호표(매 프레임 글자를 만들지 않음, 막마다 따로)
  return (
    VFXS.tuft[k] ||
    (VFXS.tuft[k] = vfxCanvas(16, 8, x => {
      const n = 4 + (v % 3),
        sway = (ph - 2) * 0.6;
      for (let i = 0; i < n; i++) {
        const hgt = 3 + ((v * 7 + i * 3) % 4);
        for (let q = 0; q < hgt; q++) {
          const ox = Math.round((sway * q) / hgt);
          x.fillStyle = q === hgt - 1 ? gp[2] : q > hgt / 2 ? gp[1] : gp[0];
          x.fillRect(4 + i * 2 + ox, 7 - q, 1, 1);
        }
      }
    }))
  );
}
function vfxGrass(cx, cy, soft) {
  const gp = STAGE_VFX[vfxSi()].grass;
  if (!gp) return;
  const T = 16,
    t = G.time,
    P = G.P,
    gust = Math.sin(t * 0.6) * 0.8,
    dens = soft < 1 ? 0.1 : 0.2;
  const tx0 = Math.floor(cx / T) - 1,
    ty0 = Math.floor(cy / T) - 1,
    tx1 = Math.floor((cx + W) / T) + 1,
    ty1 = Math.floor((cy + H) / T) + 1;
  for (let ty = ty0; ty <= ty1; ty++)
    for (let tx = tx0; tx <= tx1; tx++) {
      if (hash(tx * 3 + 7, ty * 5 + 1) > dens) continue;
      const v = Math.floor(hash(tx, ty * 9) * 6),
        n = 4 + (v % 3),
        bx = tx * T + hash(tx + 1, ty) * 12 + 2,
        by = ty * T + hash(tx, ty + 2) * 12 + 4;
      const dx = bx - P.x,
        dy = by - (P.y + 2),
        d = Math.hypot(dx, dy),
        push = d < 14 ? (14 - d) / 14 : 0;
      if (push > 0.05) {
        for (let i = 0; i < n; i++) {
          const x = R(bx - n - 4 + 4 + i * 2 - cx),
            hgt = Math.max(1, Math.round((3 + ((v * 7 + i * 3) % 4)) * (1 - push * 0.6))),
            sw = Math.sign(dx || 1) * push * 3 + gust;
          for (let q = 0; q < hgt; q++) {
            b.fillStyle = q === hgt - 1 ? gp[2] : q > hgt / 2 ? gp[1] : gp[0];
            b.fillRect(x + Math.round((sw * q) / hgt), R(by - cy) - q, 1, 1);
          }
        }
        continue;
      }
      const ph = Math.max(0, Math.min(4, Math.round(2 + Math.sin(t * 2.4 + bx * 0.09 + by * 0.05) * 1.4 + gust)));
      b.drawImage(vfxTuft(gp, v, ph), R(bx - n - 4 - cx), R(by - 7 - cy));
    }
}
// v18.4 바닥 무늬: 128px 바닥 조각을 미리 구워(원래 바닥 칸 + 막별 무늬) 덮는다. 매 프레임 칸을 하나씩 칠하던 것보다 가볍다.
// 무늬는 세상 좌표의 함수라 조각 경계에서도 이어진다. 보기만 하는 것이고 길을 막지 않는다. 끔·절약 모드는 예전 그리기 그대로.
const VFX_CH = 128;
function vfxGroundTiles(g, st, ox, oy, x0, y0, x1, y1) {
  // 바닥 칸: 포장된 막은 엇갈린 자갈돌(둥근 모서리 · 군데군데 젖은 돌), 그 밖은 흙바닥에 잔돌과 풀 자국
  const gr = st.gr,
    T = 16;
  for (let ty = Math.floor(y0 / T); ty <= Math.floor((y1 - 1) / T); ty++)
    for (let tx = Math.floor(x0 / T); tx <= Math.floor((x1 - 1) / T); tx++) {
      const h = hash(tx, ty),
        sx = tx * T - ox,
        sy = ty * T - oy;
      if (st.paved) {
        g.fillStyle = gr[2];
        g.fillRect(sx, sy, T, T);
        for (let r = 0; r < 2; r++) {
          const off = (ty * 2 + r) & 1 ? 4 : 0;
          for (let c = -1; c < 2; c++) {
            const px = sx + off + c * 8,
              py = sy + r * 8,
              hh = hash(tx * 2 + c, ty * 2 + r);
            g.fillStyle = hh < 0.35 ? gr[1] : hh > 0.9 ? gr[3] : gr[0];
            g.fillRect(Math.max(sx, px + 1), py + 1, Math.min(sx + T, px + 7) - Math.max(sx, px + 1), 6);
          }
        }
      } else {
        if (h < 0.26) {
          g.fillStyle = gr[1];
          g.fillRect(sx + 2, sy + 1, T - 3, T - 2);
        }
        if (h > 0.8) {
          g.fillStyle = gr[3];
          g.fillRect(sx + 4, sy + 6, 2, 2);
          g.fillRect(sx + 11, sy + 10, 1, 1);
        }
        if (h > 0.55 && h < 0.62) {
          g.fillStyle = gr[3];
          g.fillRect(sx + 7, sy + 7, 1, 3);
          g.fillRect(sx + 9, sy + 8, 1, 2);
          g.fillRect(sx + 5, sy + 9, 1, 1);
        }
      }
    }
}
// 길(띠): 가로 길은 420px마다, 세로 길은 520px마다 굽이친다. 반환: 길 가운데로부터의 거리(작을수록 길 안)
function vfxRoadD(x, y) {
  const k = Math.round((y - 60 * Math.sin(x / 140)) / 420),
    dy = Math.abs(y - (k * 420 + 60 * Math.sin(x / 140 + k))),
    m = Math.round((x - 70 * Math.sin(y / 160)) / 520),
    dx = Math.abs(x - (m * 520 + 70 * Math.sin(y / 160 + m)));
  return Math.min(dy, dx);
}
function vfxDeco(g, V, ox, oy) {
  const D = V.ground,
    c = D.c,
    k = D.k,
    S = 2;
  const band = (w, f) => {
    for (let y = 0; y < VFX_CH; y += S)
      for (let x = 0; x < VFX_CH; x += S) {
        const wx = ox + x,
          wy = oy + y,
          d = vfxRoadD(wx, wy),
          ww = w + 3 * Math.sin(wx / 37 + wy / 53);
        if (d < ww - 1 || (d < ww + 1 && hash(wx >> 1, wy >> 1) < 0.5)) f(x, y, wx, wy, d < ww * 0.5);
      }
  };
  const blobs = (cell, p, rmin, rmax, f) => {
    for (let gy = Math.floor((oy - rmax) / cell); gy <= Math.floor((oy + VFX_CH + rmax) / cell); gy++)
      for (let gx = Math.floor((ox - rmax) / cell); gx <= Math.floor((ox + VFX_CH + rmax) / cell); gx++) {
        if (hash(gx * 7 + 1, gy * 13 + 5) > p) continue;
        const bx = gx * cell + hash(gx, gy + 3) * cell,
          by = gy * cell + hash(gx + 3, gy) * cell,
          r = rmin + hash(gx + 9, gy + 9) * (rmax - rmin);
        f(bx - ox, by - oy, r, gx, gy);
      }
  };
  if (k === 'road') {
    const stones = [];
    band(11, (x, y, wx, wy, mid) => {
      g.fillStyle = c[0];
      g.fillRect(x, y, S, S);
      if (mid && x <= VFX_CH - S * 2 && (wx >> 3) % 3 === 0 && (wy >> 2) % 2 === 0 && hash(wx >> 3, wy >> 2) < 0.5)
        stones.push(x, y); /* 조각 경계를 넘는 돌은 놓지 않음(반쪽 돌 없게) */
    }); // 거리 계산은 한 번만
    for (let i = 0; i < stones.length; i += 2) {
      g.fillStyle = c[1];
      g.fillRect(stones[i], stones[i + 1], S * 2, S);
      g.fillStyle = c[2];
      g.fillRect(stones[i], stones[i + 1] + S, S * 2, 1);
    }
  } else if (k === 'leaf') {
    band(10, (x, y, wx, wy) => {
      g.fillStyle = c[0];
      g.fillRect(x, y, S, S);
      const h = hash(wx, wy);
      if (h < 0.08) {
        g.fillStyle = h < 0.04 ? c[1] : c[2];
        g.fillRect(x, y, 2, 1);
      }
    });
  } else if (k === 'gravel') {
    band(9, (x, y, wx, wy) => {
      g.fillStyle = c[0];
      g.fillRect(x, y, S, S);
      const h = hash(wx, wy);
      if (h < 0.12) {
        g.fillStyle = h < 0.06 ? c[1] : c[2];
        g.fillRect(x, y, 1, 1);
      }
    });
  } else if (k === 'puddle') {
    blobs(72, 0.35, 7, 16, (bx, by, r) => {
      g.fillStyle = c[0];
      g.beginPath();
      g.ellipse(bx, by, r, r * 0.55, 0, 0, TAU);
      g.fill();
      g.fillStyle = c[2];
      g.fillRect(Math.round(bx - r * 0.6), Math.round(by + r * 0.4), Math.round(r * 1.2), 1);
      g.fillStyle = c[1];
      g.fillRect(Math.round(bx - r * 0.3), Math.round(by - r * 0.25), Math.max(2, Math.round(r * 0.4)), 1);
    });
  } else if (k === 'crack' || k === 'rift' || k === 'dry') {
    blobs(k === 'dry' ? 56 : 64, k === 'dry' ? 0.45 : 0.3, 8, 18, (bx, by, r, gx, gy) => {
      g.fillStyle = c[0];
      let x = bx,
        y = by;
      for (let i = 0; i < (k === 'dry' ? 3 : 2); i++) {
        let a = hash(gx + i, gy * 3) * TAU;
        x = bx;
        y = by;
        for (let s2 = 0; s2 < r; s2++) {
          a += (hash(gx + s2, gy + i) - 0.5) * 0.9;
          x += Math.cos(a);
          y += Math.sin(a) * 0.7;
          g.fillRect(Math.round(x), Math.round(y), 1, 1);
          if (k === 'rift' && s2 % 2 === 0) {
            g.fillStyle = c[1];
            g.globalAlpha = 0.8;
            g.fillRect(Math.round(x), Math.round(y) - 1, 1, 1);
            g.globalAlpha = 1;
            g.fillStyle = c[0];
          }
        }
      }
      if (k === 'dry') {
        g.fillStyle = c[1];
        g.globalAlpha = 0.35;
        g.beginPath();
        g.ellipse(bx, by, r, r * 0.6, 0, 0, TAU);
        g.fill();
        g.globalAlpha = 1;
      }
    });
  } else if (k === 'drift') {
    blobs(80, 0.4, 12, 26, (bx, by, r) => {
      g.fillStyle = c[1];
      g.globalAlpha = 0.55;
      g.beginPath();
      g.ellipse(bx, by, r, r * 0.45, 0, 0, TAU);
      g.fill();
      g.globalAlpha = 1;
      g.fillStyle = c[0];
      g.fillRect(Math.round(bx - r * 0.5), Math.round(by + r * 0.42), Math.round(r), 1);
    });
  } else if (k === 'sand') {
    blobs(76, 0.4, 12, 24, (bx, by, r, gx, gy) => {
      g.fillStyle = c[0];
      g.beginPath();
      g.ellipse(bx, by, r, r * 0.5, 0, 0, TAU);
      g.fill();
      for (let i = 0; i < 3; i++)
        if (hash(gx + i, gy + 7) < 0.6) {
          g.fillStyle = i === 0 ? c[1] : c[2];
          g.fillRect(Math.round(bx + (hash(gx, i) - 0.5) * r), Math.round(by + (hash(i, gy) - 0.5) * r * 0.4), 2, 1);
        }
    });
  } else if (k === 'bakseok') {
    band(12, (x, y, wx, wy, mid) => {
      if (((wx >> 3) & 1) === ((wy >> 3) & 1)) {
        /* &1: 음수 좌표에서도 같은 바둑판 */ g.fillStyle = c[1];
        g.globalAlpha = 0.5;
        g.fillRect(x, y, S, S);
        g.globalAlpha = 1;
      }
    });
  }
}
function vfxChunk(si, ix, iy) {
  const key = si + ':' + ix + ':' + iy;
  let c = VFXS.chunks.get(key);
  if (c) return c;
  const st = STAGES[si],
    V = STAGE_VFX[si],
    ox = ix * VFX_CH,
    oy = iy * VFX_CH;
  c = vfxCanvas(VFX_CH, VFX_CH, g => {
    g.fillStyle = st.gr[0];
    g.fillRect(0, 0, VFX_CH, VFX_CH);
    vfxGroundTiles(g, st, ox, oy, ox, oy, ox + VFX_CH, oy + VFX_CH);
    vfxDeco(g, V, ox, oy);
    trBake(g, si, ox, oy); // v0.54 막마다의 장면
  });
  VFXS.chunks.set(key, c);
  VFXS.made = (VFXS.made || 0) + 1;
  return c;
} // 버리는 것은 vfxGroundChunks가(보이는 조각은 버리지 않음)
// drawGround가 부른다(켬·고화질일 때 true). 보이는 조각은 버리지 않는다. 새 조각은 한 프레임에 2장까지 굽고,
// 아직 없는 조각 자리는 그 자리만 예전 칸 그리기로 채운다(무늬 전체가 깜빡이지 않게). 남은 몫으로 화면 바로 바깥 조각을 미리 굽는다.
function vfxGroundChunks(cx, cy) {
  if (vfxLevel() === 'off' || LOW || !G) return false;
  const si = vfxSi(),
    st = STAGES[si],
    M = VFXS.chunks;
  if (VFXS.chunkSi !== si) {
    M.clear();
    VFXS.chunkSi = si;
  }
  const x0 = Math.floor(cx / VFX_CH),
    y0 = Math.floor(cy / VFX_CH),
    x1 = Math.floor((cx + W - 1) / VFX_CH),
    y1 = Math.floor((cy + H - 1) / VFX_CH);
  let budget = 2;
  for (let iy = y0; iy <= y1; iy++)
    for (let ix = x0; ix <= x1; ix++) {
      const key = si + ':' + ix + ':' + iy;
      let c = M.get(key);
      if (!c && budget > 0) {
        c = vfxChunk(si, ix, iy);
        budget--;
      }
      const ox = ix * VFX_CH,
        oy = iy * VFX_CH;
      if (c) {
        M.delete(key);
        M.set(key, c);
        b.drawImage(c, ox - cx, oy - cy);
      } // 쓴 조각은 맨 뒤로(오래 안 쓴 것부터 버림)
      else {
        b.fillStyle = st.gr[0];
        b.fillRect(ox - cx, oy - cy, VFX_CH, VFX_CH);
        vfxGroundTiles(b, st, cx, cy, ox, oy, ox + VFX_CH, oy + VFX_CH);
      }
    }
  for (let iy = y0 - 1; iy <= y1 + 1 && budget > 0; iy++)
    for (let ix = x0 - 1; ix <= x1 + 1 && budget > 0; ix++) {
      if (iy >= y0 && iy <= y1 && ix >= x0 && ix <= x1) continue;
      if (!M.has(si + ':' + ix + ':' + iy)) {
        vfxChunk(si, ix, iy);
        budget--;
      }
    }
  const cap = Math.max(64, (x1 - x0 + 3) * (y1 - y0 + 3) + 8);
  while (M.size > cap) M.delete(M.keys().next().value); // 보이는 조각은 방금 맨 뒤로 옮겼으니 앞쪽(오래된 것)만 버린다
  return true;
}
// 잔해: 괴물·나무통을 쓰러뜨리면 조각이 튀었다가 바닥에 몇 초 남는다(밟으면 밀림)
function vfxDebris(e) {
  const lv = vfxLevel();
  if (lv === 'off' || !e) return;
  const cap = (LOW ? 60 : 260) * (lv === 'soft' ? 0.5 : 1),
    D = VFXS.debris;
  const E = EN[e.kind] || {},
    bl = !e.prop && !e.clone && !LOW && trGore() && blOf(e), // v0.55 피를 흘리는 괴물은 핏방울이 퇴마사의 반대쪽으로 튄다
    a0 = bl ? Math.atan2(e.y - G.P.y, e.x - G.P.x) : 0,
    cols = bl ? [blHue(bl).w, blHue(bl).f, blHue(bl).f] : e.prop ? ['#8a5a2e', '#b0702e', '#5a3a1e'] : [E.A || '#6a5a50', E.B || '#3a3030', '#2a2220'],
    n = bl ? 9 : e.prop ? 9 : LOW ? 2 : 4;
  for (let i = 0; i < n; i++) {
    const a = bl ? a0 + (vfxRnd() - 0.5) * 2.2 : vfxRnd() * TAU,
      s = bl ? 40 + vfxRnd() * 90 : 20 + vfxRnd() * 50;
    D.push({
      x: e.x,
      y: e.y,
      z: 2,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s * 0.7,
      vz: 40 + vfxRnd() * 60,
      c: cols[i % 3],
      s: e.prop && i % 3 === 0 ? 2 : 1,
      life: bl ? 0.8 : e.prop ? 9 : 5
    });
  }
  if (D.length > cap) D.splice(0, D.length - cap);
}
function vfxLampAt(tx, ty) {
  const L = VFX_LAMP[STAGE_VFX[vfxSi()].lamp];
  return L && L.post && hash(tx * 11 + 3, ty * 7 + 5) < L.d;
}
function vfxEachLamp(cx, cy, f) {
  const T = 96;
  for (let ty = Math.floor(cy / T) - 1; ty <= Math.floor((cy + H) / T) + 1; ty++)
    for (let tx = Math.floor(cx / T) - 1; tx <= Math.floor((cx + W) / T) + 1; tx++)
      if (vfxLampAt(tx, ty)) f(tx * T + 40, ty * T + 50, tx);
}
// 빛 목록(화면 좌표). 퇴마사가 맨 앞이라 상한에 잘리지 않는다. 괴물 탄·경고 장판은 어둠 속에서 스스로 빛난다
function vfxLights(cx, cy) {
  const P = G.P,
    out = [],
    cap = LOW ? 15 : 45,
    add = (x, y, r, c, a, kind) => {
      if (out.length >= cap) return;
      const sx = x - cx,
        sy = y - cy;
      if (sx < -r || sy < -r || sx > W + r || sy > H + r) return;
      out.push({x: sx, y: sy, r, c, a, kind});
    };
  add(P.x, P.y - 6, 78, '255,200,130', 0.16, 'hero');
  {
    const nn = vfxNight(),
      many = Math.min(1, 6 / G.warns.filter(w => w.nm && w.r).length);
    for (const w of G.warns) {
      if (w.friendly) continue;
      if (w.kind === 'flood') {
        if (!w.shade) for (const s of w.safe) add(...nmSpot(s), s.r * 1.6, '255,230,170', 0.5, 'warn'); // v0.69 안전한 자리가 밝다
      } else if (!w.nm) add(w.x, w.y, (w.r || 14) * 1.25 + 14, '255,80,60', 0.3 + nn * 1.1, 'warn');
      else if (w.kind !== 'line') add(w.x, w.y, w.r * 1.15 + 7, '255,80,60', (0.3 + nn * 1.1) * many, 'warn');
      else if (nmMark(w)) add(w.x, w.y, Math.min(40, w.w + 12), '255,80,60', 0.2 + nn * 0.6, 'warn');
      // v0.69 새 기술은 작은 원이 여럿이거나 줄이 한곳에서 뻗는다: 빛이 겹쳐 그림과 빈틈을 덮지 않게 제 크기만큼만, 이어진 줄에는 하나만
    }
  } // 경고 장판은 밤이 깊을수록 세게 빛난다(vfx_read)
  for (const e of G.enemies)
    if (!e.dead && (e.boss || e.mid || e.elite)) add(e.x, e.y - 8, 30, '255,120,90', 0.2, 'foe');
  for (const q of G.ebul) add(q.x, q.y, 12, '255,90,120', 0.35, 'ebul');
  if (G.shrine) add(G.shrine.x, G.shrine.y - 20, 80, '255,215,130', 0.25, 'shrine');
  const L = VFX_LAMP[STAGE_VFX[vfxSi()].lamp];
  if (L && L.post)
    vfxEachLamp(cx, cy, (x, y, tx) => add(x + 5, y - 14, L.r + Math.sin(G.time * 3 + tx) * 3, L.c, 0.32, 'lamp'));
  for (const p of G.projs) add(p.x, p.y, 13, '170,220,255', 0.22, 'proj');
  for (const g of G.gems) add(g.x, g.y, 7, '140,220,255', 0.3, 'gem');
  return out;
}
// 땅에 선 빛나는 물건의 몸체(작은 도트)
function vfxLampBody(k, x, y, t, tx) {
  // 등불 몸체(빛은 따로 그린다): gas 가스등 · lantern 기둥에 건 등불 · brazier 화로 · candelabra 촛대
  // 불빛이 둘레를 밝히므로 몸체는 밝은 쇠·나무 색으로 그려야 묻히지 않는다(vfx_table 시험)
  const sw = Math.round(Math.sin(t * 1.6 + tx) * 0.6),
    fl = Math.sin(t * 14 + tx) > 0,
    px = (c, X, Y, w, h) => {
      b.fillStyle = c;
      b.fillRect(x + X, y + Y, w, h);
    };
  px('rgba(0,0,0,0.35)', -3, 0, 9, 2);
  if (k === 'gas') {
    px('#4a4654', 0, -2, 5, 2); // 받침
    px('#6a6678', 1, -4, 3, 2);
    px('#6a6678', 2, -17, 1, 13); // 기둥
    px('#8e8a9c', 0, -18, 5, 1); // 가로대
    px('#3a3644', 0, -24, 5, 6); // 유리집
    px(fl ? '#ffe08a' : '#ffd27a', 1, -23, 3, 4);
    px('#8e8a9c', 1, -25, 3, 1);
    px('#8e8a9c', 2, -26, 1, 1);
  } else if (k === 'lantern') {
    px('#8a6240', 0, -17, 1, 17); // 나무 기둥과 팔
    px('#6a4a30', 1, -1, 1, 1);
    px('#8a6240', 0, -17, 5, 1);
    px('#6a4a30', 1, -15, 1, 1);
    px('#8e8a9c', 4 + sw, -16, 1, 1); // 고리와 등
    px('#6a6678', 3 + sw, -15, 3, 1);
    px('#3a3644', 2 + sw, -14, 5, 4);
    px(fl ? '#ffd27a' : '#ffb84a', 3 + sw, -14, 3, 4);
    px('#6a6678', 3 + sw, -10, 3, 1);
  } else if (k === 'brazier') {
    px('#6a6678', 1, -3, 1, 3); // 다리
    px('#6a6678', 6, -3, 1, 3);
    px('#4a4654', 2, -2, 4, 1);
    px('#8e8a9c', 0, -7, 8, 1); // 쇠 화로
    px('#6a6678', 0, -6, 8, 1);
    px('#4a4654', 1, -5, 6, 2);
    px(fl ? '#ff7a30' : '#e85a20', 1, -8, 6, 1); // 숯과 불꽃
    px(fl ? '#ffb040' : '#ff9a30', fl ? 2 : 1, -11, 3, 3);
    px(fl ? '#ff9a30' : '#ffb040', 4, fl ? -10 : -12, 2, fl ? 2 : 4);
    px('#ffe08a', fl ? 3 : 4, fl ? -13 : -10, 1, 2);
  } else if (k === 'candelabra') {
    px('#8a6a3a', 3, -8, 1, 8);
    px('#8a6a3a', 0, -8, 7, 1);
    px('#8a6a3a', 2, -1, 3, 1);
    for (const o of [0, 3, 6]) {
      px('#e8dcc0', o, -11, 1, 3);
      px(fl ? '#ffd040' : '#ff9a30', o, -13, 1, 2);
    }
  }
}
// 바닥 뒤: 빛나는 물건 몸체와 잔해(화면 좌표)
function vfxGround(cx, cy) {
  if (vfxLevel() === 'off' || !G) return;
  const t = G.time,
    P = G.P,
    dt = Math.min(0.05, Math.max(0, t - VFXS.lastT));
  VFXS.lastT = t;
  drawFallen(cx, cy); // v0.54 쓰러진 괴물(풀과 등불 아래)
  if (!LOW) vfxGrass(cx, cy, vfxLevel() === 'soft' ? 0.5 : 1); // v18.3
  const k = STAGE_VFX[vfxSi()].lamp;
  if (!LOW && VFX_LAMP[k] && VFX_LAMP[k].post)
    vfxEachLamp(cx, cy, (x, y, tx) => vfxLampBody(k, R(x - cx), R(y - cy), t, tx));
  const D = VFXS.debris;
  for (let i = D.length - 1; i >= 0; i--) {
    const q = D[i];
    q.life -= dt;
    if (q.life <= 0) {
      D.splice(i, 1);
      continue;
    }
    if (q.z > 0 || q.vz > 0) {
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.vz -= 260 * dt;
      q.z += q.vz * dt;
      if (q.z < 0) {
        q.z = 0;
        q.vz = -q.vz * 0.3;
        q.vx *= 0.5;
        q.vy *= 0.5;
        if (q.vz < 12) q.vz = 0;
      }
    }
    const dx = q.x - P.x,
      dy = q.y - (P.y + 2),
      d = Math.hypot(dx, dy);
    if (d < 5 && P.moving) {
      q.x += (dx / (d || 1)) * 1.2;
      q.y += (dy / (d || 1)) * 1.2;
    }
    const sx = R(q.x - cx),
      sy = R(q.y - q.z - cy);
    if (sx < -2 || sy < -2 || sx > W + 2 || sy > H + 2) continue;
    b.globalAlpha = Math.min(1, q.life);
    b.fillStyle = q.c;
    b.fillRect(sx, sy, q.s, 1);
  }
  b.globalAlpha = 1;
  drawCrows(cx, cy); // v0.54
}
// 세상 그림 뒤, 피해 숫자·괴물 탄·체력 막대 전: 어둠(미리 구운 한 장) → 빛 번짐 → 떠다니는 빛 → 새벽빛
function vfxLight(cx, cy) {
  const lv = vfxLevel();
  if (lv === 'off' || !G) return;
  const n = vfxNight(),
    V = STAGE_VFX[vfxSi()],
    t = G.time;
  b.save();
  const hk = buf.width > W ? 2 : 1;
  b.setTransform(hk, 0, 0, hk, 0, 0);
  const nb = vfxNightBase();
  if (n > 0.01) {
    const key = W + 'x' + H + '_' + V.tint + '_' + Math.round(nb * 40);
    if (VFXS.dk.key !== key) {
      const c = vfxHex(V.tint);
      VFXS.dk = {
        key,
        img: vfxCanvas(W, H, x => {
          const px = W / 2,
            py = H / 2 - 6,
            g = x.createRadialGradient(px, py, 40, px, py, Math.max(W, H) * 0.7);
          g.addColorStop(0, `rgba(${c},0)`);
          g.addColorStop(0.35, `rgba(${c},${(nb * 0.55).toFixed(3)})`);
          g.addColorStop(1, `rgba(${c},${nb.toFixed(3)})`);
          x.fillStyle = g;
          x.fillRect(0, 0, W, H);
        })
      };
    }
    b.globalAlpha = nb > 0 ? n / nb : 1;
    b.drawImage(VFXS.dk.img, 0, 0);
    b.globalAlpha = 1;
  } // 새벽에는 구운 한 장을 옅게(다시 굽지 않음)
  const dw = vfxDawn();
  if (dw > 0) {
    if (!VFXS.dawn || VFXS.dawn.width !== W || VFXS.dawn.height !== H)
      VFXS.dawn = vfxCanvas(W, H, x => {
        const g = x.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, 'rgba(255,200,140,0.35)');
        g.addColorStop(1, 'rgba(255,200,140,0)');
        x.fillStyle = g;
        x.fillRect(0, 0, W, H);
      });
    b.globalAlpha = Math.sin(dw * Math.PI) * 0.6 + dw * 0.3;
    b.drawImage(VFXS.dawn, 0, 0);
    b.globalAlpha = 1;
  }
  if (LOW) {
    b.restore();
    return;
  } // 절약 모드: 미리 구운 어둠 한 장만(괴물 탄·경고·숫자는 어둠 위에 그리므로 그대로 잘 보임)
  vfxWeather(cx, cy, lv === 'soft' ? 0.5 : 1); // v18.3 날씨: 어둠 위, 빛 번짐·괴물 탄·경고·숫자 아래
  b.globalCompositeOperation = 'lighter';
  const soft = lv === 'soft' ? 0.6 : 1;
  for (const l of vfxLights(cx, cy)) {
    if (l.kind === 'hero') continue; // 퇴마사 둘레는 어둠 그림이 이미 밝게 비워 둠. 그림 위에 더하면 도트 색이 번진다(ent_size)
    const rr = l.r * (l.kind === 'warn' ? 0.95 : 0.6);
    b.globalAlpha = l.a * soft * (0.4 + n * 1.2);
    b.drawImage(vfxGlowImg(l.c), l.x - rr, l.y - rr, rr * 2, rr * 2);
  }
  const L = VFX_LAMP[V.lamp];
  if (L && L.float && !LOW) {
    for (let i = 0; i < L.float; i++) {
      const x = (((hash(i, 4) * W * 2 + Math.sin(t * 0.7 + i) * 30 - cx * 0.2) % W) + W) % W,
        y =
          (((hash(i, 5) * H * 2 + (V.lamp === 'snow' ? t * 8 : Math.cos(t * 0.5 + i * 2) * 20) - cy * 0.2) % H) + H) %
          H,
        a = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7);
      b.globalAlpha = 0.5 * a * soft;
      b.fillStyle = `rgb(${L.c})`;
      b.fillRect(R(x), R(y), 1, 1);
      b.globalAlpha = 0.35 * a * soft;
      b.drawImage(vfxGlowImg(L.c), R(x) - L.r / 2, R(y) - L.r / 2, L.r, L.r);
    }
  }
  b.globalAlpha = 1;
  b.globalCompositeOperation = 'source-over';
  b.restore();
}
