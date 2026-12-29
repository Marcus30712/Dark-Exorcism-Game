/* ======================= v0.81 출정 중의 「뒤로 가기」 =======================
   화면 끝을 밀거나 뒤로 단추를 누르면 묻지 않고 게임이 닫혀 하던 출정이 사라졌다. 이제 출정 중에 무엇을 누르면 방문 기록에 문턱을
   둘 둔다(화면과 주소는 그대로). 뒤로 가면 문턱 하나를 내려설 뿐이므로, 멈추고 나갈지 묻는다. 출정이 없으면 묻지 않고 그대로 나간다.
   · 문턱은 사람이 누른 그 순간에 둔다. 사파리는 저절로 만든 문턱을 건너뛴다(크롬 · 사파리 엔진에서 실제로 뒤로 가 보고 확인).
   · 둘인 까닭: 연달아 두 번 뒤로 가거나, 「취소」를 누른 뒤 멈춤 창을 닫으려고 또 뒤로 가도 다시 물을 수 있게.
   · 뒤로 갈 데가 없는 곳에는 두지 않는다. 아이폰 홈 화면 앱에 문턱이 생기면 왼쪽 끝에서 미는 손짓이 살아나, 이동하다가 멈춘다. */
const BACK_N = 2;
let backOn = 0, // 딛고 선 문턱의 수
  backEnd = false; // 게임보다 앞에 아무것도 없는가(여기서는 스스로 닫을 수 없다)
const backSafari = () => /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Android/.test(navigator.userAgent);
function backRead(s) {
  backOn = (s && s.dark) | 0;
  if (s) backEnd = !!s.end;
}
try {
  backRead(history.state); // 새로 고쳐도 문턱은 그대로 남아 있다
} catch (e) {}
function backArm() {
  if (backOn >= BACK_N || !G || G.over) return;
  try {
    if (!backOn && history.length < 2) {
      // 앞 화면이 없어도 뒤로 가면 닫히는 곳이 둘 있다: 안드로이드의 앱, 그리고 링크로 열린 사파리의 새 탭(닫히고 앞 탭으로 돌아간다)
      const link = backSafari() && !navigator.standalone && !!document.referrer;
      if (!link && !/Android/.test(navigator.userAgent)) return;
      backEnd = true;
      history.replaceState({end: true}, '');
    }
    while (backOn < BACK_N) {
      history.pushState({dark: backOn + 1, end: backEnd}, '');
      backOn++;
    }
  } catch (e) {}
}
/* 문턱에서 모두 내려선다(묻지 않고). 그다음의 「뒤로 가기」는 정말로 나간다 */
function backDown() {
  const n = backOn;
  backOn = 0;
  if (n) history.go(-n);
}
function backLeave() {
  if (!backEnd) return history.go(-1 - backOn);
  backDown();
  toast(_t('한 번 더 뒤로 가면 나갑니다'));
}
function backAsk() {
  if (!G || G.over) return;
  const t = performance.now();
  if (
    confirm(
      _t(
        '지금 나가면 하던 출정이 사라지고, 번 실링도 받지 못합니다.\n나갈까요?\n\n실링을 받고 끝내려면 「취소」를 누른 뒤 「출정 포기」를 고르세요.'
      )
    )
  )
    return backLeave();
  if (performance.now() - t > 100) {
    if (!backSafari()) backArm();
    return;
  }
  // 물음 창이 뜨자마자 사라졌다. 또 뒤로 가서 걷힌 것이면 곧 popstate가 와서 이 시계를 멈추고 다시 묻는다.
  // 오지 않으면 물음 창을 막아 둔 브라우저다: 붙잡아 두지 않는다
  backAsk._t = setTimeout(() => {
    backDown();
    toast(_t('한 번 더 뒤로 가면 하던 출정이 사라집니다'));
  }, 400);
}
addEventListener('popstate', e => {
  const was = backOn;
  backRead(e.state);
  if (backOn >= was) return; // 앞으로 가기, 스스로 내려선 것, 예전 사파리가 열자마자 보내는 알림
  if (!G || G.over) return backLeave();
  openPause(); // 고르는 창이 떠 있으면 이미 멈춰 있다
  clearTimeout(backAsk._t);
  backAsk._t = setTimeout(backAsk, 60); // 멈춘 화면이 그려진 뒤에
});
addEventListener('click', backArm); // 「출정」을 누른 그 클릭이 끝날 때 이미 출정 중이다
addEventListener('keydown', backArm);
