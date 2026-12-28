// v0.77 이발소 지하실: 뚜껑문의 때, 빠지면 일어나는 일(졸개 · 이발사 · 나), 이발사의 공격 셋, 꾀면 빨리 이기고 가만히 서면 짐
// @include tests/lib/dodge_bot.js
// @include tests/lib/side_player.js
{
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  meta.set.story = false; meta.set.shake = false;
  if (typeof HID.barber === 'undefined' || !EN.barber) ok(false, '방 HID.barber와 보스 EN.barber');
  else {
    const set = (seed = 7, hero = 'professor', keep) => { newGame(hero, null, 0, 'normal', 'normal', seed); show(null); G.queue.length = 0; if (!keep) G.weapons.length = 0; G.stage = 0; G.bossDone = true; G.st = 120; G.P.regen = 0; G.P.shieldCd = 0; };
    const enter = (seed, hero, keep, dps) => { set(seed, hero, keep); G.bossDps = dps || 40; hidStart('barber', () => { G._next = 1; }); G.P.iframe = 0; return G.hid; };
    const step = (n = 1, f) => { for (let i = 0; i < n && G.hid; i++) { if (f) f(i); G.queue.length = 0; if (modal) show(null); update(1 / 60); } };
    const calm = h => { h.sp = 1e9; G.enemies = G.enemies.filter(e => e.boss); h.boss.cd = 1e9; };

    // 1. 문 다섯이 방 안에 서로 떨어져 있음
    { const h = enter(); ok(h.k === 'barber' && h.T.length === 5, '문 다섯'); for (let i = 0; i < 5; i++) { const a = h.T[i]; ok(Math.abs(a.x) < HID.barber.hw - BB.w && Math.abs(a.y) < HID.barber.hh - BB.h, '문이 방 안 ' + [a.x, a.y]); for (let j = 0; j < i; j++) ok(Math.hypot(a.x - h.T[j].x, a.y - h.T[j].y) > 60, '문끼리 떨어짐'); } ok(Math.hypot(h.boss.x, h.boss.y) > 60, '이발사는 떨어져서 시작 ' + [h.boss.x, h.boss.y]); }
    // 2. 떨림 1초 → 열림 1.7초, 25초부터 둘씩, 잇달아 같은 문 없음
    { const h = enter(), L = [], S = new Map(); let most = 0; step(60 * 24, () => { calm(h); G.P.x = 0; G.P.y = 120; G.P.iframe = 9; h.boss.x = 0; h.boss.y = 0; for (const t of h.T) { const p = S.get(t) || {s: 0, at: 0}; if (t.s !== p.s) { L.push([h.T.indexOf(t), p.s, t.s, h.t - p.at]); S.set(t, {s: t.s, at: h.t}); } } most = Math.max(most, h.T.filter(t => t.s).length); });
      const up = L.filter(q => q[1] === 1), sh = L.filter(q => q[1] === 2), op = L.filter(q => q[2] === 1).map(q => q[0]); ok(op.length >= 6 && op.length <= 7, '24초에 문이 떤 수 ' + op.length); ok(up.every(q => Math.abs(q[3] - 1) < 0.04), '떨림 1초 ' + up.map(q => q[3].toFixed(2))); ok(sh.every(q => Math.abs(q[3] - 1.7) < 0.04), '열림 1.7초 ' + sh.map(q => q[3].toFixed(2))); ok(op.every((q, i) => !i || q !== op[i - 1]), '잇달아 같은 문 없음 ' + op); ok(most === 1, '25초까지는 하나씩 ' + most);
      most = 0; step(60 * 12, () => { calm(h); G.P.x = 0; G.P.y = 120; G.P.iframe = 9; h.boss.x = 0; h.boss.y = 0; most = Math.max(most, h.T.filter(t => t.s).length); }); ok(most === 2, '25초부터 둘씩 ' + most); }
    // 3. 졸개: 걷는 것은 빠져 사라지고, 나는 것은 남음. 떨리는 동안은 멀쩡
    { const h = enter(); calm(h); G.P.x = 0; G.P.y = 140; G.P.iframe = 9; const t = h.T[0]; h.tn = 99; t.s = 1; t.t = 0.5; const a = spawnEnemy('dokkaebi', t.x, t.y, {novr: 1}), f = spawnEnemy('gwihwa', t.x, t.y, {novr: 1}); a.spd = f.spd = 0; step(20, () => { a.x = f.x = t.x; a.y = f.y = t.y; }); ok(!a.dead, '떨리는 동안은 남아 있음'); step(20, () => { if (!a.dead) { a.x = t.x; a.y = t.y; } f.x = t.x; f.y = t.y; }); ok(a.dead && !f.dead, '걷는 졸개는 빠지고 나는 졸개는 남음 ' + [a.dead, f.dead]); }
    // 4. 이발사: 18%를 잃고, 1.4초쯤 뒤 다른 닫힌 문으로. 그동안 맞지도 때리지도 않음
    { const h = enter(), e = h.boss; calm(h); G.P.x = 0; G.P.y = 140; G.P.iframe = 9; const t = h.T[0]; h.tn = 99; e.x = t.x; e.y = t.y; t.s = 2; t.t = 0.5; const w = e.hp; step(); ok(Math.abs(w - e.hp - e.maxHp * 0.18) < 1 && e.hidden && e.inv, `빠지면 18% ${((w - e.hp) / e.maxHp).toFixed(3)} · 숨음 ${e.hidden}`); const w2 = e.hp; hurt(e, 1e9, 0, 0, 0, true); ok(e.hp === w2, '아래에 있는 동안은 맞지 않음'); let n = 0; step(200, () => { calm(h); if (e.hidden) n++; }); ok(!e.hidden && !e.inv && Math.abs(n / 60 - 1.4) < 0.06, '아래에 있던 시간 ' + (n / 60).toFixed(2)); ok(h.hid !== 1 && Math.hypot(e.x - t.x, e.y - t.y) > 20, '다른 문으로 올라옴'); }
    // 5. 나: 최대 체력의 20%, 다른 닫힌 문 곁으로, 다시 바로 빠지지 않음
    { const h = enter(), P = G.P, e = h.boss; calm(h); h.tn = 99; e.x = 0; e.y = -140; e.spd = 0; const t = h.T[3]; P.hp = P.maxHp; P.x = t.x; P.y = t.y; t.s = 2; t.t = 1.2; step(); ok(Math.abs(P.maxHp - P.hp - P.maxHp * 0.2) < 1, '내가 빠지면 20% ' + ((P.maxHp - P.hp) / P.maxHp).toFixed(3)); ok(!h.T.some(q => q.s && bbOn(q, P.x, P.y)), '열린 문 위로 올라오지 않음'); const w = P.hp; step(60, () => calm(h)); ok(P.hp === w, '곧바로 또 다치지 않음'); }
    // 6. 공격 셋: 예고 0.7초 이상, 셋을 돌려 씀, 탄은 셋(절반 아래는 다섯)
    { const h = enter(), e = h.boss, W2 = new Set(), K = new Set(); let shots = 0, s0 = 0; const w0 = warn; warn = o => { W2.add(o.t); K.add(o.kind === 'line' ? (o.dmg ? '의자' : '칼') : '띠'); w0(o); }; h.tn = 1e9; step(60 * 11, () => { h.sp = 1e9; h.tn = 1e9; G.enemies = G.enemies.filter(q => q.boss); G.P.iframe = 9; G.P.x = 60; G.P.y = 120; if (G.ebul.length > s0) shots = Math.max(shots, G.ebul.length - s0); s0 = G.ebul.length; }); ok([...K].sort().join() === '띠,의자,칼', '공격 셋 ' + [...K]); ok(Math.min(...W2) >= 0.7, '예고 ' + [...W2]); ok(shots === 3, '면도칼 셋 ' + shots); e.hp = e.maxHp * 0.4; shots = 0; s0 = G.ebul.length; step(60 * 9, () => { h.sp = 1e9; h.tn = 1e9; G.enemies = G.enemies.filter(q => q.boss); G.P.iframe = 9; G.P.x = 60; G.P.y = 120; if (G.ebul.length > s0) shots = Math.max(shots, G.ebul.length - s0); s0 = G.ebul.length; }); ok(shots === 5, '체력이 절반 아래면 다섯 ' + shots); warn = w0; }
    // 7. 꾀는 사람 > 도는 사람 > 가만히 선 사람. 체력은 그 사람이 한 마리에게 내는 피해로 맞추고, 졸개 없이 장치만 본다(졸개까지의 세기는 tools/side_bot.js)
    const dpsOf = hero => { const h = enter(3, hero, true); const e = h.boss, h0 = hurt; let s = 0; hurt = (o, d, ...a) => { if (o === e) { s += d; e.hp = e.maxHp; } h0(o, d, ...a); e.hp = e.maxHp; }; step(60 * 12, () => { h.sp = 1e9; h.tn = 1e9; h.t = 1; G.enemies = G.enemies.filter(q => q.boss); e.cd = 1e9; G.P.iframe = 9; G.P.x = 0; G.P.y = 40; }); hurt = h0; return Math.max(5, s / 12); }; // 한 마리에게 내는 피해의 초당 값(적어도 0.5% 규칙은 빼고)
    const play = (f, seed, dps, hero) => { const h = enter(seed, hero, true, dps); spReset(); G.P.hp = G.P.maxHp; let t = 0; step(60 * 61, () => { if (!h.done) { h.sp = 1e9; t = h.t; f(h); } }); return [h.done, +t.toFixed(1)]; };
    { const hero = 'professor', dps = dpsOf(hero), R = {}; for (const [n, f] of [['꾐', h => spBarber(h, 0.35, 6)], ['돎', h => spRound(h, 0.35, 6)], ['섬', () => { joy = null; }]]) R[n] = [1, 2, 3, 4, 5, 6].map(s => play(f, s, dps, hero)); const win = n => R[n].filter(r => r[0] === 'win').length, tm = n => R[n].reduce((a, r) => a + (r[0] === 'win' ? r[1] : 60), 0) / 6; ok(win('꾐') >= 5, '꾀는 사람은 이긴다 ' + win('꾐') + '/6'); ok(tm('꾐') < tm('돎') - 2, `꾀면 더 빠르다 ${tm('꾐').toFixed(1)}초 < ${tm('돎').toFixed(1)}초`); ok(win('섬') === 0, '가만히 서면 진다 ' + win('섬') + '/6'); if (process.env.SHOW) console.log('초당', dps.toFixed(1), JSON.stringify(R)); }
    // 8. 쓰러지면 문 아래로, 나오면 상
    { const h = enter(), c = G.coins; sideLose(h.boss, 2); ok(h.done === 'win' && h.D.length >= 1, '쓰러지면 문 아래로 떨어짐'); step(200); ok(!G.hid && G._next === 1 && Math.round(G.coins - c) === 10, '실링 10과 함께 나옴 ' + (G.coins - c)); }
  }
  if (fails.length) { console.log('FAIL side_barber (' + fails.length + ')\n  ' + fails.slice(0, 30).join('\n  ')); process.exitCode = 1; } else console.log('PASS side_barber');
}
