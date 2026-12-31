// v0.77 괴물 도감과 과업에 든 곁가지 막의 보스: 자리 · 카드의 글 · 만나기 전 · 과업 · 옛 저장
{
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  const S = Object.values(HID).filter(h => h.boss).map(h => h.boss);
  ok(S.length === 10 && ['barber', 'twins', 'signal', 'horla', 'dancer', 'viy', 'captain', 'maiden', 'thief', 'armour'].every(id => S.includes(id)), '방마다 보스의 이름표(HID[k].boss) ' + S); // v0.78 예전 세 방에도
  ok(DOGAM_IDS.length === 68 + S.length, '도감 ' + DOGAM_IDS.length);
  for (const id of S) {
    const e = EN[id], st = Object.values(HID).find(h => h.boss === id).at + 1;
    ok(e && e.c === 's' && e.st === st, id + '의 막 ' + (e && e.st));
    const L = dogamOf(st); ok(L[L.length - 1] === id && EN[L[L.length - 2]].c === 'b', id + '는 막 보스 다음 ' + L.slice(-2));
    ok(e.n && e.d && e.src && Array.isArray(e.sk) && e.sk.length === 3 && e.sk.every(q => q.n && q.d), id + '의 글과 기술 셋');
    ok(BIG[id] && BIG[id].p1.length >= 3, id + '의 그림');
    if (id === 'twins') ok(BIG.twins.of && BIG.twins.of({g: 0}) !== BIG.twins.of({g: 1}) && dgSpr('twins').w > BIG.twins.p1[0].w * 1.5, '쌍둥이의 카드에는 둘이 함께');
  }
  ok(BIG.horla.of && dgSpr('horla') !== BIG.horla.p1[0], '오를라의 카드는 비치는 몸으로');
  { const a = BIG.dancer.of({hp: 9, maxHp: 10}), c = BIG.dancer.of({hp: 4, maxHp: 10}); ok(a !== c && c.length === 3, '무희는 절반 아래에서 모습이 다름'); }
  // 카드: 방의 이름은 어디로 가면 만나는지 알려 주므로 늘 보인다(막의 이름처럼). 만난 뒤에는 이름 · 어디 · 설명 · 기술 셋 · 출처, 만나기 전에는 아무것도
  for (const k in meta.seen) delete meta.seen[k];
  for (const id of S) {
    const e = EN[id], h = Object.values(HID).find(q => q.boss === id);
    let t = dgText(id); ok(![e.n, e.d, e.src, ...e.sk.flatMap(q => [q.n, q.d])].some(x => t.includes(x)) && /\?\?\?/.test(t), id + ': 만나기 전에 새어 나온 글');
    meta.seen[id] = {s: 1, k: 3};
    t = dgText(id); for (const x of [e.n, e.d, e.src, h.n, '곁가지 보스', e.keep ? '따돌림 3' : '퇴치 3', ...e.sk.flatMap(q => [q.n, q.d])]) ok(t.includes(x), id + '의 카드에 없는 글: ' + x);
  }
  for (const k in meta.seen) delete meta.seen[k];
  // 과업: 방마다 하나
  for (const k of Object.keys(HID)) { const t = TASKS.find(t => t.id === 'hid_' + k); ok(t && t.need === 1 && t.d.includes(HID[k].n), '과업 hid_' + k); }
  { meta.set.story = false; newGame('professor', null, 0, 'normal', 'normal', 5); show(null); G.queue.length = 0; G.stage = 0; G.bossDone = true; const a = meta.stats.hid_barber || 0; hidStart('barber', () => {}); sideLose(G.hid.boss, 2); for (let i = 0; i < 200 && G.hid; i++) { G.queue.length = 0; update(1 / 60); } ok(G.rs.hid_barber === 1 && G.rs.hid === 1, '한 판의 수'); endGame(false); ok((meta.stats.hid_barber || 0) === a + 1, '판이 끝나면 쌓임 ' + meta.stats.hid_barber); }
  // 「도감 완성」: 수는 도감과 같고, 이미 이룬 저장은 그대로
  { const t = TASKS.find(t => t.id === 'dogam58'); ok(t.need === DOGAM_IDS.length && t.d.includes(DOGAM_IDS.length + '종'), '도감 완성의 수 ' + t.need + ' ' + t.d);
    const keep = [meta.seen, meta.done, meta.coins, G], old = DOGAM_IDS.filter(id => EN[id].c !== 's'), see = ids => Object.fromEntries(ids.map(id => [id, {s: 1, k: 1}])); G = null;
    // 68종 때 이미 이룬 저장: 그대로 이룬 것이고 상도 다시 받지 않는다
    meta.seen = see(old); meta.done = TASKS.map(x => x.id); meta.coins = 0; checkTasks(); ok(meta.done.filter(x => x === 'dogam58').length === 1 && meta.coins === 0, '이미 이룬 저장은 그대로');
    // 68종을 다 만났지만 아직 못 이룬 저장: 곁가지 보스까지 만나야 이룬다
    meta.done = TASKS.map(x => x.id).filter(x => x !== 'dogam58'); checkTasks(); ok(!meta.done.includes('dogam58') && V('codex') === DOGAM_IDS.length - S.length, '곁가지 보스를 만나기 전에는 못 이룸 ' + V('codex'));
    meta.seen = see(DOGAM_IDS); checkTasks(); ok(meta.done.includes('dogam58') && meta.coins === 300, '다 만나면 이룸 ' + meta.coins);
    [meta.seen, meta.done, meta.coins, G] = keep; }
  if (fails.length) { console.log('FAIL side_codex (' + fails.length + ')\n  ' + fails.slice(0, 30).join('\n  ')); process.exitCode = 1; } else console.log('PASS side_codex');
}
