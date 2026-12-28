// v0.78 뒤집힌 저택의 오를라: 거울 앞에서만 보이고 맞음, 가까우면 촛불이 파랗게 누움, 닿으면 10%와 물러남, 몰아내면 열쇠 하나, 이기는 법은 그대로
// @include tests/lib/dodge_bot.js
// @include tests/lib/side_player.js
{
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  meta.set.story = false; meta.set.shake = false;
  const set = (seed = 7, hero = 'professor', keep, diff = 'normal') => { newGame(hero, null, 0, diff, 'normal', seed); show(null); G.queue.length = 0; if (!keep) G.weapons.length = 0; G.stage = 4; G.bossDone = true; G.st = 120; G.P.regen = 0; G.P.shieldCd = 0; G.eliteT = 1e9; };
  const enter = (seed, hero, keep, dps, diff) => { set(seed, hero, keep, diff); G.bossDps = dps || 100; hidStart('house', () => { G._next = 1; }); G.P.iframe = 0; return G.hid; };
  const step = (n = 1, f) => { for (let i = 0; i < n && G.hid; i++) { if (f) f(i); G.queue.length = 0; if (modal) show(null); update(1 / 60); } };
  if (typeof HL === 'undefined' || !EN.horla || HID.house.boss !== 'horla') ok(false, '오를라(HL · EN.horla · HID.house.boss)');
  else {
    const calm = h => { h.sp = 1e9; G.enemies = G.enemies.filter(e => e.boss); if (h.boss) h.boss.cd = 1e9; };
    // 오를라가 온 뒤의 방. at(h)로 나와 오를라를 놓는다
    const come = (seed, hero, keep, dps, diff) => { const h = enter(seed, hero, keep, dps, diff); step(60 * (HL.from + 0.3), () => { h.sp = 1e9; G.P.iframe = 9; G.P.hp = G.P.maxHp; G.P.x = G.P.y = 0; }); return h; };
    const away = h => { let p = null; for (let y = -HID.house.hh + 30; y < HID.house.hh && !p; y += 20) for (let x = -HID.house.hw + 30; x < HID.house.hw; x += 20) if (h.M.every(m => Math.hypot(m.x - x, m.y - y) > 110)) { p = {x, y}; break; } return p; };
    // 1. 거울 셋: 방 안에, 서로 멀리, 열쇠와 문에서 떨어져
    for (let s = 1; s <= 12; s++) { const h = enter(s), E = HID.house; ok(h.M && h.M.length === 3, '거울 셋 ' + (h.M && h.M.length)); for (const m of h.M) { ok(Math.abs(m.x) < E.hw - 12 && m.y > -E.hh + 40 && m.y < E.hh, '거울이 방 안 ' + [m.x, m.y]); for (const o of h.M) ok(o === m || Math.hypot(o.x - m.x, o.y - m.y) > 109, '거울끼리'); for (const o of [...h.K, h.door]) ok(Math.hypot(o.x - m.x, o.y - m.y) > 44, '열쇠 · 문과 떨어짐'); } ok(h.K.length === 3 && h.K.every((a, i) => h.K.every((c, j) => i === j || Math.hypot(a.x - c.x, a.y - c.y) >= 170)), '열쇠의 자리는 그대로'); }
    // 2. 처음 몇 초는 없다가 내게서 먼 곳에 온다
    { const h = enter(3); step(60 * (HL.from - 0.1), () => { G.P.iframe = 9; }); ok(!h.boss, '처음에는 없음'); step(20, () => { G.P.iframe = 9; }); ok(h.boss && h.boss.side === 'horla' && Math.hypot(h.boss.x - G.P.x, h.boss.y - G.P.y) > 120, '먼 곳에서 옴'); ok(/거울/.test(HID.house.hud(h)) && /0 \/ 3/.test(HID.house.hud(h)), '할 일 ' + HID.house.hud(h)); }
    // 3. 거울 밖에서는 보이지도 맞지도 않고 무기가 겨누지도 않는다. 거울 앞에서는 맞는다
    { const hold = (at, sec, hero) => { const h = come(4, hero, true), e = h.boss, p = at === 'mir' ? {x: h.M[0].x, y: h.M[0].y + 18} : away(h), w0 = e.hp; let aim = 0, seen = 0; step(60 * sec, () => { calm(h); G.P.iframe = 9; G.P.hp = G.P.maxHp; G.P.x = p.x + 30; G.P.y = p.y; e.x = p.x; e.y = p.y; e.bk = 0; if (nearest(G.P.x, G.P.y, 200) === e) aim++; if (!e.hidden) seen++; }); return {lost: (w0 - e.hp) / e.maxHp, aim, seen: seen / (60 * sec)}; };
      for (const hero of ['professor', 'hunter', 'acrobat']) { const a = hold('out', 5, hero), c = hold('mir', 5, hero); ok(a.lost === 0 && a.aim === 0 && a.seen === 0, `${hero}: 거울 밖 ${JSON.stringify(a)}`); ok(c.lost > 0.02 && c.aim > 100 && c.seen > 0.95, `${hero}: 거울 앞 ${JSON.stringify(c)}`); } }
    // 4. 촛불: 멀면 그대로, 가까우면 파랗게, 오를라의 반대쪽으로 눕는다
    { const h = come(4), e = h.boss, p = away(h), cold = d => { step(50, () => { calm(h); G.P.iframe = 9; G.P.x = p.x; G.P.y = p.y; e.x = p.x + d; e.y = p.y; e.bk = 9; e.spd = 0; }); return [h.cold, h.lean]; }; const far = cold(150), mid = cold(60), near = cold(20), left = cold(-20); ok(far[0] < 0.02 && mid[0] > 0.25 && mid[0] < 0.75 && near[0] > 0.9, '촛불의 푸르기 ' + JSON.stringify([far, mid, near])); ok(near[1] < -0.5 && left[1] > 0.5, '눕는 쪽 ' + [near[1], left[1]]); }
    // 5. 따라와 닿으면 최대 체력의 10%, 3초 물러난다
    { const h = come(5), e = h.boss, P = G.P, p = away(h); calm(h); P.hp = P.maxHp; P.x = p.x; P.y = p.y; e.x = p.x + 70; e.y = p.y; e.bk = 0; let t = 0, hit = null; step(60 * 6, () => { calm(h); P.x = p.x; P.y = p.y; if (hit === null) { P.iframe = 0; if (P.hp < P.maxHp) hit = {t, lost: (P.maxHp - P.hp) / P.maxHp, bk: e.bk}; } else if (hit.far === undefined && e.bk < 1) hit.far = Math.hypot(e.x - P.x, e.y - P.y); t += 1 / 60; }); ok(hit && Math.abs(hit.lost - 0.1) < 0.01 && hit.t > 0.9 && hit.t < 2.6, '따라와 닿으면 10% ' + JSON.stringify(hit)); ok(hit && hit.bk > 2.8 && hit.far > 60, '3초 물러남 ' + JSON.stringify(hit)); }
    // 6. 공격 셋: 예고 0.7초 넘게, 난이도마다 1 · 2 · 3번, 이어진 줄이 직각으로 만나지 않음. 물병은 드러났을 때만
    for (const [diff, n] of [['easy', 1], ['normal', 2], ['hard', 3]]) for (const mir of [0, 1]) { const h = come(6, 'professor', false, 100, diff), e = h.boss, w0 = warn, b0 = ebul, A = [], N = [], P = G.P, p = mir ? {x: h.M[1].x, y: h.M[1].y + 16} : away(h); let shot = 0, cross = 0; warn = o => { if (o.sb === e) A.push({k: e.turn, o, t: G.time}); w0(o); }; ebul = (...q) => { shot++; b0(...q); };
      step(60 * 40, () => { h.t = 10; h.sp = 1e9; h.lost = 0; e.hp = e.maxHp; G.enemies = G.enemies.filter(q => q.boss); P.iframe = 9; P.hp = P.maxHp; P.x = p.x + Math.sin(G.time) * 24; P.y = p.y + 34; e.x = p.x; e.y = p.y; e.bk = 0; for (const k of h.K) k.got = false; if (shot) N.push(shot); shot = 0; const l = G.warns.filter(w => w.kind === 'line'); for (const a of l) for (const c of l) if (a !== c && Math.abs(Math.cos(a.a - c.a)) < 0.34) cross++; });
      warn = w0; ebul = b0; const nm = `${diff}${mir ? ' 거울 앞' : ''}`, kinds = [...new Set(A.map(q => q.k))].sort().join(''); ok(A.length > 6 && Math.min(...A.map(q => q.o.t)) >= 0.7, `${nm}: 예고 ${Math.min(...A.map(q => q.o.t))}`); ok(kinds === (mir ? '012' : '01'), `${nm}: 쓰는 공격 ${kinds}`); ok(!cross, `${nm}: 줄이 직각으로 겹침 ${cross}`);
      const per = k => { const L = A.filter(q => q.k === k); let c = 0, last = -9; for (const q of L) { if (q.t - last > 1.7) c++; last = q.t; } return L.length / Math.max(1, c); }; for (const k of [0, 1]) ok(Math.abs(per(k) - n) < 0.35, `${nm}: ${k}번 공격을 잇는 수 ${per(k).toFixed(2)}`); if (mir) ok(N.length && N.every(q => q === [7, 9, 11][n - 1]), `${nm}: 물병 조각 ${N}`); }
    // 7. 몰아내면 못 찾은 열쇠 하나가 그 자리로. 방은 이어지고, 열쇠 셋이면 문으로 나가 이긴다
    { const h = come(7), e = h.boss, P = G.P; calm(h); const m = h.M[0]; P.x = m.x + 24; P.y = m.y + 40; P.iframe = 9; e.x = m.x; e.y = m.y + 14; h.K[0].got = true; h.found = 1; step(); e.x = m.x; e.y = m.y + 14; const at = [e.x, e.y], s0 = ((meta.seen || {}).horla || {}).k || 0; sideLose(e, 2); const d = h.K.filter(k => !k.got && Math.hypot(k.x - at[0], k.y - at[1]) < 14); ok(d.length === 1 && h.K.length === 3 && h.found === 1, '열쇠 하나를 떨어뜨림 ' + JSON.stringify(h.K)); ok(!h.done && !h.boss && !sideFight(), '방은 이어짐 ' + h.done); step(30, () => { P.iframe = 9; h.sp = 1e9; }); ok(!G.enemies.some(q => q.side), '다시 오지 않음'); ok(!/거울/.test(HID.house.hud(h)), '할 일이 열쇠로 ' + HID.house.hud(h)); for (const k of h.K) if (!k.got) { P.x = k.x; P.y = k.y; P.iframe = 9; step(2); } ok(h.found === 3, '열쇠 셋 ' + h.found); P.x = h.door.x; P.y = h.door.y; step(3, () => { P.iframe = 9; }); ok(h.done === 'win', '문으로 나가 이김'); step(200); ok(!G.hid && G._next === 1, '실링 10과 함께 나옴'); }
    { const h = come(8), e = h.boss; for (const k of h.K) k.got = true; h.found = 3; const was = JSON.stringify(h.K); sideLose(e, 2); ok(JSON.stringify(h.K) === was && !h.done, '열쇠를 다 찾은 뒤면 떨어뜨리는 것이 없음'); }
    // 5-2. 거울 앞에 드러난 채로 닿아도 같은 약속이다: 한 번에 10%, 그리고 물러난다(검토: 몸통 피해가 먼저 들어와 절반까지 잃었다)
    for (const diff of ['easy', 'normal', 'hard']) {
      const h = come(5, 'professor', false, 100, diff), e = h.boss, P = G.P, m = h.M[0];
      calm(h);
      P.hp = P.maxHp;
      let t = -1, first = null, back = 0;
      step(60 * 6, () => {
        calm(h);
        h.t = 10;
        P.x = m.x + 6;
        P.y = m.y + 24;
        if (t < 0) (e.x = m.x - 30), (e.y = m.y + 18), (e.bk = 0), (P.iframe = 0);
        t++;
        if (first === null && P.hp < P.maxHp) first = t;
        if (first !== null && t < first + 170) back = Math.max(back, e.bk);
        if (first !== null && t === first + 170) h.lostHp = (P.maxHp - P.hp) / P.maxHp;
      });
      ok(first !== null && Math.abs(h.lostHp - 0.1) < 0.005 && back > 2.5, `${diff}: 거울 앞에서 닿으면 10% 한 번과 물러남 ${JSON.stringify({first, lost: h.lostHp, back})}`);
    }
    // 7-2. 몰아낸 뒤에는 예고하던 공격도 조각도 남지 않는다. 들썩이던 가구도 가라앉는다
    for (const [turn, wait] of [[2, 24], [0, 24], [1, 58]]) {
      const h = come(7, 'professor', false, 100, 'hard'), e = h.boss, P = G.P, m = h.M[1];
      calm(h);
      h.F[0].x = m.x + 70;
      h.F[0].y = m.y + 50;
      e.turn = turn;
      e.cd = 0;
      step(wait, () => {
        h.sp = 1e9;
        P.iframe = 9;
        P.x = m.x + 30;
        P.y = m.y + 44;
        e.x = m.x;
        e.y = m.y + 14;
        e.bk = 0;
        if (e.at > 0) e.cd = 9;
      });
      const pend = G.warns.length + G.ebul.length;
      sideLose(e, 2);
      P.hp = P.maxHp;
      P.iframe = 0;
      step(90, () => ((h.sp = 1e9), (P.x = m.x + 30), (P.y = m.y + 44)));
      ok(pend > 0 && P.hp === P.maxHp && !G.ebul.length && !h.F.some(o => o.w || o.v), `몰아낸 뒤 ${turn}번 공격이 남음 ${JSON.stringify({pend, hp: P.hp / P.maxHp, bul: G.ebul.length, w: h.F.filter(o => o.w).length})}`);
    }
    // 7-3. 떨어뜨린 열쇠가 나에게서 더 멀어지지는 않는다. 몰아내면 남은 열쇠의 자리를 곧바로 일러 준다
    {
      const h = come(9), e = h.boss, P = G.P, [a, c, k] = h.K;
      a.got = c.got = true;
      h.found = 2;
      P.x = k.x + 26;
      P.y = k.y;
      e.x = k.x > 0 ? -200 : 200;
      e.y = k.y > 0 ? -200 : 200;
      const was = [k.x, k.y];
      sideLose(e, 2);
      ok(k.x === was[0] && k.y === was[1], '코앞의 열쇠를 가져가지 않음 ' + [k.x, k.y, ...was]);
    }
    {
      const h = come(9), e = h.boss, P = G.P, a0 = edgeArrow, L = [];
      P.x = P.y = 0;
      h.K[0].x = 200;
      h.K[0].y = 0;
      h.lost = 0;
      edgeArrow = (...q) => L.push(q);
      HID.house.edge(h, -100, -160);
      const before = L.length;
      sideLose(e, 2);
      h.found = 1;
      h.lost = 0;
      HID.house.edge(h, -100, -160);
      edgeArrow = a0;
      ok(!before && L.length === 1, `몰아내면 열쇠의 자리가 곧바로 보임 ${before} → ${L.length}`);
    }
    // 드러나는 순간 멈칫하지 않게, 유리 그림은 방에 들어설 때 만들어 둔다
    {
      const l0 = HLA.look;
      let n = 0;
      HLA.look = () => (n++, l0());
      enter(3);
      HLA.look = l0;
      ok(n > 0, '유리 그림을 미리 만들지 않음');
    }
    // 8. 열쇠를 찾는 사람은 이기고, 가만히 선 사람은 진다
    { const play = (f, seed) => { const h = enter(seed, 'professor', true, 100); spReset(); G.P.hp = G.P.maxHp; let t = 0; step(60 * 61, () => { if (!h.done) { t = h.t; f(h); } }); return [h.done, +t.toFixed(1)]; }, L = [1, 2, 3, 4, 5, 6].map(s => play(h => spHouse(h, 0.35, 6, false), s)), S = [1, 2, 3].map(s => play(() => { joy = null; }, s)); ok(L.filter(r => r[0] === 'win').length >= 4, '찾는 사람 ' + JSON.stringify(L)); ok(S.every(r => r[0] === 'lose'), '가만히 선 사람 ' + JSON.stringify(S)); if (process.env.SHOW) console.log(JSON.stringify({L, S})); }
  }
  if (fails.length) { console.log('FAIL side_horla (' + fails.length + ')\n  ' + [...new Set(fails)].slice(0, 30).join('\n  ')); process.exitCode = 1; } else console.log('PASS side_horla');
}
