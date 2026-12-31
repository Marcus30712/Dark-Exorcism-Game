// v0.82 글이 실제와 맞는지: 이름은 저마다 다르고, 설명의 숫자와 낱말은 규칙과 같다.
// (고치기 전: 「만병통치약」과 「일제 사격」을 둘이 함께 썼고, 쌍둥이자리와 사자자리의 가호가 「사자와 물병」이었고, 뼈톱 4단계의 「크기 +」는 없는 효과였고,
//  끝없는 밤의 카드는 곱으로 쌓이는 실링을 더하기로 적었고, 안내서는 보스의 필살기를 60% · 25%로 적었다)
{
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); }, l0 = LANG;
  meta.set.story = false; damagePlayer = () => {};
  for (const l of ['ko', 'en']) {
    setLang(l, false);
    // ① 무기 · 진화 · 합공 · 전직 기술 · 궁극 오의의 이름은 서로 겹치지 않는다
    const N = {}, add = (n, w) => (N[n] = N[n] || []).push(w);
    for (const id in WD) { add(WD[id].name, id); if (WD[id].evoName && !WD[id].fuse) add(WD[id].evoName, id + ' 진화'); } for (const k in ULT) if (ULT[k] && ULT[k].n) add(ULT[k].n, '궁극 오의 ' + k);
    ok(Object.keys(N).length > 150, '살펴본 이름 ' + Object.keys(N).length); for (const n in N) ok(N[n].length === 1, `${l} 같은 이름 「${n}」: ${N[n].join(' · ')}`);
    // v0.84 거의 같은 이름도 없다: 「The」만 다르거나(영어), 세 글자 넘는 이름을 다른 이름이 통째로 품고 있는 것(제 무기의 진화는 괜찮다: 「리볼버」와 「…리볼버」)
    { const L = Object.keys(N).map(n => [n, N[n][0], n.replace(/^(The|A|An) /, '')]); for (const [n, w, q] of L) for (const [m, v, r] of L) if (n !== m && w.split(' ')[0] !== v.split(' ')[0]) ok(q !== r && !(l === 'ko' && n.length > 2 && m.length - n.length < 6 && m.includes(n) && (/궁극/.test(w) || /궁극/.test(v))), `${l} 거의 같은 이름 「${n}」(${w}) · 「${m}」(${v})`); }
    // ② 쌍성의 가호의 이름에 별자리가 나오면 그 가호의 두 별자리 가운데 하나다
    const Z = Object.entries(BLESS).map(([k, b]) => [k, l === 'ko' ? b.n.replace(/자리$/, '') : {Taurus: 'Bull', Capricorn: 'Goat', Libra: 'Scales', Virgo: 'Maiden', Aquarius: 'Water-Bearer', Leo: 'Lion', Gemini: 'Twins', Aries: 'Ram', Cancer: 'Crab', Pisces: 'Fishes', Sagittarius: 'Archer', Scorpio: 'Scorpion'}[b.n]]);
    ok(Z.every(x => x[1]), l + ' 별자리의 이름을 모름 ' + Z.filter(x => !x[1])); let seen = 0;
    for (const k in DUO) for (const [z, w] of Z) if (DUO[k].n.includes(w)) { seen++; ok(DUO[k].a === z || DUO[k].b === z, `${l} 쌍성의 가호 「${DUO[k].n}」: 「${w}」는 이 가호의 별자리(${BLESS[DUO[k].a].n} · ${BLESS[DUO[k].b].n})가 아님`); }
    ok(seen >= 3, l + ' 별자리가 나온 이름 ' + seen);
    // ③ 안내서의 필살기 체력 = 막 보스가 정말 쓰는 체력
    newGame('professor', null, 0, 'normal', 'normal', 5); G.queue.length = 0; show(null); const at = new Set(); STAGES.forEach((s, i) => { G.stage = i; G.enemies.length = 0; spawnBoss(s.boss, false); G.boss.ults.forEach(u => at.add(Math.round(u * 100))); });
    helpTab = 'basic'; renderHelp(); const tip = ($('#helpBody').innerHTML.match(l === 'ko' ? /금색 눈금[^.]*\./ : /golden marks[^.]*\./) || [''])[0]; const got = (tip.match(/\d+(?=%)/g) || []).map(Number);
    ok(got.length === at.size && got.every(x => at.has(x)), `${l} 안내서의 필살기 체력 ${got} (실제 ${[...at]}) 「${tip.slice(0, 90)}」`);
    // ④ 끝없는 밤의 카드에 적힌 실링 = 고르면 정말 곱해지는 값
    newGame('professor', null, 0, 'normal', 'normal', 5); G.queue.length = 0; show(null); const c0 = G.mods.coin;
    for (let i = 0; i < 6; i++) { const c = endlessCards()[0], t = +c.desc.match(l === 'ko' ? /실링 \+(\d+)%/ : /Shillings \+(\d+)%/)[1]; c.f(); ok(t === Math.round((G.mods.coin / c0 - 1) * 100), `${l} ${i + 2}바퀴의 실링 +${t}% (실제 +${((G.mods.coin / c0 - 1) * 100).toFixed(1)}%)`); }
  }
  setLang('ko', false);
  // ⑤ 뼈톱의 단계 글: 적힌 것이 정말 오르고, 오르지 않는 것은 적지 않는다
  {
    newGame('doctor', null, 0, 'normal', 'normal', 5); G.queue.length = 0; show(null); const sh = shoot, D = WD.bonesaw;
    const at = lv => { let r = null; shoot = (x, y, a, sp, k, dmg, pierce, life, rr) => { r = r || {n: 0, dmg, life, rr}; r.n++; }; D.upd({id: 'bonesaw', lv, t: 0}, 0, G.P); shoot = sh; return r; };
    for (let lv = 2; lv <= 5; lv++) { const a = at(lv - 1), b = at(lv), t = D.desc[lv - 1]; for (const [w, k] of [['피해', 'dmg'], ['지속', 'life'], ['크기', 'rr'], ['날', 'n']]) ok(t.includes(w) === b[k] > a[k] + 1e-9, `뼈톱 Lv ${lv} 「${t}」: ${w} ${a[k].toFixed(1)} → ${b[k].toFixed(1)}`); }
  }
  // ⑥ 「절반」이라는 과업은 정말 절반이다
  for (const t of TASKS) if (/절반/.test(t.n) && t.key === 'codex') { const all = TASKS.find(x => x.id === 'dogam58').need; ok(Math.abs(t.need * 2 - all) <= 1, `과업 「${t.n}」: ${all}종 가운데 ${t.need}종`); }
  { const a = TASKS.find(t => t.id === 'dogam30'), b = TASKS.find(t => t.id === 'dogam58'); ok(a && b && a.need === 30 && b.need === 78, '도감 과업의 조건은 그대로 ' + (a && a.need) + ' · ' + (b && b.need)); }
  // ⑦ v0.83 단계를 올리면 무엇이든 정말 달라진다(「혼이 찍힌 건판」은 4단계에 「확률 +」라고 적고 아무것도 오르지 않았다. 레벨업 한 번이 헛되었다)
  {
    let n = 0;
    for (const id in WD) { const w = WD[id], c = String(w.upd || ''), T = [...c.matchAll(/L5\(w, ?\[([^\]]+)\]\)/g)].map(m => m[1].split(',').map(x => x.trim())).filter(t => t.length === 5); if (!Array.isArray(w.desc) || w.desc.length !== 5 || !T.length) continue;
      for (let lv = 2; lv <= 5; lv++) { n++; ok(T.some(t => t[lv - 1] !== t[lv - 2]) || new RegExp(`w\\.lv ?(>=|===|<) ?${lv}\\b|w\\.lv ?(>|<=) ?${lv - 1}\\b`).test(c), `「${w.name}」 Lv ${lv} 「${w.desc[lv - 1]}」: 달라지는 것이 없음`); } }
    ok(n > 300, '살펴본 단계 ' + n);
    const ch = lv => { newGame('photographer', null, 0, 'normal', 'normal', 5); G.queue.length = 0; show(null); WD.soulplate.upd({id: 'soulplate', lv, t: 0}, 0, G.P); return G.soulplate; };
    for (let lv = 2; lv <= 5; lv++) if (WD.soulplate.desc[lv - 1].includes('확률')) ok(ch(lv).ch > ch(lv - 1).ch + 1e-9, `혼이 찍힌 건판 Lv ${lv} 「${WD.soulplate.desc[lv - 1]}」: 확률 ${ch(lv - 1).ch} → ${ch(lv).ch}`);
  }
  // ⑧ v0.83 「끝없이 꿰뚫는다」는 정말 끝이 없고, 몇까지라고 적었으면 꼭 그만큼이다(「불 굴렁쇠」는 끝없다고 적고 넷에서 멎었다)
  {
    const sh = shoot, NUM = {둘: 2, 셋: 3, 넷: 4, 다섯: 5}; let n = 0;
    for (const id in WD) { const w = WD[id], t = w.evoDesc || ''; if (!/꿰뚫|관통/.test(t) || !/끝없이|(둘|셋|넷|다섯)까지/.test(t)) continue; n++; let p = 0;
      newGame(w.job || 'professor', null, 0, 'normal', 'normal', 5); G.queue.length = 0; show(null); spawnEnemy(STAGES[0].early[0], G.P.x + 40, G.P.y); shoot = (x, y, a, sp, k, d, pierce) => { p = Math.max(p, pierce); }; for (let i = 0; i < 200 && !p; i++) w.upd({id, lv: 5, evo: true, t: 0}, 1 / 60, G.P); shoot = sh;
      const m = t.match(/(둘|셋|넷|다섯)까지/); ok(m ? p === NUM[m[1]] : p >= 90, `「${w.evoName}」 「${t}」: 실제로 꿰뚫는 수 ${p}`); }
    ok(n >= 2, '꿰뚫는다고 적은 진화 ' + n);
  }
  setLang(l0, false);
  if (fails.length) { console.log('FAIL text_facts (' + fails.length + ')\n  ' + fails.slice(0, 24).join('\n  ')); process.exitCode = 1; } else console.log('PASS text_facts');
}
