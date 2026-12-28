// v0.59 코드가 넣은 안내 글도 언어를 바꾸면 다시 쓴다: 빈칸(판 번호 · 파일 이름)이 든 글, 영어로 넣은 글까지. 두 방향 모두.
// 숨은 막에서 바꾸면 위의 막 이름은 숨은 막의 이름 그대로
{
  const fails = [],
    ok = (c, m) => c || fails.push(m),
    HAN = /[가-힣]/,
    is = (s, l) => (l === 'ko' ? HAN.test(s) : !HAN.test(s) && /[A-Za-z]{3}/.test(s)),
    l0 = LANG,
    f0 = globalThis.fetch;
  (async () => {
    globalThis.fetch = async () => ({ok: true, json: async () => ({ver: 'v9.9', note: ['새 소식'], note_en: ['News']})});
    document.execCommand = () => false;
    // [이름, 자리, 그 글이 나오게 하기, 언어가 바뀌어도 그대로여야 하는 것]
    const NOTES = [
      ['새 판 알림', '#updText', () => checkUpdate(true), /v9\.9.*v0\.\d+/],
      ['코드가 맞지 않음', '#codeMsg', () => { $('#codeIn').value = 'WRONG'; $('#codeGo').onclick(); }],
      ['저장 코드 복사', '#saveCodeN', () => $('#saveCodeCopy').onclick()],
      ['맞지 않는 저장 코드', '#saveCodeN', () => { $('#saveCodeText').value = 'zzz'; $('#saveCodeLoad').onclick(); }, /DEX1/],
      ['다른 게임의 코드', '#saveCodeN', () => { $('#saveCodeText').value = 'JTM1:abc'; $('#saveCodeLoad').onclick(); }],
      ['되돌릴 진행이 없음', '#saveCodeN', () => { globalThis.confirm = () => true; $('#saveCodeUndo').onclick(); }],
      ['내보내기', '#saveFileN', () => $('#saveFileOut').onclick(), /dark-exorcism-save-[\d-]+\.txt/],
      ['엉뚱한 파일', '#saveFileN', () => $('#saveFilePick').onchange({target: {files: [{size: 3e6}]}})]
    ];
    for (const [a, b] of [['ko', 'en'], ['en', 'ko']])
      for (const [name, id, go, keep] of NOTES) {
        setLang(a, false);
        modal = 'title';
        $(id).textContent = '';
        await go();
        for (let i = 0; i < 4; i++) await null;
        const t = $(id).textContent,
          k = keep && (t.match(keep) || [])[0];
        ok(is(t, a) && (!keep || k), `${name}(${a}): 시험의 앞뒤가 맞지 않음 「${t}」`);
        modal = 'settings';
        switchLang(b);
        const u = $(id).textContent;
        ok(is(u, b), `${name}: ${a}에서 ${b}로 바꿔도 「${u}」`);
        if (keep) ok(keep.test(u), `${name}: 바꾸니 빈칸의 글이 사라짐 「${u}」`);
        switchLang(a);
        ok($(id).textContent === t, `${name}: 되돌리니 「${$(id).textContent}」`);
        // 그 뒤에 코드가 글을 지우거나 바꿨으면 되살리지 않는다
        for (const s of ['', '다른 글']) {
          $(id).textContent = s;
          switchLang(b);
          ok($(id).textContent === s, `${name}: 지운 글이 언어를 바꾸니 되살아남 「${$(id).textContent}」`);
          setLang(a, false);
          await go();
          for (let i = 0; i < 4; i++) await null;
        }
      }
    // 숨은 막 셋
    setLang('ko', false);
    for (const [st, k] of Object.keys(HID).map(k => [HID[k].at, k])) { // v0.77 저택은 5막 뒤로, 방 둘을 더함
      meta.set.story = false;
      newGame('professor', null, 0, 'normal', 'normal', 9);
      G.queue.length = 0;
      show(null);
      G.stage = st;
      G.bossDone = true;
      hidGate(() => {});
      pickFns[0]();
      const n = $('#stageName').textContent;
      ok(G.hid && G.hid.k === k && n === HID[k].n && HAN.test(n), `숨은 막 ${k}: 시험의 앞뒤가 맞지 않음 「${n}」`);
      openPause();
      openSettings('pause');
      switchLang('en');
      ok($('#stageName').textContent === HID[k].n && !HAN.test(HID[k].n), `숨은 막 ${k}: 영어로 바꾸니 「${$('#stageName').textContent}」`);
      switchLang('ko');
      ok($('#stageName').textContent === n, `숨은 막 ${k}: 다시 한국어로 바꾸니 「${$('#stageName').textContent}」`);
      show(null);
    }
    // 여느 막은 하던 대로
    newGame('professor', null, 0, 'normal', 'normal', 9);
    G.queue.length = 0;
    show(null);
    G.stage = 3;
    openPause();
    openSettings('pause');
    switchLang('en');
    ok($('#stageName').textContent === actT(STAGES[3]), '여느 막의 이름 ' + $('#stageName').textContent);
    switchLang('ko');
    ok($('#stageName').textContent === actT(STAGES[3]) && HAN.test(actT(STAGES[3])), '여느 막의 이름 ' + $('#stageName').textContent);
    G = null;
    globalThis.fetch = f0;
    setLang(l0, false);
    show('title');
    if (fails.length) {
      console.log('FAIL lang_said (' + fails.length + ')\n  ' + [...new Set(fails)].join('\n  '));
      process.exitCode = 1;
    } else console.log('PASS lang_said (안내 ' + NOTES.length + '가지 × 두 방향 · 숨은 막 셋)');
  })();
}
