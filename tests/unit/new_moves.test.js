// v0.69 새 기술 여든 가지를 하나하나 돌려 본다. 설계 docs/superpowers/specs/2026-12-27-difficulty-moves-design.md
// @include tests/lib/dodge_bot.js
meta.set.story = false;
fullOn = () => true;
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null, SHOW = !!process.env.SHOW;
const kinds = {};
for (const s of STAGES) { kinds[s.elite] = 'e'; kinds[s.elite2] = 'e'; kinds[s.mid] = 'm'; kinds[s.boss] = 'b'; }
const ids = Object.keys(kinds);
// ── 표
ok(ids.length === 40, '강적 마흔 ' + ids.length);
if (!ONLY) {
  for (const id of ids) ok(NEWM[id] && NEWM[id].length === 2, `${id} ${EN[id].n}: 새 기술 둘이 없음`);
  ok(Object.keys(NEWM).every(id => kinds[id]), '표에 강적이 아닌 것이 있음 ' + Object.keys(NEWM).filter(id => !kinds[id]));
  const names = Object.values(NEWM).flat().map(m => m.n), old = new Set(ids.flatMap(id => (BOSS[id] ? [BOSS[id], BOSS[id].p2, BOSS[id].p3].filter(Boolean).flatMap(p => [...(p.skills || p.add).map(k => BSK[k].label), ...p.ults.map(u => u.n)]) : [])));
  ok(new Set(names).size === 80, '이름 여든이 모두 다름 ' + new Set(names).size);
  ok(!names.some(n => old.has(n)), '지금 있는 기술과 같은 이름 ' + names.filter(n => old.has(n)));
}
// 예고가 짧아도 되는 것(설계서의 예외)
const SHORT = {'사냥감의 표시': 0.7, '빨라지는 춤': 0.45, '보이지 않는 발굽': 0.55};
// 가만히 있어야 사는 것: 선 사람이 오히려 덜 맞는다
const STAY = new Set(['두 개의 바늘', '멎은 춤']);
// 지금 기술들을 같은 자로 잰 값(v0.68): 가만히 선 사람 · 걷는 사람 · 피하는 사람이 한 번에 맞는 수의 위쪽 4분의 1
// walk = [보통부터, 어려움에서만] 하나하나의 한계, mean = 그 무리의 평균(하나가 세면 다른 것이 순해야 한다).
// 같은 장면에서 견준 받는 피해가 v0.68의 1.0배 안팎(보통 사람: 보통 0.86~1.04, 어려움 0.87~1.02)이 되도록 맞춘 값이다. 처음 모습의 길이로 잰다
const LIM = {
  e: {still: 3.2, walk: [1.7, 1.9], mean: [1.05, 1.3], bot: 0.3, sec: 4.2},
  m: {still: 4, walk: [1.7, 2.2], mean: [1.1, 1.4], bot: 0.6, sec: 4},
  b: {still: 4, walk: [2.3, 2.7], mean: [1.4, 1.6], bot: 0.6, sec: 4.2}
};
/* 경고의 모양: 한곳에서 뻗는 줄이 다섯 갈래(별)나 네 갈래(십자)로 고르게 벌어지거나, 한가운데가 겹치는 두 줄이 직각이면 그 모양의 이름을 돌려준다 */
const shapeOf = W => {
  const L = W.filter(w => w.kind === 'line' && !w.friendly && w.dmg), G9 = [], turn = a => ((a % TAU) + TAU) % TAU;
  for (const w of L) {
    const g = G9.find(q => Math.hypot(q[0].x - w.x, q[0].y - w.y) < 3 && Math.abs(q[0].max - w.max) < 0.03 && Math.abs(q[0].t - w.t) < 0.03);
    if (g) g.push(w);
    else G9.push([w]);
  }
  for (const g of G9)
    if (g.length === 5 || g.length === 4) {
      const A = g.map(w => turn(w.a)).sort((a, b) => a - b), D = A.map((a, i) => turn((A[i + 1] === undefined ? A[0] + TAU : A[i + 1]) - a));
      if (D.every(d => Math.abs(d - TAU / g.length) < 0.12)) return g.length === 5 ? '다섯 갈래 별' : '십자';
    }
  const mid = w => [w.x + (Math.cos(w.a) * w.len) / 2, w.y + (Math.sin(w.a) * w.len) / 2];
  for (let i = 0; i < L.length; i++)
    for (let j = i + 1; j < L.length; j++) {
      const [a, b2] = mid(L[i]), [c, d] = mid(L[j]), q = Math.abs(Math.cos(L[i].a - L[j].a));
      if (q < 0.17 && Math.hypot(a - c, b2 - d) < Math.min(L[i].len, L[j].len) * 0.2) return '십자';
    }
  return '';
};
const MEAN = {};
let ROOT = 0;
const N = +(process.env.N || 12);
for (const id of ids) {
  if (!NEWM[id] || (ONLY && !ONLY.includes(id))) continue;
  NEWM[id].forEach((m, i) => {
    const who = `${EN[id].n} 「${m.n}」`, L = LIM[kinds[id]];
    ok(m.n && m.d && m.sec > 0 && typeof m.f === 'function', who + ' 표의 칸이 빔');
    // ① 규칙: 위험한 것을 만들고, 숫자는 지금 값, 예고 0.7초, 무적 · 숨김 없음, 끝나고 뒷정리
    {
      const e = dbSetup(id, 'hard', 7, BOSS[id] ? 80 : 60), P = G.P;
      const boss = !!e.boss, WD9 = boss ? bdmg() : bdmg() * 0.8, BD = (8 + act2S(3.5)) * G.mods.eBul, ZD = boss ? bkZoneDmg() : 4 + G.stage * 2;
      const sc0 = e.sc, spr0 = e.spr, s20 = e.spr2, r0 = e.r, D = damagePlayer, seen = new Set();
      damagePlayer = () => {};
      let shape = '', haz = 0, short = 9, badW = null, badB = null, badZ = null, inv = false, noArt = '', err = '', end = null, far = 0;
      const [act, busy] = dbNew(i);
      try {
        act(e);
        for (let f = 0; f < 60 * 12; f++) {
          e.et = e.nT = 1e9;
          if (boss && !e.act) e.cd = 1e9;
          e.dmg = 0;
          for (const q of G.enemies) if (q !== e) q.dead = true;
          G.enemies = [e];
          P.iframe = 9;
          for (const w of G.warns) {
            if (seen.has(w) || w.friendly) continue;
            seen.add(w);
            if (!w.dmg) continue;
            haz++;
            if (!w.follow) short = Math.min(short, w.max);
            if (Math.abs(w.dmg - WD9) > 1e-6) badW = w.dmg;
            if (!boss && w.own !== id) badW = '몫 ' + w.own;
          }
          for (const q of G.ebul) {
            if (seen.has(q)) continue;
            seen.add(q);
            haz++;
            if (Math.abs(q.dmg - BD) > 1e-6 || (!boss && q.own !== id)) badB = q.dmg + ' ' + q.own;
            if (q.spr && !ESPR[q.spr]) noArt = q.spr;
          }
          for (const z of G.ezones) if (z.nm && !z.slow && Math.abs(z.dmg - ZD) > 1e-6) badZ = z.dmg;
          for (const p of e.nmP || []) if (!ESPR[p.spr]) noArt = p.spr;
          for (const p of G.fx) if (p.t === 'runner' && !ESPR[p.spr]) noArt = p.spr;
          if (e.inv || e.hidden) inv = true;
          if (modal) { G.queue.length = 0; show(null); }
          update(1 / 60);
          shape = shape || shapeOf(G.warns);
          if (f % 9 === 0) render();
          far = Math.max(far, Math.hypot(e.x - P.x, e.y - P.y));
          if (!busy(e)) { end = f / 60; break; }
        }
      } catch (x) { err = x.message; }
      damagePlayer = D;
      ok(!err, `${who} 오류: ${err}`);
      ok(!shape, `${who} 경고의 모양이 ${shape}`);
      ok(end !== null && end <= L.sec, `${who} 가 끝나는 때 ${end} (${L.sec}초 안)`);
      ok(haz > 0, `${who} 위험한 것이 없음`);
      ok(short >= (SHORT[m.n] || 0.7) - 1e-6, `${who} 예고가 짧음 ${short.toFixed(2)}`);
      ok(badW === null && badB === null && badZ === null, `${who} 피해가 지금 값이 아님: 예고 ${badW} · 탄 ${badB} · 장판 ${badZ}`);
      ok(!inv, `${who} 무적이나 숨김을 켬`);
      ok(!noArt, `${who} 그림이 없음: ${noArt}`);
      ok(e.sc === sc0 && e.spr === spr0 && e.spr2 === s20 && e.r === r0, `${who} 끝난 뒤 모습이 다름`);
      ok(!e.nm && !(e.nmP || []).some(p => !p.keep) && !G.pull && !G.wind, `${who} 끝난 뒤 물건 · 끌림 · 바람이 남음`);
      ok(far < 260, `${who} 괴물이 화면 밖으로 나감 ${far | 0}`);
    }
    // 몸에서 뻗는 줄로 시작하는 기술은, 붙어 있던 사람에게서 물러난 뒤에 쓴다(붙은 채로 뻗으면 볼 틈이 없다)
    {
      const cast = dist => { const e = dbSetup(id, 'hard', 3, dist); dbNew(i)[0](e); update(1 / 60); return e; };
      const a = cast(90), root = G.warns.some(w => w.kind === 'line' && w.dmg && Math.hypot(w.x - a.x, w.y - a.y) < 12);
      const e = cast(10), d = Math.hypot(e.x - G.P.x, e.y - G.P.y);
      if (root) ok(d >= 36, `${who} 붙어 있는 채로 뻗음 (${d.toFixed(0)}칸)`);
      ROOT += root;
    }
    // ② 피할 수 있는가 · 무섭기는 한가
    {
      const R = dbRate(id, 'hard', dbNew(i), N);
      ((MEAN[kinds[id]] || (MEAN[kinds[id]] = [[], []]))[i]).push(R.walk);
      if (SHOW) console.log(kinds[id], id, i + 1, m.n, '선', R.still.toFixed(2), '걷는', R.walk.toFixed(2), '피하는', R.bot.toFixed(2), '초', R.end.toFixed(1));
      ok(R.bot <= L.bot, `${who} 피하는 사람이 ${R.bot.toFixed(2)}대 (${L.bot} 이하)`);
      ok(R.walk <= L.walk[i], `${who} 걷는 사람이 ${R.walk.toFixed(2)}대 (${L.walk[i]} 이하)`);
      // 가만히 있으라는 기술: 그동안 괴물이 걸어와 몸으로 때리지도 않는다(변신한 뒤에도)
      if (STAY.has(m.n))
        for (const p2 of [0, 1]) {
          const near = Array.from({length: 12}, (_, k) => dbCast(id, 'hard', k + 1, 'still', ...dbNew(i), {p2})).map(q => q.near);
          ok(Math.min(...near) > 0, `${who} 가만히 서 있는데 몸에 닿음(${p2 ? '변신한 뒤' : '처음 모습'}) ${near.filter(v => v <= 0).length}/12`);
        }
      if (STAY.has(m.n)) ok(R.still <= 0.2 && R.walk >= 0.5, `${who} 가만히 있으면 살고 걸으면 맞는다 (선 ${R.still.toFixed(2)} · 걷는 ${R.walk.toFixed(2)})`);
      // 변신한 뒤에는 한 박자 더: 그래도 피할 수 있고, 정한 만큼만 길어진다
      if (BOSS[id]) {
        const Q = dbRate(id, 'hard', dbNew(i), Math.max(4, N >> 1), {p2: 1, hows: ['bot']});
        ok(m.more > 0 && Math.abs(Q.end - R.end - m.more) < 0.25, `${who} 변신한 뒤 길어지는 시간 ${(Q.end - R.end).toFixed(2)} (${m.more})`);
        ok(Q.bot <= L.bot * 1.5, `${who} 변신한 뒤 피하는 사람이 ${Q.bot.toFixed(2)}대 (${L.bot * 1.5} 이하)`);
        if (SHOW) console.log('   변신 뒤 피하는', Q.bot.toFixed(2), '초', Q.end.toFixed(1));
      }
      if (!STAY.has(m.n)) ok(R.still >= 0.5 && R.still <= L.still, `${who} 가만히 선 사람이 ${R.still.toFixed(2)}대 (0.5~${L.still})`);
    }
  });
}
if (!ONLY) ok(ROOT >= 14, '몸에서 뻗는 기술의 수 ' + ROOT);
if (!ONLY)
  for (const k in MEAN)
    MEAN[k].forEach((L, i) => {
      const m = dbMean(L);
      if (SHOW) console.log('평균', k, i + 1, m.toFixed(2));
      ok(m <= LIM[k].mean[i], `${{e: '엘리트', m: '중간 보스', b: '막 보스'}[k]} ${i ? '둘째' : '첫째'} 기술: 걷는 사람이 맞는 평균 ${m.toFixed(2)} (${LIM[k].mean[i]} 이하)`);
    });
console.log(fails.length ? 'FAIL new_moves (' + fails.length + ')\n - ' + fails.slice(0, 60).join('\n - ') : 'PASS new_moves');
process.exitCode = fails.length ? 1 : 0;
