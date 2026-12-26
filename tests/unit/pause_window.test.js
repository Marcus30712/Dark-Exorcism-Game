// v0.68 멈춤 창 한 화면. 앞 판의 표가 적어 주던 것이 하나도 빠지지 않아야 하고, 「출정 포기」는 두 번 눌러야 판이 끝난다(앞 판은 한 번에, 묻지 않고 끝났다)
// 화면 크기마다 한 장에 들어오는지와 실제로 누르는 것은 tests/browser/windows_fit.py(크롬) · windows_wk.py(사파리 엔진)
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
{
  const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), `${m}: ${JSON.stringify(a)} (기준 ${JSON.stringify(b)})`), strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), all = (h, L, m) => { const t = strip(h), x = L.filter(s => !t.includes(strip(s))); ok(!x.length, `${m}: 빠진 글 ${JSON.stringify(x)} — ${t.slice(0, 200)}`); };
  meta.set.story = false; meta.unl = [...new Set([...meta.unl, ...Object.keys(CHARS).map(k => 'char:' + k)])];
  const run = (cid, mode) => { newGame(cid, null, 0, 'normal', mode || 'normal', 7); G.queue.length = 0; show(null); };
  // ① 표: 앞 판의 열두 가지에 불길한 카드와 밤의 규칙까지. 큰 숫자 셋은 결과 창과 같다
  {
    run('gravedigger'); Object.assign(G, {stage: 6, kills: 12345, coins: 1777, curse: 3, cards: Object.keys(CARDS).slice(0, 3), hyung: Object.keys(HYUNG).slice(0, 2), night: Object.keys(NIGHT).slice(0, 2)}); G.P.lvl = 44; pickPet('bear'); G.pet.lv = 9; G.queue.length = 0; show(null); openPause(); const h = $('#pauseStats').innerHTML;
    all(h, ['막', stageLabel(), '버틴 시간', fmtT(totalTime()), '처치', '12,345', '레벨', '44', '직업', className(), '난이도', DIFFS[G.diff].n, '불운', '3', '펫', `${PETS.bear.n} Lv 9`, '실링', '1,777', '공격력', pct(G.P.might), '치명타', pct(G.P.crit), '타로 카드', ...G.cards.map(c => CARDS[c].n), '불길한 카드', ...G.hyung.map(c => HYUNG[c].n), '밤의 규칙', ...G.night.map(c => NIGHT[c].n)], '멈춤 창의 표');
    eq([modal, (h.match(/class="big3"/g) || []).length, (h.match(/<strong/g) || []).length], ['pause', 1, 14], '큰 숫자 셋과 열한 줄'); ok(/class="slot/.test($('#pauseBuild').innerHTML), '가진 것의 그림이 없음');
    const one = s => (s.match(/<div class="big3">[\s\S]*?<\/div><\/div>/) || [''])[0]; G.archR = {t: 1, dmg: [], tot: 1, combo: 0, q: 0, cid: G.cid, w: {}}; ok(one(h) && one(h) === one(overHTML(0)), '큰 숫자 셋이 결과 창과 다름');
    G.loop = 2; G.stage = 9; ok(/class="k l"/.test(statHTML()), '「제10막 · 3바퀴」는 작은 글씨로'); G.mode = 'rush'; G.loop = 0; all(statHTML(), ['원정', '10 / 10'], '원정의 멈춤 창'); G.cards = []; G.hyung = []; G.night = []; G.pet = null; const e = statHTML(); all(e, ['펫', '없음', '타로 카드'], '빈손일 때'); ok(!/불길한 카드|밤의 규칙|NaN|undefined/.test(e), '없는 것은 적지 않음 ' + strip(e));
  }
  // ② 「출정 포기」: 3초 안에 두 번. 두 번 톡톡 누르는 것(0.35초 안)은 한 번으로 친다. 3초가 지나거나 창이 바뀌면 처음부터
  {
    let now = 5000, T = []; const pn = performance.now, st = setTimeout, ct = clearTimeout, Q = $('#quitBtn'), cl = Q.classList; let sure = false; Q.classList = {...cl, toggle: (n, v) => { if (n === 'sure') sure = v; }, contains: n => n === 'sure' && sure};
    performance.now = () => now; setTimeout = (f, ms) => { T.push({f, at: now + (ms || 0)}); return T.length; }; clearTimeout = i => { if (T[i - 1]) T[i - 1].f = null; }; const go = ms => { now += ms; for (const t of T) if (t.f && t.at <= now) { const f = t.f; t.f = null; f(); } }, fresh = () => { T = []; run('professor'); openPause(); go(1000); }, state = () => [G.over || false, modal, sure];
    try {
      fresh(); Q.onclick(); eq(state(), [false, 'pause', true], '한 번 눌렀을 때 판이 끝나지 않고 되묻기'); go(100); Q.onclick(); eq(state(), [false, 'pause', true], '0.1초 만에 또 누른 것은 치지 않음'); go(400); Q.onclick(); eq([G.over, sure], [true, false], '한 번 더 누르면 판이 끝남'); go(1500); eq(modal, 'over', '결과 창으로');
      fresh(); Q.onclick(); go(2900); eq(state(), [false, 'pause', true], '2.9초까지는 기다림'); go(200); eq(state(), [false, 'pause', false], '3초가 지나면 되돌아감'); Q.onclick(); eq(state(), [false, 'pause', true], '되돌아간 뒤에는 다시 한 번째');
      fresh(); Q.onclick(); go(500); $('#pauseStat').onclick(); eq([modal, sure], ['status', false], '상태창에 가면 되돌아감'); closeStatus(); go(500); Q.onclick(); eq(state(), [false, 'pause', true], '상태창에 다녀온 뒤에는 다시 한 번째');
      fresh(); Q.onclick(); go(500); $('#resumeBtn').onclick(); eq([modal, sure], [null, false], '「계속」을 누르면 되돌아감'); openPause(); go(500); Q.onclick(); eq(state(), [false, 'pause', true], '다시 멈춘 뒤에도 첫 번째');
    } catch (e) { ok(false, '누르다 멈춤 ' + e.message); } finally { performance.now = pn; setTimeout = st; clearTimeout = ct; Q.classList = cl; show(null); }
  }
  // ③ 창의 틀: 다섯 단추, 되묻는 글은 틀에 두어 언어를 바꿀 때 함께 바뀐다. 앞에 보던 창을 내려 두었어도 맨 위에서 열린다
  {
    const m = (fs.readFileSync('src/shell.html', 'utf8').match(/<section class="screen" id="pause"[\s\S]*?<\/section>/) || [''])[0], q = (m.match(/<button[^>]*id="quitBtn"[\s\S]*?<\/button>/) || [''])[0];
    for (const id of ['resumeBtn', 'pauseStat', 'pauseHelp', 'pauseSet', 'quitBtn', 'pauseStats', 'pauseBuild']) ok(m.includes(`id="${id}"`), '틀에 없음 ' + id); ok(!/PAUSED/.test(m), '제목 위의 작은 영어 글이 남음'); ok(/<span>출정 포기<\/span><span>정말 포기\?<\/span>/.test(q), '「출정 포기」와 「정말 포기?」가 틀에 있어야 함 ' + q);
    run('professor'); $('#overlay').scrollTop = 90; openPause(); eq($('#overlay').scrollTop, 0, '내려간 채로 열림'); show(null);
  }
}
if (fails.length) { console.log('FAIL pause_window (' + fails.length + ')\n  ' + fails.slice(0, 40).join('\n  ')); process.exitCode = 1; } else console.log('PASS pause_window');
