/* ======================= v0.52 마지막 전직의 기술 그림 =======================
   04i의 기술이 부르는 FLK.*는 그림만 남긴다(피해·범위·판의 난수와 상관없음). 흩어짐은 hash()와 G.time으로만 정한다.
   FLK 남기기 · FINAL_FX 남긴 것을 그리기(13b의 drawLookFx가 부름) · FL_AURA 늘 떠 있는 것 · LOOK.spirit 따라다니는 이 · 장판 재질 sinkhole · 발밑 고리 */
const FL_SPR = {};
const flSpr = (k, make) => FL_SPR[k] || (FL_SPR[k] = make());
/* 말 탄 동료. 아이콘(04j)도 같은 그림을 쓴다 */
function flRiderArt(s, f, coat, skin, hat, hide) {
  const dk = '#3a2214';
  s.l(5, 15, f ? 1 : 0, f ? 20 : 13, dk, 2);
  for (const [x, a, b2] of f ? [[7, 10, 26], [10, 13, 25], [18, 15, 26], [20, 18, 25]] : [[7, 2, 26], [10, 6, 26], [18, 23, 26], [20, 27, 24]]) s.l(x, 18, a, b2, hide, 2).l(a, b2, a + 1, b2, dk, 2);
  s.e(4, 13, 22, 21, hide).p([[17, 15], [22, 7], [26, 9], [23, 18]], hide).p([[22, 6], [29, 10], [28, 13], [22, 11]], hide).l(18, 14, 22, 7, dk, 2).r(25, 8.6, 1.4, 1.4, '#1a1014').e(6, 14, 18, 17, exLt(hide, 0.2));
  s.p([[9, 8], [16, 8], [17, 17], [9, 17]], coat).l(15, 10, 21, 12, coat, 2).r(11, 4, 5, 4.4, skin).r(8, 3, 11, 1.4, hat).r(11, 0, 5, 3, hat).r(12.4, 11, 2, 2, '#ffd86a');
  return s;
}
/* 옷 셋 × 달리는 두 장면 */
const flRider = (c, f) =>
  flSpr('rider' + c + f, () =>
    flRiderArt(
      new SPX(30, 28, 0.82),
      f,
      ...[['#7a68a8', '#d8a27a', '#4a4458', '#b0835a'], ['#c2554a', '#8a5838', '#9a6c3a', '#8a5a3a'], ['#4a9080', '#e8b98f', '#5a4a3a', '#c8a888']][c]
    ).spr('#120e14')
  );
/* 털북숭이 테리어: 털빛 셋 × 두 장면 */
const flDog = (c, f) =>
  flSpr('dog' + c + f, () => {
    const s = new SPX(22, 17, 0.9),
      F = ['#b8ac9c', '#d0a878', '#8a8490'][c],
      D = exDk(F, 0.3),
      j = f ? 2 : -1;
    s.l(4, 7, f ? 1 : 2, f ? 2 : 4, F, 2);
    for (const [x, q] of [[5, -1], [8, 1], [12, -1], [14, 1]]) s.l(x, 11, x + q * j, 16, D, 2);
    s.p([[3, 6], [14, 5], [15, 13], [2, 13]], F).l(3, 13, 14, 13, D, 1);
    for (let i = 0; i < 5; i++) s.l(3 + i * 2.6, 8 + (i % 2) * 2, 4 + i * 2.6, 12, D, 1);
    s.p([[12, 3], [19, 2], [21, 8], [18, 11], [12, 10]], exLt(F, 0.16)).p([[12, 4], [12, 0], [15, 3]], D).p([[16, 3], [18, 0], [19, 3]], D).r(16, 5, 1.6, 1.6, '#1a1418').r(20, 6, 2, 2, '#1a1418').r(12, 10, 6, 1.4, '#c23b2a');
    return s.spr('#120e14');
  });
/* 가면을 쓴 밀정 */
const flSpySpr = () =>
  flSpr('spy', () => {
    const s = new SPX(16, 24, 0.86);
    s.p([[3, 11], [13, 11], [16, 24], [0, 24]], '#3f5a48').p([[3, 11], [6, 11], [5, 24], [0, 24]], '#2a3d30').r(4, 1, 8, 5, '#3a4a3e').r(1, 5, 14, 1.6, '#5a7058').r(4, 7, 8, 5, '#f4efe2').r(6, 8.6, 1.6, 1.6, '#1a1418').r(10, 8.6, 1.6, 1.6, '#1a1418').r(7, 11, 3, 1, '#c23b2a').l(11, 15, 16, 14, '#5a7058', 2);
    return s.spr('#0c100c');
  });
/* 등불을 든 야경꾼: 달리는 두 장면 */
const flWatch = f =>
  flSpr('watch' + f, () => {
    const s = new SPX(24, 28, 0.86);
    if (f) s.l(9, 20, 5, 27, '#2c3348', 2.4).l(13, 20, 18, 26, '#2c3348', 2.4);
    else s.l(10, 20, 11, 27, '#2c3348', 2.4).l(13, 20, 11, 27, '#3a4460', 2.4);
    s.p([[6, 10], [15, 10], [17, 22], [4, 22]], '#4a6090').p([[5, 10], [16, 10], [18, 15], [3, 15]], '#6a82b4').r(8, 5, 6, 5, '#e0b494').r(8, 8, 6, 2.4, '#c8c4bc').r(12, 6, 1.2, 1.2, '#1a1418').r(8, 0, 6, 4, '#33415f').r(6, 4, 10, 1.2, '#1a2030').r(10, 1, 2, 2, '#f0d27a');
    s.l(14, 13, 19, 14, '#6a82b4', 2).r(18, 14, 5, 7, '#4a4650').r(19, 15, 3, 5, '#ffd27a').r(20, 16, 1.4, 3, '#fffbe6').r(18, 13, 5, 1.2, '#a8a2b2');
    return s.spr('#0b0912');
  });
/* 줄무늬 기구 */
const flBalloon = () =>
  flSpr('balloon', () => {
    const s = new SPX(24, 34, 0.9);
    s.e(1, 0, 23, 22, '#e8c878').e(6, 0, 18, 22, '#f8f0d8').e(10, 0, 14, 22, '#d06a3a').p([[4, 18], [20, 18], [15, 25], [9, 25]], '#d8a85a').l(8, 24, 9, 29, '#8a6a4a', 1).l(16, 24, 15, 29, '#8a6a4a', 1).r(8, 28, 8, 5, '#8a5a2b').r(8, 28, 8, 1.4, '#c9955a');
    return s.spr('#1a1210');
  });
/* 도는 은화: 넓이 넷 */
const flCoin = i =>
  flSpr('coin' + i, () => {
    const s = new SPX(12, 12, 1),
      w = [5, 3.6, 1, 3.6][i];
    s.e(6 - w, 1, 6 + w, 11, '#9aa2b0').e(6 - w * 0.8, 1.6, 6 + w * 0.7, 9.6, '#eef2f8');
    if (w > 3) s.e(6 - w * 0.45, 3.4, 6 + w * 0.45, 8.2, '#b8c0cc').r(6 - w * 0.5, 2.6, 1.4, 1.4, '#ffffff');
    return s.spr('#2a2430');
  });
/* 굽은 칼 */
const flSabre = () =>
  flSpr('sabre', () => {
    const s = new SPX(26, 14, 0.9);
    s.p([[6, 7], [14, 7], [20, 4], [25, 0], [23, 7], [16, 11], [6, 11]], '#f2f5fa').l(7, 10, 16, 10, '#9aa4b4', 1.4).l(16, 10, 22, 6, '#9aa4b4', 1.4).r(4, 5, 2, 8, '#ffd86a').r(0, 8, 5, 2.4, '#8a3a1c');
    return s.spr('#1a1420');
  });
/* 가장자리로 갈수록 옅어지는 안개 덩이(한 번만 만든다) */
const flPuff = i =>
  FL_SPR['puff' + i] ||
  (FL_SPR['puff' + i] = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const x = c.getContext('2d'),
      g = x.createRadialGradient(16, 16, 1, 16, 16, 16),
      q = i ? '255,255,255' : '168,232,220';
    g.addColorStop(0, `rgba(${q},0.75)`);
    g.addColorStop(0.55, `rgba(${q},0.38)`);
    g.addColorStop(1, `rgba(${q},0)`);
    x.fillStyle = g;
    x.fillRect(0, 0, 32, 32);
    return c;
  })());
const flPush = o => G.fx.push(Object.assign({max: o.life}, o));
/* 04i의 기술이 부른다 */
const FLK = {
  cage: (x, y, r, land) => flPush({t: 'cage', x, y, r, land, life: land + 0.5, sd: Math.abs(R(x * 3 + y)) % 97}),
  spy(e, hold) {
    flPush({t: 'spy', e, x: e.x, y: e.y, side: e.x < G.P.x ? -1 : 1, life: hold});
    sfx('informers', e.x); // v0.60 소리는 여기서: 기술 코드는 조선판과 견주므로 건드리지 않는다
  },
  strike(x, y) {
    flPush({t: 'strike', x, y, life: 0.28});
    sfxLand('informers', x);
  },
  mist(r, T) {
    G.mist = {r, T, at: G.time};
    flPush({t: 'mist', r, life: 0.45});
  },
  tube(e, T) {
    flPush({t: 'tube', e, x: e.x, y: e.y, life: T});
    sfx('arsenicmirror', e.x);
  },
  shatter(x, y, r) {
    flPush({t: 'ring', x, y, r: 4, maxR: r, col: '#b8c8b8', life: 0.4, fat: 1});
    flPush({t: 'shatter', x, y, r, life: 0.45, sd: Math.abs(R(x * 5 + y * 3)) % 97});
    sfxLand('arsenicmirror', x);
  },
  coinshot(x, y, r) {
    flPush({t: 'coinshot', x, y, r, face: G.P.face < 0 ? -1 : 1, life: 0.55});
    sfx('skycoin');
  },
  gallop(x, y, a, d) {
    flPush({t: 'gallop', x, y, a, d, life: 0.5});
    sfx('posse');
  },
  watchman(x, y, a, len) {
    flPush({t: 'watchman', x, y, a, len, life: 0.5});
    sfxLand('vigildogs', x);
  },
  photo(k) {
    flPush({t: 'photo', k, life: 1.2});
    flPush({t: 'num', x: G.P.x, y: G.P.y - 30, v: k === 'sky' ? _t('하늘 사진') : k === 'under' ? _t('지하 사진') : _t('하늘과 지하'), life: 0.9, big: k === 'both'});
  },
  aim: (pts, r, lt) => pts.forEach(([x, y], i) => flPush({t: 'aim', x, y, r, T: lt(i), life: lt(i) + 0.42})),
  rope: (r, T) => flPush({t: 'rope', r, life: T}),
  spray(x, y, r) {
    flPush({t: 'spray', x, y, r, life: 0.5});
    sfx('tightrope');
  },
  knives: (x, y, a, len, w) => flPush({t: 'knives', x, y, a, len, w, life: 0.44})
};
const flFill = (a, c) => {
  b.globalAlpha = a;
  b.fillStyle = c;
};
const flLine = (a, c, w) => {
  b.globalAlpha = a;
  b.strokeStyle = c;
  b.lineWidth = w;
  b.stroke();
};
const flDisc = (x, y, rx, ry = rx) => {
  b.beginPath();
  b.ellipse(x, y, rx, ry, 0, 0, TAU);
  b.fill();
};
/* f = 남긴 것, k = 남은 시간의 비율(1 → 0) */
const FINAL_FX = {
  cage(f) {
    const t = f.max - f.life,
      u = (t - (f.land - 0.26)) / 0.26;
    if (u < 0) return; // 땅의 예고가 먼저 보이고, 떨어지기 직전에 나타난다
    const hit = t >= f.land,
      A = Math.min(1, f.life / 0.22),
      rx = f.r * 0.88,
      ry = rx * 0.46,
      h = clamp(f.r * 1.2, 34, 78),
      n = LOW ? 6 : 10,
      x = f.x + (hit && t < f.land + 0.1 ? (Math.floor(G.time * 40) % 2 ? 1 : -1) : 0),
      y = f.y + f.r * 0.12 - (hit ? 0 : (1 - u * u) * 120);
    if (hit) {
      flFill(0.16 * A, '#8fb8ff');
      flDisc(x, y, rx, ry);
    }
    const bar = i => {
      const a = (i / n) * TAU + 0.3,
        bx = Math.cos(a) * rx,
        by = Math.sin(a) * ry;
      b.beginPath();
      b.moveTo(x + bx, y + by);
      b.lineTo(x + bx, y + by * 0.9 - h * 0.52);
      b.quadraticCurveTo(x + bx * 0.85, y - h * 0.92, x, y - h);
      return by < 0;
    };
    const hoop = (q, s) => {
      b.beginPath();
      b.ellipse(x, y - h * q, rx * s, ry * s, 0, 0, TAU);
    };
    for (const back of [true, false]) {
      for (let i = 0; i < n; i++) {
        if (bar(i) !== back) continue;
        flLine(0.85 * A, '#0c1020', back ? 2 : 3);
        flLine(A, back ? '#66739a' : '#d4def4', back ? 1 : 1.6);
      }
      if (back && hit && !LOW)
        for (let i = 0; i < 3; i++) {
          // 새장 안에서 튀는 번개
          const s = Math.floor(G.time * 22) * 7 + i * 31 + f.sd;
          let px = x + (hash(s, 1) - 0.5) * rx * 0.9,
            py = y - h * 0.86;
          b.beginPath();
          b.moveTo(px, py);
          for (let j = 1; j <= 6; j++) {
            px += (hash(s, j + 3) - 0.5) * rx * 0.75;
            px = clamp(px, x - rx * 0.86, x + rx * 0.86);
            py += h * 0.15;
            b.lineTo(px, py);
          }
          flLine(0.6 * A, '#5a9aff', 3);
          flLine(A, '#ffffff', 1);
        }
    }
    for (const [q, s] of [[0, 1], [0.27, 0.985], [0.52, 0.95]]) {
      hoop(q, s);
      flLine(0.8 * A, '#0c1020', 3);
      flLine(A, '#aab8dc', 1.4);
    }
    b.beginPath();
    b.arc(x, y - h - 4, 3.4, 0, TAU);
    flLine(A, '#d4def4', 1.6);
    if (hit && t < f.land + 0.16) {
      flFill(0.32 * (1 - (t - f.land) / 0.16), '#dfeaff');
      flDisc(f.x, f.y, f.r, f.r * 0.75);
    }
  },
  spy(f, k) {
    const e = f.e;
    if (!e.dead) {
      f.x = e.x;
      f.y = e.y;
    } else if (f.life > 0.15) f.life = 0.15;
    const t = f.max - f.life,
      A = Math.min(1, t * 6, f.life * 6),
      q = Math.max(6, e.r || 6),
      top = f.y - q * 1.6;
    // 밧줄 고리(작은 괴물은 둘만 감아 모습이 보이게)
    const n = q < 9 ? 2 : 4;
    for (let j = 0; j < n; j++) {
      const y = f.y - 1 - (j * (f.y - 1 - top)) / (n - 0.4),
        w = q + 2 + Math.sin(G.time * 9 + j * 2) * 0.8;
      b.beginPath();
      b.ellipse(f.x, y, w, 2.6, 0, 0, TAU);
      flLine(0.8 * A, '#1a1008', 3);
      flLine(A, '#e8c890', 1.4);
    }
    // 곁에서 줄을 당기는 밀정
    const sx = f.x + f.side * (q + 13),
      sy = f.y + 4 + Math.sin(G.time * 8) * 0.6;
    b.beginPath();
    b.moveTo(f.x + f.side * (q + 1), f.y - q * 0.7);
    b.lineTo(sx - f.side * 5, sy - 9);
    flLine(A, '#e8c890', 1.2);
    drawSpr(flSpySpr(), sx, sy, f.side > 0, false, 1, A);
  },
  strike(f, k) {
    // 비스듬한 베임 하나와 튀는 밧줄 조각
    const u = 1 - k;
    b.beginPath();
    b.moveTo(f.x - 12, f.y - 16 + u * 4);
    b.quadraticCurveTo(f.x + 6, f.y - 10, f.x + 12, f.y + 7);
    b.quadraticCurveTo(f.x - 1, f.y - 5, f.x - 12, f.y - 16 + u * 4);
    flFill(k, '#f4fff0');
    b.fill();
    flLine(k, '#7ad08a', 1.4);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + 0.4;
      flFill(k, '#e8c890');
      b.fillRect(R(f.x + Math.cos(a) * (6 + u * 16)), R(f.y - 5 + Math.sin(a) * (5 + u * 12)), 3, 1);
    }
  },
  mist(f, k) {
    const P = G.P,
      r = f.r * (1 - k * k);
    b.beginPath();
    b.ellipse(P.x, P.y, Math.max(1, r), Math.max(1, r * 0.75), 0, 0, TAU);
    flLine(0.4 * k, '#d8fff6', 3);
  },
  tube(f, k) {
    const e = f.e;
    if (!e.dead) {
      f.x = e.x;
      f.y = e.y;
    }
    const u = 1 - k,
      A = Math.min(1, u * 14, k * 20),
      x = R(f.x) - 12,
      y = R(f.y - Math.max(6, e.r || 6) * 2 - 21 + Math.sin(G.time * 3) * 1);
    // 몸에서 피어올라 병으로 모이는 초록 방울
    for (let i = 0; i < 4; i++) {
      const v = (G.time * 0.9 + i * 0.25) % 1;
      flFill(A * (1 - v * 0.4), i % 2 ? '#9af09a' : '#4ac86a');
      b.fillRect(R(f.x + 2 - i * 2 - v * 7 + Math.sin(v * 5 + i) * 2), R(f.y - 4 + (y + 14 - f.y + 4) * v), 2, 2);
    }
    // 둥근 병
    flFill(A, '#0b0912');
    flDisc(x + 5, y + 10, 6);
    b.fillRect(x + 2, y, 6, 6);
    flFill(A, '#d6eef4');
    flDisc(x + 5, y + 10, 5);
    b.fillRect(x + 3, y + 1, 4, 6);
    flFill(A, '#5ad070');
    b.fillRect(x + 1, y + 10, 8, 3);
    b.fillRect(x + 2, y + 13, 6, 1);
    flFill(A, '#c8ffc8');
    b.fillRect(x + 2 + (Math.floor(G.time * 6) % 5), y + 10, 1, 1);
    // 옆으로 뻗은 관과, 차오르는 거울 얼룩
    flFill(A, '#0b0912');
    b.fillRect(x + 6, y, 18, 6);
    flFill(A, '#d6eef4');
    b.fillRect(x + 6, y + 1, 17, 4);
    flFill(A, '#8fb4c0');
    b.fillRect(x + 6, y + 4, 17, 1);
    const w = R(11 * Math.min(1, u * 1.05));
    flFill(A, '#2c2e3a');
    b.fillRect(x + 10, y + 1, w, 4);
    flFill(A, '#f4f6ff');
    if (w > 3) b.fillRect(x + 11 + (Math.floor(G.time * 12) % (w - 2)), y + 1, 1, 3);
    // 얼룩 밑의 등잔불과 관 끝의 푸른 불꽃
    const fl = Math.floor(G.time * 14) % 2;
    flFill(A, '#ff9a3a');
    b.fillRect(x + 13, y + 8, 4, 3);
    flFill(A, '#ffe9a0');
    b.fillRect(x + 14, y + 8 - fl, 2, 3);
    flFill(A, '#5aa8ff');
    b.fillRect(x + 23, y - 3 - fl, 3, 5);
    flFill(A, '#ffffff');
    b.fillRect(x + 24, y - 1, 1, 2);
  },
  shatter(f, k) {
    const u = 1 - k,
      n = LOW ? 8 : 16;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + hash(i, f.sd) * 0.5,
        d = f.r * (0.25 + 0.8 * Math.pow(u, 0.6)) * (0.75 + hash(i, f.sd + 3) * 0.3),
        x = f.x + Math.cos(a) * d,
        y = f.y - 5 + Math.sin(a) * d * 0.75 - Math.sin(u * Math.PI) * 7,
        s = i % 3 ? 3 : 4;
      flFill(Math.min(1, k * 2), i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#aab8c8' : '#7ad08a');
      b.beginPath();
      b.moveTo(x, y - s);
      b.lineTo(x + s * 0.8, y + s * 0.6);
      b.lineTo(x - s * 0.7, y + s * 0.4);
      b.fill();
    }
  },
  coinshot(f, k) {
    const u = 1 - k,
      cx = f.x,
      cy = f.y - 48;
    if (u < 0.22) {
      // 총알 자국
      b.beginPath();
      b.moveTo(f.x + f.face * 6, f.y - 14);
      b.lineTo(cx, cy);
      flLine(1 - u * 4, '#fff6c0', 3);
      flLine(1 - u * 4, '#ffffff', 1);
    }
    const g = Math.min(1, u * 4);
    flFill(0.8 * k, '#fff6c0');
    flDisc(cx, cy, 4 + g * 7);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.13,
        r0 = 6 + g * 6,
        r1 = r0 + (i % 2 ? 6 : 12) * g;
      b.beginPath();
      b.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      b.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      flLine(k, i % 2 ? '#ffd86a' : '#ffffff', 1.5);
    }
    // 둘레로 쏟아지는 금빛 조각
    for (let i = 0; i < (LOW ? 8 : 18); i++) {
      const a = (i / 18) * TAU + hash(i, 5) * 0.4,
        d = f.r * Math.pow(u, 0.7) * (0.55 + hash(i, 9) * 0.45),
        y = f.y + Math.sin(a) * d * 0.75 - 48 * (1 - u) * (1 - u * 0.4);
      flFill(Math.min(1, k * 2.4), i % 3 ? '#ffd86a' : '#fff6d0');
      b.fillRect(R(f.x + Math.cos(a) * d), R(y), Math.floor(G.time * 18 + i) % 2 ? 3 : 2, 3);
    }
  },
  gallop(f, k) {
    const u = 1 - k,
      c = Math.cos(f.a),
      s = Math.sin(f.a) * 0.8,
      fr = Math.floor(G.time * 14) % 2;
    for (let i = 0; i < 5; i++) {
      const q = Math.max(0, u - i * 0.12) * f.d;
      flFill(0.4 * k, '#d8b888');
      flDisc(f.x + c * q + (hash(i, 3) - 0.5) * 8, f.y + s * q + 1 - u * 5, 3 + u * 4 + i * 0.5);
    }
    for (let i = 2; i >= 0; i--) drawSpr(flRider(1, fr), f.x + c * Math.max(0, Math.min(1, u * 1.7) - i * 0.16) * f.d, f.y + s * Math.max(0, Math.min(1, u * 1.7) - i * 0.16) * f.d + 4, c < 0, false, 1.25, (i ? 0.3 : 1) * Math.min(1, k * 2.5));
  },
  watchman(f, k) {
    const u = 1 - k,
      c = Math.cos(f.a),
      s = Math.sin(f.a),
      d = 14 + u * (f.len - 14),
      off = c < 0 ? -11 : 11, // 빛줄기에 가려지지 않게 한 발 비켜 달린다
      x = f.x + c * d - s * off,
      y = f.y + s * d + c * off,
      A = Math.min(1, k * 3);
    flFill(0.35 * A, '#ffd27a');
    flDisc(x + (c < 0 ? -7 : 7), y - 7, 9);
    drawSpr(flWatch(Math.floor(G.time * 12) % 2), x, y + 5, c < 0, false, 1, A);
  },
  photo(f, k) {
    const P = G.P,
      u = 1 - k;
    if (u < 0.12) {
      flFill(0.6 * (1 - u / 0.12), '#ffffff');
      flDisc(P.x, P.y - 12, 26, 22);
    }
    if (f.k !== 'under') {
      const x = P.x - 46,
        y = P.y - 14 - u * 34;
      drawSpr(flBalloon(), x, y, false, false, 1, Math.min(1, u * 8, k * 4));
      // 기구에서 내려찍는 햇빛
      if (u < 0.5) {
        b.beginPath();
        b.moveTo(x - 3, y);
        b.lineTo(x + 3, y);
        b.lineTo(x + 34, P.y + 10);
        b.lineTo(x - 14, P.y + 10);
        b.closePath();
        flFill(0.22 * (1 - u * 2), '#fff0b0');
        b.fill();
      }
    }
    if (f.k !== 'sky') {
      // 전등 빛이 지하를 훑으며 퍼진다
      const r = 24 + 200 * Math.pow(u, 0.7);
      flFill(0.1 * k, '#1c2450');
      flDisc(P.x, P.y, r, r * 0.8);
      b.beginPath();
      b.ellipse(P.x, P.y, r, r * 0.8, 0, 0, TAU);
      flLine(0.75 * k, '#aebcff', 3);
      flLine(0.9 * k, '#ffffff', 1);
      const lx = P.x + 38,
        ly = P.y - 14;
      flFill(0.35 * Math.min(1, k * 3), '#ffe9a0');
      flDisc(lx, ly, 9 + Math.sin(G.time * 30));
      flFill(Math.min(1, k * 3), '#ffffff');
      flDisc(lx, ly, 4);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + 0.2;
        b.fillRect(R(lx + Math.cos(a) * 13), R(ly + Math.sin(a) * 13), 2, 2);
      }
    }
  },
  aim(f) {
    const t = f.max - f.life;
    if (t < f.T) {
      // 조여드는 찾기 창
      const s = f.r * (0.7 + 0.8 * (1 - t / f.T)),
        h = s * 0.75;
      for (const [w, c] of [[3, '#0b1420'], [1, '#ffffff']]) {
        b.beginPath();
        for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          b.moveTo(f.x + i * s, f.y + j * (h - 6));
          b.lineTo(f.x + i * s, f.y + j * h);
          b.lineTo(f.x + i * (s - 7), f.y + j * h);
        }
        flLine(0.95, c, w);
      }
      return;
    }
    const u = (t - f.T) / (f.max - f.T);
    if (u < 0.3) {
      flFill(0.85 * (1 - u / 0.3), '#ffffff');
      flDisc(f.x, f.y, f.r, f.r * 0.75);
    }
    // 찍혀 나온 사진 한 장: 갈색 바탕에 나는 새
    const x = R(f.x) - 9,
      y = R(f.y - 10 - u * 8),
      A = Math.min(1, (1 - u) * 2.2);
    flFill(A, '#1a1210');
    b.fillRect(x - 1, y - 1, 20, 16);
    flFill(A, '#f8f2e2');
    b.fillRect(x, y, 18, 14);
    flFill(A, '#b09468');
    b.fillRect(x + 2, y + 2, 14, 9);
    b.fillStyle = '#3a2a1a';
    for (const [i, j] of [[4, 7], [8, 5], [12, 4]]) {
      b.fillRect(x + i, y + j, 1, 1);
      b.fillRect(x + i - 1, y + j - 1, 1, 1);
      b.fillRect(x + i + 1, y + j - 1, 1, 1);
    }
  },
  rope(f, k) {
    const P = G.P,
      t = f.max - f.life,
      A = Math.min(1, t * 8, f.life * 5),
      L = f.r * 1.1 * Math.min(1, t * 7),
      y = P.y + 1,
      sag = 2 + Math.sin(G.time * 11) * 1.4;
    for (const s of [-1, 1]) {
      // 양 끝의 말뚝
      flFill(A, '#1a1008');
      b.fillRect(R(P.x + s * L) - 2, R(y - 12), 5, 13);
      flFill(A, '#a8743a');
      b.fillRect(R(P.x + s * L) - 1, R(y - 11), 3, 11);
      flFill(A, '#c23b2a');
      b.fillRect(R(P.x + s * L) - 1, R(y - 12), 3, 2);
    }
    b.beginPath();
    b.moveTo(P.x - L, y - 9);
    b.quadraticCurveTo(P.x - L * 0.4, y - 2, P.x, y + sag);
    b.quadraticCurveTo(P.x + L * 0.4, y - 2, P.x + L, y - 9);
    flLine(0.85 * A, '#1a1008', 4);
    flLine(A, '#f0d8a8', 2);
  },
  spray(f, k) {
    const u = 1 - k,
      n = LOW ? 10 : 26,
      r = f.r * Math.pow(u, 0.65);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + hash(i, 3) * 0.2,
        q = r * (0.86 + hash(i, 7) * 0.2),
        h = Math.sin(Math.min(1, u * 1.1) * Math.PI) * (8 + hash(i, 11) * 12);
      flFill(Math.min(1, k * 2), i % 3 ? '#dff4fa' : '#9ad0e0');
      b.fillRect(R(f.x + Math.cos(a) * q), R(f.y + Math.sin(a) * q * 0.8 - h), 2, i % 2 ? 3 : 2);
    }
    // 물거품 띠
    for (let j = 0; j < 2; j++) {
      const q = Math.max(1, r - 5 - j * 6);
      b.beginPath();
      b.setLineDash([5, 4 + j * 3]);
      b.ellipse(f.x, f.y, q, q * 0.8, 0, 0, TAU);
      flLine(0.7 * k, j ? '#5ab0cc' : '#ffffff', 2);
      b.setLineDash([]);
    }
  },
  knives(f, k) {
    const u = 1 - k,
      c = Math.cos(f.a),
      s = Math.sin(f.a),
      hw = f.w / 2;
    // 휩쓰는 길
    b.save();
    b.translate(f.x, f.y);
    b.rotate(f.a);
    const head = Math.min(f.len, u * f.len * 1.5),
      tail = Math.max(0, u * f.len * 1.5 - 90);
    flFill(0.28 * k, '#ffcf9a');
    b.fillRect(tail, -hw, Math.max(0, head - tail), f.w);
    flFill(0.9 * k, '#fff0d0');
    b.fillRect(tail, -hw, Math.max(0, head - tail), 1);
    b.fillRect(tail, hw - 1, Math.max(0, head - tail), 1);
    b.restore();
    const n = LOW ? 6 : 11;
    for (let i = 0; i < n; i++) {
      const d = u * f.len * 1.5 - i * 9;
      if (d < 4 || d > f.len) continue;
      const v = Math.sin(d * 0.055 + i * 2.1) * (hw - 3),
        x = f.x + c * d - s * v,
        y = f.y + s * d + c * v - 3;
      b.globalAlpha = Math.min(1, k * 3);
      if (i % 3 === 2) {
        flFill(Math.min(1, k * 3), '#1a1008');
        flDisc(x, y, 4);
        flFill(Math.min(1, k * 3), '#e8b03e');
        flDisc(x, y, 3);
        flFill(Math.min(1, k * 3), '#fff0b0');
        b.fillRect(R(x) - 2, R(y) - 2, 2, 2);
      } else lookSpin(flSabre(), x, y, f.a + Math.sin(d * 0.055 + i * 2.1 + 1.2) * 0.5, 1);
    }
  }
};
/* 늘 떠 있는 것: 석탄산 안개 · 떠오르는 은화 */
const FL_AURA = {
  carbolic(P) {
    const m = G.mist;
    if (!m) return;
    const left = m.T * 1.7 - (G.time - m.at);
    if (left <= 0) return;
    const A = Math.min(1, left * 4),
      r = m.r,
      n = LOW ? 7 : 18;
    for (let i = 0; i < n; i++) {
      const a = hash(i, 3) * TAU + G.time * (0.2 + hash(i, 5) * 0.35) * (i % 2 ? 1 : -1),
        d = Math.sqrt(hash(i, 7)) * 0.9,
        q = 5 + hash(i, 9) * 7 + Math.sin(G.time * 2 + i) * 1.2;
      b.globalAlpha = (0.32 + 0.2 * hash(i, 11)) * A;
      b.drawImage(flPuff(i % 3 ? 0 : 1), P.x + Math.cos(a) * r * d - q * 2, P.y - 4 + Math.sin(a) * r * 0.75 * d - q * 1.5, q * 4, q * 3);
    }
    b.beginPath();
    b.setLineDash([2, 4]);
    b.lineDashOffset = -G.time * 8;
    b.ellipse(P.x, P.y, r, r * 0.75, 0, 0, TAU);
    flLine(0.55 * A, '#d8fff6', 1);
    b.setLineDash([]);
    b.lineDashOffset = 0;
    b.globalAlpha = 1;
  },
  skycoin(P, w) {
    const u = clamp((w.fill || 0) / 30, 0, 1),
      y = P.y - 32 - u * 16;
    flFill(0.12 + 0.25 * u, '#ffe9a0');
    flDisc(P.x, y - 6, 6 + 6 * u);
    b.globalAlpha = 1;
    drawSpr(flCoin(Math.floor(G.time * (6 + 8 * u)) % 4), P.x, y, false, false, 0.9);
  }
};
function drawFinalAura() {
  for (const w of G.weapons) if (FL_AURA[w.id]) FL_AURA[w.id](G.P, w);
}
/* 따라다니는 이 */
LOOK.spirit.posse = (s, x, y) => drawSpr(flRider(Math.floor(s.id * 3) % 3, Math.floor(G.time * 9 + s.id * 7) % 2), x, y + 5, s.fx < 0, false, 0.9);
LOOK.spirit.vigildogs = (s, x, y) => drawSpr(flDog(Math.floor(s.id * 3) % 3, Math.floor(G.time * 9 + s.id * 7) % 2), x, y + 4, s.fx < 0, false, 0.95);
/* 꺼지는 땅: 층층이 어두워지는 구덩이로 흙이 흘러든다 */
ZMAT.sinkhole = {c: ['#0c0806', '#4a3622', '#2a1c12', '#c9a06a', '#ffe0a8'], k: 0.12};
ZSRC.sinkhole = 'sinkhole';
ZDECO.sinkhole = (z, q) => {
  const {r, ry, f, sd} = q;
  [['#2a1c12', 0.8], ['#170f0a', 0.6], ['#060403', 0.4]].forEach(([c, d], i) => {
    flFill((0.75 + i * 0.1) * f, c);
    flDisc(z.x, z.y + i * 1.2, r * d, ry * d);
  });
  // 가장자리의 갈라진 금
  b.beginPath();
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU + hash(i, sd) * 0.6,
      c = Math.cos(a),
      s = Math.sin(a);
    b.moveTo(z.x + c * r * 0.74, z.y + s * ry * 0.74);
    b.lineTo(z.x + Math.cos(a + 0.12) * r * 0.86, z.y + Math.sin(a + 0.12) * ry * 0.86);
    b.lineTo(z.x + Math.cos(a - 0.05) * r * 0.98, z.y + Math.sin(a - 0.05) * ry * 0.98);
  }
  flLine(0.9 * f, '#120a06', 2);
  // 가운데로 흘러드는 흙덩이
  const n = zN(18, q);
  for (let i = 0; i < n; i++) {
    const v = (G.time * (0.7 + hash(i, sd + 2) * 0.5) + hash(i, sd + 4)) % 1,
      a = hash(i * 3 + 1, sd) * TAU + v * 1.1,
      d = (1 - v) * 0.95,
      s = v < 0.5 ? 3 : 2;
    flFill(Math.min(1, (1 - v) * 3) * f, ['#c9a06a', '#8a6a40', '#e8cfa0'][i % 3]);
    b.fillRect(R(z.x + Math.cos(a) * r * d), R(z.y + Math.sin(a) * ry * d), s, s - 1);
  }
  // 기울어 가라앉는 묘비
  const h = Math.max(0, 11 - q.age * 3.2);
  if (r > 16 && h > 1) {
    const x = R(z.x + r * 0.34),
      y = R(z.y - ry * 0.1);
    for (const [w, c, o] of [[1, '#14161c', 0], [0, '#9aa0aa', 0], [0, '#d4dae4', 1]])
      for (let j = 0; j < h; j++) {
        // 위로 갈수록 오른쪽으로 기운다. 맨 윗줄은 좁게(둥근 어깨)
        const p = j > h - 2 ? 1 : 0,
          X = x - 3 + R(j * 0.35) + p;
        flFill(f, c);
        if (o) b.fillRect(X, R(y - j), 1, 1);
        else b.fillRect(X - w, R(y - j) - w, 7 - p * 2 + w * 2, 1 + w * 2);
      }
  }
};
/* 발밑의 금빛 고리: 옅은 타원과 1초에 한 바퀴 도는 점 셋. 퇴마사보다 먼저 그린다 */
function drawFinalRing(x, y, k = 1.45) {
  b.beginPath();
  b.ellipse(R(x), R(y) + 0.5, 9 * k, 3.4 * k, 0, 0, TAU);
  flFill(0.14, '#ffd86a');
  b.fill();
  flLine(0.6, '#e0b048', 1);
  for (let i = 0; i < 3; i++) {
    const a = G.time * TAU + (i * TAU) / 3;
    flFill(0.95, '#fff0b8');
    b.fillRect(R(x + Math.cos(a) * 9 * k) - 1, R(y + Math.sin(a) * 3.4 * k), 2, 1);
  }
  b.globalAlpha = 1;
}
