// v0.79 분필 동그라미의 밤: 9초마다 눈꺼풀이 들리고 2.4초 뜬다. 밖이면 들켜 20%, 안이면 두 배로 때릴 때. 공격 셋, 숨으면 이기고 한 번도 안 숨으면 짐
// @include tests/lib/dodge_bot.js
// @include tests/lib/side_player.js
{
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  meta.set.story = false; meta.set.shake = false;
  if (typeof HID.chalk === 'undefined' || !EN.viy || typeof VY === 'undefined') ok(false, '방 HID.chalk와 보스 EN.viy');
  else {
    const set = (seed = 7, hero = 'professor', keep, diff = 'normal') => { newGame(hero, null, 0, diff, 'normal', seed); show(null); G.queue.length = 0; if (!keep) G.weapons.length = 0; G.stage = 1; G.bossDone = true; G.st = 120; G.P.regen = 0; G.P.shieldCd = 0; };
    const enter = (seed, hero, keep, dps, diff) => { set(seed, hero, keep, diff); G.bossDps = dps || 50; hidStart('chalk', () => { G._next = 1; }); G.P.iframe = 0; return G.hid; };
    const step = (n = 1, f) => { for (let i = 0; i < n && G.hid; i++) { if (f) f(i); G.queue.length = 0; if (modal) show(null); update(1 / 60); } };
    const calm = h => { h.sp = 1e9; G.enemies = G.enemies.filter(e => e.boss); h.boss.cd = 1e9; };
    const at = (x, y) => { G.P.x = x; G.P.y = y; };
    const inRing = h => at(h.C.x, h.C.y), out = h => at(h.C.x > 0 ? -100 : 100, h.C.y);
    // 눈이 s가 될 때까지 돌린다. where는 그동안 서 있을 곳
    const until = (h, s, where = inRing, max = 700) => { for (let i = 0; i < max && G.hid && h.gz.s !== s; i++) step(1, () => { calm(h); G.P.iframe = 9; where(h); }); };

    // 1. 제2막 뒤에 열리고, 이기면 실링 10
    { set(); ok(hidAt(1) === 'chalk' && hidReward(HID.chalk.at).coins === 10 && !HID.chalk.trial, '제2막 뒤, 실링 10, 완전판에서만'); }
    // 2. 눈의 때: 5초에 처음, 그 뒤 9초마다. 1.6초 들어 올리고 2.4초 뜬다
    { const h = enter(), L = []; let was = 0; step(60 * 34, () => { calm(h); G.P.iframe = 9; G.P.hp = G.P.maxHp; inRing(h); h.boss.hp = h.boss.maxHp; if (h.gz.s !== was) { L.push([h.gz.s, h.t]); was = h.gz.s; } });
      const T = s => L.filter(q => q[0] === s).map(q => q[1]), near = (a, c) => a.length >= c.length && c.every((v, i) => Math.abs(a[i] - v) < 0.06);
      ok(near(T(1), [5, 14, 23, 32]), '들어 올리는 때 ' + T(1).map(t => t.toFixed(2))); ok(near(T(2), [6.6, 15.6, 24.6]), '뜨는 때 ' + T(2).map(t => t.toFixed(2))); ok(near(T(0), [9, 18, 27]), '감는 때 ' + T(0).map(t => t.toFixed(2))); }
    // 3. 밖에 있으면 들킨다: 20%를 잃고, 눈은 바로 감기고, 졸개가 몰려나온다. 한 번 뜰 때 한 번만
    { const h = enter(), P = G.P; until(h, 1, out); step(60 * 1.5, () => { calm(h); P.iframe = 0; P.hp = P.maxHp; out(h); }); ok(P.hp === P.maxHp && h.gz.s === 1, '들어 올리는 동안은 안 다침'); G.enemies = G.enemies.filter(e => e.boss); const c0 = h.C; let n = 0, w = P.hp; step(60 * 3, () => { h.boss.cd = 1e9; h.sp = 1e9; at(c0.x > 0 ? -100 : 100, c0.y); if (P.hp < w - 1) { n++; ok(Math.abs(w - P.hp - P.maxHp * 0.2) < 1, '들키면 20% ' + ((w - P.hp) / P.maxHp).toFixed(3)); ok(h.gz.s === 0, '들키면 바로 감김'); ok(G.enemies.filter(e => !e.boss).length >= 4, '졸개가 몰려나옴 ' + G.enemies.filter(e => !e.boss).length); } P.hp = w; P.iframe = Math.min(P.iframe, 0.05); G.enemies.forEach(e => { if (!e.boss) e.spd = 0; }); }); ok(n === 1, '한 번 뜰 때 한 번만 들킴 ' + n); }
    // 3-2. 맞은 직후의 무적으로 넘어가지 못한다: 무적이 풀릴 때 아직 밖이면 들킨다. 게의 철갑이면 다치지 않고 눈만 감긴다
    { const h = enter(), P = G.P; until(h, 2, out); P.iframe = 0.5; P.hp = P.maxHp; step(60, () => { calm(h); out(h); }); ok(P.hp < P.maxHp * 0.85, '무적이 풀리면 들킴 ' + (P.hp / P.maxHp).toFixed(2)); }
    { const h = enter(), P = G.P; until(h, 2, out); P.iframe = 0; P.hp = P.maxHp; G.guardT = 5; step(2, () => { calm(h); out(h); }); ok(P.hp === P.maxHp && h.gz.s === 0, '게의 철갑: 안 다치고 눈만 감김'); G.guardT = 0; }
    // 4. 안에 있으면 끝까지 뜨고 있고, 그동안 피해가 두 배에 1초의 한도도 크다. 감으면 돌아온다
    { const h = enter(), e = h.boss; ok(e.cap === VY.shut && !e.weak, '감은 동안의 한도'); until(h, 2); ok(e.cap === VY.wide && e.weak === 2, '뜬 동안 ' + [e.cap, e.weak]); const one = () => { const m = e.maxHp, w = e.hp; let s = 0; for (let i = 0; i < 400; i++) { e.maxHp = e.hp = 1e7; e.tub = 1e9; e.tubT = G.time; hurt(e, 60000, 0, 0, 0, true); s += 1e7 - e.hp; } e.maxHp = m; e.hp = w; e.tub = 0; return s / 400; }; const a = one(); let n = 0; step(60 * 3, () => { calm(h); G.P.iframe = 0; if (h.gz.s === 2) { n++; at(h.C.x + 20, h.C.y); } }); ok(Math.abs(n / 60 - 2.4) < 0.08, '끝까지 뜸 ' + (n / 60).toFixed(2)); const c = one(); ok(Math.abs(a / c - 2) < 0.02, `뜬 눈은 두 배 ${a.toFixed(0)} : ${c.toFixed(0)}`); ok(e.cap === VY.shut && !e.weak, '감으면 돌아옴'); }
    // 5. 불 켜진 동그라미(들어 올릴 때부터 감을 때까지) 안에는 졸개도 비이도 들어오지 못한다
    { const h = enter(), P = G.P, e = h.boss; until(h, 1); G.enemies = [e]; for (let i = 0; i < 8; i++) { const m = spawnEnemy('jwi' in EN ? 'jwi' : Object.keys(EN).find(k => EN[k].t === 'n') || STAGES[1].early[0], h.C.x + Math.cos(i) * 60, h.C.y + Math.sin(i) * 60, {novr: 1}); m.hp = m.maxHp = 1e9; } let least = 99, hit = 0; const d = o => Math.hypot(o.x - h.C.x, (o.y - h.C.y) / 0.86); step(60 * 3.6, i => { if (!h.gz.s) return; h.sp = 1e9; e.cd = 1e9; P.iframe = 0; P.hp = P.maxHp; inRing(h); if (i > 30) for (const o of G.enemies) least = Math.min(least, d(o)); }); ok(least > VY.r, '졸개가 불 켜진 동그라미 안에 ' + least.toFixed(1)); }
    { const h = enter(), e = h.boss; let least = 99; step(60 * 4.8, () => { h.sp = 1e9; e.cd = 1e9; G.P.iframe = 9; inRing(h); G.enemies = [e]; least = Math.min(least, Math.hypot(e.x - h.C.x, (e.y - h.C.y) / 0.86)); }); ok(least > VY.r + 14, '비이도 동그라미 밖에 멈춤 ' + least.toFixed(1)); }
    // 5-2. 들어 올리는 동안 졸개들이 비이를 동그라미 앞(위쪽)으로 끌고 온다: 어디에 있었든 뜰 때는 코앞이고, 동그라미를 가로지르지 않고, 끌려오는 동안은 부딪혀도 안 다친다
    for (const [x, y] of [[0, 170], [-110, -170], [110, 60], [0, 0], [-60, 150], [100, -100]]) {
      const h = enter(3), e = h.boss, P = G.P, c = h.C;
      until(h, 1);
      Object.assign(e, {x, y});
      viyLead(h);
      let least = 99, hurtBy = 0;
      for (let i = 0; i < 110 && h.gz.s === 1; i++) {
        P.hp = P.maxHp;
        P.iframe = h.gz.t > 0.1 ? 0 : 9;
        if (h.gz.t > 0.1) at(e.x, e.y); else at(c.x, c.y);
        step(1, () => { h.sp = 1e9; G.enemies = [e]; });
        hurtBy += P.maxHp - P.hp;
        least = Math.min(least, viyFar(c, e));
      }
      const d = viyFar(c, e);
      ok(h.gz.s === 2 && d > VY.r + 14 && d < 80 && e.y < c.y - 30, `뜰 때 비이의 자리 ${[x, y]} → 가운데에서 ${d.toFixed(0)} · 위로 ${(c.y - e.y).toFixed(0)}`);
      ok(least > Math.min(viyFar(c, {x, y}), VY.r + 12) - 1, `동그라미를 가로지름 ${[x, y]} ${least.toFixed(0)}`);
      ok(!hurtBy, '끌려오는 비이에게 다침 ' + [x, y, hurtBy]);
    }
    { const h = enter(3), e = h.boss; ok(!e.soft, '걸어올 때는 부딪히면 다침'); until(h, 1); ok(e.soft, '끌려오는 동안'); until(h, 2); until(h, 0); ok(!e.soft, '감은 뒤에는 다시'); }
    // 6. 동그라미는 한 번 쓰면 지워지고 새로 그려진다: 방 안, 나에게서 60~160칸, 옛 자리에서 70칸, 비이에게서 50칸 넘게
    { let bad = []; for (let s = 1; s <= 40; s++) { const h = enter(s), P = G.P, e = h.boss; for (let k = 0; k < 5; k++) { at(Math.cos(s * 3 + k * 2) * 110, Math.sin(s * 5 + k) * 168); e.x = Math.cos(s + k) * 80; e.y = Math.sin(s * 2 + k) * 120; const o = h.C; viyShut(h); const c = h.C, D = (a, b2) => Math.hypot(a.x - b2.x, a.y - b2.y); if (c === o || Math.abs(c.x) > HID.chalk.hw - VY.r || c.y > HID.chalk.hh - VY.r * 0.86 || c.y < -HID.chalk.hh + 70 || D(c, P) < 60 || D(c, P) > 165 || D(c, o) < 70 || D(c, e) < 50) bad.push([s, k, D(c, P) | 0, D(c, o) | 0, D(c, e) | 0, c.x | 0, c.y | 0]); } } ok(bad.length <= 4, '새 동그라미의 자리 ' + bad.length + ' / 200 ' + JSON.stringify(bad.slice(0, 5))); }
    { const h = enter(), P = G.P; const D = Math.hypot(h.C.x - P.x, h.C.y - P.y); ok(D > 40 && D < 165, '처음 동그라미도 걸어갈 만한 곳 ' + D.toFixed(0)); }
    // 6-2. 가장 느린 묘지기가 발까지 느려져도, 감은 뒤에 바로 걸으면 다음에 뜨기 전에 닿는다
    { for (const s of [1, 2, 3, 4]) { const h = enter(s, 'gravedigger'), P = G.P; until(h, 2); until(h, 0); let t = null; const t0 = h.t; step(60 * 9, () => { calm(h); P.iframe = 9; P.slowT = 1; const c = h.C, a = Math.atan2(c.y - P.y, c.x - P.x); joy = viyIn(h) ? null : {active: true, ox: 0, oy: 0, x: Math.cos(a) * 30, y: Math.sin(a) * 30}; if (t === null && viyIn(h)) t = h.t - t0; }); joy = null; ok(t !== null && t < 6.4, `느려진 묘지기가 새 동그라미까지 ${t && t.toFixed(1)}초`); } }
    // 7. 공격 셋: 예고 0.7초 넘게, 난이도마다 1 · 2 · 3번 잇고, 눈을 들어 올리거나 뜬 동안에는 새로 시작하지도 남아 있지도 않다(동그라미를 가르는 뿌리만 예외)
    for (const [diff, n] of [['easy', 1], ['normal', 2], ['hard', 3]]) { const h = enter(5, 'professor', false, 50, diff), e = h.boss, w0 = warn, A = [], P = G.P; let left = 0, cross = 0; warn = o => { A.push({k: e.turn, z: h.gz.s, t: h.t, o}); w0(o); };
      step(60 * 58, () => { h.sp = 1e9; e.hp = e.maxHp; G.enemies = G.enemies.filter(q => q.boss); P.iframe = 9; P.hp = P.maxHp; if (h.gz.s) inRing(h); else at(Math.cos(h.t) * 60, 60 + Math.sin(h.t) * 60); if (h.gz.s === 1) left += G.warns.filter(w => w.dmg).length; const l = G.warns.filter(w => w.kind === 'line'); for (const a of l) for (const c of l) if (a !== c && Math.hypot(a.x - c.x, a.y - c.y) > 6 && Math.abs(Math.cos(a.a - c.a)) < 0.5) cross++; }); warn = w0;
      const shut = A.filter(q => !q.z), open = A.filter(q => q.z === 2), turns = k => { let c = 0, last = -9; for (const q of shut) if (q.k === k) { if (q.t - last > 1.3) c++; last = q.t; } return c; };
      ok(Math.min(...A.map(q => q.o.t)) >= 0.7, `${diff}: 예고 ${Math.min(...A.map(q => q.o.t))}`); ok(!left && !A.some(q => q.z === 1), `${diff}: 들어 올리는 동안 남은 예고 ${left}`); ok(!cross, `${diff}: 줄이 직각으로 만남 ${cross}`);
      ok(turns(0) >= 2 && turns(1) >= 2 && turns(2) >= 2, `${diff}: 공격 셋을 고루 ${[0, 1, 2].map(turns)}`);
      const fin = shut.filter(q => q.k === 2).length / turns(2); ok(Math.abs(fin - n) < 0.35, `${diff}: 쇠손가락 ${fin.toFixed(2)}`); const clod = shut.filter(q => q.k === 1).length / turns(1); ok(Math.abs(clod - [3, 4, 6][n - 1]) < 0.5, `${diff}: 흙덩이 ${clod.toFixed(2)}`);
      ok(open.length === (n - 1) * 6 && open.every(q => q.o.kind === 'line' && q.o.t >= 0.9), `${diff}: 동그라미를 가르는 뿌리 ${open.length}`);
      // 가르는 뿌리는 동그라미 안에서 비켜설 수 있다
      for (const q of open) { const o = q.o, half = o.w / 2 + P.r + 1; let free = 0; for (let a = 0; a < 24; a++) for (const r of [8, 18, 28]) { const x = q.o.cx + Math.cos(a / 24 * TAU) * r, y = q.o.cy + Math.sin(a / 24 * TAU) * r * 0.86; if (Math.abs((y - o.y) * Math.cos(o.a) - (x - o.x) * Math.sin(o.a)) > half) free++; } ok(free > 14, `${diff}: 비켜설 자리 ${free}`); } }
    // 8. 쓰러지면 닭이 울고(승리), 나오면 남는 것이 없다
    { const h = enter(), c = G.coins, e = h.boss; until(h, 2); sideLose(e, 2); ok(h.done === 'win' && h.D && h.D.length === 1, '쓰러지면 바로 이기고 흙더미가 남음'); step(200); ok(!G.hid && G._next === 1 && Math.round(G.coins - c) === 10 && !G.warns.length && !G.ezones.length, '실링 10, 남은 것 없음'); }
    // 8-2. 졸개들은 벽 틈으로 달아난다(눈꺼풀을 들던 둘도). 그림뿐이고, 가까운 벽 쪽으로 간다
    { const h = enter(), e = h.boss; until(h, 2); for (const x of [-70, 40, 90]) { const m = spawnEnemy(STAGES[1].early[0], x, 60, {novr: 1}); m.hp = m.maxHp = 1e9; } sideLose(e, 2); ok(h.done === 'win' && !G.enemies.some(o => !o.dead), '졸개는 싸움에서 사라짐'); ok(h.run && h.run.length === 5 && h.run.every(o => o.s && o.s.n), '달아나는 그림 ' + (h.run && h.run.length)); ok(h.run && h.run.every(o => (o.x < 0 ? o.d < 0 : o.d > 0)), '가까운 벽 쪽으로 ' + JSON.stringify(h.run && h.run.map(o => [Math.round(o.x), o.d]))); step(200); }
    // 8-3. 동그라미가 화면 밖이면 화살표가 그쪽을 가리킨다(진짜 edgeArrow). 흙덩이가 떨어진 자리에서는 발이 느려진다
    { const h = enter(), a0 = edgeArrow, L = []; edgeArrow = (x, y) => L.push([x, y]); drawHidEdge(0, 0); edgeArrow = a0; ok(L.some(q => q[0] === h.C.x && q[1] === h.C.y), '동그라미의 화살표 ' + JSON.stringify(L)); }
    { const h = enter(), e = h.boss, P = G.P; step(30, () => calm(h)); at(0, 60); e.cd = 9; VY_ACT[1](h, e); let slow = 1, dry = playerMoveMul(); step(150, () => { h.sp = 1e9; e.cd = 9; P.iframe = 9; at(0, 60); slow = Math.min(slow, playerMoveMul()); }); ok(dry === 1 && slow < 0.9, `흙덩이 자리에서 걸음 ${dry} → ${slow}`); }
    // 9. 숨는 사람은 이기고, 가만히 선 사람은 진다. 장치만 본다(벽에서 나오는 졸개까지의 세기는 tools/side_bot.js)
    if (typeof spChalk === 'function') { const play = (f, seed) => { const h = enter(seed, 'professor', true, 12); spReset(); G.P.hp = G.P.maxHp; let t = 0; let low = 1; step(60 * 61, () => { if (!h.done) { h.sp = 1e9; t = h.t; low = Math.min(low, G.P.hp / G.P.maxHp); f(h); } }); return [h.done, +t.toFixed(1), +low.toFixed(2)]; }, L = [1, 2, 3, 4, 5, 6], A = L.map(s => play(h => spChalk(h, 0.35, 6), s)), B = L.map(s => play(h => spRound(h, 0.35, 6), s)), C = L.map(s => play(() => { joy = null; }, s)); if (process.env.SHOW) console.log(JSON.stringify({숨음: A, 돎: B, 섬: C})); ok(A.filter(r => r[0] === 'win').length >= 5, '숨는 사람 ' + JSON.stringify(A)); ok(!C.some(r => r[0] === 'win'), '가만히 선 사람 ' + JSON.stringify(C)); const tm = R => R.reduce((a, r) => a + (r[0] === 'win' ? r[1] : 60), 0) / 6; ok(tm(A) < tm(B) - 8, `숨으면 훨씬 빠르다 ${tm(A).toFixed(1)} < ${tm(B).toFixed(1)}`); }
    else ok(false, '숨는 로봇 spChalk');
  }
  if (fails.length) { console.log('FAIL side_viy (' + fails.length + ')\n  ' + [...new Set(fails)].slice(0, 30).join('\n  ')); process.exitCode = 1; } else console.log('PASS side_viy');
}
