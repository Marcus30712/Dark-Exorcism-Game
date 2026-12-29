/* ======================= v0.81 게임을 탭 두 개에 열어 두었을 때 =======================
   저장은 브라우저에 한 칸인데 탭마다 켤 때 읽은 진행(meta)을 따로 들고 있다. 그래서 열어 둔 채 잊은 탭이 설정 하나만 저장해도,
   그 탭이 열릴 때의 진행으로 다른 탭에서 얻은 실링과 기록을 덮었다. 이제 다른 탭이 적은 것이 있으면 먼저 받아 온 뒤에 적는다.
   받아 오면 들고 있던 진행은 통째로 바뀐다(다른 탭에서 저장 코드를 불러왔거나 처음부터 다시 시작한 것도 따른다). 그러므로
   **진행을 바꾸는 코드는 바꾼 그 자리에서 saveMeta()를 부른다**: 안 적고 들고 있으면 받아 올 때 사라진다(two_tabs 시험의 ⑨). */

/* 다른 탭이 적은 것이 있으면 받아 온다. 언제 불러도 되고, 없으면 글 하나를 견주고 끝난다 */
function metaSync() {
  if (LAB) return false;
  let raw = null;
  try {
    raw = localStorage.getItem(SAVE_KEY);
  } catch (e) {}
  if (raw == null || raw === SAVE_SEEN) return false; // 비워진 칸은 따르지 않는다(브라우저가 지웠을 수 있다). 다음 저장 때 다시 적힌다
  const s = saveParse(raw);
  if (!s) return false;
  SAVE_SEEN = raw;
  const set0 = JSON.stringify(meta.set),
    run = G && !G.over && G.goal0 ? {own: meta.done.slice(G.done0), v: {}} : null;
  if (run) for (const t of TASKS) if (t.id in G.goal0) run.v[t.id] = V(t.key);
  metaTake(s);
  if (run) {
    // 하던 판의 「이번에 이룬 과업」과 「앞 → 뒤」에 다른 탭의 것이 섞이지 않게
    const own = run.own.filter(id => meta.done.includes(id));
    meta.done = [...meta.done.filter(id => !own.includes(id)), ...own];
    G.done0 = meta.done.length - own.length;
    for (const t of TASKS) if (t.id in run.v) G.goal0[t.id] += V(t.key) - run.v[t.id];
  }
  if (JSON.stringify(meta.set) !== set0) {
    applyPerf();
    resize();
    VFXS.dk.key = '';
    trReset();
  }
  if (SYNC_DRAW[modal]) SYNC_DRAW[modal]();
  return true;
}
/* 진행을 s로 바꾼다. 단추들이 붙들고 있는 큰 칸(meta.set · meta.hub …)은 그대로 두고 속만 바꾼다 */
function metaTake(s) {
  const n = metaFill(Object.assign(metaBlank(), s));
  taleNorm(n);
  for (const k of Object.keys(meta)) if (!(k in n)) delete meta[k];
  for (const k in n) {
    const a = meta[k];
    if (!a || plainObj(a) !== a || plainObj(n[k]) !== n[k]) {
      meta[k] = n[k];
      continue;
    }
    for (const i of Object.keys(a)) if (!(i in n[k])) delete a[i];
    Object.assign(a, n[k]);
  }
  if (!meta.set.lang) meta.set.lang = LANG;
}
/* 보고 있던 창의 글을 새 진행으로. 판을 하는 중의 창은 판의 것만 적혀 있어 그대로 둔다 */
const SYNC_DRAW = {
  title: () => renderTitle(),
  prep: () => {
    renderTitle(); // 고른 퇴마사가 다시 잠겼으면 열린 퇴마사로 바꾼다
    openPrep();
  },
  shop: () => renderShop(),
  hub: () => renderHub(),
  arch: () => {
    archAt.log = 0; // 새 판이 앞에 끼면 줄이 밀리고, 불러온 진행에는 그 줄이 없을 수 있다
    renderArch();
  },
  codex: () => renderCodex(),
  settings: () => openSettings(prevScreen)
};
/* 받아 오는 때: 다른 탭이 저장했다고 브라우저가 알려 줄 때, 이 탭으로 돌아왔을 때, 그리고(알림을 놓쳤을까 봐) 무엇을 누르기 바로 앞.
   판이 끝날 때는 endGame이 직접 부른다 */
addEventListener('storage', e => {
  if (e.key === SAVE_KEY) metaSync();
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) metaSync();
});
addEventListener('focus', () => metaSync());
addEventListener('pageshow', () => metaSync());
addEventListener('pointerdown', () => metaSync(), true);
addEventListener('keydown', () => metaSync(), true);
