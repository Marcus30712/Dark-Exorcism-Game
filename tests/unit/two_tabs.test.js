// v0.81 게임을 탭 두 개에 열어 두어도 진행이 지워지지 않는다: 다른 탭이 저장한 것을 먼저 받아 온 뒤에 적는다.
// (고치기 전: 옛 탭에서 설정 하나만 바꿔도, 그 탭이 열릴 때의 진행으로 새 탭의 실링과 기록을 덮었다)
// 「다른 탭」은 저장 칸을 직접 고쳐서 흉내 낸다. 진짜 탭 둘은 tests/browser/two_tabs.py
// @include tests/lib/tale_helpers.js
{
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); }, eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + ': ' + JSON.stringify(a) + ' (기대 ' + JSON.stringify(b) + ')');
  const saved = () => JSON.parse(localStorage.getItem(SAVE_KEY));
  const other = f => { const s = saved(); f(s); localStorage.setItem(SAVE_KEY, JSON.stringify(s)); };
  const fire = (t, e = {}) => { for (const f of __ev[t] || []) f(Object.assign({key: null, pointerId: 77, preventDefault() {}, target: {closest: () => null}}, e)); };
  const flip = id => { const on = !$(id).checked; $(id).checked = on; $(id).onchange({target: {checked: on}}); };
  const won = s => { s.coins += 1270; s.stats.kills = (s.stats.kills || 0) + 900; s.unl.push('w:zz_test'); s.hub.runs++; s.arch.runs.unshift({t: 1, cid: 'hunter', w: [], p: {}}); };
  meta.set.story = false;
  meta.ending = {seen: true, epi: Object.keys(CHARS)};
  show('title');
  saveMeta();

  // ① 다른 탭이 한 판을 끝낸 뒤 이 탭으로 돌아와 설정 하나를 바꾼다. 아래 길 가운데 하나만 있어도 된다(「화면 가림이 걷힘」은 two_tabs.py가 본다)
  for (const [name, back] of [
    ['다른 탭이 저장했다는 알림', () => fire('storage', {key: SAVE_KEY})],
    ['창에 초점이 돌아옴', () => fire('focus')],
    ['화면이 다시 보임', () => fire('pageshow')],
    ['알림 없이 바로 누름', () => fire('pointerdown')],
    ['알림 없이 글쇠를 누름', () => fire('keydown', {code: 'KeyQ', key: 'q'})]
  ]) {
    openSettings('title');
    const c = meta.coins, k = meta.stats.kills || 0, r = meta.hub.runs, n = meta.arch.runs.length, sh = meta.set.shake;
    other(won);
    back();
    flip('#setShake');
    const s = saved();
    eq([s.coins - c, s.stats.kills - k, s.hub.runs - r, s.arch.runs.length - n], [1270, 900, 1, 1], '① ' + name + ': 다른 탭의 실링 · 처치 · 출정 수 · 일지가 남음');
    ok(s.unl.includes('w:zz_test'), '① ' + name + ': 다른 탭에서 연 것이 남음');
    ok(s.set.shake === !sh, '① ' + name + ': 이 탭에서 바꾼 설정도 적힘');
    meta.unl = meta.unl.filter(x => x !== 'w:zz_test');
    saveMeta();
  }

  // ② 보고 있던 창의 글도 새 진행으로 바뀐다
  show('title'); renderTitle(); other(s => { s.coins = 4321; }); fire('storage', {key: SAVE_KEY});
  ok(/4321실링/.test($('#titleCoins').textContent), '② 시작 화면의 실링 ' + $('#titleCoins').textContent);
  shopTab = 'c'; renderShop(); show('shop'); other(s => { s.coins = 77; }); fire('storage', {key: SAVE_KEY});
  ok(/77실링/.test($('#shopCoins').textContent), '② 수련장의 실링 ' + $('#shopCoins').textContent);
  ok(!upBuy('revive') && meta.coins === 77, '② 이미 써 버린 실링으로 또 사지 못함');
  openHub(); other(s => { s.hub.mak = 33; }); fire('storage', {key: SAVE_KEY}); ok(/33병/.test($('#hubCoins').innerHTML), '② 클럽의 브랜디 ' + $('#hubCoins').innerHTML);
  openArch('title'); other(s => { s.arch.runs = [1, 2, 3].map(t => ({t, cid: 'professor', mode: 'normal', diff: 'normal', stage: 0, loop: 0, kills: t, lvl: 1, time: 60, w: [], p: {}, bl: [], duo: [], dmg: [], card: [], hyung: []})); }); fire('storage', {key: SAVE_KEY}); ok(/3번/.test($('#archSum').textContent), '② 기록관의 출정 수 ' + $('#archSum').textContent);
  openCodex('title'); codexTab = 'task'; renderCodex(); const d0 = meta.done.length; other(s => { s.done.push(TASKS.find(t => !s.done.includes(t.id)).id); }); fire('storage', {key: SAVE_KEY}); ok($('#codexSum').textContent.includes(`과업 ${d0 + 1} /`), '② 퇴마 수첩의 이룬 과업 ' + $('#codexSum').textContent);
  openSettings('title'); other(s => { s.set.vol = 35; }); fire('storage', {key: SAVE_KEY}); ok(+$('#setVol').value === 35, '② 설정의 소리 크기 ' + $('#setVol').value); other(s => { s.set.vol = 70; }); fire('storage', {key: SAVE_KEY});

  // ③ 설정도 다른 탭에서 바꾼 것을 따르고, 설정 창의 단추가 붙들고 있는 칸이 그대로 이어진다
  { const set0 = meta.set, hub0 = meta.hub;
    openSettings('title');
    other(s => { s.set.vol = 20; s.set.perf = 'low'; });
    fire('storage', {key: SAVE_KEY});
    ok(meta.set === set0 && meta.hub === hub0, '③ 단추들이 붙들고 있는 칸을 바꿔치지 않음');
    ok(LOW === true, '③ 다른 탭에서 켠 절약 모드가 여기서도 켜짐');
    flip('#setNums');
    eq([saved().set.vol, saved().set.perf, saved().set.nums], [20, 'low', meta.set.nums], '③ 다른 탭에서 바꾼 소리 · 화질과 이 탭에서 바꾼 숫자 표시');
    ok(meta.set.lang === LANG, '③ 언어 칸이 비지 않음');
    other(s => { s.set.perf = 'auto'; }); fire('storage', {key: SAVE_KEY}); ok(LOW === false, '③ 다시 고화질로'); }

  // ④ 판을 멈춰 둔 채 다른 탭에서 한 판을 끝내고 돌아와도, 두 판의 것이 모두 남는다
  { newGame('professor', [], 0, 'normal', 'normal', 5); G.queue.length = 0; show(null);
    G.coins = 500; G.rs.kills = G.kills = 300;
    const first = TASKS.find(t => !meta.done.includes(t.id) && t.rw.coins && !t.rw.unlock && t.key !== 'kills'), far = TASKS.find(t => t.key === 'kills' && t.need > 20000);
    meta.done.push(first.id); saveMeta();                                     // 이 판에서 이룬 과업
    openPause();
    const c = meta.coins, n = meta.arch.runs.length, k = meta.stats.kills || 0, got = TASKS.find(t => !meta.done.includes(t.id) && /^c_/.test(t.id)) || TASKS.find(t => !meta.done.includes(t.id));
    const g0 = G.goal0[far.id];
    other(s => { won(s); s.done.splice(0, 0, got.id); });                       // 다른 탭의 판에서 이룬 과업
    fire('storage', {key: SAVE_KEY});
    ok(meta.coins === c + 1270, '④ 멈춰 둔 판에서도 다른 탭의 실링을 받아 옴');
    eq(runGoals().done.map(t => t.id), [first.id], '④ 「이번에 이룬 과업」에는 이 판의 것만');
    eq(G.goal0[far.id] - g0, 900, '④ 과업의 「앞 수」가 다른 탭에서 잡은 만큼 옮겨감');
    show(null); const e = runEarned(false); endGame(false);
    const s = saved();
    ok(s.coins >= c + 1270 + e, '④ 두 판의 실링 ' + (s.coins - c) + ' (적어도 ' + (1270 + e) + ')');
    eq([s.arch.runs.length - n, s.stats.kills - k], [2, 1200], '④ 두 판의 일지와 처치 수');
    ok(s.done.includes(got.id) && s.done.includes(first.id), '④ 두 판의 과업');
    // 아무 알림도 오지 않은 채 판이 끝나도 남는다
    newGame('professor', [], 0, 'normal', 'normal', 6); G.queue.length = 0; show(null); G.coins = 40; other(won); const c2 = saved().coins, n2 = saved().arch.runs.length; G.rs.kills = G.kills = 10; endGame(false);
    ok(saved().coins >= c2 + 40 && saved().arch.runs.length === n2 + 1, '④ 알림 없이 판이 끝나도 두 판이 남음 ' + (saved().coins - c2) + ' ' + (saved().arch.runs.length - n2));
    G = null; }

  // ⑤ 다른 탭에서 저장 코드를 불러왔거나 처음부터 다시 시작했으면, 섞지 않고 그 진행으로 바뀐다. 빠진 칸은 켤 때처럼 채운다
  show('title');
  meta.ps = {professor: [3, 0, 0]}; meta.curseMax = 4; meta.anom = {a: 1}; meta.zz = 1; saveMeta();
  localStorage.setItem(SAVE_KEY, JSON.stringify({coins: 5, unl: ['char:professor'], done: [], stats: {}, saveVer: 13}));
  fire('storage', {key: SAVE_KEY});
  eq([meta.coins, meta.unl, meta.done, meta.ps, meta.curseMax, meta.anom, meta.hub.runs, meta.hub.mak, meta.arch.runs, meta.best], [5, ['char:professor'], [], {}, 0, {}, 0, 2, [], null], '⑤ 불러온 진행으로 바뀜'); ok(!('zz' in meta), '⑤ 불러온 진행에 없는 칸은 남지 않음');
  ok(meta.set.vol === 70 && meta.set.lang === LANG && meta.tale && meta.ending && meta.extra.rr === 0, '⑤ 빠진 칸은 기본값');
  openHub(); openArch('title'); openCodex('title'); openPrep(); renderShop(); show('title');
  // 출정 준비 창을 열어 둔 사이에 고른 퇴마사가 다시 잠겼으면 열린 퇴마사로, 기록관의 일지가 줄었으면 첫 줄로
  meta.unl.push('char:hunter'); meta.arch.runs = [1, 2, 3, 4].map(t => ({t, cid: 'hunter', cls: '사냥꾼', mode: 'normal', diff: 'normal', stage: 0, loop: 0, kills: t, lvl: 1, time: 60, w: [], p: {}, bl: [], duo: [], dmg: [], card: [], hyung: []})); saveMeta();
  selChar = 'hunter'; openPrep(); other(s => { s.unl = ['char:professor']; }); fire('storage', {key: SAVE_KEY});
  ok(modal === 'prep' && selChar === 'professor', '⑤ 출정 준비: 잠긴 퇴마사로 나가지 않음 ' + modal + ' ' + selChar);
  openArch('title'); archTab = 'log'; archAt.log = 3; renderArch(); other(s => { s.arch.runs.length = 1; }); fire('storage', {key: SAVE_KEY});
  ok(modal === 'arch' && archTab === 'log' && archAt.log === 0, '⑤ 기록관: 없는 줄을 고른 채 두지 않음 ' + archAt.log); show('title');

  // ⑥ 지워지거나 깨진 칸은 따르지 않는다: 들고 있던 진행을 다음 저장 때 다시 적는다
  meta.coins = 888; saveMeta();
  localStorage.removeItem(SAVE_KEY); fire('storage', {key: SAVE_KEY}); fire('storage', {key: null}); fire('focus');
  ok(meta.coins === 888, '⑥ 지워진 칸'); saveMeta(); ok(saved().coins === 888, '⑥ 다시 적음');
  localStorage.setItem(SAVE_KEY, '{"coins":1'); fire('storage', {key: SAVE_KEY}); ok(meta.coins === 888, '⑥ 깨진 칸'); saveMeta(); ok(saved().coins === 888, '⑥ 깨진 칸을 고쳐 적음');

  // ⑦ 저장이 막히거나 꽉 찬 브라우저: 못 적은 진행을 옛 저장으로 되돌리지 않는다
  { const real = localStorage.setItem; localStorage.setItem = () => { throw new Error('QuotaExceededError'); };
    meta.coins += 12; saveMeta(); fire('focus'); fire('pointerdown'); ok(meta.coins === 900, '⑦ 못 적은 실링 ' + meta.coins);
    localStorage.setItem = real; saveMeta(); ok(saved().coins === 900, '⑦ 풀리면 적힘'); }

  // ⑧ 시험장(개발용)에서는 저장 칸을 읽지도 적지도 않는다
  { const old = LAB; LAB = true; other(s => { s.coins = 1; }); fire('focus'); ok(meta.coins === 900, '⑧ 시험장'); LAB = old; fire('focus'); ok(meta.coins === 1, '⑧ 보통 때는 받아 옴'); }

  // ⑨ 받아 올 때 사라지지 않게, 판을 하는 동안 바뀐 진행은 그 자리에서 곧바로 저장된다(로봇으로 여섯 막)
  { const same = m => ok(JSON.stringify(meta) === localStorage.getItem(SAVE_KEY), '⑨ ' + m + ': 저장하지 않고 들고 있는 진행이 있음');
    fire('focus'); meta.set.story = false; saveMeta();
    newGame('professor', [], 0, 'normal', 'normal', 11); same('출정');
    for (const st of [0, 2, 4, 6, 8]) {
      G.stage = st; G.st = 0; G.bossDone = false; G.boss = null; G.P.lvl = 40 + st;
      for (let i = 0; i < 60 * 25 && !G.over; i++) { god(); if (modal) { autoPick(); continue; } if (i % 90 === 0) for (const e of G.enemies.slice(0, 12)) if (!e.dead) kill(e); update(1 / 60); }
      same('제' + (st + 1) + '막');
    }
    for (const A of ANOM) { G.queue.length = 0; show(null); investigate({id: A.id, x: 0, y: 0}); same('괴이 조사 ' + A.id); }
    G.queue.length = 0; show(null); G.stage = ACT1_END; meta.ending = {seen: false, epi: []}; saveMeta();
    openEnding(() => {}); while (modal === 'scene') sceneNext(); same('결말');
    G.clearRec = false; const cl = meta.stats.clears || 0; openEndless(); ok(meta.stats.clears === cl + 1, '⑨ 제10막 평정을 셈'); same('제10막 평정');
    other(s => { s.coins += 5; }); fire('storage', {key: SAVE_KEY}); ok(meta.stats.clears === cl + 1, '⑨ 평정한 뒤 다른 탭의 진행을 받아도 평정이 남음');
    show(null); endGame(true); same('결과'); G = null; }

  if (fails.length) { console.log('FAIL two_tabs (' + fails.length + ')\n  ' + fails.join('\n  ')); process.exitCode = 1; } else console.log('PASS two_tabs');
}
