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
      // 달려드는 엘리트: 진짜 몸이 멀어지면 맞은 자리에 남아 있지 않는다. 그림을 보고 피하는 사람이 엉뚱한 데서 부딪히지 않게(타첼부름은 95칸까지 벌어졌다)
      const d = put(EL, 60, 0, {elite: true});
      hit(d, true);
      const q0 = hfPose(d).x;
      d.x -= 7;
      ok(near2(hfPose(d).x, q0, 2.5), '조금 움직인 것은 그 자리에서 떤다 ' + (hfPose(d).x - q0));
      d.x -= 6;
      ok(hfPose(d).x === d.x && hfPose(d).y === d.y, '10칸 넘게 움직이면 진짜 자리에 ' + (hfPose(d).x - d.x));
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
      // 한꺼번에 떠 있는 수: 160 · 90 · 40(난전에서 불꽃이 쌓여 느려지지 않게)
      for (const [load, most] of [[0, 160], [20, 90], [60, 40]]) {
        const F1 = arena(),
          e = put('gwihwa', 24, 18);
        for (let i = 0; i < 60; i++) {
          F1.load = load;
          F1.loadT = G.time;
          hit(e, true);
        }
        ok(F1.sp.length >= most && F1.sp.length < most + 12, `떠 있는 불꽃 ${F1.sp.length} (${most}까지)`);
      }
      count({}, true);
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
      // 화면 밖에서 맞은 것에는 멈추지 않는다: 까닭이 보이지 않는 멈춤이 된다. 붐빈 정도는 그래도 센다
      F = arena();
      hit(put(EL, W, 0, {elite: true}), true);
      ok(!F.hold && F.load > 0, '화면 밖의 급소에 멈춤 ' + F.hold);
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
      // 괴물이 저마다 쓰는 값을 덮어쓰지 않는다: 제10막의 불 엘리트는 flT로 공격 모습의 시간을 잰다(덮어써서 그 모습에 붙들렸다)
      for (const k of ['hwama', EL]) {
        arena();
        const e = put(k, -40, 0, {elite: true}),
          was = {...e, flT: 0.3};
        e.flT = 0.3;
        for (let i = 0; i < 6; i++) hit(e, i % 2), (G.time += 0.2);
        const mine = new Set(['hp', 'flash', 'hq', 'whT', 'kx', 'ky', 'vx', 'vy', 'x', 'y', 'aggro', 'seen']);
        const bad = Object.keys(e).filter(q => !mine.has(q) && typeof e[q] !== 'object' && e[q] !== was[q]);
        ok(!bad.length, `${k}: 맞은 것만으로 바뀐 값 ${bad.map(q => q + ' ' + was[q] + '→' + e[q])}`);
      }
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
        di = b.drawImage,
        fr = b.fillRect,
        got = new Map(),
        col = {};
      b.drawImage = (m, x, y, w, h) => got.set(m, (got.get(m) || []).concat([[x, y, w, h]]));
      b.fillRect = (x, y, w, h) => w === h && w < 3 && (col[b.fillStyle] = (col[b.fillStyle] || 0) + 1);
      render();
      b.drawImage = di;
      b.fillRect = fr;
      // 맞은 괴물은 하얀 그림이라 한 장씩뿐이다. 제 크기의 sx · sy배로, 발이 제자리에 있게
      const spr = q => (ESPR2[q.spr2 || q.kind] ? ESPR2[q.spr2 || q.kind][eliteFrame(q)] : ESPR[q.spr] || ESPR[q.kind]),
        size = (q, p) => {
          const s = spr(q),
            z = BIGEL.has(q.kind) ? 1 : q.sc * entK(q),
            pd = (s.pad || 0) * z,
            hit1 = (got.get(s.h) || []).concat(got.get(s.hf) || []),
            [x, y, w, h] = hit1[0] || [];
          return hit1.length === 1 && near2(w, (s.w * z + pd * 2) * p.sx, 1e-6) && near2(h, (s.hgt * z + pd * 2) * p.sy, 1e-6) && near2(y + h - pd * p.sy, p.y, 2.5) && near2(x + w / 2, p.x, 1);
        };
      ok(size(e, P1), '작은 괴물을 납작하게 그리지 않음');
      ok(size(el, P2), '엘리트를 납작하게 그리지 않음');
      ok(!hfPose(far), '안 맞은 괴물');
      ok(F.sp.length > 0 && F.sp.every(q => col[q.c] >= 4), '불꽃의 줄이 그려지지 않음 ' + JSON.stringify(col));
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

  // ── 나. 날카롭게 ──
  if (typeof hfMoon !== 'function') ok(false, '아직 없는 함수 hfMoon');
  else {
    const lit = (n, load, o, mk) => {
      const F = arena(o);
      F.load = load;
      F.loadT = G.time;
      for (let i = 0; i < n; i++) hit(mk ? mk(i) : put('gwihwa', 40 * Math.cos(i * 1.3) * (1 + i * 0.4), 40 * Math.sin(i * 1.3) * (1 + i * 0.4)), true);
      return F.li;
    };
    // 12. 급소의 별과 물결
    {
      let F = arena();
      hit(put('gwihwa', 30, 0), false);
      ok(F.li.length === 0, '보통 맞음에는 번쩍임이 없음');
      hit(put('gwihwa', 30, 0), true);
      const q = F.li[0];
      ok(F.li.length === 1 && q.star && q.k.length === 14, '급소에 별 하나. 꼭짓점 일곱(안팎 열네 점) ' + JSON.stringify(q && {star: q.star, n: q.k.length}));
      ok(q && q.k.every((v, i) => (i % 2 ? v < 0.4 : v > 0.6)), '별의 안과 밖');
      const el = put(EL, -60, 0, {elite: true});
      hit(el, true);
      ok(F.li[1] && F.li[1].r > q.r * 1.3, '강적의 급소는 더 크게');
      go(0.25);
      ok(F.li.length === 0, '0.2초 뒤에 사라짐');
      ok(lit(12, 0).length === 6, '한 번에 여섯까지 ' + lit(12, 0).length);
      const L = lit(12, 20);
      ok(L.length === 3 && L.every((p, i) => L.every((r, j) => i === j || Math.hypot(p.x - r.x, p.y - r.y) >= 30)), '붐비면 셋까지, 30칸 넘게 떨어져서 ' + L.length);
      ok(L[0].r < q.r, '붐비면 작게');
      ok(lit(12, 60).length === 0, '난전에서는 작은 괴물에게 없음');
      ok(lit(2, 60, {}, i => put(EL, i ? 60 : -60, 0, {elite: true})).length === 2, '난전에서도 강적에게는 있음');
      ok(lit(1, 0, {hit: 'soft'}).length === 1 && !lit(1, 0, {hit: 'soft'})[0].star, '약하게면 물결만');
      ok(lit(1, 0, {flash: false}).length === 1 && !lit(1, 0, {flash: false})[0].star, '「화면 번쩍임」을 끄면 물결만');
      F = arena();
      LOW = true;
      hit(put('gwihwa', 30, 0), true);
      LOW = false;
      ok(!F.li.length, '절약 모드에는 없음');
    }
    // 13. 튀는 숫자
    {
      const pops = (n, load, o) => {
        const F = arena(o);
        F.load = load;
        F.loadT = G.time;
        for (let i = 0; i < n; i++) hit(put('gwihwa', 30 + i, 0), true);
        return G.fx.filter(f => f.t === 'num' && f.pop).length;
      };
      ok(pops(9, 0) === 6 && pops(9, 20) === 3 && pops(9, 60) === 3, `튀는 숫자의 수 ${pops(9, 0)} ${pops(9, 20)} ${pops(9, 60)}`);
      ok(pops(9, 0, {hit: 'off'}) === 0 && pops(9, 0, {nums: false}) === 0 && pops(3, 0, {hit: 'soft'}) === 3, '끔 · 숫자 끔 · 약하게');
      arena();
      hit(put('gwihwa', 30, 0), false);
      ok(!G.fx.some(f => f.pop), '보통 숫자는 튀지 않음');
      hit(put('gwihwa', 30, 0), true);
      const f = G.fx.find(q => q.pop),
        size = life => {
          let z = 0;
          const sc = b.scale;
          b.scale = x => (z = x);
          drawNum(f, life / f.max);
          b.scale = sc;
          return z;
        };
      ok(near2(size(0.5), 1.9, 0.01) && size(0.46) < 1.6 && size(0.46) > 1.2 && near2(size(0.41), 1), `1.9배 → 0.08초에 제 크기 ${size(0.5)} ${size(0.46)} ${size(0.41)}`);
      // 앞의 것이 사라질 때(0.5초)가 되면 다시 튈 수 있다. 절약 모드로 바뀌며 숫자를 통째로 치워도 자리가 막히지 않는다
      arena();
      for (let i = 0; i < 9; i++) hit(put('gwihwa', 30 + i, 0), true);
      G.fx = [];
      go(0.2);
      hit(put('gwihwa', 30, 0), true);
      ok(!G.fx.some(q => q.pop), '앞의 여섯이 떠 있을 동안에는 더 튀지 않음');
      go(0.4);
      hit(put('gwihwa', 30, 0), true);
      ok(G.fx.some(q => q.pop), '앞의 숫자가 사라진 뒤에는 다시');
    }
    // 14. 밀리는 화면
    {
      let F = arena();
      const e = put('gwihwa', 0, 30);
      hit(e, false);
      ok(!F.kx && !F.ky, '보통 맞음에는 밀리지 않음');
      hit(e, true);
      ok(F.ky > 1 && F.ky <= 2 && Math.abs(F.kx) < 0.01, '때린 쪽으로 1~2칸 ' + [F.kx, F.ky]);
      render();
      const y1 = RCY;
      F.ky = 0;
      render();
      ok(y1 - RCY === 1 || y1 - RCY === 2, '화면이 정말 밀림 ' + (y1 - RCY));
      F = arena();
      for (let i = 0; i < 40; i++) {
        hit(put(EL, 40, 0, {elite: true}), true);
        F.hold = 0;
        hfPace(1 / 60);
        ok(Math.hypot(F.kx, F.ky) <= 3.001, '3칸을 넘지 않음 ' + F.kx);
      }
      go(0.2);
      ok(Math.abs(F.kx) < 0.5, '0.2초 뒤에 제자리 ' + F.kx);
      for (const [o, n] of [[{hit: 'soft'}, '약하게'], [{shake: false}, '화면 흔들림 끔'], [{hit: 'off'}, '끔']]) {
        F = arena(o);
        hit(put('gwihwa', 0, 30), true);
        ok(!F.ky, n + '이면 밀리지 않음');
      }
      F = arena();
      F.load = 60;
      F.loadT = G.time;
      hit(put('gwihwa', 0, 30), true);
      ok(!F.ky, '난전에서는 작은 괴물의 급소에 밀리지 않음');
    }
    // 15. 초승달: 앞이 두껍고, 휘두른 쪽으로 지나가고, 무기의 색. 끔이면 예전의 가는 두 줄
    {
      arena();
      const thick = (f, u) => hfMoon(f, u, 1).map(([a, r0, r1]) => ({a, w: r0 - r1})),
        f = {x: 0, y: 0, a: 0, r: 40, half: 0.85, col: '#c9a06a'};
      const T = thick(f, 0.5),
        top = T.reduce((m, q) => (q.w > m.w ? q : m));
      ok(T.length > 10 && T[0].w < 1 && T[T.length - 1].w < 1, '두 끝은 뾰족함');
      ok((top.a - T[0].a) / (T[T.length - 1].a - T[0].a) > 0.55, '앞쪽이 두꺼움');
      ok(top.w > 7 && top.w < 18, '두께 ' + top.w);
      const head = (q, u) => {
        const L = hfMoon(q, u, 1);
        return L[L.length - 1][0];
      };
      ok(head(f, 0.1) < head(f, 0.4) && near2(head(f, 0.6), 0.85, 0.2), '오른쪽은 위에서 아래로');
      const g = {...f, a: Math.PI};
      ok(head(g, 0.1) > head(g, 0.4), '왼쪽도 위에서 아래로');
      const W0 = {...f, half: Math.PI},
        w = Math.max(...thick(W0, 0.5).map(q => q.w));
      ok(w < top.w * 0.6, '한 바퀴는 절반 굵기 ' + w);
      ok(hfMoon(W0, 0.5, 1).every(q => q[1] <= 40 * 1.001), '닿는 거리를 넘지 않음');
      const draw = lv => {
        meta.set.hit = lv;
        G.fx = [{t: 'slash', x: G.P.x, y: G.P.y, a: 0, r: 40, life: 0.1, max: 0.18, half: 0.85, col: '#c9a06a'}];
        render();
        const fi = b.fill,
          st = b.stroke,
          got = {fill: {}, line: {}};
        b.fill = () => (got.fill[b.fillStyle] = 1);
        b.stroke = () => (got.line[b.strokeStyle] = 1);
        render();
        b.fill = fi;
        b.stroke = st;
        return got;
      };
      const A = draw('off'),
        B = draw('on'),
        C = draw('soft');
      ok(A.line['#c9a06a'] && A.line['#c23b2a'] && !A.fill['#c9a06a'], '끔이면 예전의 두 줄');
      ok(B.fill['#c9a06a'] && !B.line['#c9a06a'] && C.fill['#c9a06a'], '켬과 약하게는 초승달');
    }
    // 16. 그리는 차례: 별 · 물결 · 불꽃 → 튀는 숫자 → 보스 경고 → 보통 숫자 → 괴물 탄. 피할 것을 가리지 않는다.
    //     「분위기 효과」를 꺼서 밤이 없을 때도 경고가 위로 온다. 「끔」이면 예전 자리 그대로
    {
      const order = o => {
        arena(o);
        G.stage = 5;
        hit(put('gwihwa', 30, 0), true);
        hit(put('gwihwa', 40, 20), false);
        warn({x: G.P.x + 20, y: G.P.y, r: 20, t: 1, dmg: 5, col: '#ff5a3a'});
        ebul(G.P.x + 40, G.P.y, 0, 10, {dmg: 5, col: '#12ab34'});
        for (let i = 0; i < 4; i++) render();
        const ord = [],
          k0 = [hfDraw, drawWarn, drawNum, drawSpr],
          fr = b.fillRect;
        hfDraw = () => ord.push('맞음');
        drawWarn = () => ord.push('경고');
        drawNum = f => ord.push(f.pop ? '튀는 숫자' : '숫자');
        drawSpr = () => ord.push('괴물');
        b.fillRect = () => b.fillStyle === '#12ab34' && ord.push('탄');
        render();
        [hfDraw, drawWarn, drawNum, drawSpr] = k0;
        b.fillRect = fr;
        return ord.filter((q, i) => ord.indexOf(q) === i).join(' → ');
      };
      const want = '괴물 → 맞음 → 튀는 숫자 → 경고 → 숫자 → 탄';
      for (const o of [{vfx: 'on'}, {vfx: 'off'}, {vfx: 'off', hit: 'soft'}]) ok(order(o) === want, `그리는 차례 ${JSON.stringify(o)} ${order(o)}`);
      ok(order({vfx: 'on', hit: 'off'}) === '괴물 → 맞음 → 경고 → 숫자 → 탄', '끔 · 밤 ' + order({vfx: 'on', hit: 'off'}));
      ok(order({vfx: 'off', hit: 'off'}) === '경고 → 괴물 → 맞음 → 숫자 → 탄', '끔 · 밤이 없음 ' + order({vfx: 'off', hit: 'off'}));
      meta.set.vfx = 'on';
    }
    // 17. 정말 그려지는가: 별(흰빛과 금빛)과 물결
    {
      const F = arena();
      hit(put('gwihwa', 30, 0), true);
      F.sp.length = 0;
      F.hold = 0;
      const look = () => {
        const fi = b.fill,
          st = b.stroke,
          g = {f: {}, s: {}};
        b.fill = () => (g.f[b.fillStyle] = (g.f[b.fillStyle] || 0) + 1);
        b.stroke = () => (g.s[b.strokeStyle] = (g.s[b.strokeStyle] || 0) + 1);
        hfDraw();
        b.fill = fi;
        b.stroke = st;
        return g;
      };
      const A = look();
      go(0.1);
      const B = look();
      ok(Object.keys(A.f).length === 2, '맞은 순간 별이 두 빛깔로 ' + JSON.stringify(A));
      ok(!Object.keys(B.f).length && Object.keys(B.s).length === 1, '0.1초 뒤에는 물결만 ' + JSON.stringify(B));
    }
    // 18. 괴물 탄 곁에서는 번쩍이지 않는다: 밝은 별과 빛에 탄이 묻힌다. 물결은 그대로, 마무리의 큰 빛은 어둡게
    {
      const F = arena();
      hit(put('gwihwa', 30, 0), true);
      F.sp.length = 0;
      F.hold = 0;
      const see = () => {
        const g0 = hfGlow,
          fi = b.fill,
          st = b.stroke,
          got = {glow: [], star: 0, ring: 0};
        hfGlow = (x, y, r, al) => got.glow.push(al);
        b.fill = () => got.star++;
        b.stroke = () => got.ring++;
        hfDraw();
        hfGlow = g0;
        b.fill = fi;
        b.stroke = st;
        return got;
      };
      go(0.04);
      const q = F.li[0],
        A = see();
      ok(A.glow.length === 1 && A.star === 2 && A.ring === 1, '탄이 없으면 별 · 빛 · 물결 ' + JSON.stringify(A));
      ebul(q.x + q.r + 40, q.y, 0, 0, {dmg: 5});
      ok(see().star === 2, '먼 탄은 상관없음');
      ebul(q.x + 8, q.y, 0, 0, {dmg: 5});
      const B = see();
      ok(!B.glow.length && !B.star && B.ring === 1, '탄 곁에서는 물결만 ' + JSON.stringify(B));
      F.li.length = G.ebul.length = 0;
      F.big.push({x: G.P.x + 40, y: G.P.y, r: HFK.fin.r[1], t: 0.05});
      const C = see().glow[0];
      ebul(G.P.x + 90, G.P.y, 0, 0, {dmg: 5});
      const D = see().glow[0];
      ok(C > 0.6 && D > 0 && D < C * 0.5, `마무리의 빛 ${C} → 탄이 있으면 ${D}`);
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
