// v0.57 설정을 네 묶음으로: 열일곱 설정이(v0.80 「타격 연출」) 저마다 한 탭에, 돌아가기는 늘 위에, 저장 지우기는 떼어 놓음, 나란한 단추
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const fs = require('fs');
  const html = (fs.readFileSync('src/shell.html', 'utf8').match(/<section class="screen" id="settings"[\s\S]*?<\/section>/) || [''])[0],
    count = id => html.split(`id="${id}"`).length - 1;
  // 1. 묶음마다 들어 있는 것(설계서의 표)
  const WANT = {
    base: ['setVol', 'setBgm', 'setLang', 'setStory', 'setNums', 'setJoy'],
    view: ['setScale', 'setEnt', 'setGore', 'setVfx', 'setHit', 'setFxA', 'setShake', 'setFlash', 'setPerf', 'setRefine', 'setFps'],
    save: ['saveFileOut', 'saveFileIn', 'saveFilePick', 'saveFileN', 'saveCodeN', 'saveCodeText', 'saveCodeCopy', 'saveCodeLoad', 'saveCodeUndo', 'resetBtn'],
    app: ['updVer', 'updCheckBtn', 'a2hsBox', 'a2hsN', 'a2hsBtn', 'a2hsSteps', 'a2hsKeep', 'offlineN', 'diagN', 'diagText', 'diagCopy', 'diagClear']
  };
  const pane = {},
    cut = html.split(/<div class="setpane" id="pane-/);
  for (const s of cut.slice(1)) pane[s.slice(0, s.indexOf('"'))] = s;
  ok(Object.keys(pane).join() === 'base,view,save,app', '탭 넷의 차례 ' + Object.keys(pane).join());
  for (const k in WANT)
    for (const id of WANT[k]) {
      ok(count(id) === 1, `${id}가 ${count(id)}개`);
      ok(pane[k] && pane[k].includes(`id="${id}"`), `${id}가 ${k} 탭에 없음`);
    }
  ok(WANT.base.length + WANT.view.length === 17, '설정 열일곱');
  for (const id of ['setApTalk', 'setEntNote', 'perfNote']) ok(count(id) === 1, id + ' 없음');
  // 2. 돌아가기는 탭보다 위, 저장 지우기는 저장 탭의 맨 끝
  ok(html.indexOf('id="setBack"') > 0 && html.indexOf('id="setBack"') < html.indexOf('id="setTabs"') && html.indexOf('id="setTabs"') < html.indexOf('id="pane-base"'), '돌아가기 → 탭 → 내용');
  ok(pane.save && !/<(button|input|textarea|details)/.test(pane.save.slice(pane.save.indexOf('id="resetBtn"') + 14).split('</button>').slice(1).join('')), '저장 지우기 뒤에 다른 단추가 있음');
  ok(/class="danger"[\s\S]{0,200}id="resetBtn"/.test(html), '저장 지우기가 따로 떨어진 칸에 없음');
  // 3. 탭: 밖에서 열면 늘 「기본」, 언어를 바꾸면 보던 탭 그대로
  const T = typeof showSetTab === 'function' && typeof segPick === 'function';
  ok(T, 'showSetTab(탭)·segPick(고르기, 값)');
  if (T) {
    const shown = () => ['base', 'view', 'save', 'app'].filter(k => !$('#pane-' + k).hidden).join();
    G = null;
    renderTitle();
    show('title');
    openSettings('title');
    ok(modal === 'settings' && shown() === 'base', '처음엔 기본 (' + shown() + ')');
    for (const k of ['view', 'save', 'app', 'base']) {
      showSetTab(k);
      ok(shown() === k, k + ' 탭을 눌렀는데 ' + shown());
    }
    showSetTab('view');
    const l0 = LANG;
    switchLang(l0 === 'ko' ? 'en' : 'ko');
    ok(modal === 'settings' && shown() === 'view', '언어를 바꾸니 탭이 ' + shown());
    switchLang(l0);
    ok(shown() === 'view', '언어를 되돌리니 탭이 ' + shown());
    $('#setBack').onclick();
    ok(modal === 'title', '시작 화면에서 열었으면 시작 화면으로 (' + modal + ')');
    openSettings('title');
    ok(shown() === 'base', '다시 열면 기본');
    $('#setBack').onclick();
    newGame('professor', null, 0, 'normal', 'normal', 7);
    G.queue.length = 0;
    show('pause');
    $('#pauseSet').onclick();
    showSetTab('save');
    $('#setBack').onclick();
    ok(modal === 'pause', '정지에서 열었으면 정지로 (' + modal + ')');
    $('#pauseSet').onclick();
    ok(shown() === 'base', '정지에서 다시 열어도 기본');
    // 4. 나란한 단추: 값과 저장이 바뀌고, 아니라고 하면 되돌아간다
    const set0 = JSON.parse(JSON.stringify(meta.set)),
      saved = () => JSON.parse(localStorage.getItem(SAVE_KEY)).set;
    const CASES = [
      ['#setGore', 'gore', ['off', 'on']],
      ['#setVfx', 'vfx', ['off', 'soft', 'on']],
      ['#setHit', 'hit', ['off', 'soft', 'on']],
      ['#setScale', 'scale', ['small', 'big', 'mid']],
      ['#setPerf', 'perf', ['low', 'high', 'auto']],
      ['#setRefine', 'refine', ['off', 'on']],
      ['#setEnt', 'ent', ['2', '1']],
      ['#setFxA', 'fxA', ['0.4', '0.7', '1']]
    ];
    for (const [sel, key, vals] of CASES)
      for (const v of vals) {
        segPick($(sel), v);
        ok(String(meta.set[key]) === v && String(saved()[key]) === v && $(sel).value === v, `${sel}에서 ${v}를 눌렀는데 ${meta.set[key]}`);
      }
    const cf = global.confirm;
    let asked = 0;
    global.confirm = () => (asked++, false);
    segPick($('#setGore'), 'max');
    ok(asked === 1 && meta.set.gore === 'on' && $('#setGore').value === 'on', '「진하게」를 아니라고 했는데 ' + meta.set.gore + ' · ' + $('#setGore').value);
    global.confirm = () => (asked++, true);
    segPick($('#setGore'), 'max');
    ok(asked === 2 && meta.set.gore === 'max', '「진하게」를 켬');
    global.confirm = cf;
    // 4-2. 느려져서 꺼진 2배: 까닭이 적혀 있고, 2배를 다시 누르면 켜지면서 글도 바뀐다
    meta.set.ent = 2;
    entOff = true;
    openSettings('pause');
    ok($('#setEnt').value === '1' && /다시 켭니다/.test($('#setEntNote').textContent), '느려져 꺼진 2배의 까닭 ' + $('#setEntNote').textContent);
    segPick($('#setEnt'), '2');
    ok(entOff === false && meta.set.ent === 2, '2배를 다시 켬');
    ok(!/다시 켭니다/.test($('#setEntNote').textContent), '2배를 켰는데 옆 글이 그대로 ' + $('#setEntNote').textContent);
    // 5. 크기 숫자가 막대를 따라간다
    $('#setVol').oninput({target: {value: '35'}});
    ok(meta.set.vol === 35 && String($('#setVolN').textContent) === '35', '효과음 크기 숫자 ' + $('#setVolN').textContent);
    $('#setBgm').oninput({target: {value: '20'}});
    ok(meta.set.bgm === 20 && String($('#setBgmN').textContent) === '20', '배경음 크기 숫자 ' + $('#setBgmN').textContent);
    // 6. 오류 기록은 있을 때만 글상자가 보인다
    diagClear();
    openSettings('pause');
    ok($('#diagMore').hidden === true, '기록이 없는데 글상자가 보임');
    diagNote('시험', '한 건');
    openSettings('pause');
    ok($('#diagMore').hidden === false && $('#diagCopy').disabled === false, '기록이 있는데 글상자가 안 보임');
    diagClear();
    Object.assign(meta.set, set0);
    saveMeta();
    G = null;
    show('title');
  }
  if (fails.length) {
    console.log('FAIL settings_tabs (' + fails.length + ')\n  ' + [...new Set(fails)].join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS settings_tabs');
}
