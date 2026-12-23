/* 장판 견본(버리는 시험용): 독 웅덩이 · 약초원 · 괴물 내려찍기 경고만 새로 그린다. 판정 범위·수치는 건드리지 않는다. */
(() => {
  const oZ = drawZone, oW = drawWarn, SCARS = [];
  const ease = t => 1 - (1 - t) * (1 - t);
  const sdOf = o => Math.abs(Math.round(o.x * 7 + o.y * 3)) % 97;
  // 울퉁불퉁한 얼룩: 진짜 범위(r) 안쪽으로만 들어가게 해서 범위를 속이지 않는다
  const blob = (x, y, r, ry, sd, k = 0.1, n = 28) => {
    b.beginPath();
    for (let i = 0; i <= n; i++) {
      const j = i % n, a = (j / n) * TAU, q = 1 - 2 * k * (hash(j * 3 + 1, sd) * 0.6 + hash(j * 5 + 2, sd + 5) * 0.4);
      const px = x + Math.cos(a) * r * q, py = y + Math.sin(a) * ry * q;
      i ? b.lineTo(px, py) : b.moveTo(px, py);
    }
    b.closePath();
  };
  const range = (z, col, f) => { // 진짜 범위: 가는 점선
    b.globalAlpha = 0.4 * f; b.strokeStyle = col; b.lineWidth = 1; b.setLineDash([2, 3]);
    b.beginPath(); b.ellipse(z.x, z.y, z.r, z.r * 0.75, 0, 0, TAU); b.stroke(); b.setLineDash([]);
  };
  function pool(z) {
    const age = z.max - z.life, g = ease(Math.min(1, age / 0.35)), f = Math.min(1, z.life / 0.5), r = z.r * g, ry = r * 0.75, sd = sdOf(z);
    b.globalAlpha = 0.55 * f; b.fillStyle = '#160a22'; blob(z.x, z.y + 1.5, r, ry, sd); b.fill();
    b.globalAlpha = 0.7 * f; b.fillStyle = '#4a2278'; blob(z.x, z.y, r * 0.95, ry * 0.95, sd + 3); b.fill();
    b.globalAlpha = 0.6 * f; b.fillStyle = '#7a3cb8'; blob(z.x - r * 0.06, z.y - ry * 0.1, r * 0.62, ry * 0.56, sd + 9, 0.16); b.fill();
    b.globalAlpha = 0.9 * f; b.strokeStyle = '#c890ff'; b.lineWidth = 1; blob(z.x, z.y, r * 0.95, ry * 0.95, sd + 3); b.stroke();
    range(z, '#e0b0ff', f);
    for (let i = 0; i < 3; i++) { // 잔물결
      const t = (G.time * 0.45 + i / 3) % 1;
      b.globalAlpha = (1 - t) * 0.55 * f; b.strokeStyle = '#d8b0ff';
      b.beginPath(); b.ellipse(z.x + Math.cos(i * 2.4 + sd) * r * 0.35, z.y + Math.sin(i * 1.7 + sd) * ry * 0.35, 2 + t * 7, (2 + t * 7) * 0.55, 0, 0, TAU); b.stroke();
    }
    const n = Math.max(4, Math.round(r / 6));
    for (let i = 0; i < n; i++) { // 올라와 터지는 기포
      const ph = (G.time * (0.6 + hash(i, sd + 3) * 0.5) + hash(i, sd)) % 1,
        bx = R(z.x + (hash(i, sd + 1) - 0.5) * r * 1.3), by = R(z.y + (hash(i, sd + 2) - 0.5) * ry * 1.1 - ph * 3);
      b.globalAlpha = 0.95 * f;
      if (ph < 0.78) {
        const s = 1 + Math.floor(ph * 3.4);
        b.fillStyle = '#e8c8ff'; b.fillRect(bx, by, s, s);
        if (s >= 3) { b.fillStyle = '#6a2ea8'; b.fillRect(bx + 1, by + 1, 1, 1); b.fillStyle = '#ffffff'; b.fillRect(bx, by, 1, 1); }
      } else { b.fillStyle = '#f4e0ff'; for (const [dx, dy] of [[-2, 0], [3, 0], [0, -2], [1, 3]]) b.fillRect(bx + dx, by + dy, 1, 1); }
    }
    for (let i = 0; i < 3; i++) { // 피어오르는 독기
      const t = (G.time * 0.5 + i / 3 + sd * 0.1) % 1;
      b.globalAlpha = (1 - t) * 0.6 * f; b.fillStyle = '#b07ae8';
      b.fillRect(R(z.x + Math.cos(i * 2.1 + sd) * r * 0.5 + Math.sin(t * 6 + i) * 2), R(z.y - ry * 0.3 - t * 16), 2, 2);
    }
    b.globalAlpha = 1;
  }
  function herb(z) {
    const age = z.max - z.life, g = ease(Math.min(1, age / 0.35)), f = Math.min(1, z.life / 0.5), r = z.r * g, ry = r * 0.75, sd = sdOf(z);
    b.globalAlpha = 0.5 * f; b.fillStyle = '#1a2412'; blob(z.x, z.y + 1, r, ry, sd); b.fill();
    b.globalAlpha = 0.55 * f; b.fillStyle = '#2e4a22'; blob(z.x, z.y, r * 0.9, ry * 0.9, sd + 3, 0.14); b.fill();
    b.globalAlpha = 0.7 * f; b.strokeStyle = '#7fc86a'; b.lineWidth = 1; blob(z.x, z.y, r, ry, sd); b.stroke();
    range(z, '#c8ffb0', f);
    const n = Math.min(46, Math.max(8, Math.round((z.r * z.r) / 40))), P = [];
    for (let i = 0; i < n; i++) {
      const px = (hash(i, sd) - 0.5) * 2, py = (hash(i, sd + 4) - 0.5) * 2;
      if (px * px + py * py > 0.8) continue;
      P.push([z.x + px * r * 0.92, z.y + py * ry * 0.92, i]);
    }
    P.sort((a, c) => a[1] - c[1]);
    for (const [x, y, i] of P) { // 자라나는 풀과 꽃
      const grow = Math.min(1, Math.max(0, (age - hash(i, sd + 7) * 0.6) / 0.45)), h = Math.round((3 + hash(i, sd + 8) * 4) * grow * f), sw = Math.round(Math.sin(G.time * 2 + i) * 0.7);
      if (h < 1) continue;
      b.globalAlpha = f; b.fillStyle = '#3f8f3f'; b.fillRect(R(x), R(y - h), 1, h);
      b.fillStyle = '#7fd86a'; b.fillRect(R(x - 1 + sw), R(y - h + 1), 1, 1); b.fillRect(R(x + 1 + sw), R(y - h + 2), 1, 1);
      if (h >= 4) b.fillRect(R(x + sw), R(y - h - 1), 1, 1);
      if (hash(i, sd + 9) < 0.38 && grow >= 1) { b.fillStyle = ['#fff6d0', '#ff9ac0', '#ffd86a'][i % 3]; b.fillRect(R(x - 1 + sw), R(y - h - 2), 2, 2); }
    }
    for (let i = 0; i < 3; i++) { // 기운이 차오르는 반짝임
      const t = (G.time * 0.6 + i / 3 + sd * 0.07) % 1, x = R(z.x + Math.cos(i * 2.3 + sd) * r * 0.45), y = R(z.y + Math.sin(i * 1.9 + sd) * ry * 0.4 - 6 - t * 12);
      b.globalAlpha = (1 - t) * 0.9 * f; b.fillStyle = '#d8ffc8'; b.fillRect(x, y - 1, 1, 3); b.fillRect(x - 1, y, 3, 1);
    }
    b.globalAlpha = 1;
  }
  const cracks = (x, y, r, ry, sd, len, col, a) => {
    b.globalAlpha = a; b.strokeStyle = col; b.lineWidth = 1;
    for (let i = 0; i < 7; i++) {
      let ang = (i / 7) * TAU + hash(i, sd) * 0.6, px = x, py = y; const seg = 5, L = (r * len * (0.7 + hash(i, sd + 2) * 0.3)) / seg;
      b.beginPath(); b.moveTo(px, py);
      for (let s = 0; s < seg; s++) {
        ang += (hash(i * 9 + s, sd + 4) - 0.5) * 0.9; px += Math.cos(ang) * L; py += Math.sin(ang) * L * 0.75; b.lineTo(px, py);
        if (s === 2 && hash(i, sd + 6) < 0.6) { b.lineTo(px + Math.cos(ang + 1) * L * 0.8, py + Math.sin(ang + 1) * L * 0.6); b.moveTo(px, py); }
      }
      b.stroke();
    }
  };
  function drawScars() {
    for (let i = SCARS.length - 1; i >= 0; i--) {
      const s = SCARS[i], age = G.time - s.t0; if (age < 0) continue; const f = 1 - age / 2.4; if (f <= 0) { SCARS.splice(i, 1); continue; }
      const ry = s.r * 0.75;
      b.globalAlpha = 0.6 * f; b.fillStyle = '#0c0606'; blob(s.x, s.y, s.r, ry, s.sd, 0.12); b.fill();
      b.globalAlpha = 0.35 * f; b.fillStyle = '#3a1a10'; blob(s.x, s.y, s.r * 0.6, ry * 0.6, s.sd + 2, 0.18); b.fill();
      cracks(s.x, s.y, s.r, ry, s.sd, 1, f > 0.55 ? '#ff9a4a' : '#7a3a22', 0.95 * Math.min(1, f * 1.6)); // 달아오른 금이 식어 간다
      if (age < 0.35) { const t = age / 0.35; b.globalAlpha = (1 - t) * 0.9; b.strokeStyle = '#e8dcc8'; b.lineWidth = 2; b.beginPath(); b.ellipse(s.x, s.y, s.r * (1 + t * 0.5), ry * (1 + t * 0.5), 0, 0, TAU); b.stroke(); } // 먼지 테
      for (let j = 0; j < 9; j++) { // 흩어진 돌 부스러기와 잉걸불
        const a = (j / 9) * TAU + s.sd, d = 0.55 + hash(j, s.sd) * 0.4;
        b.globalAlpha = f; b.fillStyle = j % 3 ? '#b8b0a0' : '#ff7a3a'; b.fillRect(R(s.x + Math.cos(a) * s.r * d), R(s.y + Math.sin(a) * ry * d), j % 3 ? 2 : 1, 1);
      }
    }
    b.globalAlpha = 1;
  }
  function slam(w) {
    const k = 1 - w.t / w.max, ry = w.r * 0.75, sd = sdOf(w), blink = k > 0.6 && Math.floor(G.time * 16) % 2;
    b.globalAlpha = 0.3 + 0.15 * k; b.fillStyle = '#8a1810'; b.beginPath(); b.ellipse(w.x, w.y, w.r, ry, 0, 0, TAU); b.fill();
    b.globalAlpha = 0.4 + 0.3 * k; b.fillStyle = '#0e0404'; b.beginPath(); b.ellipse(w.x, w.y, Math.max(0.5, w.r * k), Math.max(0.5, ry * k), 0, 0, TAU); b.fill(); // 떨어지는 것의 그림자가 커진다
    cracks(w.x, w.y, w.r, ry, sd, 0.2 + 0.78 * k, blink ? '#fff0c0' : '#ff7a4a', 0.95);
    b.globalAlpha = blink ? 1 : 0.9; b.strokeStyle = blink ? '#fff6d0' : '#ff4a34'; b.lineWidth = 1.5; b.beginPath(); b.ellipse(w.x, w.y, w.r, ry, 0, 0, TAU); b.stroke(); // 범위는 또렷한 실선
    if (k > 0.45) for (let i = 0; i < 8; i++) { // 튀는 돌 부스러기
      const a = (i / 8) * TAU + sd, hop = Math.abs(Math.sin(G.time * 14 + i * 2)) * 3 * k;
      b.globalAlpha = 0.9; b.fillStyle = i % 2 ? '#8a8494' : '#c8c0b0'; b.fillRect(R(w.x + Math.cos(a) * w.r * 0.8), R(w.y + Math.sin(a) * ry * 0.8 - hop), 1, 1);
    }
    if (w.r >= 14) emblem(w.src || 'boss', w.x, w.y - ry - 6, 0.9);
    if (k > 0.9 && !w.__sc) { w.__sc = 1; SCARS.push({x: w.x, y: w.y, r: w.r, sd, t0: G.time + w.t}); }
    b.globalAlpha = 1;
  }
  drawZone = z => { if (z === G.zones[0]) drawScars(); if (z.kind === 'pool') return pool(z); if (z.kind === 'herb') return herb(z); return oZ(z); };
  drawWarn = w => { if (!w.kind && !w.friendly) return slam(w); return oW(w); };
  window.__zoneSpike = true; window.__scars = SCARS;
})();
