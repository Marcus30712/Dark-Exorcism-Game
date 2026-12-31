/* ======================= v0.60 효과음 — 기술 · 보스 · 경고 · 펫을 언제, 얼마나 크게 =======================
   설계: docs/superpowers/specs/2026-12-25-skill-boss-sounds-design.md. 요리법은 05g2(기술 · 궁극 오의) · 05g3(보스 · 경고 · 펫), 트는 장치는 05h.
   규칙을 읽기만 하고 게임 난수(rand)를 쓰지 않는다 */
/* 전직 기술 72: [언제, 크기(dB), 틈(초)]
   use = 나가는 순간(엔진이 w.t로 앎) · beat = 칠 때마다 제 자리에서 부름 · touch = 괴물에 닿을 때, 적은 틈을 두고 · event = 그 일이 일어날 때.
   겨눌 괴물이 없으면 아무 일도 하지 않는 기술(수갑 · 기소장 · 표적 · 밀정 · 비소 거울 · 섬광 한 방)은 touch나 event로 둔다: 빈 들판에서 울리지 않게.
   새 기술을 넣으면 여기에 한 줄, 요리법을 05g2에 하나(떨어지거나 터지면 `_land`도) */
const SFX_SK = {
  latin: ['use', -28.5],
  lampring: ['touch', -31, 1.8],
  alphabet: ['use', -25],
  folio: ['touch', -29, 0.42],
  quill: ['use', -26],
  stormcage: ['use', -28],
  warrant: ['use', -23],
  constable: ['touch', -29, 5],
  shackle: ['touch', -28, 0.3],
  indict: ['touch', -25.5, 0.3],
  decree: ['use', -24.5],
  informers: ['event', -29, 0.3],
  firstaid: ['use', -29.5],
  cautery: ['use', -28],
  medbook: ['use', -26],
  physic: ['use', -29],
  revival: ['event', -22.5],
  carbolic: ['use', -31.5],
  arsenic: ['use', -31],
  syringe: ['use', -29],
  toxins: ['use', -26],
  vermin: ['touch', -31, 1.6],
  toxpool: ['use', -26.5],
  arsenicmirror: ['event', -29, 0.3],
  mark: ['touch', -29, 0.3],
  warden: ['use', -26],
  beaters: ['touch', -29, 0.5],
  wanted: ['use', -29.5],
  grandhunt: ['use', -23.5],
  skycoin: ['event', -24.5],
  grapple: ['use', -28.5],
  huntknife: ['beat', -27.5],
  horn: ['touch', -26.5, 5],
  coach: ['use', -25],
  drive: ['use', -24.5],
  posse: ['touch', -27, 1.5],
  upheave: ['use', -25.5],
  tombstone: ['use', -28.5],
  hearse: ['use', -24.5],
  diggers: ['touch', -28, 0.5],
  tremor: ['beat', -22.5],
  sinkhole: ['use', -25.5],
  roundfire: ['use', -25],
  leadrain: ['use', -28.5],
  longshot: ['use', -23],
  tripleshot: ['beat', -26],
  flares: ['use', -26.5],
  vigildogs: ['touch', -27.5, 1.3],
  shadowaide: ['touch', -29, 1.1],
  dropshutter: ['touch', -29, 0.4],
  groupphoto: ['use', -23.5],
  soulplate: ['event', -29, 0.6],
  longcloth: ['touch', -29, 0.5],
  skybelow: ['use', -26],
  flashbolt: ['touch', -26.5, 0.3],
  fivetripods: ['use', -29],
  plateshatter: ['use', -27.5],
  posneg: ['touch', -29, 0.45],
  flashburst: ['beat', -26.5, 0.2],
  photogun: ['use', -29],
  fanfare: ['use', -27.5],
  hush: ['use', -25.5],
  slowwaltz: ['beat', -27, 1.4],
  ribbons: ['touch', -30, 0.45],
  ovation: ['use', -24],
  tightrope: ['beat', -27],
  fourknives: ['touch', -28.5, 0.34],
  confettirain: ['use', -29],
  triplespin: ['beat', -28],
  knifethrow: ['use', -28],
  dancingknives: ['touch', -28.5, 0.35],
  knifetide: ['use', -25]
};
const SFX_CUE = {};
for (const id in SFX_SK) {
  const [when, lv, gap] = SFX_SK[id];
  SFX_CUE[id] = when;
  SFX_LV[id] = [lv];
  if (gap) SFX_GAP[id] = gap;
  if (when === 'touch') SFX_TOUCH[id] = id;
  else if (when !== 'use') SFX_BEAT[id] = 1;
}
/* 떨어지거나 터지는 것 */
Object.assign(SFX_LAND, {stormcage: 'stormcage_land', informers: 'informers_land', arsenicmirror: 'arsenicmirror_land', wanted: 'wanted_land', grandhunt: 'grandhunt_land', drive: 'drive_land', tombstone: 'tombstone_land', flares: 'flares_land', vigildogs: 'vigildogs_land', skybelow: 'skybelow_land', plateshatter: 'plateshatter_land', photogun: 'photogun_land'});
Object.assign(SFX_LV, {
  stormcage_land: [-24.5],
  informers_land: [-27.5],
  arsenicmirror_land: [-26],
  wanted_land: [-29.5],
  grandhunt_land: [-28],
  drive_land: [-24],
  tombstone_land: [-24],
  flares_land: [-26.5],
  vigildogs_land: [-27],
  skybelow_land: [-28],
  plateshatter_land: [-26.5],
  photogun_land: [-28.5],
  /* 궁극 오의 */
  u_professor: [-22.5],
  u_professor_land: [-23],
  u_doctor: [-24.5],
  u_hunter: [-23],
  u_hunter_land: [-23.5],
  u_gravedigger: [-22],
  u_photographer: [-22],
  u_acrobat: [-22],
  /* 보스의 목소리: [기술을 시작할 때, 나타날 때 · 필살기 · 변신] */
  v_yagwang: [-26.5, -23.5],
  v_jangsan: [-26.5, -23.5],
  v_geumdwaeji: [-26.5, -23.5],
  v_geodaeha: [-26.5, -23.5],
  v_yeommae: [-27, -24],
  v_yeoksin: [-26.5, -23.5],
  v_baekdusan: [-26.5, -23.5],
  v_bulgae: [-26.5, -23.5],
  v_jigwi: [-26.5, -23.5],
  v_jangjamari: [-26.5, -23.5],
  v_dokchief: [-26.5, -23.5],
  v_gumiho: [-26.5, -23.5],
  v_gangcheol: [-26.5, -23.5],
  v_imugi: [-26.5, -24.5],
  v_eoduk: [-26.5, -23.5],
  v_bulgasari: [-27.5, -24.5],
  v_jiha: [-26.5, -23.5],
  v_samdu: [-28, -24.5],
  v_saja: [-26.5, -24.5],
  v_geuseunde: [-26.5, -24.5],
  v_jwclone: [-27, -25],
  v_barber: [-27, -24.5], // v0.77 곁가지 막의 보스
  v_twins: [-27, -24.5],
  v_signal: [-27, -24.5], // v0.78
  v_horla: [-27, -24.5],
  v_dancer: [-27, -24.5],
  v_viy: [-27, -24.5], // v0.79
  v_captain: [-27, -24.5],
  v_maiden: [-27, -24.5], // v0.83
  v_thief: [-27, -24.5],
  v_armour: [-26.5, -24], // v0.84
  morph: [-22],
  fall: [-22],
  /* 경고가 터짐: [보통, 넓은 자리] */
  b_crack: [-24.5, -22.5],
  b_fire: [-24.5, -22.5],
  b_ice: [-27, -25],
  b_bolt: [-26.5, -24.5],
  b_water: [-25.5, -23.5],
  b_acid: [-26, -24.5],
  b_ghost: [-28, -26],
  b_steam: [-27, -25],
  b_dash: [-25.5],
  b_shot: [-29.5],
  /* 기술 안의 박자 */
  k_clock: [-26],
  k_tick: [-28],
  k_snap: [-25.5],
  k_grind: [-26.5],
  k_creak: [-26],
  k_whistle: [-26],
  k_vent: [-26],
  k_blink: [-26],
  k_scream: [-26.5],
  k_wail: [-27],
  k_rumble: [-24],
  k_flap: [-25.5],
  /* 펫 */
  p_bite: [-29.5],
  p_bark: [-27.5],
  p_howl: [-27.5],
  p_claw: [-28],
  p_hiss: [-29],
  p_yowl: [-26.5],
  p_dive: [-28],
  p_gale: [-28],
  p_hoot: [-29],
  /* 내가 맞음 */
  ouch: [-22]
});
Object.assign(SFX_GAP, {p_bite: 0.2, p_claw: 0.2, p_dive: 0.2, p_yowl: 1, b_shot: 0.24, ouch: 0.3, k_tick: 0.2, u_professor_land: 0.09});
for (const k in SFX_LV) {
  if (k.startsWith('v_')) Object.assign(SFX_GAP, {[k]: 1.3, [k + '+']: 0.6});
  if (k.startsWith('b_') && k !== 'b_shot') SFX_GAP[k] = 0.16; // 재질마다 1초에 여섯 번까지(우박이 수십 개 쏟아져도 귀가 아프지 않게)
}
/* 경고의 재질(바닥 그림이 읽는 warnMat) → 터지는 소리 */
const SFX_BURST = {crack: 'b_crack', ember: 'b_fire', blaze: 'b_fire', frost: 'b_ice', spark: 'b_bolt', water: 'b_water', poison: 'b_acid', smoke: 'b_ghost'},
  SFX_STEAM = '#e8e8f0'; // 증기 인간의 흰 김
/* 재질은 둥근 자리의 색을 보고 정한 것이라, 줄로 그은 경고나 이름과 어긋나는 색은 여기서 바로잡는다. `보스#색`은 그 보스일 때만 */
const SFX_HUE = {
  '#5ad8ff': 'b_bolt', // 피조물의 번개 사슬 · 생명의 불꽃
  '#ffe08a': 'b_bolt', // 생명의 불꽃 · 뤼베찰의 벼락
  '#40e0ff': 'b_bolt', // 록의 번개 눈
  '#d06a4a': 'b_crack', // 바닷가재의 집게
  '#ffd848': 'b_crack', // 어릿광대의 깜짝 상자
  '#ff9a4a': 'b_crack', // 증기 인간의 피스톤 주먹 · 여섯 다리
  '#d0d0d8': 'b_crack', // 가면 쓴 손님의 칼
  '#3a8aff': 'b_water', // 물기둥
  '#d8303e': 'b_water', // 귀부인의 피 웅덩이
  'imugi#ff7a2a': 'b_water', // 바다뱀의 심연
  '#3a3030': 'b_fire', // 불붙은 사내의 검댕
  '#3ac878': 'b_ghost', // 앙쿠의 쌍낫
  '#d8e0ea': 'b_ghost', // 앙쿠의 네 팔
  '#ffd83a': 'b_ghost', // 요정 고리
  '#c43238': 'b_ghost', // 붉은 안개
  '#e06a8a': 'b_ghost' // 백작의 찢는 울음
};
/* 보스마다 기술 안에서 부르는 박자(미리 만들어 둔다) */
const SFX_KNOCK = {
  geodaeha: ['k_snap'],
  yeommae: ['k_wail', 'k_blink'],
  yeoksin: ['k_clock', 'k_tick'],
  jangjamari: ['k_grind'],
  dokchief: ['k_scream'],
  gangcheol: ['k_rumble'],
  bulgasari: ['k_whistle', 'k_vent', 'k_rumble'],
  jiha: ['k_rumble'],
  samdu: ['k_rumble', 'k_flap'],
  saja: ['k_creak'],
  geuseunde: ['k_scream', 'v_jangsan+']
};
/* 난이도에 따라 더해지는 기술(v0.69)이 부르는 박자. 쉬움에서는 만들지 않는다 */
const SFX_KNOCK_NEW = {
  gaekgwi: ['k_grind'],
  juktong: ['k_snap'],
  beomnam: ['k_snap'],
  yeogwi: ['k_clock'],
  cheongu: ['k_flap'],
  yeongno: ['k_tick'],
  geumdwaeji: ['k_snap'],
  geodaeha: ['k_snap'],
  yeoksin: ['k_clock'],
  dokchief: ['k_snap', 'k_creak'],
  gangcheol: ['k_tick'],
  eoduk: ['k_rumble'],
  bulgasari: ['k_grind'],
  jiha: ['k_tick'],
  samdu: ['k_snap']
};
/* 펫의 기술: 공격 a · 거들기 h · 큰 기술 u */
const SFX_PET = {
  tiger: {a: 'p_bite', h: 'p_bark', u: 'p_howl'},
  bear: {a: 'p_claw', h: 'p_hiss', u: 'p_yowl'},
  falcon: {a: 'p_dive', h: 'p_gale', u: 'p_hoot'}
};
/* sfxNeed가 부른다: 든 기술 → 그 터지는 소리 → 궁극 오의 → 나 → 이 막과 지금 나온 보스 → 경고 → 펫 */
function sfxMore(add) {
  const sk = G.weapons.filter(w => SFX_CUE[w.id]);
  for (const w of sk) add(w.id, 2);
  for (const w of sk) if (SFX_LAND[w.id]) add(SFX_LAND[w.id], 2);
  if (G.ult || G.psUlt) {
    const u = 'u_' + G.cid;
    add(u, 1);
    if (SFX_LV[u + '_land']) add(u + '_land', 2);
  }
  add('ouch', 2);
  const s = curStg() || {};
  for (const id of new Set([G.mid && G.mid.bossKind, G.boss && G.boss.bossKind, ...(G.mode === 'rush' && G.rushIds || []), s.mid, s.boss])) {
    const v = 'v_' + id;
    if (!SFX_LV[v]) continue;
    add(v + '+', 1);
    add(v, 3); // 기술마다 들리므로 세 벌
    for (const k of SFX_KNOCK[id] || []) add(k, 2);
    if (id === 'bulgasari') add('b_steam', 2), add('b_steam+', 1);
  }
  if (G.mods.moves) for (const id of new Set([s.elite, s.elite2, s.mid, s.boss, ...(G.mode === 'rush' && G.rushIds || []), G.boss && G.boss.bossKind])) for (const k of SFX_KNOCK_NEW[id] || []) add(k, 2);
  for (const b of new Set(Object.values(SFX_BURST))) add(b, 2), add(b + '+', 1);
  add('b_dash', 2);
  add('b_shot', 2);
  add('morph', 1);
  add('fall', 1);
  if (G.pet) for (const k of ['a', 'h', 'u']) add(SFX_PET[G.pet.type][k], k === 'a' ? 2 : 1);
}
/* 괴물의 경고가 터짐. 줄은 가운데에서 난다. 화면 밖의 둥근 자리는 내지 않는다 */
function sfxBurst(w) {
  if (!SX.live || !w.dmg) return;
  const line = w.kind === 'line',
    x = line ? w.x + (Math.cos(w.a) * w.len) / 2 : w.kind === 'flood' ? G.P.x : w.x;
  if (!line && (Math.abs(x - G.P.x) > W / 2 + 40 || Math.abs(w.y - G.P.y) > H / 2 + 40)) return;
  if (w.snd) return void sfx(w.snd, x); // 색이 말해 주지 않는 것(태엽 무희의 휘두름)
  const who = G.boss ? G.boss.bossKind : '',
    id = w.fx === 'bolt' ? 'b_bolt' : w.col === SFX_STEAM ? 'b_steam' : SFX_HUE[who + w.col] || SFX_HUE[w.col] || SFX_BURST[warnMat(w)];
  sfx(id, x, line ? w.w >= 30 : w.r >= 32);
}
/* 보스의 목소리. how: act 기술을 시작함(짧게) · in 나타남 · ult 필살기 · cry 제 울음이나 새 모습 · end 쓰러짐(모두 길게) · morph 변신. 모습이 바뀔수록 낮아진다 */
function sfxBoss(e, how) {
  const v = 'v_' + e.bossKind,
    r = [1, 0.93, 0.87][e.p2 || 0] * (e.vk || 1); // vk: 쌍둥이처럼 목소리 하나를 나눠 쓸 때의 높이
  if (!SX.live || !SFX_LV[v]) return;
  if (how === 'morph') return void sfx('morph', e.x);
  if (how === 'act') return void sfx(v, e.x, false, false, r);
  // 긴 목소리는 방금 시작한 짧은 것을 거두고 낸다(기술을 끊고 들어오는 필살기가 많다). 제 울음이 곧 필살기인 「거친 사냥」은 한 번만
  const end = how === 'end';
  if (!end && SX.play.some(p => p.k === v + '+' && SX.t - p.t < 0.6)) return;
  if (modal) return;
  for (const p of SX.play.filter(p => p.id === v)) sfxCut(p);
  delete SX.last[v];
  sfx(v, e.x, true, false, end ? Math.max(0.66, r * 0.74) : r);
  if (end) sfx('fall', e.x);
}
