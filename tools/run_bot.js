// 한 판(제1막~제10막)을 통째로 해 보는 로봇(v0.72): 막마다 얼마나 맵고 어디서 싱거운지 잰다. 쓰러지면 세고 되살려 끝까지 간다.
//   RUN=<퇴마사>,<씨앗>,<난이도>,<사람> UPG=3 node tests/harness.js index.html tools/run_bot.js        (한 판에 30초쯤, 결과는 JSON 한 줄)
//   HERO=professor,hunter  SEED=21  DIFF=normal,hard  WHO=mid,good  UPG=3  …                           (RUN 대신 목록으로: 난이도 × 사람마다 평균. SHOW=1이면 한 판씩도)
// 사람: good = 0.25초 뒤에 알아챔 · mid = 0.35초 · avg = 0.5초 · blind = 경고를 보지 않음.  UPG = 공통 수련(체력 · 공격력 · 이동 · 경험치)의 단계(0~5)
// 볼 것: minHp(막마다 체력이 가장 낮았을 때, 쓰러졌으면 0) · dips(체력이 35% 아래로 내려간 횟수) · deaths(쓰러진 막들) · taken(잃은 체력을 최대 체력으로 나눈 합)
// SIDE=1 = 곁가지 막의 문마다 들어가 요령을 아는 사람처럼 해 본다 · SIDE=0 = 모두 지나친다(v0.84). 둘을 견주면 방 열 개가 한 판을 얼마나 늘이고 쉽게(어렵게) 만드는지 보인다. 방 안의 체력은 막의 기록에 넣지 않고 side에 [이김, 초, 가장 낮은 체력]으로 따로 적는다. 적지 않으면 예전처럼 들어가서 경고만 피한다(마지막 막 뒤의 성만 지나친다)
// 같은 판이면 늘 같은 값이 나온다. 쓰러짐은 한두 판에 하나라 거칠다 → 작은 변화는 minHp로 견준다. 여섯 퇴마사 × 씨앗 둘 × mid · good(24판)이면 넉넉하다
// 강적 하나하나의 세기는 tools/foe_strength.js
// @include tests/lib/tale_helpers.js
// @include tests/lib/dodge_bot.js
// @include tests/lib/side_player.js
{
  const SIDE = process.env.SIDE, ROOM = {barber: spBarber, village: spVillage, train: spTrain, house: spHouse, ball: spBall, chalk: spChalk, ship: spShip, rift: spRift, reef: spReef, castle: spCastle};
  const E = process.env, list = (v, d) => (v || d).split(','), UPG = +(E.UPG || 0);
  const STYLE = {good: [0.25, 6], mid: [0.35, 10], avg: [0.5, 15], blind: [0.5, 15]}; // [알아채기까지, 몇 장면마다 다시 생각하는가]
  meta.set.story = false;
  meta.ending = {seen: true, epi: Object.keys(CHARS)};
  render = () => {};
  fullOn = () => true;
  for (const k of ['hp', 'might', 'spd', 'xp']) meta.up[k] = UPG;
  const META = JSON.stringify(meta); // 판마다 같은 저장에서 시작한다(앞 판에서 연 것이 다음 판에 섞이지 않게)

  let R = null; // 지금 판의 기록
  endGame = win => {
    if (win) { R.done = true; return; }
    R.deaths.push(G.stage + 1);
    G.P.hp = G.P.maxHp;
    G.P.iframe = 2;
    G.over = false;
  };
  const damage0 = damagePlayer;
  damagePlayer = d => {
    const h = G.P.hp;
    damage0(d);
    const q = (h - G.P.hp) / G.P.maxHp;
    if (q > 0 && !(SIDE && G.hid)) { R.taken += q; R.hits++; }
  };

  // 가고 싶은 곳: 한밤의 사건 → 물건 → 구슬
  function goal() {
    const P = G.P, ev = G.ev;
    let t = null;
    if (ev && !ev.done) {
      if (ev.k === 'coach') t = {x: ev.x + Math.cos(G.time) * 40, y: ev.y + Math.sin(G.time) * 26};
      else if (ev.k === 'lamp') t = ev.L.filter(L => !L.on)[0];
      else if (ev.e) t = ev.e;
      else if (ev.k === 'track' || ev.k === 'hoops') t = ev.L[ev.prog];
      else if (ev.L) t = ev.L.filter(L => !L.on && !L.out)[0];
    }
    if (!t) {
      let bd = 1e9;
      for (const g of G.gems) { const d = (g.x - P.x) ** 2 + (g.y - P.y) ** 2; if (d < bd) { bd = d; t = g; } }
      for (const it of G.items) { const d = ((it.x - P.x) ** 2 + (it.y - P.y) ** 2) * 0.5; if (d < bd) { bd = d; t = it; } }
    }
    if (!t) return [0, 0];
    const dx = t.x - P.x, dy = t.y - P.y, d = Math.hypot(dx, dy) || 1;
    return d > 5 ? [dx / d, dy / d] : [0, 0];
  }
  // 열세 방향 가운데 보이는 위험이 가장 적은 쪽
  function think(react, see) {
    const P = G.P, sp = 62 * P.spd, [gx, gy] = goal(), S = see ? dbSee(G.time, react) : {L: [], B: [], Z: []};
    const W9 = S.L.filter(w => w.kind === 'flood' || w.kind === 'line' || Math.hypot(w.x - P.x, w.y - P.y) < w.r + 110), B = S.B.filter(q => Math.hypot(q.x - P.x, q.y - P.y) < 130), Z = S.Z.filter(z => Math.hypot(z.x - P.x, z.y - P.y) < z.r + 90);
    const M = G.enemies.filter(e => !(e.dead || e.prop || e.evt || e.inv) && Math.hypot(e.x - P.x, e.y - P.y) < (e.boss ? 120 : 80));
    let best = null;
    for (let q = 0; q <= 12; q++)
      for (const T of q ? (W9.length || B.length ? [0.2, 0.5, 1] : [0.6]) : [0]) {
        const a = (q / 12) * TAU, ux = q ? Math.cos(a) * sp : 0, uy = q ? Math.sin(a) * sp : 0, at = t => [P.x + ux * Math.min(t, T), P.y + uy * Math.min(t, T)];
        let c = q ? -(Math.cos(a) * gx + Math.sin(a) * gy) * 4 * Math.min(1, T * 2) : 0;
        for (const w of W9) { const [x, y] = at(Math.max(0, w.t)), m = dbEdge(w, x, y); c += m < 0 ? 100 + Math.min(20, -m) * 0.5 : m < 6 ? (6 - m) * 1.2 : 0; }
        for (const b2 of B)
          for (let t = 0.05; t < 1.2; t += 0.07) {
            const [x, y] = at(t), d = Math.hypot(b2.x + b2.vx * t - x, b2.y + b2.vy * t - y + 3) - b2.r - P.r + 1;
            if (d < 0) { c += 60 * (1.4 - t); break; }
            if (d < 4) c += (4 - d) * 0.6;
          }
        for (const z of Z) for (let t = 0; t < 1; t += 0.25) { const [x, y] = at(t); if ((x - z.x) ** 2 + (y - z.y) ** 2 < (z.r + 2) ** 2) c += z.slow ? 1 : 20; }
        for (const e of M)
          for (const t of [0.15, 0.4, 0.7]) {
            const [x, y] = at(t), k = Math.min(1, ((e.spd || 30) * t) / (Math.hypot(P.x - e.x, P.y - e.y) || 1)), d = Math.hypot(x - (e.x + (P.x - e.x) * k * 0.8), y - (e.y + (P.y - e.y) * k * 0.8)) - e.r - P.r;
            c += d < 0 ? 22 * (1.2 - t) : d < 14 ? (14 - d) * 0.45 : 0;
          }
        if (!best || c < best[0]) best = [c, ux, uy];
      }
    const m = Math.hypot(best[1], best[2]);
    return m ? [best[1] / m, best[2] / m] : [0, 0];
  }

  function play(hero, seed, diff, who) {
    const [react, every] = STYLE[who];
    for (const k in meta) delete meta[k];
    Object.assign(meta, JSON.parse(META));
    R = {run: [hero, seed, diff, who].join(), upg: UPG, ...(SIDE ? {side: {}} : {}), done: false, deaths: [], minHp: Array(10).fill(1), dips: Array(10).fill(0), taken: 0, hits: 0};
    newGame(hero, null, 0, diff, 'normal', +seed);
    show(null);
    let plan = 0, v = [0, 0], low = false, moved = true; // moved: 앞 장면에 판이 걸었는가. 타격 연출(v0.80)이 판을 멈추고 늦추는 동안에는 생각도 쉰다 → 켜든 끄든 같은 값이 나온다
    for (let f = 0; f < 60 * 60 * 55 && !R.done; f += moved ? 1 : 0) {
      if (modal) {
        armUntil = 0;
        if (modal === 'tavern') {
          if (G.stage >= 9) R.done = true;
          else $('#tavGo').onclick();
        } else if (modal === 'pick' && (SIDE || G.stage >= 9) && $('#pickEye').textContent === '곁가지 막') pickFns[SIDE === '1' ? 0 : 1]();
        else if (modal === 'pick' && /밤의 백작/.test($('#pickTitle').textContent)) R.done = true; // 제10막 뒤의 갈림길
        else if (!autoPick()) { G.queue.length = 0; show(null); }
        continue;
      }
      const q = G.P.hp / G.P.maxHp, h = SIDE && G.hid;
      if (h) {
        // 방 안: 그 방의 요령을 아는 로봇에게 맡긴다
        const S = R.side[h.k] || (spReset(), (R.side[h.k] = [0, 0, 1]));
        if (!h.done) {
          S[1] = +h.t.toFixed(1);
          S[2] = +Math.min(S[2], q).toFixed(2);
          if (moved) ROOM[h.k](h, react, 9);
        } else { S[0] = h.done === 'win' ? 1 : 0; joy = null; plan = 0; }
      } else {
        R.minHp[G.stage] = Math.min(R.minHp[G.stage], q);
        if (!low && q < 0.35) { low = true; R.dips[G.stage]++; } else if (low && q > 0.6) low = false;
        if (moved && --plan <= 0) { plan = every; v = think(react, who !== 'blind'); }
        joy = v[0] || v[1] ? {active: true, ox: 0, oy: 0, x: v[0] * 30, y: v[1] * 30} : null;
      }
      __t += 1000 / 60;
      const t0 = G.time;
      frame(__t);
      moved = G.time !== t0;
    }
    joy = null;
    R.minHp = R.minHp.map((h, i) => (R.deaths.includes(i + 1) ? 0 : +h.toFixed(2)));
    return Object.assign(R, {taken: +R.taken.toFixed(1), sec: G.time | 0, lvl: G.P.lvl, elites: G.rs.elites, coins: Math.round(G.coins)});
  }

  if (E.RUN) console.log(JSON.stringify(play(...E.RUN.split(','))));
  else
    for (const diff of list(E.DIFF, 'hard'))
      for (const who of list(E.WHO, 'mid')) {
        const L = [];
        for (const h of list(E.HERO, Object.keys(CHARS).join()))
          for (const s of list(E.SEED, '21')) {
            L.push(play(h, s, diff, who));
            if (E.SHOW) console.log(JSON.stringify(R));
          }
        const n = L.length, m = f => L.reduce((a, r) => a + f(r), 0) / n;
        console.log(`${diff} ${who} 수련 ${UPG} · ${n}판 | 막마다 체력이 가장 낮았을 때(%) ${R.minHp.map((_, i) => Math.round(100 * m(r => r.minHp[i]))).join(' ')} | 아슬아슬 ${m(r => r.dips.reduce((a, b2) => a + b2)).toFixed(1)}번 · 쓰러짐 ${m(r => r.deaths.length).toFixed(2)}번 · 안 쓰러진 판 ${L.filter(r => !r.deaths.length).length}`);
      }
}
