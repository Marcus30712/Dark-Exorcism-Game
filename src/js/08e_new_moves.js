/* ======================= v0.69 난이도별 강적의 새 기술 — 틀 =======================
   쉬움은 지금 그대로, 보통은 한 가지, 어려움은 두 가지를 더 쓴다. 설계 docs/superpowers/specs/2026-12-27-difficulty-moves-design.md
   표 NEWM[괴물] = [보통부터, 어려움에서만] = {n: 이름, d: 피하는 법 한 줄, sec: 걸리는 시간, mv: 그동안의 걸음 배율, more: 변신한 뒤에 길어지는 시간, f(e, P)}
   f는 시작할 때 한 번 불려, 정한 때에 할 일(nmAt)과 장면마다 할 일(nmRun)을 적어 둔다. 적어 둔 것은 그 괴물이 들고 있어(e.nm)
   쓰러지면 함께 사라지고, 변신이나 필살기가 끊으면 nmCut이 거둔다.
   숫자는 지금 값만 쓴다: 예고는 bdmg()·rageDmg(), 탄은 ebul 기본, 장판은 bkZoneDmg()·독 안개 값. 새 무적·숨김은 없다.
   엘리트 것은 08g, 중간 보스 것은 08h, 막 보스 것은 08i, 작은 그림은 08f */
const NEWM = {};
const nmT = (n, d, sec, f, mv, more) => ({n, d, sec, f, mv, more: more || 0});
/* 보스가 변신한 뒤에는 새 기술도 한 박자(또는 x박자) 더 이어진다: 뒤로 갈수록 거세지는 싸움에서 새 기술만 쉬는 틈이 되지 않게 */
const nmBeats = (e, n, x = 1) => n + (e.p2 ? x : 0);
/* 이 괴물이 이 판에서 쓰는 새 기술의 수(0·1·2) */
const nmHas = e => (NEWM[e.bossKind || e.kind] ? Math.min(2, G.mods.moves | 0) : 0);

/* 화면의 글: 도감의 두 줄 · 안내서와 원정 카드의 이름 */
const nmLines = id =>
  (NEWM[id] || [])
    .map((m, i) => `<span class="nmv">${i ? _t('어려움: {n} · {d}', {n: qt(m.n), d: m.d}) : _t('보통부터: {n} · {d}', {n: qt(m.n), d: m.d})}</span>`)
    .join('');
const nmNames = (id, n) => (NEWM[id] || []).slice(0, n).map(m => m.n);

/* ---------- 기술 하나의 진행 ---------- */
function nmStart(e, m) {
  nmDrop(e, true);
  e.nm = {m, t: 0, at: [], run: [], sec: m.sec + (e.p2 ? m.more : 0)};
  m.f(e, G.P);
  return e.nm ? e.nm.sec : m.sec;
}
/* 끝났으면 true */
function nmStep(e, dt) {
  const N = e.nm;
  if (!N) return true;
  N.t += dt;
  for (;;) {
    // 때가 된 일을 이른 것부터. 그 일이 새 일을 더 적을 수 있다
    let q = null;
    for (const a of N.at) if (a.t <= N.t && (!q || a.t < q.t)) q = a;
    if (!q) break;
    N.at.splice(N.at.indexOf(q), 1);
    q.f();
    if (e.nm !== N || e.dead) return true;
  }
  for (const r of N.run) {
    if (r.end || N.t < r.a) continue;
    const k = Math.min(1, (N.t - r.a) / (r.b - r.a));
    r.f(k, dt);
    if (k >= 1) r.end = true;
  }
  if (N.t < N.sec || N.at.length) return false;
  nmShown(e);
  nmDrop(e, true);
  return true;
}
/* 하던 기술을 거둔다: 예약한 공격 · 물건 · 바꾼 모습 · 제가 건 끌림과 바람(이미 뜬 경고와 탄은 그대로 터진다).
   done = 끝까지 마쳤다: 바닥에 남는 물건(keep)은 제 시간까지 둔다 */
function nmDrop(e, done) {
  e.nm = null;
  e.nmP = (done && e.nmP && e.nmP.filter(p => p.keep)) || null;
  if (e.nmS) {
    e.spr2 = e.nmS.old;
    e.nmS = null;
  }
  nmLoose(e);
}
/* 제가 건 끌림과 바람을 푼다 */
function nmLoose(e) {
  if (G.pull && G.pull.nm === e) G.pull = null;
  if (G.wind && G.wind.nm === e) G.wind = null;
}
/* 지금부터 t초 뒤 */
const nmAt = (e, t, f) => e.nm && e.nm.at.push({t: e.nm.t + t, f});
/* 지금부터 t0~t1초 사이 장면마다. k는 0에서 1까지 */
const nmRun = (e, t0, t1, f) => e.nm && e.nm.run.push({a: e.nm.t + t0, b: e.nm.t + t1, f});

/* ---------- 공격 ---------- */
const nmW = (e, o) => warn(Object.assign({nm: 1, dmg: e.elite ? rageDmg() : bdmg(), col: '#ff4a3a'}, e.elite ? {own: e.kind} : {src: 'boss'}, o));
/* 원 */
const nmC = (e, x, y, r, t, o) => nmW(e, Object.assign({x, y, r, t}, o));
/* 줄: (x, y)에서 a 쪽으로. 그려진 네모 그대로 맞는다 */
const nmL = (e, x, y, a, len, w, t, o) => nmW(e, Object.assign({kind: 'line', x, y, a, len, w, t, flat: 1}, o));
/* 줄: (x, y)가 한가운데 */
const nmBar = (e, x, y, a, len, w, t, o) => nmL(e, x - (Math.cos(a) * len) / 2, y - (Math.sin(a) * len) / 2, a, len, w, t, o);
/* 온 바닥: safe의 둥근 자리 안에 선 사람만 산다. safe = [{x, y, r}] 또는 움직이는 것 곁 [{o, r}]. o.shade: 빛이 덮쳐 그늘이 안전하다 */
const nmFlood = (e, safe, t, o) => nmW(e, Object.assign({kind: 'flood', x: G.P.x, y: G.P.y, r: 460, safe, t}, o));
const nmSpot = s => (s.o ? [s.o.x, s.o.y] : [s.x, s.y]);
const floodHit = (w, x, y, r) =>
  (x - w.x) ** 2 + (y - w.y) ** 2 < (w.r + r) ** 2 &&
  !w.safe.some(s => {
    const [a, b2] = nmSpot(s);
    return (x - a) ** 2 + (y - b2) ** 2 < s.r * s.r;
  });
/* 이 경고에 느낌표를 붙일까(13d가 묻는다): 새 기술은 작은 원이 여럿이거나 줄이 한곳에서 뻗으므로, 이어진 것끼리는 하나만 */
const nmMark = w => !w.nm || G.warns.find(q => q.nm && !q.friendly && Math.hypot(q.x - w.x, q.y - w.y) < 62) === w;
function nmShot(e, x, y, a, sp, o) {
  EBUL_OWN = e.elite ? e.kind : null;
  try {
    ebul(x, y, a, sp, o);
  } finally {
    EBUL_OWN = null;
  }
}
/* 탄 고리. gap = 빈 쪽 */
function nmRing(e, x, y, n, sp, off = 0, gap, o) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + off;
    if (gap !== undefined && Math.abs(Math.atan2(Math.sin(a - gap), Math.cos(a - gap))) < 0.55) continue;
    nmShot(e, x, y, a, sp, o);
  }
}
const nmZone = (e, x, y, r, life, o) =>
  G.ezones.push(Object.assign({nm: 1, x, y, r, life, max: life, dmg: o && o.slow ? 0 : e.elite ? 4 + G.stage * 2 : bkZoneDmg(), col: '#ff7a2a'}, e.elite ? {owner: e} : {}, o));
/* src 쪽으로 t초 동안 끌어당긴다. 남이 끌고 있으면 그만둔다 */
function nmPull(e, src, spd, t) {
  if (G.pull && G.pull.nm !== e) return;
  G.pull = {src, spd, nm: e};
  nmAt(e, t, () => {
    if (G.pull && G.pull.nm === e) G.pull = null;
  });
}
function nmWind(e, x, y, t) {
  if (G.wind && G.wind.nm !== e) return;
  G.wind = {x, y, t, nm: e};
}
/* ---------- 몸과 물건(보이기만 한다) ---------- */
function nmHop(e, x, y, col) {
  particle(e.x, e.y - 6, col || '#5a5560', 10, 50);
  e.x = x;
  e.y = y;
  particle(e.x, e.y - 6, col || '#5a5560', 10, 50);
}
/* t0초 뒤 dur초 만에 (x0, y0)에서 (x1, y1)로 달린다 */
const nmDash = (e, x0, y0, x1, y1, t0, dur) =>
  nmRun(e, t0, t0 + dur, k => {
    e.x = x0 + (x1 - x0) * k;
    e.y = y0 + (y1 - y0) * k;
    e.vx = x1 - x0;
  });
/* 물건을 세운다. o.up: 어둠 위에 그린다(빛나는 것) · o.flip: 뒤집음 · o.sc: 크기 · o.al: 옅게 · o.life: 서 있는 시간 */
function nmProp(e, spr, x, y, o) {
  const p = Object.assign({spr, x, y, sc: 1, life: 99}, o);
  p.max = p.life;
  (e.nmP || (e.nmP = [])).push(p);
  return p;
}
/* 물건의 시간(updEnemies가 장면마다 부른다) */
function nmAge(e, dt) {
  for (const p of e.nmP) p.life -= dt;
  e.nmP = e.nmP.filter(p => p.life > 0);
}
/* 엘리트의 모습을 잠깐 바꾼다(푸카의 염소). 끝나거나 끊기면 되돌아온다 */
function nmForm(e, spr) {
  if (!ESPR2[spr]) ESPR2[spr] = [ESPR[spr], ESPR[spr], ESPR[spr]];
  if (!e.nmS) e.nmS = {old: e.spr2};
  e.spr2 = spr;
  particle(e.x, e.y - 8, '#8a84a0', 12, 50);
}
/* 너무 붙어 있으면 d칸까지 물러난다: 몸에서 뻗는 기술은 붙어 있으면 피할 틈이 없다 */
function nmBack(e, P, d) {
  const dx = e.x - P.x,
    dy = e.y - P.y,
    q = Math.hypot(dx, dy);
  if (q >= d) return;
  const a = q > 1 ? Math.atan2(dy, dx) : rand() * TAU;
  nmHop(e, P.x + Math.cos(a) * d, P.y + Math.sin(a) * d);
}
/* 괴물에서 퇴마사 쪽(줄은 발에서 3칸 위를 잰다) */
const nmA = (e, P) => Math.atan2(P.y - 3 - e.y, P.x - e.x),
  nmSide = () => (rand() < 0.5 ? -1 : 1);
function drawNmProps(up) {
  for (const e of G.enemies)
    if (e.nmP && !e.dead)
      for (const p of e.nmP) {
        if (!p.up !== !up) continue;
        drawSpr(ESPR[p.spr], p.x, p.y, !!p.flip, false, p.sc, (p.al || 1) * Math.min(1, p.life / 0.2, (p.max - p.life) / 0.12 + 0.2));
      }
}

/* ---------- 엘리트의 시계 ---------- */
/* 첫째 엘리트 열(3.5초마다): 0 = 지금까지의 공격, 1·2 = 새 기술. 차례로 돈다 */
const nmNext = e => ((e.nk === undefined ? -1 : e.nk) + 1) % (nmHas(e) + 1); // 다음 차례(아직 넘기지 않음)
function nmTurn(e) {
  if (!nmHas(e)) return 0;
  return (e.nk = nmNext(e));
}
/* 둘째 엘리트 열은 정해진 때에만 공격해 왔다 → 새 기술의 시계를 따로 둔다 */
const NM_FIRST = 3,
  NM_GAP = 4.5,
  NM_BUSY = new Set(['cling', 'open', 'crouch', 'leap', 'fox', 'swallow', 'rise', 'wet']),
  NM_HOLD = {gaekgwi: 'cd', juktong: 'sT', beomnam: 'pT', gildal: 'bT', heukryong: 'xT', keunmegi: 'tT'}; // 새 기술을 쓰는 동안 미루는 제 행동의 시계
function nmElite2(e, dt, P) {
  const n = nmHas(e);
  if (!n) return;
  if (e.nm && e.rage) e.rT = Math.max(e.rT, e.nm.sec - e.nm.t + 0.05); // 장면마다 붙든다: 어미 곰은 제 행동도 이 시계(rT)를 써서 두 배로 빨리 준다
  e.nT = (e.nT === undefined ? NM_FIRST : e.nT) - dt;
  // 앞 기술이 도는 중이거나, 제 행동을 하는 중이거나, 성난 공격이 막 나갔으면 잠깐 미룬다
  if (e.nT > 0 || e.nm || NM_BUSY.has(e.eact) || e.clT > 0 || e.prepT > 0 || e.inv || (e.rage && e.rT > ELITE_RAGE[e.kind].cd - 0.8)) return;
  e.nT = NM_GAP;
  e.nk = ((e.nk === undefined ? -1 : e.nk) + 1) % n;
  nmGo(e, NEWM[e.kind][e.nk]);
}
/* 엘리트가 새 기술을 시작한다. 그동안 제 행동과 성난 공격은 미룬다 */
function nmGo(e, m) {
  const sec = nmStart(e, m),
    h = NM_HOLD[e.kind];
  if (h) e[h] = Math.max(e[h] === undefined ? 0 : e[h], sec + 0.4);
  if (e.rage) e.rT = Math.max(e.rT, sec);
  return sec;
}

/* ---------- 보스 ---------- */
/* 표의 보스 기술을 BSK에 올린다(지금의 bossAI가 고르고 돌린다). 08i의 끝에서 부른다 */
function nmBosses() {
  for (const id in NEWM)
    if (BOSS[id])
      NEWM[id].forEach((m, i) => {
        BSK[`${id}_n${i + 1}`] = {label: m.n, start: e => nmStart(e, m), tick: nmStep, mv: m.mv === undefined ? 0.9 : m.mv};
      });
}
/* 보스가 나올 때: 제 기술에 더하고, 첫째 새 기술로 싸움을 연다. 둘째(어려움)는 변신한 뒤에 꼭 보여 준다.
   e.open 꼭 보여 줄 새 기술 · e.nmV 제대로 보여 준 것 · e.used 이 모습에서 이미 쓴 기술 */
function nmBossIn(e) {
  const n = nmHas(e);
  if (!n) return;
  e.nmL = NEWM[e.bossKind].slice(0, n).map((_, i) => `${e.bossKind}_n${i + 1}`);
  e.skills.push(...e.nmL);
  e.open = e.nmL.slice(0, 1);
  e.nmV = new Set();
  e.used = new Set();
}
/* 다음에 쓸 기술(bossAI): 변신한 직후에는 그 모습의 기술(e.first) → 꼭 보여 줄 새 기술(e.open) → 이 모습에서 아직 안 쓴 것 가운데 아무거나.
   새 기술 둘은 잇달아 나오지 않는다. 그냥 무작위로 고르면 새 기술이 옛 기술을 밀어내 「더해진」 것이 아니게 된다(new_moves_seen 시험) */
const nmIs = k => /_n\d$/.test(k || '');
function nmPick(e) {
  const rest = k => !(nmIs(k) && nmIs(e.last));
  let k = e.first;
  e.first = null;
  if (!k && e.open.length && rest(e.open[0])) k = e.open.shift();
  if (!k) {
    const L = e.skills.filter(s => s !== e.last && rest(s)),
      F = L.filter(s => !e.used.has(s));
    if (!F.length) e.used.clear();
    const Q = F.length ? F : L;
    k = Q[(rand() * Q.length) | 0];
  }
  e.used.add(k);
  return k;
}
/* 필살기를 쓸 체력이 됐는데 새 기술이 도는 중이면 끝나기를 기다린다. 다만 체력이 1할 더 줄었거나, 다음 변신이 1할 앞이거나, 이 모습에서 쓸 필살기가 더 남았으면 끊고 쓴다:
   끝까지 기다리면 빨리 쓰러뜨리는 사람에게는 필살기가 빠지거나 변신한 뒤에 두 번 나온다. next = 다음 변신(phaseNext) */
function nmWait(e, next) {
  if (!e.act || !e.nm || e.ults[1] > (next ? next.at : 0)) return false;
  return e.hp / e.maxHp > Math.max(e.ults[0] - 0.1, next ? next.at + 0.1 : 0);
}
const nmKey = e => `${e.bossKind}_n${NEWM[e.bossKind].indexOf(e.nm.m) + 1}`;
const nmShown = e => e.nmV && e.nmV.add(nmKey(e));
/* 필살기나 변신이 하던 새 기술을 끊는다. 6할을 넘겨 이어졌으면 보여 준 것으로 치고, 아니면 곧 다시 쓴다.
   안전한 자리만 남긴 온 바닥 경고는 거둔다(필살기와 겹치면 그 자리에 설 수 없다) */
function nmCut(e) {
  if (e.nm) {
    if (e.nm.t >= e.nm.sec * 0.6) nmShown(e);
    else if (e.nmV && !e.nmV.has(nmKey(e)) && !e.open.includes(nmKey(e))) e.open.unshift(nmKey(e));
    G.warns = G.warns.filter(w => !(w.nm && w.kind === 'flood' && w.src === 'boss'));
  }
  nmDrop(e);
}
/* 변신: 아직 제대로 못 보여 준 새 기술을 다시 꼭 보여 줄 것에 올린다 */
function nmMorph(e) {
  nmCut(e);
  if (!e.open) return;
  e.open = e.nmL.filter(k => !e.nmV.has(k));
  e.used.clear();
}
