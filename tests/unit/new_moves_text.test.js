// v0.69 새 기술의 글과 소리: 난이도 설명 · 도감의 두 줄 · 안내서 · 원정 카드 · 미리 만드는 소리
// 설계 docs/superpowers/specs/2026-12-27-difficulty-moves-design.md 「화면의 글」
meta.set.story = false;
fullOn = () => true;
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };
const T9 = typeof NEWM === 'object' ? NEWM : {};
const foes = STAGES.flatMap(s => [s.elite, s.elite2, s.mid, s.boss]);
// ── 난이도 설명
ok(/하나씩/.test(DIFFS.normal.d) && /기술/.test(DIFFS.normal.d), '보통의 설명에 기술이 하나씩 는다는 말이 없음');
ok(/둘씩/.test(DIFFS.hard.d), '어려움의 설명에 기술이 둘씩 는다는 말이 없음');
ok(!/빌려/.test(DIFFS.hard.d) && !DIFFS.hard.fx['=M.borrow'], '어려움이 아직 남의 기술을 빌린다고 적힘');
ok(DIFFS.normal.d.length <= DIFFS.easy.d.length && DIFFS.hard.d.length <= DIFFS.easy.d.length + 30, `설명이 길어짐 ${DIFFS.easy.d.length} · ${DIFFS.normal.d.length} · ${DIFFS.hard.d.length}`);
// ── 이름과 한 줄
for (const id of foes)
  for (const m of T9[id] || [{n: '', d: ''}]) {
    ok(m.n && m.n.length <= 11, `${id} 이름이 비거나 김 「${m.n}」`);
    ok(m.d && m.d.length <= 34 && !/[.。]$/.test(m.d), `${id} 「${m.n}」 한 줄이 비거나 길거나 마침표로 끝남 「${m.d}」`);
  }
// ── 도감: 만난 괴물에만 두 줄
{
  const seen0 = meta.seen;
  meta.seen = {geolgwi: {s: 1, k: 3}, dokchief: {s: 1, k: 1}, nubigwi: {s: 1, k: 1}};
  codexTab = 'dogam';
  renderCodex();
  const h = $('#codexBody').innerHTML, box = id => h.split('<div class="').find(q => q.includes(`<b>${EN[id].n}</b>`)) || '';
  for (const id of ['geolgwi', 'dokchief']) for (const m of T9[id] || [{n: '없음', d: ''}]) ok(box(id).includes(m.n) && box(id).includes(m.d), `도감의 ${EN[id].n}에 「${m.n}」이 없음`);
  ok(/보통부터/.test(box('geolgwi')) && /어려움/.test(box('geolgwi')), '도감에 어느 난이도인지 없음');
  ok(!foes.filter(id => !meta.seen[id]).some(id => (T9[id] || []).some(m => h.includes(m.n))), '아직 만나지 못한 괴물의 새 기술이 도감에 보임');
  meta.seen = seen0;
}
// ── 안내서: 막마다 여덟 이름, 옛 말은 없다
{
  helpTab = 'foe';
  renderHelp();
  const h = $('#helpBody').innerHTML;
  const miss = foes.flatMap(id => (T9[id] || [{n: id + '(표 없음)'}]).map(m => m.n)).filter(n => !h.includes(n));
  ok(!miss.length, '안내서에 없는 이름: ' + miss.join(', '));
  ok(!/무작위로 더해진다/.test(h), '안내서에 「남의 기술이 무작위로 더해진다」가 남음');
  helpTab = 'start';
  for (const t of ['start', 'basic', 'how']) { helpTab = t; try { renderHelp(); } catch (e) {} if (/온 바닥이 물들면/.test($('#helpBody').innerHTML)) { helpTab = 'ok'; break; } }
  ok(helpTab === 'ok', '안내서에 온 바닥 경고를 읽는 법이 없음');
}
// ── 원정 카드: 그 난이도의 새 기술까지
for (const [diff, n] of [['easy', 0], ['normal', 1], ['hard', 2]]) {
  newGame('professor', null, 0, diff, 'rush', 5);
  let cards = null;
  const op = openPick;
  openPick = (a, b2, c, L) => { cards = L; };
  try { rushNext(); } catch (e) { fails.push('원정 고르기 오류 ' + e.message); }
  openPick = op;
  ok(cards && cards.length, diff + ' 원정 카드가 없음');
  for (const c of cards || []) {
    const id = foes.find(q => EN[q].n === c.name), L = (T9[id] || []).map(m => c.desc.includes(m.n));
    ok(L.filter(Boolean).length === n && L.slice(0, n).every(Boolean), `${diff} 원정 카드 ${c.name}: 새 기술 ${L} (바람 ${n})`);
    // 등급이 빌려 쓰는 수는 앞 판 그대로다: 고르면 정말 그만큼 더 들고 나온다
    G.enemies.length = 0;
    c.f();
    const got = G.boss.skills.filter(k => BORROW.includes(k) && !BOSS[id].skills.includes(k)).length;
    ok(got === G.rushG.borrow && G.boss.skills.length === BOSS[id].skills.length + n + got, `${diff} 원정 ${c.name} ${G.rushG.n}급: 빌린 기술 ${got} (바람 ${G.rushG.borrow})`);
  }
}
// ── 소리: 새 기술이 부르는 박자는 표에 있고, 그 막에서 미리 만든다
{
  const K = typeof SFX_KNOCK_NEW === 'object' ? SFX_KNOCK_NEW : {};
  for (const id of foes) {
    const want = [...new Set((T9[id] || []).flatMap(m => [...String(m.f).matchAll(/sfx\('(k_\w+)'/g)].map(q => q[1])))].sort();
    ok(want.join() === (K[id] || []).slice().sort().join(), `${id} 박자 표 ${K[id]} (코드 ${want})`);
    ok(want.every(k => SFX_LV[k]), `${id} 크기 표에 없는 소리 ${want}`);
  }
  for (const [st, s] of STAGES.entries())
    for (const diff of ['easy', 'hard']) {
      newGame('professor', null, 0, diff, 'normal', 5);
      G.stage = st;
      const got = new Set();
      sfxMore(k => got.add(k));
      const need = [s.elite, s.elite2, s.mid, s.boss].flatMap(id => K[id] || []);
      if (diff === 'hard') ok(need.every(k => got.has(k)), `${st + 1}막 어려움: 미리 만들지 않는 소리 ${need.filter(k => !got.has(k))}`);
    }
}
console.log(fails.length ? 'FAIL new_moves_text (' + fails.length + ')\n - ' + fails.slice(0, 30).join('\n - ') : 'PASS new_moves_text');
process.exitCode = fails.length ? 1 : 0;
