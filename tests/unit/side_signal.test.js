// v0.78 유령 열차의 신호수: 15초까지는 v0.77 그대로, 그 뒤로 굴이 둘(막힌 쪽의 등만 흔들림), 벽에 부딪히면 12%, 공격 셋, 버텨도 쓰러뜨려도 이김
// @include tests/lib/dodge_bot.js
// @include tests/lib/side_player.js
{
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  meta.set.story = false; meta.set.shake = false;
  const set = (seed = 7, hero = 'professor', keep, diff = 'normal') => { newGame(hero, null, 0, diff, 'normal', seed); show(null); G.queue.length = 0; if (!keep) G.weapons.length = 0; G.stage = 2; G.bossDone = true; G.st = 120; G.P.regen = 0; G.P.shieldCd = 0; G.eliteT = 1e9; };
  const enter = (seed, hero, keep, dps, diff) => { set(seed, hero, keep, diff); G.bossDps = dps || 60; hidStart('train', () => { G._next = 1; }); G.P.iframe = 0; return G.hid; };
  const step = (n = 1, f) => { for (let i = 0; i < n && G.hid; i++) { if (f) f(i); G.queue.length = 0; if (modal) show(null); update(1 / 60); } };
  // 15초까지의 굴다리와 졸개를 적은 글. v0.77의 파일에 이 시험을 돌려(SIGN=1) 뽑은 값과 견준다
  const sign = seed => { const h = enter(seed), L = []; let n = 0; step(60 * 14.8, i => { G.P.iframe = 9; G.P.hp = G.P.maxHp; G.P.x = Math.sin(i / 50) * 70; G.P.y = Math.cos(i / 70) * 60; if (h.bridges.length > n) L.push([i, h.bridges[h.bridges.length - 1].gap.toFixed(2)].join(':')); n = h.bridges.length; }); return `${L.join(' ')} | ${G.enemies.length} ${G.enemies.reduce((a, e) => a + e.x + e.y * 2, 0).toFixed(1)}`; };
  const V77 = {5: '151:-38.44 590:22.33 | 12 290.1', 6: '151:69.44 590:-31.23 | 10 -262.6'};
  if (process.env.SIGN) console.log(JSON.stringify({5: sign(5), 6: sign(6)}));
  else {
    for (const s of [5, 6]) ok(sign(s) === V77[s], `15초까지는 v0.77 그대로: ${sign(s)} (v0.77 ${V77[s]})`);
    if (typeof HB2 === 'undefined' || !EN.signal || HID.train.boss !== 'signal') ok(false, '신호수(HB2 · EN.signal · HID.train.boss)');
    else {
      // 15초에 내려선다. calm은 졸개를 치우고 공격을 막는다
      const calm = h => { h.sp = 1e9; G.enemies = G.enemies.filter(e => e.boss); if (h.boss) h.boss.cd = 1e9; };
      const land = (seed, hero, keep, dps, diff) => { const h = enter(seed, hero, keep, dps, diff); step(60 * 15.3, () => { G.P.iframe = 9; G.P.hp = G.P.maxHp; h.sp = 1e9; G.P.x = 0; G.P.y = 60; }); return h; };
      { const h = enter(); step(60 * 14.9, () => { G.P.iframe = 9; G.P.hp = G.P.maxHp; }); ok(!h.boss && !G.enemies.some(e => e.side), '15초 전에는 신호수가 없음'); step(24, () => { G.P.iframe = 9; }); ok(h.boss && h.boss.side === 'signal' && G.enemies.includes(h.boss) && Math.abs(h.boss.x) <= HID.train.hw, '15초에 지붕으로 내려섬'); ok(h.boss && Math.hypot(h.boss.x - G.P.x, h.boss.y - G.P.y) > 60, '내 코앞에 내려서지 않음'); ok(/등/.test(HID.train.hud(h)) && HID.train.hud(h) !== HID.train.tip, '할 일이 바뀜 ' + HID.train.hud(h)); }
      // 굴이 둘. 뚫린 쪽만 지나감. 어느 쪽이 뚫리는지는 고르지 않고 섞임. 읽을 시간 2.6초
      { const S = {[-1]: 0, 1: 0}; let least = 9, lamps = [];
        for (const seed of [1, 2, 3, 4]) { const h = land(seed), P = G.P; let at = null, was = null; step(60 * 43, () => { calm(h); P.iframe = 9; P.hp = P.maxHp; P.x = 0; P.y = 60; h.boss.x = 0; h.boss.y = -140;
          const L = trainLamps(h), w = h.bridges.find(q => q.two && !q.past); if (h.t < 57.5 && (h.sg || w) && at === null) at = h.t; if (w && !was) { S[w.open]++; lamps.push([w.open, L]); } if (was && was.past) { least = Math.min(least, h.t - at); at = null; was = null; } if (w) was = w;
          if (h.sg || w) { const o = (h.sg || w).open; ok(L.length === 2 && L.filter(q => q.sw).length === 1 && L.find(q => q.sw).x === -o * HB2.x && L.find(q => !q.sw).x === o * HB2.x, '등은 둘, 막힌 쪽만 흔들림 ' + JSON.stringify(L)); } else ok(!L.length, '굴다리가 없으면 등도 없음'); }); }
        ok(S[-1] > 5 && S[1] > 5, '뚫린 쪽이 섞임 ' + JSON.stringify(S)); ok(least >= 2.55, '등이 보이고 닿기까지 ' + least.toFixed(2) + '초'); ok(HB2.x + HB2.gap <= 74, '가운데에 서면 두 굴이 휴대폰 화면(201칸)에 함께 보임'); if (process.env.SHOW) console.log('읽을 시간', least, S); }
      { const hit = x => { const h = land(3), P = G.P; let r = null; step(60 * 14, () => { calm(h); h.boss.x = 0; h.boss.y = 150; if (r !== null) return; const w = h.bridges.find(q => q.two); if (!w) { P.iframe = 0; P.hp = P.maxHp; } P.y = 60; if (w) { P.x = typeof x === 'number' ? x : x(w.open); if (w.past) r = (P.maxHp - P.hp) / P.maxHp; } }); return r; };
        ok(hit(o => o * 46) === 0 && hit(o => o * 46 + 22) === 0, '뚫린 굴에 서면 안 다침'); ok(Math.abs(hit(o => -o * 46) - 0.2) < 0.01 && Math.abs(hit(0) - 0.2) < 0.01, '막힌 굴과 가운데는 20% ' + [hit(o => -o * 46), hit(0)]); }
      // 신호수도 벽에 부딪히면 12%를 잃고 비틀거린다. 뚫린 굴에 있으면 멀쩡. 졸개는 예전처럼 사라진다
      { const wall = (x, mob) => { const h = land(4), e = h.boss; let w0 = null, r = null; step(60 * 12, () => { calm(h); if (r) return; G.P.iframe = 9; G.P.x = 0; G.P.y = 120; const w = h.bridges.find(q => q.two); if (!w) return; if (w0 === null) { w0 = e.hp; if (mob) { r = null; } } e.x = x(w.open); e.y = 0; if (w.y > 20) r = {lost: (w0 - e.hp) / e.maxHp, stun: e.stun || 0}; }); return r; };
        const a = wall(o => -o * 46), c = wall(o => o * 46); ok(a && Math.abs(a.lost - 0.12) < 0.005 && a.stun > 0.6, '막힌 벽에 부딪히면 12%와 비틀거림 ' + JSON.stringify(a)); ok(c && c.lost < 0.001 && !c.stun, '뚫린 굴이면 멀쩡 ' + JSON.stringify(c));
        const h = land(4), e = h.boss; calm(h); e.stun = 1.2; e.cd = 0; const x0 = e.x, y0 = e.y; G.warns = []; step(40, () => { h.sp = h.bt = 1e9; G.P.iframe = 9; G.P.x = 0; G.P.y = 120; }); ok(Math.hypot(e.x - x0, e.y - y0) < 1 && !G.warns.length, '비틀거리는 동안 걷지도 치지도 않음'); step(150, () => { h.sp = h.bt = 1e9; G.P.iframe = 9; G.P.x = 0; G.P.y = 120; }); ok(Math.hypot(e.x - x0, e.y - y0) > 2 || G.warns.length || e.at > 0, '그 뒤로 다시 움직임'); }
      // 공격 셋: 예고 0.7초 넘게, 난이도마다 1 · 2 · 3번. 급행의 띠는 굴다리와 겹치지 않고, 언제나 지붕의 셋째 몫은 비어 있다
      for (const [diff, n] of [['easy', 1], ['normal', 2], ['hard', 3]]) { const h = land(5, 'professor', false, 60, diff), e = h.boss, w0 = warn, b0 = ebul, s0 = signalWall, A = [], P = G.P; signalWall = () => {}; // 벽에 부딪혀 끊기는 것은 위에서 봤다
         let cur = null, near = 9, full = 0, cross = []; warn = o => { if (o.sb === e) { A.push([e.turn, o]); o._t0 = h.t; } w0(o); }; let shot = 0; const N = []; ebul = (...q) => { shot++; b0(...q); };
        step(60 * 44, () => { h.sp = 1e9; e.hp = e.maxHp; G.enemies = G.enemies.filter(q => q.boss); P.iframe = 9; P.hp = P.maxHp; P.x = Math.sin(h.t) * 50; P.y = 60; if (shot) N.push(shot); shot = 0; const band = new Set(G.warns.filter(w => w.kind === 'line' && w.w > 60).map(w => w.x)); if (band.size > 2) full++; for (const w of h.bridges) if (!w.past && w.y + w.v / 60 > P.y + 6) cross.push(h.t); });
        warn = w0; ebul = b0; signalWall = s0; const of = k => A.filter(q => q[0] === k).map(q => q[1]), band = of(1).filter(w => w.kind === 'line'), lan = of(0), bell = N.filter(q => q >= 6);
        ok(A.length > 8 && Math.min(...A.map(q => q[1].t)) >= 0.7, `${diff}: 예고 ${Math.min(...A.map(q => q[1].t))}`); ok(band.length >= n && !full, `${diff}: 급행의 띠 ${band.length} · 셋을 함께 덮은 순간 ${full}`); for (const w of band) for (const c of cross) near = Math.min(near, c < w._t0 ? 9 : c - w._t0 - w.t); ok(near > 0, `${diff}: 띠가 덮는 동안 굴다리가 닿지 않음 ${near.toFixed(2)}`);
        const turns = k => { let c = 0, last = -9; for (const q of A) if (q[0] === k) { if (q[1]._t0 - last > 1.6) c++; last = q[1]._t0; } return c; }; ok(Math.abs(lan.length / turns(0) - n) < 0.35, `${diff}: 등불 ${lan.length} / ${turns(0)}`); ok(bell.length && bell.every(q => q === [8, 10, 12][n - 1]), `${diff}: 종소리 ${bell}`); }
      // 버티면 이기고(가호), 쓰러뜨리면 일찍 이긴다. 등만 남는다
      { const h = land(6); step(60 * 46, () => { if (h.done) return; h.sp = 1e9; G.P.iframe = 9; G.P.hp = G.P.maxHp; }); ok(h.done === 'win' && h.t >= 60, '1분을 버티면 이김 ' + h.done + ' ' + h.t.toFixed(1)); }
      { const h = land(6), e = h.boss, c = G.coins; sideLose(e, 2); ok(h.done === 'win' && h.D && h.D.length === 1, '쓰러뜨리면 바로 이기고 등이 남음'); step(200); ok(modal === 'bless' && !G.hid, '별자리의 가호 ' + modal); show(null); }
      // 급행: 지붕 어디에 서 있어도, 가장 느린 퇴마사라도 0.3초 뒤에 알아채고 뛰면 피한다(검토: 가장자리에서는 바로 뛰어도 늦었다)
      for (const hero of ['gravedigger', 'professor', 'acrobat'])
        for (const diff of ['easy', 'normal', 'hard'])
          for (const x0 of [116, 100, 80, 50, -116, -90]) {
            const h = land(5, hero, false, 60, diff), e = h.boss, P = G.P, seen = new Map();
            calm(h);
            G.warns.length = 0;
            P.x = x0;
            P.y = 60;
            P.hp = P.maxHp;
            P.iframe = 0;
            e.x = 0;
            e.y = -140;
            SG_ACT[1](h, e);
            let low = 1;
            step(60 * 5, () => {
              calm(h);
              h.bt = 9;
              h.bridges.length = 0;
              e.x = 0;
              e.y = -140;
              for (const w of G.warns) if (!seen.has(w)) seen.set(w, G.time);
              const L = [...seen].filter(([w, t]) => G.warns.includes(w) && G.time - t >= 0.3).map(([w]) => w.x), free = x => L.every(c => Math.abs(x - c) > 38 + 6);
              let to = P.x;
              for (let d = 0; d < 240 && !free(to); d++) to = clamp(P.x + (d & 1 ? 1 : -1) * (d >> 1), -116, 116);
              joy = Math.abs(to - P.x) > 0.6 ? {active: true, ox: 0, oy: 0, x: Math.sign(to - P.x) * 30, y: 0} : null;
              low = Math.min(low, P.hp / P.maxHp);
            });
            joy = null;
            ok(low === 1, `${hero} ${diff}: ${x0}에 서서 0.3초 뒤에 뛰어도 급행에 맞음`);
          }
      // 버티면 이기는 방이라, 1분이 차는 바로 그 걸음에 쓰러져도 이긴 것이다(v0.77과 같다)
      { const h = land(6); calm(h); h.t = HID_T - 1 / 120; h.bt = 99; G.P.hp = 0.001; G.P.iframe = 0; const s0 = HID.train.step; HID.train.step = (q, dt) => { s0(q, dt); hidHurt(0.5); }; step(3); HID.train.step = s0; ok(h.done === 'win', '1분이 차는 걸음에 쓰러짐: ' + h.done); }
      // 등을 읽는 사람은 이기고, 가만히 선 사람은 진다
      { const play = (f, seed) => { const h = enter(seed, 'professor', true, 60); spReset(); G.P.hp = G.P.maxHp; let t = 0; step(60 * 61, () => { if (!h.done) { t = h.t; f(h); } }); return [h.done, +t.toFixed(1), Math.round(100 * G.P.hp / G.P.maxHp)]; }, L = [1, 2, 3, 4].map(s => play(h => spTrain(h, 0.35, 6), s)), S = [1, 2, 3, 4].map(s => play(() => { joy = null; }, s)); ok(L.filter(r => r[0] === 'win').length >= 3, '읽는 사람 ' + JSON.stringify(L)); ok(S.filter(r => r[0] === 'lose').length >= 3, '가만히 선 사람 ' + JSON.stringify(S)); if (process.env.SHOW) console.log(JSON.stringify({L, S})); }
    }
    if (fails.length) { console.log('FAIL side_signal (' + fails.length + ')\n  ' + [...new Set(fails)].slice(0, 30).join('\n  ')); process.exitCode = 1; } else console.log('PASS side_signal');
  }
}
