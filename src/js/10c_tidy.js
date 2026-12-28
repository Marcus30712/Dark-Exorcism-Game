/* ======================= v0.57 시작 화면 한 장 · 설정 네 묶음 =======================
   설계: docs/superpowers/specs/2026-12-25-title-settings-tidy-design.md
   시작 화면: 얼굴 여섯(#chars) + 보고 있는 퇴마사 카드 한 장(#charCard) + 그림 단추 넷(#titleMenu)
   설정: 탭 넷(#setTabs → #pane-*). 값은 지금까지처럼 <select>와 체크 칸이 들고, 나란한 단추는 그 위에 입힌 모습이다 */

/* ── 아이폰의 홈 화면 앱(v0.75) ──
   navigator.standalone은 iOS에만 있다. iOS 26부터 이런 앱은 맨 위(상태 표시줄 아래로 36점까지)를 흐리게 덮고, 화면을 상태 표시줄만큼 짧게 잡아 맨 아래에 빈 띠를 남긴다.
   이 이름표를 본 모양 규칙이 글을 흐린 띠 아래로 내리고(--sat) 페이지를 화면만큼 늘린다(src/shell.html 「v0.75」) */
if (navigator.standalone === true) document.documentElement.classList.add('iosapp');

/* ── 시작 화면 ── */
let titleView = null; // 카드에 보이는 퇴마사(잠긴 것도 됨). null이면 고른 퇴마사. 다른 창에 가면 show()가 비운다
function titleFaces() {
  const v = titleView || selChar;
  return Object.keys(CHARS).map(id => ({id, open: unlocked('char:' + id), sel: id === v}));
}
/* 얼굴을 누름: 열린 퇴마사면 고르고, 잠긴 퇴마사면 여는 방법만 보인다(고른 퇴마사는 그대로) */
function pickFace(id) {
  titleView = id;
  if (unlocked('char:' + id)) selChar = id;
  renderTitle();
}
/* 카드의 글. 여섯 사람 것을 한 자리에 겹쳐 두고 하나만 보인다 → 카드 높이가 늘 같아 아래가 출렁이지 않는다 */
function charCard(on) {
  return Object.keys(CHARS)
    .map(id => {
      const C = CHARS[id],
        open = unlocked('char:' + id),
        // 갈래마다 처음과 끝만(좁은 화면은 끝만): 전직 길 전부는 도움말 「직업과 전직」에 있다
        ways = C.branches.map(b => `<span class="way"><span>${b.tiers[0].name} → … </span>→ ${b.tiers[b.tiers.length - 1].name}</span>`);
      return (
        `<div class="cc${id === on ? ' on' : ''}"><h3>${C.name}<i>${open ? C.trait : _t('잠김')}</i></h3>` +
        `<p>${open ? C.desc : charLock(id)}</p>${open ? `<div class="path">${ways.join('')}</div>` : ''}</div>`
      );
    })
    .join('');
}
/* 시작 화면을 한 장에 담는다: 넘칠 때만 한 단계씩 줄인다. f1 난이도 설명을 뺌 → f2 소개 글도 뺌 → f3 간격과 단추를 촘촘히(shell.html의 v0.57 묶음).
   화면 높이로 어림하지 않고 실제로 잰다: 안전 여백 · 글꼴 · 언어 · 알림에 따라 필요한 높이가 저마다 다르다. 펴 둔 코드 칸은 세지 않는다 */
let titleEdge = 0; // 제목 글자의 오른쪽 끝
let titleGap = 0; // 그 단추 위의 빈 높이
let titleTop = 0; // 윗줄 단추의 아래 끝(화면 점). 배경의 달이 그 아래에 놓인다(titleMoon)
function fitTitle() {
  const T = $('#title'),
    o = $('#overlay'),
    pane = $('#codePane'),
    bt = $('#setBtn');
  if (T.hidden || o.hidden) return;
  for (let k = 0; k <= 3; k++) {
    for (let i = 1; i <= 3; i++) T.classList.toggle('f' + i, i <= k);
    if (o.scrollHeight - (pane.hidden ? 0 : pane.offsetHeight) <= o.clientHeight) break;
  }
  if (bt.getBoundingClientRect) {
    titleTop = bt.getBoundingClientRect().bottom + (o.scrollTop || 0) || 0;
    const q = [...T.querySelectorAll('h1 span')].find(e => e.offsetWidth);
    titleEdge = q ? q.getBoundingClientRect().right : 0;
    titleGap = bt.getBoundingClientRect().top + (o.scrollTop || 0) || 0;
  }
}
addEventListener('resize', fitTitle);
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', fitTitle); // 글꼴이 늦게 오면 글 높이가 바뀐다
/* v0.67 상태창 · 결과 · 클럽 · 기록관(v0.68부터 멈춤 창)도 한 장에 담는다: 넘칠 때만 f1 → f2 → …를 차례로 붙인다(무엇을 줄이는지는 shell.html의 v0.67 · v0.68 묶음).
   고를 수 있는 글을 모두 겹쳐 놓고(.all) 가장 긴 것으로 잰다 → 다른 것을 골라도 줄었다 늘었다 하지 않는다. 높이를 정해 둔 창(넓은 화면의 상태창과 기록관)은 맨 끝의 단추가 창 밖으로 밀려나는지도 본다 */
const FIT_WIN = {status: 3, over: 3, hub: 3, arch: 3, pause: 2, pick: 2, codex: 3}; // pick은 바꾸는 창(v0.75), codex는 괴물 도감(v0.76)일 때만 줄어든다
function fitWin(id) {
  const n = FIT_WIN[id],
    S = $('#' + id),
    o = $('#overlay'),
    end = e => e.getBoundingClientRect().bottom;
  if (!n || S.hidden || o.hidden || !S.getBoundingClientRect) return;
  if (id === 'codex' && codexTab !== 'dogam') return; // 나머지 탭은 내려 보는 목록이다
  S.classList.add('all');
  for (let k = 0; k <= n; k++) {
    for (let i = 1; i <= n; i++) S.classList.toggle('f' + i, i <= k);
    if (id === 'codex') dgNames();
    if (o.scrollHeight <= o.clientHeight && end(S.lastElementChild) <= end(S) + 1) break;
  }
  if (id === 'codex') S.style.setProperty('--dgl', S.querySelector('.dg-s').offsetHeight + 'px'); // 글이 가장 길 때의 그림 높이: 앞뒤 단추는 이 안에 두어 무엇을 골라도 제자리다
  S.classList.remove('all');
  if (id === 'codex') dgDraw();
}
const fitNow = () => fitWin(modal);
addEventListener('resize', fitNow);
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', fitNow);
/* 그림 단추의 도트(16×16) */
// prettier-ignore
const MENU_ART = {
  /* 클럽: 등불이 켜진 문 */
  club: g => {
    g.r(3, 2, 8, 13, '#3a2418').r(4, 3, 6, 12, '#7a4a28').r(4, 3, 1, 12, '#96603a');
    g.r(5, 4, 4, 4, '#5a341c').r(6, 5, 2, 2, '#ffd27a').r(5, 9, 4, 5, '#5a341c').r(6, 10, 2, 3, '#6a4024').d(9, 9, '#e8c060');
    g.r(2, 15, 10, 1, '#8a8494').r(12, 4, 3, 1, '#c9a24a').r(12, 5, 3, 4, '#ffd27a').r(13, 6, 1, 2, '#fff6d0').r(12, 9, 3, 1, '#c9a24a').d(13, 3, '#c9a24a').d(11, 3, '#8a6a34').d(12, 2, '#8a6a34');
  },
  /* 퇴마 수첩: 끈으로 묶은 붉은 가죽 수첩 */
  book: g => {
    g.r(2, 2, 11, 13, '#3a1214').r(3, 2, 10, 12, '#8a2a24').r(3, 2, 1, 12, '#5a1a18').r(4, 2, 9, 1, '#b04a3a');
    g.r(4, 13, 9, 1, '#efe6d2').r(13, 3, 1, 11, '#d6c8a8').r(4, 14, 10, 1, '#5a1a18');
    g.r(5, 5, 4, 5, '#e0c070').r(6, 6, 2, 3, '#8a2a24').d(6, 7, '#e0c070').d(7, 7, '#e0c070').r(11, 2, 1, 12, '#c9a24a').r(10, 7, 3, 2, '#c9a24a').d(11, 8, '#5a3a14');
  },
  /* 기록관: 책과 두루마리가 꽂힌 서가 */
  arch: g => {
    g.r(1, 1, 14, 14, '#3a2418').r(2, 2, 12, 5, '#1c1210').r(2, 9, 12, 5, '#1c1210').r(1, 7, 14, 1, '#7a4a28').r(1, 14, 14, 1, '#7a4a28').r(1, 1, 14, 1, '#96603a');
    g.r(2, 3, 2, 4, '#9c3a30').r(4, 2, 2, 5, '#4a6a8a').r(6, 3, 1, 4, '#c9a24a').r(7, 3, 2, 4, '#5a8a5a').r(10, 4, 3, 3, '#e8dfc8').d(11, 5, '#a08a5a');
    g.r(2, 10, 3, 4, '#e8dfc8').r(2, 11, 3, 1, '#c23b2a').r(6, 9, 2, 5, '#7a4a7a').r(8, 10, 2, 4, '#9c3a30').r(10, 9, 1, 5, '#e0c070').r(11, 10, 3, 4, '#4a6a8a');
    g.d(4, 3, '#c9d8e8').d(7, 4, '#a8d0a0').d(6, 10, '#c0a0c0').d(11, 11, '#c9d8e8');
  },
  /* 수련장: 과녁을 단 짚 허수아비 */
  hall: g => {
    g.r(7, 1, 2, 14, '#7a4a28').r(2, 6, 12, 2, '#96603a').r(4, 15, 8, 1, '#5a341c').r(6, 14, 4, 1, '#7a4a28');
    g.e(8, 2.5, 2, 1.8, '#e0c070').d(7, 2, '#3a2418').d(9, 2, '#3a2418').r(4, 5, 8, 8, '#d8b460').r(4, 5, 8, 1, '#f0d890').r(4, 12, 8, 1, '#a8843a').r(3, 6, 1, 2, '#e0c070').r(12, 6, 1, 2, '#e0c070');
    g.e(8, 9, 2.6, 2.6, '#c23b2a').e(8, 9, 1.4, 1.4, '#fff6e0').d(8, 9, '#c23b2a').d(5, 13, '#d8b460').d(10, 13, '#d8b460').l(12, 3, 9, 8, '#c8ccd6').d(13, 2, '#8a5a2b').d(12, 3, '#c9a24a');
  }
};
const menuPics = {};
function menuArt(k) {
  if (menuPics[k]) return menuPics[k];
  const g = new PX(16);
  MENU_ART[k](g);
  const c = document.createElement('canvas');
  c.width = c.height = 16;
  const x = c.getContext('2d');
  g.m.forEach((v, i) => {
    if (!v) return;
    x.fillStyle = v;
    x.fillRect(i % 16, (i / 16) | 0, 1, 1);
  });
  return (menuPics[k] = c.toDataURL());
}
function titleMenu() {
  for (const [id, k, n] of [
    ['#hubBtn', 'club', _t('클럽')],
    ['#codexBtn', 'book', _t('퇴마 수첩')],
    ['#archBtn', 'arch', _t('기록관')],
    ['#shopBtn', 'hall', _t('수련장|단추')]
  ])
    $(id).innerHTML = `<img src="${menuArt(k)}" alt=""><span>${n}</span>`;
}

/* ── 설정 ── */
let setTab = 'base';
function showSetTab(k) {
  setTab = k;
  for (const id of ['base', 'view', 'save', 'app']) {
    $('#pane-' + id).hidden = id !== k;
    $('#tab-' + id).setAttribute('aria-selected', String(id === k));
  }
  if (modal === 'settings') $('#overlay').scrollTop = 0;
}
for (const id of ['base', 'view', 'save', 'app']) $('#tab-' + id).onclick = () => showSetTab(id);
function setTabNames() {
  $('#tab-base').textContent = _t('기본|탭');
  $('#tab-view').textContent = _t('화면');
  $('#tab-save').textContent = _t('저장|탭');
  $('#tab-app').textContent = _t('앱');
}
/* 나란한 단추를 누름 = <select>에서 그 값을 고름. 아니라고 하면(「진하게」) <select>가 되돌린 값을 다시 읽는다 */
function segPick(sel, v) {
  if (sel.value === v) return;
  sel.value = v;
  sel.onchange({target: sel});
  segMark(sel);
}
function segMark(sel) {
  const s = sel._seg;
  if (!s) return;
  if (s.dataset.sw) s.setAttribute('aria-checked', String(sel.value === 'on'));
  else for (const b of s.children) b.setAttribute('aria-pressed', String(b.value === sel.value));
}
/* 켬·끔 둘뿐이면 스위치 하나, 아니면 나란한 단추. 글은 <option>에서 읽으므로 언어를 바꾸면 다시 그린다 */
function segDraw(sel) {
  const row = sel.closest('.srow'),
    name = (row.querySelector('.nm') || row).firstChild.textContent.trim(),
    O = [...sel.options],
    sw = O.length === 2 && O.every(o => o.value === 'on' || o.value === 'off');
  if (sel._seg) sel._seg.remove();
  const s = (sel._seg = document.createElement(sw ? 'button' : 'div'));
  s.className = sw ? 'sw' : 'seg';
  s.setAttribute('aria-label', name);
  if (sw) {
    s.type = 'button';
    s.dataset.sw = '1';
    s.setAttribute('role', 'switch');
    s.onclick = () => segPick(sel, sel.value === 'on' ? 'off' : 'on');
  } else {
    s.setAttribute('role', 'group');
    for (const o of O) {
      const b = document.createElement('button');
      b.type = 'button';
      b.value = o.value;
      b.textContent = o.textContent;
      if (o.lang) b.lang = o.lang;
      b.onclick = () => segPick(sel, o.value);
      s.appendChild(b);
    }
  }
  sel.hidden = true;
  sel.after(s);
  segMark(sel);
}
function segAll() {
  for (const sel of document.querySelectorAll('#settings select')) segDraw(sel);
}
