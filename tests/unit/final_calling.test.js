// v0.52 마지막 전직 뼈대: 5차를 마친 퇴마사가 레벨 70에 한 번, 각성보다 먼저 · 기술은 완성된 채로(5단계) · 과업 · 안내서 · 상태창 · 발밑 고리
{
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
// @include tests/lib/final_norm.js
const FXT = JSON.parse(require('fs').readFileSync('tests/fixtures/final_rules.json', 'utf8'));
const PEOPLE = {
  professor: ['마이클 패러데이', '외젠 비도크'],
  doctor: ['조지프 리스터', '마티외 오르필라'],
  hunter: ['애니 오클리', '배스 리브스'],
  gravedigger: ['조지 워커', '존 그레이와 보비'],
  photographer: ['나다르', '에티엔 쥘 마레'],
  acrobat: ['샤를 블롱댕', '라모 사미']
};
const has = typeof FINAL_LV === 'number' && typeof queueFinal === 'function';
ok(has && FINAL_LV === 70, 'FINAL_LV = 70 · queueFinal');
for (const cid in PEOPLE)
  PEOPLE[cid].forEach((nm, b) => {
    const T = CHARS[cid].branches[b].tiers;
    ok(T.length === 6 && T[5].name === nm, `${cid} ${b}: 여섯째 칸 ${nm} (지금 ${T.length}칸 ${T[5] && T[5].name})`);
  });
ok(Object.keys(CHARS).every(c => c in PEOPLE), '모든 퇴마사가 표에 있음');
if (has) {
  const start = (cid, b, tier, lvl, mode = 'normal') => {
    newGame(cid, null, 0, 'normal', mode, 5);
    G.queue.length = 0;
    show(null);
    const P = G.P;
    P.hp = P.maxHp = 1e9;
    P.branch = b;
    P.tier = tier;
    P.lvl = lvl;
    P.xp = 0;
    P.next = xpNeed(lvl);
    return P;
  };
  const up = n => {
    for (let i = 0; i < n; i++) {
      G.P.xp = G.P.next;
      gainXp(0);
    }
  };
  const advN = () => G.queue.filter(q => q === 'adv').length;
  // 1) 때: 69 → 70에 전직 하나와 각성 하나, 전직이 먼저
  start('professor', 0, 5, 69);
  up(1);
  ok(advN() === 1 && G.queue.filter(q => q === 'awk').length === 1, '레벨 70: 전직 하나 · 각성 하나 ' + JSON.stringify(G.queue));
  ok(takeQueued() === 'adv' && takeQueued() === 'awk', '전직 창이 각성 창보다 먼저');
  // 69 → 72를 한꺼번에 넘어도 한 번만
  start('doctor', 1, 5, 69);
  G.P.xp = xpNeed(69) + xpNeed(70) + xpNeed(71);
  gainXp(0);
  ok(G.P.lvl >= 72 && advN() === 1, `한꺼번에 레벨 ${G.P.lvl}까지 올라도 전직은 한 번 ` + JSON.stringify(G.queue));
  // 5차 전에는 들지 않고, 뒤늦게 5차를 마치면 바로 든다
  start('hunter', 0, 4, 71);
  up(2);
  ok(advN() === 0, '5차를 마치기 전에는 뜨지 않음 ' + JSON.stringify(G.queue));
  grantTier(0);
  ok(G.P.tier === 5 && advN() === 1, '레벨 70을 넘겨 5차를 마치면 바로 대기열에 ' + JSON.stringify(G.queue));
  // 5차 · 레벨 69까지는 아무 일도 없음
  start('acrobat', 0, 5, 60);
  up(9);
  ok(G.P.lvl === 69 && advN() === 0, '레벨 69까지는 뜨지 않음');
  // 2) 창 · 3) 받는 것
  const toasts = [],
    t0 = toast;
  toast = m => toasts.push(String(m));
  for (const [cid, b, sk, ap] of FXT.tiers) {
    const P = start(cid, b, 5, 70),
      T = CHARS[cid].branches[b].tiers[5];
    if (!T) continue;
    const seen = [];
    const mk = document.createElement;
    document.createElement = t => {
      const e = mk(t);
      seen.push(e);
      return e;
    };
    openAdv();
    document.createElement = mk;
    const eye = $('#advEye').textContent,
      html = seen.map(e => e.innerHTML).join('\n');
    ok(modal === 'adv' && /70/.test(eye) && !/60|6차/.test(eye), `${T.name}: 창 맨 위 줄에 70 — ` + eye);
    ok(html.includes(T.who) && html.includes(T.name) && html.includes(WD[T.skill].name) && !/6차/.test(html), `${T.name}: 창에 소개 한 줄과 기술`);
    ok(advPick.length === 3, `${T.name}: 함께 받을 수련 셋`);
    ok(T.skill === sk && ffNorm(T.apply) === ap, `${T.name}: 기술 ${T.skill} · 보너스 ${ffNorm(T.apply)} / 조선판 ${sk} ${ap}`);
    const base = {...G.base},
      want = {...G.base};
    T.apply(want);
    show(null);
    grantTier(b);
    const w = G.weapons.find(x => x.id === sk);
    ok(P.tier === 6 && w && w.lv === 5 && WD[sk].max === 5, `${T.name}: 6번째 단계 · 기술 5단계 (지금 ${P.tier} · ${w && w.lv})`);
    ok(Object.keys(want).every(k => typeof want[k] !== 'number' || Math.abs(want[k] - G.base[k]) < 1e-9) && JSON.stringify(base) !== JSON.stringify(want), `${T.name}: 보너스가 붙음`);
    ok(advN() === 0, `${T.name}: 다시 대기열에 들지 않음`);
    ok(className() === T.name && playerLook() === T.look, `${T.name}: 이름과 차림이 바뀜`);
    let awk = false;
    for (let i = 0; i < 40 && !awk; i++) awk = awkOptions().some(o => o.id === sk);
    ok(awk, `${T.name}: 새 기술을 바로 각성할 수 있음`);
    // 다 자란 기술이라 레벨업 카드에는 「레벨 올리기」가 아니라 숙련으로 나온다
    ok(!genOptions().some(o => o.k === 'wup' && o.id === sk) && growOpts().some(o => o.k === 'mas' && o.id === sk), `${T.name}: 숙련으로 더 키울 수 있음`);
    up(15);
    ok(advN() === 0 && P.tier === 6, `${T.name}: 그 뒤로는 전직이 더 없음`);
    openStatus();
    const st = $('#stHead').innerHTML;
    ok(st.includes(T.name) && /마지막 전직/.test(st) && !/6차/.test(st), `${T.name}: 상태창에 「마지막 전직」`);
    stTab = 'w';
    G.weapons = CHARS[cid].branches[b].tiers.map(x => ({id: x.skill, lv: 5, evo: false, t: 1, on: false, pos: []}));
    renderStatus();
    ok(/직업 기술 <small>6\/6</.test($('#stBody').innerHTML), `${T.name}: 상태창의 직업 기술은 6/6 (지금 ${($('#stBody').innerHTML.match(/직업 기술 <small>[^<]*/) || [''])[0]})`);
    G.weapons = [w];
    show(null);
  }
  toast = t0;
  ok(toasts.filter(m => /마지막 전직 · /.test(m)).length === 12 && !toasts.some(m => /6차/.test(m)), '알림 「마지막 전직 · 이름」 ' + toasts.filter(m => /전직/.test(m)).slice(0, 2));
  // 4) 끝없는 밤으로 넘어가도 그대로 · 원정에서도 같은 규칙
  {
    const P = start('gravedigger', 1, 5, 70);
    grantTier(1);
    G.loop = 1;
    G.stage = -1;
    nextStage();
    ok(P.tier === 6 && G.weapons.some(w => w.id === 'vigildogs' && w.lv === 5), '끝없는 밤으로 넘어가도 마지막 전직이 남음');
    show(null);
    start('photographer', 0, 5, 69, 'rush');
    up(1);
    ok(advN() === 1, '원정에서도 레벨 70에 전직');
  }
  // 5) 과업 열둘
  const t6 = TASKS.filter(t => /^j_6b[01]_/.test(t.id));
  ok(t6.length === 12 && t6.every(t => t.need === 6 && t.rw && t.rw.coins === 300), '과업 열둘 · 필요 단계 6 · 300실링 (' + t6.length + ')');
  ok(t6.every(t => /마지막 전직/.test(t.d || t.desc || '') && !/6차/.test(JSON.stringify(t))), '과업 글에 「마지막 전직」 ' + JSON.stringify(t6[0] || null));
  for (const t of t6) {
    const sp = taskSpec(t);
    ok(sp && sp[0] === 'tier' && sp[3] === 5, '과업 휘장은 마지막 차림 ' + JSON.stringify(sp));
  }
  // 옛 저장(5차까지 마침): 새 과업이 저절로 이루어지지 않는다
  {
    G = null;
    meta.stats.br0_professor = 5;
    const t = t6.find(x => x.id === 'j_6b0_professor');
    ok(t && V(t.key) === 5 && V(t.key) < t.need, '5차까지 한 옛 저장에서는 아직 못 이룸');
    meta.stats.br0_professor = 6;
    ok(t && V(t.key) >= t.need, '마지막 전직을 하면 이룸');
    delete meta.stats.br0_professor;
  }
  // 6) 안내서
  openHelp('title');
  helpTab = 'class';
  renderHelp();
  const hh = $('#helpBody').innerHTML;
  for (const cid in PEOPLE)
    for (const br of CHARS[cid].branches) {
      const T = br.tiers[5];
      if (!T) continue;
      ok(T.who && T.who.length > 10 && hh.includes(T.who), `안내서에 ${T.name} 소개`);
      ok(Array.isArray(T.src) && T.src.length > 0 && T.src.every(u => /^https:\/\//.test(u) && hh.includes(`href="${u}"`)), `안내서에 ${T.name} 출처`);
    }
  ok((hh.match(/<a href="https/g) || []).length === (hh.match(/<a href="https[^>]*target="_blank" rel="noopener"/g) || []).length, '출처는 새 창으로 열림');
  ok(/Lv 70 마이클 패러데이/.test(hh) && !/Lv 60/.test(hh), '안내서의 레벨은 60이 아니라 70');
  ok(/마지막 전직/.test(hh) && !/전직은 5차까지 있다/.test(hh), '전직 규칙에 마지막 전직');
  ok(/실제로 살았던 인물이지만, 기술과 차림은 새로 지어낸 것/.test(hh), '기술과 차림은 지어낸 것이라고 밝힘');
  helpTab = 'basic';
  renderHelp();
  ok(/레벨 10·20·30·40·50/.test($('#helpBody').innerHTML) && /70/.test($('#helpBody').innerHTML), '처음이라면: 레벨 70도 적음');
  show(null);
  // 7) 발밑 고리
  if (typeof drawFinalRing === 'function') {
    let n = 0;
    const dr = drawFinalRing;
    drawFinalRing = function () {
      n++;
      return dr.apply(this, arguments);
    };
    start('professor', 0, 6, 71);
    render();
    const n6 = n;
    n = 0;
    start('professor', 0, 5, 71);
    render();
    drawFinalRing = dr;
    ok(n6 === 1 && n === 0, `발밑 고리: 마지막 전직 ${n6}번 · 5차 ${n}번`);
  } else ok(false, 'drawFinalRing 없음');
  // 8) 체험판은 제3막에서 끝나므로 닿지 않는다(레벨 70 규칙을 따로 막는 코드는 없다)
  ok(TRIAL_END === 2, '체험판의 끝은 제3막');
}
if (fails.length) {
  console.log('FAIL final_calling (' + fails.length + ')\n  ' + fails.slice(0, 40).join('\n  '));
  process.exitCode = 1;
} else console.log('PASS final_calling');
}
