// v0.60 「혼이 찍힌 건판」: 괴물이 쓰러질 때 표의 확률대로 넋이 찍혀 싸운다(v0.48~v0.59에는 이름이 어긋나 아무 일도 하지 않았다)
{
  const fails = [],
    ok = (c, m) => c || fails.push(m);
  const fresh = (id, lv) => {
    newGame('photographer', null, 0, 'normal', 'normal', 5);
    G.queue.length = 0;
    show(null);
    G.weapons.length = 0;
    if (id) {
      addWeapon(id);
      G.weapons[0].lv = lv;
    }
    recompute();
    const P = G.P;
    P.maxHp = P.hp = 1e9;
    P.next = 1e12;
    Object.assign(G, {anomAt: 1e9, midDone: true, st: 30});
  };
  const step = () => {
    update(1 / 60);
    G.queue.length = 0;
    if (modal) show(null);
  };
  // 괴물 n마리를 쓰러뜨리며 생긴 넋을 센다
  const souls = n => {
    let k = 0,
      one = null;
    step();
    for (let i = 0; i < n; i++) {
      const e = spawnEnemy(STAGES[0].early[i % 2], G.P.x + 60, G.P.y),
        s0 = new Set(G.spirits);
      hurt(e, 1e9, 0);
      for (const s of G.spirits)
        if (!s0.has(s)) {
          k++;
          one = one || {...s}; // 생긴 그 순간의 값
        }
      if (i % 5 === 0) step();
    }
    return [k / n, one];
  };
  for (const [lv, ch, dmg, life] of [[1, 0.08, 18, 5], [3, 0.12, 24, 5], [5, 0.16, 30, 8]]) {
    fresh('soulplate', lv);
    const [r, s] = souls(700);
    ok(Math.abs(r - ch) < 0.045, `${lv}단계: 찍힐 확률 ${(r * 100).toFixed(1)}% (표는 ${ch * 100}%)`);
    if (s) ok(Math.abs(s.dmg - dmg * G.P.might) < 1e-6 && Math.abs(s.life - life * G.P.dur) < 0.2 && s.own === 'temp', `${lv}단계: 넋의 세기 ${s.dmg} · 머무는 때 ${s.life}`);
  }
  // 넋이 준 피해는 제 이름으로 적힌다
  fresh('soulplate', 5);
  souls(60);
  const big = spawnEnemy(STAGES[0].early[0], G.P.x + 20, G.P.y);
  big.hp = big.maxHp = 1e7;
  for (let i = 0; i < 180; i++) step();
  const D = G.rs.dmg || {};
  ok((D.soulplate || 0) > 0, '넋의 피해가 「혼이 찍힌 건판」의 이름으로 적히지 않음 ' + JSON.stringify(Object.keys(D)));
  // 기술이 없으면 생기지 않고, 새 판에 남지 않는다
  fresh(null);
  ok(souls(200)[0] === 0, '기술이 없는데 넋이 생김');
  // 같은 고장이 또 없는지: 판의 상태 G에 적기만 하고 아무 데서도 읽지 않는 이름
  const src = require('fs').readFileSync(process.argv[2], 'utf8').replace(/\/\/[^\n]*/g, ''),
    W = new Set(),
    R = new Set();
  for (const m of src.matchAll(/\bG\.([A-Za-z_]\w*)(\s*(?:=(?!=)|\+=|-=|\+\+|--))?/g)) (m[2] ? W : R).add(m[1]);
  const idle = [...W].filter(k => !R.has(k) && k !== 'lab');
  ok(!idle.length, '적기만 하고 읽지 않는 이름: ' + idle.join(' '));
  if (fails.length) {
    console.log('FAIL soul_plate (' + fails.length + ')\n  ' + fails.join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS soul_plate');
}
