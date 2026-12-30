/* ======================= 언어 바꾸기 (v18.0 · 영어 v0.45) =======================
   detectLang: 고른 언어(ko·en) → 예전부터 하던 사람(해 본 적이 있는데 고른 언어가 없는 저장)은 한국어 그대로 → 처음이면 기기 언어가 한국어면 한국어, 아니면 영어.
   applyLang: 데이터 표와 화면 틀의 한국어를 사전(I18N[LANG])으로 덧씌운다. 원문은 따로 기억해 한국어로 돌아갈 때 되돌린다.
   번역이 빠짐없는지는 시험 i18n_en 이 본다. */
const LANG_ONCE = 'dark-exorcism-lang'; // 「처음부터 다시」로 저장을 지울 때 쓰던 언어를 넘겨주는 칸(한 번 읽고 지움)
/* v0.82 한 번이라도 해 본 저장인가. 켜기만 해도 저장이 적히므로, 저장이 있다는 것만으로는 예전부터 하던 사람인지 알 수 없다 */
const savePlayed = () => !!(meta.coins || meta.done.length || Object.keys(meta.stats).length);
function detectLang() {
  const s = meta.set.lang;
  if (s === 'ko' || s === 'en') return s;
  try {
    const o = sessionStorage.getItem(LANG_ONCE);
    sessionStorage.removeItem(LANG_ONCE);
    if (o === 'ko' || o === 'en') return o;
  } catch (e) {}
  if (saveHad && savePlayed()) return 'ko';
  const n = (typeof navigator !== 'undefined' && navigator.language) || 'ko';
  return /^ko/i.test(n) ? 'ko' : 'en';
}
const L10N_TABLES = () => ({
  WD,
  TASKS,
  CHARS,
  EN,
  BOSS_SAY,
  NPCS,
  TALES,
  PD,
  PETS,
  BSK,
  GUIDE,
  EVT,
  HID,
  HID_CLUE,
  HID_SAY,
  JOBTASK,
  FUSE,
  CALL,
  ANOM,
  BLESS,
  SKY,
  STORY,
  UPG,
  PS,
  CARDS,
  HYUNG,
  ELITE_RAGE,
  NEWM,
  STAGES,
  PATHS,
  TEMPER,
  DUO,
  TAVERN,
  TAV_HI,
  HELPERS,
  NIGHT,
  NIGHT_STORY,
  DKB,
  ENDING,
  ACT_STORY,
  GIFTS,
  BOSS,
  KS,
  SEALS,
  ULT,
  CURSES,
  DKC,
  VARIANTS,
  QUESTS,
  TALE_RULES,
  TIER_BONUS,
  HELP_TABS,
  AWK,
  DIFFS,
  MODES,
  TIER_NAME,
  GRADES,
});
const L10N_ORIG = new WeakMap(),
  HANGUL = /[가-힣]/;
function l10nWalk(o, d, seen) {
  if (!o || typeof o !== 'object' || d > 8 || seen.has(o)) return;
  seen.add(o);
  if (!Array.isArray(o) && Object.getPrototypeOf(o) !== Object.prototype) return; // 그림판·이미지 같은 것은 건너뜀
  let orig = L10N_ORIG.get(o);
  for (const k of Object.keys(o)) {
    const v = o[k];
    if (typeof v === 'string') {
      const src = orig && k in orig ? orig[k] : v;
      if (!HANGUL.test(src)) continue;
      if (!orig) {
        orig = {};
        L10N_ORIG.set(o, orig);
      }
      if (!(k in orig)) orig[k] = src;
      const z = LANG === 'ko' ? src : I18N[LANG] && I18N[LANG][src];
      o[k] = z == null ? src : z;
    } else if (v && typeof v === 'object') l10nWalk(v, d + 1, seen);
  }
}
const L10N_NODE = new WeakMap(); // 글 마디 → [원문, 마지막으로 넣은 글]. 코드가 그 뒤에 글을 바꿨으면 바뀐 글을 새 원문으로 본다(v18.1)
function l10nDom() {
  if (typeof document.createTreeWalker !== 'function' || !document.body) return;
  const D = I18N[LANG] || {};
  const tw = document.createTreeWalker(document.body, 4);
  let n;
  while ((n = tw.nextNode())) {
    const m = L10N_NODE.get(n),
      src = m && n.nodeValue === m[1] ? m[0] : n.nodeValue;
    if (!HANGUL.test(src) || (n.parentElement && n.parentElement.closest('.l-ko'))) continue; // 제목처럼 언어마다 따로 둔 글은 건너뜀
    const key = src.trim();
    const z = LANG === 'ko' ? null : D[key];
    const out = z == null ? src : src.replace(key, z);
    if (n.nodeValue !== out) n.nodeValue = out;
    L10N_NODE.set(n, [src, out]);
  }
  for (const el of document.querySelectorAll('[title],[aria-label],[placeholder],img[alt]'))
    for (const a of ['title', 'aria-label', 'placeholder', 'alt']) {
      const v = el.getAttribute(a);
      if (!v) continue;
      const ok = 'data-l10n-' + a,
        last = 'data-l10n-out-' + a,
        src = el.getAttribute(ok) != null && v === el.getAttribute(last) ? el.getAttribute(ok) : v;
      if (!HANGUL.test(src)) continue;
      const z = LANG === 'ko' ? null : D[src],
        out = z == null ? src : z;
      el.setAttribute(ok, src);
      el.setAttribute(last, out);
      if (v !== out) el.setAttribute(a, out);
    }
}
/* v0.59 코드가 나중에 넣는 안내 한 줄: 넣는 법(f)을 기억해 두었다가 언어를 바꾸면 다시 쓴다.
   l10nDom은 화면의 한국어를 사전에서 찾아 바꾸므로, 빈칸(판 번호·파일 이름)이 채워진 글과 영어로 넣은 글은 되짚지 못한다.
   그 뒤에 코드가 글을 지우거나 바꿨으면 잊는다 */
const L10N_SAID = new Map(); // 자리 → [넣는 법, 마지막으로 넣은 글]
function l10nSay(el, f) {
  const s = f();
  el.textContent = s;
  L10N_SAID.set(el, [f, s]);
}
function l10nSaid() {
  for (const [el, [f, s]] of L10N_SAID)
    if (el.textContent === s) l10nSay(el, f);
    else L10N_SAID.delete(el);
}
// prettier-ignore
const TITLE_KO='어둠 퇴마록 · DARK EXORCISM'; //i18n-skip
function l10nFont() {
  if (
    LANG !== 'en' ||
    document.getElementById('fontEN') ||
    typeof document.createElement !== 'function' ||
    !document.head
  )
    return;
  const l = document.createElement('link'); // 영어 글꼴은 영어일 때만 받는다
  l.id = 'fontEN';
  l.rel = 'stylesheet';
  l.href =
    'https://fonts.googleapis.com/css2?family=IM+Fell+English&family=EB+Garamond:wght@400;600;700&display=swap';
  document.head.appendChild(l);
}
function applyLang() {
  l10nWalk(L10N_TABLES(), 0, new Set());
  l10nSaid();
  l10nDom();
  try {
    document.documentElement.lang = LANG;
    document.title = LANG === 'ko' ? TITLE_KO : I18N[LANG][TITLE_KO] || TITLE_KO;
    l10nFont();
  } catch (e) {}
}
function setLang(l, save = true) {
  LANG = l === 'en' ? 'en' : 'ko';
  if (save) {
    meta.set.lang = LANG;
    saveMeta();
  }
  applyLang();
}
// prettier-ignore
const LANG_NAMES=[['ko','한국어'],['en','English']]; //i18n-skip 언어 이름은 늘 제 말로
function langSwSync() {
  for (const b of document.querySelectorAll('#langSw button'))
    b.setAttribute('aria-pressed', String(b.dataset.l === LANG));
  const L = $('#setLang');
  if (L) L.value = LANG;
}
/* 판 도중에 바꾸면(일시정지 → 설정) 한 번만 쓰고 마는 글을 지금 언어로 다시 쓴다: 상단 막 이름, 상단 숫자판(다음 프레임 전에), 일시정지 화면 */
function langRunRefresh() {
  if (typeof G === 'undefined' || !G || G.over) return;
  try {
    const el = $('#stageName');
    if (G.mode === 'tale' && G.tale) {
      const T = TALES[G.tale.id],
        i = G.tale.act;
      el.textContent = _t('{n} · {p}막 {name}', {n: T.n, p: i + 1, name: T.acts[i].name});
    } else if (G.hid) el.textContent = HID[G.hid.k].n; // v0.59 숨은 막에서는 그 이름 그대로
    else {
      const s = curStg();
      el.textContent = `${actT(s)}${G.loop ? _t(' · {p}바퀴', {p: G.loop + 1}) : ''}`;
    }
  } catch (e) {}
  try {
    hud();
    refreshSlots(); // v0.82 퇴마사 이름과 무기 칸의 풍선 글
  } catch (e) {}
  // v0.82 떠 있던 알림과 말풍선은 앞 언어로 쓰였다. 창을 닫으면 남은 시간(길어야 3초)만큼 다시 보이므로 걷는다
  $('#toast').innerHTML = '';
  G.bossSay = null;
  const guests = G.hid && Array.isArray(G.hid.C) ? G.hid.C : []; // 가면무도회의 손님들
  for (const o of [G.ev, G.shrine, G.anom, G.trace, G.dk, G.hid, ...guests]) if (o) o.say = o.edgeSay = null;
  for (const g of G.gfx || []) g.txt = '';
  try {
    $('#pauseStats').innerHTML = statHTML();
    $('#pauseBuild').innerHTML = buildHTML();
  } catch (e) {}
}
function switchLang(l) {
  if (l === LANG) return;
  setLang(l);
  langSwSync();
  langRunRefresh();
  if (modal === 'title') renderTitle();
  else if (modal === 'settings') openSettings(prevScreen);
}
let langSwBound = false;
function bindLangSw() {
  if (langSwBound) return;
  langSwBound = true;
  const box = $('#langSw'),
    sel = $('#setLang');
  try {
    for (const [l, n] of LANG_NAMES) {
      const b = document.createElement('button');
      b.className = 'btn ghost small';
      b.dataset.l = l;
      b.textContent = n;
      b.lang = l;
      b.onclick = () => switchLang(l);
      box.appendChild(b);
    }
    box.hidden = false;
    for (const [l, n] of LANG_NAMES) {
      const o = document.createElement('option');
      o.value = l;
      o.textContent = n;
      sel.appendChild(o);
    }
    sel.onchange = e => switchLang(e.target.value);
    $('#setLangRow').hidden = false;
  } catch (e) {} // 화면 없는 시험 틀(가짜 화면)에서는 단추를 만들지 못해도 그냥 넘어감
  langSwSync();
}
