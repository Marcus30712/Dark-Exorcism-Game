// v0.69 새 기술이 정말 「더해졌는가」: 실제 길이의 싸움을 끝까지 돌려 본다.
//  ① 난이도가 약속한 수(보통 하나 · 어려움 둘)를 정말 보게 된다  ② 그 때문에 한 싸움에서 보는 기술의 가짓수가 앞 판보다 줄지 않는다
//  ③ 필살기는 앞 판과 똑같이 저마다 한 번씩 나온다(아주 빨리 쓰러뜨려도, 원정에서도)  ④ 변신한 직후에는 그 모습의 기술부터, 새 기술 둘은 잇달아 나오지 않는다
// 처음 만든 대로는 필살기와 변신이 새 기술을 끊어 어려움의 둘째 기술을 못 보고 끝나는 판이 많았고, 그것을 고치니 이번에는 옛 기술이 밀려나고 필살기가 두 번 나오거나 빠졌다.
// 싸움의 길이는 보통에서 잰 중앙값(엘리트 17초 · 중간 보스 23초 · 막 보스 45초)과 어려움의 체력 1.35배. 기술이 걸리는 시간의 6할을 넘겨 이어지면 「보았다」로 센다
meta.set.story = false;
fullOn = () => true;
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };
const act = STAGES.slice(0, 10), line = [], HAS = typeof NEWM === 'object', isNew = k => /_n\d$/.test(k);
/* o = {id, st, kind, diff, sec('cap' = 피해 상한만큼 빨리), seed, mode, ult(원정의 상급), moves} → {새 기술마다 본 수, 쓴 기술의 차례} */
const fight = o => {
  newGame('professor', null, 0, o.diff, o.mode || 'normal', o.seed * 7 + o.st);
  G.queue.length = 0;
  show(null);
  G.stage = o.st;
  G.weapons.length = 0;
  recompute();
  if (o.moves !== undefined) G.mods.moves = o.moves;
  for (let i = 0; i < 20; i++) update(1 / 60);
  G.enemies.length = 0;
  G.midDone = true;
  const P = G.P;
  let e;
  if (o.kind === '엘리트') {
    e = spawnEnemy(o.id, P.x + 90, P.y);
    e.elite = true;
    e.et = 2;
  } else {
    spawnBoss(o.id, o.kind === '중간 보스' && o.mode !== 'rush');
    e = G.mid || G.boss;
    if (o.ult) e.ults.unshift(0.85);
  }
  e.maxHp = 1e9;
  const D = damagePlayer, seen = new Map(), log = [];
  damagePlayer = () => {};
  let hp = 1, cur = null;
  for (let f = 0; f < 60 * 120 && hp > 0.002; f++) {
    P.hp = P.maxHp = 1e9;
    G.enemies = G.enemies.filter(q => q === e);
    if (modal) { G.queue.length = 0; show(null); }
    if (!G.morph) hp -= Math.min(o.sec === 'cap' ? 9 : 1 / o.sec, e.boss ? bossCap(e) : 9) / 60;
    e.hp = e.maxHp * hp;
    P.x += Math.cos(f / 47) * 0.9;
    P.y += Math.sin(f / 61) * 0.9;
    update(1 / 60);
    if (e.nm) seen.set(e.nm, e.nm.t / e.nm.sec);
    if ((cur && cur.k) !== e.act || (cur && cur.p !== (e.p2 || 0))) {
      cur = e.act ? {k: e.act, u: !!e.ulting, p: e.p2 || 0, t: 0} : null;
      if (cur) log.push(cur);
    }
    if (cur) cur.t += 1 / 60;
  }
  damagePlayer = D;
  return {got: HAS && NEWM[o.id] ? NEWM[o.id].map(m => [...seen].filter(([n, k]) => n.m === m && k >= 0.6).length) : [0, 0], log, def: e.def};
};
const ults = r => r.log.filter(q => q.u).map(q => q.k + q.p).join();
// ── ① ② ④
// 앞 판(v0.68)에서 이 시험의 같은 싸움으로 잰 가짓수(필살기는 빼고 0.5초 넘게 이어진 것)
const OLD = {'normal 중간 보스': 4.05, 'normal 막 보스': 4.65, 'hard 중간 보스': 4.3, 'hard 막 보스': 6.5};
for (const [diff, n, ...T] of [['normal', 1, 17, 23, 45], ['hard', 2, 23, 31, 60]])
  for (const [j, kind] of ['엘리트', '중간 보스', '막 보스'].entries()) {
    const sec = T[j], miss = {};
    let all = 0, times = 0, kinds = 0, fights = 0, none = 0;
    act.forEach((s, st) => {
      for (const id of [[s.elite, s.elite2], [s.mid], [s.boss]][j]) for (let seed = 1; seed <= 4; seed++) {
        const r = fight({id, st, kind, diff, sec, seed}), who = `${diff} ${EN[id].n}`;
        for (let i = 0; i < n; i++) {
          all++;
          times += r.got[i];
          if (!r.got[i]) miss[`${EN[id].n} 「${HAS ? NEWM[id][i].n : i}」`] = (miss[`${EN[id].n} 「${HAS ? NEWM[id][i].n : i}」`] || 0) + 1;
        }
        if (n < 2) ok(!r.got[1], `${who}: 어려움의 기술이 나옴`);
        if (!j) continue;
        const L = r.log.filter(q => !q.u), S = L.filter(q => q.t > 0.5), F = [r.def.skills, r.def.p2 && r.def.p2.add, r.def.p3 && r.def.p3.add];
        fights++;
        kinds += new Set(S.map(q => q.k)).size;
        if (!S.some(q => !q.p && F[0].includes(q.k))) none++;
        for (const p of [1, 2]) { const a = L.find(q => q.p === p); if (a && F[p]) ok(F[p].includes(a.k), `${who}: 변신한 뒤 첫 기술이 그 모습의 것이 아님 ${a.k}`); }
        r.log.forEach((q, i) => i && ok(!(isNew(q.k) && isNew(r.log[i - 1].k) && q.k !== r.log[i - 1].k), `${who}: 새 기술 둘이 잇달아 나옴`));
      }
    });
    const lost = Object.values(miss).reduce((a, b) => a + b, 0), tag = `${diff} ${kind}`;
    line.push(`${tag} ${sec}초: 본 것 ${(100 - (100 * lost) / all).toFixed(0)}% · 기술마다 ${(times / all).toFixed(1)}번` + (j ? ` · 가짓수 ${(kinds / fights).toFixed(2)} (앞 판 ${OLD[tag]}) · 처음 모습의 옛 기술이 없던 싸움 ${none}/${fights}` : ''));
    ok(lost <= all * 0.05, `${tag} ${sec}초: 약속한 새 기술 ${all}개 가운데 ${lost}개를 못 보고 끝남 ${JSON.stringify(miss)}`);
    ok(Object.values(miss).every(k => k < 4), `${tag}: 네 판 모두 못 본 기술이 있음`);
    if (j) ok(kinds / fights >= OLD[tag], `${tag}: 한 싸움에 보는 기술 ${(kinds / fights).toFixed(2)}가지 (앞 판 ${OLD[tag]}가지보다 적음)`);
  }
// ── ③ 필살기: 새 기술이 없는 같은 싸움과 이름도 차례도 같다
{
  let n = 0, bad = {};
  const same = (o, tag) => {
    const a = ults(fight({...o, moves: 0})), b2 = ults(fight(o));
    n++;
    if (a !== b2) (bad[tag] = bad[tag] || []).push(`${EN[o.id].n} ${a} → ${b2}`);
  };
  act.forEach((s, st) => {
    for (const diff of ['normal', 'hard']) {
      for (const sec of ['cap', 20, 30, 45]) for (const [kind, id] of [['중간 보스', s.mid], ['막 보스', s.boss]]) for (const seed of [1, 2]) same({id, st, kind, diff, sec, seed}, `${diff} ${kind} ${sec}`);
      for (const sec of ['cap', 20, 40]) for (const ult of [0, 1]) same({id: s.mid, st, kind: '중간 보스', diff, sec, seed: 1, mode: 'rush', ult}, `${diff} 원정의 중간 보스 ${sec}${ult ? ' 상급' : ''}`);
    }
  });
  line.push(`필살기: 싸움 ${n}판`);
  for (const k in bad) ok(false, `필살기가 앞 판과 다름 · ${k}: ${bad[k].length}판. ${bad[k].slice(0, 2).join(' / ')}`);
}
if (process.env.SHOW) console.log(line.join('\n'));
console.log(fails.length ? 'FAIL new_moves_seen (' + fails.length + ')\n - ' + [...new Set(fails)].slice(0, 40).map(f => f.slice(0, 500)).join('\n - ') : 'PASS new_moves_seen');
process.exitCode = fails.length ? 1 : 0;
