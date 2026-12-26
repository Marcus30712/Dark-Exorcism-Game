// v0.66 레벨업 · 전직 한 화면. 카드의 글을 나누어 담는 것(효과 · 진화 짝 · 앞으로 될 직업)과, 고르는 것이 예전과 같은지 본다.
// 화면 크기마다 한 장에 들어오는지와 실제로 누르는 것은 tests/browser/level_adv_fit.py(크롬) · level_adv_wk.py(사파리 엔진)
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
{
  const has = typeof upTxt === 'function' && typeof advNext === 'function';
  ok(has, '숫자 없이 끝나는 강화 글을 바꾸는 upTxt · 앞으로 될 직업을 모으는 advNext가 있어야 함');
  if (has) {
    const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + ' ' + JSON.stringify(a)), made = [], cr = document.createElement;
    document.createElement = t => { const e = cr.call(document, t); e.scrollIntoView = () => {}; made.push(e); return e; };
    const start = cid => { meta.set.story = false; newGame(cid || 'professor', null, 0, 'normal', 'normal', 7); G.queue.length = 0; show(null); made.length = 0; };
    // ① 「피해 +」처럼 잘린 듯 보이는 글은 「피해 증가」로. 숫자가 붙은 것과 표의 글은 그대로 둔다
    eq(['피해 +', '회복 +, 피해 +', '까마귀 +1, 피해 +', '피해 +20%, 범위 +', '피해 +30%, 빨라짐', '피해 +5% · 범위 +10%', '빨라짐'].map(upTxt), ['피해 증가', '회복 증가, 피해 증가', '까마귀 +1, 피해 증가', '피해 +20%, 범위 증가', '피해 +30%, 빨라짐', '피해 +5% · 범위 +10%', '빨라짐'], '강화 글');
    start(); let n = 0, raw = 0;
    for (const id in WD) if (!WD[id].fuse && WD[id].desc.length > 1) for (let lv = 1; lv < WD[id].max; lv++) { // 글이 하나뿐인 것은 마지막 전직의 기술(완성된 채로 받아 강화 카드가 없다)
      G.weapons = []; G.passives = {}; addWeapon(id, lv); const o = decorate({k: 'wup', id}), bare = /\+\s*(,|$)/; n++; if (bare.test(WD[id].desc[lv])) raw++;
      ok(o.desc && !bare.test(o.desc) && !/</.test(o.desc), `${id} LV${lv}: 카드의 글 「${o.desc}」`); ok(o.desc.replace(/ 증가/g, ' +') === WD[id].desc[lv], `${id} LV${lv}: 뜻이 달라짐 「${WD[id].desc[lv]}」 → 「${o.desc}」`);
    }
    ok(n > 300 && raw > 100, `강화 글을 다 보지 못함 ${n} · 표에 남은 「+」 ${raw}`);
    start(); G.weapons = []; const bw = Object.keys(WD).find(k => WD[k].type === 'w' && !WD[k].fuse && WD[k].max > 1 && /\+\s*$/.test(WD[k].desc[1])); addWeapon(bw, 1); const row = stWeaponRow(G.weapons[0]); // 상태창의 「다음 레벨」도 같은 글로
    ok(row.includes(upTxt(WD[bw].desc[1])) && !row.includes(WD[bw].desc[1] + '<'), `상태창의 다음 레벨 「${(row.match(/다음 레벨[^<]*/) || [''])[0]}」 (표 「${WD[bw].desc[1]}」)`);
    // ② 진화 짝은 효과와 따로 담는다. 유물 카드는 제 이름을 되풀이하지 않는다
    start('photographer'); G.weapons = []; G.passives = {}; addWeapon('glassplate' in WD ? 'glassplate' : Object.keys(WD).find(k => WD[k].evo === 'tophat' && WD[k].job), 1);
    const hat = decorate({k: 'pnew', id: 'tophat'}), wid = G.weapons[0].id;
    ok(hat.desc === PD.tophat.desc && hat.pair, '유물 카드의 효과 ' + hat.desc); ok((hat.evo.match(/class="er"/g) || []).length === 2 && hat.evo.includes(WD[wid].evoName) && !hat.evo.includes(PD.tophat.name), '유물 카드의 진화 짝 두 줄 ' + hat.evo.replace(/<img[^>]*>/g, ''));
    G.weapons[0].lv = WD[wid].max - 1; G.passives = {tophat: 1}; const w = decorate({k: 'wup', id: wid}); ok(w.pair && w.evo.includes(PD.tophat.name) && w.evo.includes(WD[wid].evoName) && /<em>/.test(w.evo), '진화 준비가 된 무기 카드 ' + w.evo.replace(/<img[^>]*>/g, ''));
    G.weapons[0].lv = WD[wid].max; G.weapons[0].evo = true; ok(!decorate({k: 'evup', id: wid}).evo, '진화한 무기에 진화 짝이 또 적힘');
    // ③ 앞으로 될 직업: 갈래 열둘 모두 레벨 20 · 30 · 40 · 50 · 70에 직업과 기술
    for (const c in CHARS) CHARS[c].branches.forEach(b => { const L = advNext(b); eq(L.map(x => x.lv), [20, 30, 40, 50, FINAL_LV], `${b.name}: 레벨`); eq(L.map(x => x.name + '/' + x.sk), b.tiers.slice(1).map(t => t.name + '/' + WD[t.skill].name), `${b.name}: 직업과 기술`); });
    // ④ 첫 전직: 카드 둘. 누른 길로 간다. 카드에 직업 · 기술 · 보너스 · 다음 직업이 다 있다
    for (const c in CHARS) for (const i of [0, 1]) {
      start(c); G.P.lvl = 10; openAdv(); const L = made.filter(e => /(^| )adv( |$)/.test(e.className)), b = CHARS[c].branches[i], t = b.tiers[0], h = L[i] ? L[i].innerHTML.replace(/\u2060/g, '') : ''; // U+2060: 「40%를」이 % 뒤에서 갈라지지 않게 넣는 폭 없는 이음표(psTie)
      ok(L.length === 2 && modal === 'adv' && advPick.length === 2, `${c}: 첫 전직의 카드 ${L.length}`); ok([b.name, t.name, WD[t.skill].name, WD[t.skill].desc[0], t.bonus, ...b.tiers.slice(1).flatMap(x => [x.name, WD[x.skill].name])].every(x => h.includes(x)), `${c} ${b.name}: 카드에 빠진 글`);
      L[i].onclick(); ok(G.P.branch === i && G.P.tier === 1 && G.weapons.some(x => x.id === t.skill), `${c} ${b.name}: 누른 길로 가지 않음 ${G.P.branch}`);
    }
    // ⑤ 둘째 전직부터: 알림판 하나와 고를 수련 셋. 적힌 수련이 그대로 붙고, 알림판을 눌러서는 정해지지 않는다
    for (const [c, tier] of [['professor', 1], ['doctor', 2], ['hunter', 3], ['gravedigger', 4], ['photographer', 5], ['acrobat', 5]]) for (const k of [0, 1, 2]) {
      start(c); G.P.lvl = tier === 5 ? FINAL_LV : (tier + 1) * 10; G.P.tier = tier; G.P.branch = k % 2; openAdv(); const P = made.filter(e => /advpick( |$)/.test(e.className)), t = CHARS[c].branches[k % 2].tiers[tier], info = made.find(e => /advinfo/.test(e.className));
      ok(P.length === 3 && advPick.length === 3 && info && [t.name, WD[t.skill].name, t.bonus, t.who || ''].every(x => info.innerHTML.replace(/\u2060/g, '').includes(x)), `${c} ${tier + 1}차: 알림판이나 수련 셋이 모자람 ${P.length}`);
      info.onclick(); ok(modal === 'adv' && G.P.tier === tier, `${c}: 알림판을 눌렀는데 전직됨`); const bn = TIER_BONUS.find(b => P[k].innerHTML.includes(`>${b.n}<`)); ok(bn, `${c}: 수련의 이름을 못 찾음`); if (!bn) continue;
      const want = JSON.parse(JSON.stringify(G.base)); t.apply(want); bn.f(want); P[k].onclick(); eq(G.base, want, `${c} ${tier + 1}차: 「${bn.n}」을 눌렀는데 붙은 것`); ok(G.P.tier === tier + 1, `${c}: 전직되지 않음`);
    }
    document.createElement = cr;
  }
}
if (fails.length) { console.log('FAIL level_adv (' + fails.length + ')\n  ' + fails.slice(0, 40).join('\n  ')); process.exitCode = 1; } else console.log('PASS level_adv');
