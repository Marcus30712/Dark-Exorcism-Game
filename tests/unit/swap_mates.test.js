// v0.75 유물상 · 대장장이: 바꾸는 창이 진화 짝을 알려 주는가. 레벨업 카드에는 있는 「진화 짝」이 두 창에는 빠져 있어, 무엇을 내려놓고 무엇을 받아야 할지 알 수 없었다.
// 칸 넷이 다 차면 레벨업에는 새 유물과 새 무기가 나오지 않으므로(아래 ③에서 확인) 이 창의 선택이 사실상 마지막이다.
// 셋 가운데 하나는 꼭 지금 가진 것과 짝이 맞는다(사용자 승인 예외). 화면에 들어가는지와 실제로 누르는 것은 tests/browser/trade_fit.py
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
{
  const S = TAVERN.find(t => t.id === 'smith'), M = TAVERN.find(t => t.id === 'pmerch'),
    has = typeof swapMark === 'function' && typeof swapFits === 'function' && typeof swapWait === 'function';
  ok(has, '내려놓을 것의 표시 swapMark · 짝이 맞는지 swapFits · 짝을 기다리는 것 swapWait가 있어야 함');
  const wid = n => Object.keys(WD).find(k => WD[k].name === n), pid = n => Object.keys(PD).find(k => PD[k].name === n),
    txt = h => String(h || '').replace(/<img[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  // 무기 [이름, 레벨, 진화 Lv(0이면 안 함)] · 유물 [이름, 레벨]로 한 판을 차린다
  const state = (cid, W, P, seed) => {
    meta.set.story = false; newGame(cid, null, 0, 'normal', 'normal', seed || 7); G.queue.length = 0; show(null); G.weapons = []; G.passives = {};
    for (const [n, lv, ev] of W) { addWeapon(wid(n), lv); const w = G.weapons[G.weapons.length - 1]; if (ev) { w.lv = WD[w.id].max; w.evo = true; w.ev2 = ev; } }
    for (const [n, lv] of P) G.passives[pid(n)] = lv;
    G.stage = 1; G.coins = 1000; G.tavBuy = {}; recompute();
  };
  // 열린 창에 넘긴 것을 받아 둔다
  const see = f => { const _op = openPick, L = []; openPick = (e, t, l, c, n) => { L.push({eye: e, title: t, lede: l, cards: c, note: n}); return _op(e, t, l, c, n); }; try { f(); } finally { openPick = _op; } return L; };
  const card = (W, n) => W.cards.find(c => c.name === n) || {}, back = () => show('tavern');
  if (has) {
    // 무기를 다 해금한 사람. 아직 못 연 무기의 이름은 레벨업 카드처럼 숨긴다(④ 끝에서 따로 봄)
    const lock0 = meta.unl.slice(), all = [...new Set([...lock0, ...Object.keys(WD).map(k => 'w:' + k)])]; meta.unl = all;
    // ① 사용자가 보내온 판 그대로: 엽총 Lv 2와 이미 진화한 덫 · 은종 · 사냥개 / 장화 3 · 돈주머니 4 · 저울 2 · 미끼 5
    const HUNT = [['엽총', 2, 0], ['강철 덫', 5, 1], ['은종', 5, 3], ['사냥개', 5, 4]], BAG = [['가죽 장화', 3], ['돈주머니', 4], ['저울', 2], ['미끼', 5]];
    state('hunter', HUNT, BAG);
    let [A] = see(() => openSwap(M, back));
    ok(A.cards.length === 5, '유물 넷과 그만두기 ' + A.cards.length);
    for (const [n, lv] of BAG) { const c = card(A, n), t = txt(c.evo); ok(!c.need && t.includes('내려놓아도 됨') && !t.includes('진화에 필요'), `${n}: 내려놓아도 되는데 「${t}」`); ok(c.badge === 'LV ' + lv && c.desc === PD[pid(n)].desc, `${n}: 레벨과 효과 「${c.badge}」 「${c.desc}」`); }
    for (const [n, w, say] of [['가죽 장화', '은종', '이미 진화'], ['돈주머니', '사냥개', '이미 진화'], ['미끼', '강철 덫', '이미 진화'], ['저울', '개머리판', '없는 무기']]) { const t = txt(card(A, n).evo); ok(t.includes(w) && t.includes(say), `${n}: 까닭 「${t}」 (${w} · ${say})`); }
    ok(/엽총/.test(txt(A.note)) && /사냥 일지/.test(txt(A.note)) && !/은종|사냥개|덫/.test(txt(A.note)), `짝을 기다리는 무기 「${txt(A.note)}」`);
    ok(/레벨업에는 새 유물이 나오지 않는다/.test(A.lede), `칸이 다 찼다는 글 「${A.lede}」`);
    // ② 짝을 갖고 있으면 「진화에 필요」. 진화한 뒤에는 필요 없다
    state('hunter', HUNT, [['가죽 장화', 3], ['돈주머니', 4], ['사냥 일지', 2], ['미끼', 5]]);
    [A] = see(() => openSwap(M, back)); let c = card(A, '사냥 일지'), t = txt(c.evo);
    ok(c.need && t.includes('진화에 필요') && !t.includes('내려놓아도 됨') && t.includes('엽총') && t.includes('LV 2') && t.includes(WD[wid('엽총')].evoName) && t.includes('진화할 수 없다'), `사냥 일지: 엽총의 진화에 필요한데 「${t}」`);
    ok(!card(A, '가죽 장화').need && !txt(A.note), `다른 유물까지 필요하다고 함 · 기다리는 무기가 없는데 「${txt(A.note)}」`);
    G.weapons.find(w => w.id === wid('엽총')).evo = true; [A] = see(() => openSwap(M, back)); ok(!card(A, '사냥 일지').need, '엽총이 진화한 뒤에도 사냥 일지가 필요하다고 함');
    // 짝인 무기가 둘인 유물: 하나라도 아직이면 필요하고, 그 무기만 적는다
    state('hunter', [['엽총', 2, 0], ['은종', 5, 2], ['까마귀', 3, 0]], [['가죽 장화', 1]]); [A] = see(() => openSwap(M, back)); c = card(A, '가죽 장화'); t = txt(c.evo); ok(c.need && t.includes('까마귀') && !t.includes('은종'), `까마귀가 아직인데 「${t}」`);
    // 합공에 들어간 두 무기도 이미 진화한 것이다
    { const f = FUSE.find(f => WD[f.a].evo && jobOk({job: WD[f.a].job}) && WD[f.a].evo !== WD[f.b].evo), cid = Object.keys(CHARS).find(k => [f.a, f.b].every(i => !WD[i].job || WD[i].job === k)); state(cid, [[WD[f.a].name, 5, 1], [WD[f.b].name, 5, 1]], []); G.passives[WD[f.a].evo] = 2; doFusion(f); [A] = see(() => openSwap(M, back)); c = card(A, PD[WD[f.a].evo].name); ok(!c.need && txt(c.evo).includes('이미 진화'), `합공 「${f.n}」에 든 무기의 짝 「${txt(c.evo)}」`); }
    // ③ 칸이 다 차면 정말로 레벨업에 새것이 나오지 않는다. 자리가 남았으면 그 말을 하지 않는다
    const news = k => { let n = 0; for (let i = 0; i < 400; i++) n += genOptions().filter(o => o.k === k).length; return n; };
    state('hunter', HUNT, BAG); ok(news('pnew') === 0 && news('wnew') === 0, `칸 넷이 찼는데 레벨업에 새 유물 ${news('pnew')} · 새 무기 ${news('wnew')}`);
    state('hunter', HUNT, BAG.slice(0, 3)); [A] = see(() => openSwap(M, back)); ok(news('pnew') > 0 && !/나오지 않는다/.test(A.lede), `유물 자리가 남았는데 「${A.lede}」`);
    state('hunter', HUNT.slice(0, 3), BAG); [A] = see(() => openSwap(S, back)); ok(news('wnew') > 0 && !/나오지 않는다/.test(A.lede) && /시작 무기/.test(A.lede), `무기 자리가 남았는데 「${A.lede}」`);
    // ④ 들어올 유물: 짝이 맞으면 레벨업 카드와 같은 표시(금색 테두리의 pair). 아닌 것에도 글이 있다
    state('hunter', HUNT, BAG);
    let W = see(() => { openSwap(M, back); pickFns[2](); }), B = W[1]; ok(W.length === 2 && B.cards.length === 4 && B.title.includes('저울'), '저울 대신 찰 유물 창 ' + (B && B.title));
    c = card(B, '사냥 일지'); ok(c.pair && c.evo === evoHTML({k: 'pnew', id: pid('사냥 일지')}) && txt(c.evo).includes('엽총 보유 LV 2'), `사냥 일지가 셋에 들고, 레벨업 카드와 같은 표시 「${txt(c.evo)}」`);
    ok(B.cards.slice(0, 3).every(x => txt(x.evo) && x.desc && x.badge === 'LV 1') && B.cards.filter(x => x.pair).length === 1, '들어올 셋의 글 ' + B.cards.map(x => `${x.name}:${txt(x.evo)}`).join(' / '));
    { const far = wid('개머리판'); ok(WD[far].lock, '이 시험이 볼 잠긴 무기가 없음'); meta.unl = all.filter(k => k !== 'w:' + far); state('hunter', HUNT, BAG); const [L1] = see(() => openSwap(M, back)), [L2] = see(() => openSwap(S, back)), q = txt(card(L1, '저울').evo); ok(q.includes('내려놓아도 됨') && q.includes('짝이 아니다') && ![q, txt(L1.note), txt(L2.note)].some(x => x.includes('개머리판')), `못 연 무기의 이름이 보임 「${q}」 「${txt(L2.note)}」`); meta.unl = all; }
    // 이미 진화한 무기의 짝이 들어올 셋에 다시 나오면 「짝이 아니다」가 아니라 「이미 진화했다」(검토에서 찾음)
    { const _in = swapInP; swapInP = () => ['돈주머니', '나침반', '강장제'].map(pid); state('hunter', HUNT, [['가죽 장화', 3], ['저울', 2], ['미끼', 5]]); const X = see(() => { openSwap(M, back); pickFns[1](); })[1]; swapInP = _in;
      c = card(X, '돈주머니'); t = txt(c.evo); ok(!c.pair && t.includes('사냥개') && t.includes('이미 진화') && !t.includes('짝이 아니다'), `사냥개가 이미 진화했는데 돈주머니에 「${t}」`); ok(txt(card(X, '강장제').evo).includes('짝이 아니다'), `짝이 없는 유물 「${txt(card(X, '강장제').evo)}」`); }
    // 짝이 될 것이 하나도 남지 않았으면 그렇다고 알린다. 남아 있으면 그런 말을 하지 않는다
    ok(!B.note, `짝이 맞는 유물이 있는데 「${txt(B.note)}」`); state('hunter', [['엽총', 5, 1], ...HUNT.slice(1)], BAG); W = see(() => { openSwap(M, back); pickFns[2](); }); ok(!W[1].cards.some(x => x.pair) && /더 남아 있지 않다/.test(txt(W[1].note)) && /유물/.test(txt(W[1].note)), `모두 진화해 짝이 될 유물이 없는데 「${txt(W[1].note)}」`);
    state('hunter', [['엽총', 3, 0], ['개머리판', 3, 0]], [['저울', 2]]); W = see(() => { openSwap(S, back); pickFns[0](); }); ok(!W[1].cards.some(x => x.pair) && /더 남아 있지 않다/.test(txt(W[1].note)) && /무기/.test(txt(W[1].note)), `저울의 짝(개머리판)을 내려놓아 남은 짝이 없는데 「${txt(W[1].note)}」`);
    // 봉인한 유물은 나오지 않으니 기다린다고 하지 않는다
    state('hunter', HUNT, BAG); G.banned.add(pid('사냥 일지')); [A] = see(() => openSwap(M, back)); ok(!A.note, `봉인한 짝을 기다린다고 함 「${txt(A.note)}」`);
    // 어느 퇴마사든 쓸 수 있는 무기의 짝 유물은 쓸 수 있는 유물이다(아니면 영영 나오지 않을 것을 기다리라고 하게 된다)
    for (const cid in CHARS) { state(cid, [], []); const no = Object.keys(WD).filter(k => WD[k].type === 'w' && !WD[k].fuse && jobOk(WD[k]) && !(PD[WD[k].evo] && jobOk(PD[WD[k].evo]))); ok(!no.length, `${cid}: 짝 유물을 가질 수 없는 무기 ${no}`); }
    // ⑤ 대장장이: 진화한 무기 · 짝 유물이 있는 무기 · 없는 무기를 가른다
    state('hunter', [['엽총', 2, 0], ['은종', 5, 3], ['까마귀', 3, 0], ['주사위', 2, 0]], BAG); G.weapons[1].seals = ['x'];
    [A] = see(() => openSwap(S, back)); ok(A.cards.length === 4, '바꿀 수 있는 무기 셋과 그만두기 ' + A.cards.length);
    c = card(A, wName(G.weapons[1])); ok(c.need && txt(c.evo).includes('진화한 무기') && txt(c.evo).includes('★진화') && txt(c.evo).includes('인장 1'), `진화한 은종 「${txt(c.evo)}」`);
    c = card(A, '까마귀'); ok(c.need && txt(c.evo).includes('진화할 수 있음') && txt(c.evo).includes('가죽 장화') && txt(c.evo).includes(WD[wid('까마귀')].evoName), `가죽 장화가 있는 까마귀 「${txt(c.evo)}」`);
    c = card(A, '주사위'); ok(!c.need && txt(c.evo).includes('내려놓아도 됨') && txt(c.evo).includes('낡은 장서'), `낡은 장서가 없는 주사위 「${txt(c.evo)}」`);
    // 진화하지 않았어도 인장 · 담금질 · 한계 돌파가 있으면 사라진다고 적고, 「내려놓아도 됨」이라고 하지 않는다(검토에서 찾음)
    { Object.assign(G.weapons[3], {seals: ['x'], lb: 7}); const [Y] = see(() => openSwap(S, back)); c = card(Y, '주사위'); t = txt(c.evo); ok(!t.includes('내려놓아도 됨') && !/class="evo free"/.test(c.evo) && t.includes('인장 1') && t.includes('한계 돌파 +7') && t.includes('낡은 장서') && t.includes('사라짐'), `인장과 한계 돌파가 있는 주사위 「${t}」`);
      Object.assign(G.weapons[2], {seals: ['x']}); const [Z] = see(() => openSwap(S, back)); t = txt(card(Z, '까마귀').evo); ok(t.includes('진화할 수 있음') && t.includes('사라짐') && t.includes('인장 1'), `인장이 있는 까마귀 「${t}」`); Object.assign(G.weapons[3], {seals: [], lb: 0}); Object.assign(G.weapons[2], {seals: []}); }
    ok(/저울/.test(txt(A.note)) && /개머리판/.test(txt(A.note)) && !/가죽 장화/.test(txt(A.note)), `짝을 기다리는 유물 「${txt(A.note)}」`); ok(/레벨업에는 새 무기가 나오지 않는다/.test(A.lede) && /시작 무기/.test(A.lede), `무기 칸이 다 찼다는 글 「${A.lede}」`);
    W = see(() => { openSwap(S, back); pickFns[2](); }); B = W[1]; ok(B.cards.slice(0, 3).every(x => txt(x.evo)) && B.cards.some(x => x.pair) && B.cards.filter(x => x.pair).every(x => G.passives[WD[wid(x.name)].evo] > 0), '들어올 무기의 짝 ' + B.cards.map(x => `${x.name}:${!!x.pair}`).join(' / '));
    ok([...W[0].cards, ...B.cards].every(x => !/undefined|NaN/.test(x.name + x.desc + (x.evo || '') + x.badge)), '글에 undefined');
    // ⑥ 짝 보장: 짝이 될 것이 남아 있으면 셋 가운데 하나는 꼭 짝이 맞는다. 겹치거나 이미 가졌거나 봉인한 것은 나오지 않고, 자리도 고르게 섞인다
    const r0 = mulberry32 ? mulberry32(75) : Math.random, any = a => a[(r0() * a.length) | 0], at = [0, 0, 0]; let seen = 0, none = 0, bad = [];
    for (const cid in CHARS) for (let s = 0; s < 40; s++) {
      state(cid, [[WD[CHARS[cid].start].name, 1 + ((r0() * 5) | 0), 0]], [], 1 + ((r0() * 1e6) | 0)); const w = Object.keys(WD).filter(k => WD[k].type === 'w' && !WD[k].fuse && jobOk(WD[k]) && wUnlocked(k) && k !== CHARS[cid].start), p = Object.keys(PD).filter(k => jobOk(PD[k]));
      while (G.weapons.length < 4) { const k = any(w.filter(k => !G.weapons.some(x => x.id === k))); addWeapon(k, 1 + ((r0() * 5) | 0)); if (r0() < .35) G.weapons[G.weapons.length - 1].evo = true; }
      while (Object.keys(G.passives).length < 4) G.passives[any(p.filter(k => !G.passives[k]))] = 1 + ((r0() * 5) | 0); if (r0() < .5) G.banned.add(any(p));
      for (const isW of [false, true]) for (const drop of isW ? swapOutW() : swapOutP()) {
        const out = isW ? swapInW(drop) : swapInP(drop), own = isW ? k => G.weapons.some(x => x.id === k) : k => G.passives[k] > 0, left = (isW ? w : p).filter(k => !own(k) && !G.banned.has(k)), fit = k => isW ? G.passives[WD[k].evo] > 0 : G.weapons.some(x => !x.evo && WD[x.id].evo === k);
        if (out.length !== Math.min(3, left.length) || new Set(out).size !== out.length || out.some(k => own(k) || G.banned.has(k) || !left.includes(k))) bad.push(`${cid} ${s}: 셋이 이상함 ${out}`);
        if (left.some(fit)) { seen++; if (!out.some(fit)) bad.push(`${cid} ${s}: 짝이 남았는데 셋에 없음 ${out}`); else if (out.filter(fit).length === 1) at[out.findIndex(fit)]++; } else none++;
        if (out.some(k => fit(k) !== swapFits(isW, k))) bad.push(`${cid} ${s}: swapFits가 다르게 봄`);
      }
    }
    ok(seen > 400 && none > 20, `짝이 남은 때 ${seen} · 없는 때 ${none}`); ok(!bad.length, `짝 보장 ${bad.length}건 어긋남: ${bad.slice(0, 3).join(' · ')}`);
    { const n = at[0] + at[1] + at[2]; ok(at.every(k => k > n * .27), `짝이 놓이는 자리가 한쪽으로 쏠림 ${at}`); }
    // ⑦ 도움말도 그렇게 적혀 있다
    { const t0 = helpTab; let h = ''; openHelp('title'); for (const t of [...HELP_TABS.map(x => x[0]), t0]) { helpTab = t; renderHelp(); h += $('#helpBody').innerHTML; } ok(/남아 있으면 셋 가운데 하나는/.test(h) && /새 유물/.test(h), '도움말에 짝 보장(남아 있을 때)과 「칸이 차면 새것이 나오지 않음」이 없음'); show(null); }
  }
}
console.log(fails.length ? `FAIL swap_mates (${fails.length})\n  ` + fails.slice(0, 40).join('\n  ') : 'PASS swap_mates');
if (fails.length) process.exitCode = 1;
