/* ======================= v0.82 창이 떠 있을 때의 글쇠(PC) =======================
   Tab으로 단추를 옮겨 다니고, 빈칸 · Enter로 누르고, 화살표로 소리 막대와 긴 글을 움직인다.
   (싸우는 중의 글쇠와 창마다의 숫자 글쇠는 10_ui.js의 keydown)
   ① Tab은 여기서 직접 옮긴다. 브라우저에 맡기면 크롬은 앞 창에서 누른 단추의 자리부터 세어 새 창의 단추를 건너뛰고 주소 칸으로 나간다
      (거기서 Enter를 누르면 새로 고쳐져 판을 잃는다). 맥의 사파리는 단추를 아예 건너뛴다.
      판이 있는 동안에는 창 안에서 돌고, 판이 없을 때는 맨 끝에서 브라우저의 단추로 나갈 수 있다
   ② 누른 단추가 새로 그려져 사라지면(퇴마사 · 선술집 · 안내서의 갈래) 그 단추로 초점을 되돌린다. 더 누를 수 없게 됐으면(다 샀거나 실링이 모자람)
      자리만 기억했다가 다음 Tab이 이어 간다: 옆의 단추로 옮겨 주면 이어 누르던 빈칸이 다른 것을 산다
   ③ 창이 뜨기 전부터 누르고 있던 글쇠는 뗄 때까지 듣지 않는다: 걷다가 창이 뜨면 그 창이 저절로 내려간다
   ④ 마우스로 누른 단추를 빈칸이 또 누르지 않는다: 빈칸은 싸움의 「부름」이라 무심코 눌려 같은 것을 다시 산다. Tab으로 옮겨 간 단추만 눌린다.
      Enter는 누르고 있어도 한 번만 누른다: 브라우저는 되풀이해 누르므로 「출정 포기」(두 번이면 끝)가 그대로 끝났다
   ⑤ 아무것도 고르지 않았으면 화살표 · 빈칸 · PageDown이 창을 굴린다. 글쇠를 누를 때만 초점을 옮기므로 휴대폰에는 아무 일도 없다 */
const keyNew = new Set(), // 지금 창이 뜬 뒤에 새로 누른 글쇠
  KEY_ROLL = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'PageUp', 'PageDown', 'Home', 'End']);
let keyNav = false, // 초점을 Tab으로 옮기는 중. 마우스나 손가락으로 누르면 풀린다
  keyOff = false, // ④로 막은 빈칸. 떼는 순간에 단추를 누르는 브라우저가 있어 그때도 막는다
  keyLost = -1, // ②의 자리
  keyWin = 0; // 몇째로 뜬 창인가. 같은 창을 다시 그린 것(카드 섞기 · 언어)은 이어진 창으로 본다
/* 창이 열리고 닫힐 때 show()가 부른다. modal을 바꾸기 전에 */
function keyShow(id) {
  keyNew.clear();
  keyLost = -1;
  if (id !== modal) keyWin++;
}
const keyAt = () => {
  const a = document.activeElement;
  return a && a !== document.body && a.id !== 'overlay' && !a.disabled && a.isConnected !== false ? a : null;
};
/* 창 안에서 지금 누를 수 있는 것들을 차례대로. 겹쳐 두고 감춘 칸(출정 준비의 고르는 곳)과 접어 둔 칸은 뺀다 */
const winStops = () =>
  [...$(UPD.open ? '#updPop' : '#' + modal).querySelectorAll('button,input,select,textarea,summary,a[href]')].filter(x => {
    if (x.disabled || !x.getClientRects().length || getComputedStyle(x).visibility === 'hidden') return false;
    const d = x.closest('details:not([open])');
    return !d || (x.matches('summary') && x.parentElement === d);
  });
function winTab(e) {
  if (e.code !== 'Tab' || e.ctrlKey || e.altKey || e.metaKey) return;
  keyNav = true;
  const L = winStops(),
    n = L.length,
    i = L.indexOf(keyAt()),
    back = e.shiftKey ? 1 : 0,
    to = i >= 0 ? i + 1 - 2 * back : keyLost >= 0 ? keyLost - back : back ? n - 1 : 0;
  if (i >= 0 && (to < 0 || to >= n) && !UPD.open && (!G || G.over)) return; // 판이 없을 때는 끝에서 브라우저의 단추로
  e.preventDefault();
  keyLost = -1;
  if (n) L[(to + n) % n].focus();
}
function winKey(e) {
  if (e.repeat && !keyNew.has(e.code)) {
    e.preventDefault(); // ③
    return;
  }
  const a = keyAt(),
    on = a && a.tagName === 'BUTTON';
  if (on && e.repeat && /Enter$/.test(e.code)) e.preventDefault();
  else if (on && e.code === 'Space' && !keyNav) {
    keyOff = true; // ④
    e.preventDefault();
  } else if (!a && KEY_ROLL.has(e.code)) {
    const ov = $('#overlay'); // ⑤
    ov.tabIndex = -1;
    ov.focus({preventScroll: true});
  }
}
addEventListener(
  'keydown',
  e => {
    if (!e.repeat) keyNew.add(e.code);
    if (modal && modal !== 'status') winTab(e);
  },
  true
);
addEventListener('keyup', e => {
  keyNew.delete(e.code);
  if (e.code === 'Space' && keyOff) {
    keyOff = false;
    e.preventDefault();
  }
});
addEventListener('pointerdown', () => (keyNav = false), true);
/* ② */
addEventListener(
  'click',
  () => {
    const a = keyNav && modal && keyAt();
    if (!a) return;
    const w = keyWin,
      L = winStops(),
      i = L.indexOf(a);
    if (i < 0) return;
    setTimeout(() => {
      if (keyWin !== w || keyAt()) return;
      const N = winStops(),
        to = a.id ? N.find(x => x.id === a.id) : N.length === L.length && N[i]; // 이름표가 없는 단추는 수가 그대로일 때만 같은 자리
      if (to) to.focus({preventScroll: true});
      else keyLost = i;
    });
  },
  true
);
