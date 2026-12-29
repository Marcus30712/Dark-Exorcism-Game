// v0.81 출정 중의 「뒤로 가기」: 판을 멈추고 먼저 묻는다. (고치기 전: 화면 왼쪽 끝을 밀거나 뒤로 단추를 누르면 묻지 않고 판이 사라졌다)
// 브라우저의 방문 기록은 가짜로 둔다. 진짜 뒤로 가기는 tests/browser/back_guard.py
{
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  const fire = (t, e = {}) => { for (const f of __ev[t] || []) f(Object.assign({preventDefault() {}, stopPropagation() {}, target: {closest: () => null}, pointerId: 5, code: '', key: ''}, e)); };
  const tap = () => { fire('pointerdown'); fire('pointerup'); fire('click'); };
  // 물음 창은 사람이 읽고 누르는 동안(1초) 멈춰 있다. mute면 물음 창을 막아 둔 브라우저: 띄우지 않고 곧바로 「아니요」가 온다
  let asked = [], answer = false, said = '', mute = false, clock = 0; const now0 = performance.now.bind(performance); performance.now = () => now0() + clock;
  global.confirm = t => { if (mute) return false; asked.push(t); clock += 1000; return answer; };
  const toast0 = toast; toast = t => { said = t; };
  /* before = 게임보다 앞에 있던 화면의 수. at = 게임을 떠나 닿은 화면(바로 앞이면 before - 1), out = 앞이 없는데 사람이 뒤로 가서 앱이나 탭이 닫힘 */
  let H;
  const DROID = 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140 Mobile Safari/537.36', PC = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140 Safari/537.36',
    SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
  const open = (before, ua = DROID, extra = {}, from = '') => {
    H = {list: [null], i: 0, at: null, out: 0, get length() { return before + this.list.length; }, get state() { return this.list[this.i]; },
      pushState(s) { this.list = [...this.list.slice(0, this.i + 1), s]; this.i++; }, replaceState(s) { this.list[this.i] = s; },
      go(n) { const to = this.i + n; if (!n || to >= this.list.length) return; if (to >= 0) { this.i = to; fire('popstate', {state: this.list[to]}); } else if (before + to >= 0) this.at = before + to; },
      user(n = -1) { if (this.i + n < 0 && !before) this.out++; else this.go(n); }, back() { this.go(-1); }};
    global.history = H; asked = []; answer = false; said = ''; mute = false; if (typeof backOn !== 'undefined') { backOn = 0; backEnd = false; } // 새로 연 화면
    Object.defineProperty(global, 'navigator', {value: Object.assign({userAgent: ua, maxTouchPoints: 5, language: 'ko-KR'}, extra), configurable: true, writable: true}); document.referrer = from;
  };
  const run = () => { newGame('professor', [], 0, 'normal', 'normal', 5); G.queue.length = 0; show(null); }, alive = () => !!G && !G.over && H.at === null && !H.out;
  meta.set.story = false;

  // ① 시작 화면에서는 아무것도 하지 않는다: 뒤로 가면 그대로 나간다
  open(1); G = null; show('title'); tap(); ok(H.list.length === 1, '① 시작 화면에서는 방문 기록을 건드리지 않음'); H.user(); ok(H.at === 0 && !asked.length, '① 묻지 않고 나감');

  // ② 출정 중에 뒤로 → 판이 멈추고 묻는다. 「취소」면 판이 그대로 있다
  open(3); run(); tap(); const len = H.list.length; tap(); fire('keydown', {code: 'KeyW', key: 'w'}); ok(len > 1 && H.list.length === len, '② 문턱은 처음 누를 때만 놓임 ' + len + ' ' + H.list.length);
  const g = G; H.user();
  ok(alive(), '② 묻지 않고 나가 버리지 않음'); ok(modal === 'pause', '② 판이 멈춤 ' + modal);
  ok(asked.length === 1 && /나갈까요\?/.test(asked[0]) && /출정이 사라/.test(asked[0]) && /실링/.test(asked[0]) && /「출정 포기」/.test(asked[0]), '② 물음 ' + asked[0]);
  ok(G === g && !G.over, '② 「취소」를 누르면 판이 그대로');
  open(1); run(); fire('keydown', {code: 'KeyW', key: 'w'}); H.user(); ok(alive() && asked.length === 1, '② 글쇠만 눌러도 지킴');

  // ③ 이어서 하다가 또 뒤로 → 또 묻고, 「확인」이면 게임 바로 앞의 화면으로 나간다(더 앞까지 가지 않는다)
  open(3); run(); tap(); H.user(); $('#resumeBtn').onclick(); tap(); ok(modal === null, '③ 이어서 함'); answer = true; H.user(); ok(asked.length === 2 && H.at === 2, '③ 「확인」을 누르면 바로 앞 화면으로 ' + asked.length + ' ' + H.at);

  // ④ 「취소」를 누른 뒤 아무것도 누르지 않고 또 뒤로 가도 다시 묻는다(멈춤 창을 닫으려고 또 뒤로 가는 사람. 연달아 두 번 누른 사람).
  //    사파리는 사람이 누르지 않고 만든 문턱을 건너뛰므로, 누를 때 한꺼번에 둘을 둔다
  for (const [name, ua] of [['크롬', DROID], ['사파리', SAFARI]]) {
    open(2, ua); run(); tap(); H.user(); H.user(); ok(asked.length === 2 && alive(), '④ ' + name + ': 이어서 뒤로 가도 다시 물음 ' + asked.length + ' ' + H.at);
    tap(); H.user(); H.user(); ok(asked.length === 4 && alive(), '④ ' + name + ': 무엇을 누르면 다시 둘 ' + asked.length); answer = true; tap(); H.user(); ok(H.at === 1, '④ ' + name + ': 그 뒤에도 「확인」이면 바로 앞 화면으로 ' + H.at);
  }
  //    물음이 뜨기도 전에 연달아 두 번 누른 사람: 나가 버리지 않고, 물음은 한 번만
  for (const ua of [DROID, SAFARI, PC]) { open(1, ua); run(); tap(); const st0 = setTimeout, ct0 = clearTimeout, late = []; global.setTimeout = f => late.push(f); global.clearTimeout = i => { if (i) late[i - 1] = null; }; H.user(); H.user(); global.setTimeout = st0; global.clearTimeout = ct0; ok(alive(), '④ 연달아 두 번 눌러도 나가 버리지 않음'); for (const f of late) if (f) f(); ok(asked.length === 1 && alive(), '④ 연달아 눌러도 물음은 한 번 ' + asked.length); }
  //    물음이 뜨자마자(0.1초 안에) 또 뒤로 간 사람: 크롬은 물음 창을 걷고 뒤로 간다. 물음 창이 막힌 것으로 잘못 알고 놓아주지 않고, 다시 묻는다
  { open(1, PC); run(); tap(); const st0 = setTimeout, ct0 = clearTimeout, late = []; let at = 0; global.setTimeout = f => late.push(f); global.clearTimeout = i => { if (i) late[i - 1] = null; };
    const due = () => { const end = late.length; while (at < end) { const f = late[at++]; if (f) f(); } }; // 이제까지 맡긴 시계가 모두 울림
    H.user(); mute = true; due(); mute = false; H.user(); due(); due(); global.setTimeout = st0; global.clearTimeout = ct0;
    ok(alive() && asked.length === 1, '④ 물음이 뜨자마자 또 뒤로 가도 남아서 다시 물음 ' + H.at + ' ' + asked.length); }
  open(1, SAFARI); run(); tap(); const top = H.i; H.user(); ok(H.i === top - 1, '④ 사파리에서는 누르지 않은 사이에 문턱을 더 두지 않음(두면 그 앞의 화면까지 건너뛴다)');
  //    물음 창을 막아 둔 브라우저에서는 갇히지 않게, 한 번 더 뒤로 가면 나간다고 알리고 놓아준다
  open(1); run(); tap(); mute = true; H.user(); ok(modal === 'pause' && alive() && /한 번 더.*출정이 사라/.test(said), '④ 물음 창이 막힌 곳: 멈추고 알림 「' + said + '」'); H.user(); ok(H.at === 0, '④ 물음 창이 막힌 곳: 한 번 더 뒤로 가면 나감 ' + H.at);

  // ⑤ 고르는 창이 떠 있으면 그 창을 그대로 두고 묻는다
  open(1); run(); tap(); curOpts = genOptions(); renderLevel(); show('levelup'); H.user(); ok(modal === 'levelup' && asked.length === 1, '⑤ 레벨업 창에서도 묻고 창은 그대로 ' + modal);

  // ⑥ 판이 끝났으면 묻지 않고 한 번에 나간다
  open(2); run(); tap(); show(null); endGame(false); tap(); H.user(); ok(!asked.length && H.at === 1, '⑥ 결과 창에서는 한 번에 나감 ' + asked.length + ' ' + H.at);
  G = null; show('title');

  // ⑦ 앞에 아무 화면도 없을 때: 안드로이드는 뒤로 가면 앱이 닫히므로 지킨다. 여기서는 스스로 닫을 수 없으니 한 번 더 누르라고 알린다
  open(0); run(); tap(); H.user(); H.user(); ok(asked.length === 2 && alive(), '⑦ 안드로이드 앱도 지킴 ' + asked.length); tap(); answer = true; said = ''; H.user(); ok(/한 번 더.*나갑니다/.test(said) && !H.out, '⑦ 「확인」이면 한 번 더 누르라고 알림 「' + said + '」'); H.user(); ok(H.out === 1 && asked.length === 3, '⑦ 한 번 더 누르면 닫힘 ' + H.out + ' ' + asked.length);
  open(0); run(); tap(); show(null); endGame(false); G = null; show('title'); H.user(); ok(!asked.length && /한 번 더/.test(said) && !H.out, '⑦ 판이 없을 때도 알림 「' + said + '」'); H.user(); ok(H.out === 1, '⑦ 그다음은 닫힘');
  //    그 상태에서 새로 고쳐도(바닥의 표시가 방문 기록에 남아 있음) 나갈 데가 없다는 것을 잊지 않는다
  ok(H.list[0] && H.list[0].end, '⑦ 바닥에도 표시를 남김');

  // ⑧ 아이폰 홈 화면 앱과 주소를 쳐서 연 새 탭은 뒤로 갈 데가 없으므로 그대로 둔다(문턱을 만들면 왼쪽 끝에서 미는 손짓이 살아나, 이동하다가 판이 멈춘다).
  //    링크로 열린 사파리의 새 탭은 다르다: 앞이 없어 보여도, 뒤로 가면 탭이 닫히고 링크가 있던 탭으로 돌아간다
  open(0, SAFARI, {standalone: true}, 'https://example.com/'); run(); tap(); ok(H.list.length === 1, '⑧ 아이폰 홈 화면 앱은 그대로');
  open(0, SAFARI); run(); tap(); ok(H.list.length === 1, '⑧ 사파리에서 주소를 쳐서 연 새 탭은 그대로');
  open(0, SAFARI, {}, 'https://example.com/post'); run(); tap(); H.user(); H.user(); ok(asked.length === 2 && alive(), '⑧ 링크로 열린 사파리 탭은 지킴 ' + asked.length);
  open(2, SAFARI); run(); tap(); H.user(); ok(asked.length === 1 && alive(), '⑧ 아이폰 사파리에서 앞 화면이 있으면 지킴');
  open(0, PC, {maxTouchPoints: 0}, 'https://example.com/'); run(); tap(); ok(H.list.length === 1, '⑧ PC에서 앞 화면이 없으면 그대로');

  // ⑨ 뒤로 간 적이 없는데 오는 알림(예전 사파리는 열자마자 한 번 보냄)과 앞으로 가기에는 나가지도 묻지도 않는다
  open(1); run(); fire('popstate', {state: null}); ok(alive() && !asked.length && modal === null, '⑨ 열자마자 오는 알림');
  tap(); const n1 = H.list.length; H.user(); asked = []; H.go(1); ok(!asked.length && alive(), '⑨ 앞으로 가기'); $('#resumeBtn').onclick(); tap(); ok(H.list.length === n1, '⑨ 앞으로 돌아온 문턱을 그대로 씀 ' + H.list.length); H.user(); ok(asked.length === 1, '⑨ 그 뒤에도 묻는다');

  // ⑩ 방문 기록을 만질 수 없는 곳에서도 게임은 멀쩡하다
  open(1); H.pushState = () => { throw new Error('SecurityError'); }; run(); let bad = null; try { tap(); } catch (e) { bad = e; } ok(!bad, '⑩ 막힌 곳 ' + bad); delete global.history; try { tap(); } catch (e) { bad = e; } ok(!bad, '⑩ 방문 기록이 없는 곳 ' + bad);

  toast = toast0;
  if (fails.length) { console.log('FAIL back_guard (' + fails.length + ')\n  ' + fails.join('\n  ')); process.exitCode = 1; } else console.log('PASS back_guard');
}
