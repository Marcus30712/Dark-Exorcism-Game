/* v0.11 업데이트 확인 — 홈 화면에 추가한 앱은 한번 열어 두면 새 판이 나와도 예전 화면에 머문다.
   빌드가 만드는 version.json(판 번호 한 줄)을 저장본 없이 물어보고, 더 높은 판이면 시작 화면에 알린다.
   출정 중에는 묻지 않는다(판을 끊지 않게). 누르면 새 index.html을 받아 새로 고친다. 저장은 그대로다. */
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
    const ver = (await r.json()).ver;
    if (verNewer(ver, GAME_VER)) {
      $('#updText').textContent = _t('새 판이 나왔습니다: {ver} (지금 {GAME_VER})', {ver, GAME_VER});
      $('#updBar').hidden = false;
      if (manual) toast(_t('새 판이 나왔습니다: {ver}. 시작 화면에서 받을 수 있습니다', {ver}));
    } else {
      $('#updBar').hidden = true;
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
$('#updBtn').onclick = () => {
  $('#updBtn').disabled = true;
  $('#updText').textContent = _t('새 판을 받는 중…');
  applyUpdate();
};
$('#updCheckBtn').onclick = () => checkUpdate(true);
$('#updVer').textContent = GAME_VER;
addEventListener('load', () => checkUpdate());
addEventListener('pageshow', () => checkUpdate());
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) checkUpdate(); // 홈 화면 앱을 다시 열었을 때
});
