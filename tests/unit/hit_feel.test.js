// v0.80 타격 연출의 틀 · 가(묵직하게) · 나(날카롭게). 설계 docs/superpowers/specs/2026-12-29-hit-feel-design.md
// 마무리 한 방은 hit_finish 시험. 여기서는 규칙이 그대로인지와, 맞은 순간에 무엇이 붙는지를 본다
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const has = ['hfLv', 'hfHit', 'hfFall', 'hfPace', 'hfGet'].filter(f => {
    try {
      return typeof eval(f) !== 'function';
    } catch (_) {
      return true;
    }
  });
  ok(!has.length, '아직 없는 함수 ' + has.join(' · '));

  // 1. 설정: 기본은 켬, 옛 저장과 잘못된 값은 켬으로
  ok(metaSetDefaults({}).hit === 'on', '설정의 기본값 ' + metaSetDefaults({}).hit);
  const h0 = meta.set.hit;
  for (const v of ['off', 'soft', 'on']) {
    meta.set.hit = v;
    normSet();
    ok(meta.set.hit === v, `고른 값 ${v}이 ${meta.set.hit}로 바뀜`);
  }
  for (const v of [undefined, true, 'max']) {
    meta.set.hit = v;
    normSet();
    ok(meta.set.hit === 'on', `잘못된 값 ${v}이 ${meta.set.hit}로 남음`);
  }

  if (!has.length) {
    // 2. 규칙은 그대로: 같은 씨앗의 싸움이 세 단계에서 한 글자까지 같다(엘리트와 막 보스를 쓰러뜨리는 것까지)
    const fight = (hero, lv) => {
      meta.set.hit = lv;
      G = null;
      newGame(hero, null, 0, 'normal', 'normal', 7);
      G.queue.length = 0;
      show(null);
      const S0 = STAGES[0];
      let el = null;
      for (let i = 0; i < 60 * 24; i++) {
        if (modal) show(null);
        G.queue.length = 0;
        G.P.hp = G.P.maxHp;
        if (i === 90 || i === 400) el = spawnEnemy(S0.elite, G.P.x + 40, G.P.y, {elite: true, novr: 1});
        if (i === 700) {
          spawnBoss(S0.boss, false);
          el = G.boss;
          el.x = G.P.x + 40;
          el.y = G.P.y;
        }
        if ((i === 200 || i === 500 || i === 900) && !el.dead) {
          el.hp = 1;
          el.inv = false;
          hurt(el, 50, 0, G.P.x, G.P.y);
        }
        if (i % 12 === 0) for (let j = 0; j < 2; j++) spawnEnemy(S0.early[j % S0.early.length], G.P.x + 60 * Math.cos(i + j * 2), G.P.y + 60 * Math.sin(i + j * 2), {novr: 1});
        update(1 / 60);
        hfPace(1 / 60);
        if (i % 40 === 0) render();
      }
      const sum = f => G.enemies.reduce((s, e) => s + f(e), 0);
      return JSON.stringify([G.time, G.kills, G.rs.elites, G.coins, G.P.x, G.P.y, G.P.xp, G.P.lvl, G.enemies.length, sum(e => e.hp), sum(e => e.x), sum(e => e.y), G.gems.length, G.rs.dmg, RNG()]);
    };
    for (const hero of ['professor', 'gravedigger', 'doctor']) {
      const R = ['off', 'soft', 'on'].map(v => fight(hero, v));
      ok(R[0] === R[1] && R[0] === R[2], `${hero}: 단계마다 싸움의 결과가 다름\n    끔 ${R[0].slice(0, 160)}\n    약 ${R[1].slice(0, 160)}\n    켬 ${R[2].slice(0, 160)}`);
      ok(JSON.parse(R[0])[2] >= 2 && G.bossDone, `${hero}: 엘리트 둘과 보스를 쓰러뜨리는 싸움이어야 함 (${JSON.parse(R[0])[2]}, ${G.bossDone})`);
    }
    // 3. 끔이면 아무것도 적지 않고 판은 제 빠르기로 흐른다
    fight('gravedigger', 'off');
    const F = hfGet();
    ok(!F.sp.length && !F.li.length && !F.fin && !F.hold && !F.kx && !F.ky && hfPace(1 / 60) === 1, '끔인데 무엇이 남음 ' + JSON.stringify({sp: F.sp.length, li: F.li.length, fin: !!F.fin, hold: F.hold}));
    ok(!G.enemies.some(e => e.hq), '끔인데 몸 모양이 적힌 괴물이 있음');
    // 4. 새 판이면 앞 판의 것이 남지 않는다
    meta.set.hit = 'on';
    fight('gravedigger', 'on');
    const A = hfGet();
    A.sp.push({t: 0, m: 9});
    A.hold = 9;
    G = null;
    newGame('professor', null, 0, 'normal', 'normal', 7);
    ok(hfGet() !== A && !hfGet().sp.length && !hfGet().hold, '새 판에 앞 판의 불꽃과 멈춤이 남음');
  }

  // ── 여기서부터는 맞은 순간 하나하나 ──
  const S1 = {...meta.set};
  const arena = (o = {}) => {
    Object.assign(meta.set, {hit: 'on', shake: true, flash: true, nums: true, fxA: 1}, o);
    LOW = false;
    G = null;
    newGame('professor', null, 0, 'normal', 'normal', 7);
    G.queue.length = 0;
    show(null);
    G.enemies.length = G.fx.length = G.warns.length = 0;
    CUR_SRC = HSRC = null;
    return hfGet();
  };
  const put = (k, dx, dy, o = {}) => Object.assign(spawnEnemy(k, G.P.x + dx, G.P.y + dy, {novr: 1}), {hp: 1e6, maxHp: 1e6, kx: 0, ky: 0}, o);
  const boss = () => {
    spawnBoss(STAGES[0].boss, false);
    return Object.assign(G.boss, {x: G.P.x + 40, y: G.P.y, hp: 1e7, maxHp: 1e7});
  };
  const hit = (e, crit, dot) => {
    const c0 = G.P.crit;
    G.P.crit = crit ? 1 : 0;
    hurt(e, 10, 0, G.P.x, G.P.y, dot);
    G.P.crit = c0;
  };
  const go = (sec, n = 60) => {
    for (let i = 0; i < Math.round(sec * n); i++) hfPace(1 / n);
  };
  const EL = STAGES[0].elite;
  const near2 = (a, c, d = 1e-9) => Math.abs(a - c) <= d;
  if (typeof hfPose !== 'function') ok(false, '아직 없는 함수 hfPose');
  else {
    // 5. 찌그러짐: 맞자마자 납작하고, 처음 0.1초는 맞은 자리에서 떨다가, 0.24초 뒤에 제 모양
    {
      arena();
      const e = put('gwihwa', 30, 0),
        x0 = e.x,
        y0 = e.y;
      ok(hfPose(e) === null, '안 맞은 괴물은 제 모양');
      hit(e, false);
      e.x += 6; // 그 사이 밀려난 진짜 자리
      let p = hfPose(e);
      ok(p && p.sx > 1.35 && p.sy < 0.7, '맞자마자 납작해야 함 ' + JSON.stringify(p));
      ok(p && near2(p.x, x0, 1.3) && p.y === y0 && e.x === x0 + 6, '처음에는 맞은 자리에서 떤다. 진짜 자리는 그대로');
      const xs = new Set();
      for (let i = 0; i < 5; i++) {
        xs.add(Math.sign(hfPose(e).x - x0));
        hfPace(1 / 60);
      }
      ok(xs.size === 2, '좌우로 떨어야 함');
      go(0.03);
      p = hfPose(e);
      ok(p && p.x === e.x && p.y === e.y, '0.1초가 지나면 진짜 자리에 그린다');
      go(0.14);
      ok(hfPose(e) === null, '0.24초 뒤에는 제 모양');
    }
    // 6. 되풀이해 맞을 때의 간격: 작은 괴물 0.12 · 엘리트 0.3 · 보스는 급소일 때만 0.6초
    {
      arena();
      const m = put('gwihwa', 30, 0),
        el = put(EL, -40, 0, {elite: true}),
        bo = boss(),
        again = (e, gap, crit) => {
          hit(e, crit);
          const t0 = e.hq && e.hq.t;
          go(gap - 0.05);
          hit(e, crit);
          const same = e.hq && e.hq.t === t0;
          go(0.07);
          hit(e, crit);
          return t0 !== undefined && same && e.hq.t > t0;
        };
      ok(again(m, 0.12, false), '작은 괴물은 0.12초에 한 번');
      ok(again(el, 0.3, false), '엘리트는 0.3초에 한 번');
      go(1);
      hit(bo, false);
      ok(!hfPose(bo), '보스는 보통 맞음에 흔들리지 않는다');
      hit(bo, true);
      const b1 = hfPose(bo);
      ok(b1 && b1.sy > 0.9 && b1.sy < 0.97, '보스는 급소에 조금만 ' + JSON.stringify(b1));
      go(0.7);
      ok(again(bo, 0.6, true), '보스는 0.6초에 한 번');
      const ps = hfPose(el);
      go(1);
      hit(el, true);
      ok(hfPose(el).sy > 0.65 && hfPose(el).sy < 0.8, '엘리트는 작은 괴물보다 덜 ' + JSON.stringify(hfPose(el)) + JSON.stringify(ps));
    }
    // 7. 불꽃: 수와 쪽
    {
      const count = (o, crit, load, dot, low) => {
        const F = arena(o);
        LOW = !!low;
        const e = put('gwihwa', 24, 18);
        F.load = load || 0;
        F.loadT = G.time;
        hit(e, crit, dot);
        LOW = false;
        return F.sp;
      };
      const n = [count({}, false), count({}, true), count({}, false, 20), count({}, true, 20), count({}, false, 60), count({}, true, 60)].map(q => q.length);
      ok(n.join() === '5,12,2,6,0,3', '불꽃의 수(보통 · 급소, 붐빌 때) ' + n);
      ok(count({hit: 'soft'}, false).length === 3 && count({hit: 'soft'}, true).length === 6, '약하게면 불꽃이 절반');
      ok(count({}, false, 0, true).length === 0, '불과 독은 불꽃이 없음');
      ok(count({}, true, 0, false, true).length === 0, '절약 모드에는 불꽃이 없음');
      ok(count({}, true).every(q => q.vx * 24 + q.vy * 18 > 0), '불꽃은 때린 쪽으로 튄다');
      const F = hfGet();
      go(0.4);
      ok(F.sp.length === 0, '불꽃은 0.4초 안에 사라짐 ' + F.sp.length);
    }
    // 8. 온 화면 멈칫: 강적의 급소 0.07초, 한 번에 여섯 이상 0.05초. 0.5초 간격, 붐비면 강적의 급소만 1.3초에 한 번
    {
      let F = arena();
      const el = put(EL, -40, 0, {elite: true});
      hit(el, false);
      ok(!F.hold, '강적이라도 보통 맞음에는 멈추지 않는다');
      hit(el, true);
      ok(near2(F.hold, 0.07), '강적의 급소에 0.07초 ' + F.hold);
      const ps = [];
      for (let i = 0; i < 8; i++) ps.push(hfPace(1 / 60));
      ok(ps.filter(p => p === 0).length === 4 || ps.filter(p => p === 0).length === 5, '멈춘 장면은 넷이나 다섯 ' + ps);
      ok(ps[7] === 1, '그 뒤에는 제 빠르기');
      hit(el, true);
      ok(!F.hold, '0.5초 안에는 다시 멈추지 않는다');
      go(0.5);
      hit(el, true);
      ok(near2(F.hold, 0.07), '0.5초가 지나면 다시');
      F = arena();
      const six = n => {
        for (let i = 0; i < n; i++) hit(G.enemies[i] || put('gwihwa', 20 + i * 3, 0), false);
      };
      six(5);
      ok(!F.hold, '한 번에 다섯은 멈추지 않는다');
      G.time += 1 / 60;
      six(6);
      ok(near2(F.hold, 0.05), '한 번에 여섯이면 0.05초 ' + F.hold);
      F = arena();
      const e2 = put(EL, -40, 0, {elite: true});
      F.load = 30;
      F.loadT = G.time;
      six(8);
      ok(!F.hold, '붐비면 여럿을 쳐도 멈추지 않는다');
      hit(e2, true);
      ok(near2(F.hold, 0.07), '붐벼도 강적의 급소는 멈춘다');
      go(1);
      F.load = 30;
      F.loadT = G.time;
      hit(e2, true);
      ok(!F.hold, '붐비면 1.3초 안에는 다시 멈추지 않는다');
      F = arena({hit: 'soft'});
      hit(put(EL, -40, 0, {elite: true}), true);
      ok(!F.hold && hfPace(1 / 60) === 1, '약하게면 멈추지 않는다');
    }
    // 9. 최근에 맞은 수는 게임 시간으로 준다(1초에 48번이 붐빔의 첫 문턱)
    {
      const F = arena(),
        e = put('gwihwa', 30, 0);
      for (let i = 0; i < 120; i++) {
        G.time += 1 / 40;
        hit(e, false);
      }
      ok(F.load < 12, '1초에 40번은 한가함 ' + F.load);
      for (let i = 0; i < 180; i++) {
        G.time += 1 / 60;
        hit(e, false);
      }
      ok(F.load > 12 && F.load < 40, '1초에 60번은 붐빔 ' + F.load);
    }
    // 10. 강적의 하얀 번쩍임은 0.32초에 한 번. 작은 괴물과 「끔」은 예전대로
    {
      const white = (o, mk) => {
        arena(o);
        const e = mk(),
          out = [];
        for (let i = 0; i < 40; i++) {
          e.flash = 0;
          hit(e, false);
          out.push(e.flash > 0 ? 1 : 0);
          G.time += 0.05;
        }
        return out.reduce((a, c) => a + c, 0);
      };
      const mE = () => put(EL, -40, 0, {elite: true}),
        mS = () => put('gwihwa', 30, 0);
      ok(white({}, mE) === 6 || white({}, mE) === 7, '엘리트 2초에 예닐곱 번 ' + white({}, mE));
      ok(white({}, boss) <= 7, '보스 ' + white({}, boss));
      ok(white({}, mS) === 40, '작은 괴물은 맞을 때마다 ' + white({}, mS));
      ok(white({hit: 'off'}, mE) === 40, '끔이면 엘리트도 예전대로 ' + white({hit: 'off'}, mE));
    }
    // 11. 정말 그려지는가: 납작한 그림은 배율이 걸린 채, 불꽃은 제 색의 줄로
    {
      const F = arena(),
        e = put('gwihwa', 30, 0),
        el = put(EL, -40, 0, {elite: true}),
        far = put('gwihwa', 60, 30);
      for (let i = 0; i < 4; i++) render();
      hit(e, true);
      hit(el, false);
      F.hold = 0;
      const P1 = hfPose(e),
        P2 = hfPose(el),
        sc = b.scale,
        st = b.stroke,
        got = [],
        col = {};
      b.scale = (x, y) => got.push([x, y]);
      b.stroke = () => (col[b.strokeStyle] = (col[b.strokeStyle] || 0) + 1);
      render();
      b.scale = sc;
      b.stroke = st;
      for (const [n, p] of [['작은 괴물', P1], ['엘리트', P2]]) ok(got.some(g => near2(g[0], p.sx, 1e-6) && near2(g[1], p.sy, 1e-6)), n + '을 납작하게 그리지 않음');
      ok(!hfPose(far), '안 맞은 괴물');
      ok(F.sp.length > 0 && F.sp.every(q => col[q.c]), '불꽃의 줄이 그려지지 않음 ' + JSON.stringify(col));
    }
    {
      arena();
      const bo = boss();
      for (let i = 0; i < 4; i++) render();
      hit(bo, true);
      const p = hfPose(bo),
        sc = b.scale,
        got = [];
      b.scale = (x, y) => got.push([x, y]);
      render();
      b.scale = sc;
      ok(p && got.some(g => near2(g[0], p.sx, 1e-6) && near2(g[1], p.sy, 1e-6)), '큰 보스를 눌러 그리지 않음');
    }
  }
  Object.assign(meta.set, S1);
  LOW = false;

  meta.set.hit = h0;
  if (fails.length) {
    console.log('FAIL hit_feel\n  ' + fails.join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS hit_feel');
}
