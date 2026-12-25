/* ======================= v0.31 잘 안 보이던 기술의 그림 =======================
   하나씩 돌려 「기술이 없는 화면」과 픽셀을 견주어 찾은 15가지. 위력·범위·난수는 그대로이고 그림만 다르다(vrand만 쓴다).
   화면 시험: tests/browser/skill_looks.py */
const LOOK_SPR = (() => {
  const S = {};
  // 사냥개: 달리는 두 장면, 밝은 테두리
  S.hound = [0, 1].map(f => {
    const c = new SPX(24, 16, 0.9),
      j = f ? 3 : -2;
    c.l(3, 6, 0, 2 + f, '#c88a4a', 2);
    for (const [x, k] of [[6, -1], [9, 1], [15, -1], [18, 1]]) c.l(x, 9, x + k * j, 15, '#8a5a2e', 2);
    c.p([[3, 5], [15, 4], [19, 7], [17, 11], [5, 11]], '#c88a4a').p([[5, 5], [15, 4], [17, 6], [6, 7]], '#e8b478').p([[15, 5], [17, 1], [22, 2], [25, 5], [22, 8], [17, 8]], '#c88a4a').p([[17, 1], [15, 5], [18, 5]], '#6a4220').r(21, 3, 1.4, 1.4, '#1a0e08').r(23.6, 4.4, 1.4, 1.4, '#1a0e08').r(16, 6, 1.6, 4, '#d8303e');
    return c.spr('#fff0d0');
  });
  // 거머리: 몸이 줄었다 늘었다
  S.leech = [0, 1].map(f => {
    const c = new SPX(18, 12, 0.9);
    c.e(1, f ? 4 : 3, 8, f ? 10 : 9, '#8a1c2c').e(5, f ? 2 : 4, 13, f ? 9 : 10, '#c02c40').e(10, 3, 17, 10, '#e04a58').r(3, f ? 5 : 4, 8, 1.4, '#ff9aa0').r(14, 5, 2, 2, '#fff');
    return c.spr('#ffd0d0');
  });
  // 까마귀: 날개를 든 장면과 내린 장면, 달빛 테두리
  S.raven = [0, 1].map(f => {
    const c = new SPX(28, 20, 0.9);
    c.p([[1, 10], [6, 8], [18, 7], [22, 10], [16, 14], [7, 13]], '#2a2838').p([[1, 10], [6, 8], [6, 12]], '#1a1824').e(17, 5, 24, 12, '#2a2838').p([[23, 7], [28, 9], [23, 10]], '#f0c050').r(20.6, 7, 1.6, 1.6, '#ff5a4a');
    if (f) c.p([[6, 9], [4, -1], [9, 1], [12, -1], [17, 8]], '#3e3c52').l(9, 7, 7, 1, '#5e5c78', 1).l(13, 7, 11, 1, '#5e5c78', 1);
    else c.p([[6, 9], [2, 18], [8, 17], [11, 20], [17, 9]], '#3e3c52').l(9, 10, 6, 16, '#5e5c78', 1).l(13, 10, 11, 17, '#5e5c78', 1);
    return c.spr('#b8ccff');
  });
  // 독벌레
  S.bug = [0, 1].map(f => {
    const c = new SPX(15, 14, 0.9);
    for (const y of [5, 8, 11]) c.l(3, y, f ? 0 : 1, y + (f ? 2 : -1), '#5a2a7a', 1.2).l(12, y, f ? 15 : 14, y + (f ? -1 : 2), '#5a2a7a', 1.2);
    c.e(3, 4, 12, 14, '#a048d8').e(4, 5, 7.6, 12, '#d08aff').l(7.5, 5, 7.5, 13, '#4a1a6a', 1).e(4.6, 0, 10.4, 5.4, '#6a2a9a').r(5.4, 2, 1.4, 1.4, '#c8ff6a').r(8.4, 2, 1.4, 1.4, '#c8ff6a');
    return c.spr('#eec8ff');
  });
  // 뼈톱: 넓은 은빛 날과 나무 손잡이
  {
    const c = new SPX(26, 12, 0.9);
    c.p([[0, 2], [17, 0], [18, 8], [1, 7]], '#dfe6f0').l(1, 3, 16, 1.6, '#ffffff', 1);
    for (let i = 0; i < 6; i++) c.p([[1 + i * 2.8, 7], [3.8 + i * 2.8, 7], [2.4 + i * 2.8, 11]], '#b8c2d0');
    c.p([[17, 0], [25, 0], [26, 9], [18, 9]], '#8a5a30').e(20, 3, 23.4, 7, '#3a2410');
    S.saw = c.spr('#f4f8ff');
  }
  // 알약: 흰 쪽과 붉은 쪽 / 금박
  S.pill = ['#d8303e', '#e0b048'].map(q => {
    const c = new SPX(13, 8, 0.9);
    c.e(0, 0, 8, 8, '#fff6ea').e(5, 0, 13, 8, q).r(4, 0, 2.6, 8, '#fff6ea').r(6.5, 0, 2.6, 8, q).r(2, 1.6, 8, 1.4, '#ffffff');
    return c.spr('#3a1a20');
  });
  // 칙령의 밀랍 봉인과 두루마리
  {
    const c = new SPX(22, 22, 0.9);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      c.e(8 + Math.cos(a) * 7, 8 + Math.sin(a) * 7, 14 + Math.cos(a) * 7, 14 + Math.sin(a) * 7, '#a01c28');
    }
    c.e(3, 3, 19, 19, '#c8303a').e(5, 5, 17, 17, '#8a1420').p([[6, 14], [6, 8], [9, 11], [11, 6], [13, 11], [16, 8], [16, 14]], '#ffd76a').r(6, 14, 10, 2, '#e0b048');
    S.seal = c.spr('#ffe0b0');
    const p = new SPX(48, 34, 0.9);
    p.r(5, 4, 38, 26, '#f0e4c4').r(5, 4, 5, 26, '#d8c89c').r(2, 0, 44, 5, '#c9a86a').r(2, 29, 44, 5, '#c9a86a').r(0, 0, 3, 5, '#8a5a2a').r(45, 0, 3, 5, '#8a5a2a').r(0, 29, 3, 5, '#8a5a2a').r(45, 29, 3, 5, '#8a5a2a');
    for (let i = 0; i < 4; i++) p.r(12, 9 + i * 4, i === 3 ? 12 : 26, 1.4, '#6a5a48');
    p.e(29, 18, 39, 28, '#c8303a').e(31.5, 20.5, 36.5, 25.5, '#8a1420');
    S.scroll = p.spr('#3a2410');
  }
  // 사냥터의 말뚝
  {
    const c = new SPX(8, 20, 0.9);
    c.p([[2, 20], [2, 5], [4, 0], [6, 5], [6, 20]], '#a8743e').r(2, 5, 1.6, 15, '#6e4a26').r(1, 7, 6, 3, '#e0403a');
    S.stake = c.spr('#ffe2b8');
  }
  // 소생술의 약병
  {
    const c = new SPX(10, 15, 0.9);
    c.p([[3, 4], [7, 4], [10, 9], [9, 15], [1, 15], [0, 9]], '#5ad88a').p([[1, 10], [9, 10], [9, 15], [1, 15]], '#2fae66').r(3, 1, 4, 4, '#dfffe8').r(2.6, 0, 5, 2, '#a8743e').r(2, 8, 1.6, 4, '#eafff0');
    S.vial = c.spr('#eafff0');
  }
  return S;
})();
/* 부드러운 빛 한 점 */
function lookGlow(x, y, r, col, a) {
  b.globalAlpha = a;
  b.fillStyle = col;
  b.beginPath();
  b.arc(x, y, r, 0, TAU);
  b.fill();
  b.globalAlpha = 1;
}
/* 돌아가는 그림 */
function lookSpin(s, x, y, a, k = 1) {
  b.save();
  b.translate(x, y);
  b.rotate(a);
  b.scale(k, k);
  b.drawImage(s.n, -Math.round(s.w / 2), -Math.round(s.hgt / 2));
  b.restore();
}
const LOOK = {
  shot: {
    // 잉크: 푸른 물방울에 달빛 테두리, 뒤로 튀는 방울 셋
    ink(p, x, y, a) {
      const r = Math.max(3, R(p.r) + 1),
        c = Math.cos(a),
        s = Math.sin(a);
      lookGlow(x, y, r + 3, '#6a9aff', 0.3);
      for (let i = 1; i <= 3; i++) {
        b.fillStyle = i === 1 ? '#7aa6ff' : '#4a72d0';
        const q = 4 - i;
        b.fillRect(R(x - c * (r + i * 4) - q / 2), R(y - s * (r + i * 4) - q / 2), q, q);
      }
      b.fillStyle = '#b8d0ff';
      b.beginPath();
      b.arc(x, y, r + 1, 0, TAU);
      b.fill();
      b.fillStyle = '#24469a';
      b.beginPath();
      b.arc(x, y, r, 0, TAU);
      b.fill();
      b.fillStyle = '#ffffff';
      b.fillRect(x - 2, y - 2, 2, 1);
    },
    coin(p, x, y, a) {
      drawSpr(LOOK_SPR.hound[Math.floor(G.time * 12 + p.x * 0.05) % 2 ? 1 : 0], x, y + 6, Math.cos(a) < 0, false, 1);
    },
    pill(p, x, y, a) {
      const c = Math.cos(a),
        s = Math.sin(a),
        g = !!p.boom;
      lookGlow(x, y, 7, g ? '#ffd76a' : '#ff9a9a', 0.28);
      for (let i = 1; i <= 3; i++) {
        b.globalAlpha = 0.7 - i * 0.18;
        b.fillStyle = g ? '#ffe08a' : '#ffd0d0';
        b.fillRect(R(x - c * i * 5 - 1), R(y - s * i * 5 - 1), 3, 3);
      }
      b.globalAlpha = 1;
      lookSpin(LOOK_SPR.pill[g ? 1 : 0], x, y, G.time * 11 + p.x * 0.05);
    },
    blade(p, x, y) {
      lookGlow(x, y, p.r + 7, '#dfe6f0', 0.16);
      lookSpin(LOOK_SPR.saw, x, y, p.spin || 0, Math.max(1, p.r / 4.5));
    },
    cup(p, x, y, a) {
      lookGlow(x, y, 7, '#ff5a6a', 0.25);
      lookSpin(LOOK_SPR.leech[Math.floor(G.time * 10 + p.x * 0.1) % 2 ? 1 : 0], x, y, a);
    }
  },
  spirit: {
    kite(s, x, y) {
      drawSpr(LOOK_SPR.raven[Math.sin(G.time * 9 + s.id * 7) > 0 ? 1 : 0], x, y + 1, s.fx < 0, false, 0.85);
    },
    bug(s, x, y) {
      drawSpr(LOOK_SPR.bug[Math.sin(s.ph * 6) > 0 ? 1 : 0], x, y + 3, false, false, 0.72);
    }
  },
  // 거머리가 붙은 괴물과 중독된 괴물의 표시(예전에는 점 하나)
  dot(e, top) {
    const x = R(e.x),
      P = G.P;
    if (e.drain) {
      drawSpr(LOOK_SPR.leech[Math.floor(G.time * 6 + e.x) % 2 ? 1 : 0], x + 3, R((e.y + top) / 2) + 5, false, false, 1);
      // 빨아들인 피가 의사에게 흘러간다
      for (let i = 0; i < 3; i++) {
        const k = (G.time * 0.9 + i / 3 + e.x * 0.01) % 1;
        b.globalAlpha = 1 - k * 0.5;
        b.fillStyle = '#ff5a6a';
        b.fillRect(R(e.x + (P.x - e.x) * k), R(e.y - 6 + (P.y - 6 - e.y + 6) * k - Math.sin(k * Math.PI) * 8), 2, 2);
      }
      b.globalAlpha = 1;
      return;
    }
    for (let i = 0; i < 3; i++) {
      const k = (G.time * 1.1 + i / 3 + e.y * 0.013) % 1;
      b.globalAlpha = 1 - k;
      b.fillStyle = i % 2 ? '#e0a8ff' : '#b06ae8';
      const q = i === 1 ? 3 : 2;
      b.fillRect(R(x - 5 + i * 4), R(top + 6 - k * 12), q, q);
    }
    b.globalAlpha = 1;
  },
  // 준비된 소생술: 약병이 천천히 돈다
  ready(P) {
    const a = G.time * 1.6,
      x = R(P.x + Math.cos(a) * 15),
      y = R(P.y - 8 + Math.sin(a) * 5);
    lookGlow(x, y, 8, '#7fffb0', 0.18 + 0.08 * Math.sin(G.time * 4));
    drawSpr(LOOK_SPR.vial, x, y + 7, false, false, 0.8);
  },
  // v0.39 사진사 「혼이 찍힌 건판」: 들고만 있어도 보이게, 어깨 위를 도는 유리 건판 속에 흐릿한 얼굴
  soulplate(P) {
    const a = G.time * 1.2 + 2,
      x = R(P.x + Math.cos(a) * 16),
      y = R(P.y - 12 + Math.sin(a) * 5);
    lookGlow(x, y, 9, '#bfe8ff', 0.16 + 0.08 * Math.sin(G.time * 3));
    b.fillStyle = '#6a4a2a';
    b.fillRect(x - 5, y - 6, 10, 12);
    b.fillStyle = '#9ad0ff';
    b.fillRect(x - 4, y - 5, 8, 10);
    b.fillStyle = Math.sin(G.time * 3) > 0 ? '#ffffff' : '#dff2ff';
    b.fillRect(x - 2, y - 3, 4, 4);
    b.fillRect(x - 3, y + 1, 6, 3);
    b.fillStyle = '#1a2238';
    b.fillRect(x - 1, y - 2, 1, 1);
    b.fillRect(x + 1, y - 2, 1, 1);
  },
  // 관 뚜껑: 앞쪽에 막는 자리를 보여 주는 빛 테
  shield(x, y, a, r) {
    b.globalAlpha = 0.55 + 0.2 * Math.sin(G.time * 5);
    b.strokeStyle = '#ffe2a0';
    b.lineWidth = 2;
    b.beginPath();
    b.arc(x, y, r + 3, a - 1.05, a + 1.05);
    b.stroke();
    b.globalAlpha = 1;
  },
  decree() {
    const P = G.P;
    G.fx.push({t: 'scroll', x: P.x, y: P.y - 34, life: 1.3, max: 1.3});
    let n = 0;
    for (const e of G.enemies) {
      if (e.dead || e.prop || !inView(e) || n >= 40) continue;
      const w = Math.min(0.35, Math.hypot(e.x - P.x, e.y - P.y) * 0.002);
      G.fx.push({t: 'stamp', x: e.x, y: e.y - 5, life: 0.75 + w, max: 0.75});
      n++;
    }
  },
  // 화면을 덮으며 퍼지는 색 연기와, 괴물마다 피어오르는 기포
  cloud(col, lite, r) {
    const P = G.P;
    for (let i = 0; i < 3; i++) G.fx.push({t: 'halo', x: P.x, y: P.y, r: 10, maxR: r, col, life: 0.9 + i * 0.2, max: 0.9});
    let n = 0;
    for (const e of G.enemies) {
      if (e.dead || e.prop || !inView(e) || n >= 40) continue;
      LOOK.puff(e.x, e.y - 5, 8, col, lite, 1.1);
      n++;
    }
  },
  puff(x, y, r, col, lite, t) {
    G.fx.push({t: 'puff', x, y, r, col, lite, sd: vrand() * 9, life: t, max: t});
  },
  // v0.40 곡예사 「느린 왈츠」: 박자마다 화면 안 괴물 머리 위로 보랏빛 기포가 피어오른다
  waltz() {
    sfx('slowwaltz'); // v0.60 쿵짝짝 한 마디(틈 1.4초 = 세 박자마다 한 번)
    let n = 0;
    for (const e of G.enemies) {
      if (e.dead || e.prop || !inView(e) || n >= 40) continue;
      LOOK.puff(e.x, e.y - 5, 8, '#b07fd0', '#f0d8ff', 0.6);
      n++;
    }
  },
  toxins() {
    LOOK.cloud('#9a48d8', '#e0b0ff', 190);
  },
  panacea() {
    const P = G.P;
    LOOK.cloud('#3fc07a', '#d8ffe4', 190);
    G.fx.push({t: 'pillar', x: P.x, y: P.y, col: '#7fffb0', w: 26, life: 0.9, max: 0.9});
  },
  revive() {
    const P = G.P;
    sfx('revival'); // v0.60
    G.fx.push({t: 'pillar', x: P.x, y: P.y, col: '#8affb8', w: 34, life: 1.6, max: 1.6});
    for (let i = 0; i < 2; i++) G.fx.push({t: 'halo', x: P.x, y: P.y, r: 6, maxR: 90, col: '#5ae89a', life: 0.9 + i * 0.25, max: 0.9});
    for (let i = 0; i < 8; i++) LOOK.puff(P.x + vrnd(-18, 18), P.y - vrnd(0, 22), 5, '#5ae89a', '#eafff0', 1.4);
  },
  quake(x, y, r) {
    G.fx.push({t: 'crack', x, y, n: 7, a0: vrand() * TAU, R: r, life: 0.6, max: 0.6});
  },
  stakes(x, y, r) {
    G.fx.push({t: 'stakes', x, y, r, life: 0.7, max: 0.7});
  },
  aid(x, y, r) {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + vrand();
      LOOK.puff(x + Math.cos(a) * r * 0.65, y + Math.sin(a) * r * 0.5, 5, '#5ae0a0', '#eafff4', 0.8);
    }
  }
};
const LOOK_FX = new Set(['halo', 'puff', 'stamp', 'scroll', 'pillar', 'stakes']);
/* 13_render의 효과 고리가 부른다. 그렸으면 true */
function drawLookFx(f, k) {
  if (f.life > f.max && LOOK_FX.has(f.t)) return true; // 아직 차례가 아님
  if (FINAL_FX[f.t]) {
    FINAL_FX[f.t](f, k); // v0.52 마지막 전직의 기술(13e)
    b.globalAlpha = 1;
    return true;
  }
  if (f.t === 'halo') {
    const r = f.r + (f.maxR - f.r) * (1 - k) ** 0.7;
    b.globalAlpha = 0.13 * k; // 보스 예고가 비쳐 보이게 옅게
    b.fillStyle = f.col;
    b.beginPath();
    b.ellipse(f.x, f.y, r, r * 0.8, 0, 0, TAU);
    b.fill();
    b.globalAlpha = 0.9 * k;
    b.strokeStyle = f.col;
    b.lineWidth = 3;
    b.stroke();
    b.globalAlpha = 1;
    return true;
  }
  if (f.t === 'puff') {
    for (let i = 0; i < 4; i++) {
      const a = f.sd + i * 1.7,
        q = (1 - k) * 12 + i * 2,
        r = f.r * (0.35 + 0.15 * (i % 3)) * (0.6 + k * 0.4);
      b.globalAlpha = Math.min(1, k * 1.6) * 0.75;
      b.fillStyle = i % 2 ? f.col : f.lite;
      b.beginPath();
      b.arc(f.x + Math.cos(a) * f.r * 0.6, f.y - q, r, 0, TAU);
      b.fill();
    }
    b.globalAlpha = 1;
    return true;
  }
  if (f.t === 'stamp') {
    // 위에서 떨어져 쾅 찍히고 옅어진다
    const t = 1 - k,
      dn = Math.min(1, t / 0.22),
      y = f.y - (1 - dn) * 34,
      s = LOOK_SPR.seal;
    b.globalAlpha = t < 0.6 ? 1 : (1 - t) / 0.4;
    if (dn >= 1 && t < 0.4) {
      b.strokeStyle = '#ffd76a';
      b.lineWidth = 2;
      b.beginPath();
      b.arc(f.x, f.y, 8 + (t - 0.22) * 60, 0, TAU);
      b.stroke();
    }
    b.drawImage(s.n, R(f.x - s.w / 2), R(y - s.hgt / 2));
    b.globalAlpha = 1;
    return true;
  }
  if (f.t === 'scroll') {
    const s = LOOK_SPR.scroll,
      h = Math.min(1, (1 - k) * 5);
    b.globalAlpha = Math.min(1, k * 4);
    b.drawImage(s.n, 0, 0, s.w, s.hgt, R(f.x - s.w / 2), R(f.y - (s.hgt * h) / 2), s.w, Math.max(1, R(s.hgt * h)));
    b.globalAlpha = 1;
    return true;
  }
  if (f.t === 'pillar') {
    const w = f.w * (0.6 + 0.4 * k);
    b.globalAlpha = 0.3 * k;
    b.fillStyle = f.col;
    b.fillRect(R(f.x - w / 2), R(f.y - H), R(w), H);
    b.globalAlpha = 0.55 * k;
    b.fillRect(R(f.x - w / 4), R(f.y - H), R(w / 2), H);
    b.globalAlpha = 0.6 * k;
    b.beginPath();
    b.ellipse(f.x, f.y, w * 0.8, w * 0.35, 0, 0, TAU);
    b.fill();
    b.globalAlpha = 1;
    return true;
  }
  if (f.t === 'stakes') {
    const up = Math.min(1, (1 - k) * 6);
    b.globalAlpha = Math.min(1, k * 3);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      drawSpr(LOOK_SPR.stake, f.x + Math.cos(a) * f.r, f.y + Math.sin(a) * f.r * 0.8 + 7 - up * 4, false, false, 0.8, Math.min(1, k * 3));
    }
    b.globalAlpha = 1;
    return true;
  }
  if (f.t === 'ring' && f.fat) {
    // 둘레를 치는 기술: 닿는 땅을 옅게 칠하고 테두리를 두 겹으로
    const r = Math.max(0.5, f.r + (f.maxR - f.r) * Math.min(1, (1 - k) * 1.8)),
      col = {'#c9a06a': '#e8b878', '#c23b2a': '#e8503c'}[f.col] || f.col; // 어두운 땅에서 묻히던 색은 밝게
    b.globalAlpha = 0.3 * k;
    b.fillStyle = col;
    b.beginPath();
    b.ellipse(f.x, f.y, r, r * 0.8, 0, 0, TAU);
    b.fill();
    b.globalAlpha = Math.min(1, k * 1.8);
    b.strokeStyle = col;
    b.lineWidth = 4;
    b.stroke();
    b.strokeStyle = '#fff6e0';
    b.lineWidth = 1;
    b.stroke();
    b.globalAlpha = 1;
    return true;
  }
  return false;
}
