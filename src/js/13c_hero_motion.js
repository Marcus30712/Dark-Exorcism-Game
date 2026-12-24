/* ======================= v0.35 퇴마사 공격 모션 =======================
   무기나 기술이 나가는 순간 퇴마사가 그 물건을 손에 들고 움직인다. 보이기만 한다: 위력·범위·재사용 대기·판의 난수는 그대로.
   무기가 여럿 한꺼번에 나가도 한 번에 하나만, 가장 오래 못 보인 것부터 보인다.
   동작: swing 휘두르기 · thrust 찌르기 · shoot 쏘기(반동) · throw 던지기 · spin 돌리기 · up 치켜들기 · push 밀치기
   그림은 돌려 그리지 않고(도트가 깨짐) 각도마다 다시 칠해 둔다. */
let HM_ON = true; // 시험이 켜고 끔
const HM_TAB = {
  // 교수
  inkshot: ['throw', 'pen'],
  watch: ['throw', 'watch'],
  umbrella: ['thrust', 'umbrella'],
  telegram: ['throw', 'letter'],
  skyrocket: ['up', 'tube'],
  dice: ['throw', 'dice'],
  shuttle: ['swing', 'racket'],
  handbell: ['up', 'bell'],
  revolver: ['shoot', 'pistol'],
  congreve: ['shoot', 'tube'],
  reagent: ['throw', 'flask'],
  f_extra: ['throw', 'letter'],
  f_clock: ['up', 'watch'],
  f_volley: ['shoot', 'tube'],
  f_chime: ['up', 'bell'],
  shackle: ['throw', 'chain'],
  // 의사
  scalpel: ['swing', 'scalpel'],
  leech: ['throw', 'flask'],
  bonesaw: ['swing', 'saw'],
  pill: ['throw', 'pill'],
  f_panacea: ['swing', 'scalpel'],
  f_bloodsaw: ['swing', 'saw'],
  syringe: ['throw', 'syringe'],
  cautery: ['spin', 'iron'],
  // 사냥꾼
  shotgun: ['shoot', 'gun'],
  trap: ['throw', 'trap'],
  gunstock: ['swing', 'butt'],
  f_packfire: ['shoot', 'gun'],
  f_deadfall: ['swing', 'butt'],
  grandhunt: ['shoot', 'gun'],
  drive: ['shoot', 'gun'],
  grapple: ['throw', 'hook'],
  huntknife: ['spin', 'knife'],
  // 묘지기
  spade: ['swing', 'spade'],
  lantern: ['spin', 'lamp'],
  cofflid: ['push'],
  oilcan: ['throw', 'can'],
  f_spadechain: ['spin', 'lamp'],
  f_lidfire: ['throw', 'can'],
  upheave: ['swing', 'spade'],
  tremor: ['swing', 'spade'],
  tombstone: ['throw', 'stone'],
  roundfire: ['spin', 'gun'],
  leadrain: ['up', 'gun'],
  longshot: ['shoot', 'gun'],
  tripleshot: ['shoot', 'gun'],
  flares: ['up', 'gun'],
  // 사진사(v0.39)
  lens: ['throw', 'lensdisc'],
  flashpowder: ['up', 'flashpan'],
  f_platelens: ['throw', 'lensdisc'],
  f_lanternflash: ['up', 'flashpan'],
  // 곡마단 곡예사(v0.40)
  hoop: ['throw', 'hoopring'],
  juggle: ['spin', 'jknife'],
  confetti: ['throw', 'confettibag'],
  bassdrum: ['swing', 'drumstick'],
  f_hoopmarch: ['swing', 'drumstick'],
  f_knifeconfetti: ['spin', 'jknife'],
  triplespin: ['spin', 'jknife'],
  knifethrow: ['throw', 'jknife'],
  // 마지막 전직(v0.52)
  stormcage: ['up', 'ironring'],
  informers: ['throw', 'mask'],
  arsenicmirror: ['up', 'marshtube'],
  skycoin: ['up', 'gun'],
  sinkhole: ['swing', 'spade'],
  vigildogs: ['thrust', 'handlamp'],
  skybelow: ['up', 'arclamp'],
  photogun: ['shoot', 'photogun'],
  tightrope: ['push'],
  knifetide: ['swing', 'sabre']
};
/* 스스로 움직이거나 늘 켜져 있어 「쓰는 순간」이 없는 것 */
const HM_NONE = new Set(['raven', 'hound', 'revival', 'lampring', 'folio', 'constable', 'vermin', 'beaters', 'horn', 'diggers',
  'plate', 'magiclantern', 'dropshutter', 'soulplate', 'longcloth', 'posneg', // v0.39 사진사: 늘 돌거나 켜져 있는 것
  'ribbons', 'fourknives', 'dancingknives', // v0.40 곡예사
  'carbolic', 'posse']); // v0.52 늘 감도는 안개, 따라다니는 이들
const HM_ITEM = {professor: 'pen', doctor: 'syringe', hunter: 'gun', gravedigger: 'spade', photographer: 'camera', acrobat: 'hoopring'}; // 기술과 필살기에 치켜드는 물건
/* v0.38 길이와 「맞는 순간」(길이의 몇 할). 재사용 대기가 그만큼 남았을 때 미리 치켜들어, 나가는 순간과 휘두르는 순간이 맞는다 */
const HM_T = {swing: 0.52, thrust: 0.46, shoot: 0.4, throw: 0.46, spin: 0.62, up: 0.6, push: 0.32},
  HM_HIT = {swing: 0.42, thrust: 0.4, shoot: 0.24, throw: 0.46, spin: 0.3, up: 0.36, push: 0.3};
function hmOf(id) {
  if (HM_NONE.has(id)) return null;
  if (HM_TAB[id]) return HM_TAB[id];
  const d = WD[id];
  return d && d.type === 'c' ? ['up', HM_ITEM[d.job] || HM_ITEM[G ? G.cid : 'professor'] || 'pen'] : null;
}
/* 든 물건: 손이 (0,0), 끝이 오른쪽 */
const HM_ART = {
  // v0.52 마지막 전직: 구리 줄 감은 쇠고리 · 가면 · 비소를 드러내는 유리관 · 야경꾼의 등불 · 전등 · 사진 총 · 굽은 칼
  ironring: q => {
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        c = (i + 1) * (Math.PI / 6);
      q.l(10 + Math.cos(a) * 6, Math.sin(a) * 6, 10 + Math.cos(c) * 6, Math.sin(c) * 6, i % 3 ? '#9aa0ac' : '#e08a3a', 2.6);
    }
    q.e(17, -3, 1, '#ffffff').e(19, 0, 1, '#8fd3ff').e(17, 4, 1, '#8fd3ff').e(20, -5, 0.8, '#8fd3ff');
  },
  mask: q => q.l(-4, 0, 6, 0, '#c9a24a', 1.8).p([[5, -5], [13, -6], [17, -3], [17, 3], [13, 6], [5, 5]], '#f4efe2').e(12, -2.6, 1.3, '#1a1418').e(12, 2.6, 1.3, '#1a1418').l(7.4, -1.4, 7.4, 1.4, '#c23b2a', 1.4),
  marshtube: q => q.l(0, 0, 18, -3, '#d6eef4', 3).l(0, 0, 18, -3, '#a8c8d4', 1).e(3, 1, 4, '#cfe4ea').e(3, 1.6, 2.8, '#7fe07f').l(10, -1.6, 14, -2.4, '#3a3c48', 3).e(12, -2, 0.8, '#f4f6ff').e(20, -4, 1.6, '#8fd3ff').e(20, -4, 0.8, '#ffffff'),
  handlamp: q => q.l(0, 0, 3, 0, '#8a8494', 2).p([[3, -5], [14, -5], [14, 5], [3, 5]], '#4a4650').p([[5, -3], [13, -3], [13, 3], [5, 3]], '#ffd27a').e(9, 0, 1.8, '#fffbe6').p([[14, -4], [18, -7], [18, 7], [14, 4]], '#c9a24a'),
  arclamp: q => q.l(-3, 0, 6, 0, '#c9a24a', 2.4).e(11, 0, 5.4, '#c9a24a').e(11, 0, 4.4, '#ffe9a0').e(11, 0, 2.4, '#ffffff').e(18, -5, 0.9, '#fff6c0').e(19, 0, 0.9, '#fff6c0').e(18, 5, 0.9, '#fff6c0'),
  photogun: q => {
    q.p([[-10, 1], [-2, -2], [2, -2], [2, 2], [-9, 6]], '#7a4426').l(4, -1, 23, -1, '#c2c8d2', 3).l(4, 1, 23, 1, '#747a88', 1.4).p([[22, -4], [25, -4], [25, 3], [22, 3]], '#c9a24a').e(3, 2, 5, '#c9a24a').e(3, 2, 3.8, '#33313e').e(25, -0.6, 1.4, '#c8f0ff');
    for (let i = 0; i < 6; i++) q.e(3 + Math.cos((i * Math.PI) / 3) * 2.4, 2 + Math.sin((i * Math.PI) / 3) * 2.4, 0.6, '#c8f0ff');
  },
  sabre: q => q.l(-4, 0, 2, 0, '#8a5a2b', 2.6).l(2, -4, 2, 4, '#ffd86a', 2).p([[3, -2], [12, -2.4], [19, -6], [23, -9], [21, -3], [14, 1.6], [3, 2]], '#eef2f8').l(4, 1.4, 14, 1, '#9aa4b4', 1.2).l(14, 1, 21, -3.4, '#9aa4b4', 1.2),
  hoopring: q => {
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        c = (i + 1) * (Math.PI / 6);
      q.l(10 + Math.cos(a) * 7, Math.sin(a) * 7, 10 + Math.cos(c) * 7, Math.sin(c) * 7, i % 2 ? '#e0b048' : '#c23b2a', 1.8);
    }
  }, // v0.40 곡마단 곡예사
  jknife: q => q.l(-3, 0, 3, 0, '#7a2018', 2.4).p([[3, -2], [16, -1], [19, 0], [16, 1], [3, 2]], '#e6e8f0').l(3, -2, 3, 2, '#c9a24a', 1.6),
  drumstick: q => q.l(-4, 0, 14, 0, '#a8743a', 2).e(16, 0, 3, '#efe6d2'),
  confettibag: q => q.p([[0, -4], [8, -5], [10, 0], [8, 5], [0, 4]], '#8a5a8a').e(13, -3, 1, '#ffd86a').e(15, 1, 1, '#ff8ab0').e(13, 4, 1, '#8fd3ff').e(17, -2, 1, '#7fe07f'),
  camera: q => q.p([[2, -5], [12, -5], [12, 5], [2, 5]], '#5a4030').p([[2, -5], [12, -5], [12, -3], [2, -3]], '#8a6a4a').p([[12, -3], [17, -4], [17, 4], [12, 3]], '#2a2228').e(18, 0, 3, '#c9a24a').e(18, 0, 1.6, '#c8f0ff'), // v0.39 사진사
  lensdisc: q => q.e(8, 0, 6, '#c9a24a').e(8, 0, 4.2, '#8fd3ff').e(6.6, -1.4, 1.4, '#ffffff'),
  flashpan: q => q.l(-3, 0, 10, 0, '#6a4a2a', 2.2).p([[9, -2], [20, -2], [20, 1], [9, 1]], '#8a90a0').e(14.5, -5, 3.4, '#fff6c0').e(14.5, -5, 1.8, '#ffffff'),
  spade: q => q.l(-7, 0, 14, 0, '#8a5a2b', 2.4).l(-7, -2, -7, 2, '#c9a24a', 2).p([[13, -4], [21, -5], [27, 0], [21, 5], [13, 4]], '#c8ccd6').p([[13, 0], [26, 0], [21, 5], [13, 4]], '#8a90a0'),
  saw: q => q.p([[-5, -3], [3, -3], [3, 3], [-5, 3]], '#7a4a28').p([[3, -4], [24, -3], [25, 1], [3, 3]], '#d8dce6').p([[3, 1], [25, 0], [24, 3], [21, 1.4], [19, 4], [16, 1.6], [13, 4], [10, 2], [7, 4], [5, 2]], '#98a0b0').l(3, -4, 24, -3, '#fff', 1),
  scalpel: q => q.l(-3, 0, 8, 0, '#8a90a0', 2.4).p([[8, -2.4], [18, -2], [22, 1], [8, 2.4]], '#e8f0f8').l(9, -1.6, 18, -1.4, '#fff', 1),
  butt: q => q.l(-10, 0, 10, 0, '#8a90a0', 2.4).p([[8, -2], [14, -3], [22, -5], [23, 5], [14, 3], [8, 2]], '#7a4426').p([[8, 0], [23, 0], [23, 5], [14, 3]], '#4e2a18'),
  umbrella: q => q.l(-7, 0, 24, 0, '#6a4a2a', 1.8).p([[4, -1], [9, -4], [21, -1.6], [21, 1.6], [9, 4], [4, 1]], '#3a3458').l(6, -2, 20, -1, '#6a6298', 1.4).l(-7, 0, -9, 3, '#c9a24a', 2),
  lamp: q => {
    for (let i = 0; i < 5; i++) q.e(3 + i * 4, 0, 1.6, i % 2 ? '#8a90a0' : '#c8ccd8');
    q.p([[21, -5], [30, -4], [30, 4], [21, 5]], '#3a2e28').e(25.5, 0, 3.6, '#ffd060').e(25.5, 0, 1.8, '#fff8d8');
  },
  gun: q => q.p([[-9, -1], [-2, -2], [3, -1.6], [3, 2], [-3, 2.4], [-9, 5]], '#7a4426').p([[-9, 2], [-3, 1], [-3, 2.4], [-9, 5]], '#4e2a18').l(2, -1, 24, -1, '#c0c6d2', 1.8).l(2, 1, 23, 1, '#7a8090', 1.8).e(3, 0, 1.4, '#c9a24a'),
  pistol: q => q.p([[-1, -1], [4, -2], [4, 2], [1, 6], [-3, 5]], '#7a4426').p([[2, -3], [8, -3], [8, 2], [2, 2]], '#8a90a0').l(8, -1.6, 16, -1.6, '#d8dce6', 2),
  tube: q => q.p([[-6, -3], [18, -3.6], [18, 3.6], [-6, 3]], '#8a4a34').p([[-6, 0], [18, 0], [18, 3.6], [-6, 3]], '#5e2e22').l(-2, -3, -2, 3, '#e0b048', 1.6).l(13, -3.4, 13, 3.4, '#e0b048', 1.6).e(18, 0, 2.6, '#2a1a18'),
  racket: q => q.l(-4, 0, 9, 0, '#8a5a2b', 2.2).e(16, 0, 7, '#c9a24a').e(16, 0, 5, '#efe6d2').l(11, 0, 21, 0, '#b8a888', 0.8).l(16, -5, 16, 5, '#b8a888', 0.8),
  bell: q => q.l(-3, 0, 5, 0, '#6a4a2a', 2.4).p([[5, -2], [11, -4], [17, -7], [17, 7], [11, 4], [5, 2]], '#dfe6f0').p([[5, 0], [17, 1], [17, 7], [11, 4], [5, 2]], '#98a4b8').e(18, 0, 2, '#e0b048'),
  watch: q => q.l(0, 0, 7, 0, '#c9a24a', 1.2).e(12, 0, 5.4, '#c9a24a').e(12, 0, 4, '#fff8e4').l(12, 0, 14.6, 0, '#1a1418', 1).l(12, 0, 12, -2.6, '#1a1418', 1),
  pen: q => q.l(-4, 0, 6, 0, '#5a4030', 1.8).p([[2, -1], [10, -5], [20, -3], [15, 1], [6, 2]], '#f2ecd8').l(4, 0, 18, -2.4, '#b8a888', 1).l(-6, 0, -4, 0, '#6a9aff', 1.6),
  letter: q => q.p([[2, -4], [14, -5], [15, 4], [3, 5]], '#f0e4c0').l(3, -4, 9, 1, '#a89868', 1).l(9, 1, 14, -4.4, '#a89868', 1).e(9, 1, 1.6, '#b83030'),
  dice: q => q.p([[3, -4], [11, -4], [11, 4], [3, 4]], '#f8f4e8').e(5, -2, 0.9, '#b02030').e(9, 2, 0.9, '#b02030').e(7, 0, 0.9, '#b02030'),
  flask: q => q.p([[2, -1.6], [7, -1.6], [13, -5], [16, 0], [13, 5], [7, 1.6], [2, 1.6]], '#dff4ea').p([[9, -2], [13, -4], [15, 0], [13, 4], [9, 2]], '#6adf8a').l(1, -1.8, 1, 1.8, '#8a5a34', 2),
  syringe: q => q.l(-4, 0, 3, 0, '#c8ccd6', 1.6).l(-4, -2, -4, 2, '#c8ccd6', 1.4).p([[2, -2.4], [12, -2.4], [12, 2.4], [2, 2.4]], '#e8f4f8').p([[5, -1.4], [12, -1.4], [12, 1.4], [5, 1.4]], '#7fe0c0').l(12, 0, 19, 0, '#d8dce6', 1),
  pill: q => q.e(6, 0, 3.6, '#f4efe2').p([[6, -3.6], [9, -2.4], [9.8, 0], [9, 2.4], [6, 3.6]], '#d0483a'),
  chain: q => {
    q.e(4, 0, 4, '#c8ccd8').e(4, 0, 2.2, '#2a2430').e(18, 0, 4, '#c8ccd8').e(18, 0, 2.2, '#2a2430').l(8, 0, 14, 0, '#8a90a0', 2);
  },
  iron: q => q.l(-4, 0, 14, 0, '#5a5460', 2).l(-5, 0, 1, 0, '#7a4a28', 2.8).p([[13, -3], [20, -3], [20, 3], [13, 3]], '#ff7a2a').e(17, 0, 1.6, '#fff0a0'),
  trap: q => q.p([[2, -7], [15, -7], [17, 0], [15, 7], [2, 7]], '#8a90a0').p([[5, -4.4], [12.6, -4.4], [14, 0], [12.6, 4.4], [5, 4.4]], '#3a3440').p([[5, -5], [8, -1.4], [9, -5]], '#e8ecf4').p([[9, -5], [12, -1.4], [13, -4]], '#e8ecf4').p([[5, 5], [8, 1.4], [9, 5]], '#e8ecf4').p([[9, 5], [12, 1.4], [13, 4]], '#e8ecf4'),
  hook: q => q.l(-4, 0, 9, 0, '#b89a6c', 1.8).l(9, 0, 16, 0, '#c8ccd6', 2).l(16, 0, 19, -5, '#c8ccd6', 1.8).l(19, -5, 14, -7, '#c8ccd6', 1.6).l(16, 0, 19, 5, '#c8ccd6', 1.8).l(19, 5, 14, 7, '#c8ccd6', 1.6),
  knife: q => q.l(-4, 0, 4, 0, '#7a4a28', 3).l(4, -3, 4, 3, '#c9a24a', 1.8).p([[5, -2.6], [19, -2.4], [25, 0.6], [5, 2.6]], '#e4eaf2').l(6, 1.6, 22, 0.8, '#98a4b8', 1.2),
  can: q => q.p([[2, -5], [13, -5], [13, 5], [2, 5]], '#8a5a34').p([[2, 0], [13, 0], [13, 5], [2, 5]], '#5e3a22').l(5, -5, 5, 5, '#c8ccd6', 1.2).l(10, -5, 10, 5, '#c8ccd6', 1.2).l(13, -3, 17, -5, '#c8ccd6', 1.8).e(17, -5, 1.4, '#ffb040'),
  stone: q => q.p([[2, -7], [13, -7], [18, -4], [18, 4], [13, 7], [2, 7]], '#9aa0a8').p([[2, 0], [18, 0], [18, 4], [13, 7], [2, 7]], '#6a7078').l(8, -3, 8, 3, '#4a5058', 1.2).l(12, -3, 12, 3, '#4a5058', 1.2)
};
const HM_K = 0.62,
  HM_C = 36, // 그림 한가운데(손)
  HM_N = 48, // 한 바퀴를 몇 각도로 나누나
  HM_SPR = {};
function hmSpr(art, a) {
  const i = ((Math.round((a / TAU) * HM_N) % HM_N) + HM_N) % HM_N,
    key = art + i;
  if (HM_SPR[key]) return HM_SPR[key];
  const c = new SPX(HM_C * 2, HM_C * 2, HM_K),
    C = Math.cos((i / HM_N) * TAU),
    S1 = Math.sin((i / HM_N) * TAU),
    at = (x, y) => [HM_C + x * C - y * S1, HM_C + x * S1 + y * C];
  const q = {
    p: (l, k) => (c.p(l.map(([x, y]) => at(x, y)), k), q),
    l: (x0, y0, x1, y1, k, t) => (c.l(...at(x0, y0), ...at(x1, y1), k, t), q),
    e: (x, y, r, k) => {
      const [X, Y] = at(x, y);
      c.e(X - r, Y - r, X + r, Y + r, k);
      return q;
    }
  };
  HM_ART[art](q);
  return (HM_SPR[key] = c.spr('#0b0912'));
}
/* used = 이 장면에 나간 무기, soon = 곧 나갈 무기 [이름, 남은 시간]. 하나를 골라 보인다 */
function hmPick(used, soon = []) {
  if (!HM_ON || (!used.length && !soon.length)) return;
  const M = G.hm;
  if (M && (M.lock || 1 - M.t / M.max < Math.min(0.78, HM_HIT[M.m] + 0.3))) return; // 휘두른 뒤 거두는 중부터 다음 동작
  const L = G.hmLast || (G.hmLast = {});
  let id = null,
    late = 0;
  for (const [k, t] of soon.concat(used.map(k => [k, 0]))) {
    if (!hmOf(k) || (L[k] && G.time - L[k] < 0.3)) continue; // 미리 시작한 동작을 나가는 순간에 되풀이하지 않게
    if (id === null || (L[k] || 0) < (L[id] || 0)) {
      id = k;
      late = t;
    }
  }
  if (id === null) return;
  L[id] = G.time + 0.001;
  heroMotion(id, ...hmOf(id));
  if (G.hm) G.hm.t = G.hm.max - Math.max(0, HM_HIT[G.hm.m] * G.hm.max - late); // 이미 나갔으면 준비 자세를 건너뛴다
}
/* 재사용 대기가 이만큼 남으면 준비를 시작한다 */
function hmLead(id) {
  const m = hmOf(id);
  return m ? HM_HIT[m[0]] * HM_T[m[0]] : 0;
}
function hmFoe() {
  const P = G.P;
  for (const e of G.enemies) if (!e.dead && !e.hidden && !e.prop && (e.x - P.x) ** 2 + (e.y - P.y) ** 2 < 200 * 200) return true;
  return false;
}
function heroMotion(id, m, art, long) {
  if (!HM_ON) return;
  const P = G.P,
    old = G.hm && hmPose(G.hm);
  let a = P.face < 0 ? Math.PI : 0;
  if (m === 'shoot' || m === 'throw' || m === 'thrust') {
    // 겨누는 쪽: 가장 가까운 괴물(보기만 함)
    let best = 220 * 220;
    for (const e of G.enemies) {
      const d = e.dead || e.hidden || e.prop ? 1e9 : (e.x - P.x) ** 2 + (e.y - P.y) ** 2;
      if (d < best) {
        best = d;
        a = Math.atan2(e.y - P.y, e.x - P.x);
      }
    }
  }
  const max = long || HM_T[m],
    s = m === 'shoot' || m === 'throw' || m === 'thrust' ? (Math.cos(a) < 0 ? -1 : 1) : P.face || 1;
  G.hm = {id, m, art, a, s, t: max, max, lock: !!long, from: old && old.s === s ? old : null};
}
function hmTick(dt) {
  const M = G.hm;
  if (M && (M.t -= dt) <= 0) G.hm = null;
}
/* 관 뚜껑은 늘 들고 있으므로 괴물에 닿았을 때만 밀친다 */
function hmLid(w) {
  for (const s of w.shields || []) for (const e of G.enemies) if (!e.dead && (e.x - s[0]) ** 2 + (e.y - s[1]) ** 2 < (s[3] + 4) ** 2) return true;
  return false;
}
/* 몸 그림: 동작하는 동안은 손에 든 원래 물건을 뺀 차림 */
const hmLook = new Map();
function hmFrames(L, M) {
  const own = {spade: 1, gun: 1, butt: 1}[M.art] ? 1 : 0,
    key = JSON.stringify(L) + own;
  let F = hmLook.get(key);
  if (!F) {
    if (hmLook.size > 40) hmLook.clear();
    hmLook.set(key, (F = heroFrames({...L, item: 'none', noarm: 1, bare: own})));
  }
  return M.m === 'push' ? heroFrames(L) : F;
}
const hmEase = (x, a, b2) => {
  const v = clamp((x - a) / (b2 - a), 0, 1);
  return v * v * (3 - 2 * v);
};
/* 열쇠 자세 [[때, 값, 빠르기]...] 사이를 잇는다. 빠르기: 0 부드럽게 · 1 점점 빨라짐(내려칠 때) · 2 점점 느려짐(멈출 때) */
function hmKey(p, K) {
  let i = 0;
  while (i < K.length - 2 && p > K[i + 1][0]) i++;
  const [t0, v0] = K[i],
    [t1, v1, q] = K[i + 1],
    v = clamp((p - t0) / (t1 - t0), 0, 1);
  return v0 + (v1 - v0) * (q === 1 ? v * v : q === 2 ? 1 - (1 - v) * (1 - v) : v * v * (3 - 2 * v));
}
const HM_REST = 0.95; // 팔을 내린 각도(오른쪽을 볼 때, 아래가 +)
/* 동작마다: arm 팔 각도 · wr 손목(물건이 팔보다 뒤처졌다가 앞서는 만큼) · len 팔 길이 · bx·by 몸이 앞뒤·위아래로 */
const HM_POSE = {
  swing: {
    arm: [[0, HM_REST], [0.26, -2.15, 2], [0.34, -2.3], [0.48, 0.35, 1], [0.62, 0.95, 2], [1, HM_REST]],
    wr: [[0, 0], [0.26, -0.7, 2], [0.4, -0.55], [0.52, 0.3, 1], [0.64, 0.45, 2], [1, 0.1]],
    len: [[0, 5], [0.3, 4.5], [0.48, 7.5, 1], [0.66, 6.5], [1, 5]],
    bx: [[0, 0], [0.28, -1.6, 2], [0.48, 2.4, 1], [0.7, 1.8], [1, 0]],
    by: [[0, 0], [0.3, -1, 2], [0.48, 1, 1], [0.64, 0.6], [1, 0]]
  },
  thrust: {
    arm: [[0, 0.5], [0.26, 0.25, 2], [0.42, 0, 1], [0.62, 0], [1, 0.5]],
    wr: [[0, 0.2], [0.26, -0.15], [0.42, 0, 1], [1, 0.2]],
    len: [[0, 5], [0.28, 0.5, 2], [0.42, 9, 1], [0.58, 8.5], [1, 5]],
    bx: [[0, 0], [0.28, -2, 2], [0.42, 3, 1], [0.6, 2.6], [1, 0]],
    by: [[0, 0], [0.28, 0.6], [0.42, 0, 1], [1, 0]]
  },
  shoot: {
    arm: [[0, 0.6], [0.2, 0, 2], [0.25, 0], [0.34, -0.4, 2], [0.62, 0.08], [0.78, 0], [1, 0.6]],
    wr: [[0, 0.15], [0.2, 0], [0.34, -0.15, 2], [0.6, 0], [1, 0.15]],
    len: [[0, 5], [0.2, 6.5], [0.25, 6.5], [0.32, 3, 2], [0.62, 6], [1, 5]],
    bx: [[0, 0], [0.2, 0.6], [0.25, 0.6], [0.34, -2, 2], [0.7, 0], [1, 0]],
    by: [[0, 0], [0.34, -0.4], [0.6, 0], [1, 0]]
  },
  throw: {
    arm: [[0, HM_REST], [0.28, -2.3, 2], [0.34, -2.4], [0.5, 0, 1], [0.66, 0.9, 2], [1, HM_REST]],
    wr: [[0, 0], [0.3, -0.5, 2], [0.48, 0.1, 1], [1, 0]],
    len: [[0, 5], [0.3, 4.5], [0.48, 8, 1], [0.66, 6], [1, 5]],
    bx: [[0, 0], [0.3, -1.6, 2], [0.5, 2.2, 1], [0.7, 1.4], [1, 0]],
    by: [[0, 0], [0.3, -0.6], [0.5, 0.6, 1], [1, 0]]
  },
  spin: {
    arm: [[0, HM_REST], [0.18, HM_REST + 0.7, 2], [0.28, HM_REST - 0.4, 1], [0.8, HM_REST - TAU], [1, HM_REST - TAU]],
    wr: [[0, 0], [0.2, 0.3], [0.34, 0.4], [0.8, 0.25], [1, 0]],
    len: [[0, 5], [0.3, 6.5], [0.75, 6.5], [1, 5]],
    bx: [[0, 0], [0.2, -1], [0.4, 1], [0.6, -1], [0.8, 0.6], [1, 0]],
    by: [[0, 0], [0.3, -1], [0.7, -0.6], [1, 0]]
  },
  up: {
    arm: [[0, HM_REST], [0.1, HM_REST + 0.25], [0.34, -1.75, 2], [0.46, -1.5], [0.74, -1.55], [1, HM_REST]],
    wr: [[0, 0], [0.3, -0.35], [0.46, 0], [0.74, 0], [1, 0.1]],
    len: [[0, 5], [0.1, 4], [0.34, 8.5, 2], [0.74, 8], [1, 5]],
    bx: [[0, 0], [1, 0]],
    by: [[0, 0], [0.12, 1, 2], [0.34, -1.6, 2], [0.74, -1], [1, 0]]
  },
  push: {
    arm: [[0, HM_REST], [1, HM_REST]],
    wr: [[0, 0], [1, 0]],
    len: [[0, 5], [1, 5]],
    bx: [[0, 0], [0.3, 3, 1], [0.5, 2.6], [1, 0]],
    by: [[0, 0], [0.3, 0.6], [1, 0]]
  }
};
/* p 때의 팔: 겨누는 동작은 a를 기준으로, 나머지는 보는 쪽을 기준으로 */
function hmArm(M, p) {
  const K = HM_POSE[M.m],
    aim = M.m === 'shoot' || M.m === 'thrust',
    s = M.s,
    base = aim ? (s > 0 ? M.a : Math.PI - M.a) : 0, // 오른쪽을 보는 것으로 바꾸어 셈
    arm = base + hmKey(p, K.arm),
    a = arm + hmKey(p, K.wr);
  return {arm, a, len: hmKey(p, K.len)};
}
function hmPose(M) {
  const p = 1 - M.t / M.max,
    K = HM_POSE[M.m],
    q = hmArm(M, p),
    F = M.from,
    v = F ? 1 - hmEase(p, 0, 0.2) : 0; // 하던 자세에서 이어서
  let bx = hmKey(p, K.bx),
    by = hmKey(p, K.by);
  if (v > 0) {
    const near = (x, y) => x + (Math.atan2(Math.sin(y - x), Math.cos(y - x)) || 0) * v;
    q.arm = near(q.arm, F.arm);
    q.a = near(q.a, F.a);
    q.len += (F.len - q.len) * v;
    bx += (F.bx - bx) * v;
    by += (F.by - by) * v;
  }
  const up = Math.sin(q.arm) < -0.35 && Math.cos(q.arm) < 0.1; // 어깨 뒤로 넘긴 동안은 몸 뒤
  return {...q, p, s: M.s, bx, by, back: up && M.m !== 'up', on: M.m !== 'push' && !(M.m === 'throw' && p > 0.5)};
}
/* 어깨 → 손. 화면 좌표 */
function hmHand(q, x, y, k) {
  const sx = x + q.s * 2.5 * k,
    sy = y - 11.5 * k;
  return {sx, sy, hx: sx + q.s * Math.cos(q.arm) * q.len * k, hy: sy + Math.sin(q.arm) * q.len * k};
}
/* 몸 앞(front)이나 뒤에 팔·물건·자국을 그린다. x·y = 발 */
function drawHeroMotion(M, q, x, y, k, front) {
  if (q.back === front || M.m === 'push') return;
  const s = q.s,
    p = q.p,
    H = hmHand(q, x, y, k),
    fx = LOW ? 0 : Math.min(1, meta.set.fxA + 0.15),
    turn = v => (s > 0 ? v : Math.PI - v), // 왼쪽을 볼 때는 거울처럼
    A = turn(q.a);
  // 날이 지나온 자리: 조금 앞의 자세들을 이어 만든 초승달
  if (fx && q.on && (M.m === 'swing' || M.m === 'spin') && p > 0.3 && p < 0.84) {
    const n = 9,
      back = M.m === 'swing' ? 0.15 : 0.13,
      R0 = HM_LEN[M.art] || 14,
      out = [],
      inn = [],
      z = 1 - hmEase(p, 0.56, 0.84);
    for (let i = 0; i <= n; i++) {
      const u = hmArm(M, Math.max(0.3, p - (back * i) / n)),
        h = hmHand({...u, s}, x, y, k),
        t = turn(u.a),
        w = 1 - i / n;
      out.push([h.hx + Math.cos(t) * R0 * k, h.hy + Math.sin(t) * R0 * k]);
      inn.push([h.hx + Math.cos(t) * R0 * (1 - 0.5 * w) * k, h.hy + Math.sin(t) * R0 * (1 - 0.5 * w) * k]);
    }
    const c = M.art === 'lamp' ? ['#ffb040', '#fff0b0'] : M.art === 'iron' ? ['#ff7a2a', '#ffd890'] : ['#b8c8e0', '#ffffff'];
    b.globalAlpha = 0.42 * z * fx;
    b.fillStyle = c[0];
    b.beginPath();
    out.concat(inn.reverse()).forEach(([X, Y], i) => (i ? b.lineTo(X, Y) : b.moveTo(X, Y)));
    b.fill();
    b.globalAlpha = 0.75 * z * fx;
    b.fillStyle = c[1];
    out.slice(0, 7).forEach(([X, Y], i) => b.fillRect(R(X), R(Y), Math.max(1, (i < 3 ? 2 : 1) * k), Math.max(1, k)));
    b.globalAlpha = 1;
  }
  if (fx && M.m === 'thrust' && p > 0.34 && p < 0.7) {
    b.globalAlpha = 0.6 * (1 - hmEase(p, 0.42, 0.7)) * fx;
    b.fillStyle = '#fff6d8';
    for (let i = 0; i < 9; i++) for (const w of [-2.4, 2.4]) b.fillRect(R(H.hx + Math.cos(A) * (i * 2 - 4) * k - Math.sin(A) * w * k), R(H.hy + Math.sin(A) * (i * 2 - 4) * k + Math.cos(A) * w * k), k, k);
    b.globalAlpha = 1;
  }
  // 소매와 손
  const L = playerLook(),
    [c0, c1, sk] = hmSleeve(L),
    n = Math.max(2, Math.ceil(q.len));
  for (const [w, c] of [[4, '#0b0912'], [2, c0]])
    for (let i = 0; i <= n; i++) {
      b.fillStyle = w === 2 && i > n * 0.5 ? c1 : c;
      b.fillRect(R(H.sx + ((H.hx - H.sx) * i) / n - (w * k) / 2), R(H.sy + ((H.hy - H.sy) * i) / n - (w * k) / 2), w * k, w * k);
    }
  if (q.on) {
    const spr = hmSpr(M.art, A);
    drawSpr(spr, H.hx, H.hy + (spr.hgt * k) / 2, false, false, k);
  }
  b.fillStyle = sk;
  b.fillRect(R(H.hx - k), R(H.hy - k), 2 * k, 2 * k);
  if (M.m === 'shoot' && M.art !== 'photogun' && p > 0.24 && p < 0.38) {
    // 총구 불빛
    const l = M.art === 'pistol' ? 12 : 17,
      mx = H.hx + Math.cos(A) * l * k,
      my = H.hy + Math.sin(A) * l * k;
    b.fillStyle = '#ff9a3a';
    b.fillRect(R(mx - 3 * k), R(my - k), 6 * k, 2 * k);
    b.fillRect(R(mx - k), R(my - 3 * k), 2 * k, 6 * k);
    b.fillStyle = '#fff6c8';
    b.fillRect(R(mx - k * 1.5), R(my - k * 1.5), 3 * k, 3 * k);
  }
  if (fx && M.m === 'up' && p > 0.34 && p < 0.86) {
    const g = (p - 0.34) / 0.52,
      cy = H.hy - 8 * k;
    b.globalAlpha = (1 - g) * fx;
    b.fillStyle = '#ffe6a0';
    for (let i = 0; i < 8; i++) {
      const t = (i * TAU) / 8 + 0.2,
        r0 = 7 + g * 7;
      for (let j = 0; j < 3; j++) b.fillRect(R(H.hx + Math.cos(t) * (r0 + j * 1.4) * k), R(cy + Math.sin(t) * (r0 + j * 1.4) * k), k, k);
    }
    b.globalAlpha = 1;
  }
}
/* 손에서 날 끝까지(화면 도트) */
const HM_LEN = {sabre: 15, spade: 16, saw: 15, scalpel: 13, butt: 14, racket: 13, lamp: 18, iron: 12, knife: 15, gun: 15};
function hmSleeve(L) {
  const A = pxMix(L.A, '#8a86a8', 0.12);
  return [exDk(A, 0.12), exLt(A, 0.12), L.sk || EX_SKIN[L.b] || '#ecc4a0']; // sk: 마지막 전직은 사람마다 살빛이 다르다(v0.52)
}
