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
  flares: ['up', 'gun']
};
/* 스스로 움직이거나 늘 켜져 있어 「쓰는 순간」이 없는 것 */
const HM_NONE = new Set(['raven', 'hound', 'revival', 'lampring', 'folio', 'constable', 'vermin', 'beaters', 'horn', 'diggers']);
const HM_ITEM = {professor: 'pen', doctor: 'syringe', hunter: 'gun', gravedigger: 'spade'}; // 기술과 필살기에 치켜드는 물건
const HM_T = {swing: 0.34, thrust: 0.3, shoot: 0.26, throw: 0.28, spin: 0.42, up: 0.46, push: 0.24};
function hmOf(id) {
  if (HM_NONE.has(id)) return null;
  if (HM_TAB[id]) return HM_TAB[id];
  const d = WD[id];
  return d && d.type === 'c' ? ['up', HM_ITEM[d.job] || HM_ITEM[G ? G.cid : 'professor'] || 'pen'] : null;
}
/* 든 물건: 손이 (0,0), 끝이 오른쪽 */
const HM_ART = {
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
  HM_N = 32, // 한 바퀴를 몇 각도로 나누나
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
/* 이 장면에 나간 무기들(ids) 가운데 하나를 보인다 */
function hmPick(ids) {
  if (!HM_ON || !ids.length) return;
  const M = G.hm;
  if (M && (M.lock || M.t > M.max * 0.35)) return; // 하던 동작이 거의 끝나야 다음 동작
  const L = G.hmLast || (G.hmLast = {});
  let id = null;
  for (const k of ids) if (hmOf(k) && (id === null || (L[k] || 0) < (L[id] || 0))) id = k;
  if (id === null) return;
  L[id] = G.time + 0.001;
  heroMotion(id, ...hmOf(id));
}
function heroMotion(id, m, art, long) {
  if (!HM_ON) return;
  const P = G.P;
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
  const max = long || HM_T[m];
  G.hm = {id, m, art, a, s: m === 'swing' || m === 'up' || m === 'push' || m === 'spin' ? P.face || 1 : Math.cos(a) < 0 ? -1 : 1, t: max, max, lock: !!long};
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
    hmLook.set(key, (F = heroFrames({...L, item: 'none', bare: own})));
  }
  return M.m === 'push' ? heroFrames(L) : F;
}
const hmEase = (x, a, b2) => {
  const v = clamp((x - a) / (b2 - a), 0, 1);
  return v * v * (3 - 2 * v);
};
/* 지금 장면의 자세: 물건 각도 a · 손에서 앞으로 o · 위로 u · 몸이 앞으로 bx · 뒤에 그림 back · 물건이 보임 on */
function hmPose(M) {
  const p = 1 - M.t / M.max,
    s = M.s;
  if (M.m === 'swing') {
    const A = p < 0.3 ? -2.1 - hmEase(p, 0, 0.3) * 0.5 : -2.6 + hmEase(p, 0.3, 0.62) * 3.4;
    return {a: s > 0 ? A : Math.PI - A, o: 0, u: 0, bx: p < 0.3 ? -1 : 1, back: p < 0.34, on: true, p};
  }
  if (M.m === 'thrust') {
    const k = p < 0.25 ? -5 * hmEase(p, 0, 0.25) : -5 + 13 * hmEase(p, 0.25, 0.45) - 8 * hmEase(p, 0.65, 1);
    return {a: M.a, o: k, u: 0, bx: k > 0 ? 1 : -1, back: false, on: true, p};
  }
  if (M.m === 'shoot') {
    const k = -5 * (1 - hmEase(p, 0.1, 1));
    return {a: M.a - s * 0.35 * (1 - hmEase(p, 0.05, 0.8)), o: k, u: 0, bx: p < 0.6 ? -1 : 0, back: false, on: true, p};
  }
  if (M.m === 'throw') {
    const A = -2.5 + hmEase(p, 0.1, 0.55) * 2.6;
    return {a: s > 0 ? A : Math.PI - A, o: 0, u: 0, bx: p < 0.3 ? -1 : 1, back: p < 0.25, on: p < 0.55, p};
  }
  if (M.m === 'spin') {
    const A = -0.6 + p * TAU;
    return {a: s > 0 ? A : Math.PI - A, o: 0, u: 0, bx: 0, back: Math.sin(A) < -0.3, on: true, p};
  }
  if (M.m === 'up') {
    const k = hmEase(p, 0, 0.3) - hmEase(p, 0.8, 1);
    return {a: -Math.PI / 2, o: 0, u: 9 * k, bx: 0, back: false, on: true, p};
  }
  return {a: M.a, o: 0, u: 0, bx: p < 0.7 ? 2 : 0, back: false, on: false, p}; // push
}
/* 몸 앞(front)이나 뒤에 물건과 자국을 그린다 */
function drawHeroMotion(M, q, x, y, k, front) {
  if (q.back === front) return;
  const s = M.s,
    hx = x + s * 5 * k + Math.cos(q.a) * q.o * k,
    hy = y - (8.6 + q.u) * k + (M.m === 'up' ? 0 : Math.sin(q.a) * q.o * k),
    p = q.p,
    fx = LOW ? 0 : Math.min(1, meta.set.fxA + 0.15);
  if (front && fx && M.m === 'swing' && p > 0.34 && p < 0.86) {
    // 호: 지나온 자리에 옅게
    const z = 1 - hmEase(p, 0.45, 0.86),
      a0 = s > 0 ? -2.4 : Math.PI + 2.4,
      a1 = q.a;
    for (const [r, al, c] of [[17, 0.6, '#fff6d8'], [14.5, 0.36, '#ffd98a'], [12, 0.2, '#ffb060']]) {
      b.globalAlpha = al * z * fx;
      b.strokeStyle = c;
      b.lineWidth = 2 * k;
      b.beginPath();
      b.arc(hx, hy, r * k, s > 0 ? a0 : a1, s > 0 ? a1 : a0);
      b.stroke();
    }
    b.globalAlpha = 1;
  }
  if (front && fx && M.m === 'spin') {
    b.globalAlpha = 0.35 * (1 - p) * fx;
    b.strokeStyle = M.art === 'lamp' ? '#ffd060' : M.art === 'iron' ? '#ff9a4a' : '#e4eaf2';
    b.lineWidth = 2 * k;
    b.beginPath();
    b.arc(hx, hy, 15 * k, s > 0 ? q.a - 1.5 : q.a, s > 0 ? q.a : q.a + 1.5);
    b.stroke();
    b.globalAlpha = 1;
  }
  if (front && fx && M.m === 'thrust' && p > 0.28 && p < 0.7) {
    b.globalAlpha = 0.6 * (1 - hmEase(p, 0.35, 0.7)) * fx;
    b.fillStyle = '#fff6d8';
    for (let i = 0; i < 9; i++) for (const w of [-2.4, 2.4]) b.fillRect(R(hx + (Math.cos(q.a) * (i * 2 - 4) - Math.sin(q.a) * w) * k), R(hy + (Math.sin(q.a) * (i * 2 - 4) + Math.cos(q.a) * w) * k), k, k);
    b.globalAlpha = 1;
  }
  if (q.on) {
    const spr = hmSpr(M.art, q.a);
    drawSpr(spr, hx, hy + (spr.hgt * k) / 2, false, false, k);
  }
  if (front && M.m === 'shoot' && p < 0.3) {
    // 총구 불빛
    const L = M.art === 'pistol' ? 12 : 17,
      mx = hx + Math.cos(q.a) * L * k,
      my = hy + Math.sin(q.a) * L * k;
    b.fillStyle = '#ff9a3a';
    b.fillRect(R(mx - 3 * k), R(my - k), 6 * k, 2 * k);
    b.fillRect(R(mx - k), R(my - 3 * k), 2 * k, 6 * k);
    b.fillStyle = '#fff6c8';
    b.fillRect(R(mx - k * 1.5), R(my - k * 1.5), 3 * k, 3 * k);
  }
  if (front && fx && M.m === 'up' && p > 0.22 && p < 0.9) {
    const g = (p - 0.22) / 0.68,
      cy = hy - 8 * k;
    b.globalAlpha = (1 - g) * fx;
    b.fillStyle = '#ffe6a0';
    for (let i = 0; i < 8; i++) {
      const A = (i * TAU) / 8 + 0.2,
        r0 = 7 + g * 7;
      for (let j = 0; j < 3; j++) b.fillRect(R(hx + Math.cos(A) * (r0 + j * 1.4) * k), R(cy + Math.sin(A) * (r0 + j * 1.4) * k), k, k);
    }
    b.globalAlpha = 1;
  }
}
