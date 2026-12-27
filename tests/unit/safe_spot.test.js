// v0.69 「안전한 자리로 피하라」는 필살기에서 그 자리에 서면 정말 맞지 않는다.
// 줄 경고는 네모로 그리는데 맞는 범위는 양 끝이 둥글어서, 넓은 띠의 둥근 끝이 안전한 칸을 통째로 덮고 있었다(v0.28~v0.68).
meta.set.story = false;
fullOn = () => true;
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };
const fight = (id, mid, st, seed) => {
  newGame('professor', null, 0, 'normal', 'normal', seed);
  G.queue.length = 0;
  show(null);
  G.stage = st;
  G.weapons.length = 0;
  recompute();
  for (let i = 0; i < 30; i++) update(1 / 60);
  G.enemies.length = 0;
  G.midDone = true;
  spawnBoss(id, mid);
  const e = mid ? G.mid : G.boss;
  e.hp = e.maxHp = 1e9;
  e.ults = [];
  G.P.maxHp = G.P.hp = 1e9;
  return e;
};
// ① 진짜 판: 안내대로 안전한 자리 한가운데 서 있는 사람은 맞지 않는다
{
  // 높이와 너비가 같은 옆 띠 둘, 그 끝 사이의 한가운데가 안전한 자리다
  const band = w => w.kind === 'line' && w.dmg && w.w > 60;
  const hole = () => {
    const S = G.warns.filter(band);
    for (const p of S)
      for (const q of S) {
        if (p === q || Math.abs(p.y - q.y) > 0.01 || Math.abs(p.w - q.w) > 0.01) continue;
        const xs = [p, q].flatMap(w => [w.x, w.x + Math.cos(w.a) * w.len]).sort((a, b) => a - b);
        return [(xs[1] + xs[2]) / 2, p.y];
      }
    return null;
  };
  for (const [id, mid, st, sk] of [['eoduk', false, 4, 'eternalSleep'], ['geuseunde', false, 9, 'foreverNight'], ['bulgae', true, 7, 'eclipse']]) {
    let hits = 0, spots = 0;
    for (let seed = 1; seed <= 3; seed++) {
      const e = fight(id, mid, st, seed), P = G.P, D = damagePlayer, seen = new Set();
      e.act = sk;
      BSK[sk].start(e);
      const RW = resolveWarn;
      let mine = false; // 같은 필살기의 다른 공격(엇갈린 박쥐)은 세지 않는다
      resolveWarn = w => { mine = band(w); RW(w); mine = false; };
      damagePlayer = () => { if (mine) hits++; };
      for (let f = 0; f < 60 * 16 && e.act === sk; f++) {
        G.enemies = G.enemies.filter(q => q === e);
        Object.assign(e, {dmg: 0, x: P.x + 150, y: P.y - 120});
        P.iframe = 0;
        if (modal) { G.queue.length = 0; show(null); }
        const q = hole();
        if (q) {
          P.x = q[0];
          P.y = q[1] + 3;
          seen.add(q.map(Math.round).join());
        }
        G.ebul.length = 0;
        update(1 / 60);
      }
      damagePlayer = D;
      resolveWarn = RW;
      spots += seen.size;
    }
    ok(spots >= 3, `${sk} 안전한 자리를 찾지 못함 (${spots})`);
    ok(hits === 0, `${EN[id].n} 「${BSK[sk].label}」: 안전한 자리 ${spots}곳의 한가운데 섰는데 ${hits}대 맞음`);
  }
}
// ② 그려진 띠 밖(몸 5칸을 셈에 넣음)인데 맞는 칸이 없다. 띠 안에서는 그대로 맞는다
{
  const R = 5;
  const drawn = (w, x, y, r) => {
    const c = Math.cos(w.a), s = Math.sin(w.a), dx = x - w.x, dy = y - w.y, u = dx * c + dy * s, v = dy * c - dx * s;
    return Math.hypot(Math.max(0, -u, u - w.len), Math.max(0, Math.abs(v) - w.w / 2)) < r;
  };
  const struck = (L, x, y) => {
    const P = G.P, D = damagePlayer;
    let n = 0;
    damagePlayer = () => { n++; };
    P.x = x;
    P.y = y + 3; // 줄은 발에서 3칸 위를 잰다
    P.iframe = 0;
    for (const w of L) resolveWarn(Object.assign({}, w, {on2: null}));
    damagePlayer = D;
    return n > 0;
  };
  for (const [id, mid, st, sk] of [['eoduk', false, 4, 'eternalSleep'], ['geuseunde', false, 9, 'foreverNight'], ['bulgae', true, 7, 'eclipse'], ['samdu', false, 7, 'fourWings'], ['jigwi', true, 8, 'burntRoom'], ['jiha', false, 6, 'mountainKneel']]) {
    const e = fight(id, mid, st, 5), P = G.P, px = P.x, py = P.y;
    e.x = px + 90;
    e.y = py - 60;
    e.act = sk;
    BSK[sk].start(e);
    G.warns.length = 0;
    for (let f = 0; f < 200 && !G.warns.some(w => w.kind === 'line' && w.w >= 40); f++) BSK[sk].tick(e, 1 / 60);
    const L = G.warns.filter(w => w.kind === 'line' && w.dmg && w.w >= 40);
    ok(L.length >= 3, `${sk} 넓은 띠가 없음 (${L.length})`);
    let out = 0, bad = 0, inside = 0, miss = 0;
    for (let x = px - 148; x <= px + 148; x += 8)
      for (let y = py - 96; y <= py + 96; y += 8) {
        const hit = struck(L, x, y);
        if (!L.some(w => drawn(w, x, y, R))) {
          out++;
          if (hit) bad++;
        } else if (L.some(w => drawn(w, x, y, 0.01))) {
          inside++;
          if (!hit) miss++;
        }
      }
    P.x = px;
    P.y = py;
    ok(bad === 0, `「${BSK[sk].label}」: 그려진 띠 밖 ${out}칸 가운데 ${bad}칸에서 맞음`);
    ok(inside > 50 && miss === 0, `「${BSK[sk].label}」: 띠 안 ${inside}칸 가운데 ${miss}칸에서 맞지 않음`);
  }
}
// ③ 다른 줄은 지금 규칙 그대로다: 끝에서 너비의 절반까지 둥글게 맞는다(조선퇴마록과 같음)
{
  fight('dokchief', false, 0, 3);
  const P = G.P, D = damagePlayer;
  let n = 0;
  damagePlayer = () => { n++; };
  const at = (dx, dy) => {
    G.warns.length = 0;
    n = 0;
    P.iframe = 0;
    bkLine(P.x - 100 - dx, P.y - 3 - dy, 0, 100, 40, 0.1, 10, '#fff');
    resolveWarn(G.warns[0]);
    return n;
  };
  ok(at(20, 0) === 1, '표시 없는 줄: 끝에서 20칸 밖은 맞는다(반지름 20 + 몸 5)');
  ok(at(26, 0) === 0, '표시 없는 줄: 끝에서 26칸 밖은 맞지 않는다');
  ok(at(-50, 24) === 1 && at(-50, 26) === 0, '표시 없는 줄: 옆은 너비의 절반 + 몸');
  damagePlayer = D;
}
console.log(fails.length ? 'FAIL safe_spot (' + fails.length + ')\n - ' + fails.join('\n - ') : 'PASS safe_spot');
process.exitCode = fails.length ? 1 : 0;
