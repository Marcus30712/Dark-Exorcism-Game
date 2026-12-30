// v0.82 창이 떠 있을 때의 글쇠. (고치기 전: Tab이 어디서나 막혀 자판으로는 단추에 갈 수 없었고, 설정의 소리 막대에서 화살표가, 스위치에서 빈칸이 듣지 않았다)
{
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  let now = 1000; performance.now = () => now; meta.set.story = false; damagePlayer = () => {};
  const send = (type, code, o) => { let off = false, end = false; for (const f of __ev[type] || []) if (!end) f({code, key: '', repeat: false, target: {}, preventDefault() { off = true; }, stopImmediatePropagation() { end = true; }, ...o}); return off; };
  const down = (code, o) => send('keydown', code, o), up = code => send('keyup', code), tap = code => { const a = down(code); up(code); return a; };
  const open = id => { show(id); now += 1000; };
  const fight = () => { newGame('professor', null, 0, 'normal', 'normal', 7); G.queue.length = 0; open(null); };
  const body = document.body, at = x => { document.activeElement = x; };
  const btn = {tagName: 'BUTTON', id: 'b', blur() {}, focus() {}}, box = {tagName: 'INPUT', id: 'i', blur() {}, focus() {}};
  at(body);
  // ① 싸우는 중에는 지금까지와 같다
  fight();
  for (const k of ['ArrowLeft', 'ArrowDown', 'Space']) ok(tap(k), '싸우는 중의 ' + k + '는 브라우저에 넘기지 않음');
  ok(tap('Tab') && modal === 'status', '싸우는 중의 Tab은 상태창을 엶: ' + modal); now += 1000; ok(tap('Tab') && modal === null, '상태창의 Tab은 닫음: ' + modal);
  now += 1000; down('Tab'); for (let i = 0; i < 5; i++) { now += 60; down('Tab', {repeat: true}); } up('Tab'); ok(modal === 'status', '누르고 있어도 여닫기를 되풀이하지 않음: ' + modal); open(null);
  now += 1000; G.over = true; ok(tap('Tab') && modal === null, '쓰러지고 결과 창이 뜨기 전의 Tab이 브라우저로 넘어감(그 뒤의 글쇠가 게임에 닿지 않음)'); G.over = false;
  // ② 창에서는 화살표와 빈칸을 브라우저에 맡긴다. Tab은 상태창을 열지 않는다
  for (const id of ['title', 'prep', 'shop', 'codex', 'settings', 'help', 'hub', 'arch', 'tavern', 'pause', 'over', 'levelup', 'pick', 'petpick']) {
    open(id);
    for (const k of ['ArrowLeft', 'ArrowDown', 'Space', 'Tab']) { const off = tap(k); ok((k === 'Tab' || !off) && modal === id, `${id} 창의 ${k}: 막힘 ${off} · 창 ${modal}`); if (modal !== id) open(id); }
  }
  // ③ 멈춤 창의 상태창은 C로 여닫는다
  open(null); tap('KeyP'); ok(modal === 'pause', 'P로 멈춤'); now += 1000; tap('KeyC'); ok(modal === 'status', 'C로 상태창'); now += 1000; tap('KeyC'); ok(modal === 'pause', 'C로 멈춤 창에 돌아옴: ' + modal); open(null);
  // ④ 걷다가 창이 뜨면 그 글쇠는 뗄 때까지 듣지 않는다. 떼었다 다시 누르면 듣고, 누르고 있어도 듣는다
  for (const k of ['ArrowDown', 'Space']) {
    down(k); open('tavern'); ok(down(k, {repeat: true}), `창이 뜨기 전부터 누르던 ${k}가 창을 움직임`); up(k); ok(!down(k) && !down(k, {repeat: true}), `창에서 새로 누른 ${k}를 막음`); up(k); open(null);
  }
  // ⑤ 마우스로 누른 단추를 빈칸이 다시 누르지 않는다(빈칸은 싸움의 「부름」). Tab으로 옮겨 간 단추와 입력 칸은 눌린다
  open('tavern'); send('pointerdown'); at(btn); ok(down('Space') && up('Space'), '마우스로 누른 단추를 빈칸이 다시 누름'); ok(!down('Enter'), 'Enter는 그대로'); up('Enter');
  tap('Tab'); ok(!down('Space') && !up('Space'), 'Tab으로 옮겨 간 단추를 빈칸으로 누를 수 있음');
  ok(!down('Enter') && down('Enter', {repeat: true}), 'Enter를 누르고 있으면 단추가 되풀이해 눌림(「출정 포기」는 두 번이면 판이 끝난다)'); up('Enter'); ok(!down('Enter'), '떼었다 누른 Enter'); up('Enter');
  send('pointerdown'); ok(down('Space'), '마우스를 다시 쓰면 막음'); up('Space'); at(box); ok(!down('Space') && !up('Space'), '스위치 · 글 칸의 빈칸은 막지 않음');
  // ⑥ 아무것도 고르지 않았으면 움직이는 글쇠가 창을 굴린다. Tab은 창의 처음부터, 글쇠를 안 쓰면 아무것도 하지 않는다
  let rolled = 0; $('#overlay').focus = () => { rolled++; at($('#overlay')); }; $('#overlay').id = 'overlay';
  at(body); open('help'); ok(!rolled, '창을 열기만 했는데 초점을 옮김'); tap('Tab'); ok(!rolled, 'Tab이 초점을 덮개로 옮김'); tap('PageDown'); ok(rolled === 1, '움직이는 글쇠가 창을 굴릴 수 있게 함 ' + rolled);
  at(btn); tap('ArrowDown'); ok(rolled === 1, '고른 단추가 있으면 그대로 둠');
  // ⑦ Tab은 창의 단추를 차례대로 옮겨 다닌다: 아무것도 고르지 않았으면 처음(Shift면 끝)부터. 판이 있으면 창 안에서 돌고, 없으면 맨 끝에서 브라우저로 나간다
  global.getComputedStyle = () => ({visibility: 'visible'});
  const mk = (id, more) => ({tagName: 'BUTTON', id, disabled: false, isConnected: true, blur() { at(body); }, focus() { at(this); }, getClientRects: () => [1], closest: () => null, matches: () => false, ...more});
  const put = (id, L) => { $('#' + id).querySelectorAll = () => L; return L; }, on = () => (document.activeElement === body ? '(없음)' : document.activeElement.id), tab = shiftKey => { const off = down('Tab', {shiftKey}); up('Tab'); return off; };
  const S3 = [mk('a'), mk('b'), mk('c')]; put('pause', S3); put('title', S3); put('tavern', S3); open('pause');
  const walk = (n, sh) => { const L = []; for (let i = 0; i < n; i++) { tab(sh); L.push(on()); } return L.join(); };
  at(body); ok(walk(4) === 'a,b,c,a', '판이 있는 창의 Tab ' + on()); at(body); ok(walk(4, true) === 'c,b,a,c', '거꾸로 ' + on());
  G.over = true; at(body); open('title'); ok(walk(3) === 'a,b,c' && !tab() && on() === 'c', '판이 없으면 맨 끝에서 브라우저로 나감 ' + on()); at(S3[0]); ok(!tab(true), '판이 없으면 맨 앞에서 거꾸로 나감'); G.over = false;
  // ⑧ 누른 단추가 새로 그려지면 그 단추로 돌아온다. 더 누를 수 없으면 아무것도 고르지 않고, 다음 Tab이 그 자리에서 이어 간다(옆의 단추로 옮기면 이어 누르던 빈칸이 다른 것을 산다)
  const click = () => { for (const f of __ev.click || []) f({}); }, press = (id, L, i, next) => { put(id, L); open(id); at(body); for (let k = 0; k <= i; k++) tab(); const was = on(), st = setTimeout, jobs = []; setTimeout = f => jobs.push(f); click(); next(); setTimeout = st; for (const f of jobs) f(); return was; };
  let N = [mk('a'), mk('b'), mk('c')]; ok(press('tavern', S3, 1, () => { put('tavern', N); at(body); }) === 'b' && on() === 'b' && document.activeElement === N[1], '다시 그린 단추로 돌아오지 않음 ' + on());
  N = [mk('a'), mk('b', {disabled: true}), mk('c')]; press('tavern', S3, 1, () => { put('tavern', N); at(body); }); ok(on() === '(없음)', '더 누를 수 없는 단추 대신 다른 단추로 옮겨 감: ' + on()); tab(); ok(on() === 'c', '그다음 Tab이 그 자리에서 이어 가지 않음: ' + on());
  press('tavern', S3, 1, () => { put('tavern', N); at(N[1]); }); ok((tab(true), on()) === 'a', '막힌 단추에 초점이 남아 있을 때의 거꾸로 Tab: ' + on());
  const X = [mk(''), mk(''), mk('')], Y = [mk(''), mk(''), mk('')]; press('hub', X, 1, () => { put('hub', Y); at(body); }); ok(document.activeElement === Y[1], '이름표 없는 단추(안내서의 갈래)는 같은 자리로'); press('hub', X, 1, () => { put('hub', Y.slice(0, 2)); at(body); }); ok(on() === '(없음)', '이름표 없는 단추의 수가 바뀌면 옮기지 않음');
  // 고르고 나서 새로 열린 창(이어진 레벨업)은 다른 창이다: 앞에 누른 자리를 이어받지 않는다
  put('levelup', S3); press('levelup', S3, 1, () => { show(null); show('levelup'); at(body); }); ok(on() === '(없음)', '이어진 레벨업 창에서 앞에 고른 자리가 저절로 골라짐: ' + on()); open('tavern');
  // ⑨ 새 판 팝업이 떠 있으면 그 단추들 사이에서만 옮긴다
  G.over = true; put('title', S3); const U = put('updPop', [mk('go'), mk('later')]); open('title'); at(body); UPD.open = true; ok(walk(3) === 'go,later,go', '새 판 팝업의 Tab ' + on()); UPD.open = false; G.over = false; at(body);
  // ⑩ 완전판 코드를 치는 칸은 건드리지 않는다
  at(body); open('code'); ok(!down('Space', {target: {className: 'codein'}}) && modal === 'code', '코드 칸');
  if (fails.length) { console.log('FAIL win_keys (' + fails.length + ')\n  ' + fails.slice(0, 16).join('\n  ')); process.exitCode = 1; } else console.log('PASS win_keys');
}
