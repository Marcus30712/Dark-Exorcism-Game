// 곁가지 막의 방 하나를 사람처럼 해 보는 로봇(v0.77): 이기는 비율과 걸린 시간을 잰다. 진짜 판을 그 막까지 해 온 사람의 무기와 체력으로 방에 들어간다.
//   ROOM=barber,village HERO=professor,hunter SEED=21 DIFF=easy,normal,hard WHO=mid,good N=4 UPG=2 node tests/harness.js index.html tools/side_bot.js
// 사람: good = 0.25초 뒤에 알아챔 · mid = 0.35초 · new = mid이지만 방의 장치를 모르고 경고만 피하며 돈다. N = 방마다 되풀이하는 수(문과 나비의 차례가 다르다)
// HURT=1 = 방 보스의 맵기: 무기도 졸개도 없이 30초 동안 초당 받는 피해와 문에 빠진 수. 사람은 tools/foe_strength.js와 같다(bot · avg · walk) → 같은 막의 중간 보스 · 막 보스와 견준다
// UPG = 공통 수련의 단계(0~5). 제1막의 방은 처음 하는 사람(0~1), 제9막의 방은 여러 판 한 사람(2~3)에 가깝다
// 한 줄 = 방 하나: {room, hero, diff, who, win, sec 걸린 시간, low 가장 낮았던 체력, dev 장치로 깎은 체력의 몫, fed 쌍둥이가 먹은 수, got 내가 잡은 수, fell 이발사가 빠진(신호수가 부딪힌) 수 · me 내가 빠진(부딪힌) 수, found 찾은 열쇠 · 가짜, gone 오를라를 몰아낸 때}. SUM=1이면 끝에 묶어서 적는다
// @include tests/lib/tale_helpers.js
// @include tests/lib/dodge_bot.js
// @include tests/lib/side_player.js
{
  const E = process.env, list = (v, d) => (v || d).split(','), UPG = +(E.UPG || 0), N = +(E.N || 4), ROOMS = list(E.ROOM, 'barber,village'), WHO = list(E.WHO, 'mid,good'),
    STYLE = {good: [0.25, 6], mid: [0.35, 9], new: [0.35, 9]}, SKILL = {barber: spBarber, village: spVillage, train: spTrain, house: spHouse, ball: spBall, chalk: spChalk, ship: spShip, rift: spRift, reef: spReef, castle: spCastle},
    // 장치를 모르는 사람: 굴로 피하기만 · 열쇠만 찾기 · 멎기를 기다리기만(예전 세 방, v0.78) · 통을 피하기만(배, v0.79) · 늦게 알아채며 달리기(성, v0.84). 나머지는 경고를 피하며 돌기만(분필 동그라미에 숨지 않는다)
    NEW = {train: (h, r, v) => spTrain(h, r, v, false), house: (h, r, v) => spHouse(h, r, v, false), ball: (h, r, v) => spBall(h, r, v, false), ship: (h, r, v) => spShip(h, r, v, false), rift: (h, r, v) => spRift(h, r, v, false), reef: (h, r, v) => spReef(h, r, v, false), castle: h => spCastle(h, 0.5, 18)};
  meta.set.story = false;
  meta.set.hit = 'off'; // v0.80 멈춤과 느린 화면 없이: 로봇은 장면을 세며 생각한다
  meta.ending = {seen: true, epi: Object.keys(CHARS)};
  render = () => {};
  fullOn = () => true;
  for (const k of ['hp', 'might', 'spd', 'xp']) meta.up[k] = UPG;
  const META = JSON.stringify(meta), ALL = [];
  let over = false;
  endGame = win => {
    if (win) { over = true; return; }
    G.P.hp = G.P.maxHp;
    G.P.iframe = 2;
    G.over = false;
  };
  /* 어디서 다쳤나: 경고 · 몸통 · 탄(장판까지) · 문 */
  let by = null;
  const damage0 = damagePlayer;
  damagePlayer = d => {
    const P = G.P, h = P.hp, w = by && /resolveWarn/.test(new Error().stack) ? 'warn' : by && /updEnemies/.test(new Error().stack) ? 'body' : 'shot';
    damage0(d);
    if (by && h > P.hp) by[w] = (by[w] || 0) + (h - P.hp) / P.maxHp;
  };
  /* 그 막의 끝에서 방을 여러 번 해 본다. 끝나면 들어가기 전으로 되돌린다(레벨이 오르지 않게 해 둔다) */
  function rooms(k, hero, diff) {
    const P = G.P, rng = RNG, next = P.next, xp = P.xp, hp = P.hp, coins = G.coins, call = G.call, ult = G.ult && G.ult.t;
    P.next = 1e15;
    for (const who of WHO)
      for (let i = 0; i < N; i++) {
        RNG = mulberry32(1000 + i * 77);
        P.hp = P.maxHp * Math.max(0.6, hp / P.maxHp); // 선술집을 나선 뒤라 조금은 나은 몸
        G.call = 0;
        if (G.ult) G.ult.t = 20;
        const [react, every] = STYLE[who], drops = {me: 0, fell: 0, dev: 0};
        hidStart(k, () => {});
        const h = G.hid, lose0 = sideLose, hurt0 = hidHurt;
        sideLose = (e, f) => { drops.dev += f; if (k === 'barber' || k === 'train') drops.fell++; lose0(e, f); };
        hidHurt = f => { const q = P.hp; hurt0(f); if (P.hp < q) (drops.me++), (by.door = (by.door || 0) + (q - P.hp) / P.maxHp); };
        spReset();
        by = {};
        let low = 1;
        for (let f = 0; f < 60 * 70 && G.hid && !h.done; f++) {
          G.queue.length = 0;
          if (modal) show(null);
          (who === 'new' ? NEW[k] || spRound : SKILL[k])(h, react, every);
          if (h.gone && !drops.gone) drops.gone = h.t;
          low = Math.min(low, P.hp / P.maxHp);
          __t += 1000 / 60;
          frame(__t);
        }
        sideLose = lose0;
        hidHurt = hurt0;
        joy = null;
        const r = {room: k, hero, diff, who, win: h.done === 'win' ? 1 : 0, sec: +h.t.toFixed(1), low: +low.toFixed(2), left: h.boss && !h.boss.dead ? +(Math.max(0, h.pool ?? h.boss.hp) / h.boss.maxHp).toFixed(2) : 0, dev: +drops.dev.toFixed(2), fell: drops.fell, me: drops.me, fed: h.fed || 0, got: h.got || 0, found: h.found || 0, gone: +(drops.gone || 0).toFixed(1), lvl: P.lvl, by: Object.fromEntries(Object.entries(by).map(([k, v]) => [k, +v.toFixed(2)]))};
        by = null;
        ALL.push(r);
        if (!E.SUM) console.log(JSON.stringify(r));
        h.done = 'lose';
        h.dt = 0;
        hidLeave();
        G.queue.length = 0;
        show(null);
      }
    Object.assign(P, {next, xp, hp});
    G.coins = coins;
    G.call = call;
    if (G.ult) G.ult.t = ult;
    RNG = rng;
  }
  hidGate = go => {
    const k = hidAt(G.stage);
    if (ROOMS.includes(k)) rooms(k, G.cid, G.diff);
    // 앞의 방들을 이겨 온 셈 친다: 3 · 6 · 9막 뒤에는 가호 하나
    if (hidReward(G.stage).bless) {
      const id = Object.keys(BLESS).filter(id => (G.bless[id] || 0) < 3).sort(() => rand() - 0.5)[0];
      if (id) { if (!G.bless[id]) G.blessOrder.push(id); G.bless[id] = (G.bless[id] || 0) + 1; recompute(); }
    }
    if (ROOMS.every(r => HID[r].at <= G.stage)) over = true;
    go();
  };
  // 밖에서는 구슬을 줍고 경고를 피하며 돈다(run_bot보다 조금 단순하다: 방에 들어갈 몸을 만들기만 하면 된다)
  function outside() {
    const P = G.P;
    let t = null, bd = 1e9;
    for (const g of G.gems) { const d = (g.x - P.x) ** 2 + (g.y - P.y) ** 2; if (d < bd) { bd = d; t = g; } }
    return t;
  }
  if (E.HURT) {
    const HOW = {bot: [0.25, 6], avg: [0.5, 18], walk: null}, SEC = 30;
    for (const k of ROOMS)
      for (const diff of list(E.DIFF, 'easy,normal,hard')) {
        const row = [];
        for (const how in HOW) {
          let sum = 0, n = 0, door = 0;
          for (let i = 0; i < N; i++) {
            newGame('professor', null, 0, diff, 'normal', 100 + i);
            G.queue.length = 0;
            show(null);
            G.stage = HID[k].at;
            G.weapons.length = 0;
            recompute();
            const P = G.P, D = damagePlayer, H = hidHurt, L = [sideLose, villageLose];
            P.hp = P.maxHp = 1e9;
            hidStart(k, () => {});
            const h = G.hid;
            // 보스가 나중에 오는 방(열차 15초 · 저택 3초)은 올 때까지 기다린 뒤부터 잰다
            for (let f = 0; f < 60 * 20 && HID[k].boss && !h.boss; f++) {
              P.iframe = 9;
              G.enemies.length = 0;
              G.queue.length = 0;
              if (modal) show(null);
              update(1 / 60);
            }
            P.iframe = 0;
            const T = G.enemies.filter(e => e.side);
            for (const e of T) e.maxHp = 1e9;
            damagePlayer = d => { if (d > 0) (sum += d), n++, (P.iframe = 0.4); };
            hidHurt = () => { door++; P.iframe = 1.4; };
            sideLose = villageLose = () => {}; // 보스의 체력은 아래에서 고르게 줄인다
            let wa = i * 2.3, v = [0, 0];
            spReset();
            for (let f = 0; f < 60 * SEC; f++) {
              const q = 1e9 * Math.max(0.03, 1 - f / (60 * SEC));
              for (const e of T) e.hp = q;
              if (h.pool) h.pool = q;
              G.enemies = T.slice();
              G.queue.length = 0;
              if (modal) show(null);
              if (HOW[how]) SKILL[k](h, ...HOW[how]);
              else {
                if (f % 42 === 0) (wa += 1.1 + rand() * 2.6), (v = [Math.cos(wa), Math.sin(wa)]);
                joy = {active: true, ox: 0, oy: 0, x: v[0] * 30, y: v[1] * 30};
              }
              h.t = Math.min(h.t, 50);
              if (h.K) (h.found = 0), h.K.forEach(q => (q.got = false)); // 저택: 열쇠를 주워도 끝나지 않게
              update(1 / 60);
            }
            joy = null;
            damagePlayer = D;
            hidHurt = H;
            [sideLose, villageLose] = L;
            G.hid = null;
          }
          row.push(`${how} 초당 ${(sum / N / SEC).toFixed(1)} (${(n / N).toFixed(1)}번) 문 ${(door / N).toFixed(1)}`);
        }
        console.log(k, diff, row.join(' | '));
      }
    process.exit(0);
  }
  const last = Math.max(...ROOMS.map(r => HID[r].at));
  for (const diff of list(E.DIFF, 'normal'))
    for (const hero of list(E.HERO, Object.keys(CHARS).join()))
      for (const seed of list(E.SEED, '21')) {
        for (const k in meta) delete meta[k];
        Object.assign(meta, JSON.parse(META));
        over = false;
        newGame(hero, null, 0, diff, 'normal', +seed);
        show(null);
        const box = {hw: 1e9, hh: 1e9}; // spWalk의 벽: 밖에는 없다
        HID.none = HID.none || {at: -1, ...box};
        for (let f = 0; f < 60 * 60 * 50 && !over; f++) {
          if (modal) {
            armUntil = 0;
            if (modal === 'tavern') { if (G.stage > last) over = true; else $('#tavGo').onclick(); }
            else if (!autoPick()) { G.queue.length = 0; show(null); }
            continue;
          }
          const h0 = G.hid;
          G.hid = {k: 'none'};
          try { spWalk(outside(), 0.35, 9); } finally { G.hid = h0; }
          __t += 1000 / 60;
          frame(__t);
        }
        joy = null;
      }
  if (E.SUM) {
    const med = L => L.slice().sort((a, b) => a - b)[L.length >> 1], pc = L => Math.round((100 * L.reduce((a, r) => a + r.win, 0)) / L.length);
    for (const room of ROOMS)
      for (const diff of list(E.DIFF, 'normal'))
        for (const who of WHO) {
          const L = ALL.filter(r => r.room === room && r.diff === diff && r.who === who), W = L.filter(r => r.win), by = Object.keys(CHARS).map(h => [h, L.filter(r => r.hero === h)]).filter(([, q]) => q.length);
          if (L.length) console.log(`${room} ${diff} ${who} ${L.length}번 | 이김 ${pc(L)}% | 걸린 시간 ${W.length ? med(W.map(r => r.sec)) : '-'}초 | 퇴마사마다 ${by.map(([h, q]) => h.slice(0, 4) + ' ' + pc(q)).join(' · ')}`);
        }
  }
}
