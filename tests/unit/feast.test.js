// v0.55 이야기 장면: 뜯는 짐승(다가가면 달아남), 기어가다 쓰러진 사람, 벽의 손자국, 파리. 보이기만 한다
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const lum = c => {
    const [r, g, u] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
    return 0.2126 * r + 0.7152 * g + 0.0722 * u;
  };
  const start = (st = 2) => {
    G = null;
    newGame('professor', null, 0, 'normal');
    G.queue.length = 0;
    show(null);
    G.stage = st;
    G.enemies.length = 0;
    LOW = false;
    meta.set.gore = 'on';
    meta.set.vfx = 'on';
  };
  const dI = b.drawImage;
  const spy = f => {
    const rec = [];
    b.drawImage = (...a) => rec.push(a);
    f();
    b.drawImage = dI;
    return rec;
  };
  if (typeof TR_FEED === 'undefined' || typeof feDraw !== 'function') fails.push('뜯는 짐승의 표 TR_FEED와 feDraw가 없음');
  else {
    start();
    const all = new Map(TR_SCENE.flatMap((L, i) => L.map(s => [s.id, {...s, act: i}])));
    // 1. 막마다 뜯는 장면 둘 이상, 기어가다 쓰러진 사람 하나
    TR_SCENE.forEach((L, i) => {
      const n = L.filter(s => TR_FEED[s.id]).length,
        c = L.filter(s => /^crawl/.test(s.id));
      ok(n >= 2, `${i + 1}막의 뜯는 장면 ${n}가지`);
      ok(c.length === 1 && c[0].k.includes('man') && c[0].w >= 80, `${i + 1}막의 기어간 사람 ${c.length}가지`);
    });
    // 2. 표: 있는 장면, 있는 짐승, 자리가 장면 안. 뜯긴 자리(gash)는 짐승의 장면에만
    for (const id in TR_FEED) {
      const F = TR_FEED[id],
        s = all.get(id);
      ok(s, '없는 장면: ' + id);
      if (!s) continue;
      ok((F.at || []).length + (F.crow || []).length > 0, id + ': 뜯는 것이 없음');
      ok(!F.at || FE_ART[F.k], id + ': 없는 짐승 ' + F.k);
      for (const [x, y] of [...(F.at || []), ...(F.crow || []), ...(F.gash || [])]) ok(x >= 0 && y >= 0 && x <= s.w && y <= s.h, `${id}: 자리 (${x},${y})가 장면(${s.w}×${s.h}) 밖`);
      if (F.gash && F.gash.length) ok(s.k.includes('beast'), id + ': 사람의 장면에 뜯긴 자리가 있음');
    }
    // 뜯긴 그림은 사체에 갈비를 더하고, 끄면 아무것도 더하지 않는다
    const g0 = TrG.prototype.gash;
    ok(typeof g0 === 'function', '뜯긴 자리를 그리는 gash');
    const cells = (id, bare) => {
      const s = all.get(id),
        g = new TrG(s.w, s.h, bare);
      s.f(g);
      const n0 = g.o.m.slice();
      for (const w of TR_FEED[id].gash) g.gash(...w);
      return g.o.m.filter((c, i) => c !== n0[i]).length;
    };
    for (const id in TR_FEED)
      if (TR_FEED[id].gash && TR_FEED[id].gash.length) {
        ok(cells(id, false) > 8, id + ': 뜯긴 자리가 보이지 않음');
        ok(cells(id, true) === 0, id + ': 껐는데 뜯긴 자리가 그려짐');
      }
    // 3. 뜯는 짐승은 뜯을 수 있는 장면 열에 여섯쯤
    let can = 0,
      fed = 0;
    for (let si = 0; si < 10; si++)
      for (let y = -20; y <= 20; y++)
        for (let x = -20; x <= 20; x++) {
          const q = trSceneAt(si, x, y);
          if (!q || !TR_FEED[q.s.id]) {
            ok(!q || !q.fed, '뜯을 수 없는 장면에 짐승이 있음');
            continue;
          }
          can++;
          if (q.fed) fed++;
        }
    ok(fed / can > 0.5 && fed / can < 0.7, `짐승이 있는 몫 ${((fed / can) * 100).toFixed(0)}%`);
    // 4. 멀면 뜯고, 120칸이면 고개를 들고, 84칸이면 달아나 돌아오지 않는다
    let spot = null;
    for (let y = -20; y <= 20 && !spot; y++)
      for (let x = -20; x <= 20 && !spot; x++) {
        const q = trSceneAt(2, x, y);
        if (q && q.fed && TR_FEED[q.s.id].at) spot = [x, y];
      }
    ok(spot, '제3막에서 짐승이 있는 자리');
    if (spot) {
      const L = feAt(2, ...spot);
      ok(L.length === TR_FEED[trSceneAt(2, ...spot).s.id].at.length, '짐승의 수');
      const c = [...L].sort((p, q) => q.x - p.x)[0], // 퇴마사가 오른쪽에서 다가가므로 가장 오른쪽 짐승이 가장 가깝다
        P = G.P;
      const go = d => {
        P.x = c.x + d;
        P.y = c.y;
        return feDraw(R(P.x - W / 2), R(P.y - H / 2));
      };
      go(160);
      ok(!G.fled[c.scene] && fePose(c, 160) === 'eat', '멀면 뜯고 있음');
      ok(fePose(c, 110) === 'up', '120칸 안이면 고개를 듦');
      go(100);
      ok(!G.fled[c.scene], '84칸 밖에서는 달아나지 않음');
      go(80);
      ok(G.fled[c.scene], '84칸 안이면 달아남');
      const t = G.fled[c.scene].t;
      ok(G.fled[c.scene].dx < 0, '퇴마사의 반대쪽으로');
      G.time += 30;
      go(160);
      go(60);
      ok(G.fled[c.scene].t === t, '그 막에는 돌아오지 않음');
      go(160);
      trClear();
      ok(!G.fled[c.scene], '막이 바뀌면 다시 뜯고 있음');
      // 끔·절약 모드
      go(160);
      const n1 = spy(() => go(160)).length;
      ok(n1 > 0, '짐승이 그려짐');
      LOW = true;
      ok(spy(() => go(160)).length === 0, '절약 모드에는 없음');
      LOW = false;
      meta.set.gore = 'off';
      ok(spy(() => go(160)).length === 0, '끄면 없음');
      meta.set.gore = 'on';
    }
    // 5. 짐승의 그림: 자세마다 있고, 산 괴물보다 어둡다(눈빛 말고)
    for (const k in FE_ART) {
      const A = FE_ART[k];
      for (const p of ['eat0', 'eat1', 'up', 'run0', 'run1']) ok(Array.isArray(A[p]) && A[p].length >= 4 && A[p].every(r => r.length === A[p][0].length), `${k}.${p} 그림의 줄 길이`);
      let s = 0,
        n = 0;
      for (const r of A.eat0) for (const ch of r) if (A.pal[ch] && ch !== 'E') (s += lum(A.pal[ch])), n++;
      ok(n > 14 && s / n <= 75, `${k}: 평균 밝기 ${(s / n).toFixed(0)} (75 이하)`);
    }
    // 6. 손자국: 벽 모양의 토막 가운데 열에 넷. 끄면 없음
    const ruins = new Map(TR_RUIN.flatMap(L => L.map(s => [s.id, s])));
    TR_RUIN.forEach((L, i) => ok(L.some(s => TR_HAND[s.id]), `${i + 1}막에 손자국이 찍힐 벽이 없음`));
    for (const id in TR_HAND) {
      const s = ruins.get(id),
        [x, y] = TR_HAND[id];
      ok(s && x >= 0 && y >= 0 && x + TR_HANDS[0].length <= s.w && y + TR_HANDS.length <= s.h, `${id}: 손자국 자리 (${x},${y})`);
    }
    let walls = 0,
      hands = 0;
    for (let y = -60; y <= 60; y++)
      for (let x = -60; x <= 60; x++) {
        const o = obstAt(x, y),
          s = o && trRuinAt(0, x, y, o);
        if (!s || !TR_HAND[s.id]) continue;
        walls++;
        if (trHandAt(s, x, y)) hands++;
      }
    ok(hands / walls > 0.3 && hands / walls < 0.5, `손자국의 몫 ${((hands / walls) * 100).toFixed(0)}%`);
    meta.set.gore = 'off';
    let off = 0;
    for (let y = -60; y <= 60; y++) for (let x = -60; x <= 60; x++) if (trHandAt(TR_RUIN[0][0], x, y)) off++;
    ok(off === 0, '끄면 손자국이 없음');
    meta.set.gore = 'on';
    // 7. 파리: 4초가 지난 시체 위에만, 여덟 구까지
    start();
    for (let i = 0; i < 20; i++) kill(Object.assign(spawnEnemy('sikingyeon', G.P.x + (i % 10) * 20 - 90, G.P.y + (i > 9 ? 30 : -30), {novr: 1}), {elite: false}));
    let dots = 0;
    const fR = b.fillRect;
    const flies = () => {
      dots = 0;
      b.fillRect = () => dots++;
      feFlies(R(G.P.x - W / 2), R(G.P.y - H / 2));
      b.fillRect = fR;
      return dots;
    };
    ok(flies() === 0, '갓 쓰러진 시체에는 파리가 없음');
    G.time += 5;
    const n5 = flies();
    ok(n5 >= 8 && n5 <= 8 * 4, '파리의 수 ' + n5 + ' (여덟 구 × 넷까지)');
    LOW = true;
    ok(flies() === 0, '절약 모드에는 파리가 없음');
    LOW = false;
    // 새와 짐승이 있는 칸은 퇴마사가 칸을 넘을 때만 다시 찾는다(장면마다 찾으면 그만큼 느리고 쓰레기가 쌓인다)
    start();
    {
      const look = trSceneAt;
      let asked = 0;
      const frames = n => {
        asked = 0;
        for (let i = 0; i < n; i++) {
          G.time += 1 / 60;
          feDraw(R(G.P.x - W / 2), R(G.P.y - H / 2));
          drawCrows(R(G.P.x - W / 2), R(G.P.y - H / 2));
        }
        return asked;
      };
      trSceneAt = (...a) => (asked++, look(...a));
      frames(1);
      ok(frames(10) === 0, `가만히 있는데 칸을 ${asked}번 다시 찾음`);
      G.P.x += TR_CELL * 3;
      ok(frames(1) > 0, '칸을 넘으면 다시 찾음');
      G.stage = 6;
      ok(frames(1) > 0, '막이 바뀌면 다시 찾음');
      trSceneAt = look;
    }
    // 8. 게임 난수를 쓰지 않는다
    let calls = 0;
    const r0 = RNG;
    RNG = () => {
      calls++;
      return r0();
    };
    for (let i = 0; i < 40; i++) {
      G.P.x += 11;
      drawFallen(R(G.P.x - W / 2), R(G.P.y - H / 2));
      drawObstacles(R(G.P.x - W / 2), R(G.P.y - H / 2));
    }
    RNG = r0;
    ok(calls === 0, '게임 난수를 ' + calls + '번 씀');
  }
  if (fails.length) {
    console.log('FAIL feast\n  ' + [...new Set(fails)].slice(0, 40).join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS feast');
}
