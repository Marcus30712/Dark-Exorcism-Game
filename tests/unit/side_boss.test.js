// v0.77 곁가지 막의 보스가 함께 쓰는 규칙(09f_side_boss.js): 체력 · 한도 · 막대 · 쓰러짐. 시험용 가짜 방 zz와 가짜 보스 zzb로 틀만 본다
{
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  meta.set.story = false; meta.set.shake = false;
  if (typeof sideDef !== 'function' || typeof sideSpawn !== 'function' || typeof sideHp !== 'function' || typeof sideLose !== 'function') ok(false, '함수 sideDef · sideSpawn · sideHp · sideLose');
  else {
    const art = [ESPR.dokkaebi, ESPR.dokkaebi];
    sideDef('zzb', {n: '시험 보스', st: 2, d: '.', src: '.', spd: 30, r: 11}, art);
    let V = () => [0, 0], onStep = null;
    HID.zz = {n: '시험 방', g: 'Z', at: 1, bgm: 'h01', d: '.', lede: '.', win: '이김', hw: 120, hh: 160, end: 'lose', start(h) { h.boss = sideSpawn('zzb', 60, 0, 24); }, step(h, dt) { if (onStep) onStep(h, dt); }, ground() {}, hud: () => '시험', foe: (h, e, dt) => V(h, e, dt)};
    const set = (hero = 'professor', st = 1) => { newGame(hero, null, 0, 'normal', 'normal', 7); show(null); G.queue.length = 0; G.weapons.length = 0; G.stage = st; G.bossDone = true; G.st = 120; G.P.regen = 0; G.P.crit = 0; G.P.iframe = 0; };
    const enter = (hero, st) => { set(hero, st); hidStart('zz', () => { G._next = 1; }); return G.hid.boss; };
    const step = (n = 1) => { for (let i = 0; i < n; i++) update(1 / 60); };

    // 1. 체력: 막 보스를 쓰러뜨릴 때 낸 피해로
    { const H = []; for (const sec of [2, 30, 180]) { set(); G.bossDone = false; spawnBoss(STAGES[1].boss); const e = G.boss; ok(e.t0 !== undefined, '막 보스가 나온 때를 적음'); e.hp = 0; G.time = e.t0 + sec; kill(e); H.push(sideHp(24)); ok(G.bossDps > 0, '막 보스의 초당 값 ' + G.bossDps); }
      const low = BOSS_HP[1] * 0.12 * G.mods.bossHp; ok(H[0] > H[1] && H[1] > H[2] && H.every(h => h >= low - 1e-6), `2초 · 30초 · 180초에 쓰러뜨린 뒤 ${H.map(Math.round)} (적어도 ${low})`); ok(H[0] <= H[2] * 8.01, '가장 센 사람과 약한 사람의 차이는 여덟 배까지 ' + (H[0] / H[2]).toFixed(1)); }
    // 막 보스 기록이 없어도(이어 하기 등) 0이 아님
    { set(); G.bossDps = undefined; ok(sideHp(24) >= BOSS_HP[1] * 0.12 && isFinite(sideHp(24)), '기록이 없을 때 ' + sideHp(24)); }

    // 2. 한 번 맞을 때 적어도 0.5%, 1초에 7%까지, 장치는 한도 밖
    { const e = enter(); e.hp = e.maxHp = 10000; e.tub = 1e9; hurt(e, 1, 0, 0, 0, true); ok(10000 - e.hp >= 44 && 10000 - e.hp <= 56, '약하게 맞아도 0.5% ' + (10000 - e.hp)); }
    { const e = enter(); e.hp = e.maxHp = 10000; e.tub = 0; for (let i = 0; i < 61; i++) { hurt(e, 1e9, 0, 0, 0, true); G.time += 1 / 60; } ok(Math.abs(10000 - e.hp - 700) <= 8, '1초에 7%까지 ' + (10000 - e.hp)); const h = e.hp; sideLose(e, 0.18); sideLose(e, 0.18); ok(Math.abs(h - e.hp - 3600) < 2, '장치 두 번은 36% ' + (h - e.hp)); ok(!e.dead, '아직 살아 있음'); }
    // 2-2. 한도는 통처럼 차오른다: 쉴 새 없이 때리든 드문드문 크게 때리든 같은 시간에 같은 만큼. 체력이 아주 적어도 잘려 나가지 않는다(약한 퇴마사가 손해 보지 않게)
    { const lose = (every, max, cap, sec = 24) => { const e = enter(); e.hp = e.maxHp = max; e.cap = cap; e.tub = undefined; const t0 = G.time; G.hid.t = 1; let n = 0; for (let i = 0; i < sec * 60; i++) { G.time = t0 + i / 60; if (i % every === 0) hurt(e, 1e9, 0, 0, 0, true); } return (max - e.hp) / max / sec; };
      const a = lose(1, 1e6, 0.03), b2 = lose(45, 1e6, 0.03), c = lose(105, 1e6, 0.03), d = lose(20, 111, 0.03); for (const [n, v] of [['쉴 새 없이', a], ['0.75초마다', b2], ['1.75초마다', c], ['체력이 111일 때', d]]) ok(Math.abs(v - 0.03) < 0.0025, `${n}: 1초에 ${(v * 100).toFixed(2)}% (3%여야 함)`);
      const e = enter(); e.hp = e.maxHp = 1e6; e.cap = 0.03; e.tub = undefined; G.hid.t = 1; hurt(e, 1e9, 0, 0, 0, true); G.time += 30; const w = e.hp; hurt(e, 1e9, 0, 0, 0, true); ok(w - e.hp <= 1e6 * 0.0601, '오래 쉬었다 때려도 2초 치까지 ' + ((w - e.hp) / 1e6).toFixed(3)); }
    // 3. 20초가 지나면 받는 피해가 커짐
    { const e = enter(); const hit = t => { e.hp = e.maxHp = 1e6; G.hid.t = t; let s = 0; for (let i = 0; i < 40; i++) { const h = e.hp; e.tub = 1e9; hurt(e, 8000, 0, 0, 0, true); s += h - e.hp; } return s / 40; }; const a = hit(10), b2 = hit(20), c = hit(40); ok(Math.abs(b2 / a - 1) < 0.1 && Math.abs(c / a - 3) < 0.3, `10초 ${a | 0} · 20초 ${b2 | 0} · 40초 ${c | 0} (세 배)`); }

    // 4. 쓰러짐: 방을 이길 뿐, 막이 끝나거나 상자가 떨어지지 않음
    { const e = enter(), n = G.items.length, rs = JSON.stringify([G.rs.mids, G.rs.boss_zzb, G.rs.elites]); G.dawnT = undefined; sideLose(e, 2); ok(e.dead && G.hid.done === 'win', '쓰러뜨리면 이김 ' + G.hid.done); ok(G.items.length === n && G.boss === null && JSON.stringify([G.rs.mids, G.rs.boss_zzb, G.rs.elites]) === rs && G.clearT === undefined, '상자 · 막 보스의 기록 · 막 끝 없음'); ok(G.rs.seen.zzb && G.rs.seen.zzb.k === 1, '도감에 쓰러뜨린 수'); step(200); ok(!G.hid && G._next === 1, '문을 나와 가던 길로'); ok(!G.enemies.length && !G.ebul.length && !(G.warns || []).length && !(G.ezones || []).length, '나온 뒤 남은 것이 없음'); }
    // 5. 보스의 약속: 얼지 않고 밀리지 않고, 멀어져도 자리를 옮기지 않음. 방 밖으로 나가지 않음
    { const e = enter(); G.P.frzCh = 1; for (let i = 0; i < 20; i++) hurt(e, 1, 200, -300, 0); ok(!e.frz && !e.kx && !e.ky, '얼음 ' + e.frz + ' · 밀림 ' + e.kx); G.P.frzCh = 0; e.hp = e.maxHp = 1e9; G.P.x = -118; G.P.y = -158; e.x = 118; e.y = 158; const w0 = W, h0 = H; W = 60; H = 60; G.P.iframe = 9; step(30); W = w0; H = h0; ok(Math.hypot(e.x - 118, e.y - 158) < 1, '멀어져도 제자리 ' + [e.x | 0, e.y | 0]); V = () => [900, 900]; step(20); ok(e.x <= 120 && e.y <= 160, '방 밖으로 나가지 않음 ' + [e.x | 0, e.y | 0]); V = () => [0, 0]; }
    // 6. 막대: 이름과 체력
    { const e = enter(); e.hp = e.maxHp * 0.25; hud(); ok($('#bossbar').hidden === false && $('#bossname').textContent === '시험 보스' && $('#bossfill').style.width === '25%', '보스 막대 ' + [$('#bossbar').hidden, $('#bossname').textContent, $('#bossfill').style.width]); hidEnd(false); hud(); ok($('#bossbar').hidden === true, '끝나면 막대도 사라짐'); }
    // 7. 먼저 이긴 것이 이긴 것
    { const e = enter(); G.P.hp = 1; G.P.iframe = 0; G.P.shieldCd = 0; damagePlayer(500); ok(G.hid.done === null && G.hid.out && G.P.hp > 0, '쓰러진 걸음이 끝날 때까지 기다림 ' + G.hid.done); sideLose(e, 2); step(); ok(G.hid.done === 'win', '같은 걸음에 함께 쓰러지면 이김 ' + G.hid.done); }
    { enter(); G.P.hp = 1; G.P.iframe = 0; G.P.shieldCd = 0; damagePlayer(500); step(2); ok(G.hid.done === 'lose' && !G.over, '나만 쓰러지면 밀려남 ' + G.hid.done); }
    { const e = enter(); G.hid.t = HID_T - 1 / 60; onStep = null; V = (h, q) => (h.t >= HID_T - 1e-9 && !q.dead && sideLose(q, 2), [0, 0]); step(2); ok(G.hid.done === 'win', '시간이 끝나는 걸음에 쓰러뜨리면 이김 ' + G.hid.done); V = () => [0, 0]; void e; }
    { enter(); G.P.iframe = 99; G.hid.t = HID_T - 0.5; step(40); ok(G.hid.done === 'lose', '시간이 다 되면 밀려남 ' + G.hid.done); }
    // 8. 궁극 오의 여섯과 성좌의 부름을 써도 막이 끝나거나 멈추지 않음
    for (const hero in CHARS) { const e = enter(hero, 4); e.hp = e.maxHp = 1e7; G.P.iframe = 99; const h0 = e.hp; castUlt(); step(120); ok(G.hid && G.hid.done === null && !G.over && G.stage === 4 && G.boss === null, hero + '의 궁극 오의 뒤'); ok(e.hp >= h0 * (1 - 0.07 * 3.2), hero + '의 궁극 오의도 한도 안 ' + (1 - e.hp / h0).toFixed(3)); }
    { const e = enter(); e.hp = e.maxHp = 1e7; G.P.iframe = 99; G.call = 100; castCall(); step(120); ok(G.hid && G.hid.done === null, '성좌의 부름 뒤'); }
    // 8-2. 쉴 새 없이 맞아도 모습이 보인다: 하얗게 번쩍이는 것은 넷에 하나까지. 장치로 크게 깎일 때는 늘 번쩍인다
    { const e = enter(); e.hp = e.maxHp = 1e7; let on = 0, n = 0; for (let i = 0; i < 240; i++) { for (let q = 0; q < 3; q++) hurt(e, 50, 0, 0, 0, true); e.flash -= 1 / 60; G.time += 1 / 60; n++; if (e.flash > 0) on++; } ok(on > 5 && on / n <= 0.25, `하얗게 보이는 몫 ${(on / n).toFixed(2)}`); e.flash = 0; sideLose(e, 0.01); ok(e.flash > 0.1, '장치로 깎이면 번쩍임'); }
    // 9. 앞 방에서 사라진 보스를 뒤늦게 때려도(겨눈 것을 붙들고 있는 넋 · 표식이 있다) 다음 방이 끝나지 않음
    { newGame('doctor', null, 0, 'normal', 'normal', 7); show(null); G.queue.length = 0; G.stage = 8; G.bossDone = true; hidStart('village', () => {}); const old = G.enemies.filter(e => e.side); villageLose(G.hid, 2); ok(G.hid.done === 'win' && old.length === 2 && old.every(e => e.dead), '방이 끝나면 쌍둥이 둘 다 쓰러진 것'); for (let i = 0; i < 300 && G.hid; i++) { G.queue.length = 0; if (modal) show(null); update(1 / 60); } hidStart('village', () => {}); for (const e of old) hurt(e, 1e9, 0, 0, 0, true); ok(G.hid.done === null, '사라진 쌍둥이를 때렸더니 다음 방이 끝남 ' + G.hid.done); G.hid = null; }
    // 10. 데려온 것(갈까마귀 · 사냥개 …)이 나와 함께 들어오고 함께 나간다: 걸어서 따라오게 두면 보스와 싸우는 처음 몇 초를 혼자 싸운다
    { newGame('hunter', null, 0, 'normal', 'normal', 7); show(null); G.queue.length = 0; G.stage = 0; G.bossDone = true; addWeapon('raven'); G.weapons[G.weapons.length - 1].lv = 5; recompute(); const P = G.P; P.x = 1500; P.y = -900; for (let i = 0; i < 240 && !G.spirits.length; i++) { P.hp = P.maxHp; G.queue.length = 0; if (modal) show(null); update(1 / 60); } for (const s of G.spirits) { s.x = P.x + 20; s.y = P.y; } const far = () => Math.max(0, ...G.spirits.map(s => Math.hypot(s.x - P.x, s.y - P.y))); ok(G.spirits.length > 0, '시험의 앞뒤: 갈까마귀가 없음'); hidStart('zz', () => {}); ok(far() < 60, '들어갈 때 데려온 것과의 거리 ' + far().toFixed(0)); G.hid.done = 'lose'; G.hid.dt = 0; hidLeave(); ok(P.x === 1500 && far() < 60, '나올 때 데려온 것과의 거리 ' + far().toFixed(0)); }
    // 11. 궁극 오의가 방에서도 저절로 펼쳐진다(보스가 있는 방만. 처음 세 방은 예전 그대로). 이긴 뒤에는 멈춘다
    { const cast0 = castUlt; let n = 0; castUlt = () => { n++; }; for (const how of ['ult', 'psUlt']) { const e = enter('professor', 4); e.hp = e.maxHp = 1e9; e.cap = 0; G.P.iframe = 99; G.ult = G.psUlt = null; G[how] = {t: 0.5}; n = 0; step(60); ok(n === 1, `${how === 'ult' ? '깨친 뒤' : '비전'}: 방에서 펼친 수 ${n}`); G[how].t = 0.2; G.hid.done = 'win'; G.hid.dt = 9; n = 0; step(40); ok(n === 0, '이긴 뒤에도 펼침 ' + n); G.hid = null; } castUlt = cast0; }
    // 12. 화면 밖의 방 보스도 가장자리 화살표가 가리킨다. 숨어 있을 때는 아니다
    { const a0 = edgeArrow, L = []; edgeArrow = (x, y) => L.push([x, y]); const e = enter(), saw = () => ((L.length = 0), render(), L.filter(q => q[0] === e.x && q[1] === e.y).length); G.P.x = 0; G.P.y = 0; e.x = 10; e.y = -420; ok(saw() === 1, '화살표 ' + saw()); e.hidden = true; ok(saw() === 0, '숨은 보스를 가리킴'); edgeArrow = a0; G.hid = null; }
    // 13. 지거나 이기는 동안(체력이 1이어도) 조력자를 부르지 않는다: 부르면 회복은 버려지고 기다리는 시간만 다음 막으로 넘어간다. 싸우는 동안에는 부른다
    { const s0 = summonJW; let n = 0; summonJW = () => { n++; }; const e = enter(); G.jw.cd20 = G.jw.cd50 = 0; G.P.shieldCd = 0; G.P.revive = 0; G.P.iframe = 0; G.P.hp = 1; damagePlayer(1e9); step(60); ok(G.hid && G.hid.done === 'lose' && n === 0 && G.jw.cd20 <= 0, `밀려나는 동안 조력자를 부름 ${n}`); G.hid = null; const e2 = enter(); G.jw.cd20 = G.jw.cd50 = 0; G.P.hp = G.P.maxHp * 0.15; G.P.iframe = 99; n = 0; step(3); ok(n >= 1, '싸우는 동안의 조력자 ' + n); summonJW = s0; G.hid = null; }
    // 14. 방 보스를 쓰러뜨려도 성좌의 부름은 차지 않는다(상은 설계서의 표뿐)
    { const e = enter(); G.call = 10; G.P.iframe = 99; sideLose(e, 2); ok(G.hid.done === 'win' && Math.abs(G.call - 10) < 0.5, '성좌의 부름 ' + G.call); G.hid = null; }
    delete HID.zz; delete EN.zzb; DOGAM_IDS.splice(DOGAM_IDS.indexOf('zzb'), 1);
  }
  if (fails.length) { console.log('FAIL side_boss (' + fails.length + ')\n  ' + fails.slice(0, 30).join('\n  ')); process.exitCode = 1; } else console.log('PASS side_boss');
}
