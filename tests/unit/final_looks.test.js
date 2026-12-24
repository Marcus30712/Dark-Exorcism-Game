// v0.52 마지막 전직의 그림: 열두 사람의 몸(26×28)과 싸움터의 80% 그림 · 걷기·숨쉬기·기울기 · 공격 모션의 팔 · 기술 아이콘 · 따라다니는 이와 장판 재질
{
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
const PEOPLE = [];
for (const cid in CHARS) for (const br of CHARS[cid].branches) if (br.tiers[5]) PEOPLE.push([cid, br.tiers[5]]);
ok(PEOPLE.length === 12, '열두 사람 (' + PEOPLE.length + ')');
const ink = g => g.join('').replace(/\./g, '').length;
const hx = c => EX_PAL[c] || PAL[c] || '';
const seen = new Map(),
  small = new Map();
for (const [cid, t] of PEOPLE) {
  const L = t.look,
    n = t.name;
  ok(L.b === cid && L.n === 6 && !!L.fl && typeof FL_ART === 'object' && !!FL_ART[L.fl], `${n}: 그림 이름표 ${L.fl}`);
  if (typeof FL_ART !== 'object' || !FL_ART[L.fl]) continue;
  ok(/^#[0-9a-f]{6}$/.test(L.A) && /^#[0-9a-f]{6}$/.test(L.sk), `${n}: 소매와 살빛`);
  const g = charGrid(L),
    k = g.join('|');
  ok(g.length === 28 && g.every(r => r.length === 26), `${n}: 26×28칸`);
  ok(!seen.has(k), `${n}: ${seen.get(k)}와 같은 그림`);
  seen.set(k, n);
  ok(ink(g) > 230, `${n}: 칠한 칸 ${ink(g)}`);
  // 얼굴: 두 눈이 제자리에 있고, 사람의 살빛이 보인다
  ok(['#1a1418', '#0c0a0e'].includes(hx(g[8][12])) && ['#1a1418', '#0c0a0e'].includes(hx(g[8][15])), `${n}: 두 눈`);
  ok(g.slice(7, 12).some(r => [...r].some(c => hx(c) === L.sk)), `${n}: 얼굴 살빛`);
  // 싸움터의 그림
  const F = heroFrames(L);
  ok(Math.abs(F.stand.hgt / charSpr(L).hgt - 0.8) < 0.03, `${n}: 싸움터에서는 80%`);
  const S = exFrames(L, true),
    sk = S.stand.join('|');
  ok(!small.has(sk), `${n}: 작은 그림이 ${small.get(sk)}와 같음`);
  small.set(sk, n);
  ok(new Set(S.walk.map(f => f.join('|'))).size >= 3, `${n}: 걷기 장면`);
  ok(['breathe', 'leanF', 'leanB'].every(q => S[q].join('|') !== sk), `${n}: 숨쉬기·기울기`);
  // 공격 모션: 든 물건과 앞팔이 빠지고, 소매와 손의 색이 그 사람의 것
  const bare = charGrid({...L, item: 'none', noarm: 1, bare: 0});
  ok(ink(bare) < ink(g) - 8, `${n}: 공격할 때 든 물건이 빠짐 ${ink(g)} → ${ink(bare)}`);
  const at = (G0, x, y) => hx(G0[y][x]);
  ok(![16, 17].some(y => [19, 20].some(x => at(bare, x, y) === L.sk)), `${n}: 앞손 자리가 빔`);
  ok(hmSleeve(L)[2] === L.sk, `${n}: 움직이는 손의 살빛 ${hmSleeve(L)[2]} / ${L.sk}`);
}
// 어두운 밤바닥에서도 보이게: 칠한 칸의 절반 이상이 바닥(#1c1a24쯤)보다 뚜렷이 밝다
const lum = h => {
  const n = parseInt(h.slice(1), 16);
  return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11;
};
for (const [, t] of PEOPLE) {
  const g = charGrid(t.look);
  let n = 0,
    v = 0;
  for (const r of g) for (const c of r) if (c !== '.') { n++; const h = hx(c); if (h && lum(h) > 62) v++; }
  ok(v / n > 0.5, `${t.name}: 어둠 속에서 보이는 칸 ${Math.round((v / n) * 100)}%`);
}
// 십자가 꼴이 없음: 둘레보다 뚜렷이 밝은 한 색이 세로 3칸 넘게 · 가로 3칸으로 만나고 네 귀가 다른 색인 모양을 찾는다
{
  const cross = (g, w, h, get) => {
    const out = [];
    for (let y = 1; y < h - 2; y++)
      for (let x = 1; x < w - 1; x++) {
        const c = get(x, y);
        if (!c || lum(c) < 150) continue;
        const same = (a, d) => get(x + a, y + d) === c;
        if (same(-1, 0) && same(1, 0) && same(0, -1) && same(0, 1) && same(0, 2) && [[-1, -1], [1, -1], [-1, 1], [1, 1], [-1, 2], [1, 2]].every(([a, d]) => { const q = get(x + a, y + d); return !q || lum(q) < lum(c) - 60; })) out.push(x + ',' + y);
      }
    return out;
  };
  for (const [, t] of PEOPLE) {
    const g = charGrid(t.look),
      f = cross(g, 26, 28, (x, y) => (g[y] && g[y][x] && g[y][x] !== '.' ? hx(g[y][x]) : ''));
    ok(!f.length, `${t.name}: 십자가처럼 보이는 자리 ${f}`);
  }
  for (const [, t] of PEOPLE)
    if (SKART[t.skill]) {
      const a = skGrid(t.skill),
        f = cross(a, 24, 24, (x, y) => a.m[y * 24 + x] || '');
      ok(!f.length, `${WD[t.skill].name} 아이콘: 십자가처럼 보이는 자리 ${f}`);
    }
}
// 아이콘 열둘
{
  const keys = new Set();
  for (const [, t] of PEOPLE) {
    ok(typeof SKART[t.skill] === 'function', `아이콘 없음 ${WD[t.skill] && WD[t.skill].name}`);
    if (typeof SKART[t.skill] !== 'function') continue;
    const a = skGrid(t.skill),
      n = a.m.filter(Boolean).length;
    ok(n > 110 && n < 520, `${WD[t.skill].name} 아이콘 칠한 칸 ${n}`);
    keys.add(a.m.join());
  }
  ok(keys.size === 12, '아이콘이 서로 다름 ' + keys.size);
}
// 기술마다 공격 모션이 있거나 「쓰는 순간이 없음」 표에 있다. 손에 드는 물건의 그림도 있다
for (const [, t] of PEOPLE) {
  const on = HM_TAB[t.skill],
    off = HM_NONE.has(t.skill);
  ok(!!on !== off, `${WD[t.skill].name}: 모션 표 하나에만 있음`);
  if (on) ok(HM_POSE[on[0]] && (on[0] === 'push' || !!HM_ART[on[1]]), `${WD[t.skill].name}: 동작 ${on}`);
}
// 따라다니는 이의 그림 · 구덩이 재질
ok(typeof LOOK.spirit.posse === 'function' && typeof LOOK.spirit.vigildogs === 'function', '추격대와 보비의 그림');
ok(zoneMat({src: 'sinkhole'}) === 'sinkhole' && !!ZMAT.sinkhole && typeof ZDECO.sinkhole === 'function', '꺼지는 땅의 재질');
// 효과 그림은 모두 그리는 함수가 있다
{
  const FXS = ['cage', 'spy', 'strike', 'mist', 'tube', 'shatter', 'coinshot', 'gallop', 'watchman', 'photo', 'aim', 'rope', 'spray', 'knives'];
  ok(typeof FLK === 'object' && FXS.every(k => typeof FLK[k] === 'function'), 'FLK 그림 ' + FXS.filter(k => typeof FLK !== 'object' || typeof FLK[k] !== 'function'));
  ok(typeof FINAL_FX === 'object', 'FINAL_FX');
  // 열두 기술을 쓰며 장면을 그려도 오류가 없다(보통·절약 모드)
  for (const low of [false, true])
    for (const [cid, t] of PEOPLE) {
      newGame(cid, null, 0, 'normal', 'normal', 4);
      G.queue.length = 0;
      show(null);
      const P = G.P,
        l0 = LOW;
      P.hp = P.maxHp = 1e9;
      P.branch = CHARS[cid].branches.findIndex(b => b.tiers[5] === t);
      P.tier = 6;
      G.weapons.length = 0;
      addWeapon(t.skill, 5);
      recompute();
      for (let i = 0; i < 12; i++) {
        const e = spawnEnemy(curStg().early[0], P.x + 30 + i * 6, P.y + (i % 3) * 8);
        e.hp = e.maxHp = 1e6;
      }
      const kinds = new Set();
      let err = '';
      try {
        LOW = low;
        for (let i = 0; i < 600; i++) {
          G.queue.length = 0;
          P.xp = 0;
          if (i === 120) P.hp = P.maxHp * 0.1;
          update(1 / 60);
          for (const f of G.fx) kinds.add(f.t);
          if (i % 4 === 0) render();
        }
      } catch (e) {
        err = e.message + ' ' + (e.stack || '').split('\n')[1];
      } finally {
        LOW = l0;
      }
      ok(!err, `${WD[t.skill].name}${low ? '(절약)' : ''}: 그리는 중 오류 ${err}`);
    }
}
if (fails.length) {
  console.log('FAIL final_looks (' + fails.length + ')\n  ' + fails.slice(0, 40).join('\n  '));
  process.exitCode = 1;
} else console.log('PASS final_looks');
}
