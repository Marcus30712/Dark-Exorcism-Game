// v0.80 마무리 한 방: 엘리트와 보스가 쓰러질 때의 멈춤 · 흑백 · 느린 화면 · 당겨 보기, 그리고 그 뒤에 뜨는 창.
// 설계 docs/superpowers/specs/2026-12-29-hit-feel-design.md 2 · 4 · 5
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const S0 = {...meta.set};
  const EL = STAGES[0].elite;
  const arena = (o = {}) => {
    Object.assign(meta.set, {hit: 'on', shake: true, flash: true, nums: true, fxA: 1, story: false}, o);
    LOW = false;
    G = null;
    newGame('professor', null, 0, 'normal', 'normal', 7);
    G.queue.length = 0;
    show(null);
    G.enemies.length = G.fx.length = G.warns.length = G.items.length = G.gems.length = 0;
    G.eliteT = 1e9;
    CUR_SRC = HSRC = null;
    return hfGet();
  };
  const put = (k, dx, dy, o = {}) => Object.assign(spawnEnemy(k, G.P.x + dx, G.P.y + dy, {novr: 1}), {hp: 10, maxHp: 10}, o);
  const elite = (dx = 60, dy = 0) => put(EL, dx, dy, {elite: true});
  const boss = mid => {
    spawnBoss(mid ? STAGES[0].mid : STAGES[0].boss, !!mid);
    return Object.assign(mid ? G.mid : G.boss, {x: G.P.x + 70, y: G.P.y});
  };
  if (typeof hfWait !== 'function' || typeof hfInk !== 'function' || typeof hfView !== 'function') ok(false, '아직 없는 함수 hfWait · hfInk · hfView');
  else {
    const K = HFK.fin;
    // 1. 누구에게
    {
      const fin = mk => {
        const F = arena();
        const e = mk();
        kill(e);
        return F.fin ? (F.fin.big ? 2 : 1) : 0;
      };
      ok(fin(elite) === 1, '엘리트');
      ok(fin(() => boss(true)) === 2, '중간 보스');
      ok(fin(() => boss()) === 2, '막 보스');
      ok(fin(() => put('gwihwa', 40, 0)) === 0, '작은 괴물에게는 없음');
      ok(fin(() => put('gwihwa', 40, 0, {prop: true})) === 0, '나무통에게는 없음');
      ok(fin(() => put(EL, 40, 0, {elite: true, clone: true})) === 0, '분신에게는 없음');
      ok(fin(() => put('gobthief', 40, 0, {elite: true, evt: 'x'})) === 0, '도둑에게는 없음');
      ok(fin(() => elite(W, 0)) === 0, '화면 밖이면 없음');
      const F = arena(),
        z = put('samdugumi', 40, 0, {elite: true});
      kill(z);
      ok(!z.dead && !F.fin, '다시 일어나는 시체 도둑의 첫 쓰러짐에는 없음');
      kill(z);
      ok(z.dead && !!F.fin, '정말 쓰러질 때는 있음');
    }
    // 1-2. 방 보스: 쓰러뜨리면 있고, 몰아내기만 하는 오를라는 물결만
    for (const [k, want] of [['chalk', true], ['barber', true], ['house', false]]) {
      arena();
      G.weapons.length = 0;
      G.bossDps = 50;
      hidStart(k, () => {});
      for (let i = 0; i < 60 * 25 && !G.hid.boss; i++) {
        // 오를라는 15초쯤에 온다
        G.P.iframe = 9;
        update(1 / 60);
      }
      const e = G.hid.boss;
      if (!e) {
        ok(false, k + ': 보스가 없음');
        continue;
      }
      e.x = G.P.x + 40;
      e.y = G.P.y;
      e.inv = e.hidden = false;
      const F = hfGet();
      kill(e);
      ok(!!F.fin === want, `${k}: 마무리 ${!!F.fin}`);
      ok(F.big.length === 1, `${k}: 큰 물결 ${F.big.length}`);
      G.hid = null;
    }
    // 1-3. 잠든 마을의 쌍둥이는 하나의 체력을 나눠 쓰고 판에서는 늘 첫째가 쓰러진다. 첫째가 화면 밖이면 보이는 쪽에서 마무리한다
    for (const far of [0, 1]) {
      arena();
      G.weapons.length = 0;
      G.bossDps = 50;
      hidStart('village', () => {});
      const T = G.enemies.filter(q => q.side);
      ok(T.length === 2, '쌍둥이 ' + T.length);
      T[far].x = G.P.x + W * 2;
      T[1 - far].x = G.P.x + 40;
      for (const q of T) (q.y = G.P.y), (q.inv = false);
      kill(T[0]);
      const F = hfGet();
      ok(F.fin && F.fin.e === T[1 - far] && Math.abs(F.fin.x - G.P.x - 40) < 1, `쌍둥이 ${far + 1}째가 화면 밖: 보이는 쪽의 마무리여야 함`);
      G.hid = null;
    }
    // 2. 엘리트는 5초에 한 번까지. 그 사이에는 물결만. 보스는 늘
    {
      const F = arena(),
        go = s => {
          for (let i = 0; i < Math.round(s * 60); i++) hfPace(1 / 60);
        };
      kill(elite());
      go(1);
      ok(!F.fin, '1초 뒤에는 끝남');
      F.big.length = 0;
      kill(elite());
      ok(!F.fin && F.big.length === 1, '5초 안의 엘리트는 물결만');
      kill(boss(true));
      ok(F.fin && F.fin.big, '보스는 늘');
      go(5.2);
      kill(elite());
      ok(F.fin && !F.fin.big, '5초가 지나면 다시');
    }
    // 2-1. 마무리 도중에 다른 강적이 급소를 맞아도, 느린 화면이 풀린 뒤에 또 멎지 않는다
    {
      const F = arena(),
        e = elite(),
        o = put(EL, -50, 0, {elite: true, hp: 1e6, maxHp: 1e6});
      kill(e);
      const P1 = [];
      for (let i = 0; i < 60; i++) {
        if (i === 20) {
          G.P.crit = 1;
          G.time += 1;
          hurt(o, 5, 0, G.P.x, G.P.y);
          G.P.crit = 0;
        }
        P1.push(hfPace(1 / 60));
      }
      const from = P1.findIndex((q, i) => i > 10 && q === 1);
      ok(from > 0 && P1.slice(from).every(q => q === 1), '풀린 뒤에 또 멎음 ' + P1.slice(from, from + 8).map(q => q.toFixed(2)));
    }
    // 3. 한 걸음에 여럿: 보스의 것 하나
    for (const order of [['e', 'e', 'b'], ['b', 'e', 'e']]) {
      const F = arena(),
        bo = boss(),
        L = {b: bo, e: null};
      for (const q of order) kill(q === 'b' ? bo : elite(30 + Math.random() * 20));
      ok(F.fin && F.fin.e === bo, order.join('') + ': 보스의 마무리여야 함');
    }
    // 4. 빠르기: 0.13초 동안 걸음이 없고, 0.25배에서 제 빠르기로. 밀린 걸음을 한꺼번에 하지 않는다. 걸음의 길이는 그대로
    for (const [mk, sec, hz] of [[elite, 0.52, 60], [() => boss(true), 0.75, 60], [elite, 0.52, 120], [elite, 0.52, 25]]) {
      const F = arena(),
        e = mk();
      let t = 1000,
        n = 0,
        dts = new Set();
      last = t;
      const u0 = update;
      update = d => {
        n++;
        dts.add(d);
        return u0(d);
      };
      const run = s => {
        const out = [];
        for (let i = 0; i < Math.round(s * hz); i++) {
          n = 0;
          t += 1000 / hz;
          frame(t);
          out.push(n);
          if (modal) show(null);
        }
        return out;
      };
      try {
        run(0.2);
        G.items.length = 0;
        kill(e);
        G.items.length = 0;
        const A = run(0.13 - 0.5 / hz),
          B = run(sec + 1 / hz),
          C = run(0.5);
        ok(A.every(v => v === 0), `${hz}Hz: 멈춘 동안 걸음 ${A}`);
        const sum = L => L.reduce((a, c) => a + c, 0),
          half = B.slice(0, B.length >> 1);
        ok(sum(B) > sec * 60 * 0.4 && sum(B) < sec * 60 * 0.75, `${hz}Hz: 느린 동안의 걸음 ${sum(B)} / ${sec * 60}`);
        ok(sum(half) < sum(B) * 0.45, `${hz}Hz: 점점 빨라져야 함 ${sum(half)} / ${sum(B)}`);
        ok(Math.max(...B, ...C) <= Math.ceil(60 / hz) + 1, `${hz}Hz: 한꺼번에 ${Math.max(...B, ...C)}걸음`);
        ok(Math.abs(sum(C) - 30) <= 2, `${hz}Hz: 끝난 뒤에는 제 빠르기 ${sum(C)}`);
        ok([...dts].join() === String(STEP), '걸음의 길이는 늘 1/60초 ' + [...dts]);
        ok(!F.fin, '다 끝나면 비움');
      } finally {
        update = u0;
      }
    }
    // 5. 멈춘 동안 이동 손가락을 떼면, 풀린 뒤에 걷지 않는다
    {
      arena();
      let t = 1000;
      last = t;
      const step = k => {
        for (let i = 0; i < k; i++) frame((t += 1000 / 60));
      };
      joy = {id: 1, ox: 0, oy: 0, x: 60, y: 0, active: true};
      step(10);
      const e = elite(80);
      kill(e);
      G.items.length = 0;
      step(3);
      joy = null;
      const x0 = G.P.x;
      step(60);
      ok(Math.abs(G.P.x - x0) < 0.5, '뗀 손가락이 남아 걸음 ' + (G.P.x - x0));
    }
    // 6. 쓰러뜨린 직후의 창: 0.6초까지 안 보이고 누름과 자판을 받지 않는다. 판은 멈춰 있고 마무리는 이어진다
    {
      const st = global.setTimeout,
        late = [];
      global.setTimeout = (f, ms) => (late.push([f, ms || 0]), late.length);
      const pn = performance.now,
        ov = $('#overlay'),
        cls = new Set(),
        cl0 = ov.classList;
      let now = 5e5;
      performance.now = () => now;
      ov.classList = {add: c => cls.add(c), remove: c => cls.delete(c), contains: c => cls.has(c), toggle: (c, v) => (v === undefined ? !cls.has(c) : v) ? cls.add(c) : cls.delete(c)};
      try {
        const F = arena();
        kill(elite());
        hfPace(0.05);
        late.length = 0;
        G.weapons[0].lv = 1;
        openLevel();
        ok(modal === 'levelup' && cls.has('late'), '레벨업 창이 숨어 있어야 함 ' + [...cls]);
        const w = late.find(q => Math.abs(q[1] - 550) < 5);
        ok(w, '0.6초가 되는 때에 뜸 ' + late.map(q => Math.round(q[1])));
        const lv0 = JSON.stringify(G.weapons.map(q => q.lv)) + JSON.stringify(G.passives);
        now += 560 + 400;
        __keydown({key: '1', code: 'Digit1'});
        ok(modal === 'levelup' && JSON.stringify(G.weapons.map(q => q.lv)) + JSON.stringify(G.passives) === lv0, '보이고 0.5초가 안 됐는데 자판이 먹힘');
        if (w) w[0]();
        ok(!cls.has('late'), '때가 되면 보임');
        now += 200;
        __keydown({key: '1', code: 'Digit1'});
        ok(modal !== 'levelup', '그 뒤에는 고를 수 있음 ' + modal);
        // 마무리는 창이 떠 있어도 끝까지 간다
        show('chest');
        for (let i = 0; i < 70; i++) hfPace(1 / 60);
        ok(!F.fin, '창이 떠 있는 동안에도 마무리가 끝남');
        show(null);
        // 정지 창은 기다리지 않는다. 마무리가 없으면 어느 창도 기다리지 않는다
        kill(boss(true));
        G.items.length = 0;
        show('pause');
        ok(!cls.has('late'), '정지 창은 바로');
        show(null);
        for (let i = 0; i < 70; i++) hfPace(1 / 60);
        show('chest');
        ok(!cls.has('late'), '마무리가 끝났으면 바로');
        show(null);
        // 숨은 창을 닫으면 표시도 지운다
        kill(boss(true));
        show('chest');
        ok(cls.has('late'), '상자 창도 기다림');
        show(null);
        ok(!cls.has('late'), '닫으면 표시를 지움');
        arena({hit: 'soft'});
        kill(elite());
        show('chest');
        ok(!cls.has('late'), '약하게면 기다리지 않음');
        show(null);
      } finally {
        global.setTimeout = st;
        performance.now = pn;
        ov.classList = cl0;
      }
    }
    // 7. 흑백: 멈춘 동안만. 어떤 경우에도 풀린다
    {
      const filt = () => cvs.style.filter || '',
        pics = [];
      arena();
      render();
      ok(filt() === '', '평소에는 없음');
      kill(elite());
      render();
      pics.push(filt());
      hfPace(0.05);
      render();
      pics.push(filt());
      ok(/grayscale/.test(pics[0]) && /invert/.test(pics[0]), '처음은 뒤집힌 흑백 ' + pics[0]);
      ok(/grayscale/.test(pics[1]) && !/invert/.test(pics[1]), '그다음은 바른 흑백 ' + pics[1]);
      hfPace(0.09);
      render();
      ok(filt() === '', '0.13초가 지나면 없음 ' + filt());
      const stuck = (n, f) => {
        arena();
        kill(boss(true));
        G.items.length = 0;
        render();
        ok(/grayscale/.test(filt()), n + ': 먼저 흑백이어야 함');
        f();
        render();
        ok(filt() === '', n + ': 흑백이 남음');
      };
      stuck('시작 화면으로', () => (G = null));
      stuck('새 판', () => arena());
      stuck('설정을 끔', () => (meta.set.hit = 'off'));
      stuck('화면 번쩍임을 끔', () => (meta.set.flash = false));
      stuck('앱이 뒤로 갔다 옴', () => hfPace(FRAME_MAX));
      arena({flash: false});
      kill(elite());
      render();
      ok(filt() === '', '「화면 번쩍임」을 끄면 흑백이 없음');
    }
    // 8. 당겨 보기: 멈춘 때 가장 크고 끝날 때 제자리. 화면 흔들림을 끄거나 갑판이 기울면 없음
    {
      const F = arena();
      kill(boss(true));
      const A = viewTurn();
      ok(A && Math.abs(A.c - 1.1) < 1e-9 && A.s === 0, '보스는 1.1배 ' + JSON.stringify(A));
      F.fin.t = K.hold + F.fin.slow - 0.02;
      const B = viewTurn();
      ok(B && B.c > 1 && B.c < 1.006, '끝날 무렵에는 거의 제자리 ' + JSON.stringify(B));
      F.fin = null;
      ok(viewTurn() === null, '끝나면 없음');
      arena({shake: false});
      kill(boss(true));
      ok(viewTurn() === null, '화면 흔들림을 끄면 없음');
      arena();
      kill(elite());
      ok(Math.abs(viewTurn().c - 1.06) < 1e-9, '엘리트는 1.06배');
      // 화면 가장자리에서 쓰러지면 몸의 가운데가 화면 밖일 수 있다. 밖을 가운데로 키우면 그 가장자리에 그리지 않은 띠가 생긴다
      for (const [dx, dy] of [[0, -H / 2 + 2], [-W / 2 + 1, 0], [W / 2 - 1, H / 2 - 1]]) {
        arena();
        render();
        const e = boss();
        e.x = G.P.x + dx;
        e.y = G.P.y + dy;
        kill(e);
        const V = viewTurn();
        ok(V && V.x >= 0 && V.y >= 0 && V.x <= W * S * DPR && V.y <= H * S * DPR, `(${dx}, ${dy}): 가운데가 화면 밖 ${V && [V.x, V.y]}`);
      }
      // 갑판이 기우는 배에서는, 마침 평평할 때 쓰러져도 당기지 않는다(기울기가 0이 되는 순간 그림이 뛰었다)
      for (const k of [0, 0.1, 1]) {
        arena();
        G.weapons.length = 0;
        G.bossDps = 50;
        hidStart('ship', () => {});
        const h = G.hid,
          e = h.boss,
          size = () => {
            const V = viewTurn();
            return V ? Math.hypot(V.c, V.s) : 1;
          };
        Object.assign(e, {x: G.P.x + 40, y: G.P.y, inv: false});
        h.tl.k = k;
        h.tl.s = k ? 2 : 0;
        const z = size();
        kill(e);
        ok(Math.abs(size() - z) < 1e-9, `갑판의 기울기 ${k}: 쓰러지는 순간 그림의 크기가 ${z.toFixed(3)} → ${size().toFixed(3)}`);
        h.tl.k = 0;
        h.tl.s = 0;
        ok(size() === 1, `갑판의 기울기 ${k}: 평평해진 뒤에 당겨 보임 ${size().toFixed(3)}`);
        G.hid = null;
      }
    }
    // 9. 단계와 설정: 약하게는 물결과 빛만, 끔은 예전의 하얀 번쩍임
    {
      let F = arena();
      kill(boss());
      ok(F.fin && !G.flash, '켬: 하얀 번쩍임 대신 마무리');
      F = arena({hit: 'soft'});
      kill(boss());
      ok(!F.fin && F.big.length === 1 && hfPace(1 / 60) === 1 && !G.flash, '약하게: 물결만, 멈추지 않음 ' + [!!F.fin, F.big.length, !!G.flash]);
      F = arena({hit: 'off'});
      kill(boss());
      ok(!F.fin && !F.big.length && G.flash && G.flash.t > 0.4, '끔: 예전의 하얀 번쩍임');
      arena();
      const far = boss();
      far.x = G.P.x + W * 2;
      kill(far);
      ok(G.flash && G.flash.t > 0.4, '화면 밖에서 쓰러진 보스는 예전의 하얀 번쩍임');
    }
    // 10. 정말 그려지는가: 멈춘 동안 하얀 몸과 빛살, 그 뒤에 물결 둘
    for (const mk of [elite, () => boss(true)]) {
      const F = arena(),
        e = mk();
      for (let i = 0; i < 4; i++) render();
      kill(e);
      G.enemies = G.enemies.filter(q => !q.dead);
      const spy = () => {
        const D = drawSpr,
          B4 = drawB4,
          fi = b.fill,
          st = b.stroke,
          g = {body: 0, white: 0, ray: 0, ring: 0};
        drawSpr = (s, x, y, fl, w) => {
          if (Math.abs(x - e.x) < 3 && Math.abs(y - e.y) < 3) g.body++, (g.white += w ? 1 : 0);
        };
        drawB4 = q => {
          if (q === e) g.body++, (g.white += q.flash > 0 ? 1 : 0);
        };
        b.fill = () => (g.ray += b.globalCompositeOperation === 'difference' ? 1 : 0);
        b.stroke = () => (g.ring += ['#fff6d8', '#ffcf6a'].includes(b.strokeStyle) ? 1 : 0);
        render();
        drawSpr = D;
        drawB4 = B4;
        b.fill = fi;
        b.stroke = st;
        return g;
      };
      const A = spy();
      ok(A.body === 1 && A.white === 1 && A.ray === 1, (e.boss ? '보스' : '엘리트') + ' 멈춘 동안: ' + JSON.stringify(A));
      // 별 · 불꽃 · 숫자의 빛에 실루엣이 묻히지 않게, 멈춘 동안에는 그것들을 그리지 않는다
      {
        const o = put('gwihwa', 30, 20, {hp: 1e6, maxHp: 1e6}),
          c0 = G.P.crit,
          dI = b.drawImage,
          dN = drawNum,
          fi = b.fill;
        G.P.crit = 1;
        hurt(o, 10, 0, G.P.x, G.P.y);
        G.P.crit = c0;
        ok(F.li.length && F.sp.length && G.fx.some(q => q.pop), '급소의 것이 적혀 있어야 함');
        let glow = 0,
          num = 0,
          star = 0;
        b.drawImage = i => (glow += i === hfGlowSpr && i ? 1 : 0);
        drawNum = () => num++;
        b.fill = () => (star += ['#ffb64a'].includes(b.fillStyle) ? 1 : 0);
        render();
        ok(!glow && !num && !star, `멈춘 동안 그려진 빛 ${glow} · 숫자 ${num} · 별 ${star}`);
        F.fin.t = K.hold + 0.01;
        render();
        ok(glow && num && star, `풀리면 다시 빛 ${glow} · 숫자 ${num} · 별 ${star}`);
        b.drawImage = dI;
        drawNum = dN;
        b.fill = fi;
        F.fin.t = 0;
        F.li.length = F.sp.length = 0;
        G.enemies = G.enemies.filter(q => q !== o);
      }
      ok(!(e.flash > 0), '그린 뒤에 번쩍임 값을 되돌림');
      F.fin.t = K.hold + 0.05;
      for (const q of F.big) q.t = 0.1;
      const B = spy();
      ok(B.body === 0 && B.ray === 0 && B.ring === 2, (e.boss ? '보스' : '엘리트') + ' 그 뒤: ' + JSON.stringify(B));
    }
  }
  Object.assign(meta.set, S0);
  G = null;
  if (fails.length) {
    console.log('FAIL hit_finish\n  ' + fails.join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS hit_finish');
}
