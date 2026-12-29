// v0.81 잠긴 것은 모두 여는 과업이 있다. (고치기 전: 타로 카드 「은둔자」를 여는 과업이 옮기면서 빠져 영영 열리지 않았다)
// SAVE=save_t5_photographer.json: 그 과업을 이미 이룬 사람의 저장 → 켜자마자 열려 있다
{
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  const T5 = TASKS.find(t => t.id === 't5_photographer');
  if (process.env.SAVE) {
    ok(meta.done.includes('t5_photographer') && meta.coins === 640, '예전 저장을 읽음'); ok(!metaSync(), '켠 직후에는 다른 탭에서 받아 올 것이 없음');
    ok(unlocked('card:munchang'), '이미 이룬 사람에게는 켜자마자 열려 있음');
    ok(meta.unl.filter(k => k === 'card:munchang').length === 1, '한 번만 들어감');
    renderTitle();
    ok(meta.coins === 640, '실링을 또 주지는 않음 ' + meta.coins);
    meta.set.nums = !meta.set.nums; saveMeta();
    ok(JSON.parse(localStorage.getItem(SAVE_KEY)).unl.includes('card:munchang'), '저장에도 남음');
  } else {
    const start = metaFill({}).unl, gives = {};
    for (const t of TASKS) if (t.rw.unlock) (gives[t.rw.unlock] = gives[t.rw.unlock] || []).push(t);
    const all = [...Object.keys(CHARS).map(k => ['char:' + k, CHARS[k].name]), ...Object.keys(CARDS).map(k => ['card:' + k, CARDS[k].n]), ...Object.keys(WD).filter(k => WD[k].lock).map(k => ['w:' + k, WD[k].name])];
    ok(all.length >= 25, '살펴본 것 ' + all.length);
    for (const [k, n] of all) ok(start.includes(k) || gives[k], '여는 과업이 없음: ' + n + ' (' + k + ')');
    const names = Object.fromEntries(all);
    for (const k in gives) {
      ok(names[k], '없는 것을 여는 과업: ' + k);
      for (const t of gives[k]) ok(names[k] && t.rwText.includes(names[k]), `과업 「${t.n}」의 상 글 「${t.rwText}」에 여는 것의 이름(${names[k]})이 없음`);
    }
    for (const t of TASKS) if (t.rw.coins) ok(t.rwText.includes('실링 ' + t.rw.coins), `과업 「${t.n}」의 상 글 「${t.rwText}」에 실링 ${t.rw.coins}이 없음`);
    // 사진사로 5차 전직: 실링 150은 그대로, 카드가 열리고 출정 준비에서 고를 수 있다
    ok(!unlocked('card:munchang') && T5.rw.coins === 150, '처음에는 잠겨 있고 실링은 150');
    newGame('photographer', [], 0, 'normal', 'normal', 3); G.queue.length = 0; show(null); checkTasks();
    const c = meta.coins; G.P.branch = 0; G.P.tier = 5; checkTasks();
    ok(meta.done.includes('t5_photographer') && unlocked('card:munchang'), '5차 전직을 하면 열림'); ok(meta.coins >= c + 150, '실링 150도 받음 ' + (meta.coins - c));
    G = null; prep.cards = []; ok(cardList(['munchang']).filter(id => unlocked('card:' + id)).length === 1, '출정 준비에서 고를 수 있음');
  }
  if (fails.length) { console.log('FAIL unlock_all (' + fails.length + ')\n  ' + fails.join('\n  ')); process.exitCode = 1; } else console.log('PASS unlock_all' + (process.env.SAVE ? ' 예전 저장' : ''));
}
