// v0.82 필살기 「한 번 더」는 비어 있는 자리에 하나 더한다. (고치기 전: 「상」 원정이 더한 85%가 세 번 변신하는 보스의 첫 자리와 겹쳐, 둘을 5초 사이에 몰아 쓰거나 하나를 빠뜨렸다)
{
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  meta.set.story = false; damagePlayer = () => {};
  let opts = null; const pick0 = openPick; openPick = (a, b, c, o, ...r) => { opts = o; return pick0(a, b, c, o, ...r); };
  // 진짜 원정 창을 열어 그 보스가 그 등급으로 나올 때까지 다시 섞고, 나오면 그 단추를 누른다
  const meet = (id, st, k, curse) => {
    newGame('professor', null, curse, 'normal', 'rush', 7); G.queue.length = 0; show(null); G.stage = st;
    for (let i = 0; i < 900; i++) { rushRound(); const at = G.rushIds.indexOf(id), g = GRADES.find(x => x.k === k); if (at < 0 || !opts[at].badge.startsWith(g.n)) { show(null); continue; } opts[at].f(); return G.boss; }
    return null;
  };
  const want = {act: {ha: [[.85, .6, .25], [.95, .85, .6, .25]], jung: [[.85, .6, .25], [.95, .85, .6, .25]], sang: [[.95, .85, .6, .25], [.95, .85, .6, .25, .1]]},
    mid: {ha: [[.6, .25], [.85, .6, .25]], jung: [[.6, .25], [.85, .6, .25]], sang: [[.85, .6, .25], [.85, .6, .25, .1]]}};
  // ① 막 보스 열과 중간 보스 열의 눈금: 세 등급 × 불운 없음 · 불운 10
  STAGES.forEach((s, st) => { for (const [kind, id] of [['act', s.boss], ['mid', s.mid]]) for (const k of ['ha', 'jung', 'sang']) for (const curse of [0, 10]) {
    const e = meet(id, st, k, curse), W1 = want[kind][k][curse ? 1 : 0], n = `${EN[id].n} ${k} 불운 ${curse}`;
    if (!e) { fails.push(n + ': 원정에서 만나지 못함'); continue; }
    ok(e.bossKind === id && e.ults.join() === W1.join(), `${n} 눈금 ${e.ults} (기대 ${W1})`);
  } });
  // ② 고르게 깎으며 싸우면: 눈금마다 제때 한 번씩, 몰아 쓰지 않는다
  const T0 = toastUlt; let L = []; toastUlt = () => { L.push([G.time, G.boss.hp / G.boss.maxHp]); };
  const fight = (id, st, k, curse, rate) => {
    const e = meet(id, st, k, curse), U = e.ults.slice(); L = []; e.maxHp = e.hp = 1e7; G.P.might = 1e-6;
    for (let i = 0; i < 60 * 200 && G.boss === e && e.hp > e.maxHp * .002; i++) { if (!e.inv && !G.morph) e.hp -= e.maxHp * rate / 60; update(1 / 60); if (modal) { G.queue.length = 0; show(null); } }
    return {U, L: L.slice()};
  };
  for (const [id, st, curse] of [['dokchief', 0, 0], ['imugi', 3, 0], ['geuseunde', 9, 0], ['dokchief', 0, 10], [STAGES[2].mid, 2, 0], [STAGES[6].mid, 6, 10]]) {
    const {U, L} = fight(id, st, 'sang', curse, .012), n = `${EN[id].n} 상 불운 ${curse}`;
    ok(L.length === U.length, `${n}: 필살기 ${L.length}번 (눈금 ${U.length})`);
    // 새 기술이 도는 중이면 체력이 1할 더 줄 때까지는 기다린다(nmWait)
    L.forEach(([, h], i) => ok(U[i] - h < .105, `${n}: ${U[i] * 100}% 필살기가 ${Math.round(h * 100)}%에서야 나옴`));
    for (let i = 1; i < L.length; i++) ok(L[i][0] - L[i - 1][0] > 7, `${n}: ${i}번째와 ${i + 1}번째 필살기 사이 ${(L[i][0] - L[i - 1][0]).toFixed(1)}초`);
  }
  toastUlt = T0; openPick = pick0;
  if (fails.length) { console.log('FAIL rush_ults (' + fails.length + ')\n  ' + fails.slice(0, 14).join('\n  ')); process.exitCode = 1; } else console.log('PASS rush_ults');
}
