// v0.78 가면무도회의 태엽 무희: 왈츠가 흐르면 맞지 않음, 10초마다 2.5초와 가짜를 찾은 뒤 3초는 음악이 멎고 그때만 맞음, 세 박자마다 물결, 절반 아래면 미끄러져 옴
// @include tests/lib/dodge_bot.js
// @include tests/lib/side_player.js
{
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  meta.set.story = false; meta.set.shake = false;
  const set = (seed = 7, hero = 'professor', keep, diff = 'normal') => { newGame(hero, null, 0, diff, 'normal', seed); show(null); G.queue.length = 0; if (!keep) G.weapons.length = 0; G.stage = 5; G.bossDone = true; G.st = 120; G.P.regen = 0; G.P.shieldCd = 0; G.eliteT = 1e9; };
  const enter = (seed, hero, keep, dps, diff) => { set(seed, hero, keep, diff); G.bossDps = dps || 120; hidStart('ball', () => { G._next = 1; }); G.P.iframe = 0; return G.hid; };
  const step = (n = 1, f) => { for (let i = 0; i < n && G.hid; i++) { if (f) f(i); G.queue.length = 0; if (modal) show(null); update(1 / 60); } };
  if (typeof DN === 'undefined' || !EN.dancer || HID.ball.boss !== 'dancer') ok(false, '무희(DN · EN.dancer · HID.ball.boss)');
  else {
    const calm = h => { h.sp = 1e9; G.enemies = G.enemies.filter(e => e.boss); G.P.iframe = 9; G.P.hp = G.P.maxHp; };
    const accuse = h => { const f = h.C.find(c => c.fake), n = h.found; for (let i = 0; i < 240 && h.found === n; i++) step(1, () => { calm(h); G.P.x = f.x; G.P.y = f.y; }); return h.found === n + 1; };
    // 1. 처음부터 가운데에서 춤춘다. 나는 그 앞에서 시작하지 않는다
    { const h = enter(), e = h.boss; ok(e && e.side === 'dancer' && Math.hypot(e.x, e.y) < 30 && e.inv && !e.hidden, '가운데의 무희'); ok(Math.hypot(G.P.x - e.x, G.P.y - e.y) > 80, '떨어져서 시작 ' + [G.P.x, G.P.y]); ok(h.C.length === 10 && h.C.filter(c => c.fake).length === 1, '손님 열 쌍, 가짜 하나'); ok(HID.ball.hud(h).includes(_t(HID_CLUE[h.clue])), '단서가 보임 ' + HID.ball.hud(h)); }
    // 2. 음악: 10초마다 2.5초 멎음, 배경음도 멎음. 창이 떠 있는 동안에는 흐르지 않는다
    { const h = enter(2), L = []; let was = 1, at = 0; step(60 * 40, () => { calm(h); h.boss.hp = h.boss.maxHp; G.P.x = 150; G.P.y = -190; for (const c of h.C) c.p = 0; if (!!h.mus !== !!was) { L.push([was ? '흐름' : '멎음', +(h.t - at).toFixed(2)]); at = h.t; was = h.mus; } }); const play = L.filter(q => q[0] === '흐름').map(q => q[1]), stop = L.filter(q => q[0] === '멎음').map(q => q[1]); ok(play.length >= 3 && play.every(v => Math.abs(v - 10) < 0.06) && stop.length >= 2 && stop.every(v => Math.abs(v - 2.5) < 0.06), '10초 흐르고 2.5초 멎음 ' + JSON.stringify(L)); }
    { const h = enter(2); step(60 * 9.9, () => calm(h)); ok(bgmWanted({G, vol: 60}).gain === 1, '흐를 때의 배경음'); step(12, () => calm(h)); ok(!h.mus && bgmWanted({G, vol: 60}).gain === 0 && bgmWanted({G, vol: 60}).id === 'h02', '멎으면 배경음도 멎음'); const t0 = h.mt; G.queue.length = 0; openLevel(); ok(!!modal, '창이 뜸 ' + modal); for (let i = 0; i < 120; i++) { if (modal) frame(performance.now() + i * 16); } ok(Math.abs(h.mt - t0) < 0.2, '창이 떠 있는 동안 멎은 시간이 그대로 ' + [t0, h.mt]); show(null); }
    // 3. 흐르는 동안은 어떤 무기로도 안 깎이고, 멎으면 깎인다(도는 무기와 장판까지)
    for (const hero of ['professor', 'hunter', 'photographer', 'acrobat', 'gravedigger', 'doctor']) { const h = enter(3, hero, true, 40), e = h.boss; for (let i = 0; i < 2; i++) grantTier(1, null); for (const w of G.weapons) w.lv = 5; recompute(); let on = 0, off = 0; step(60 * 24, () => { h.sp = 1e9; G.enemies = G.enemies.filter(q => q.boss); G.P.iframe = 9; G.P.hp = G.P.maxHp; for (const c of h.C) c.p = 0; G.P.x = e.x + 26; G.P.y = e.y + 8; const w = e.hp; h._w = h._w === undefined ? w : h._w; if (h._m !== undefined) h._m && h.mus ? (on += h._w - w) : (off += h._w - w); h._w = w; h._m = h.mus; // 바뀌는 걸음은 멎은 쪽으로 센다
        if (e.hp < e.maxHp * 0.6) { e.hp = e.maxHp; h._w = e.hp; } }); ok(on < e.maxHp * 0.002, `${hero}: 흐르는 동안 깎임 ${(on / e.maxHp).toFixed(3)}`); ok(off > e.maxHp * 0.08, `${hero}: 멎은 동안 깎임 ${(off / e.maxHp).toFixed(3)}`); if (process.env.SHOW) console.log(hero, (off / e.maxHp).toFixed(3)); }
    // 4. 가짜를 찾으면 그 자리에서 3초 멎는다. 단서는 돌아가며 바뀌고, 셋을 찾아도 끝나지 않는다. 틀리면 괴물 여덟
    { const h = enter(4), seen = []; for (let i = 0; i < 5; i++) { step(400, () => { calm(h); h.boss.hp = h.boss.maxHp; G.P.x = 150; G.P.y = -200; }); let n = 0; while (!h.mus && n++ < 300) step(1, () => calm(h)); seen.push(h.clue); h.mt = 9; ok(h.C.length >= 9, '손님이 있음 ' + h.C.length); ok(accuse(h), i + 1 + '번째 가짜를 찾음'); ok(!h.mus && h.mt > 2.2 && !h.boss.inv, '찾으면 음악이 멎음 ' + [h.mus, h.mt]); ok(!h.done, '찾기만으로 끝나지 않음'); h.t = 5; } ok(new Set(seen.slice(0, 4)).size === 4, '단서 넷을 돌려 씀 ' + seen); }
    { const h = enter(5), w = h.C.find(c => !c.fake); step(150, () => { h.boss.hp = h.boss.maxHp; h.sp = 1e9; G.P.iframe = 9; G.P.hp = G.P.maxHp; if (!w.bad) { G.P.x = w.x; G.P.y = w.y; G.enemies = G.enemies.filter(e => e.boss); } }); ok(w.bad && G.enemies.length >= 7 && h.mus, '틀리면 괴물 한 무리, 음악은 그대로 ' + G.enemies.length); }
    // 5. 물결: 세 박자(1.07초)마다, 난이도마다 수가 다르고, 한쪽이 비어 있다. 멎으면 떠 있던 음표가 스러진다
    for (const [diff, n] of [['easy', 10], ['normal', 13], ['hard', 16]]) { const h = enter(6, 'professor', false, 120, diff), b0 = ebul, R2 = []; let cur = null; ebul = (...q) => { if (!cur || h.t - cur.t > 0.02) R2.push((cur = {t: h.t, a: []})); cur.a.push(((q[2] % TAU) + TAU) % TAU); b0(...q); }; step(60 * 9.5, () => { calm(h); G.P.x = 150; G.P.y = -200; }); ebul = b0; const gap = R2.map(r => { const a = r.a.sort((x, y) => x - y); return Math.max(...a.map((v, i) => (i ? v - a[i - 1] : v + TAU - a[a.length - 1]))); }), iv = R2.slice(1).map((r, i) => r.t - R2[i].t); ok(R2.length >= 7 && iv.every(v => Math.abs(v - 1.071) < 0.04), `${diff}: 세 박자마다 ${iv.map(v => v.toFixed(2))}`); ok(R2.every(r => r.a.length <= n && r.a.length >= n * 0.65), `${diff}: 음표 ${R2.map(r => r.a.length)}`); ok(gap.every(v => v > 1.1), `${diff}: 빈 곳 ${gap.map(v => v.toFixed(2))}`); const live = G.ebul.length; step(60, () => { calm(h); }); ok(live > 6 && !h.mus && !G.ebul.length, `${diff}: 멎으면 음표가 스러짐 ${live} → ${G.ebul.length}`); }
    // 6. 다시 감길 때: 멎은 시간이 끝나기 앞서 둘레를 0.7초 넘게 예고한다. 절반 아래면 나를 향해 미끄러진다
    for (const [diff, n] of [['easy', 1], ['normal', 2], ['hard', 3]]) { const h = enter(7, 'professor', false, 120, diff), e = h.boss, w0 = warn, A = []; warn = o => { if (o.sb === e) A.push({o, t: h.t, mus: h.mus}); w0(o); }; step(60 * 14, () => { calm(h); h.wait = 0; e.hp = e.maxHp; G.P.x = 60; G.P.y = 60; for (const c of h.C) c.p = 0; }); const re = A.filter(q => q.o.kind !== 'line'); ok(re.length === 1 && !re[0].mus && re[0].o.t >= 0.7 && re[0].o.dmg > 0, `${diff}: 다시 감길 때의 예고 ${JSON.stringify(re.map(q => q.o.t))}`); ok(!A.some(q => q.o.kind === 'line'), '절반 위에서는 미끄러지지 않음'); A.length = 0; h.t = 5; step(60 * 30, () => { h.t = Math.min(h.t, 40); calm(h); e.hp = e.maxHp * 0.4; G.P.x = Math.cos(G.time) * 70; G.P.y = Math.sin(G.time) * 70; for (const c of h.C) c.p = 0; }); warn = w0; const sl = A.filter(q => q.o.kind === 'line'); let c = 0, last = -9; for (const q of sl) { if (q.t - last > 1.9) c++; last = q.t; } ok(sl.length && sl.every(q => q.o.t >= 0.7 && q.mus) && Math.abs(sl.length / c - n) < 0.4, `${diff}: 미끄러짐 ${sl.length} / ${c}`); }
    // 6-2. 음악이 멎은 동안에는 곁의 손님을 지목하지 않는다(무희를 때리느라 서 있는 것이다). 가짜만은 그때도 찾아낼 수 있다
    {
      const h = enter(5), stand = c => step(60 * 2.4, () => {
        calm(h);
        h.boss.hp = h.boss.maxHp;
        G.P.x = c.x;
        G.P.y = c.y;
      });
      step(30, () => calm(h));
      dancerStop(h, 2.5);
      const w = h.C.find(c => !c.fake);
      w.p = 0;
      stand(w);
      ok(!w.bad && w.p === 0 && !h.found, `멎은 동안 엉뚱한 손님을 지목함 ${JSON.stringify({bad: w.bad, p: w.p})}`);
      while (!h.mus) step(1, () => calm(h));
      dancerStop(h, 2.5);
      stand(h.C.find(c => c.fake));
      ok(h.found === 1, '멎은 동안에도 가짜는 찾아냄 ' + h.found);
    }
    // 6-3. 다시 감기려던 참에 가짜를 찾으면 그 휘두름은 거두어지고, 새로 멎은 시간의 끝에 다시 예고한다
    {
      const h = enter(6);
      step(30, () => calm(h));
      dancerStop(h, 2.5);
      while (!h.rw) step(1, () => calm(h));
      step(12, () => calm(h));
      const had = G.warns.filter(w => w.sb === h.boss).length;
      dancerStop(h, DN.found);
      ok(had === 1 && !G.warns.some(w => w.sb === h.boss) && !h.rw, `휘두름이 남음 ${had} → ${G.warns.filter(w => w.sb === h.boss).length}`);
      let again = 0;
      step(60 * 3.2, () => {
        calm(h);
        if (G.warns.some(w => w.sb === h.boss)) again++;
      });
      ok(again > 30, '새로 멎은 시간의 끝에 다시 예고함 ' + again);
    }
    // 6-4. 궁극 오의(때가 되면 저절로)는 맞지 않는 보스에게 헛되이 쓰지 않고 음악이 멎기를 기다린다
    for (const kind of ['ult', 'psUlt']) {
      const h = enter(6, 'professor', true), c0 = castUlt;
      let at = null;
      if (kind === 'ult') G.ult = {t: 0};
      else (G.ult = null), (G.psUlt = {t: 0});
      castUlt = () => (at = at || {mus: h.mus, t: h.t});
      step(60 * 11, () => {
        calm(h);
        for (const c of h.C) c.p = 0;
        G.P.x = 150;
        G.P.y = -200;
      });
      castUlt = c0;
      ok(at && !at.mus, `${kind}: 궁극 오의를 쓴 때 ${JSON.stringify(at)}`);
    }
    // 7. 쓰러뜨리면 이긴다. 시간이 다 되면 밀려난다
    { const h = enter(8); h.boss.inv = false; sideLose(h.boss, 2); ok(h.done === 'win', '쓰러뜨리면 이김'); step(200); ok(modal === 'bless' && !G.hid, '별자리의 가호 ' + modal); show(null); }
    { const h = enter(8); step(60 * 61, () => { if (h.done) return; calm(h); h.boss.hp = h.boss.maxHp; G.P.x = 150; G.P.y = -200; }); ok(h.done === 'lose', '시간이 다 되면 밀려남 ' + h.done); }
    // 8. 가짜를 찾는 사람이 모르고 도는 사람보다 빨리 이긴다. 가만히 선 사람은 진다
    { const play = (f, seed) => { const h = enter(seed, 'professor', true, 60); for (let i = 0; i < 3; i++) grantTier(1, null); for (const w of G.weapons) w.lv = 5; recompute(); spReset(); G.P.hp = G.P.maxHp; let t = 0; step(60 * 61, () => { if (!h.done) { t = h.t; f(h); } }); return [h.done, +t.toFixed(1), h.found]; }, L = [1, 2, 3, 4].map(s => play(h => spBall(h, 0.35, 6), s)), N = [1, 2, 3, 4].map(s => play(h => spBall(h, 0.35, 6, false), s)), S = [1, 2].map(s => play(() => { joy = null; }, s)), win = Q => Q.filter(r => r[0] === 'win'), tm = Q => Q.reduce((a, r) => a + (r[0] === 'win' ? r[1] : 62), 0) / Q.length; ok(win(L).length === 4 && tm(L) < tm(N) - 6, '찾는 사람 ' + JSON.stringify(L) + ' · 모르는 사람 ' + JSON.stringify(N)); ok(!win(S).length, '가만히 선 사람 ' + JSON.stringify(S)); if (process.env.SHOW) console.log(JSON.stringify({L, N, S})); }
  }
  if (fails.length) { console.log('FAIL side_dancer (' + fails.length + ')\n  ' + [...new Set(fails)].slice(0, 30).join('\n  ')); process.exitCode = 1; } else console.log('PASS side_dancer');
}
