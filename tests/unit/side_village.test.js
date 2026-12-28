// v0.77 잠든 마을: 침대 · 꿈 나비 · 둘이 함께 쓰는 체력 · 공격 셋 · 나비를 쫓으면 이기고 가만히 서면 짐
// @include tests/lib/dodge_bot.js
// @include tests/lib/side_player.js
{
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  meta.set.story = false; meta.set.shake = false;
  if (typeof HID.village === 'undefined' || !EN.twins) ok(false, '방 HID.village와 보스 EN.twins');
  else {
    const set = (seed = 7, keep, diff = 'normal') => { newGame('hunter', null, 0, diff, 'normal', seed); show(null); G.queue.length = 0; if (!keep) G.weapons.length = 0; G.stage = 8; G.bossDone = true; G.st = 120; G.P.regen = 0; G.P.shieldCd = 0; G.P.maxHp = G.P.hp = 420; };
    const enter = (seed, keep, dps, diff) => { set(seed, keep, diff); G.bossDps = dps || 900; hidStart('village', () => { G._next = 1; }); G.P.iframe = 0; return G.hid; };
    const step = (n = 1, f) => { for (let i = 0; i < n && G.hid; i++) { if (f) f(i); G.queue.length = 0; if (modal) show(null); update(1 / 60); } };
    const two = () => G.enemies.filter(e => e.side), calm = h => { h.sp = h.ac = 1e9; G.enemies = G.enemies.filter(e => e.side); };
    const still = h => { calm(h); for (const e of two()) { e.x = e.g ? -110 : 110; e.y = -120; e.spd = 0; } };

    // 1. 침대 다섯: 가운데를 비우고 서로 떨어져 있음. 쌍둥이는 둘, 도감에는 하나
    { const h = enter(), B = VG.B, [a, b2] = two(); ok(B.length === 5 && B.every(([x, y]) => Math.hypot(x, y) > 60 && Math.abs(x) < HID.village.hw && Math.abs(y) < HID.village.hh), '침대 다섯'); for (let i = 0; i < 5; i++) for (let j = 0; j < i; j++) ok(Math.hypot(B[i][0] - B[j][0], B[i][1] - B[j][1]) > 60, '침대끼리 떨어짐'); ok(two().length === 2 && a.g !== b2.g && h.boss === a, '쌍둥이 둘'); ok(DOGAM_IDS.filter(i => i === 'twins').length === 1, '도감에는 한 장'); }
    // 2. 나비: VG.every초에 하나, VG.most까지
    { const h = enter(); let most = 0, born = 0, last = new Set(); step(60 * 12, () => { still(h); G.P.x = 0; G.P.y = -40; G.P.iframe = 9; for (const f of h.F) if (!last.has(f)) { born++; last.add(f); } most = Math.max(most, h.F.length); G.P.x = 118; G.P.y = -20; }); ok(Math.abs(born - 12 / VG.every) <= 2, '12초에 날아오른 나비 ' + born); step(60 * 14, () => { still(h); G.P.x = 118; G.P.y = -20; G.P.iframe = 9; most = Math.max(most, h.F.length); }); ok(most <= VG.most && most >= VG.most - 3, '한꺼번에 가장 많을 때 ' + most); ok(h.F.every(f => Math.abs(f.x) <= HID.village.hw + 2 && Math.abs(f.y) <= HID.village.hh + 2), '방 안에서 떠돎'); }
    // 3. 내가 잡으면 줄고(VG.catch), 쌍둥이가 먹으면 그보다 적게 되찾고(VG.eat, 처음 체력까지) 4%씩 빨라짐(40%까지)
    ok(VG.catch >= VG.cap * 1.3 && VG.catch <= 0.06 && VG.eat < VG.catch * 0.7 && VG.eat >= 0.01, '나비 하나의 값 ' + [VG.catch, VG.eat]);
    { const h = enter(); still(h); step(2, () => still(h)); const mx = h.boss.maxHp; h.F = [{x: G.P.x + 5, y: G.P.y, vx: 0, vy: 0, c: 0, a: 0, t: 5}]; step(1, () => still(h)); ok(Math.abs(h.pool - mx * (1 - VG.catch)) < 1 && !h.F.length, '잡으면 줄어듦 ' + (h.pool / mx).toFixed(3)); ok(two().every(e => Math.abs(e.hp - h.pool) < 1), '둘의 체력이 같이'); const a = h.boss; const eat = () => { h.F = [{x: a.x, y: a.y - 10, vx: 0, vy: 0, c: 0, a: 0, t: 5}]; for (let i = 0; i < 12 && h.F.length; i++) { still(h); update(1 / 60); } }; eat(); ok(Math.abs(h.pool - mx * (1 - VG.catch + VG.eat)) < 1.5, '먹으면 되찾음 ' + (h.pool / mx).toFixed(3)); eat(); ok(h.pool <= mx + 1e-6, '처음 체력을 넘지 않음 ' + (h.pool / mx).toFixed(3)); ok(Math.abs(villageFast(h) - 1.08) < 1e-6, '두 번 먹어 8% 빨라짐 ' + villageFast(h)); for (let i = 0; i < 14; i++) eat(); ok(Math.abs(villageFast(h) - 1.4) < 1e-6, '40%까지 ' + villageFast(h)); }
    // 4. 함께 쓰는 체력과 한도
    { const h = enter(); still(h); step(2, () => still(h)); const [a, b2] = two(), mx = a.maxHp; for (const o of [a, b2, h.pot]) o.tub = 1e9; hurt(a, mx * 0.02, 0, 0, 0, true); step(1, () => still(h)); ok(a.hp === b2.hp && a.hp < mx * 0.985, '하나를 때리면 둘 다 ' + [a.hp / mx, b2.hp / mx]); for (const o of [a, b2, h.pot]) o.tub = 0; const w = h.pool; step(60, () => { still(h); h.F.length = 0; hurt(a, 1e9, 0, 0, 0, true); hurt(b2, 1e9, 0, 0, 0, true); }); ok(Math.abs(w - h.pool - mx * VG.cap) < mx * 0.002, '둘을 함께 때려도 1초에 정한 만큼만 ' + ((w - h.pool) / mx).toFixed(3) + ' (' + VG.cap + ')'); }
    // 5. 둘이 같은 나비를 쫓지 않음
    { const h = enter(); let same = 0, n = 0; step(60 * 15, () => { calm(h); G.P.x = 0; G.P.y = 0; G.P.iframe = 9; const [a, b2] = two(); if (a && b2 && a.goal && b2.goal) { n++; if (a.goal === b2.goal) same++; } }); ok(n > 200 && same === 0, `같은 나비를 쫓은 걸음 ${same}/${n}`); ok(h.fed > 0, '쌍둥이가 나비를 먹음 ' + h.fed); }
    // 6. 공격 셋: 난이도마다 수가 다르다(가루 3 · 5 · 7, 눈의 탄 한 겹 · 두 겹 · 세 겹, 스쳐 가기 2 · 3 · 4번). 예고 0.7초 이상, 스쳐 가는 줄은 한 번에 하나, 앞의 것이 끝나야 다음 공격
    { const gap = {}; for (const [diff, W2] of [['easy', 0], ['normal', 1], ['hard', 2]]) {
      const h = enter(5, false, 900, diff), w0 = warn, A = [], a0 = VG_ACT.slice(); let two2 = 0, s0 = 0, mix = 0, dash = 0;
      VG_ACT.forEach((f, i) => { VG_ACT[i] = (...q) => { const T = two(); if (A.length && (T.some(e => e.at > 0 || e.dash) || h.q.length)) mix++; A.push({t: G.time, k: i, w: [], n: [], d: 0}); f(...q); }; });
      warn = o => { if (A.length) A[A.length - 1].w.push(o); w0(o); };
      const was = new Map();
      step(60 * 75, () => { h.sp = 1e9; h.t = 5; h.pool = h.boss.maxHp; h.fed = 0; G.enemies = G.enemies.filter(e => e.side); G.P.iframe = 9; G.P.x = Math.cos(G.time * 0.7) * 50; G.P.y = 20 + Math.sin(G.time * 0.7) * 70;
        if (G.warns.filter(w => w.kind === 'line').length > 1) two2++; for (const e of two()) { if (e.dash && !was.get(e) && A.length) A[A.length - 1].d++; was.set(e, !!e.dash); } if (G.ebul.length > s0 && A.length) A[A.length - 1].n.push(G.ebul.length - s0); s0 = G.ebul.length; });
      warn = w0; a0.forEach((f, i) => (VG_ACT[i] = f));
      const B2 = A.slice(0, -1), of = k => B2.filter(q => q.k === k), T = B2.flatMap(q => q.w.map(w => w.t));
      ok(B2.length > 9 && [0, 1, 2].every(k => of(k).length > 2), `${diff}: 공격 셋을 돌려 씀 ${B2.map(q => q.k)}`);
      ok(Math.min(...T) >= 0.7, `${diff}: 예고 ${Math.min(...T)}`);
      ok(of(0).every(q => q.w.length === 3 + 2 * W2), `${diff}: 가루 ${of(0).map(q => q.w.length)}`);
      ok(of(1).every(q => q.n.reduce((a, x) => a + x, 0) === 16 * (1 + W2)), `${diff}: 눈의 탄 ${of(1).map(q => q.n)}`);
      ok(of(2).every(q => q.d === 2 + W2 && q.w.length === 2 + W2), `${diff}: 스쳐 가기 ${of(2).map(q => [q.d, q.w.length])}`);
      ok(!two2 && !mix, `${diff}: 줄이 겹침 ${two2} · 공격이 겹침 ${mix}`);
      gap[diff] = (B2[B2.length - 1].t - B2[0].t) / (B2.length - 1); }
      ok(gap.easy > gap.normal, '공격과 공격 사이 ' + JSON.stringify(gap)); if (process.env.SHOW) console.log(JSON.stringify(gap)); }
    // 6-2. 스쳐 가기: 나를 지나 반대쪽까지 날아간다. 줄 위에 서 있으면 맞고, 비켜서면 안 맞는다
    for (const [side, want] of [[0, 1], [44, 0]]) { const h = enter(5, false, 900, 'easy'), P = G.P; let hit = 0; const d0 = damagePlayer; damagePlayer = d => { hit++; }; step(30, () => { calm(h); h.ac = 1e9; }); const [a] = two(); for (const e of two()) { e.x = e.g ? -80 : 80; e.y = -60; } P.x = 0; P.y = 40; h.F.length = 0; h.turn = 1; h.ac = 0; let from = null, past = 0, seen = null;
      step(60 * 2.2, () => { h.sp = 1e9; h.F.length = 0; h.fn = 9; P.iframe = 0; const w = G.warns.find(w => w.kind === 'line'); if (w && w !== seen) { seen = w; const nx = -Math.sin(w.a), ny = Math.cos(w.a), q = Math.hypot(P.x + nx * side, P.y + ny * side) < Math.hypot(P.x - nx * side, P.y - ny * side) ? 1 : -1; P.x += nx * side * q; P.y += ny * side * q; } const e = two().find(e => e.dash); if (e && !from) from = [e, e.x]; if (from && Math.sign(from[0].x) !== Math.sign(from[1])) past = 1; }); damagePlayer = d0; ok(!!hit === !!want, `줄${side ? ' 밖에' : ' 위에'} 서면 ${hit}번 맞음`); if (!side) ok(past, '나를 지나 반대쪽까지'); }
    // 7. 나비를 쫓는 사람 > 도는 사람 > 가만히 선 사람(졸개 없이)
    const dpsOf = () => { const h = enter(3, true), h0 = hurt; let s = 0; hurt = (o, d, ...a) => { if (o.side) s += d; h0(o, d, ...a); }; step(60 * 12, () => { h.sp = h.ac = 1e9; h.t = 1; h.F.length = 0; h.pool = h.boss.maxHp; for (const e of two()) e.hp = h.pool; G.enemies = G.enemies.filter(q => q.side); G.P.iframe = 9; G.P.x = 0; G.P.y = 20; }); hurt = h0; return Math.max(5, s / 12); };
    const play = (f, seed, dps) => { const h = enter(seed, true, dps); spReset(); let t = 0; step(60 * 61, () => { if (!h.done) { h.sp = 1e9; t = h.t; f(h); } }); return [h.done, +t.toFixed(1)]; };
    { const dps = dpsOf(), R = {}; for (const [n, f] of [['쫓음', h => spVillage(h, 0.35, 6)], ['돎', h => spRound(h, 0.35, 6)], ['섬', () => { joy = null; }]]) R[n] = [1, 2, 3, 4, 5, 6].map(s => play(f, s, dps)); if (process.env.SHOW) console.log('초당', dps.toFixed(1), JSON.stringify(R)); const win = n => R[n].filter(r => r[0] === 'win').length, tm = n => R[n].reduce((a, r) => a + (r[0] === 'win' ? r[1] : 60), 0) / 6; ok(win('쫓음') >= 5, '나비를 쫓으면 이긴다 ' + win('쫓음') + '/6'); ok(tm('쫓음') < tm('돎') - 4, `쫓으면 더 빠르다 ${tm('쫓음').toFixed(1)}초 < ${tm('돎').toFixed(1)}초`); ok(win('섬') === 0, '가만히 서면 진다 ' + win('섬') + '/6'); }
    // 8. 쓰러지면 나비 떼로, 나오면 가호
    { const h = enter(); step(3); villageLose(h, 2); ok(h.done === 'win' && h.burst && h.burst.L.length >= 20, '나비 떼가 되어 흩어짐'); for (let i = 0; i < 240 && G.hid; i++) { G.queue.length = 0; update(1 / 60); } ok(!G.hid && modal === 'bless', '9막 뒤는 별자리의 가호 (' + modal + ')'); }
  }
  if (fails.length) { console.log('FAIL side_village (' + fails.length + ')\n  ' + fails.slice(0, 30).join('\n  ')); process.exitCode = 1; } else console.log('PASS side_village');
}
