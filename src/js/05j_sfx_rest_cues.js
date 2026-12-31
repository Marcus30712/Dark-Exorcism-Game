/* ======================= v0.61 효과음 — 줍기 · 부름 · 조력자 · 정령 · 사건 · 숨은 막 · 창과 단추를 언제, 얼마나 크게 =======================
   설계: docs/superpowers/specs/2026-12-25-remaining-sounds-design.md. 요리법은 05g4, 트는 장치는 05h.
   이름표의 앞 글자: i_ 줍기와 몸 · c_ 성좌의 부름 · h_ 조력자 · s_ 정령 · e_ 한밤의 사건 · x_ 숨은 막 · w_ 창과 단추(창이 떠 있어도 난다).
   규칙을 읽기만 하고 게임 난수(rand)를 쓰지 않는다 */
/* 배경음의 조: 라단조에서 몇 반음(tools/bgm/songs.py의 첫 화음과 같아야 한다. 보스 곡은 그 막의 곡과 같다) */
const SFX_KEY = {title: 0, h01: 0, h02: -5, h03: 0, h04: -3, h05: 3, h06: -2, h07: 2, h08: -1, h09: 5, h10: -2};
[5, -5, 0, 2, 2, 3, -3, 4, -4, -2].forEach((v, i) => {
  for (const c of 'sb') SFX_KEY[c + String(i + 1).padStart(2, '0')] = v;
});
const sfxKey = (id = bgmWanted({G, modal, vol: 1, muted: false}).id) => SFX_KEY[id] || 0;
/* 크기(dB): [보통, 큰 것] */
Object.assign(SFX_LV, {
  i_gem: [-34],
  i_coin: [-31],
  i_bread: [-30],
  i_pouch: [-27],
  i_cask: [-29],
  i_graze: [-33.5],
  i_guard: [-27],
  i_aid: [-27],
  i_combo: [-27.5],
  i_thud: [-24.5], // v0.80 타격 연출
  i_finish: [-22, -22],
  c_ready: [-28],
  c_call: [-25],
  c_none: [-23.5],
  c_sansin: [-23],
  c_seonghwang: [-24],
  c_eopsin: [-25],
  c_samsin: [-24.5],
  c_yong: [-24],
  c_baekho: [-22.5],
  c_cheongryong: [-23],
  c_jujak: [-24],
  c_hyeonmu: [-24],
  c_jowang: [-25],
  c_chilseong: [-24.5],
  c_seongju: [-24.5],
  c_land: [-26],
  h_magician: [-25],
  h_jumo: [-25],
  h_smith: [-25],
  h_astro: [-25.5],
  h_star: [-25.5],
  h_lep: [-25.5],
  h_barrel: [-28],
  h_anvil: [-28.5],
  h_orb: [-29],
  h_pot: [-28.5],
  s_pung: [-25.5],
  s_usa: [-25.5],
  s_unsa: [-25],
  s_gust: [-29],
  s_bolt: [-27.5],
  e_start: [-25.5],
  e_win: [-26, -24.5],
  e_lose: [-27],
  e_found: [-24.5],
  e_pages: [-28],
  e_hoops: [-27],
  e_track: [-28],
  e_lamp: [-27],
  e_sick: [-27.5],
  e_grave: [-27],
  e_photo: [-26.5],
  x_in: [-25],
  x_whistle: [-25],
  x_yes: [-26],
  x_no: [-26.5],
  x_key: [-27],
  x_out: [-25.5],
  x_creak: [-26.5],
  x_trap: [-25.5],
  x_fall: [-25.5],
  x_blade: [-26],
  x_chair: [-25.5],
  x_moth: [-27.5],
  x_gulp: [-26.5],
  x_lamp: [-26.5],
  x_wall: [-25],
  x_express: [-25],
  x_bell: [-26],
  x_glass: [-26.5],
  x_page: [-27],
  x_wind: [-26],
  x_turn: [-26.5],
  x_chalk: [-28.5],
  x_lids: [-26],
  x_gaze: [-25],
  x_seen: [-24.5],
  x_cock: [-24.5],
  x_helm: [-26.5],
  x_lean: [-26],
  x_roll: [-27],
  x_thud: [-28.5],
  x_smash: [-25],
  x_splash: [-26],
  x_hook: [-26],
  x_post: [-28],
  x_frost: [-29], // v0.83
  x_ice: [-24.5],
  x_thaw: [-26],
  x_icicle: [-26.5],
  x_sled: [-27.5],
  x_slide: [-26],
  x_pillar: [-24],
  x_breath: [-27],
  x_buoy: [-28.5],
  x_toll: [-23],
  x_rope: [-29],
  x_snap: [-25],
  x_axe: [-26],
  x_gun: [-25.5],
  x_throw: [-27],
  x_sink: [-25],
  x_quake: [-24], // v0.84
  x_crumble: [-28.5],
  x_crack: [-26.5],
  x_hand: [-25],
  x_casque: [-24],
  x_slash: [-25],
  x_caught: [-24.5],
  x_kneel: [-24],
  x_gate: [-23.5],
  w_tap: [-33],
  w_on: [-31],
  w_level: [-26.5],
  w_pick: [-28],
  w_shuffle: [-29],
  w_ban: [-27.5],
  w_adv: [-26.5],
  w_calling: [-24, -23],
  w_awake: [-25.5, -24],
  w_bless: [-26.5],
  w_pet: [-27],
  w_chest: [-26],
  w_evolve: [-24],
  w_fuse: [-23.5],
  w_seal: [-27.5],
  w_temper: [-26],
  w_fairy: [-27],
  w_scene: [-29.5],
  w_tavern: [-28],
  w_buy: [-27],
  w_swap: [-27.5],
  w_talk: [-31],
  w_gift: [-28],
  w_medal: [-28],
  w_quest: [-26.5],
  w_star: [-28],
  w_anom: [-27],
  w_lose: [-25],
  w_win: [-23.5]
});
/* 같은 소리가 다시 나기까지(초) */
Object.assign(SFX_GAP, {i_thud: 0.11, i_finish: 0.5, 'i_finish+': 0.5, x_thud: 0.11, x_splash: 0.14, x_fall: 0.16, x_trap: 0.09, x_moth: 0.07, x_gulp: 0.2, x_icicle: 0.12, x_rope: 0.2, x_crumble: 0.45, x_crack: 0.3, i_gem: 0.055, i_coin: 0.07, i_graze: 0.12, i_cask: 0.09, h_barrel: 0.3, h_anvil: 0.3, h_orb: 0.3, h_pot: 0.3, s_bolt: 0.3, c_land: 0.09, w_medal: 0.5, w_tap: 0.12});
const SFX_REST = /^[ichsexw]_/, // 이 파일의 소리
  SFX_WAIT = /^w_(level|chest|evolve|fuse|adv|calling|awake|bless|scene)$/, // v0.80 싸움 중에 저절로 뜨는 창의 소리
  SFX_SELF = /^[cw]_(?!tap)/; // 단추를 눌러 나는 제 소리
/* 음이 있어 배경음의 조를 따르는 것: 곡이 바뀌면 새 조로 다시 만들고, 높이를 흔들지 않는다 */
const SFX_TUNED = {};
for (const k of 'i_gem i_bread i_pouch i_aid c_ready c_call c_samsin c_seongju s_pung s_usa s_unsa e_start e_win e_lose e_sick w_level w_pick w_adv w_calling w_awake w_bless w_chest w_evolve w_fuse w_medal w_quest w_star w_anom w_lose w_win x_moth x_wind x_buoy x_toll'.split(' ')) SFX_TUNED[k] = 1;
/* 자리를 양보하는 차례(05h의 sfxRank): 자주 줍는 것은 맞는 소리와 같은 맨 뒤 */
const sfxRestRank = id => ({i_thud: 1, i_finish: 3, i_guard: 2, i_combo: 2, i_aid: 3, c_land: 2})[id] ?? {i: 0, h: 2, s: 2}[id[0]] ?? 3;
/* 창의 큰 소리는 하나씩: 새것이 나면 앞의 것을 거둔다. 숫자가 큰 것이 막 났으면(1초) 작은 것은 내지 않고, 그 뒤에도 끊지는 않는다(과업 여럿과 전직이 겹칠 때) */
const SFX_WIN = {w_medal: 1, w_level: 2, w_adv: 2, w_bless: 2, w_pet: 2, w_chest: 2, w_tavern: 2, w_anom: 2, w_quest: 2, w_fairy: 2, w_temper: 2, w_awake: 3, w_calling: 3, w_evolve: 3, w_fuse: 3, w_lose: 3, w_win: 3},
  SFX_AFTER = {w_pet: 1.3}; // 전직하자마자 열리는 펫 창: 전직의 나팔이 잦아든 뒤에 짐승들이 운다
function sfxWindow(id, evo, rate) {
  for (const p of SX.play.filter(p => SFX_WIN[p.id] && p.end > SX.t)) {
    if (SFX_WIN[p.id] <= SFX_WIN[id]) sfxCut(p, 0.06);
    else if (SX.t - p.t < 1) {
      if (SFX_AFTER[id]) SX.then = {id, evo, rate, at: p.t + SFX_AFTER[id], modal};
      return false;
    }
  }
  return true;
}
function sfxThen() {
  const q = SX.then;
  SX.then = null;
  if (q.any ? modal : modal === q.modal) sfx(q.id, undefined, q.evo, false, q.rate);
}
/* sfxNeed가 부른다. first = 언제든 나는 것(무기 다음에 만든다), 그다음은 가까워진 것만. 놓친 것과 방금 쓴 것은 한동안 둔다.
   여기에 없는 때에 나는 것은 그때 만들어, 늦지 않으면(sfxWait) 낸다 */
const SFX_HID = {train: ['x_whistle', 'x_lamp', 'x_wall', 'x_express', 'x_bell'], ball: ['x_yes', 'x_no', 'x_wind', 'x_turn'], house: ['x_key', 'x_glass', 'x_page', 'x_chair'], barber: ['x_creak', 'x_trap', 'x_fall', 'x_blade', 'x_chair'], village: ['x_moth', 'x_gulp'], chalk: ['x_chalk', 'x_lids', 'x_gaze', 'x_seen', 'x_cock'], ship: ['x_helm', 'x_lean', 'x_roll', 'x_thud', 'x_smash', 'x_splash', 'x_hook', 'x_post'], rift: ['x_frost', 'x_ice', 'x_thaw', 'x_icicle', 'x_sled', 'x_slide', 'x_pillar', 'x_breath'], reef: ['x_buoy', 'x_toll', 'x_rope', 'x_snap', 'x_axe', 'x_gun', 'x_throw', 'x_sink'], castle: ['x_quake', 'x_crumble', 'x_hand', 'x_slash', 'x_casque', 'x_crack', 'x_caught', 'x_kneel', 'x_gate']};
function sfxRestNeed(add, first) {
  const near = (c, ...L) => {
    if (c) for (const k of L) add(k, 1), (SX.near[k] = SX.t);
  };
  if (first) {
    add('w_tap', 2);
    near(!G, 'w_buy', 'w_on', 'w_talk', 'w_gift');
    near(G, 'i_gem', 'w_level', 'w_pick');
    return;
  }
  for (const k in SX.late) if (SFX_REST.test(k)) add(k, 1);
  // 창을 여닫거나 체력이 오르내릴 때마다 다시 만들지 않게: 가까웠거나 난 뒤로 짧은 것은 90초, 긴 것은 40초
  for (const k in SX.buf)
    if (SFX_REST.test(k)) {
      const L = SX.buf[k];
      if (SX.t - Math.max(SX.last[sfxBase(k)] ?? -99, SX.near[k] ?? -99) < (L[0] && L[0].a.length > 1.2 * SFX_SR ? 40 : 90)) add(k, L.length);
    }
  if (!G || G.over) return;
  const P = G.P,
    q = G.queue,
    ev = G.ev,
    lv = P.lvl,
    fin = P.tier === 5;
  for (const k of ['i_coin', 'i_cask', 'i_graze']) add(k, 2);
  near(true, 'i_bread', 'i_pouch', 'i_combo', 'w_chest', 'w_scene', 'w_medal');
  if (P.shieldCd) add('i_guard', 2);
  if (hfLv()) {
    if (!LOW) add('i_thud', 1); // v0.80 급소의 쿵은 늘(쩍 아래에 깔리므로 한 벌. 절약 모드에는 없다), 마무리는 엘리트가 나왔거나 보스가 얼마 남지 않았으면
    near(G.enemies.some(e => e.elite && !e.dead), 'i_finish');
    near(G.enemies.some(e => e.boss && !e.dead && e.hp < e.maxHp * 0.35), 'i_finish+');
  }
  near(G.ps && G.cid === 'doctor' && psV('b'), 'i_aid');
  near(P.revive > 0, 'revival');
  // 성좌의 부름이 반쯤 찼으면 / 조력자가 와 있으면 / 정령이 올 때가 되면
  if (G.call > 45) {
    const god = callGod();
    near(true, 'c_ready', 'c_call', 'c_' + god);
    if (god === 'jujak') add('c_land', 2);
  } else if (G.warns.some(w => w.src === 'call')) add('c_land', 2);
  near(!G.helpN || G.weapons.some(w => w.id === 'posse'), 'h_magician'); // 첫 도움과 「포섭」은 늘 마술사
  if (G.helper) near(true, 'h_' + G.helper.who), add(HELP_DROP[G.helper.who] || 's_bolt', 2);
  near(G.skyAt !== undefined && G.skyAt - G.st < 8, 's_pung', 's_usa', 's_unsa');
  if (skyOn('storm')) add('s_gust', 2);
  if (skyOn('downpour')) add('s_bolt', 2);
  // 한밤의 사건 · 숨은 막
  near(!ev && G.evAt !== undefined && G.evAt - G.st < 8, 'e_start');
  if (ev && !ev.done) {
    near(true, 'e_win', 'e_lose');
    if (SFX_LV['e_' + ev.k]) add('e_' + ev.k, 2);
    near(ev.k === 'track', 'e_found');
  }
  const room = HID[G.hid ? G.hid.k : hidAt(G.stage)];
  if (G.hid) near(!G.hid.done, 'e_win+', 'x_out', ...SFX_HID[G.hid.k]);
  else near(G.bossDone && room, 'x_in', ...(G.bossDone && room ? {chalk: ['x_chalk'], reef: ['x_buoy'], castle: ['x_quake']}[hidAt(G.stage)] || [] : [])); // 들어서자마자 나는 것: 분필을 긋는 소리, 암초의 종, 성이 울리는 천둥
  // v0.77 방의 보스: 문 앞에서부터 첫 목소리를 만들어 둔다. 짧은 목소리와 자주 나는 것은 두 벌
  if (room && room.boss && (G.hid ? !G.hid.done : G.bossDone)) near(true, 'v_' + room.boss + '+');
  if (G.hid && room.boss && !G.hid.done) { // 보스가 나중에 오는 방(열차 · 저택)도 들어서면서부터
    add('v_' + room.boss, 3);
    for (const k of SFX_HID[G.hid.k]) add(k, 2);
  }
  // 창: 전직 · 각성 · 축복 · 상자 · 레벨업 창의 단추 · 선술집 · 막의 일
  near((P.tier < 5 && lv % 10 > 7) || (fin && lv >= FINAL_LV - 2) || q.includes('adv') || modal === 'adv', 'w_adv', fin ? 'w_calling+' : 'w_calling', ...(P.tier ? [] : ['w_pet']));
  near((P.tier > 4 && AWK_LV.includes(lv + 1)) || q.includes('awk'), 'w_awake');
  near(lv + 1 === ULT_LV || q.includes('ult'), 'w_awake+');
  near(G.shrine || q.includes('bless'), 'w_star', 'w_bless');
  near(G.weapons.some(w => !w.evo && WD[w.id].type === 'w' && w.lv >= WD[w.id].max && G.passives[WD[w.id].evo] > 0), 'w_evolve');
  near(findFusion(), 'w_fuse');
  near(modal === 'levelup' && G.rr, 'w_shuffle');
  near(modal === 'levelup' && G.bn, 'w_ban');
  near((modal === 'levelup' && G.sk) || modal === 'tavern', 'w_buy');
  near(q.includes('seal'), 'w_seal');
  near(q.includes('temper'), 'w_temper');
  near(G.boss || G.bossDone, 'w_tavern');
  near(G.q && !G.q.done && questProg() >= Math.min(G.q.need * 0.6, G.q.need - 1), 'w_quest'); // 하나둘만 하면 되는 의뢰도 끝나기 전에
  near(G.anom, 'w_anom');
  near(G.dk, 'w_fairy');
  near(P.hp < P.maxHp * 0.4, 'w_lose');
  near((trialStop() || G.stage >= stageEnd()) && !G.boss && (G.bossDone || modal === 'pick'), 'w_win');
}
/* 구슬: 0.55초 안에 이어 주우면 라단조의 음을 하나씩 올라가고, 꼭대기에서는 위의 세 음을 오르내린다. 쉬면 처음부터 */
const SFX_GEMS = [0, 3, 5, 8, 10, 12];
function sfxGem() {
  if (!SX.live) return;
  const g = SX.gem || (SX.gem = {n: 0, t: -9}),
    top = SFX_GEMS.length - 1;
  if (SX.t - g.t > 0.55) g.n = 0;
  g.t = SX.t;
  const i = g.n <= top ? g.n : top - [1, 2, 1, 0][(g.n - top - 1) % 4];
  if (sfx('i_gem', undefined, false, false, 2 ** (SFX_GEMS[i] / 12))) g.n++;
}
/* 고르기 창(03의 openPick): 열릴 때는 책장, 고르면 제 소리(인장 · 담금질 · 바꿈 …)가 없을 때만 「고름」 */
function sfxPage() {
  if (SX.ui !== SX.t) sfx('w_scene');
}
function sfxPicked(f) {
  SX.ui = -1;
  f();
  if (SX.ui < 0) sfx('w_pick');
}
/* 단추를 누르면 톡. 그 단추가 제 소리를 냈으면(삼, 카드 고름, 부름) 내지 않는다. 크기 막대도(놓을 때 잉크 탄환으로 들려준다). 문서 전체에서 한 번만 듣는다 */
function sfxTap(e) {
  const o = e.target,
    b = o && o.type !== 'range' && o.closest && o.closest('button,summary,select,label,a');
  if (SX.live && b && !b.disabled && SX.ui !== SX.t) sfx('w_tap');
}
document.addEventListener('click', sfxTap);
