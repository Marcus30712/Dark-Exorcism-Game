// v0.65 펫 고르기 · 수련장 한 화면. 휴대폰에서는 짐승을 눌러 살펴보고 아래 단추로 정한다. 수련 여섯 줄에는 두 길의 이름과 효과가 나란히 적히고, 사고 길을 바꾸는 규칙은 그대로다.
// 화면 크기마다 한 장에 들어오는지와 실제로 누르는 것은 tests/browser/pet_shop_fit.py(크롬) · pet_shop_wk.py(사파리 엔진)
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
{
  const has = typeof petShow === 'function' && typeof upRows === 'function' && typeof upBuy === 'function';
  ok(has, '살펴볼 짐승을 바꾸는 petShow · 수련 여섯 줄을 만드는 upRows · 사는 upBuy가 있어야 함');
  if (has) {
    const ids = Object.keys(PETS), go = () => $('#petGo'), eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + ' ' + JSON.stringify(a));
    const start = () => { meta.set.story = false; newGame('professor', null, 0, 'normal', 'normal', 7); G.queue.length = 0; show(null); openPet(); };
    // ① 살펴보는 것만으로는 정해지지 않는다. 아래 단추가 지금 살펴보던 짐승을 데려온다
    ids.forEach((id, i) => {
      start();
      ok(modal === 'petpick' && petAt === 0 && !G.pet, `${id}: 늘 첫 짐승부터 보인다 (${modal} ${petAt})`);
      const arm = armUntil; petShow(i);
      ok(petAt === i && !G.pet && modal === 'petpick', `${id}: 살펴보기만 했는데 정해짐`);
      ok(armUntil === arm, `${id}: 살펴볼 때마다 누름을 막는 시간이 다시 시작됨(곧바로 정할 수 없다)`);
      eq(go().textContent, PETS[id].n + '와 함께 간다', id + ': 단추의 글');
      go().onclick(); ok(G.pet && G.pet.type === id && G.pet.lv === 1 && modal === null, `${id}: 단추가 다른 것을 데려옴 ${G.pet && G.pet.type}`);
    });
    // ② 넓은 화면의 카드와 번호 자판이 쓰는 목록은 예전처럼 곧바로 정한다(무엇을 살펴보고 있었든)
    ids.forEach((id, i) => { start(); petShow((i + 1) % 3); petPick[i](); ok(G.pet && G.pet.type === id && modal === null, `번호 ${i + 1}: ${G.pet && G.pet.type}`); });
    // ③ 여섯 수련: 두 길의 이름과 효과가 함께 적히고, 고른 길은 하나뿐이다
    G = null; meta.up = {hp: 2, revive: 1}; meta.upB = {spd: true}; meta.coins = 160;
    let R = upRows(), at = id => R.find(r => r.id === id);
    eq(R.map(r => r.id), UPG.map(u => u.id), '수련의 차례');
    ok(R.every((r, i) => r.ways.length === 2 && r.ways[0].n === UPG[i].name && r.ways[0].d === UPG[i].desc && r.ways[1].n === UPG[i].b.name && r.ways[1].d === UPG[i].b.desc), '두 길의 이름과 효과 ' + JSON.stringify(R[0]));
    eq(R.map(r => r.ways.map(w => (w.on ? 1 : 0)).join('')), ['10', '10', '01', '10', '10', '10'], '고른 길');
    eq(R.map(r => r.pips), ['●●○○○', '○○○○○', '○○○○', '○○○○○', '○○', '●'], '쌓은 단계');
    eq(R.map(r => r.btn), ['180실링', '80실링', '70실링', '80실링', '160실링', '완료'], '값');
    eq(R.map(r => r.dis), [true, false, false, false, false, true], '살 수 없는 것(모자람 · 다 함)');
    // ④ 사기: 값만큼만 줄고 한 단계. 모자라거나 다 했으면 아무 일도 없다
    ok(!upBuy('hp') && meta.coins === 160 && meta.up.hp === 2, '모자란데 사짐');
    ok(!upBuy('revive') && meta.coins === 160 && meta.up.revive === 1, '다 했는데 또 사짐');
    ok(upBuy('might') && meta.coins === 80 && meta.up.might === 1, `사기 ${meta.coins} ${meta.up.might}`);
    // ⑤ 끝까지 사면 든 실링이 값표의 합과 같고, 길을 바꿔도 단계와 값은 그대로다
    meta.up = {}; meta.upB = {}; meta.coins = 1e5; const sum = UPG.reduce((a, u) => a + Array.from({length: u.max}, (_, l) => u.cost(l)).reduce((x, y) => x + y, 0), 0);
    let n = 0; for (const u of UPG) while (upBuy(u.id)) n++;
    ok(1e5 - meta.coins === sum && n === UPG.reduce((a, u) => a + u.max, 0), `끝까지 산 값 ${1e5 - meta.coins} (표 ${sum}) · ${n}단계`);
    R = upRows(); ok(R.every(r => r.btn === '완료' && r.dis && !r.pips.includes('○')), '모두 완료 ' + JSON.stringify(R.map(r => r.btn)));
    meta.up = {xp: 3}; meta.coins = 0; const a = at('xp') && (R = upRows(), at('xp')); meta.upB = {xp: true}; R = upRows(); const b = at('xp');
    ok(a.pips === b.pips && a.btn === b.btn && !a.ways[1].on && b.ways[1].on && !b.ways[0].on, '길을 바꾸면 단계나 값이 달라짐 ' + JSON.stringify([a, b]));
    // ⑥ 효과의 글과 실제로 붙는 효과: 고른 길의 것만 힘을 낸다(적힌 그대로)
    const eff = B => { meta.up = {hp: 2, might: 1, spd: 3, xp: 1, rr: 1, revive: 0}; meta.upB = B ? {hp: true, might: true, spd: true, xp: true, rr: true} : {}; newGame('professor', null, 0, 'normal', 'normal', 7); return {hp: G.P.maxHp, might: G.P.might, spd: G.P.spd, rr: G.rr}; };
    const z = (() => { meta.up = {}; meta.upB = {}; newGame('professor', null, 0, 'normal', 'normal', 7); return {hp: G.P.maxHp, might: G.P.might, spd: G.P.spd, rr: G.rr}; })(), x = eff(false), y = eff(true);
    ok(x.hp - z.hp === 20 && x.might > z.might && x.spd > z.spd && x.rr === z.rr + 1, '첫째 길의 효과 ' + JSON.stringify([z, x]));
    ok(y.hp === z.hp && y.might === z.might && y.spd === z.spd && y.rr === z.rr, '둘째 길을 골랐는데 첫째 길의 효과가 붙음 ' + JSON.stringify([z, y]));
  }
}
if (fails.length) { console.log('FAIL pet_shop (' + fails.length + ')\n  ' + fails.join('\n  ')); process.exitCode = 1; } else console.log('PASS pet_shop');
