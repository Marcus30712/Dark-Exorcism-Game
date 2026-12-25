// v0.64 출정 준비 한 화면: 여섯 칸에 지금 고른 것이 적히고(기본값에서 바꾼 것은 금색), 고른 것은 예전과 똑같이 출정에 넘어간다.
// 화면 크기마다 한 장에 들어오는지와 실제로 누르는 것은 tests/browser/prep_fit.py(크롬) · prep_wk.py(사파리 엔진)
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
{
  const has = typeof prepBoard === 'function' && typeof prepWide === 'function';
  ok(has, '칸을 만드는 prepBoard · 긴 카드를 고르는 prepWide가 있어야 함');
  if (has) {
    const T = id => ($('#' + id) || {}).textContent || '', show1 = () => prepBoard().map(x => x.v + (x.on ? '*' : '')).join('|');
    const names = 'mode,diff,curse,ks,pae,hyung';
    // ① 처음 하는 사람: 아직 못 여는 둘은 「잠김」, 바꾼 것이 없으니 금색도 없다
    selChar = 'professor'; meta.curseMax = 0; meta.stats.clears = 0; meta.hub.ks = null; meta.hub.aff = {};
    Object.assign(prep, {cards: [], hyung: [], curse: 0, diff: 'normal', mode: 'normal'});
    openPrep();
    ok(prepBoard().map(x => x.k).join() === names, '칸의 차례 ' + prepBoard().map(x => x.k).join());
    ok(prepBoard().map(x => x.n).join() === '출정 방식,난이도,불운 단계,기념품,타로 카드,불길한 카드', '칸의 이름 ' + prepBoard().map(x => x.n).join());
    ok(show1() === '출정|보통|잠김|없음|0/3|잠김', '처음의 값 ' + show1());
    ok(prepBoard().filter(x => x.lock).map(x => x.k).join() === 'curse,hyung', '잠긴 칸 표시 ' + prepBoard().filter(x => x.lock).map(x => x.k).join());
    ok(modal === 'prep' && prepTab === 'mode', '처음에는 「출정 방식」이 열림 (' + modal + ' ' + prepTab + ')');
    // ② 다 연 사람: 바꾼 칸만 금색, 카드는 장수와 이름
    meta.curseMax = 10; meta.stats.clears = 1; for (const id in NPCS) meta.hub.aff[id] = 3; for (const id in CARDS) if (!unlocked('card:' + id)) meta.unl.push('card:' + id);
    openPrep(); ok(show1() === '출정|보통|0|없음|0/3|0/3', '다 연 뒤의 값 ' + show1());
    const ks = ksOwned()[2];
    Object.assign(prep, {mode: 'rush', diff: 'hard', curse: 4, cards: ['gilil', 'cheoneul'], hyung: ['yangin']}); meta.hub.ks = ks;
    ok(show1() === `퇴마 원정*|어려움*|4*|${KS[ks].n}*|2/3*|1/3*`, '바꾼 뒤의 값 ' + show1());
    const L = k => prepBoard().find(x => x.k === k).list;
    ok(L('pae') === '태양 · 세계' && L('hyung') === '검 세 자루', '고른 카드의 이름 ' + L('pae') + ' / ' + L('hyung'));
    // ③ 마지막에 본 칸이 다시 열린다. 없는 칸이면 첫 칸
    prepTab = 'pae'; openPrep(); ok(prepTab === 'pae', '다시 열어도 마지막에 본 칸 ' + prepTab);
    prepTab = '없는 칸'; openPrep(); ok(prepTab === 'mode', '없는 칸이면 첫 칸 ' + prepTab);
    // ④ 불운의 글: 적힌 실링이 셈과 같고, 이름을 줄줄이 잇지 않는다(열 줄 목록이 따로 있음)
    const base = (() => { newGame('professor', null, 0, 'normal', 'normal', 5); G.coins = 1000; return runEarned(false); })();
    for (const c of [1, 4, 10]) {
      prep.curse = c; openPrep(); newGame('professor', null, c, 'normal', 'normal', 5); G.coins = 1000;
      const p = Math.round((runEarned(false) / base - 1) * 100);
      ok(T('curseDesc').includes('+' + p + '%'), `불운 ${c}: 글 「${T('curseDesc')}」 · 셈 +${p}%`);
      ok(!T('curseDesc').includes(CURSES[1]), `불운 ${c}: 글이 효과를 줄줄이 적음`);
    }
    // ⑤ 출정에 그대로 넘어간다
    Object.assign(prep, {mode: 'rush', diff: 'hard', curse: 4, cards: ['gilil', 'cheoneul'], hyung: ['yangin']}); meta.hub.ks = ks; openPrep(); begin();
    ok(G.mode === 'rush' && G.diff === 'hard' && G.curse === 4 && G.cards.join() === 'gilil,cheoneul' && G.hyung.join() === 'yangin' && G.ks === ks, '출정에 넘어간 것 ' + JSON.stringify([G.mode, G.diff, G.curse, G.cards, G.hyung, G.ks]));
    // ⑥ 두 줄로 세우는 카드: 홀수면 가장 긴 하나를 두 칸으로(빈자리가 남지 않게), 짝수면 없음
    ok(prepWide(['가', '가나다', '가나']) === 1 && prepWide(['가', '가나']) === -1 && prepWide(['가나', '가나', '가']) === 0, '넓은 카드 ' + [prepWide(['가', '가나다', '가나']), prepWide(['가', '가나']), prepWide(['가나', '가나', '가'])]);
  }
}
if (fails.length) { console.log('FAIL prep_board (' + fails.length + ')\n  ' + fails.join('\n  ')); process.exitCode = 1; } else console.log('PASS prep_board');
