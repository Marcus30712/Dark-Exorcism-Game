// v0.69 난이도별 강적의 새 기술 — 틀. 진짜 기술 대신 가짜 기술을 표에 넣어 차례 · 시계 · 뒷정리만 본다.
// 설계 docs/superpowers/specs/2026-12-27-difficulty-moves-design.md
meta.set.story = false;
fullOn = () => true;
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };
const has = typeof NEWM === 'object' && typeof nmHas === 'function';
ok(has, '표 NEWM과 nmHas가 있음');
if (has) {
  const log = [];
  const OLD = {...NEWM};
  const fake = (id, sec, f) => {
    NEWM[id] = [0, 1].map(i => ({n: '가짜' + i, d: '', sec, mv: 0, f: (e, P) => { log.push([id, i + 1, G.time]); if (f) f(e, P, i); }}));
    if (BOSS[id]) nmBosses();
  };
  const run = (diff, st, seed = 3) => {
    newGame('professor', null, 0, diff, 'normal', seed);
    G.queue.length = 0;
    show(null);
    G.stage = st;
    G.weapons.length = 0;
    recompute();
    G.enemies.length = 0;
    G.warns.length = 0;
    G.midDone = true;
    G.anomAt = 1e9;
    G.P.hp = G.P.maxHp = 1e9;
    log.length = 0;
  };
  const elite = (id, dx = 90) => {
    const e = spawnEnemy(id, G.P.x + dx, G.P.y);
    e.elite = true;
    e.hp = e.maxHp = 1e9;
    e.et = 2;
    e.spd = 0;
    return e;
  };
  const tick = (sec, each) => {
    for (let i = 0; i < sec * 60; i++) {
      G.P.iframe = 9;
      G.enemies = G.enemies.filter(q => q.elite || q.boss);
      if (modal) { G.queue.length = 0; show(null); }
      if (each) each(i);
      update(1 / 60);
    }
  };
  // ── 난이도마다 쓰는 수
  ok(!DIFFS.easy.fx['=M.moves'] && DIFFS.normal.fx['=M.moves'] === 1 && DIFFS.hard.fx['=M.moves'] === 2, '난이도 표: 쉬움 없음 · 보통 1 · 어려움 2');
  ok(DIFFS.hard.fx['=M.borrow'] === undefined, '어려움은 남의 기술을 빌리지 않음');
  fake('geolgwi', 1);
  fake('gaekgwi', 1);
  fake('yagwang', 1.2);
  fake('dokchief', 1.2);
  for (const [diff, n] of [['easy', 0], ['normal', 1], ['hard', 2]]) {
    // 첫째 엘리트: 2초 뒤 옛 공격, 그 뒤 3.5초마다 옛 → 새1 → 새2
    run(diff, 0);
    const old = ELITE1.geolgwi, seq = [];
    ELITE1.geolgwi = (a, b) => { seq.push(0); old(a, b); };
    const g = elite('geolgwi');
    const L0 = log.length;
    tick(2 + 3.5 * 5 + 0.3, () => { while (log.length > L0 + seq.filter(Boolean).length) seq.push(log[L0 + seq.filter(Boolean).length][1]); });
    while (log.length > L0 + seq.filter(Boolean).length) seq.push(log[L0 + seq.filter(Boolean).length][1]);
    ELITE1.geolgwi = old;
    const want = Array.from({length: 6}, (_, i) => i % (n + 1)).join('');
    ok(seq.join('') === want, `${diff} 첫째 엘리트의 차례 ${seq.join('')} (바람 ${want})`);
    ok(nmHas(g) === n, `${diff} nmHas = ${nmHas(g)}`);
    // 둘째 엘리트: 3초 뒤 처음, 그 뒤 4.5초마다
    run(diff, 0);
    const t0 = G.time;
    elite('gaekgwi');
    tick(3 + 4.5 * 3 + 0.3);
    ok(log.map(q => q[1]).join('') === (n === 0 ? '' : n === 1 ? '1111' : '1212'), `${diff} 둘째 엘리트의 차례 ${log.map(q => q[1]).join('')}`);
    if (n) ok(Math.abs(log[0][2] - t0 - 3) < 0.1 && Math.abs(log[1][2] - log[0][2] - 4.5) < 0.1, `${diff} 둘째 엘리트의 때 ${log.map(q => (q[2] - t0).toFixed(1))}`);
    // 보스: 제 표 + 새 기술. 첫째 새 기술로 열고, 한 모습 안에서는 다 써 볼 때까지 되풀이하지 않고, 새 기술 둘은 잇달아 나오지 않는다
    for (const [id, mid] of [['yagwang', true], ['dokchief', false]]) {
      run(diff, 0);
      spawnBoss(id, mid);
      const e = mid ? G.mid : G.boss;
      const own = Array.from({length: n}, (_, i) => `${id}_n${i + 1}`);
      ok(e.skills.join() === [...BOSS[id].skills, ...own].join(), `${diff} ${id} 기술 ${e.skills}`);
      e.hp = e.maxHp = 1e9;
      e.ults = [];
      const acts = [];
      let last = null;
      tick(mid ? 26 : 34, () => { if (e.act && e.act !== last) acts.push(e.act); last = e.act; });
      const M = e.skills.length;
      ok(acts.length >= M && (n ? acts[0] === own[0] : !acts.some(k => /_n\d$/.test(k))), `${diff} ${id} 첫째 새 기술로 연다: ${acts}`);
      if (n) ok(new Set(acts.slice(0, M)).size === M, `${diff} ${id} 다 써 볼 때까지 되풀이하지 않는다: ${acts}`);
      ok(!acts.some((k, i) => i && /_n\d$/.test(k) && /_n\d$/.test(acts[i - 1])), `${diff} ${id} 새 기술 둘이 잇달아 나오지 않는다: ${acts}`);
      // 변신한 뒤에도 새 기술은 남는다
      e.hp = e.maxHp * 0.45;
      tick(2.5);
      ok(e.p2 >= 1 && own.every(k => e.skills.includes(k)) && !e.skills.includes(BOSS[id].p2.drop ? BOSS[id].p2.drop[0] : '없음'), `${diff} ${id} 변신 뒤 ${e.skills}`);
    }
  }
  // 원정의 등급이 빌려 쓰는 것은 그대로
  {
    run('normal', 0);
    G.mods.borrow = 2;
    spawnBoss('dokchief', false);
    ok(G.boss.skills.length === BOSS.dokchief.skills.length + 3 && G.boss.skills.filter(k => BORROW.includes(k)).length === 2, '빌린 기술 둘 + 새 기술 하나 ' + G.boss.skills);
  }
  // ── 도구: 때 · 장면마다의 일 · 피해 · 물건 · 끌림 · 바람
  {
    run('normal', 0);
    const seen = {};
    fake('geolgwi', 2, (e, P) => {
      nmAt(e, 0.5, () => { seen.at = G.time; nmAt(e, 0.25, () => { seen.at2 = G.time; }); });
      nmRun(e, 0.2, 0.7, k => { seen.n = (seen.n || 0) + 1; seen.k = k; });
      nmC(e, P.x, P.y, 20, 1, {col: '#8a7a5a'});
      nmL(e, P.x - 50, P.y, 0, 100, 12, 1.2);
      nmBar(e, P.x, P.y - 3, Math.PI / 2, 80, 12, 1.2);
      nmFlood(e, [{x: P.x + 40, y: P.y, r: 20}], 1.4);
      nmRing(e, P.x + 200, P.y, 12, 60, 0, 0);
      nmZone(e, P.x + 300, P.y, 14, 2);
      nmZone(e, P.x + 340, P.y, 14, 2, {slow: 1});
      nmProp(e, 'bk_crate', P.x + 30, P.y, {sc: 2});
      nmPull(e, {x: P.x + 60, y: P.y}, 30, 1);
      nmWind(e, 20, 0, 1);
    });
    const e = elite('geolgwi');
    e.nk = 0;
    e.et = 1e9;
    const t0 = G.time;
    nmStart(e, NEWM.geolgwi[0]);
    const RD = bdmg() * 0.8, BD = (8 + act2S(3.5)) * G.mods.eBul;
    ok(G.warns.length === 4 && G.warns.every(w => w.own === 'geolgwi' && Math.abs(w.dmg - RD) < 1e-6), '엘리트의 예고: 그 엘리트 몫 · 성난 행동과 같은 피해 ' + G.warns.map(w => w.own + w.dmg));
    ok(G.warns.filter(w => w.kind === 'line').every(w => w.flat), '새 기술의 줄은 그려진 네모');
    const bar = G.warns.filter(w => w.kind === 'line')[1];
    ok(Math.abs(bar.x - G.P.x) < 1e-6 && Math.abs(bar.y - (G.P.y - 43)) < 1e-6, 'nmBar는 가운데를 잡는다');
    ok(G.ebul.length > 8 && G.ebul.length < 12 && G.ebul.every(b => b.own === 'geolgwi' && Math.abs(b.dmg - BD) < 1e-6), '탄은 그 엘리트 몫 · 기본 피해, 빈 쪽이 있음 ' + G.ebul.length);
    ok(G.ezones.length === 2 && G.ezones[0].dmg === 4 + G.stage * 2 && G.ezones[0].owner === e && G.ezones[1].slow === 1, '엘리트의 장판');
    ok(e.nmP && e.nmP.length === 1 && G.pull && G.pull.spd === 30 && G.wind && G.wind.x === 20, '물건 · 끌림 · 바람');
    const px = G.P.x;
    G.P.iframe = 9;
    update(1 / 60);
    ok(G.P.x > px + 0.5, '끌림과 바람이 퇴마사를 옮긴다');
    tick(1.1);
    ok(Math.abs(seen.at - t0 - 0.5) < 0.04 && Math.abs(seen.at2 - t0 - 0.75) < 0.05, `nmAt의 때 ${(seen.at - t0).toFixed(2)} · ${(seen.at2 - t0).toFixed(2)}`);
    ok(seen.n >= 28 && seen.n <= 33 && seen.k === 1, `nmRun ${seen.n}번 · 끝 ${seen.k}`);
    ok(!G.pull && !G.wind, '끌림과 바람은 정한 시간 뒤 멎는다');
    tick(1.2);
    ok(!e.nm && !(e.nmP && e.nmP.length), '끝나면 물건도 사라진다');
  }
  // 보스의 피해
  {
    run('normal', 0);
    fake('dokchief', 1, (e, P) => { nmC(e, P.x, P.y, 20, 1); nmZone(e, P.x + 200, P.y, 14, 2); nmShot(e, P.x + 300, P.y, 0, 60); });
    spawnBoss('dokchief', false);
    const e = G.boss;
    nmStart(e, NEWM.dokchief[0]);
    ok(Math.abs(G.warns[0].dmg - bdmg()) < 1e-6 && !G.warns[0].own && G.ezones[0].dmg === bkZoneDmg() && !G.ebul[0].own, '보스의 예고 · 장판 · 탄');
  }
  // ── 온 바닥 경고: 안전한 자리 안에서만 산다
  {
    run('normal', 0);
    const P = G.P, D = damagePlayer;
    let n = 0;
    damagePlayer = () => { n++; };
    const at = (dx, dy, o) => {
      n = 0;
      P.iframe = 0;
      const w = Object.assign({kind: 'flood', x: P.x, y: P.y, r: 200, safe: [{x: P.x + dx, y: P.y + dy, r: 20}, {x: P.x + 150, y: P.y, r: 20}], t: 0, max: 1, dmg: 10, col: '#ff7a1a'}, o);
      resolveWarn(w);
      return n;
    };
    ok(at(0, 0) === 1 - 1, '안전한 자리 한가운데');
    ok(at(18, 0) === 0 && at(0, 18) === 0, '안전한 자리의 안쪽 가장자리');
    ok(at(22, 0) === 1 && at(0, 22) === 1, '안전한 자리 밖');
    ok(at(150, 0) === 1, '두 곳 모두 멀면 맞는다');
    ok(at(60, 0, {x: P.x + 230, r: 200}) === 0 && at(60, 0, {x: P.x + 190, r: 200}) === 1, '정한 넓이 밖은 맞지 않는다');
    damagePlayer = D;
    G.warns.length = 0;
    warn({kind: 'flood', x: P.x, y: P.y, r: 200, safe: [{x: P.x, y: P.y, r: 20}], t: 0.5, dmg: 10});
    let err = '';
    try { for (let i = 0; i < 40; i++) { update(1 / 60); render(); } } catch (x) { err = x.message; }
    ok(!err && !G.warns.length, '온 바닥 경고를 그리고 끝냄 ' + err);
  }
  // ── 끊기: 쓰러짐 · 변신 · 필살기
  {
    const mess = (e, P) => {
      nmProp(e, 'bk_crate', P.x + 30, P.y);
      nmPull(e, {x: P.x + 60, y: P.y}, 30, 2);
      nmWind(e, 20, 0, 2);
      nmAt(e, 1, () => { late++; nmC(e, P.x, P.y, 20, 1); });
    };
    let late = 0;
    fake('geolgwi', 3, mess);
    fake('dokchief', 3, mess);
    const clean = (why, e) => ok(!(e.nmP && e.nmP.length) && !e.nm && !G.pull && !G.wind, `${why}: 물건 · 예약 · 끌림 · 바람이 남음 ${!!e.nm} ${JSON.stringify(G.pull && {spd: G.pull.spd})} ${JSON.stringify(G.wind && {x: G.wind.x})}`);
    run('hard', 0);
    let e = elite('geolgwi');
    nmStart(e, NEWM.geolgwi[0]);
    tick(0.3);
    hurt(e, 1e12, 0, 0, 0, true);
    tick(1.5);
    ok(e.dead && late === 0, '엘리트가 쓰러지면 예약한 공격이 나가지 않는다 ' + late);
    ok(!G.pull && !G.wind, '엘리트가 쓰러지면 끌림과 바람이 멎는다');
    run('hard', 0);
    spawnBoss('dokchief', false);
    e = G.boss;
    e.act = 'dokchief_n1';
    BSK.dokchief_n1.start(e);
    tick(0.3);
    ok(!!G.pull && !!e.nm, '기술이 도는 중');
    e.hp = e.maxHp * 0.69;
    G.enemies = [e];
    update(1 / 60);
    ok(!!G.morph, '변신을 시작함');
    clean('변신', e);
    tick(2);
    ok(late === 0, '변신 뒤에 앞 기술의 공격이 나가지 않는다');
    // 변신한 뒤: 새 모습의 기술부터, 그다음이 아직 제대로 못 보여 준 새 기술(일찍 끊긴 것 · 어려움의 둘째)
    const after = (cut, diff = 'hard') => {
      run(diff, 0);
      spawnBoss('dokchief', false);
      const b = G.boss, acts = [];
      let last = null;
      b.open = [];
      b.act = 'dokchief_n1';
      BSK.dokchief_n1.start(b);
      tick(cut);
      b.hp = b.maxHp * 0.69;
      b.ults = [];
      tick(20, () => { b.hp = b.maxHp * 0.6; if (b.p2 && b.act && b.act !== last) acts.push(b.act); last = b.act; });
      return [acts, b.def.p2.add];
    };
    let [A, add] = after(0.3, 'normal');
    ok(add.includes(A[0]) && A[1] === 'dokchief_n1', '일찍 끊긴 것을 곧 다시: ' + A);
    [A, add] = after(2.4, 'normal');
    ok(add.includes(A[0]) && A[1] !== 'dokchief_n1', '다 보여 준 것은 서둘러 다시 쓰지 않는다: ' + A);
    [A, add] = after(2.4);
    ok(add.includes(A[0]) && A[1] === 'dokchief_n2', '어려움의 둘째는 변신한 뒤에 꼭: ' + A);
    [A, add] = after(0.3);
    ok(add.includes(A[0]) && A[1] === 'dokchief_n1' && A[3] === 'dokchief_n2', '둘 다 못 보여 줬으면 하나씩 걸러서: ' + A);
    // 필살기는 하던 새 기술이 끝나기를 기다린다
    late = 0;
    run('hard', 0);
    spawnBoss('dokchief', false);
    e = G.boss;
    e.act = 'dokchief_n1';
    BSK.dokchief_n1.start(e);
    tick(0.3);
    e.hp = e.maxHp * 0.84;
    G.enemies = [e];
    update(1 / 60);
    ok(!e.ulting && e.act === 'dokchief_n1' && !!e.nm, '새 기술이 도는 동안 필살기가 끼어들지 않는다 ' + e.act);
    tick(2.8);
    ok(late === 1 && e.ulting && e.act !== 'dokchief_n1', `새 기술이 끝나면 곧바로 필살기 (${late}, ${e.act})`);
    clean('필살기', e);
    // 기다리는 데에는 한계가 있다: 체력이 더 줄거나 다음 변신이 가까우면 끊고 쓴다. 그때 온 바닥 경고도 거둔다
    const cutIn = (hp, more) => {
      late = 0;
      run('hard', 0);
      spawnBoss('dokchief', false);
      const b = G.boss;
      b.ults = more || [0.85, 0.6, 0.25];
      b.act = 'dokchief_n1';
      BSK.dokchief_n1.start(b);
      nmFlood(b, [{x: 0, y: 0, r: 20}], 2);
      tick(0.3);
      b.hp = b.maxHp * hp;
      G.enemies = [b];
      update(1 / 60);
      const r = [!!b.ulting, G.warns.some(w => w.kind === 'flood'), b.open.join()];
      if (b.ulting) clean('끊은 필살기 ' + hp, b);
      return r.join(' ');
    };
    ok(cutIn(0.82) === 'false true dokchief_n1', '체력 82%: 기다린다 ' + cutIn(0.82));
    ok(cutIn(0.79) === 'true false dokchief_n1', '체력 79%(다음 변신이 1할 앞): 끊고 쓴다. 끊긴 것은 다시 쓸 것에 남는다 ' + cutIn(0.79));
    ok(cutIn(0.94, [0.95, 0.85, 0.6, 0.25]) === 'true false dokchief_n1', '이 모습에서 쓸 필살기가 더 남았으면 기다리지 않는다 ' + cutIn(0.94, [0.95, 0.85, 0.6, 0.25]));
  }
  // 엘리트의 끌림이 보스의 끌림을 덮거나 지우지 않는다
  {
    run('hard', 0);
    fake('geolgwi', 1, e => nmPull(e, {x: 0, y: 0}, 99, 0.6));
    const e = elite('geolgwi'), boss = {x: G.P.x + 200, y: G.P.y, dead: false};
    G.pull = {src: boss, spd: 22};
    nmStart(e, NEWM.geolgwi[0]);
    ok(G.pull.spd === 22, '남의 끌림을 덮지 않는다');
    tick(1.3);
    ok(G.pull && G.pull.spd === 22, '남의 끌림을 지우지 않는다');
    G.pull = null;
  }
  // 두 마리의 같은 엘리트, 얼어붙은 엘리트
  {
    run('hard', 0);
    fake('gaekgwi', 2, (e, P) => nmProp(e, 'bk_crate', P.x + 30, P.y));
    const a = elite('gaekgwi', 90), b2 = elite('gaekgwi', -90);
    b2.nT = 9;
    tick(3.3);
    ok(a.nm && !b2.nm && a.nmP.length === 1 && !(b2.nmP && b2.nmP.length), '두 마리의 시계와 물건이 따로');
    run('hard', 0);
    const c = elite('gaekgwi');
    tick(2.5, () => { c.frz = 1; });
    ok(!log.length, '얼어 있는 동안 둘째 엘리트의 시계는 멎는다');
  }
  // 얼어붙으면 하던 기술도 멎고, 풀리면 이어진다(그동안 끌지도 않는다). 그 사이에 다음 차례가 겹쳐 나오지 않는다
  {
    run('hard', 0);
    let n = 0;
    fake('geolgwi', 3, (e, P) => { nmPull(e, {x: P.x + 60, y: P.y}, 30, 2); nmAt(e, 1, () => n++); });
    const e = elite('geolgwi'), t0 = G.time;
    e.nk = 0;
    e.et = 0;
    tick(0.4);
    ok(e.nm && G.pull, '기술이 시작됨');
    const at = e.nm.t;
    tick(1.5, () => { e.frz = 1; });
    ok(!n && Math.abs(e.nm.t - at) < 0.05 && !G.pull, `언 동안에는 이어지지 않는다 (${n}번, ${(e.nm.t - at).toFixed(2)}초, 끌림 ${!!G.pull})`);
    e.frz = 0;
    e.et = 0.1;
    tick(1);
    ok(n === 1, '풀리면 이어진다 ' + n);
    ok(log.length === 1, '하던 기술이 끝나기 전에 다음 차례가 나오지 않는다 ' + log.length);
  }
  // 제 행동을 하는 중에는 미룬다
  {
    run('hard', 0);
    fake('juktong', 1);
    const e = elite('juktong');
    let bad = 0;
    const f0 = NEWM.juktong.map(m => m.f);
    NEWM.juktong.forEach((m, i) => { m.f = (q, P) => { if (q.eact === 'open') bad++; f0[i](q, P); }; });
    e.sT = 2.7;
    tick(12);
    ok(log.length >= 2 && !bad, `상자를 여는 중에는 새 기술을 시작하지 않는다 (${log.length}번, ${bad})`);
  }
  for (const k in NEWM) delete NEWM[k];
  Object.assign(NEWM, OLD);
  // ── 여기부터는 진짜 기술
  // 성난 엘리트의 공격은 새 기술이 끝난 뒤로 미뤄진다(열 마리 모두, 두 기술 모두)
  {
    const inside = [];
    let shots = 0;
    for (const [st, s] of STAGES.slice(0, 10).entries())
      for (const i of [0, 1]) {
        run('hard', st);
        const id = s.elite2, e = elite(id), R = ELITE_RAGE[id], f0 = R.f;
        e.hp = e.maxHp * 0.4;
        e.revived = true;
        e.rage = true;
        e.rT = 0.5;
        R.f = (a, P) => { shots++; if (a.nm && a.nm.t < a.nm.sec - 0.05) inside.push(`${EN[id].n} 「${a.nm.m.n}」 ${a.nm.t.toFixed(2)}/${a.nm.sec}초`); f0(a, P); };
        nmGo(e, NEWM[id][i]);
        tick(6, () => { e.nT = 1e9; });
        R.f = f0;
      }
    ok(!inside.length && shots >= 20, `새 기술 도중에 성난 공격이 나감: ${inside} (공격 ${shots}번)`);
  }
  // 언 동안에는 첫째 엘리트도 새 기술을 시작하지 않는다(옛 공격은 앞 판처럼 나간다). 녹으면 곧바로
  {
    run('hard', 0);
    const e = elite('geolgwi'), old = ELITE1.geolgwi;
    let shots = 0;
    ELITE1.geolgwi = () => shots++;
    e.et = 0.2;
    tick(1, () => { e.frz = 1; });
    ok(shots === 1, '언 엘리트의 옛 공격은 앞 판과 같다 ' + shots);
    tick(4, () => { e.frz = 1; });
    ok(!e.nm && shots === 1, '언 엘리트가 새 기술을 시작함');
    e.frz = 0;
    tick(0.2);
    ok(e.nm && e.nm.m === NEWM.geolgwi[0], '녹으면 미룬 새 기술부터');
    ELITE1.geolgwi = old;
  }
  // 퇴마사를 따라오는 표시: 움직여도 번개 무늬가 장면마다 바뀌지 않는다
  {
    run('hard', 2);
    LOW = false;
    spawnBoss('gangcheol', false);
    const e = G.boss, seeds = new Set(), key = warnMat({col: '#8fe8ff', fx: 'bolt', r: 26, dmg: 1}), f0 = WDECO[key];
    e.x = G.P.x + 90;
    e.ults = [];
    e.act = 'gangcheol_n1';
    BSK[e.act].start(e);
    WDECO[key] = (w, q) => { if (w.follow) seeds.add(q.sd); f0(w, q); };
    for (let i = 0; i < 40; i++) { G.P.x += 1.1; G.P.iframe = 9; G.enemies = [e]; update(1 / 60); render(); }
    WDECO[key] = f0;
    ok(seeds.size === 1, `따라오는 표시의 무늬가 ${seeds.size}가지로 떨림`);
  }
}
console.log(fails.length ? 'FAIL new_moves_rules (' + fails.length + ')\n - ' + fails.join('\n - ') : 'PASS new_moves_rules');
process.exitCode = fails.length ? 1 : 0;
