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
  meta.set.hit = h0;
  if (fails.length) {
    console.log('FAIL hit_feel\n  ' + fails.join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS hit_feel');
}
