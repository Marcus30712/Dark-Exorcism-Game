/* v0.11 업데이트 확인 — 홈 화면에 추가한 앱은 한번 열어 두면 새 판이 나와도 예전 화면에 머문다.
   빌드가 만드는 version.json(판 번호 한 줄)을 저장본 없이 물어보고, 더 높은 판이면 시작 화면에 알린다.
   출정 중에는 묻지 않는다(판을 끊지 않게). 누르면 새 index.html을 받아 새로 고친다. 저장은 그대로다. */
/* 이번 판에서 바뀐 점(한 줄씩, 셋까지). 판을 낼 때마다 고친다 → version.json 을 거쳐 예전 판의 팝업에 보인다 */
const WHATS_NEW = [
  '예전부터 있던 곁가지 막 셋에도 보스가 나옵니다. 유령 열차의 신호수, 뒤집힌 저택의 보이지 않는 오를라, 가면무도회의 태엽 무희입니다',
  '저마다 요령이 있습니다. 흔들리는 등은 거짓이고, 오를라는 거울 앞에서만 드러나고, 무희는 음악이 멎을 때만 맞습니다',
  '가면무도회는 이제 무희를 쓰러뜨려야 이깁니다. 가짜 손님을 찾아내면 음악이 멎습니다. 1분과 상은 그대로입니다'
];
const WHATS_NEW_EN = [
  'The three older side acts now have masters of their own: the Signal-Man on the ghost train, the Unseen Horla in the inverted house, and the Clockwork Dancer at the masquerade',
  'Each has its secret. The swinging lamp lies, the Horla shows only before a mirror, and the dancer can be hurt only when the music stops',
  'The masquerade is now won by bringing down the dancer; unmask an impostor and the music stops. The one minute and the rewards are unchanged'
];
const UPD_KEY = 'dark-exorcism-upd', // 「다시 시작하기」를 누른 새 판 번호(열린 뒤 한 번 확인하고 지움)
  UPD = {later: null, open: false}; // 「나중에」를 누른 새 판 번호(앱을 다시 열면 잊음)
function updNotes(j) {
  return (j && LANG === 'en' && Array.isArray(j.note_en) ? j.note_en : j && Array.isArray(j.note) ? j.note : []).filter(s => typeof s === 'string' && s).slice(0, 3);
}
/* v0.41 팝업: 새 판 번호 · 바뀐 점 · 기록이 남는다는 안내 */
function updPop(ver, notes) {
  if (UPD.later === ver || modal !== 'title') return;
  $('#updPopVer').textContent = `${GAME_VER} → ${ver}`;
  const ul = $('#updNote');
  ul.innerHTML = '';
  ul.hidden = !notes.length;
  for (const s of notes) {
    const li = document.createElement('li');
    li.textContent = s; // 인터넷에서 온 글이라 글자로만 넣는다
    ul.appendChild(li);
  }
  $('#updRec').textContent = _t('과업 {a} · 실링 {b} · 연 퇴마사 {c}', {a: meta.done.length, b: meta.coins, c: Object.keys(CHARS).filter(k => unlocked('char:' + k)).length});
  $('#updPop').hidden = false;
  UPD.open = true;
}
/* 다시 열린 뒤 한 번: 새 판이면 「기록은 그대로」, 아직 옛 판이면(사이트에 퍼지는 중) 팝업을 되풀이하지 않는다 */
function updWelcome() {
  let v = null;
  try {
    v = localStorage.getItem(UPD_KEY);
    localStorage.removeItem(UPD_KEY);
  } catch (_) {}
  if (!v) return;
  if (verNewer(v, GAME_VER)) {
    UPD.later = v;
    toast(_t('새 판이 아직 퍼지는 중입니다. 잠시 뒤 다시 해 주세요'));
  } else toast(_t('{v}로 바뀌었습니다. 기록은 그대로입니다', {v: GAME_VER}));
}
function verNewer(a, b) {
  if (!a || !b) return false;
  const p = s =>
      String(s)
        .replace(/^v/, '')
        .split('.')
        .map(n => parseInt(n, 10) || 0),
    x = p(a),
    y = p(b);
  for (let i = 0; i < Math.max(x.length, y.length); i++)
    if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}
let updBusy = false;
/* manual: 설정의 「업데이트 확인」 단추로 부른 경우 — 결과를 꼭 알려 준다 */
async function checkUpdate(manual) {
  if (!manual && modal !== 'title') return;
  if (updBusy) return;
  // 파일로 직접 연 경우(file://)에는 물어볼 서버가 없다
  if (typeof location !== 'undefined' && !/^https?:$/.test(location.protocol)) {
    if (manual) toast(_t('인터넷에 닿지 않아 확인하지 못했습니다'));
    return;
  }
  updBusy = true;
  try {
    const r = await fetch('version.json?t=' + Date.now(), {cache: 'no-store'});
    if (!r.ok) throw new Error('http');
    const j = await r.json(),
      ver = j.ver;
    if (verNewer(ver, GAME_VER)) {
      l10nSay($('#updText'), () => _t('새 판이 나왔습니다: {ver} (지금 {GAME_VER})', {ver, GAME_VER}));
      $('#updBar').hidden = false;
      fitTitle();
      UPD.ver = ver;
      if (!manual) updPop(ver, updNotes(j));
      if (manual) toast(_t('새 판이 나왔습니다: {ver}. 시작 화면에서 받을 수 있습니다', {ver}));
    } else {
      $('#updBar').hidden = true;
      fitTitle();
      if (manual) toast(_t('최신 판입니다 ({GAME_VER})', {GAME_VER}));
    }
  } catch (e) {
    if (manual) toast(_t('인터넷에 닿지 않아 확인하지 못했습니다'));
  } finally {
    updBusy = false;
  }
}
async function applyUpdate(reload) {
  try {
    const reg = navigator.serviceWorker && (await navigator.serviceWorker.getRegistration());
    if (reg) reg.update();
  } catch (e) {}
  try {
    await fetch('./index.html', {cache: 'reload'}); // 브라우저가 붙들고 있는 예전 파일을 밀어낸다
  } catch (e) {}
  (reload || (() => location.reload()))();
}
const updGo = () => {
  $('#updBtn').disabled = $('#updGo').disabled = true;
  $('#updGo').textContent = _t('새 판을 받는 중…');
  try {
    if (UPD.ver) localStorage.setItem(UPD_KEY, UPD.ver);
  } catch (_) {}
  $('#updText').textContent = _t('새 판을 받는 중…');
  applyUpdate();
};
$('#updBtn').onclick = $('#updGo').onclick = updGo;
$('#updLater').onclick = () => {
  UPD.later = UPD.ver;
  UPD.open = false;
  $('#updPop').hidden = true;
};
// 팝업이 떠 있는 동안 글쇠가 뒤의 시작 화면으로 새지 않게
addEventListener('keydown', e => {
  if (!UPD.open) return;
  e.stopImmediatePropagation();
  if (e.code === 'Escape') $('#updLater').onclick();
}, true);
$('#updCheckBtn').onclick = () => checkUpdate(true);
$('#updVer').textContent = GAME_VER;
addEventListener('load', () => {
  updWelcome();
  checkUpdate();
});
addEventListener('pageshow', () => checkUpdate());
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) checkUpdate(); // 홈 화면 앱을 다시 열었을 때
});
