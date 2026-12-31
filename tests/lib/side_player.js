// 곁가지 막을 사람처럼 하는 로봇의 걸음(v0.77). 가고 싶은 곳 g로 가되, react초 전부터 보인 경고 · 탄 · 장판, 가까운 괴물, 방의 장치(risk)를 피한다.
// 걷는 것은 진짜 조이스틱(joy)이라 이동 속도 · 느려짐이 그대로 걸린다. dodge_bot.js를 먼저 include한다
let spPlan = 0, spV = [0, 0];
function spReset() { spPlan = 0; spV = [0, 0]; joy = null; }
/* 그 막을 막 끝낸 사람처럼 판을 차린다: 레벨 · 무기 · 전직(v0.83. 뱃사람처럼 체력이 막을 따라가는 졸개를 막아야 하는 방에서는 맨몸으로 잴 수 없다) */
function spHero(hero, at, seed, diff = 'normal') {
  newGame(hero, null, 0, diff, 'normal', seed);
  const P = G.P, lv = [14, 22, 30, 38, 46, 52, 58, 64, 70, 76][at];
  G.queue.length = 0; show(null); G.stage = at; P.lvl = lv; P.next = 1e12;
  for (let i = 0; i < Math.min(5, Math.floor(lv / 10)); i++) grantTier(1, null);
  for (const w of Object.keys(WD).filter(w => WD[w].type === 'w' && !WD[w].fuse && (!WD[w].cls || WD[w].cls === hero)).slice(0, 2 + Math.min(3, at))) if (!G.weapons.some(q => q.id === w)) G.weapons.push({id: w, lv: Math.min(5, 2 + at), t: 0});
  G.queue.length = 0; show(null); recompute(); P.hp = P.maxHp; G.bossDone = true; G.st = 120; G.bossDps = BOSS_HP[at] / 32;
}
function spWalk(g, react = 0.35, every = 6, risk = null, keen = 4) {
  const P = G.P, sp = 62 * P.spd * (P.slowT > 0 ? 0.6 : 1), E = HID[G.hid.k], hh = G.hid.hh || E.hh;
  if (--spPlan <= 0) {
    spPlan = every;
    const S = dbSee(G.time, react), dg = g ? Math.hypot(g.x - P.x, g.y - P.y) : 0, gx = dg > 3 ? (g.x - P.x) / dg : 0, gy = dg > 3 ? (g.y - P.y) / dg : 0;
    const L = S.L.filter(w => w.dmg), M = G.enemies.filter(e => !(e.dead || e.inv || e.hidden) && Math.hypot(e.x - P.x, e.y - P.y) < (e.boss ? 90 : 60));
    let best = null;
    for (let q = 0; q <= 16; q++)
      for (const T of q ? [0.15, 0.35, 0.7] : [0]) {
        const a = (q / 16) * TAU, at = t => [clamp(P.x + Math.cos(a) * sp * Math.min(t, T), -E.hw, E.hw), clamp(P.y + Math.sin(a) * sp * Math.min(t, T), -hh, hh)];
        let c = q ? -(Math.cos(a) * gx + Math.sin(a) * gy) * keen * Math.min(1, T * 2) * Math.min(1, dg / 12) : dg > 10 ? 0.4 : 0;
        for (const w of L) { const [x, y] = at(Math.max(0, w.t)), m = dbEdge(w, x, y); c += m < 0 ? 100 + Math.min(20, -m) * 0.5 : m < 5 ? 5 - m : 0; }
        for (const b2 of S.B)
          for (let t = 0.05; t < 0.9; t += 0.07) { const [x, y] = at(t), d = Math.hypot(b2.x + b2.vx * t - x, b2.y + b2.vy * t - y + 3) - b2.r - P.r + 1; if (d < 0) { c += 60 * (1.2 - t); break; } if (d < 4) c += (4 - d) * 0.6; }
        for (const z of S.Z) for (let t = 0; t < 0.8; t += 0.25) { const [x, y] = at(t); if ((x - z.x) ** 2 + (y - z.y) ** 2 < (z.r + 2) ** 2) c += z.slow ? 2 : 20; }
        for (const e of M) for (const t of [0.15, 0.4, 0.7]) { const [x, y] = at(t), D = Math.hypot(P.x - e.x, P.y - e.y) || 1, k = Math.min(1, ((e.spd || 30) * t) / D), d = Math.hypot(x - (e.x + (P.x - e.x) * k * 0.8), y - (e.y + (P.y - e.y) * k * 0.8)) - e.r - P.r; c += d < 0 ? 26 * (1.2 - t) : d < 10 ? (10 - d) * 0.5 : 0; }
        if (risk) for (const t of [0.1, 0.35, 0.7]) c += risk(...at(t), t);
        if (!best || c < best[0]) best = [c, q ? Math.cos(a) : 0, q ? Math.sin(a) : 0];
      }
    spV = [best[1], best[2]];
  }
  joy = spV[0] || spV[1] ? {active: true, ox: 0, oy: 0, x: spV[0] * 30, y: spV[1] * 30} : null;
}
/* 이발소: 이발사가 지날 문의 건너편에 선다. 열리는 문이 없으면 이발사와 문 하나를 사이에 두고 돈다 */
function spBarber(h, react, every) {
  const P = G.P, e = h.boss, risk = (x, y, t) => { let c = 0; for (const q of h.T) if (q.s && bbOn(q, x, y, 1.15) && (q.s === 2 || q.t < t + 0.35)) c += 45; return c; };
  const o = h.T.filter(q => q.s).sort((a, c) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(c.x - e.x, c.y - e.y))[0];
  let g;
  if (o && !e.hidden) { const a = Math.atan2(o.y - e.y, o.x - e.x); g = {x: clamp(o.x + Math.cos(a) * 46, -110, 110), y: clamp(o.y + Math.sin(a) * 42, -166, 166)}; }
  else { const a = h.t * 0.6; g = {x: Math.cos(a) * 26, y: Math.sin(a) * 120}; }
  spWalk(g, react, every, risk);
}
/* 장치를 모르고 도는 사람(경고는 피한다) */
function spRound(h, react, every) { const a = h.t * 0.6; spWalk({x: Math.cos(a) * 30, y: Math.sin(a) * HID[h.k].hh * 0.78}, react, every); }
/* 잠든 마을: 쌍둥이보다 먼저 닿을 수 있는 나비로 간다. 없으면 가장 가까운 나비 */
function spVillage(h, react, every) {
  const P = G.P, T = G.enemies.filter(e => e.side && !e.dead), d = (a, b2) => Math.hypot(a.x - b2.x, a.y - b2.y);
  let g = null, best = 1e9;
  for (const f of h.F) { const me = d(f, P), her = Math.min(...T.map(e => d(f, e)), 999), c = me + (me > her * 1.4 ? 80 : 0) - Math.min(her, 80) * 0.2; if (c < best) { best = c; g = f; } }
  spWalk(g || {x: 0, y: 30}, react, every, null, 7);
}
/* 유령 열차: 뚫린 굴로 간다. 신호수가 있으면 막힌 굴 앞에서 기다렸다가 마지막에 뚫린 굴로 비켜 벽에 부딪히게 한다(lure) */
function spTrain(h, react, every, lure = true) {
  const P = G.P, w = h.bridges.find(q => !q.past), sg = h.sg && G.time - h.sg.t0 > react + 0.25 ? h.sg : null, two = sg || (w && w.two ? w : null), left = w ? (P.y + 6 - w.y) / w.v : 9;
  let x = Math.cos(h.t * 0.6) * 30;
  if (two) x = lure && h.boss && !(h.boss.stun > 0) && left > 1.35 ? -two.open * 34 : two.open * HB2.x;
  else if (w) x = w.gap;
  spWalk({x, y: two || w ? P.y : 40}, react, every, null, two || w ? 9 : 4);
}
/* 뒤집힌 저택: 눈에 보이는(130칸 안) 열쇠나 화살표가 일러 주는 열쇠로 간다. 없으면 방을 돌며 찾는다.
   lure = 요령을 아는 사람: 오를라가 오면 먼저 가까운 거울 둘레를 돌며 드러내 몰아낸다(코앞의 열쇠는 줍는다). 그 뒤로는 화살표를 따라간다 */
function spHouse(h, react, every, lure = true) {
  const P = G.P, d = o => Math.hypot(o.x - P.x, o.y - P.y), K = h.K.filter(k => !k.got).sort((a, c) => d(a) - d(c)), e = h.boss;
  let g = null;
  if (h.found === 3) g = h.door;
  else if (K[0] && (d(K[0]) < 130 || h.lost > 10 || h.gone)) g = K[0];
  if (lure && e && !e.dead && !h.gone && h.found < 3 && !(g && d(g) < 60)) { const m = [...h.M].sort((a, c) => d(a) - d(c))[0], a = h.t * 1.3; g = {x: m.x + Math.cos(a) * 34, y: m.y + 14 + Math.sin(a) * 26}; }
  if (!g) { const L = [[0, -170], [180, -170], [180, 0], [180, 190], [0, 190], [-180, 190], [-180, 0], [-180, -170]]; h._w = h._w || 0; const [x, y] = L[h._w % 8]; if (Math.hypot(x - P.x, y - P.y) < 40) h._w++; g = {x, y}; }
  spWalk(g, react, every, null, 6);
}
/* 가면무도회: 음악이 흐르면 가짜 손님에게 가 잠시 서 있고(단서를 읽는 데 1.2초), 멎으면 무희 곁으로 가 때린다. seek가 거짓이면 가짜를 찾지 않고 10초마다 멎기만 기다린다 */
function spBall(h, react, every, seek = true) {
  const P = G.P, e = h.boss, f = h.C.find(c => c.fake), known = f && (h._c === h.found ? G.time - h._ct > 1.2 + react : ((h._c = h.found), (h._ct = G.time), false));
  if (!h.mus && h.mt > 0.9) return spWalk({x: e.x + (P.x < e.x ? -24 : 24), y: e.y + 6}, react, every, null, 6);
  if (h.mus && seek && known && !h.again) return spWalk({x: f.x, y: f.y + 6}, react, every, null, 7);
  const a = Math.atan2(P.y - e.y, P.x - e.x) + 0.35 * (h.gs || 1); spWalk({x: Math.cos(a) * 92, y: Math.sin(a) * 100}, react, every, null, 4);
}
/* 분필 동그라미: 새로 그려지면 그리로 가서 싸우고, 들어 올리면 안에 선다. 뜬 동안은 안에서만 비켜선다 */
function spChalk(h, react, every) {
  const P = G.P, c = h.C, z = h.gz, a = h.t * 0.9, risk = z.s ? (x, y, t) => (viyFar(c, {x, y}) > VY.r - 3 && (z.s === 2 || t > z.t - 0.2) ? 70 : 0) : null;
  spWalk(z.s ? {x: c.x, y: c.y} : {x: c.x + Math.cos(a) * 16, y: c.y + Math.sin(a) * 14}, react, every, risk, z.s ? 9 : 5);
}
/* 방황하는 배: 통이 있는 쪽의 반대편(낮은 쪽)에서 통의 줄에 서서, 선장이 통과 나 사이에 들게 한다. 통이 지나면 줄에서 비킨다.
   lure가 거짓이면 통의 줄과 틈을 피해 거슬러 걷기만 한다 */
function spShip(h, react, every, lure = true) {
  const P = G.P, e = h.boss, z = h.tl, d = z.s ? z.d : -z.d, live = h.B.filter(q => Math.abs(q.v) < 40 || q.v * d > 0), near = o => Math.abs(o.y - P.y), rolling = q => z.s && (d > 0 ? q.x < P.x + 10 : q.x > P.x - 10);
  // 통이 다가오는 줄과 낮은 쪽의 틈
  const risk = (x, y, t) => { let c = 0; if (z.s) { for (const q of h.B) if (rolling(q) && Math.abs(q.y - y) < SH.h + 6 && !(e && !e.dead && Math.abs(e.y - q.y) < 12 && (e.x - q.x) * d > 0 && (P.x - e.x) * d > 6)) c += 34; if (x * d > HID.ship.hw - 26 && shipGap(d, y)) c += 60; } if (Math.abs(x) > HID.ship.hw - 14) c += 6; return c; };
  let g;
  if (lure && e && !(e.stun > 0) && live.length) { const q = live.sort((a, c) => Math.abs(a.y - e.y) + near(a) * 0.5 - Math.abs(c.y - e.y) - near(c) * 0.5)[0]; g = {x: clamp(e.x + d * 34, -88, 88), y: q.y}; if (Math.abs(e.x + d * 34) > 88) g.x = d * 60; }
  else { const R2 = [-86, -2, 82].sort((a, c) => Math.abs(a - P.y) - Math.abs(c - P.y))[0]; g = {x: -d * 30 + Math.cos(h.t) * 20, y: R2}; }
  spWalk(g, react, every, risk, 6);
}
/* 빙하의 틈: 얼음 처녀와 나 사이에 고드름 기둥을 두고 그 뒤에서 서성인다(멈추면 서리가 낀다). 기둥이 없으면 맴돌며 기다린다.
   lure가 거짓이면 기둥을 보지 않고 맴돌기만 한다 */
function spRift(h, react, every, lure = true) {
  const P = G.P, e = h.boss, d = (a, c) => Math.hypot(a.x - c.x, a.y - c.y), L = h.S.filter(q => q.t > 1.4), w = Math.sin(h.t * 4.5) * 10, still = (x, y) => (h.fr > 0.35 && Math.hypot(x - P.x, y - P.y) < 2 ? 45 : 0) + (h.S.some(q => Math.hypot(q.x - x, q.y - y) < IM.body + 3) ? 14 : 0); // 기둥은 뚫고 갈 수 없다
  let g;
  if (lure && e && !e.dead && !(e.stun > 0) && L.length) {
    const q = L.sort((a, c) => d(a, P) + d(a, e) * 0.3 - d(c, P) - d(c, e) * 0.3)[0], a = Math.atan2(q.y - e.y, q.x - e.x);
    g = {x: clamp(q.x + Math.cos(a) * 27 - Math.sin(a) * w, -110, 110), y: clamp(q.y + Math.sin(a) * 27 + Math.cos(a) * w, -166, 168)};
  } else if (e && e.stun > 0) g = {x: e.x + Math.cos(h.t * 2) * 34, y: e.y + Math.sin(h.t * 2) * 30};
  else g = {x: Math.cos(h.t * 0.7) * 34, y: Math.sin(h.t * 0.7) * 90};
  spWalk(g, react, every, still, 6);
}
/* 종 없는 암초: 종 둘레를 돌며 뱃사람을 막다가, 울릴 수 있고 해적이 곁에 왔거나 여럿이 매달리면 종에 부딪힌다.
   ring이 거짓이면 종을 울리지 않고(닿지도 않게) 둘레만 돈다 */
function spReef(h, react, every, ring = true) {
  const P = G.P, e = h.boss, B = h.B, d = Math.hypot, close = e && !e.dead && d(e.x, e.y) < BT.blast - 6, go = ring && !B.cd && !(e && e.stun > 0) && ((close && (e.at > 0 || h.t < 20 || B.rope < 60)) || close || B.n > 2);
  const away = (x, y) => (go ? 0 : d(x, y) < BT.near + 3 ? 30 : 0);
  let g;
  if (go) g = {x: 0, y: 2};
  else if (e && e.stun > 0) g = {x: e.x + Math.cos(h.t * 2) * 34, y: e.y + 12 + Math.sin(h.t * 2) * 22};
  else { const a = h.t * 0.9; g = {x: Math.cos(a) * 44, y: 10 + Math.sin(a) * 38}; }
  spWalk(g, react, every, away, go ? 9 : 5);
}
/* 무너지는 성: 앞줄의 뚫린 곳으로 비스듬히 달린다. 금 간 바닥은 밟지 않고, 등 뒤의 꺼지는 자리에서 떨어진다 */
function spCastle(h, react, every) {
  const P = G.P, {hw} = HID.castle, o = h.O.find(q => P.y > q.y0 - 5), shut = (x, y, m) => { for (const q of h.O) if (y > q.y0 - m && y < q.y1 + m && q.L.some(([a, c]) => x > a - m && x < c + m)) return q.k === 'col' || q.k === 'wall' || q.k === 'gate' ? 30 : 70; for (const q of h.H) if (Math.hypot(x - q.x, (y - q.y) * 1.3) < q.r + m) return 30; return 0; };
  let g = {x: 0, y: h.gy - 40};
  if (o) {
    const F = [];
    let x = -hw;
    for (const [a, c] of [...o.L].sort((p, q) => p[0] - q[0])) { if (a - x > 24) F.push([x, a]); x = Math.max(x, c); }
    if (hw - x > 24) F.push([x, hw]);
    const T = F.map(([a, c]) => clamp(P.x, a + 13, c - 13)).sort((a, c) => Math.abs(a - P.x) - Math.abs(c - P.x))[0], in1 = Math.abs(T - P.x) < 4;
    g = {x: T, y: in1 ? o.y0 - 30 : Math.min(P.y - 12, o.y1 + 14)};
  }
  spWalk(g, react, every, (x, y, t) => shut(x, y, 6) + (y > h.fy - h.v * t - 16 ? 70 : 0), 9);
}
