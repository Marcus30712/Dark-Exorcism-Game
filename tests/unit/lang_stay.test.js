// v0.82 처음 온 사람이 본 언어는 다음에 와도 그대로다. (고치기 전: 켤 때 저장이 언어 없이 먼저 적혀, 영어로 처음 연 사람이 보기만 하고 나갔다 오면 「예전부터 하던 사람」으로 보고 한국어로 열렸다. v0.45부터)
{
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  const nav = l => Object.defineProperty(navigator, 'language', {value: l, configurable: true, writable: true});
  const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
  ok((saved.set || {}).lang === LANG, '켜자마자 정한 언어가 저장에 없음: ' + JSON.stringify((saved.set || {}).lang) + ' (지금 ' + LANG + ')');
  // 언어가 적히지 않은 저장: 한 판이라도 한 사람은 예전부터 하던 사람(한국어), 아무것도 하지 않은 저장은 처음 온 사람(기기의 언어)
  const keep = JSON.stringify(meta);
  for (const [name, set, want] of [['아무것도 하지 않은 저장', {}, 'en'], ['실링이 있는 저장', {coins: 12}, 'ko'], ['이룬 과업이 있는 저장', {done: ['k100']}, 'ko'], ['기록이 있는 저장', {stats: {kills: 3}}, 'ko']]) {
    meta = metaFill({...set}); delete meta.set.lang; saveHad = true; nav('en-US'); ok(detectLang() === want, `${name} + 영어 기기 → ${detectLang()} (기대 ${want})`); nav('ko-KR'); ok(detectLang() === 'ko', name + ' + 한국어 기기 → 한국어');
  }
  meta = JSON.parse(keep);
  if (fails.length) { console.log('FAIL lang_stay (' + fails.length + ')\n  ' + fails.join('\n  ')); process.exitCode = 1; } else console.log('PASS lang_stay');
}
