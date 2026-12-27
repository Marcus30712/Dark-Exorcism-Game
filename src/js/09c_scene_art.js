/* ======================= 막 이야기의 배경 그림 =======================
   막의 시작·끝 글마다 그 내용에 맞는 풍경(200×200칸) 한 장. v0.70부터 완성된 그림을 게임 파일 안에 담아 쓴다.
   그림은 09c1_scene_data.js 의 SCENE_PNG('0s' = 1막 시작, '0e' = 1막 끝, n1~n3 = 끝없는 밤), 그리는 코드는 tools/scenes/. */
function sceneURL(k) {
  return SCENE_PNG[k] ? 'data:image/png;base64,' + SCENE_PNG[k] : '';
}
/* 창에 배경을 깔거나(k) 걷는다('') */
function setSceneBg(el, k) {
  if (!el) return;
  const u = sceneURL(k);
  el.classList.toggle('withbg', !!u);
  el.dataset.sc = u ? k : '';
  el.style.setProperty('--sc', u ? `url(${u})` : 'none');
}
