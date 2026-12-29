/* ======================= meta (per-browser save) ======================= */
/* v0.38 값을 모두 2배로(사용자 승인). 이미 올린 단계는 그대로 */
const UPG = [
  {
    id: 'hp',
    name: '단단한 몸',
    desc: '시작 최대 체력 +10',
    b: {name: '맑은 피', desc: '초당 체력 회복 +0.1'},
    max: 5,
    cost: l => 60 + l * 60
  },
  {
    id: 'might',
    name: '기합',
    desc: '공격력 +5%',
    b: {name: '급소 찌르기', desc: '치명타 확률 +3%'},
    max: 5,
    cost: l => 80 + l * 80
  },
  {
    id: 'spd',
    name: '가벼운 발',
    desc: '이동 속도 +4%',
    b: {name: '끌어당김', desc: '줍는 범위 +12%'},
    max: 4,
    cost: l => 70 + l * 70
  },
  {
    id: 'xp',
    name: '총명',
    desc: '경험치 획득 +10%',
    b: {name: '재물운', desc: '출정 뒤 받는 실링 +8%'},
    max: 5,
    cost: l => 80 + l * 70
  },
  {
    id: 'rr',
    name: '카드 손질',
    desc: '출정마다 카드 섞기 +1',
    b: {name: '물리기 손질', desc: '출정마다 물리기 +1'},
    max: 2,
    cost: l => 160 + l * 160
  },
  {
    id: 'revive',
    name: '은 로켓 목걸이',
    desc: '쓰러지면 한 번 되살아난다',
    b: {name: '강철 로켓 목걸이', desc: '받는 피해 −10%'},
    max: 1,
    cost: () => 440
  }
];
const JOBTASK = {
  professor: ['서재의 힘', '현자의 반열', '경시총감의 영장', '잉크가 마르기 전에', '교수의 새벽'],
  gravedigger: ['밤을 지키는 삽', '망자의 벗의 경지', '밤의 문지기의 경지', '첫 삽을 벼리다', '묘지기의 새벽'],
  hunter: ['벽보를 떼는 손', '숲의 주인의 경지', '전설의 사냥꾼의 경지', '현상금은 실링으로', '사냥꾼의 새벽'],
  doctor: ['백 사람을 살린 손', '왕실 주치의의 경지', '독물 감정관의 경지', '약과 독은 한 뿌리', '의사의 새벽'],
  photographer: ['밤을 담는 유리판', '빛의 거장의 경지', '밤을 찍는 자의 경지', '첫 건판을 씻다', '사진사의 새벽'],
  acrobat: ['줄 위의 한 걸음', '곡마단의 별의 경지', '칼춤의 대가의 경지', '첫 굴렁쇠를 굴리다', '곡예사의 새벽'],
};
// prettier-ignore
const jong=w=>{const c=w.charCodeAt(w.length-1)-0xAC00;return c>=0&&c<11172?c%28:0;},euro=w=>w+(jong(w)===0||jong(w)===8?'로':'으로'),eul=w=>w+(jong(w)?'을':'를'); //i18n-skip 조사 고르기(번역하지 않음)
for (const cid in JOBTASK) {
  const C = CHARS[cid],
    N = JOBTASK[cid],
    sw = WD[C.start];
  TASKS.push(
    T('j_k_' + cid, N[0], `${euro(C.name)} 괴물 3,000마리 퇴치`, 'kills_' + cid, 3000, {coins: 120}, '실링 120'),
    T(
      'j_b0_' + cid,
      N[1],
      `${C.branches[0].name}에서 5차 전직(${C.branches[0].tiers[4].name})`,
      'br0_' + cid,
      5,
      {coins: 200},
      '실링 200'
    ),
    T(
      'j_b1_' + cid,
      N[2],
      `${C.branches[1].name}에서 5차 전직(${C.branches[1].tiers[4].name})`,
      'br1_' + cid,
      5,
      {coins: 200},
      '실링 200'
    ),
    ...[0, 1]
      .filter(b => C.branches[b].tiers.length > 5)
      .map(b =>
        T(
          'j_6b' + b + '_' + cid,
          C.branches[b].tiers[5].name,
          `${C.branches[b].name}에서 마지막 전직(${C.branches[b].tiers[5].name})`,
          'br' + b + '_' + cid,
          6,
          {coins: 300},
          '실링 300'
        )
      ), // v0.52 마지막 전직
    T('j_e_' + cid, N[3], `${eul(sw.name)} ${euro(sw.evoName)} 진화`, 'evo:' + C.start, 1, {coins: 100}, '실링 100'),
    T('j_c_' + cid, N[4], `${euro(C.name)} 제10막 평정`, 'clear_' + cid, 1, {coins: 300}, '실링 300')
  );
}
/* ======================= 설화 출정 (v17) ======================= */
const TALES = {
};
/* 본편 결말: 제10막을 처음 평정하면 공통 4장, 퇴마사마다 처음 한 번 맺음말 */
const ENDING = {
  common: [
    {
      title: '그림자가 무너지다',
      art: 'en:geuseunde',
      t: '성 안뜰에서 밤의 백작이 무너지자, 그 속에서 수많은 그림자가 흩어져 나왔다. 요정 웃음소리, 늑대 울음, 쇠사슬 끄는 소리. 모두 어디선가 들어 본 이야기의 소리였다.'
    },
    {
      title: '백작의 정체',
      art: 'en:dokkaebi',
      t: '할머니 무릎에서 듣던 이야기, 한 푼짜리 연재 소설, 난롯가의 노래. 더는 아무도 들려주지 않게 된 이야기들이 갈 곳을 잃고 밤마다 쌓였다. 그 밤이 백작이었다.'
    },
    {
      title: '퇴마 수첩이 펼쳐지다',
      art: 'prop:scroll',
      t: '퇴마 수첩이 저절로 펼쳐졌다. 지난밤 물리친 괴물의 이름이 한 줄씩 적혀 있었다. 이름이 적힌 그림자는 더는 사람을 덮치지 않고, 책장 속으로 돌아가 조용히 누웠다.'
    },
    {
      title: '새벽',
      art: 'prop:dawn',
      t: '동이 텄다. 골목에 우유 수레가 지나가고, 선술집 굴뚝에서 스튜 김이 올랐다. 누군가 아이를 무릎에 앉히고 입을 열었다. "옛날 옛적, 가스등이 꺼지면 괴물이 몰려오던 시절에……"'
    }
  ],
  epi: {
    professor:
      '펜을 내려놓으려다 그만두었다. 마지막 장을 덮으며, 이야기를 적는 일이 퇴마의 끝이 아니라 시작이라는 것을 알았다. 그는 강의실로 돌아가, 학생들에게 공식보다 옛이야기를 먼저 들려주었다.',
    doctor:
      '역병이 물러간 마을에서 그는 다시 왕진 가방을 들었다. 사람을 고치는 일과 이야기를 지키는 일은 닮아 있었다. 둘 다 잊히면 금이 간다.',
    hunter:
      '그는 엽총을 벽에 걸고 사냥개와 함께 숲 어귀에 오두막을 지었다. 벽보 대신 옛이야기를 붙여 두자, 길 잃은 것들이 사람이든 아니든 그 앞에서 발을 멈추었다.',
    gravedigger:
      '그는 묘지 문을 잠그지 않기로 했다. 낮이면 사람들이 찾아와 묘비의 이름을 소리 내어 읽었고, 밤이면 등불 하나가 그 이름들 곁을 천천히 돌았다. 불리는 이름은 헤매지 않는다.',
    photographer:
      '그는 사진관 창에 괴물의 사진을 걸지 않았다. 대신 그 밤 골목에 서 있던 사람들의 얼굴을 한 장씩 걸었다. 찍힌 얼굴은 잊히지 않았고, 잊히지 않은 골목에는 아무것도 깃들지 않았다.',
    acrobat:
      '곡마단은 다시 길을 떠났다. 그녀는 밤마다 천막 꼭대기에 등불 하나를 달았고, 길 잃은 것들은 그 불빛 아래에서 재주를 구경하다 새벽이면 조용히 흩어졌다. 박수를 받은 것은 다시 헤매지 않았다.'
  }
};
/* 설화 막 규칙: start(막 시작) · tick(매 프레임) · ready(보스가 나와도 되는가) · hud(위쪽 진행 글). 동작은 아래 TALE_RULE_FN에서 붙인다 */
const TALE_RULES = {};
const TALE_IDS = Object.keys(TALES);
/* 설화 기록 바로잡기: 빠진 칸 채우기, 조각 0~3, 완주한 설화의 빛깔만 인정 */
/* 저장 값의 모양이 틀어져도(문자열·숫자·배열) 객체로 바로잡는다. 완주 기록은 숫자 best·n이 있는 것만 남긴다 */
function plainObj(o) {
  return o && typeof o === 'object' && !Array.isArray(o) ? o : {};
}
function taleNorm(m = meta) {
  const T0 = (m.tale = plainObj(m.tale));
  T0.frag = plainObj(T0.frag);
  T0.done = plainObj(T0.done);
  T0.skin = plainObj(T0.skin);
  for (const id of Object.keys(T0.done)) {
    const d = T0.done[id];
    if (!TALES[id] || !plainObj(d) || !Number.isFinite(d.best) || !Number.isFinite(d.n)) delete T0.done[id];
  }
  for (const id of TALE_IDS) {
    const v = Math.round(+T0.frag[id] || 0);
    T0.frag[id] = Math.max(0, Math.min(3, v));
  }
  for (const cid in T0.skin) {
    const k = T0.skin[cid];
    const t = TALE_IDS.map(i => TALES[i]).find(t => t.cid === cid && t.skin.id === k);
    if (!t || !T0.done[TALE_IDS.find(i => TALES[i] === t)]) T0.skin[cid] = null;
  }
  const E = (m.ending = plainObj(m.ending));
  E.seen = !!E.seen;
  E.epi = Array.isArray(E.epi) ? E.epi.filter(c => CHARS[c]) : [];
  // v22.0 2부: 전갈을 본 적 · 15막 평정 횟수 · 2부 결말을 본 적
  const N = (m.north = plainObj(m.north));
  N.seen = !!N.seen;
  N.clear = Math.max(0, N.clear | 0);
  N.ending = !!N.ending;
  const AP = (m.ap = plainObj(m.ap)); // v22.1 견습 장면을 본 적
  AP.seen = !!AP.seen;
}
const SAVE_KEY = 'dark-exorcism-v1',
  SAVE_BAK = SAVE_KEY + '-bak',
  SAVE_BROKEN = SAVE_KEY + '-broken',
  SAVE_UNDO = SAVE_KEY + '-undo'; // v20.4 저장 코드를 불러오기 전 진행
/* v19.8 저장 지키기: 제대로 읽힌 저장은 -bak 칸에 한 벌 더 둔다. 읽을 수 없는 저장은 지우지 않고 -broken 칸에 옮긴 뒤 -bak으로 시작한다
   (예전에는 깨진 저장을 만나면 새 저장으로 시작해 곧바로 덮어써, 진행이 영영 사라졌다) */
function saveParse(raw) {
  try {
    const s = JSON.parse(raw);
    return plainObj(s) === s ? s : null;
  } catch (e) {
    return null;
  }
}
const metaBlank = () => ({coins: 0, up: {}, best: null});
let meta = metaBlank(),
  SAVE_SEEN = null, // v0.81 이 탭이 마지막으로 읽거나 적은 저장 글. 저장 칸이 이것과 다르면 다른 탭이 적은 것이다(10d_tabs.js)
  saveHad = false, // v0.45 켤 때 이미 저장이 있었나(언어를 고른 적 없는 예전 사용자는 한국어 그대로)
  saveRescue = null; // saveRescue: 'bak'(백업으로 살림)·'none'(백업도 없음) → 시작 화면 안내
{
  let raw = null;
  try {
    raw = localStorage.getItem(SAVE_KEY);
  } catch (e) {}
  if (raw != null && !raw.trim()) raw = null; // v20.4 빈 저장(빈 글·띄어쓰기만)은 저장이 없는 것으로 — 「읽을 수 없음」 안내 없이 새로 시작
  const s = raw == null ? null : saveParse(raw);
  saveHad = raw != null;
  SAVE_SEEN = raw;
  if (s) {
    meta = Object.assign(meta, s);
    try {
      localStorage.setItem(SAVE_BAK, raw);
    } catch (e) {}
  } else if (raw != null) {
    try {
      localStorage.setItem(SAVE_BROKEN, raw);
    } catch (e) {}
    let bkRaw = null;
    try {
      bkRaw = localStorage.getItem(SAVE_BAK);
    } catch (e) {}
    const bk = bkRaw == null ? null : saveParse(bkRaw);
    if (bk) {
      meta = Object.assign(meta, bk);
      try {
        localStorage.setItem(SAVE_KEY, bkRaw);
        SAVE_SEEN = bkRaw;
      } catch (e) {}
    }
    saveRescue = bk ? 'bak' : 'none';
  }
} // 본 칸도 백업으로 바로 되돌림
/* 진행의 빠진 칸을 채우고 모양을 바로잡는다: 켤 때와, 다른 탭의 진행을 받아 올 때(v0.81). 새 저장 칸의 기본값은 여기에 더한다 */
function metaFill(m) {
  m.up = m.up || {};
  m.stats = m.stats || {};
  m.seen = m.seen || {};
  m.done = m.done || [];
  m.curseMax = m.curseMax || 0;
  m.hyungWon = Array.isArray(m.hyungWon) ? m.hyungWon.filter(id => HYUNG[id]) : []; // v21.2 불길한 카드를 낀 채 깬 종류
  m.set = metaSetDefaults(m.set);
  normSet(m.set);
  m.unl = m.unl || ['char:professor', 'card:gilil', 'card:hyungnyeon'];
  for (const t of TASKS) if (t.rw.unlock && m.done.includes(t.id) && !m.unl.includes(t.rw.unlock)) m.unl.push(t.rw.unlock); // v0.81 과업을 이룬 뒤에 상이 더해진 것도 바로 열어 준다
  m.extra = m.extra || {rr: 0, sk: 0, bn: 0};
  m.anom = m.anom || {};
  m.upB = m.upB || {};
  m.ps = plainObj(m.ps); // v0.51 개인 수련(값은 psLv가 바로잡아 읽음)
  m.hub = Object.assign({mak: 2, aff: {}, read: {}, ks: null, runs: 0, last: null, rx: {}}, m.hub || {}); // 퇴마사 클럽
  m.arch = Object.assign({runs: [], rec: {}, cls: {}}, m.arch || {}); // 기록관
  return m;
}
/* 설정 기본값 합치기(옛 저장에 없는 칸은 기본값 · 있는 값은 그대로) — v21.0 배경음 bgm 60 */
function metaSetDefaults(set) {
  return Object.assign(
    {
      vol: 70,
      bgm: 60,
      shake: true,
      story: true,
      nums: true,
      flash: true,
      scale: 'mid',
      joy: true,
      perf: 'auto',
      fps: false,
      fxA: 1,
      vfx: 'on',
      gore: 'on', // v0.54 시체와 핏자국. v0.55 off 끔 · on 보통 · max 진하게
      hit: 'on', // v0.80 타격 연출. off 끔 · soft 약하게 · on 켬
      refine: 'on',
      apTalk: true // v22.5 견습 말풍선
    },
    set || {}
  );
}
/* 설정 값 바로잡기: 고를 수 있는 값이 아니면 기본으로 */
/* v17.1 2배 정밀 그리기: 캐릭터·괴물 크기가 기본이 아니고, 절약 모드가 아니고, 느려짐으로 끄지 않았을 때 */
function hdOn() {
  return meta.set.ent > 1 && !LOW && !entOff;
}
/* v17.1 그림 배율: 플레이어·펫·마술사(인자 없음)·괴물은 설정값, 보스는 1.5배까지, 따로 그리는 큰 보스는 1배. 판정(r)은 건드리지 않는다 */
function entK(e) {
  if (!hdOn()) return 1;
  const k = meta.set.ent;
  if (!e) return k;
  if (e.boss || e.clone) {
    const pk = e.boss && EN[e.kind] && EN[e.kind].proc;
    if (B4_KIND.has(e.kind) || e.big) return 1; // v0.22 큰 보스 넷은 원래 큰 그림
    return Math.min(k, 1.5);
  }
  return k;
} // 보스의 분신도 보스처럼
function normSet(t = meta.set) {
  if (!['on', 'soft', 'off'].includes(t.vfx)) t.vfx = 'on'; // v18.2 분위기 효과
  if (!['on', 'off'].includes(t.refine)) t.refine = 'on'; // v18.6 그림 다듬기
  if (t.gore === false) t.gore = 'off'; // v0.54의 켬·끔 → v0.55의 세 단계
  if (!['off', 'on', 'max'].includes(t.gore)) t.gore = 'on';
  if (!['off', 'soft', 'on'].includes(t.hit)) t.hit = 'on'; // v0.80
  if (![1, 0.7, 0.4].includes(t.fxA)) t.fxA = 1;
  if (![1, 2].includes(t.ent)) t.ent = 1;
  if (typeof t.apTalk !== 'boolean') t.apTalk = true; // v22.5
}
metaFill(meta);
let entOff = false; // v17.1 느려짐 감지가 이번 실행에서 캐릭터·괴물 크기를 끈 상태(저장값은 그대로)
let LOW = false,
  autoLow = false;
const CAP = {p: 420, n: 240, e: 300};
function applyPerf() {
  LOW = meta.set.perf === 'low' || (meta.set.perf === 'auto' && autoLow);
  CAP.p = LOW ? 140 : 420;
  CAP.n = LOW ? 60 : 240;
  CAP.e = LOW ? 200 : 300;
}
applyPerf();
/* v17.4 조합 시험장(개발용): 주소에 ?combo를 붙였을 때만 열린다. 이때는 저장을 하지 않는다(진행·실링·과업이 남지 않음).
   v0.81 파일로 열었거나 이 컴퓨터가 내어 주는 주소에서만. 올라간 사이트에서는 열리지 않는다 */
const labOk = loc =>
  !!loc &&
  (loc.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(loc.hostname)) &&
  /[?&]combo\b/.test(loc.search);
let LAB = false;
try {
  LAB = labOk(location);
} catch (e) {}
/* v20.1 주소에 ?seed=숫자를 붙이면 모든 판을 그 씨앗으로 시작한다(오류 기록의 씨앗으로 같은 판을 다시 보기) */
let URL_SEED = null;
try {
  const m = /[?&]seed=(\d+)/.exec(location.search);
  if (m) URL_SEED = Number(m[1]) >>> 0;
} catch (e) {}
function saveMeta() {
  if (LAB) return;
  try {
    // v20.4 백업은 저장할 때마다 한 걸음 앞 저장으로(예전에는 게임을 열 때만 → 되살리면 그 사이 진행을 잃음). 본 칸이 깨져 있으면 백업을 덮지 않음
    const prev = localStorage.getItem(SAVE_KEY);
    if (prev != null && saveParse(prev)) localStorage.setItem(SAVE_BAK, prev);
  } catch (e) {}
  try {
    const s = JSON.stringify(meta);
    localStorage.setItem(SAVE_KEY, s);
    SAVE_SEEN = s;
  } catch (e) {}
}
/* v19.8 저장 코드: 진행 전체를 「DEX1:」+base64(UTF-8 JSON) 글자로. 브라우저 저장이 지워져도, 다른 기기에서도 붙여넣어 이어 한다 */
const SAVE_CODE_HEAD = 'DEX1:';
function saveCode() {
  const u = new TextEncoder().encode(JSON.stringify(meta));
  let s = '';
  for (const c of u) s += String.fromCharCode(c);
  return SAVE_CODE_HEAD + btoa(s);
}
function saveDecode(code) {
  const t = String(code || '').replace(/\s+/g, '');
  if (!t.startsWith(SAVE_CODE_HEAD) || t.length === SAVE_CODE_HEAD.length) return null;
  try {
    const bin = atob(t.slice(SAVE_CODE_HEAD.length));
    return saveParse(new TextDecoder('utf-8', {fatal: true}).decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
  } catch (e) {
    return null;
  }
}
/* v20.7 저장 파일: 내용은 저장 코드 그대로(메모 앱을 거쳐 앞뒤 글·줄바꿈·BOM이 붙어도 DEX1: 부터 읽음) */
function saveFileName(d = new Date()) {
  const p = n => String(n).padStart(2, '0');
  return `dark-exorcism-save-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.txt`;
}
function saveFileText() {
  return saveCode() + '\n';
}
function saveFileCode(text) {
  const t = String(text || '').replace(/^﻿/, ''),
    i = t.indexOf(SAVE_CODE_HEAD);
  if (i < 0) return null;
  const m = t.slice(i + SAVE_CODE_HEAD.length).match(/^[A-Za-z0-9+/=\s]*/);
  return SAVE_CODE_HEAD + m[0].replace(/\s+/g, '');
}
function saveFileRead(text) {
  const c = saveFileCode(text);
  return c ? saveDecode(c) : null;
}
/* v20.7 홈 화면에 추가: 기기 판별. app 이미 홈 화면 앱 · ios-safari 세 단계 안내 · ios-other 사파리로 열기 · prompt 설치 창 · manual 브라우저 메뉴 */
function homeKind({ua = '', standalone = false, prompt = false, touch = 0} = {}) {
  if (standalone) return 'app';
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch > 1);
  if (ios)
    return /Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|KAKAOTALK|NAVER|Line\/|Instagram|FBAN|FBAV|DaumApps/.test(ua)
      ? 'ios-safari'
      : 'ios-other';
  return prompt ? 'prompt' : 'manual';
}
/* v20.7 오프라인 표시: 홈 화면 앱 캐시(sw.js)는 https·localhost에서만 */
function offlineState({proto = '', host = '', sw = false, ready = false} = {}) {
  if (!sw || !(proto === 'https:' || host === 'localhost' || host === '127.0.0.1')) return 'none';
  return ready ? 'ready' : 'wait';
}
/* 맞는 코드면 본 칸에 넣는다(다시 불러오면 바로잡기·옮기기를 그대로 거친다). 틀린 코드는 아무것도 건드리지 않는다 */
function saveImport(code) {
  const s = saveDecode(code);
  if (!s || LAB) return false;
  try {
    const prev = localStorage.getItem(SAVE_KEY);
    if (prev != null && saveParse(prev)) localStorage.setItem(SAVE_UNDO, prev); // v20.4 되돌릴 수 있게 앞 진행을 남김
    localStorage.setItem(SAVE_KEY, JSON.stringify(s));
    return true;
  } catch (e) {
    return false;
  }
}
/* v20.4 저장 코드 불러오기 되돌리기: -undo 칸의 진행을 본 칸으로(다시 불러오면 그대로 이어 감). 되돌릴 것이 없으면 false */
function saveImportUndo() {
  if (LAB) return false;
  try {
    const u = localStorage.getItem(SAVE_UNDO);
    if (u == null || !saveParse(u)) return false;
    localStorage.setItem(SAVE_KEY, u);
    localStorage.removeItem(SAVE_UNDO);
    return true;
  } catch (e) {
    return false;
  }
}
/* ======================= 멈춤 기록 (v17.3) =======================
   휴대폰에서 「멈췄다」는 신고를 확인하려고, 멈춤 징후와 오류를 이 기기에만 적어 둔다(바깥으로 보내지 않음).
   게임 저장과 다른 칸에 최근 20건. 같은 종류·문구는 한 판에 한 번. 설정 → 오류 기록에서 복사·지우기. */
const GAME_VER = 'v0.81',
  DIAG_KEY = 'dark-exorcism-diag',
  DIAG_MAX = 20;
let DIAG = {log: [], hb: null};
try {
  const d = JSON.parse(localStorage.getItem(DIAG_KEY) || 'null');
  if (d && typeof d === 'object' && !Array.isArray(d)) {
    DIAG.log = Array.isArray(d.log) ? d.log.filter(e => e && typeof e === 'object').slice(-DIAG_MAX) : [];
    DIAG.hb = d.hb && typeof d.hb === 'object' ? d.hb : null;
  }
} catch (e) {}
const diagSeen = new Set();
let diagStuck = 0,
  diagNoScr = 0,
  diagLastT = null,
  diagHbT = 0;
function diagSave() {
  try {
    localStorage.setItem(DIAG_KEY, JSON.stringify(DIAG));
  } catch (e) {}
}
function diagNow() {
  const d = new Date(),
    z = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}`;
}
function diagState() {
  try {
    const vis = [...document.querySelectorAll('.screen')].filter(x => !x.hidden).map(x => x.id);
    return G
      ? {
          mode: G.mode,
          seed: G.seed, // v20.1 이 씨앗으로 ?seed= 를 붙여 같은 판을 다시 본다
          cid: G.cid,
          stage: G.stage + 1,
          loop: G.loop,
          lvl: G.P.lvl,
          tier: G.P.tier,
          t: Math.round(G.time),
          modal,
          vis,
          over: !!G.over,
          en: G.enemies.length,
          fx: G.fx.length,
          low: LOW,
          ent: meta.set.ent,
          hd: hdOn(),
          fps: Math.round(fpsV),
          tale: G.tale ? G.tale.id + ':' + (G.tale.act + 1) : undefined
        }
      : {modal, vis};
  } catch (e) {
    return {err: String(e)};
  }
}
function diagNote(kind, msg = '', extra) {
  const k = kind + '|' + msg;
  if (diagSeen.has(k)) return;
  diagSeen.add(k);
  DIAG.log.push(
    Object.assign({at: diagNow(), ver: GAME_VER, kind, msg: String(msg).slice(0, 300), st: diagState()}, extra || {})
  );
  if (DIAG.log.length > DIAG_MAX) DIAG.log.splice(0, DIAG.log.length - DIAG_MAX);
  diagSave();
}
function diagErr(kind, e) {
  const m = e && e.message ? e.message : String(e);
  const at =
    e && e.stack
      ? String(e.stack)
          .split('\n')
          .slice(0, 3)
          .map(x => x.trim())
          .join(' < ')
          .slice(0, 300)
      : '';
  diagNote(kind, m, at ? {at_code: at} : undefined);
}
function diagDevice() {
  const sc = typeof screen !== 'undefined' ? screen : {};
  return (
    _t('{userAgent} · 화면 {innerWidth}×{innerHeight} · 화질 {p}', {
      userAgent: navigator.userAgent,
      innerWidth: innerWidth,
      innerHeight: innerHeight,
      p: window.devicePixelRatio || 1
    }) + (sc.width ? _t(' · 기기 {width}×{height}', {width: sc.width, height: sc.height}) : '')
  );
}
function diagText() {
  if (!DIAG.log.length) return '';
  return [
    _t('어둠 퇴마록 {GAME_VER} 오류 기록 · {p}', {GAME_VER: GAME_VER, p: diagNow()}),
    _t('기기: {p}', {p: diagDevice()}),
    ...DIAG.log.map(
      (e, i) =>
        `${i + 1}. [${e.at} ${e.ver}] ${e.kind}${e.msg ? ': ' + e.msg : ''}${e.at_code ? ' @ ' + e.at_code : ''} | ${JSON.stringify(e.st)}`
    )
  ].join('\n');
}
function diagClear() {
  DIAG.log = [];
  diagSeen.clear();
  diagSave();
}
function diagRender(msg) {
  const n = DIAG.log.length,
    t = $('#diagText');
  if (t) t.value = diagText();
  const c = $('#diagN');
  if (c) c.textContent = msg || (n ? _t('기록 {n}건', {n: n}) : _t('기록 없음'));
  const cp = $('#diagCopy'),
    cl = $('#diagClear');
  if (cp) cp.disabled = !n;
  const mo = $('#diagMore');
  if (mo) mo.hidden = !n; // v0.57 글상자와 단추는 기록이 있을 때만
  if (cl) cl.disabled = !n;
}
/* v0.59 글 복사(오류 기록·저장 코드가 함께 씀): 클립보드로 → 막혔거나 없으면 글상자를 골라 예전 방식으로 한 번 더 → 그래도 안 되면 골라 둔 채 bad(길게 눌러 복사하라는 안내).
   다른 앱 안에서 연 창이나 http 주소에서는 클립보드가 없거나 막혀 있을 수 있다 */
function copyText(box, t, good, bad) {
  const pick = () => {
    let done = false;
    try {
      box.focus();
      box.select();
      box.setSelectionRange(0, t.length);
      done = document.execCommand('copy');
    } catch (e) {}
    (done ? good : bad)();
  };
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(good, pick);
      return;
    }
  } catch (e) {}
  pick();
}
/* 보이는 글 그대로 복사. 안내만 바꾼다(글상자를 다시 채우면 골라 둔 것이 풀린다) */
function diagCopy() {
  const box = $('#diagText'),
    t = box.value || diagText(),
    say = s => ($('#diagN').textContent = s);
  if (!t) return;
  copyText(
    box,
    t,
    () => say(_t('복사했습니다')),
    () => say(_t('글상자를 길게 눌러 복사하세요'))
  );
}
/* 매 장면: 진행 멈춤(창 없이 3초 넘게 시간 정지)·창 없음(2초)·긴 끊김(보이는 동안 한 장면 3초 넘게)·5초마다 마지막 상태 */
function diagWatch(raw) {
  if (document.hidden) return;
  if (raw > 3000 && raw < 600000 && G && !G.over && !modal) diagNote('긴 끊김', Math.round(raw) + 'ms'); // v21.2.1 창이 열린 동안(제어 센터·알림으로 일시정지 등)은 게임 시간이 멈춰 있어 기록하지 않음
  if (G && !G.over && !modal) {
    if (diagLastT === G.time) {
      diagStuck += raw;
      if (diagStuck > 3000) diagNote('진행 멈춤', '창 없이 3초 넘게 게임 시간이 흐르지 않음');
    } else diagStuck = 0;
    diagLastT = G.time;
  } else {
    diagStuck = 0;
    diagLastT = null;
  }
  if (modal && modal !== 'freeze') {
    const sc = document.getElementById(modal);
    if (sc && sc.hidden) {
      diagNoScr += raw;
      if (diagNoScr > 2000) diagNote('창 없음', modal);
    } else diagNoScr = 0;
  } else diagNoScr = 0;
  diagHbT += raw;
  if (diagHbT > 5000) {
    diagHbT = 0;
    DIAG.hb = {at: diagNow(), playing: !!(G && !G.over), hidden: false, clean: false, st: diagState()};
    diagSave();
  }
}
/* 지난 실행이 게임 중에 갑자기 끝났는지(앱 전환으로 숨긴 뒤 끝난 것은 뺀다) */
{
  const hb = DIAG.hb;
  if (hb && hb.playing && !hb.hidden && !hb.clean)
    diagNote('게임 중 끊김', '지난 실행이 게임 중에 끝남(멈춤·강제 종료 가능성)', {st: hb.st, last: hb.at});
  DIAG.hb = null;
  diagSave();
}
if (saveRescue)
  diagNote(
    '저장 복구',
    saveRescue === 'bak'
      ? '읽을 수 없는 저장 → 지난번 백업으로 시작 (원본은 ' + SAVE_BROKEN + ')'
      : '읽을 수 없는 저장 · 백업 없음 → 새로 시작 (원본은 ' + SAVE_BROKEN + ')'
  ); // v19.8
/* v20.9 오류 사건 → [종류, 내용]. 다른 곳에서 온 스크립트(사파리 확장 프로그램·브라우저 기능 등)의 오류는
   브라우저가 내용을 감추고 「Script error.」만 주며 파일·줄도 비움 → 게임 코드 오류와 구분해 「바깥 스크립트 오류」로 */
function diagFromEvent(e) {
  if (e && !e.error && !e.filename && /^Script error\.?$/i.test(String(e.message || '').trim()))
    return [
      _t('바깥 스크립트 오류'),
      _t('Script error. — 게임 밖(사파리 확장 프로그램·브라우저 기능 등)에서 난 오류일 가능성이 큼 (브라우저가 내용을 감춤)')
    ];
  return [
    _t('페이지 오류'),
    e && e.error
      ? e.error
      : e && e.message
        ? e.message + (e.filename ? ' (' + e.filename + ':' + e.lineno + ')' : '')
        : e
  ];
}
addEventListener('error', e => diagErr(...diagFromEvent(e)));
addEventListener('unhandledrejection', e =>
  diagErr(_t('처리되지 않은 오류'), e && e.reason !== undefined ? e.reason : e)
);
addEventListener('pagehide', () => {
  if (DIAG.hb) {
    DIAG.hb.clean = true;
    diagSave();
  }
});

const unlocked = k => meta.unl.includes(k);
/* v12.1: 예전 저장에서 저절로 열린 퇴마사는 잠그고, 과업으로 연 퇴마사만 남긴다 */
if ((meta.saveVer || 0) < 12) {
  const had = meta.unl.filter(k => k.startsWith('char:')).length;
  meta.unl = meta.unl.filter(k => !k.startsWith('char:') || k === 'char:professor');
  if (!meta.unl.includes('char:professor')) meta.unl.unshift('char:professor');
  for (const t of TASKS)
    if (meta.done.includes(t.id) && t.rw.unlock && t.rw.unlock.startsWith('char:') && !meta.unl.includes(t.rw.unlock))
      meta.unl.push(t.rw.unlock);
  if (had > 1) meta.migNote = true;
  meta.saveVer = 12;
  saveMeta();
}
/* v17: 설화 출정 기록(meta.tale)과 본편 결말 기록(meta.ending) */
taleNorm();
if ((meta.saveVer || 0) < 13) {
  meta.saveVer = 13;
  saveMeta();
}

/* ======================= audio ======================= */
let AC = null,
  muted = false;
/* 멈춘 오디오 되살리기: resume()은 약속을 돌려주므로 거절도 받아 둔다(콘솔에 처리되지 않은 오류가 남지 않게) */
function resumeAudio() {
  if (!AC || AC.state === 'running' || AC.state === 'closed') return; // v21.0 아이폰은 전화·앱 전환 뒤 'interrupted'일 수도
  try {
    const r = AC.resume();
    if (r && r.catch) r.catch(() => {});
  } catch (_) {}
}
function initAudio() {
  if (AC) {
    resumeAudio();
    return;
  }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    resumeAudio();
  } catch (e) {}
}
function snd(f, d = 0.06, type = 'square', v = 0.035) {
  if (!AC || muted || !meta.set.vol) return;
  try {
    const t = AC.currentTime,
      o = AC.createOscillator(),
      g = AC.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(40, f * 0.6), t + d);
    g.gain.setValueAtTime((v * meta.set.vol) / 70, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(AC.destination);
    o.start(t);
    o.stop(t + d + 0.02);
  } catch (e) {}
}
