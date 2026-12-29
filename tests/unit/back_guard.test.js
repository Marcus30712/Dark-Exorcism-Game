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
  /* before = 게임보다 앞에 있던 화면의 수. 게임 화면에서 더 뒤로 가면 left가 는다(게임이 닫힘) */
  let H;
  const open = (before, ua = 'Mozilla/5.0 (Linux; Android 14) Chrome/140', extra = {}) => {
    H = {list: [null], i: 0, left: 0, stuck: 0, get length() { return before + this.list.length; }, get state() { return this.list[this.i]; },
      pushState(s) { this.list = [...this.list.slice(0, this.i + 1), s]; this.i++; },
      back() { if (this.i > 0) { this.i--; fire('popstate', {state: this.list[this.i]}); } else if (before > 0) this.left++; else this.stuck++; },
      forward() { if (this.i < this.list.length - 1) { this.i++; fire('popstate', {state: this.list[this.i]}); } }};
    global.history = H; asked = []; answer = false; said = ''; mute = false; if (typeof backOn !== 'undefined') backOn = backEnd = false; // 새로 연 화면
    Object.defineProperty(global, 'navigator', {value: Object.assign({userAgent: ua, maxTouchPoints: 5, language: 'ko-KR'}, extra), configurable: true, writable: true});
  };
  const run = () => { newGame('professor', [], 0, 'normal', 'normal', 5); G.queue.length = 0; show(null); };
  meta.set.story = false;

  // ① 시작 화면에서는 아무것도 하지 않는다: 뒤로 가면 그대로 나간다
  open(1); G = null; show('title'); tap(); ok(H.list.length === 1, '① 시작 화면에서는 방문 기록을 건드리지 않음'); H.back(); ok(H.left === 1 && !asked.length, '① 묻지 않고 나감');

  // ② 출정 중에 뒤로 → 판이 멈추고 묻는다. 「취소」면 판이 그대로 있다
  open(1); run(); tap(); tap(); fire('keydown', {code: 'KeyW', key: 'w'}); ok(H.list.length === 2, '② 문턱은 하나만 ' + H.list.length);
  const g = G; H.back();
  ok(H.left === 0, '② 묻지 않고 나가 버리지 않음'); ok(modal === 'pause', '② 판이 멈춤 ' + modal);
  ok(asked.length === 1 && /나갈까요\?/.test(asked[0]) && /출정이 사라/.test(asked[0]) && /실링/.test(asked[0]) && /「출정 포기」/.test(asked[0]), '② 물음 ' + asked[0]);
  ok(G === g && !G.over, '② 「취소」를 누르면 판이 그대로');

  // ③ 이어서 하다가 또 뒤로 → 또 묻고, 「확인」이면 나간다
  $('#resumeBtn').onclick(); tap(); ok(H.list.length === 2 && H.i === 1, '③ 다시 누르면 문턱이 다시 생김'); answer = true; H.back(); ok(asked.length === 2 && H.left === 1, '③ 「확인」을 누르면 나감 ' + asked.length + ' ' + H.left);

  // ④ 「취소」를 누른 뒤 아무것도 누르지 않고 또 뒤로 가도(안드로이드에서 멈춤 창을 닫으려고 누르는 사람) 다시 묻는다.
  //    사파리는 사람이 누르지 않고 만든 문턱을 건너뛰므로, 무엇을 누를 때까지 기다렸다가 둔다(미리 두면 그 문턱까지 건너뛴다)
  const SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
  open(1); run(); tap(); H.back(); H.back(); ok(asked.length === 2 && !H.left, '④ 이어서 뒤로 가도 다시 물음 ' + asked.length + ' ' + H.left);
  open(1, SAFARI); run(); tap(); H.back(); ok(asked.length === 1 && H.i === 0, '④ 사파리: 누르기 전에는 문턱을 두지 않음'); tap(); ok(H.i === 1, '④ 사파리: 누르면 문턱'); H.back(); ok(asked.length === 2 && !H.left, '④ 사파리: 다시 물음');
  //    물음 창을 막아 둔 브라우저에서는 갇히지 않게, 한 번 더 뒤로 가면 나간다고 알리고 놓아준다
  open(1); run(); tap(); mute = true; H.back(); ok(modal === 'pause' && !H.left && /한 번 더.*출정이 사라/.test(said), '④ 물음 창이 막힌 곳: 멈추고 알림 「' + said + '」'); H.back(); ok(H.left === 1, '④ 물음 창이 막힌 곳: 한 번 더 뒤로 가면 나감');

  // ⑤ 고르는 창이 떠 있으면 그 창을 그대로 두고 묻는다
  open(1); run(); tap(); curOpts = genOptions(); renderLevel(); show('levelup'); H.back(); ok(modal === 'levelup' && asked.length === 1, '⑤ 레벨업 창에서도 묻고 창은 그대로 ' + modal);

  // ⑥ 판이 끝났으면 묻지 않고 한 번에 나간다
  open(1); run(); tap(); show(null); endGame(false); tap(); H.back(); ok(!asked.length && H.left === 1, '⑥ 결과 창에서는 한 번에 나감 ' + asked.length + ' ' + H.left);
  G = null; show('title');

  // ⑦ 앞에 아무 화면도 없을 때: 안드로이드는 뒤로 가면 앱이 닫히므로 지키고, 아이폰 홈 화면 앱과 PC 새 창은 뒤로 갈 데가 없으므로 그대로 둔다
  //    (아이폰에 문턱을 만들면 왼쪽 끝에서 미는 손짓이 살아나, 이동하다가 판이 멈춘다)
  open(0); run(); tap(); ok(H.list.length === 2, '⑦ 안드로이드 앱은 지킴'); answer = true; H.back(); ok(asked.length === 1 && /한 번 더.*나갑니다/.test(said), '⑦ 여기서 닫을 수 없으면 한 번 더 누르라고 알림 「' + said + '」');
  open(0, SAFARI, {standalone: true}); run(); tap(); ok(H.list.length === 1, '⑦ 아이폰 홈 화면 앱은 그대로');
  open(2, SAFARI); run(); tap(); ok(H.list.length === 2, '⑦ 아이폰 사파리에서 앞 화면이 있으면 지킴');
  open(0, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140', {maxTouchPoints: 0}); run(); tap(); ok(H.list.length === 1, '⑦ PC에서 앞 화면이 없으면 그대로');

  // ⑧ 뒤로 간 적이 없는데 오는 알림(예전 사파리는 열자마자 한 번 보냄)과 앞으로 가기에는 나가지도 묻지도 않는다
  open(1); run(); fire('popstate', {state: null}); ok(!H.left && !asked.length && modal === null, '⑧ 열자마자 오는 알림');
  tap(); H.back(); H.forward(); ok(asked.length === 1 && !H.left && G && !G.over, '⑧ 앞으로 가기'); $('#resumeBtn').onclick(); tap(); ok(H.list.length === 2 && H.i === 1, '⑧ 앞으로 돌아온 문턱을 그대로 씀 ' + H.list.length); H.back(); ok(asked.length === 2, '⑧ 그 뒤에도 묻는다');

  // ⑨ 방문 기록을 만질 수 없는 곳에서도 게임은 멀쩡하다
  open(1); H.pushState = () => { throw new Error('SecurityError'); }; run(); let bad = null; try { tap(); } catch (e) { bad = e; } ok(!bad, '⑨ 막힌 곳 ' + bad); delete global.history; try { tap(); } catch (e) { bad = e; } ok(!bad, '⑨ 방문 기록이 없는 곳 ' + bad);

  toast = toast0;
  if (fails.length) { console.log('FAIL back_guard (' + fails.length + ')\n  ' + fails.join('\n  ')); process.exitCode = 1; } else console.log('PASS back_guard');
}
