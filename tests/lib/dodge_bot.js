/* v0.69 피하기 자동 시험: 강적 하나와 단둘이 있게 하고 기술 하나를 쓰게 해서 맞은 수를 센다.
   how: 'still' 가만히 선 사람 · 'walk' 아무 데로나 걷는 사람 · 'bot' 보이는 것만 보고 피하는 사람(0.25초 늦게 알아챔, 1초에 62칸)
   맞은 수는 「그 강적의 예고 한 대」를 1로 친 피해의 합이다(탄과 장판은 그보다 작다). 맞은 뒤의 무적 0.4초는 게임과 같다.
   몸에 닿은 것은 세지 않는다(여기서는 피해를 0으로 둠: 기술만 잰다) */
const DB_REACT = 0.25;
function dbSetup(id, diff, seed, dist) {
  newGame('professor', null, 0, diff, 'normal', seed);
  G.queue.length = 0;
  show(null);
  const st = STAGES.findIndex(s => [s.elite, s.elite2, s.mid, s.boss].includes(id));
  G.stage = st;
  G.weapons.length = 0;
  recompute();
  Object.assign(G, {midDone: true, anomAt: 1e9, shrineN: 9, shrine: null});
  G.enemies.length = G.warns.length = G.ebul.length = G.ezones.length = 0;
  const P = G.P, a = rand() * TAU;
  P.hp = P.maxHp = 1e9;
  let e;
  if (STAGES[st].elite === id || STAGES[st].elite2 === id) {
    e = spawnEnemy(id);
    e.elite = true;
    e.et = e.nT = 1e9;
  } else {
    const mid = STAGES[st].mid === id;
    spawnBoss(id, mid);
    e = mid ? G.mid : G.boss;
    e.ults = [];
    e.cd = 1e9;
  }
  e.x = P.x + Math.cos(a) * dist;
  e.y = P.y + Math.sin(a) * dist;
  e.hp = e.maxHp = 1e12;
  G.enemies = [e];
  P.dirx = Math.cos(seed * 1.7);
  P.diry = Math.sin(seed * 1.7);
  return e;
}
/* 지금 보이는 위험을 읽어 (x, y)에 시각 t(지금부터)에 서 있을 때의 벌점 */
function dbSee(now, react) {
  const L = [];
  for (const w of G.warns) {
    if (w.friendly || !w.dmg) continue;
    if (w.db0 === undefined) w.db0 = now;
    if (now - w.db0 < react) continue;
    L.push(w);
  }
  const B = G.ebul.filter(q => {
    if (q.db0 === undefined) q.db0 = now;
    return now - q.db0 >= react;
  });
  return {L, B, Z: G.ezones};
}
function dbEdge(w, x, y) {
  // 위험한 자리의 가장자리까지의 거리(안이면 음수)
  const r = G.P.r;
  if (w.kind === 'line') {
    const c = Math.cos(w.a), s = Math.sin(w.a), dx = x - w.x, dy = y - 3 - w.y, u = dx * c + dy * s, v = Math.abs(dy * c - dx * s);
    if (!w.flat) return segDist(x, y - 3, w.x, w.y, w.x + c * w.len, w.y + s * w.len) - w.w / 2 - r;
    const ox = Math.max(-u, u - w.len), oy = v - w.w / 2;
    return (ox > 0 || oy > 0 ? Math.hypot(Math.max(0, ox), Math.max(0, oy)) : Math.max(ox, oy)) - r;
  }
  if (w.kind === 'flood') return Math.max(...w.safe.map(s => { const [a, b2] = nmSpot(s); return s.r - Math.hypot(x - a, y - b2); }), Math.hypot(x - w.x, y - w.y) - w.r - r);
  return Math.hypot(x - w.x, y - w.y) - w.r - r;
}
function dbPlan(e, now, sp, react) {
  const P = G.P, S = dbSee(now, react), body = e.r + P.r + 5;
  let best = null;
  for (let q = 0; q <= 16; q++)
    for (const T of q ? [0.15, 0.35, 0.6, 1, 1.5] : [0]) {
      const a = (q / 16) * TAU, vx = q ? Math.cos(a) * sp : 0, vy = q ? Math.sin(a) * sp : 0;
      const at = t => [P.x + vx * Math.min(t, T), P.y + vy * Math.min(t, T)];
      let c = T * 1.5;
      for (const w of S.L) {
        const [x, y] = at(Math.max(0, w.t)), m = dbEdge(w, x, y);
        c += m < 0 ? 100 + Math.min(20, -m) * 0.5 : m < 6 ? (6 - m) * 1.2 : 0;
      }
      for (const b2 of S.B)
        for (let t = 0.05; t < 1.3; t += 0.05) {
          const [x, y] = at(t), d = Math.hypot(b2.x + b2.vx * t - x, b2.y + b2.vy * t - y + 3) - b2.r - P.r + 1;
          if (d < 0) { c += 60 * (1.4 - t); break; }
          if (d < 4) c += (4 - d) * 0.6;
        }
      for (const z of S.Z)
        for (let t = 0; t < 1.2; t += 0.2) {
          if (z.life < t) break;
          const [x, y] = at(t);
          if ((x - z.x) ** 2 + (y - z.y) ** 2 < (z.r + 2) ** 2) c += z.slow ? 2 : 25;
        }
      for (let t = 0.1; t < 1; t += 0.2) {
        const [x, y] = at(t);
        if (Math.hypot(x - e.x, y - e.y) < body) c += 12;
      }
      if (!best || c < best[0]) best = [c, vx, vy, T];
    }
  return best;
}
/* act(e): 기술을 시작한다. busy(e): 아직 도는가 */
function dbCast(id, diff, seed, how, act, busy, o = {}) {
  const e = dbSetup(id, diff, seed, o.dist || (BOSS[id] ? 80 : 60)), P = G.P, D = damagePlayer, OB = obstAt;
  if (o.p2) e.p2 = 1; // 변신한 뒤(한 박자 더)
  const sp0 = e.spd, ref = e.elite ? rageDmg() : bdmg();
  let hits = 0, hurtBy = [];
  obstAt = () => null; // 장애물 없이 잰다
  damagePlayer = d => {
    if (!(d > 0)) return;
    hits += d / ref;
    hurtBy.push(+(G.time - t0).toFixed(2));
    P.iframe = 0.4;
  };
  P.iframe = 0;
  const t0 = G.time;
  let plan = 0, vx = 0, vy = 0, end = null, over = null, wa = seed * 2.3, near = 99; // near: 기술이 도는 동안 몸과 몸 사이가 가장 가까웠던 틈
  act(e);
  for (let f = 0; f < 60 * 14; f++) {
    e.dmg = 0;
    e.et = e.nT = 1e9;
    if (e.boss && !e.act) e.cd = 1e9;
    e.spd = Math.min(sp0, 26);
    G.enemies = G.enemies.filter(q => q === e || (e.kids || []).includes(q));
    for (const q of G.enemies) if (q !== e) q.dead = true;
    G.enemies = [e];
    if (modal) { G.queue.length = 0; show(null); }
    if (how === 'bot' && --plan <= 0) {
      plan = o.plan || 6; // 0.1초마다 다시 본다
      const b2 = dbPlan(e, G.time, 62 * P.spd, o.react === undefined ? DB_REACT : o.react);
      vx = b2[1];
      vy = b2[2];
    } else if (how === 'walk' && f % 42 === 0) {
      wa += 1.1 + rand() * 2.6;
      vx = Math.cos(wa);
      vy = Math.sin(wa);
    }
    const m = Math.hypot(vx, vy);
    joy = m > 0.01 && how !== 'still' ? {active: true, ox: 0, oy: 0, x: (vx / m) * 30, y: (vy / m) * 30} : null;
    update(1 / 60);
    if (busy(e)) near = Math.min(near, Math.hypot(e.x - P.x, e.y - P.y) - e.r - P.r);
    if (!busy(e)) {
      if (end === null) end = G.time - t0;
      if (!G.warns.some(w => w.dmg && !w.friendly) && !G.ebul.some(q => Math.hypot(q.x - P.x, q.y - P.y) < 130)) { over = G.time - t0; break; }
      if (G.time - t0 > end + 2.5) { over = G.time - t0; break; }
    }
  }
  joy = null;
  damagePlayer = D;
  obstAt = OB;
  return {hits, end, over, hurtBy, e, near};
}
const dbNew = i => [e => (e.boss ? (e.act = `${e.bossKind}_n${i + 1}`, BSK[e.act].start(e)) : nmGo(e, NEWM[e.kind][i])), e => (e.boss ? !!e.act : !!e.nm)];
const dbOld = k => [e => { e.act = k; BSK[k].start(e); }, e => !!e.act];
const dbMean = a => a.reduce((x, y) => x + y, 0) / a.length;
/* 한 기술을 여러 판: {still, walk, bot, end} = 한 번 쓸 때 맞는 수의 평균 */
function dbRate(id, diff, [act, busy], n = 16, o) {
  const R = {};
  for (const how of (o && o.hows) || ['still', 'walk', 'bot']) {
    const L = Array.from({length: n}, (_, i) => dbCast(id, diff, i + 1, how, act, busy, o));
    R[how] = dbMean(L.map(q => q.hits));
    R.end = Math.max(R.end || 0, ...L.map(q => (q.end === null ? 99 : q.end)));
  }
  return R;
}
