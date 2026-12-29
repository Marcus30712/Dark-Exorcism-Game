/* ======================= v0.81 출정 중의 「뒤로 가기」 =======================
   화면 끝을 밀거나 뒤로 단추를 누르면 묻지 않고 게임이 닫혀 하던 출정이 사라졌다. 이제 출정 중에 무엇을 누르면 방문 기록에 문턱을
   하나 둔다(화면과 주소는 그대로). 뒤로 가면 문턱에서만 내려서므로, 멈추고 나갈지 묻는다. 출정이 없으면 묻지 않고 그대로 나간다.
   · 문턱은 사람이 누른 그 순간에 둔다. 사파리는 저절로 만든 문턱을 건너뛴다(크롬 · 사파리 엔진에서 실제로 뒤로 가 보고 확인).
   · 뒤로 갈 데가 없는 곳에는 두지 않는다. 아이폰 홈 화면 앱에 문턱이 생기면 왼쪽 끝에서 미는 손짓이 살아나, 이동하다가 멈춘다.
     안드로이드는 다르다: 앞에 아무것도 없으면 뒤로 가기가 앱을 닫는다. */
let backOn = false, // 지금 문턱에 올라서 있는가
  backEnd = false; // 게임보다 앞에 아무것도 없는가(여기서는 스스로 닫을 수 없다)
function backRead(s) {
  backOn = !!(s && s.dark);
  if (backOn) backEnd = !!s.end;
}
try {
  backRead(history.state); // 새로 고쳐도 문턱은 그대로 남아 있다
} catch (e) {}
function backArm() {
  if (backOn || !G || G.over) return;
  try {
    const first = history.length < 2;
    if (first && !/Android/.test(navigator.userAgent)) return;
    history.pushState({dark: 1, end: first || backEnd}, '');
    backRead(history.state);
  } catch (e) {}
}
function backLeave() {
  if (backEnd) toast(_t('한 번 더 뒤로 가면 나갑니다'));
  else history.back();
}
function backAsk() {
  if (!G || G.over) return;
  const t = performance.now();
  if (
    confirm(
      _t(
        '지금 나가면 하던 출정이 사라지고, 번 실링도 받지 못합니다. 나갈까요?\n\n실링을 받고 끝내려면 「취소」를 누른 뒤 「출정 포기」를 고르세요.'
      )
    )
  )
    return backLeave();
  if (performance.now() - t < 100) toast(_t('한 번 더 뒤로 가면 하던 출정이 사라집니다')); // 물음 창을 막아 둔 브라우저: 붙잡아 두지 않는다
  else if (!/AppleWebKit/.test(navigator.userAgent) || /Chrome|Android/.test(navigator.userAgent)) backArm(); // 멈춤 창을 닫으려고 또 뒤로 가는 사람
}
addEventListener('popstate', e => {
  const was = backOn;
  backRead(e.state);
  if (backOn || !was) return; // 앞으로 가기, 또는 예전 사파리가 열자마자 보내는 알림
  if (!G || G.over) return backLeave();
  openPause(); // 고르는 창이 떠 있으면 이미 멈춰 있다
  setTimeout(backAsk, 60); // 멈춘 화면이 그려진 뒤에
});
addEventListener('click', backArm); // 「출정」을 누른 그 클릭이 끝날 때 이미 출정 중이다
addEventListener('keydown', backArm);
