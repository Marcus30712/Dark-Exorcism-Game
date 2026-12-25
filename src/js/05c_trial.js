/* ======================= v0.32 체험판과 완전판 =======================
   체험판은 제1~3막(원정은 세 번째까지. v0.36, 그 전에는 제5막까지), 완전판은 제10막까지. 완전판 코드를 넣으면 이 기기에 기억한다.
   코드 원문은 저장소 어디에도 적지 않는다. 여기에는 되돌려 읽을 수 없는 값(FULL_HASH)만 있다. 바꾸려면 node tools/full_code.js <새 코드>.
   게임 파일이 공개라 가벼운 자물쇠다: 코드를 고칠 줄 아는 사람은 풀 수 있다. */
const TRIAL_END = 2, // 제3막
  FULL_KEY = 'dark-exorcism-full';
let FULL_HASH = 'a6a76a2d3554ae',
  FULL_LOADED; // 저장 칸에서 읽은 값(없으면 null, 아직 안 읽었으면 undefined)
/* 대소문자·빈칸·줄표는 가리지 않는다 */
function codeHash(s) {
  const t =
    'DARK EXORCISM|' +
    String(s == null ? '' : s)
      .normalize('NFKC')
      .toUpperCase()
      .replace(/[^0-9A-Z가-힣]/g, '');
  let a = 0x9e3779b9,
    b = 0x5bd1e995;
  for (let n = 0; n < 4000; n++)
    for (let i = 0; i < t.length; i++) {
      a = Math.imul(a ^ (t.charCodeAt(i) + n), 2654435761);
      b = Math.imul(b ^ (a >>> 13) ^ t.charCodeAt(i), 1597334677);
      a ^= b >>> 11;
    }
  return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 8).toString(16).padStart(6, '0');
}
function fullOn() {
  if (LAB) return true;
  if (FULL_LOADED === undefined) {
    FULL_LOADED = null;
    try {
      FULL_LOADED = localStorage.getItem(FULL_KEY);
    } catch (e) {}
  }
  return FULL_LOADED === FULL_HASH;
}
function tryCode(s) {
  if (codeHash(s) !== FULL_HASH) return false;
  FULL_LOADED = FULL_HASH;
  try {
    localStorage.setItem(FULL_KEY, FULL_HASH);
  } catch (e) {} // 저장이 막힌 브라우저에서는 창을 닫을 때까지만
  return true;
}
/* 체험판으로 되돌림(시험이 씀) */
function fullLock() {
  FULL_LOADED = null;
  try {
    localStorage.removeItem(FULL_KEY);
  } catch (e) {}
}
const rushEnd = () => (fullOn() ? ACT1_END : TRIAL_END);
/* 방금 끝난 막·원정이 체험판의 끝인가 */
const trialStop = () => !fullOn() && G.stage >= TRIAL_END && (G.mode === 'normal' || G.mode === 'rush');
function openTrialEnd(next) {
  const rush = G.mode === 'rush';
  openPick(
    'TRIAL CLEAR',
    _t('체험판은 여기까지입니다'),
    rush
      ? _t('세 번의 원정을 마쳤습니다. 코드를 넣으면 지금 이 출정 그대로 네 번째 원정으로 이어집니다.')
      : _t('세 막을 버텨 냈습니다. 코드를 넣으면 지금 이 출정 그대로 제4막으로 이어집니다.'),
    [
      {
        ic: '<span class="seal" style="background:#2f6b5a">4</span>',
        badge: _t('완전판'),
        name: rush ? _t('코드를 넣고 네 번째 원정으로') : _t('코드를 넣고 제4막으로'),
        desc: _t('가진 무기와 레벨이 그대로 이어집니다.'),
        f: () => openCode(next)
      },
      {
        ic: '<span class="seal" style="background:#7a2018">E</span>',
        badge: _t('체험판'),
        bc: 'door',
        name: _t('여기서 마친다'),
        desc: _t('체험판 완주로 기록되고 실링을 받습니다.'),
        f: () => {
          G.trialEnd = 1;
          show(null);
          endGame(false);
        }
      }
    ]
  );
}
const CODE_BAD = () => _t('코드가 맞지 않습니다. 다시 확인해 주세요.');
/* 출정 도중의 코드 창 */
function openCode(next) {
  $('#codeIn2').value = '';
  $('#codeMsg2').textContent = '';
  $('#codeGo2').onclick = () => {
    if (!tryCode($('#codeIn2').value)) {
      $('#codeMsg2').textContent = CODE_BAD();
      return;
    }
    renderCode();
    show(null);
    next();
  };
  $('#codeBack').onclick = () => openTrialEnd(next);
  show('code');
}
/* 시작 화면의 칸 */
function renderCode() {
  const f = fullOn();
  $('#codeBox').hidden = f;
  $('#fullBox').hidden = !f;
}
/* v0.57 코드 칸은 접어 두고, 누르면 펴고 접는다. 맨 아래에 있어서, 펴거나 틀렸다는 글이 붙으면 다 보이게 올린다 */
function codeSeen() {
  const p = $('#codePane');
  if (p.scrollIntoView) p.scrollIntoView({block: 'end'});
}
$('#codeOpen').onclick = () => {
  const p = $('#codePane');
  p.hidden = !p.hidden;
  $('#codeOpen').setAttribute('aria-expanded', String(!p.hidden));
  if (!p.hidden) {
    if ($('#codeIn').focus) $('#codeIn').focus();
    codeSeen();
  }
};
$('#codeGo').onclick = () => {
  const good = tryCode($('#codeIn').value);
  l10nSay($('#codeMsg'), good ? () => '' : CODE_BAD);
  if (!good) codeSeen();
  if (good) {
    $('#codeIn').value = '';
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }
  renderCode();
};
for (const [i, b] of [
  ['#codeIn', '#codeGo'],
  ['#codeIn2', '#codeGo2']
])
  $(i).addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      $(b).onclick();
    }
  });
