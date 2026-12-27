// v0.57 시작 화면을 한 장에: 차례, 얼굴 여섯과 카드 한 장, 잠긴 퇴마사, 접힌 완전판 코드 줄
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const fs = require('fs');
  const title = (fs.readFileSync('src/shell.html', 'utf8').match(/<section class="screen" id="title">[\s\S]*?<\/section>/) || [''])[0],
    at = id => title.indexOf(`id="${id}"`);
  // 1. 위에서 아래로: 윗줄 → 알림·안내 → 얼굴 → 카드 → 난이도 → 출정 준비 → 그림 단추 → 체험판 줄 → 실링·판 번호
  const ORDER = ['langSw', 'helpBtn', 'setBtn', 'updBar', 'goreNote', 'migNote', 'rescueBak', 'rescueNone', 'chars', 'charCard', 'titleDiffChips', 'startBtn', 'hubBtn', 'codexBtn', 'archBtn', 'shopBtn', 'labBtn', 'codeBox', 'fullBox', 'titleCoins', 'verTag'];
  for (const id of ORDER) ok(at(id) > 0, '없음: ' + id);
  for (let i = 1; i < ORDER.length; i++) ok(at(ORDER[i - 1]) < at(ORDER[i]), `차례: ${ORDER[i - 1]} 다음에 ${ORDER[i]}`);
  ok(!/WASD/.test(title), '맨 아래 긴 설명이 남음');
  // 뺀 설명은 도움말에 있다
  {
    renderHelp();
    const h = $('#helpBody') ? $('#helpBody').innerHTML : '';
    for (const w of ['WASD', '10·20·30·40·50', '점성술 천막', '선술집', '붉은']) ok(h.includes(w), '도움말 첫 장에 없음: ' + w);
  }
  // v0.74 자리가 모자라면 난이도 설명부터 숨는다. 쉬움의 글이 어려움보다 길면 쉬움을 고를 때만 설명이 사라진다(실제 줄 수는 tidy.py가 잰다)
  {
    const E = I18N.en || {},
      q = [DIFFS.easy.d, DIFFS.hard.d];
    ok(q[0].length <= q[1].length, `쉬움의 설명 ${q[0].length}자가 어려움 ${q[1].length}자보다 김`);
    ok(E[q[0]] && E[q[1]] && E[q[0]].length <= E[q[1]].length, `영어: 쉬움의 설명 ${(E[q[0]] || '').length}자가 어려움 ${(E[q[1]] || '').length}자보다 김`);
  }
  // 2. 얼굴 여섯
  const has = n => typeof n === 'function',
    ready = has(typeof titleFaces === 'undefined' ? 0 : titleFaces) && has(typeof pickFace === 'undefined' ? 0 : pickFace);
  ok(ready, 'titleFaces()·pickFace(이름표)');
  if (ready) {
    const unl0 = meta.unl.slice();
    meta.unl = meta.unl.filter(k => !k.startsWith('char:')).concat('char:professor');
    selChar = null;
    G = null;
    renderTitle();
    show('title');
    const F = titleFaces(),
      card = () => {
        // 여섯 사람의 글이 겹쳐 있고 .on 하나만 보인다
        const h = $('#charCard').innerHTML,
          cc = h.split(/<div class="cc(?=[ "])/).slice(1),
          on = cc.filter(x => x.startsWith(' on"'));
        ok(cc.length === 6 && on.length === 1, `카드의 글은 여섯을 겹쳐 두고 하나만 보임 (${cc.length}·${on.length})`);
        return on[0] || '';
      };
    ok(F.length === 6 && F.map(f => f.id).join() === Object.keys(CHARS).join(), '얼굴 여섯');
    ok(F.filter(f => f.open).length === 1 && F[0].open && F[0].sel, '처음에는 교수만 열려 있고 골라져 있음');
    ok(card().includes(CHARS.professor.name) && card().includes(CHARS.professor.trait) && card().includes(CHARS.professor.desc), '카드에 이름·특성·설명');
    for (const b of CHARS.professor.branches) ok(card().includes(b.tiers[0].name) && card().includes(b.tiers[b.tiers.length - 1].name), '카드에 갈래의 처음과 끝: ' + b.tiers[0].name);
    ok(!card().includes(CHARS.professor.branches[0].tiers[2].name), '갈래의 가운데 이름은 줄임');
    ok($('#startBtn').disabled === false, '출정 준비를 누를 수 있음');
    // 3. 잠긴 얼굴: 여는 방법이 나오고 출정 준비가 흐려진다. 고른 퇴마사는 그대로
    for (const id of ['doctor', 'hunter', 'gravedigger', 'photographer', 'acrobat']) {
      pickFace(id);
      ok(card().includes(CHARS[id].name) && card().includes(charLock(id)) && !card().includes(CHARS[id].desc), CHARS[id].name + ': 잠긴 카드에 여는 방법');
      ok($('#startBtn').disabled === true, CHARS[id].name + ': 잠겼는데 출정 준비가 눌림');
      ok(selChar === 'professor', CHARS[id].name + ': 잠긴 퇴마사가 골라짐');
      ok(titleFaces().find(f => f.sel).id === id, CHARS[id].name + ': 본 얼굴에 테가 없음');
    }
    // 잠긴 카드를 본 채로 다른 창에 들어가도 고른 퇴마사로 움직인다
    $('#shopBtn').onclick();
    ok(psSel === 'professor', '수련장이 잠긴 퇴마사로 열림');
    renderTitle();
    show('title');
    ok(card().includes(CHARS.professor.desc) && $('#startBtn').disabled === false, '돌아오면 고른 퇴마사의 카드');
    pickFace('hunter');
    $('#titleDiffChips');
    prep.diff = 'hard';
    renderTitle();
    ok(titleFaces().find(f => f.sel).id === 'hunter', '난이도를 눌러도 보던 얼굴 그대로');
    prep.diff = 'normal';
    // 4. 모두 연 사람
    meta.unl = meta.unl.concat(Object.keys(CHARS).map(id => 'char:' + id));
    for (const id in CHARS) {
      pickFace(id);
      ok(selChar === id && $('#startBtn').disabled === false && card().includes(CHARS[id].desc), CHARS[id].name + ': 열렸는데 고를 수 없음');
    }
    pickFace('professor');
    meta.unl = unl0;
    renderTitle();
  }
  // 5. 완전판 코드: 접힌 채 시작하고 누르면 펴진다
  ok(/id="codePane"[^>]*hidden/.test(title), '코드 칸이 접혀 있지 않음');
  ok(/id="codeOpen"/.test(title), '코드 칸을 펴는 단추');
  if ($('#codeOpen').onclick) {
    fullLock();
    renderTitle();
    ok($('#codeBox').hidden === false && $('#fullBox').hidden === true, '체험판 줄');
    $('#codePane').hidden = true;
    $('#codeOpen').onclick();
    ok($('#codePane').hidden === false, '누르면 펴짐');
    $('#codeIn').value = 'nope';
    $('#codeGo').onclick();
    ok($('#codePane').hidden === false && !!$('#codeMsg').textContent, '틀리면 편 채로 알림');
    $('#codeOpen').onclick();
    ok($('#codePane').hidden === true, '다시 누르면 접힘');
    const real = FULL_HASH;
    FULL_HASH = codeHash('TEST-ab12');
    $('#codeOpen').onclick();
    $('#codeIn').value = 'test ab12';
    $('#codeGo').onclick();
    ok($('#codeBox').hidden === true && $('#fullBox').hidden === false, '맞으면 완전판 줄');
    FULL_HASH = real;
    localStorage.setItem(FULL_KEY, FULL_HASH);
    FULL_LOADED = undefined;
  } else ok(false, '코드 단추에 동작이 없음');
  // 7. 한 장에 담기: 넘칠 때만 한 단계씩(난이도 설명 → 소개 글 → 촘촘히) 줄이고, 펴 둔 코드 칸은 세지 않는다
  if (has(typeof fitTitle === 'undefined' ? 0 : fitTitle)) {
    const T = $('#title'),
      o = $('#overlay'),
      pane = $('#codePane'),
      on = new Set(),
      cl0 = T.classList,
      hid0 = T.hidden;
    T.classList = {toggle: (c, v) => (v ? on.add(c) : on.delete(c)), contains: c => on.has(c), add: c => on.add(c), remove: c => on.delete(c)};
    T.hidden = false;
    const need = [860, 800, 730, 640], // 단계마다 필요한 높이
      lv = () => ['f1', 'f2', 'f3'].filter(c => on.has(c)).length;
    let open = 0;
    Object.defineProperty(o, 'scrollHeight', {configurable: true, get: () => Math.max(o.clientHeight, need[lv()] + open)});
    pane.hidden = true;
    for (const [h, want] of [[900, 0], [860, 0], [830, 1], [763, 2], [664, 3], [390, 3], [900, 0]]) {
      o.clientHeight = h;
      fitTitle();
      ok(lv() === want, `높이 ${h}: ${want}단계여야 하는데 ${lv()}단계`);
    }
    o.clientHeight = 830;
    pane.hidden = false;
    pane.offsetHeight = open = 90;
    fitTitle();
    ok(lv() === 1, '코드 칸을 폈다고 화면이 줄어듦 ' + lv());
    pane.hidden = true;
    delete o.scrollHeight;
    T.classList = cl0;
    T.hidden = hid0;
  } else ok(false, 'fitTitle(): 재어서 한 장에 담는 함수가 없음');
  if (fails.length) {
    console.log('FAIL title_tidy (' + fails.length + ')\n  ' + [...new Set(fails)].join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS title_tidy');
}
