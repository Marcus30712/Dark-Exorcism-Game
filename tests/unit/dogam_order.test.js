// v0.75 괴물 도감의 차례: 막마다 일반 → 엘리트 → 중간 보스 → 막 보스. 표에 적힌 차례대로 늘어놓아 갈래가 섞여 있었다
// v0.76부터는 막마다 한 줄(.dg-r)의 칸(.dg-t)이다. 칸을 읽어 주는 글이 「이름 · 갈래」라, 화면에 나온 차례를 그 글로 읽는다
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
{
  const CAT = ['n', 'e', 'm', 'b', 's'], NAME = {n: '일반', e: '엘리트', m: '중간 보스', b: '막 보스', s: '곁가지 보스'}; // v0.77 곁가지 보스는 막 보스 다음
  for (const id of DOGAM_IDS) meta.seen[id] = {k: 3}; // 모두 만난 사람
  openCodex('title'); codexTab = 'dogam'; renderCodex();
  const html = $('#codexBody').innerHTML, acts = html.split('<div class="dg-r').slice(1); let all = 0;
  ok(acts.length === STAGES.length, `막의 수 ${acts.length}`);
  acts.forEach((h, i) => {
    // 화면에 나온 차례 그대로: 칸의 이름과 갈래
    const L = [...h.matchAll(/<button class="dg-t[^"]*"[^>]*aria-label="([^"]+) · ([^"·]+)"/g)].map(m => [m[1], CAT.find(c => NAME[c] === m[2].trim())]), want = DOGAM_IDS.filter(id => EN[id].st === i + 1); all += L.length;
    ok(L.length === want.length && want.every(id => L.filter(x => x[0] === EN[id].n).length === 1), `제${i + 1}막: 빠지거나 겹친 괴물 (${L.length} / ${want.length})`);
    ok(L.every((x, k) => !k || CAT.indexOf(x[1]) >= CAT.indexOf(L[k - 1][1])), `제${i + 1}막의 차례가 섞임: ${L.map(x => NAME[x[1]] || '?').join(' · ')}`);
    // 같은 갈래 안에서는 표의 차례 그대로
    for (const c of CAT) { const a = L.filter(x => x[1] === c).map(x => x[0]), b = want.filter(id => EN[id].c === c).map(id => EN[id].n); ok(a.join() === b.join(), `제${i + 1}막 ${NAME[c]}: ${a} (표 ${b})`); }
    ok(L.length && L.filter(x => x[1] !== 's').pop()[1] === 'b' && L[0][1] === 'n', `제${i + 1}막: 처음은 일반, 끝은 막 보스(곁가지 보스를 빼고)여야 함`);
  });
  ok(all === DOGAM_IDS.length, `도감에 나온 괴물 ${all} / ${DOGAM_IDS.length}`);
}
console.log(fails.length ? `FAIL dogam_order (${fails.length})\n  ` + fails.join('\n  ') : 'PASS dogam_order');
if (fails.length) process.exitCode = 1;
