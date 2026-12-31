// v0.76 괴물 도감을 책자(docs/assets/bestiary)의 카드처럼: 막과 괴물을 고르면 큰 카드 한 장이 바뀐다. 설계 docs/superpowers/specs/2026-12-28-bestiary-cards-design.md
// 화면 크기마다 한 장인지, 괴물이 그림 칸 안에 온전한지, 실제로 누르는 것은 tests/browser/codex_fit.py(크롬) · codex_wk.py(사파리 엔진)
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
{
  const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), count = (h, re) => (h.match(re) || []).length;
  const CAT = {n: '일반', e: '엘리트', m: '중간 보스', b: '막 보스', s: '곁가지 보스'}, K = DOGAM_IDS, N = K.length; // v0.77 68 → 70: 수를 적지 않고 도감에서 읽는다
  // ① 출처는 설명과 따로 적는다. 열하나는 설명 끝에 「출처: …」가 붙어 있어, 카드에서 설명과 출처를 다른 크기로 적을 수 없었다. 두 언어 모두
  for (const id of K) {
    const e = EN[id], d = I18N.en[e.d], s = I18N.en[e.src];
    ok(e.src && !/출처/.test(e.d), `${e.n}: 출처가 설명에 붙어 있거나 없음 「${e.d.slice(-40)}」`);
    ok(!e.src || (d && s && !/source/i.test(d) && !/[가-힣]/.test(d + s)), `${e.n}: 영어 설명과 출처 「${String(d).slice(-40)}」 「${s}」`);
    ok(!s || !/^[a-z]/.test(strip(s)), `${e.n}: 영어 출처가 소문자로 시작함 「${s}」`);
  }
  const has = typeof dgText === 'function' && typeof dgPick === 'function' && typeof dgAct === 'function' && typeof dgGo === 'function' && typeof dgSpots === 'function' && typeof dgLit === 'function' && typeof DG_AT === 'object' && typeof DG_GLOW === 'object' && typeof DOGAM_BG === 'object';
  ok(has, '카드의 글 dgText · 고르기 dgPick · 막 고르기 dgAct · 앞뒤로 dgGo · 자리 dgSpots · 달 dgLit · 표 DG_AT · DG_GLOW · 배경 DOGAM_BG가 있어야 함');
  if (has) {
    const body = () => $('#codexBody').innerHTML, open = () => { openCodex('title'); codexTab = 'dogam'; renderCodex(); return body(); };
    const card = (h, id) => { const a = h.indexOf(`data-d="${id}"`), b = h.indexOf('data-d="', a + 9); return a < 0 ? '' : h.slice(a, b < 0 ? undefined : b); };
    // ② 만난 괴물의 카드: 앞 판의 도감이 보여 주던 것이 하나도 빠지지 않는다
    meta.seen = {}; for (const id of K) meta.seen[id] = {s: 1, k: 1284};
    let h = open();
    for (const id of K) {
      const e = EN[id], t = strip(card(h, id)), want = [CAT[e.c], e.c === 's' ? dgWhere(id) : actT(STAGES[e.st - 1]), e.keep ? '따돌림 1,284' : '퇴치 1,284', e.n, e.d, '출처: ' + e.src];
      if (ELITE_RAGE[id]) want.push('성나면', ELITE_RAGE[id].d);
      (NEWM[id] || []).forEach((m, i) => want.push(`${['보통부터', '어려움'][i]} ${qt(m.n)} ${m.d}`)); // 기술의 이름은 따옴표로 묶어 설명과 가른다(색만 달리하면 「푸른 불꽃 켜진 차례대로」처럼 이어 읽힌다)
      const miss = want.filter(w => !t.includes(strip(w))); ok(!miss.length, `${e.n}의 카드에 없는 글 ${JSON.stringify(miss)}`);
      ok(t.indexOf(e.n) < t.indexOf(e.d) && t.indexOf(e.d) < t.indexOf('출처: '), `${e.n}: 이름 → 설명 → 출처의 차례`);
    }
    ok($('#codexSum').textContent.includes(String(N)) && !/NaN|undefined/.test(h), '만난 수 ' + $('#codexSum').textContent);
    // ③ 고르는 곳: 막 열, 괴물 예순여덟. 고른 것은 언제나 하나뿐이고 막 · 괴물 · 카드가 서로 맞는다
    const at = g => { const a = [...g.matchAll(/data-a="(\d+)"[^>]*aria-pressed="true"/g)].map(m => +m[1]), t = [...g.matchAll(/data-k="([^"]+)"[^>]*aria-pressed="true"/g)].map(m => m[1]), x = [...g.matchAll(/class="dg-x on" data-d="([^"]+)"/g)].map(m => m[1]), r = [...g.matchAll(/class="dg-r on" data-r="(\d+)"/g)].map(m => +m[1]); return {a, t, x, r}; };
    const same = (g, id, m) => { const v = at(g); ok(v.a.join() === String(EN[id].st) && v.r.join() === String(EN[id].st) && v.t.join() === id && v.x.join() === id, `${m}: ${JSON.stringify(v)} (기준 ${EN[id].st}막 ${id})`); };
    ok(count(h, /data-a="/g) === 10 && count(h, /class="dg-t[ "]/g) === N, `막 ${count(h, /data-a="/g)} · 괴물 ${count(h, /class="dg-t[ "]/g)}`);
    const all = STAGES.flatMap((s, i) => dogamOf(i + 1)), press = f => { f(); renderCodex(); return body(); };
    same(h, all[0], '처음은 제1막의 첫 괴물'); same(press(() => dgPick('geuseunde')), 'geuseunde', '괴물을 고름'); same(press(() => dgAct(7)), dogamOf(7)[0], '막을 고르면 그 막의 첫 괴물');
    // 앞뒤로: 막을 넘어 예순여덟을 모두 돌고 끝에서 처음으로 이어진다
    dgPick(all[0]); const seen = []; for (let i = 0; i < N; i++) { seen.push(dgSel); dgGo(1); } ok(seen.join() === all.join() && dgSel === all[0], `다음으로 도는 차례가 도감의 차례와 다름 (${new Set(seen).size}마리)`); dgGo(-1); ok(dgSel === all[N - 1], '처음에서 앞으로 가면 마지막 ' + dgSel);
    // 고른 것은 창을 닫았다 열어도 남고, 수첩은 지금처럼 과업에서 열린다
    dgPick('samdu'); openCodex('title'); ok(codexTab === 'task', '수첩은 과업에서 열림'); codexTab = 'dogam'; renderCodex(); same(body(), 'samdu', '다시 열어도 고른 괴물');
    ok(/aria-label="[^"]*제3막 늑대 우는 고갯길/.test(h), '막 단추를 읽어 주는 글에 막 이름이 없음'); ok(K.every(id => new RegExp(`data-k="${id}"[^>]*aria-label="[^"]*${EN[id].n}`).test(h)), '괴물 칸을 읽어 주는 글에 이름이 없음');
    // ④ 못 만난 괴물: 그림자와 ???뿐. 읽어 주는 글까지 어디에도 새지 않는다
    meta.seen = {gwihwa: {s: 1, k: 2}, geuseunde: {s: 1, k: 1}}; h = open(); const no = K.filter(id => !meta.seen[id]), leak = [], rest = Object.keys(meta.seen).reduce((q, id) => q.replace(card(q, id), ''), h); // 만난 괴물의 카드를 뺀 나머지(출처나 기술의 말이 우연히 겹친다)
    for (const id of no) { const e = EN[id], c = card(h, id), t = strip(c); ok(t.includes('???') && t.includes('아직 만나지 못했다.') && t.includes(CAT[e.c]) && !/퇴치|출처|성나면|보통부터/.test(t), `못 만난 ${id}의 카드: ${t.slice(0, 80)}`);
      for (const w of [e.n.length > 2 ? e.n : `>${e.n}<`, e.d, strip(e.src), ELITE_RAGE[id] && ELITE_RAGE[id].d, ...(NEWM[id] || []).flatMap(m => [m.n, m.d])]) if (w && rest.includes(w)) leak.push(`${id} ${w}`); }
    ok(!leak.length, `못 만난 괴물의 글이 새어 나옴 ${leak.slice(0, 4)}`); ok(count(h, /class="dg-t unk"/g) === N - 2, `못 만난 칸의 표시 ${count(h, /class="dg-t unk"/g)}`);
    ok(strip(card(h, 'gwihwa')).includes('윌오더위스프') && $('#codexSum').textContent.includes('2'), '만난 괴물은 그대로');
    // 퇴치한 수가 빠진 저장(옛 저장, 손댄 저장 코드)도 연다. 앞 판은 「퇴치 undefined」로 열렸고, 새 카드는 수에 쉼표를 찍다 멈췄다
    { meta.seen = {gwihwa: {s: 1}, imugi: {}, geuseunde: true}; let err = ''; try { h = open(); } catch (e) { err = e.message; } ok(!err && ['gwihwa', 'imugi', 'geuseunde'].every(id => strip(card(h, id)).includes('퇴치 0')) && !/undefined|NaN/.test(h), `퇴치 수가 빠진 저장에서 ${err || strip(card(h, 'gwihwa')).slice(0, 60)}`); }
    { meta.seen = {gwihwa: {s: 1, k: '<img src=x onerror=boom>'}, imugi: {s: 1, k: '12'}}; h = open(); ok(!/onerror/.test(h) && strip(card(h, 'gwihwa')).includes('퇴치 0') && strip(card(h, 'imugi')).includes('퇴치 12'), '저장에 든 태그가 화면의 틀로 들어감 ' + strip(card(h, 'gwihwa')).slice(0, 60)); }
    // 설정 「그림 다듬기」를 바꾸면 고르는 칸의 그림도 바뀐다(한 번 만든 그림을 계속 쓰지 않는다)
    { const s0 = meta.set.refine, sp = {n: null}, B = big, seen = []; big = (c, k) => (seen.push(c), B(c, k)); const E = ESPR.gwihwa, A = {id: 'on'}, Z = {id: 'off'}; Object.defineProperty(ESPR, 'gwihwa', {configurable: true, enumerable: true, writable: true, value: {...E, get n() { return meta.set.refine === 'off' ? Z : A; }}}); try { big = c => (seen.push(c), 'data:' + ((c && c.id) || '')); meta.set.refine = 'on'; const a = dgTile('gwihwa'); meta.set.refine = 'off'; const b = dgTile('gwihwa'); meta.set.refine = 'on'; const c = dgTile('gwihwa'), n = seen.length; dgTile('gwihwa'); ok(a !== b && a === c && seen.length === n, `「그림 다듬기」를 바꿔도 칸의 그림이 그대로 ${[a, b, c]} (${seen.length - n}번 더 만듦)`); } finally { big = B; ESPR.gwihwa = E; meta.set.refine = s0; } }
    // 다른 탭에는 도감의 것이 남지 않는다
    for (const t of ['task', 'anom', 'tale']) { codexTab = t; renderCodex(); ok(!/class="dg/.test(body()), t + ' 탭에 도감이 남음'); }
    // ⑤ 달이 찰수록 높은 등급
    const lit = c => { let n = 0; for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) if (dgLit(c, x, y) === 1) n++; return n; }, L = ['n', 'e', 'm', 'b'].map(lit); ok(L[0] > 10 && L[0] < L[1] && L[1] < L[2] && L[2] < L[3], `달의 밝은 칸 ${L}`);
    // ⑥ 놓이는 자리: 일반은 열셋이 떼로, 나머지는 하나. 물속 · 구름 · 하늘 · 빛무리는 도감에 있는 괴물에만
    for (const id in DG_AT) ok(K.includes(id) && ['sea', 'cloud', 'sky'].includes(DG_AT[id]), `자리 표 ${id} ${DG_AT[id]}`); for (const id in DG_GLOW) ok(K.includes(id), '빛무리 표 ' + id);
    for (const id of ['ineo', 'tanju', 'imugi', 'keunmegi']) ok(DG_AT[id] === 'sea', `물속 괴물 ${EN[id].n}이 땅에 서 있음`); for (const id of ['geumhyeol', 'inmyeonjo', 'haejungjo', 'mamyeongjo', 'geuseunsae', 'samdu']) ok(DG_AT[id] === 'sky', `나는 괴물 ${EN[id].n}이 땅에 서 있음`);
    for (const id of K) { const S = dgSpots(id); ok(S.length === (EN[id].c === 'n' ? 13 : 1) && S.every(s => s.x > 0 && s.x < 180 && s.y > 20 && s.y <= 149 && s.z >= 1), `${EN[id].n}의 자리 ${JSON.stringify(S[0])} (${S.length})`); }
    // 크기: 괴물은 정수 배로 키운다. 몸이 큰 것(거인의 갑옷 · 해적 · 선장)이 소수를 버리느라 자리의 3분의 1을 비우고 작게 서지 않는다(v0.84)
    if (typeof dgDense !== 'function' || typeof dgFit !== 'function') ok(false, '그림을 얼마나 촘촘히 그리나 dgDense · 얼마나 크게 그리나 dgFit');
    else {
      const LOSS = (id, w, h, D) => { const v = dgFit(id, Math.round(w * D), Math.round(h * D)).v; return Math.floor(v) / v; }; // 그림판의 크기는 반올림한 정수다
      let worst = [1], old = 0;
      for (const id of K) for (const [w, h] of [[560, 350], [562, 185], [640, 300], [360, 280], [398, 330], [328, 147], [420, 263], [740, 420], [900, 520], [458, 243.16], [466, 236.66], [343, 177.5], [288, 84.4]]) for (const dpr of [1, 2, 3]) { const D = dgDense(id, w, h, dpr), r = LOSS(id, w, h, D), base = Math.max(dpr, h < 120 ? 4 : w < 300 || h < 220 ? 2 : 1); if (r < worst[0]) worst = [r, EN[id].n, w, h, dpr, D]; if (LOSS(id, w, h, base) >= 0.75) { if (D !== base) old++; } else ok(D === base * 2, `${EN[id].n} ${w}×${h}: 촘촘함 ${D}`); }
      ok(worst[0] >= 0.75, '버리는 소수가 너무 큼 ' + worst); ok(!old, '크기가 맞던 것까지 바뀜 ' + old);
    }
    // 배경: 막 열과 바다. 모두 180×149칸 그림이고 글이 놓이는 바탕색이 있다
    const need = [...STAGES.keys()].map(i => String(i + 1)).concat('4w'); ok(need.every(k => DOGAM_BG[k]) && Object.keys(DOGAM_BG).length === need.length, '배경 ' + Object.keys(DOGAM_BG));
    for (const k in DOGAM_BG) { const [col, url] = DOGAM_BG[k], b = Buffer.from(url.split(',')[1], 'base64'); ok(/^#[0-9a-f]{6}$/.test(col) && url.startsWith('data:image/png;base64,') && b.readUInt32BE(16) === 180 && b.readUInt32BE(20) === 149, `배경 ${k}: ${col} ${b.readUInt32BE(16)}×${b.readUInt32BE(20)}`); }
    // ⑦ 도감 맨 아래에 있던 안내는 도움말로 옮겼다(없어지지 않음)
    helpTab = 'foe'; renderHelp(); ok(/저작권이 끝난 19세기 문학과 유럽 민담/.test($('#helpBody').innerHTML) && /게임 속 행동은 놀이에 맞게/.test($('#helpBody').innerHTML), '도움말에 괴물 이름과 유래의 안내가 없음');
    // ⑧ 시작 화면의 「퇴마 수첩」을 두 번 누르는 사람: 열린 직후에는 누름을 받지 않는다
    armUntil = 0; show('codex'); ok(armUntil - performance.now() > 300, '수첩이 열린 직후에 누름을 받음'); show(null);
  }
}
if (fails.length) { console.log('FAIL dogam_card (' + fails.length + ')\n  ' + fails.slice(0, 40).concat(fails.slice(40).slice(-6)).join('\n  ')); process.exitCode = 1; } else console.log('PASS dogam_card');
