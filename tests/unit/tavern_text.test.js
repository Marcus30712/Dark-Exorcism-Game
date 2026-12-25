// v0.63 선술집의 글: 세 줄짜리 안내 글을 없애고 내용을 쓰이는 자리로 옮겼다.
// 다음 막과 체력 회복은 「길 떠나기」 단추 안, 남은 실링 이야기는 가진 실링 옆, 「선술집」은 제목 위의 작은 글
const fsT = require('fs'), fails = [], ok = (c, m) => { if (!c) fails.push(m); };
{
  meta.set.story = false;
  const T = id => ($('#' + id) || {}).textContent || '';
  for (const st of [0, 4, 7, 8]) {
    newGame('professor', null, 0, 'normal', 'normal', 7);
    G.queue.length = 0;
    show(null);
    G.stage = st;
    G.kills = 321;
    G.coins = 77;
    openTavern();
    const s = STAGES[st], n = STAGES[st + 1], t = `${st + 1}막 뒤: `;
    ok(modal === 'tavern', t + '선술집이 열림 (' + modal + ')');
    ok(T('tavEye').includes(s.sub) && T('tavEye').includes('선술집'), t + '작은 글에 깬 막과 「선술집」 (' + T('tavEye') + ')');
    ok(T('tavTitle') === s.name + ' 평정', t + '제목은 깬 곳만 (' + T('tavTitle') + ')');
    ok(T('tavNext').includes(n.sub) && T('tavNext').includes(n.name) && T('tavNext').includes('30%'), t + '「길 떠나기」 안에 다음 막과 회복 (' + T('tavNext') + ')');
    ok(T('tavCoins').includes('77'), t + '가진 실링 (' + T('tavCoins') + ')');
  }
  // 단추에 적은 회복이 규칙과 같다
  G.P.hp = G.P.maxHp * 0.2;
  const h = G.P.hp;
  nextStage();
  ok(Math.abs(G.P.hp - h - G.P.maxHp * 0.3) < 1, '떠나면 정말로 30% 회복 (' + (((G.P.hp - h) / G.P.maxHp) * 100).toFixed(1) + '%)');
  const sh = fsT.readFileSync('src/shell.html', 'utf8'), box = sh.slice(sh.indexOf('id="tavern"'), sh.indexOf('</section>', sh.indexOf('id="tavern"')));
  ok(!/tavLede/.test(sh) && !/tavLede/.test(fsT.readFileSync('src/js/10_ui.js', 'utf8')), '옛 안내 글의 자리(tavLede)가 남음');
  ok(/<button[^>]*id="tavGo"[^>]*>길 떠나기<small id="tavNext">/.test(box), '다음 막은 「길 떠나기」 단추 안에');
  ok(/id="tavCoins"[\s\S]{0,60}<small>[^<]*수련장/.test(box), '남은 실링 이야기는 가진 실링 옆에');
}
if (fails.length) {
  console.log('FAIL tavern_text (' + fails.length + ')\n  ' + fails.join('\n  '));
  process.exitCode = 1;
} else console.log('PASS tavern_text');
