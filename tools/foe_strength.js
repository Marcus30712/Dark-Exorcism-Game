// 강적의 세기를 같은 장면에서 잰다(v0.69): 강적 하나와 단둘이, 정한 시간 동안 체력이 고르게 줄어드는 싸움에서 받은 피해(몸에 닿은 것까지).
//   N=10 node tests/harness.js index.html tools/foe_strength.js           (모두 5분쯤. 두 판을 견주려면 앞 판의 index.html로도 돌린다)
//   KIND=e,m,b(엘리트 · 중간 보스 · 막 보스)  IDS=<괴물,…>  DIFFS=easy,normal,hard  HOWS=bot,avg,walk  NOCT=1(몸에 닿은 것은 빼고)
// bot = 0.25초 뒤에 알아채고 0.1초마다 다시 봄 · avg = 0.5초 뒤, 0.3초마다 · walk = 보지 않고 아무 데로나 걸음. 무기는 없고 변신과 필살기는 체력에 따라 나온다.
// 봇 판과 달리 같은 씨앗이면 늘 같은 값이 나와 작은 변화도 견줄 수 있다. 출력: 괴물마다 난이도 × 사람의 「피해/맞은 수」, 끝에 합과 중앙값
// @include tests/lib/dodge_bot.js
{
  meta.set.story = false;
  fullOn = () => true;
  const E = process.env, N = +(E.N || 6), list = (v, d) => (v || d).split(',');
  const DIFF = list(E.DIFFS, 'normal,hard'), HOW = list(E.HOWS, 'bot,avg,walk'), KIND = list(E.KIND, 'e,m,b'), IDS = E.IDS ? E.IDS.split(',') : null;
  const LEN = {e: 17, m: 23, b: 45}, HP = {easy: 0.7, normal: 1, hard: 1.35}, STYLE = {bot: [0.25, 6], avg: [0.5, 18]}; // 싸움의 길이는 보통에서 잰 중앙값 × 난이도의 체력 배율
  const med = a => { const b2 = a.slice().sort((x, y) => x - y), n = b2.length; return n % 2 ? b2[(n - 1) / 2] : (b2[n / 2 - 1] + b2[n / 2]) / 2; };
  function fight(id, kind, diff, seed, how) {
    newGame('professor', null, 0, diff, 'normal', seed);
    G.queue.length = 0;
    show(null);
    G.stage = STAGES.findIndex(s => [s.elite, s.elite2, s.mid, s.boss].includes(id));
    G.weapons.length = 0;
    recompute();
    Object.assign(G, {midDone: true, anomAt: 1e9, shrineN: 9, shrine: null, st: STAGE_T * 0.6});
    G.enemies.length = G.warns.length = G.ebul.length = G.ezones.length = 0;
    const P = G.P, a = rand() * TAU;
    P.hp = P.maxHp = 1e9;
    let e;
    if (kind === 'e') {
      e = spawnEnemy(id);
      e.elite = true;
      e.et = 2;
      e.spd *= G.mods.eliteSpd;
    } else {
      spawnBoss(id, kind === 'm');
      e = kind === 'm' ? G.mid : G.boss;
    }
    e.x = P.x + Math.cos(a) * 100;
    e.y = P.y + Math.sin(a) * 90;
    e.maxHp = 1e9;
    const D = damagePlayer, OB = obstAt;
    let sum = 0, n = 0, plan = 0, vx = 0, vy = 0, wa = seed * 2.3;
    obstAt = () => null;
    damagePlayer = d => { if (d > 0) { sum += d; n++; P.iframe = 0.4; } };
    const F = Math.round(60 * LEN[kind] * HP[diff]);
    for (let f = 0; f < F; f++) {
      e.hp = e.maxHp * Math.max(0.03, 1 - f / F);
      G.ev = null;
      for (const q of G.enemies) if (q !== e) q.dead = true;
      G.enemies = [e];
      e.dead = false;
      if (E.NOCT) e.dmg = 0;
      if (modal) { G.queue.length = 0; show(null); }
      if (STYLE[how]) {
        if (--plan <= 0) {
          plan = STYLE[how][1];
          [, vx, vy] = dbPlan(e, G.time, 62 * P.spd, STYLE[how][0]);
        }
      } else if (f % 42 === 0) {
        wa += 1.1 + rand() * 2.6;
        vx = Math.cos(wa);
        vy = Math.sin(wa);
      }
      const m = Math.hypot(vx, vy);
      joy = m > 0.01 ? {active: true, ox: 0, oy: 0, x: (vx / m) * 30, y: (vy / m) * 30} : null;
      update(1 / 60);
    }
    joy = null;
    damagePlayer = D;
    obstAt = OB;
    return [sum, n];
  }
  const out = {};
  for (const [st, s] of STAGES.entries())
    for (const [k, id] of [['e', s.elite], ['e', s.elite2], ['m', s.mid], ['b', s.boss]]) {
      if (!KIND.includes(k) || (IDS && !IDS.includes(id))) continue;
      const row = [];
      for (const d of DIFF)
        for (const h of HOW) {
          const L = Array.from({length: N}, (_, i) => fight(id, k, d, 100 + i, h)), v = L.reduce((x, y) => x + y[0], 0) / N;
          row.push(v.toFixed(1) + '/' + (L.reduce((x, y) => x + y[1], 0) / N).toFixed(1));
          (out[`${k} ${d} ${h}`] = out[`${k} ${d} ${h}`] || []).push(v);
        }
      console.log(k, st + 1, id, row.join('  '));
    }
  for (const k in out) console.log('##', k, '합', out[k].reduce((x, y) => x + y, 0).toFixed(1), '중앙', med(out[k]).toFixed(1));
}
