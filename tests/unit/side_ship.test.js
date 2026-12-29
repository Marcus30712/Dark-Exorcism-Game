// v0.79 방황하는 배: 7초마다 번갈아 기우는 갑판, 난간이 부서진 틈, 가로질러 구르는 통(선장을 치면 10%), 공격 셋, 꾀면 빨리 이기고 가만히 서면 짐
// @include tests/lib/dodge_bot.js
// @include tests/lib/side_player.js
{
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  meta.set.story = false; meta.set.shake = false;
  if (typeof HID.ship === 'undefined' || !EN.captain || typeof SH === 'undefined') ok(false, '방 HID.ship과 보스 EN.captain');
  else {
    const {hw, hh} = HID.ship;
    const set = (seed = 7, hero = 'professor', keep, diff = 'normal') => { newGame(hero, null, 0, diff, 'normal', seed); show(null); G.queue.length = 0; if (!keep) G.weapons.length = 0; G.stage = 3; G.bossDone = true; G.st = 120; G.P.regen = 0; G.P.shieldCd = 0; };
    const enter = (seed, hero, keep, dps, diff) => { set(seed, hero, keep, diff); G.bossDps = dps || 60; hidStart('ship', () => { G._next = 1; }); G.P.iframe = 0; return G.hid; };
    const step = (n = 1, f) => { for (let i = 0; i < n && G.hid; i++) { if (f) f(i); G.queue.length = 0; if (modal) show(null); update(1 / 60); } };
    const calm = h => { h.sp = 1e9; G.enemies = G.enemies.filter(e => e.boss); h.boss.cd = 1e9; };
    const at = (x, y) => { G.P.x = x; G.P.y = y; };
    const rows = h => h.B.map(q => q.y);
    // 갑판이 s가 될 때까지(d를 주면 그쪽으로 기울 때까지) 돌린다
    const until = (h, s, d, where = () => at(0, 0)) => { for (let i = 0; i < 1500 && G.hid && !(h.tl.s === s && (!d || h.tl.d === d)); i++) step(1, () => { calm(h); G.P.iframe = 9; h.boss.x = 0; h.boss.y = -hh + 20; where(h); }); };
    const free = side => { for (let y = -hh + 10; y < hh; y += 2) if (!shipGap(side, y) && SH.rows.every(r => Math.abs(r - y) > 30)) return y; }; // 통도 틈도 없는 줄

    { set(); ok(hidAt(3) === 'ship' && hidReward(HID.ship.at).coins === 10 && !HID.ship.trial, '제4막 뒤, 실링 10, 완전판에서만'); }
    // 1. 기우는 때: 3.4초에 예고, 0.9초 뒤부터 3초, 그 뒤 7초마다, 왼쪽과 오른쪽 번갈아
    { const h = enter(), L = []; let was = 0; step(60 * 32, () => { calm(h); G.P.iframe = 9; at(0, free(1)); if (h.tl.s !== was) { L.push([h.tl.s, h.t, h.tl.d]); was = h.tl.s; } });
      const T = s => L.filter(q => q[0] === s), near = (a, c) => a.length >= c.length && c.every((v, i) => Math.abs(a[i][1] - v) < 0.06);
      ok(near(T(1), [3.4, 10.4, 17.4, 24.4]), '예고 ' + T(1).map(q => q[1].toFixed(2))); ok(near(T(2), [4.3, 11.3, 18.3]), '기울기 시작 ' + T(2).map(q => q[1].toFixed(2))); ok(near(T(0), [7.3, 14.3, 21.3]), '바로 섬 ' + T(0).map(q => q[1].toFixed(2))); ok(T(2).every((q, i, a) => !i || q[2] === -a[i - 1][2]), '번갈아 ' + T(2).map(q => q[2])); }
    // 2. 틈은 넷(쪽마다 둘), 통이 구르는 줄과 겹치지 않는다. 통 넷의 줄은 어디에 서도 45칸 안에 하나
    { ok(SH.gap.length === 4 && SH.gap.filter(g => g[0] < 0).length === 2, '틈 넷'); for (const [, a, c] of SH.gap) { ok(c - a >= 34 && c - a <= 60 && a > -hh && c < hh, '틈의 넓이 ' + [a, c]); for (const r of SH.rows) ok(r < a - 8 || r > c + 8, `통의 줄 ${r}이 틈 ${[a, c]}과 겹침`); } const h = enter(); ok(h.B.length === 4, '통 넷'); for (let y = -hh; y <= hh; y += 4) ok(Math.min(...rows(h).map(r => Math.abs(r - y))) <= 58, '가까운 통의 줄 ' + y); }
    // 3. 가만히 서 있으면 난간까지 미끄러지고, 거슬러 걸으면 누구든(느려진 묘지기도) 버틴다
    for (const [hero, slow] of [['professor', 0], ['gravedigger', 0], ['gravedigger', 1], ['acrobat', 0]]) for (const walk of [0, 1]) {
      const h = enter(3, hero), P = G.P; until(h, 2); const d = h.tl.d; at(0, free(d)); let x0 = P.x; for (let i = 0; i < 178; i++) step(1, () => { calm(h); h.boss.x = 0; h.boss.y = -hh + 20; P.iframe = 9; P.slowT = slow ? 1 : 0; joy = walk ? {active: true, ox: 0, oy: 0, x: -d * 30, y: 0} : null; }); joy = null;
      const go = (P.x - x0) * d; ok(walk ? go < -14 : go > 45, `${hero}${slow ? ' 느려짐' : ''} ${walk ? '거슬러 걸음' : '가만히'} ${go.toFixed(0)}칸`); }
    // 4. 틈에서만 떨어진다: 20%를 잃고 갑판 가운데로. 성한 난간에서는 멈춘다. 평평할 때는 틈 앞에 서도 괜찮다
    { for (const d of [1, -1]) { const g = SH.gap.find(q => q[0] === d), y = (g[1] + g[2]) / 2, h = enter(4), P = G.P; until(h, 2, d); at(d * (hw - 6), y); P.hp = P.maxHp; P.iframe = 0; let fell = 0; step(60, () => { calm(h); h.boss.x = 0; h.boss.y = -hh + 20; if (P.hp < P.maxHp && !fell) { fell = 1; ok(Math.abs(P.maxHp - P.hp - P.maxHp * 0.2) < 1, '떨어지면 20% ' + ((P.maxHp - P.hp) / P.maxHp).toFixed(3)); ok(Math.abs(P.x) < 30 && P.iframe > 0.8, '가운데로 건져짐 ' + [P.x.toFixed(0), P.iframe.toFixed(1)]); } }); ok(fell, '틈에서 떨어짐 ' + d);
      const h2 = enter(4, 'professor', false, 60, 'easy'), P2 = G.P; until(h2, 2, d); at(d * (hw - 6), free(d)); P2.hp = P2.maxHp; P2.iframe = 0; step(150, () => { calm(h2); h2.boss.x = 0; h2.boss.y = -hh + 20; }); ok(P2.hp === P2.maxHp && Math.abs(P2.x) <= hw, '성한 난간에서는 멈춤');
      const h3 = enter(4), P3 = G.P; until(h3, 0); at(d * hw, y); P3.hp = P3.maxHp; step(60, () => { calm(h3); P3.iframe = 0; at(d * hw, y); h3.boss.x = 0; h3.boss.y = -hh + 20; }); ok(P3.hp === P3.maxHp, '평평할 때는 틈 앞에 서도 괜찮음'); } }
    // 5. 졸개도 미끄러지고 틈으로 빠진다. 보석은 난간에 걸린다
    { const h = enter(4), g = SH.gap.find(q => q[0] === 1); until(h, 2, 1); const mk = y => { const m = spawnEnemy(STAGES[3].early[0], hw - 30, y, {novr: 1}); m.spd = 0; m.hp = m.maxHp = 1e6; return m; }; G.enemies = [h.boss]; const a = mk((g[1] + g[2]) / 2), c = mk(free(1)); const gem = {x: hw - 20, y: (g[1] + g[2]) / 2, v: 1, mag: false}; G.gems = [gem]; const y0 = free(1); step(120, () => { h.sp = 1e9; h.boss.cd = 1e9; h.boss.x = 0; h.boss.y = -hh + 20; G.P.iframe = 9; at(-60, y0); }); ok(a.dead && !c.dead && Math.abs(c.x) <= hw + 8, `졸개: 틈으로 빠짐 ${a.dead} · 난간에 걸림 ${!c.dead} ${c.x.toFixed(0)}`); ok(G.gems.includes(gem) && gem.x > hw - 20 && gem.x <= hw, '보석은 난간에 걸려 남음 ' + gem.x); }
    // 6. 통: 기운 쪽으로 갑판을 끝까지 가로지른다. 나를 치면 10%(한 번 기울 때 한 번만), 졸개는 깔린다, 구르지 않을 때는 멀쩡
    { const h = enter(5), P = G.P; until(h, 1, 1); const x0 = h.B.map(q => q.x); ok(x0.every(x => x < -hw + 30), '기울기 전에는 위쪽 난간에 모여 있음 ' + x0.map(x => x.toFixed(0))); until(h, 0); const x1 = h.B.map(q => q.x); ok(x1.every(x => x > hw - 30), '반대쪽까지 구름 ' + x1.map(x => x.toFixed(0))); }
    { const h = enter(5), P = G.P; until(h, 2, 1); const y = h.B[1].y; P.hp = P.maxHp; let n = 0, w = P.hp; step(60 * 3, () => { calm(h); h.boss.x = 0; h.boss.y = -hh + 20; P.iframe = 0; at(0, y); if (P.hp < w - 0.5) { n++; ok(Math.abs(w - P.hp - P.maxHp * 0.1) < 1, '통에 치이면 10% ' + ((w - P.hp) / P.maxHp).toFixed(3)); } w = P.hp; }); ok(n === 1, '한 번 기울 때 한 번만 ' + n); }
    { const h = enter(5), P = G.P; until(h, 0); step(30, () => { calm(h); P.iframe = 9; }); P.hp = P.maxHp; step(60, () => { calm(h); h.boss.x = 0; h.boss.y = -hh + 20; P.iframe = 0; at(h.B[1].x, h.B[1].y); if (h.tl.s) P.iframe = 9; }); ok(P.hp === P.maxHp, '서 있는 통에는 안 다침'); }
    // 7. 통이 선장을 치면 10%와 비틀거림, 통은 부서지고, 바로 선 뒤에 새 통이 그 줄에 온다. 선장은 미끄러지지 않는다
    { const h = enter(5), e = h.boss; until(h, 2, 1); const y = h.B[2].y; e.x = 10; e.y = y; const w = e.hp; let hit = null; step(60 * 3, () => { h.sp = 1e9; G.enemies = [e]; e.cd = 1e9; G.P.iframe = 9; at(80, y); if (!hit) { e.x = 10; e.y = y; } if (e.hp < w && !hit) hit = {lost: (w - e.hp) / e.maxHp, stun: e.stun, n: h.B.length}; }); ok(hit && Math.abs(hit.lost - 0.1) < 0.005 && hit.stun > 0.6 && hit.n === 3, '통이 선장을 침 ' + JSON.stringify(hit)); until(h, 0); step(60 * 2.5, () => { calm(h); G.P.iframe = 9; }); ok(h.B.length === 4 && Math.min(...rows(h).map(r => Math.abs(r - y))) < 14, '새 통 ' + h.B.length); }
    { const h = enter(5), e = h.boss, y = free(1); until(h, 2, 1); e.x = 0; e.y = y; step(120, () => { h.sp = 1e9; G.enemies = [e]; e.cd = 1e9; G.P.iframe = 9; at(0, y); }); ok(Math.abs(e.x) < 30, '선장은 미끄러지지 않음 ' + e.x.toFixed(0)); }
    // 8. 공격 셋: 예고 0.7초 넘게, 난이도마다 1 · 2 · 3번. 갑판이 기울려 하거나 기운 동안에는 갈고리와 푸른 불이 없다(편지만)
    for (const [diff, n] of [['easy', 1], ['normal', 2], ['hard', 3]]) { const h = enter(5, 'professor', false, 60, diff), e = h.boss, w0 = warn, b0 = ebul, A = [], P = G.P, S = {}; let left = 0, cross = 0, shots = 0, tilt = 0; warn = o => { A.push({k: e.turn, s: h.tl.s, t: h.t, o}); w0(o); }; ebul = (...q) => { shots++; b0(...q); };
      step(60 * 58, () => { h.sp = 1e9; e.hp = e.maxHp; e.stun = 0; G.enemies = [e]; P.iframe = 9; P.hp = P.maxHp; at(Math.cos(h.t) * 50, 60 + Math.sin(h.t) * 50); if (h.tl.s) left += G.warns.filter(w => w.dmg).length; if (shots) { S[shots] = (S[shots] || 0) + 1; if (h.tl.s) tilt++; } shots = 0; const l = G.warns.filter(w => w.kind === 'line'); for (const a of l) for (const c of l) if (a !== c && Math.hypot(a.x - c.x, a.y - c.y) > 6 && Math.abs(Math.cos(a.a - c.a)) < 0.5) cross++; }); warn = w0; ebul = b0;
      const turns = k => { let c = 0, last = -9; for (const q of A) if (q.k === k) { if (q.t - last > 1.7) c++; last = q.t; } return c; };
      ok(A.length && Math.min(...A.map(q => q.o.t)) >= 0.7, `${diff}: 예고 ${Math.min(...A.map(q => q.o.t))}`); ok(!left, `${diff}: 기운 동안의 예고 ${left}`); ok(!cross, `${diff}: 줄이 직각으로 만남`);
      const hook = A.filter(q => q.k === 0 && q.o.dmg).length / Math.max(1, turns(0)); ok(turns(0) >= 2 && Math.abs(hook - n) < 0.35, `${diff}: 갈고리 ${hook.toFixed(2)} (${turns(0)}번)`); const fire = A.filter(q => q.k === 2 && q.o.dmg).length / Math.max(1, turns(2)); ok(turns(2) >= 2 && Math.abs(fire - (n + 1)) < 0.35, `${diff}: 푸른 불 ${fire.toFixed(2)} (${turns(2)}번)`);
      ok(Object.keys(S).map(Number).some(q => q === [8, 10, 12][n - 1]), `${diff}: 편지 ${JSON.stringify(S)}`); ok(n === 1 ? !tilt : tilt >= 4, `${diff}: 기운 동안의 편지 ${tilt}`); }
    // 8-2. 화면도 함께 기운다: 기우는 쪽이 낮게, 평평할 때와 「화면 흔들림」을 끈 때는 그대로
    { const h = enter(5), R2 = () => HID.ship.roll(h); meta.set.shake = true; ok(R2() === 0, '평평할 때'); for (const d of [1, -1]) { until(h, 2, d); step(50, () => { calm(h); G.P.iframe = 9; at(0, 0); }); ok(R2() * d > 0.015 && R2() * d < 0.05, `기우는 쪽으로 ${d} ${R2().toFixed(3)}`); meta.set.shake = false; ok(R2() === 0, '화면 흔들림을 끔'); meta.set.shake = true; } meta.set.shake = false; }
    // 9. 쓰러지면 배가 항구에 닿고, 나오면 남는 것이 없다
    { const h = enter(), c = G.coins, e = h.boss; until(h, 2); sideLose(e, 2); ok(h.done === 'win' && h.D && h.D.length === 1, '쓰러지면 바로 이김'); step(200); ok(!G.hid && G._next === 1 && Math.round(G.coins - c) === 10 && !G.warns.length && !G.ezones.length && !G.ebul.length, '실링 10, 남은 것 없음'); }
    // 10. 꾀는 사람이 가장 빨리 이기고, 모르고 도는 사람은 더 걸리고, 가만히 선 사람은 진다
    if (typeof spShip === 'function') { const play = (f, seed) => { const h = enter(seed, 'professor', true, 15); spReset(); G.P.hp = G.P.maxHp; let t = 0, low = 1; step(60 * 61, () => { if (!h.done) { h.sp = 1e9; t = h.t; low = Math.min(low, G.P.hp / G.P.maxHp); f(h); } }); return [h.done, +t.toFixed(1), +low.toFixed(2)]; }, L = [1, 2, 3, 4, 5, 6], A = L.map(s => play(h => spShip(h, 0.35, 6), s)), B = L.map(s => play(h => spShip(h, 0.35, 6, false), s)), C = L.map(s => play(() => { joy = null; }, s)); if (process.env.SHOW) console.log(JSON.stringify({꾐: A, 모름: B, 섬: C})); const tm = R => R.reduce((a, r) => a + (r[0] === 'win' ? r[1] : 60), 0) / 6; ok(A.filter(r => r[0] === 'win').length >= 5, '꾀는 사람 ' + JSON.stringify(A)); ok(!C.some(r => r[0] === 'win'), '가만히 선 사람 ' + JSON.stringify(C)); ok(tm(A) < tm(B) - 5, `꾀면 더 빠르다 ${tm(A).toFixed(1)} < ${tm(B).toFixed(1)}`); }
    else ok(false, '꾀는 로봇 spShip');
  }
  if (fails.length) { console.log('FAIL side_ship (' + fails.length + ')\n  ' + [...new Set(fails)].slice(0, 30).join('\n  ')); process.exitCode = 1; } else console.log('PASS side_ship');
}
