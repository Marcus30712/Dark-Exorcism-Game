/* v0.11 업데이트 확인 — 홈 화면에 추가한 앱은 한번 열어 두면 새 판이 나와도 예전 화면에 머문다.
   빌드가 만드는 version.json(판 번호 한 줄)을 저장본 없이 물어보고, 더 높은 판이면 시작 화면에 알린다.
   출정 중에는 묻지 않는다(판을 끊지 않게). 누르면 새 index.html을 받아 새로 고친다. 저장은 그대로다. */
/* 이번 판에서 바뀐 점(한 줄씩, 셋까지). 판을 낼 때마다 고친다 → version.json 을 거쳐 예전 판의 팝업에 보인다 */
const WHATS_NEW = [
  '난이도마다 강적의 싸우는 방법이 달라집니다. 엘리트와 보스 마흔이 보통에서는 새 기술을 하나씩, 어려움에서는 둘씩 더 씁니다. 모두 여든 가지입니다. 쉬움은 지금 그대로이고, 체력과 피해 숫자도 그대로입니다',
  '「밝은 자리로 피하라」는 필살기에서 그 자리에 서 있어도 맞던 고장을 고쳤습니다(악몽 · 밤의 백작 · 해를 쫓는 늑대). 쉬움에서도 고쳐졌습니다',
  '새 기술의 이름과 피하는 법은 퇴마 수첩의 괴물 도감에 있습니다. 어려움의 보스는 이제 다른 보스의 기술을 빌리지 않고 제 기술만 씁니다'
];
const WHATS_NEW_EN = [
  'Your strongest foes now fight differently by difficulty. Forty elites and bosses each gain one new art on Normal and two on Hard, eighty in all. Easy is as it was, and so are the numbers for health and damage',
  'Some deadly arts send you to a bright place for safety, yet struck you even there (Nightmare, the Count of the Night, the Sun-Chasing Wolf). That is mended, on Easy as well',
  'The name of each new art, and how to escape it, is in the Bestiary in the Casebook. Bosses on Hard no longer borrow the arts of others and use only their own'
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
