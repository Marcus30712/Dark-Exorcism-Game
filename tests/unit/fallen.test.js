// v0.54 쓰러진 괴물의 시체: 자리·남는 시간·한도·남기는 것. 보이기만 하고 규칙에 영향이 없다
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const start = (st = 0) => {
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
  const put = (k, dx, dy, o = {}) => Object.assign(spawnEnemy(k, G.P.x + dx, G.P.y + dy, {novr: 1}), {elite: false}, o);
  if (typeof trFall !== 'function' || typeof TR_LEAVE !== 'object') fails.push('시체를 남기는 trFall·TR_LEAVE가 없음');
  else {
    // 1. 쓰러진 자리에 남고, 보통 16초 · 엘리트 40초 · 중간 보스는 막이 끝날 때까지
    start();
    const e = put('dokkaebi', 60, 20, {vx: -3});
    kill(e);
    ok(G.fallen.length === 1 && G.fallen[0].x === e.x && G.fallen[0].y === e.y, '쓰러진 자리에 하나');
    ok(G.fallen[0].flip === true, '왼쪽을 보던 괴물은 뒤집힌 그림');
    G.time += 15.8;
    drawFallen(0, 0);
    ok(G.fallen.length === 1, '16초까지 남음');
    G.time += 0.4;
    drawFallen(0, 0);
    ok(G.fallen.length === 0, '16초 뒤 사라짐');
    const el = put('heukho', 60, 0, {elite: true});
    kill(el);
    G.time += 39.8;
    drawFallen(0, 0);
    ok(G.fallen.length === 1, '엘리트는 40초까지');
    G.time += 0.4;
    drawFallen(0, 0);
    ok(G.fallen.length === 0, '엘리트도 40초 뒤 사라짐');
    start();
    spawnBoss(STAGES[0].mid, true);
    const m = G.mid;
    kill(m);
    G.time += 300;
    drawFallen(0, 0);
    ok(G.fallen.some(q => q.e.kind === STAGES[0].mid), '중간 보스는 막이 끝날 때까지 남음');
    // 2. 분신·나무통은 남기지 않는다. 막 보스가 쓰러지면 함께 스러지는 무리도 남는다
    start();
    kill(put('dokkaebi', 50, 0, {clone: true}));
    ok(G.fallen.length === 0, '분신은 남기지 않음');
    spawnPot();
    kill(G.enemies.find(q => q.prop));
    ok(G.fallen.length === 0, '나무통은 남기지 않음');
    put('dokkaebi', 80, 0);
    put('dokkaebi', -80, 0);
    spawnBoss(STAGES[0].boss, false);
    kill(G.boss);
    ok(G.fallen.length === 3, '막 보스와 함께 쓰러진 무리도 남음: ' + G.fallen.length);
    // 3. 한도 90(절약 14·8초), 아홉 칸 안에 새로 쓰러지면 먼저 것을 지움
    start();
    for (let i = 0; i < 130; i++) kill(put('dokkaebi', (i % 13) * 16 - 100, Math.floor(i / 13) * 16 - 80));
    ok(G.fallen.length === 90, '한도 90: ' + G.fallen.length);
    G.fallen.length = 0;
    kill(put('dokkaebi', 30, 0));
    kill(put('dokkaebi', 35, 2));
    ok(G.fallen.length === 1 && Math.abs(G.fallen[0].x - G.P.x - 35) < 0.01, '가까운 자리는 새 것만 남김: ' + G.fallen.length);
    G.fallen.length = 0;
    LOW = true;
    for (let i = 0; i < 40; i++) kill(put('dokkaebi', (i % 10) * 20 - 100, Math.floor(i / 10) * 20 - 40));
    ok(G.fallen.length === 14 && G.fallen[13].life === 8, '절약 모드 14구·8초: ' + G.fallen.length);
    LOW = false;
    // 4. 모든 괴물에게 남기는 것이 있다
    const HOW = new Set(['side', 'flat', 'sprawl', 'cloth', 'robe', 'scorch', 'ash', 'wax', 'log', 'doll', 'tuft', 'stone', 'planks']);
    for (const id in EN) {
      if (!ESPR[id]) continue;
      const L = trLeaveOf(id);
      ok(L && HOW.has(L[0]), `${EN[id].n}(${id}) 남기는 법이 없음`);
      const g = trFallArt(id);
      const n = g.o.m.filter(Boolean).length + g.u.m.filter(Boolean).length;
      ok(n > 6 || ['side', 'flat', 'sprawl', 'stone'].includes(L[0]), `${EN[id].n} 남긴 그림이 비었음(${n})`);
    }
    // 유령은 피가 없고, 아이 모습은 시체도 피도 없다
    for (const id of ['changgwi', 'songaksi', 'dalgyal', 'mongdal', 'jibak', 'gaekgwi', 'yeogwi', 'gwihwa']) {
      const g = trFallArt(id);
      ok(!g.u.m.some(c => TR_BLOOD.has(c)), `${EN[id].n}(유령)이 피를 흘림`);
      ok(!['side', 'flat', 'sprawl'].includes(trLeaveOf(id)[0]), `${EN[id].n}(유령)이 몸을 남김`);
    }
    for (const id of ['taejagwi', 'juknyeo', 'gomsaekki', 'yeommae']) {
      const g = trFallArt(id);
      ok(!['side', 'flat', 'sprawl'].includes(trLeaveOf(id)[0]) && !g.u.m.some(c => TR_BLOOD.has(c)), `${EN[id].n}(아이 모습)이 시체나 피를 남김`);
    }
    // 능력치는 졸개 그대로이고 그림만 바꿔 부르는 것: 산의 왕의 트롤은 트롤로 눕고, 백작의 흙 상자는 판자와 흙만 남긴다
    start();
    const tk = EN.dokkaebi ? 'dokkaebi' : Object.keys(EN)[0];
    kill(put(tk, 60, 0));
    kill(put(tk, 90, 0, {spr: 'bk_troll'}));
    kill(put('kkeomeok', 120, 0));
    kill(put('kkeomeok', 150, 0, {spr: 'bk_box', box: 1}));
    const im = G.fallen.map(q => trFallImg({...q, flip: false}));
    ok(trFallSrc(G.fallen[1].e) === ESPR.bk_troll && im[0] !== im[1], '트롤은 트롤 그림으로 눕는다(같은 종류의 다른 시체와 섞이지 않음)');
    ok(im[2] !== im[3] && trLeaveOf('kkeomeok', 'bk_box')[0] === 'planks', '흙 상자는 판자와 흙을 남긴다: ' + trLeaveOf('kkeomeok', 'bk_box')[0]);
    ok(trFallArt('kkeomeok', ESPR.bk_box, 'bk_box').o.m.some(Boolean), '판자 그림이 비었음');
    // 보스는 마지막 모습으로 남는다
    start();
    for (const [p2, want] of [[0, 'p1'], [1, 'p2'], [2, 'p3']]) {
      const src = trFallSrc({kind: 'dokchief', boss: true, p2});
      ok(src === BIG.dokchief[want][0], `하이드 씨 ${p2}단계의 시체 그림`);
    }
    // 5. 다음 막·숨은 막·새 판에서 비운다
    kill(put('dokkaebi', 60, 0));
    nextStage();
    G.queue.length = 0;
    show(null);
    ok(G.fallen.length === 0, '다음 막에서 비움');
    kill(put('dokkaebi', 60, 0));
    hidClear();
    ok(G.fallen.length === 0, '숨은 막에서 비움');
    kill(put('dokkaebi', 60, 0));
    start();
    ok(G.fallen.length === 0, '새 판에서 비움');
    // 6. 설정을 끄면 남기지 않고, 이미 남은 것도 그리지 않는다
    kill(put('dokkaebi', 60, 0));
    meta.set.gore = 'off';
    let drew = 0;
    const dI = b.drawImage;
    b.drawImage = () => drew++;
    drawFallen(0, 0);
    b.drawImage = dI;
    ok(drew === 0, '끄면 그리지 않음');
    kill(put('dokkaebi', 90, 0));
    ok(G.fallen.length === 1, '끄면 새로 남기지 않음');
    meta.set.gore = 'on';
    meta.set.vfx = 'off';
    kill(put('dokkaebi', 120, 0));
    ok(G.fallen.length === 1, '분위기 효과를 끄면 남기지 않음');
    meta.set.vfx = 'on';
    // 7. 시체의 배율은 산 괴물과 같다(2배 크기 설정)
    for (const ent of [1, 2]) {
      start();
      meta.set.ent = ent;
      resize();
      const q = put('dokkaebi', 20, 0);
      const esc = q.sc * entK(q);
      kill(q);
      trFallImg(G.fallen[0]); // 처음 만들 때 그림을 옮겨 그리는 것은 세지 않는다
      const rec = [];
      b.drawImage = (...a) => rec.push(a);
      drawFallen(R(G.P.x - W / 2), R(G.P.y - H / 2));
      b.drawImage = dI;
      const im = trFallImg(G.fallen[0]),
        mine = rec.filter(a => a[0] === im); // v0.55 웅덩이와 튄 피도 함께 그린다
      ok(mine.length === 1 && Math.abs(mine[0][3] - im.width * esc) < 1.01, `크기 ${ent}배 설정에서 시체 배율 ${mine[0] && mine[0][3] / im.width} (산 괴물 ${esc})`);
    }
    meta.set.ent = 1;
    resize();
    // 8. 켜고 끈 판이 똑같이 흐른다(게임 난수를 쓰지 않음)
    const digest = gore => {
      G = null;
      newGame('professor', null, 0, 'normal', 'normal', 4242);
      meta.set.gore = gore;
      meta.set.story = false;
      G.queue.length = 0;
      show(null);
      let n = 0;
      const g0 = RNG;
      RNG = () => {
        n++;
        return g0();
      };
      for (let i = 0; i < 60 * 40; i++) {
        G.P.hp = G.P.maxHp;
        keys.ArrowRight = (i >> 7) & 1;
        keys.ArrowLeft = !((i >> 7) & 1);
        update(1 / 60);
        if (modal) {
          G.queue.length = 0;
          show(null);
        }
        if (i % 4 === 0) render();
      }
      keys.ArrowRight = keys.ArrowLeft = 0;
      return JSON.stringify([n, G.kills, Math.round(G.P.x * 1000), G.enemies.length, Math.round(G.P.xp * 1000), G.gems.length]);
    };
    const A = digest('on');
    for (const lv of ['off', 'max']) {
      const B = digest(lv);
      ok(A === B, `보통과 ${lv === 'off' ? '끔' : '진하게'}이 다르게 흐름: ${A} / ${B}`);
    }
    ok(JSON.parse(A)[1] > 20, '견줄 만큼 쓰러뜨렸나: ' + A);
    meta.set.gore = 'on';
  }
  if (fails.length) {
    console.log('FAIL fallen\n  ' + fails.slice(0, 30).join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS fallen');
}
