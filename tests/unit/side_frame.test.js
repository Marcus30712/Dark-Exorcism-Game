// v0.77 곁가지 막의 틀: 문이 열리는 때 · 이기고 받는 상 · 체험판 · 이름 · 창이 떠 있는 동안의 시계
{
  const fs = require('fs'), fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  meta.set.story = false;
  const has = typeof hidOpen === 'function' && typeof hidReward === 'function' && typeof hidAt === 'function';
  ok(has, '틀의 함수 hidAt · hidOpen · hidReward');
  const go = (st, mode = 'normal') => { newGame('professor', null, 0, 'normal', mode, 5); show(null); G.queue.length = 0; G.weapons.length = 0; G.stage = st; G.bossDone = true; G.st = 120; G.P.x = 500; G.P.y = -300; G.P.regen = 0; };
  const eye = () => $('#pickEye').textContent;
  const door = st => { go(st); $('#tavGo').onclick(); return eye() === '곁가지 막' && pickFns.length === 2; };
  const run = (sec, f) => { for (let i = 0; i < sec * 60 && G.hid && !modal; i++) { G.P.iframe = 9; G.enemies.length = 0; if (f) f(); G.queue.length = 0; if (!modal) update(1 / 60); } };
  if (has) {
    // 1. 문이 열리는 막
    const at = Object.values(HID).map(h => h.at).sort((a, b) => a - b);
    ok(new Set(at).size === at.length && at.every(a => a >= 0 && a <= 9), '막마다 방은 하나 ' + at);
    ok([2, 4, 5].join() === ['train', 'house', 'ball'].map(k => HID[k].at).sort((a, b) => a - b).join() && HID.house.at === 4, '저택은 5막 뒤로 옮김 ' + HID.house.at);
    for (let st = 0; st < 9; st++) { const w = at.includes(st), d = door(st); ok(d === w, (st + 1) + '막 뒤의 문 ' + d + ' (있어야 함: ' + w + ')'); }
    go(9); ok(hidOpen(9) === (hidAt(9) || null), '10막 뒤(선술집이 아니라 백작이 쓰러진 뒤에 부른다)');
    // 체험판: trial 표시가 있는 방만
    { const f = fullOn; fullOn = () => false; for (let st = 0; st < 10; st++) { go(st); const k = hidOpen(st); ok(k === (at.includes(st) && HID[hidAt(st)].trial ? hidAt(st) : null), '체험판 ' + (st + 1) + '막 뒤 ' + k); } ok(Object.values(HID).filter(h => h.trial).every(h => h.at === 0), '체험판에서 열리는 것은 1막 뒤뿐'); fullOn = f; }
    // 둘째 바퀴 · 원정
    go(2); G.loop = 1; ok(hidOpen(2) === null, '둘째 바퀴에는 없음'); go(2, 'rush'); ok(hidOpen(2) === null, '원정에는 없음');
    // 2. 상
    const R10 = [...Array(10).keys()].map(hidReward);
    ok(R10.map(r => r.coins).join() === '10,10,0,10,10,0,10,10,0,20', '실링 ' + R10.map(r => r.coins)); ok(R10.map(r => r.bless).join() === '0,0,1,0,0,1,0,0,1,0', '가호 ' + R10.map(r => r.bless));
    // 가호가 없는 방: 이기면 가호 창 없이 실링과 체력 가득, 곧장 갈림길
    { go(4); $('#tavGo').onclick(); pickFns[0](); ok(G.hid && G.hid.k === 'house', '5막 뒤 저택'); const c = G.coins; G.P.hp = 5; hidEnd(true); run(3); ok(!G.hid && modal === 'pick' && /갈림길/.test($('#pickTitle').textContent), '가호 창 없이 갈림길로 (' + modal + ')'); ok(Math.round(G.coins - c) === 10, '실링 +' + (G.coins - c)); ok(G.P.hp === G.P.maxHp, '체력 가득'); }
    // 가호가 있는 방은 지금 그대로
    { go(5); $('#tavGo').onclick(); pickFns[0](); const c = G.coins; hidEnd(true); run(3); ok(!G.hid && modal === 'bless', '6막 뒤는 가호 창 (' + modal + ')'); ok(G.coins === c, '실링은 그대로'); }
    // 지면 아무것도 없음
    { go(4); G.P.hp = G.P.maxHp * 0.5; const h = G.P.hp, c = G.coins; $('#tavGo').onclick(); pickFns[0](); hidEnd(false); run(3); ok(Math.abs(G.P.hp - h) < 1e-6 && G.coins === c, '지면 들어올 때 체력, 상 없음'); }
    // 고르는 창의 글이 상과 맞음
    { go(4); $('#tavGo').onclick(); const t = $('#pickCards').innerHTML || ''; void t; const P0 = openPick; let L = null; openPick = (a, b2, c, l) => { L = l; }; go(4); hidGate(() => {}); const five = JSON.stringify(L); go(5); hidGate(() => {}); const six = JSON.stringify(L); openPick = P0; ok(/10실링/.test(five) && !/가호/.test(five), '5막 뒤 문의 글 ' + five.slice(0, 200)); ok(/가호/.test(six) && !/실링/.test(six), '6막 뒤 문의 글'); }
    // 3. 창이 떠 있는 동안 방의 시계가 멈춤(진짜 장면 돌리기로)
    { go(2); $('#tavGo').onclick(); pickFns[0](); let t = 1e6; const tick = n => { for (let i = 0; i < n; i++) { G.P.iframe = 9; frame((t += 1000 / 60)); } }; tick(60); const a = G.hid.t; ok(a > 0.5, '방의 시계가 감 ' + a); openLevel(); ok(modal === 'levelup', '방 안의 레벨업 창 ' + modal); tick(180); ok(G.hid && G.hid.t === a, '창이 떠 있는 3초 동안 그대로 ' + (G.hid && G.hid.t)); show(null); G.queue.length = 0; tick(30); ok(G.hid.t > a, '닫으면 이어짐'); }
    // 4. 방 하나가 갖출 것
    for (const k in HID) { const E = HID[k]; for (const f of ['step', 'ground', 'hud']) ok(typeof E[f] === 'function', k + '.' + f); ok(['win', 'lose'].includes(E.end), k + '.end ' + E.end); ok(E.n && E.d && E.lede && E.win && E.hw > 0 && E.hh > 0 && E.bgm, k + '의 글과 넓이'); }
    // 4-2. 「어떤 피해도 받지 않는다」(게의 철갑)는 방의 벽 · 뚜껑문 · 오를라에도 듣는다
    {
      go(4);
      hidStart('house', () => {});
      G.P.iframe = 0;
      G.P.hp = G.P.maxHp;
      G.guardT = 4;
      hidHurt(0.2);
      ok(G.P.hp === G.P.maxHp, '철갑을 두르고도 다침 ' + G.P.hp / G.P.maxHp);
      G.guardT = G.P.iframe = 0;
      hidHurt(0.2);
      ok(Math.abs(G.P.hp / G.P.maxHp - 0.8) < 0.001, '철갑이 없으면 다침 ' + G.P.hp / G.P.maxHp);
    }
    // 4-3. 문 앞의 설명이 이기는 법과 보스의 장치를 말한다(무도회는 v0.78에 이기는 법이 바뀌었다)
    ok(/쓰러뜨/.test(HID.ball.d) && /10초/.test(HID.ball.d) && /가짜/.test(HID.ball.d), '무도회의 설명: ' + HID.ball.d);
    ok(/거울/.test(HID.house.d) && /열쇠/.test(HID.house.d), '저택의 설명: ' + HID.house.d);
    ok(/등/.test(HID.train.d) && /신호수/.test(HID.train.d), '열차의 설명: ' + HID.train.d);
    // 4-4. 「분위기 효과」와 「타격 연출」을 모두 꺼도 경고는 방을 덮는 그림(안개 · 어둠 · 굴다리)보다 나중에 그린다
    for (const k in HID)
      for (const [v, q] of [['on', 'on'], ['off', 'off'], ['off', 'on'], ['soft', 'off']]) {
        if (!HID[k].light) continue;
        const L = [], l0 = HID[k].light, w0 = drawWarn, s0 = {vfx: meta.set.vfx, hit: meta.set.hit};
        go(HID[k].at);
        hidStart(k, () => {});
        Object.assign(meta.set, {vfx: v, hit: q});
        G.warns = [];
        warn({x: 10, y: 20, r: 15, t: 1, dmg: 1});
        HID[k].light = (...a) => { L.push('덮개'); return l0(...a); };
        drawWarn = (...a) => { L.push('경고'); return w0(...a); };
        try { render(); } finally { HID[k].light = l0; drawWarn = w0; Object.assign(meta.set, s0); }
        ok(L.includes('덮개') && L.indexOf('경고') > L.indexOf('덮개'), `${k} 분위기 ${v} · 타격 ${q}: ${L}`);
      }
    // 5. 배경음: 방 다음에는 다음 막의 곡
    for (const k in HID) ok(bgmAhead(HID[k].bgm, true) === 's' + String(((HID[k].at + 1) % 10) + 1).padStart(2, '0'), k + ' 다음 곡 ' + bgmAhead(HID[k].bgm, true));
  }
  // 6. 이름: 화면에 나오는 글 어디에도 「숨은 막」이 없다
  { const J = JSON.parse(fs.readFileSync('docs/i18n/원문.json', 'utf8')); for (const k in J) ok(!/숨은 막/.test(k), '남은 「숨은 막」: ' + k.slice(0, 60)); let en = ''; for (const f of fs.readdirSync('src/i18n/en')) en += fs.readFileSync('src/i18n/en/' + f, 'utf8'); ok(!/Hidden Act/.test(en), '영어에 남은 Hidden Act'); ok(/Side Act/.test(en), '영어 이름 Side Act'); }
  if (fails.length) { console.log('FAIL side_frame (' + fails.length + ')\n  ' + fails.slice(0, 30).join('\n  ')); process.exitCode = 1; } else console.log('PASS side_frame');
}
