// v0.55 피와 이야기가 정말 화면에 그려지는지: 조각 함수가 아니라 render()를 불러 본다.
// (규칙과 목록만 보는 blood·feast·torn은 그리는 줄을 지워도 통과한다. 여기서 잡는다)
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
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
    CUR_SRC = null;
    HSRC = null;
  };
  const put = (k, dx, dy, o = {}) => Object.assign(spawnEnemy(k, G.P.x + dx, G.P.y + dy, {novr: 1}), {elite: false}, o);
  const dI = b.drawImage,
    fR = b.fillRect;
  /* 한 장면을 그리며 쓴 그림과 색을 모은다. 땅 조각을 다 굽고(한 장면에 둘씩) 그림을 다 만든 뒤에 모아, 굽느라 부른 것은 뺀다 */
  const shot = () => {
    for (let i = 0, made = -1; i < 60 && made !== VFXS.made; i++) {
      made = VFXS.made;
      render();
    }
    const im = [],
      col = {};
    b.drawImage = (...a) => im.push(a);
    b.fillRect = () => (col[b.fillStyle] = (col[b.fillStyle] || 0) + 1);
    render();
    b.drawImage = dI;
    b.fillRect = fR;
    return {im, col, set: new Set(im.map(a => a[0]))};
  };
  const from = (S, map, re) => [...map.entries()].filter(([k, c]) => (!re || re.test(k)) && S.set.has(c)).length;

  // 1. 젖은 피와 시체, 「진하게」의 부서진 몸
  start();
  kill(put('sikingyeon', 60, 0));
  G.time += 0.5;
  let S = shot();
  const WETP = /^p\d,\d,[0-3],/, // 웅덩이의 마른 그림은 4, 부채꼴의 마른 그림은 2
    WETS = /^s\d+,\d,\d,[01],/;
  ok(from(S, BL_IMG, WETP) === 1 && from(S, BL_IMG, WETS) === 1, `젖은 웅덩이 ${from(S, BL_IMG, WETP)}, 부채꼴 ${from(S, BL_IMG, WETS)}`);
  ok(from(S, TR_FIMG) === 1 && from(S, TR_FIMG, /!/) === 0, '시체 하나, 부서지지 않은 그림');
  meta.set.gore = 'max';
  S = shot();
  ok(from(S, TR_FIMG, /!/) === 1, '「진하게」에서 부서진 그림이 그려지지 않음');
  meta.set.gore = 'off';
  S = shot();
  ok(from(S, BL_IMG) === 0 && from(S, TR_FIMG) === 0, '끄면 피와 시체가 그려지지 않음');
  meta.set.gore = 'on';

  // 2. 마르며 땅에: 이미 구운 조각에 그 자리에서 그린다
  start();
  shot();
  kill(put('sikingyeon', 40, 0));
  G.time += 0.5;
  const E = VFX_CH,
    marks = [];
  b.drawImage = (...a) => marks.push(a);
  blTick();
  b.drawImage = dI;
  const L = [...G.blood.entries()].filter(([k]) => VFXS.chunks.has(k)).flatMap(([k, q]) => q.big.map(s => [k.split(':').map(Number), s]));
  ok(L.length >= 2 && L.every(([[, ix, iy], s]) => marks.some(a => a[0] === s.im && a[1] === s.x - ix * E && a[2] === s.y - iy * E)), `구운 땅에 그린 자국 ${marks.length} / ${L.length}`);

  // 3. 숯의 불씨, 4초 뒤의 파리
  start();
  CUR_SRC = 'congreve';
  kill(put('sikingyeon', 60, 0));
  CUR_SRC = null;
  G.time += 0.4;
  let glow = 0;
  for (let i = 0; i < 12; i++) {
    G.time += 0.05;
    S = shot();
    glow += (S.col['#e07a28'] || 0) + (S.col['#a83a18'] || 0);
  }
  ok(glow > 5, '숯의 불씨 ' + glow);
  start();
  kill(put('sikingyeon', 60, 0));
  ok(!shot().col['#8c8f7c'], '갓 쓰러진 시체에는 파리가 없음');
  G.time += 5;
  ok(shot().col['#8c8f7c'] >= 2, '파리가 그려지지 않음');

  // 4. 뜯는 짐승과 뜯긴 사체
  start();
  let spot = null;
  for (let y = -20; y <= 20 && !spot; y++)
    for (let x = -20; x <= 20 && !spot; x++) {
      const q = trSceneAt(2, x, y);
      if (q && q.fed && TR_FEED[q.s.id].at && TR_FEED[q.s.id].gash) spot = [x, y];
    }
  const beast = feAt(2, ...spot).sort((p, q) => q.x - p.x)[0];
  G.P.x = beast.x + 110;
  G.P.y = beast.y;
  trReset();
  for (let i = 0; i < 30; i++) render(); // 땅 조각은 한 장면에 둘씩 굽는다
  S = shot();
  ok(from(S, FE_IMG) >= 1, '뜯는 짐승이 그려지지 않음');
  const baked = [];
  b.drawImage = (...a) => baked.push(a[0]);
  trReset();
  for (let i = 0; i < 30; i++) render();
  b.drawImage = dI;
  ok([...TR_IMG.entries()].some(([k, c]) => /\+$/.test(k) && baked.includes(c)), '뜯긴 사체가 땅에 구워지지 않음');

  // 5. 옷에 묻은 피
  start();
  const clean = shot().set;
  G.gory = 80;
  const worn = shot().set,
    fresh = [...worn].filter(c => !clean.has(c));
  ok(fresh.length === 1 && [...clean].filter(c => !worn.has(c)).length === 1, `옷에 피가 묻은 그림 ${fresh.length}`);

  // 6. 물건과 벽에 튄 피, 벽의 손자국
  const place = f => {
    for (let ty = 3; ty < 90; ty++)
      for (let tx = 3; tx < 90; tx++) {
        const o = obstAt(tx, ty),
          s = o && trRuinAt(2, tx, ty, o);
        if (o && f(s, tx, ty)) return {o, s, k: tx + ':' + ty};
      }
  };
  for (const [name, f] of [['벽', (s, x, y) => s && !trHandAt(s, x, y)], ['바위', s => !s], ['손자국', (s, x, y) => s && trHandAt(s, x, y)]]) {
    start();
    const p = place(f);
    ok(p, name + ' 자리');
    if (!p) continue;
    G.P.x = p.o.x + 60;
    G.P.y = p.o.y + 20;
    const hue = blHue(TRB),
      dots = q => (q.col[hue.f] || 0) + (q.col[hue.m] || 0),
      A = shot();
    if (name === '손자국') {
      ok(from(A, TR_IMG, /\*h$/) >= 1, '손자국이 찍힌 벽이 그려지지 않음');
      continue;
    }
    G.splat[p.k] = {n: 3, bl: TRB};
    const B = shot();
    if (name === '벽') ok(from(B, TR_IMG, /\*3#/) === from(A, TR_IMG, /\*3#/) + 1, '피가 튄 벽이 그려지지 않음');
    else ok(dots(B) >= dots(A) + 15, `물건에 튄 피 ${dots(B) - dots(A)}점`);
  }
  meta.set.gore = 'on';
  if (fails.length) {
    console.log('FAIL gore_draw\n  ' + [...new Set(fails)].slice(0, 40).join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS gore_draw');
}
