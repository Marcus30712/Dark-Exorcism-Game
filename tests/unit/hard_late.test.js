// v0.72 어려움은 본편 제4막부터 한 단계 더 맵다(사용자 승인). 설계 docs/superpowers/specs/2026-12-27-hard-late-design.md
//   ① 받는 피해 +25% → +100%  ② 막 보스가 모습을 바꿀 때마다 엘리트를 하나 불러낸다
//   쉬움 · 보통, 제1~3막, 원정, 끝없는 밤, 숨은 막은 앞 판 그대로다
meta.set.story = false;
fullOn = () => true;
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };
const near1 = (a, b2) => Math.abs(a - b2) < 1e-6;

const open = (diff, st, mode = 'normal', o = {}) => {
  newGame('professor', null, 0, diff, mode, 5);
  G.queue.length = 0;
  show(null);
  G.stage = st;
  G.loop = o.loop || 0;
  G.weapons.length = 0;
  G.enemies.length = G.warns.length = G.ebul.length = G.ezones.length = 0;
  Object.assign(G, {midDone: true, anomAt: 1e9, evAt: undefined, shrineN: 9, shrine: null, ps: null});
  if (o.hid) G.hid = {k: 'x', done: null};
  return G.P;
};

// ── ① 한 대에 잃는 체력
{
  const hit = (diff, st, mode, o) => {
    const P = open(diff, st, mode, o);
    P.maxHp = P.hp = 1e6;
    P.armor = P.dmgRed = P.iframe = 0;
    const h = P.hp;
    damagePlayer(1000);
    G.hid = null;
    return (h - P.hp) / 1000;
  };
  for (let st = 0; st < 10; st++) {
    ok(near1(hit('easy', st), 0.7), `쉬움 제${st + 1}막 ${hit('easy', st)} (0.7)`);
    ok(near1(hit('normal', st), 1), `보통 제${st + 1}막 ${hit('normal', st)} (1)`);
    const want = st < 3 ? 1.25 : 2;
    ok(near1(hit('hard', st), want), `어려움 제${st + 1}막 ${hit('hard', st)} (${want})`);
    ok(near1(hit('hard', st, 'rush'), 1.25), `어려움 원정 ${st + 1} ${hit('hard', st, 'rush')} (1.25)`);
    ok(near1(hit('hard', st, 'normal', {loop: 1}), 1.25), `어려움 끝없는 밤 제${st + 1}막 ${hit('hard', st, 'normal', {loop: 1})} (1.25)`); // 바퀴마다 겹치는 ×1.3은 여기서 걸지 않았다
  }
  ok(near1(hit('hard', 5, 'normal', {hid: 1}), 1.25), `어려움 숨은 막 ${hit('hard', 5, 'normal', {hid: 1})} (1.25)`);
}

// ── ② 막 보스의 변신
{
  const step = n => {
    for (let i = 0; i < n; i++) {
      G.P.hp = G.P.maxHp = 1e7;
      G.P.iframe = 9;
      G.spawnT = 9;
      update(1 / 60);
      if (modal) { G.queue.length = 0; show(null); }
    }
  };
  const live = () => G.enemies.filter(e => e.elite && !e.dead);
  const said = [], toast0 = toast; // 뜬 알림을 모두 모은다(어떤 엘리트는 오자마자 제 안내를 띄운다)
  toast = (t, c) => { said.push(t); toast0(t, c); };
  // 체력을 h로 낮추고 변신이 끝날 때까지, 그 뒤 sec초를 더 본다. 늘어난 엘리트를 돌려준다
  const morph = (e, h, sec = 4) => {
    const had = new Set(live());
    said.length = 0;
    e.ults = [];
    e.hp = e.maxHp * h;
    for (let i = 0; i < 30 && !G.morph; i++) step(1);
    const on = !!G.morph, during = live().filter(q => !had.has(q)).length;
    for (let i = 0; i < 200 && G.morph; i++) { e.hp = e.maxHp * h; step(1); }
    let first = null;
    for (let i = 0; i < 60 * sec; i++) {
      e.hp = e.maxHp * h;
      step(1);
      if (first === null && live().some(q => !had.has(q))) first = i / 60;
    }
    return {on, during, L: live().filter(q => !had.has(q)), first};
  };
  const boss = (diff, st, mid, mode, o) => {
    open(diff, st, mode, o);
    spawnBoss(mid ? STAGES[st].mid : STAGES[st].boss, !!mid);
    const e = mid ? G.mid : G.boss;
    for (const q of G.enemies) if (q !== e) q.dead = true; // 어려움의 중간 보스가 데려온 엘리트는 치운다
    G.enemies = [e];
    return e;
  };
  for (let st = 0; st < 10; st++) {
    const e = boss('hard', st), a = morph(e, 0.69);
    ok(a.on, `어려움 제${st + 1}막 보스가 변신하지 않음(시험이 잘못됨)`);
    const want = st < 3 ? 0 : 1;
    ok(a.L.length === want, `어려움 제${st + 1}막 첫 변신: 부른 엘리트 ${a.L.length} (${want})`);
    ok(a.during === 0, `어려움 제${st + 1}막: 변신하는 동안 이미 나와 배너를 덮음`);
    if (want && a.L.length) {
      ok(STAGES[st].elite === a.L[0].kind || STAGES[st].elite2 === a.L[0].kind, `제${st + 1}막의 엘리트가 아님 ${a.L[0].kind}`);
      ok(a.first >= 1.5 && a.first <= 3, `제${st + 1}막: 변신이 끝나고 ${a.first}초 뒤에 옴(1.5~3초: 보스의 말이 끝난 뒤)`);
      ok(said.some(t => t.includes(EN[a.L[0].kind].n) && t.includes(EN[e.bossKind].n) && /불러냈다/.test(t)), `제${st + 1}막 알림 「${said.join(' / ')}」`);
    }
    for (const q of live()) q.dead = true;
    const c = morph(e, 0.39);
    ok(c.on && c.L.length === want, `어려움 제${st + 1}막 둘째 변신: 부른 엘리트 ${c.L.length} (${want})`);
  }
  // 단숨에 두 번 변신해도 하나씩, 모두 둘
  { const e = boss('hard', 5), a = morph(e, 0.3, 7); ok(e.p2 === 2 && a.L.length === 2, `단숨에 두 번 변신: 모습 ${e.p2} · 엘리트 ${a.L.length} (2)`); }
  // 필살기 도중에는 미룬다(그 이름을 덮지 않고, 가장 위험한 때에 겹치지 않게). 끝나면 온다
  {
    const e = boss('hard', 5);
    e.ults = [];
    e.hp = e.maxHp * 0.69;
    for (let i = 0; i < 200 && !(e.p2 === 1 && !G.morph); i++) step(1);
    e.ults = [0.69];
    let ult = 0, bad = 0, after = 0;
    for (let i = 0; i < 60 * 14 && !after; i++) {
      e.hp = e.maxHp * 0.69;
      step(1);
      if (e.ulting) { ult++; if (live().length) bad++; }
      else if (live().length) after = i / 60;
    }
    ok(ult > 60 && !bad && after > ult / 60, `필살기 ${(ult / 60).toFixed(1)}초 · 그동안 온 엘리트 ${bad} · 온 때 ${after}초`);
  }
  // 부르기 전에 쓰러지면 오지 않는다
  {
    const e = boss('hard', 5);
    e.ults = [];
    e.hp = e.maxHp * 0.69;
    for (let i = 0; i < 200 && !(e.p2 === 1 && !G.morph); i++) step(1);
    const n0 = live().length;
    kill(e);
    step(240);
    ok(e.p2 === 1 && live().length === n0, `쓰러진 보스가 엘리트를 부름 ${live().length - n0}`);
  }
  // 그대로인 것들
  for (const [who, ...A] of [['쉬움', 'easy', 5], ['보통', 'normal', 5], ['보통 제10막', 'normal', 9], ['어려움 중간 보스', 'hard', 5, 1], ['어려움 원정', 'hard', 5, 0, 'rush'], ['어려움 끝없는 밤', 'hard', 5, 0, 'normal', {loop: 1}]]) {
    const a = morph(boss(...A), A[2] ? 0.49 : 0.69);
    ok(a.on, who + ': 변신하지 않음(시험이 잘못됨)');
    ok(!a.L.length, `${who}: 엘리트를 부름 ${a.L.length}`);
  }
  toast = toast0;
}

// ── 화면의 글: 난이도 설명과 안내서
{
  const d = DIFFS.hard.d;
  ok(/제4막부터/.test(d) && /\+100%/.test(d), '어려움의 설명에 제4막부터 +100%라는 말이 없음');
  ok(/변신할 때마다 엘리트/.test(d), '어려움의 설명에 막 보스가 엘리트를 부른다는 말이 없음');
  ok(d.length <= 133, `어려움의 설명이 ${d.length}자: v0.70(133자)보다 길면 시작 화면의 몇 크기에서 설명이 통째로 숨는다`);
  ok(!/제4막/.test(DIFFS.easy.d + DIFFS.normal.d), '쉬움이나 보통의 설명에 제4막 이야기가 있음');
  helpTab = 'rule';
  renderHelp();
  const h = $('#helpBody').innerHTML;
  ok(/제4막부터/.test(h) && /원정과 끝없는 밤/.test(h), '안내서(난이도·타로·불운)에 제4막부터와 그대로인 곳이 없음');
  ok(/중간 보스도 필살기를 쓰고/.test(h), '설명에서 뺀 중간 보스 이야기가 안내서에도 없음');
}
console.log(fails.length ? 'FAIL hard_late (' + fails.length + ')\n - ' + fails.slice(0, 40).join('\n - ') : 'PASS hard_late');
process.exitCode = fails.length ? 1 : 0;
