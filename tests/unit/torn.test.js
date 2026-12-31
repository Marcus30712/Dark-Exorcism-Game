// v0.55 「진하게」에서만 부서지는 괴물: 짐승 모습만. 사람 모습은 어느 단계에서도 부서지지 않는다
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  G = null;
  newGame('professor', null, 0, 'normal');
  G.queue.length = 0;
  show(null);
  G.enemies.length = 0;
  LOW = false;
  meta.set.vfx = 'on';
  meta.set.gore = 'max';
  const rec = (id, o = {}) => ({kind: id, spr: id, boss: !!BOSS[id], p2: 0, sc: 1, ...o});
  if (typeof tnKind !== 'function') fails.push('부서지는 것을 고르는 tnKind가 없음');
  else {
    // 1. 사람 모습(사람 얼굴을 한 것 포함)과 몸이 없는 것: 하나하나 적어 지킨다. 표에서 빼려면 사용자에게 먼저 묻는다
    const HUMAN = ['dokkaebi', 'ieoin', 'ineo', 'jomagu', 'baekduyacha', 'geumgang', 'dudu', 'geolgwi', 'inmyeonjo', 'yeongno', 'daein', 'juktong', 'beomnam', 'samdugumi', 'gobthief', 'gravedead', 'yagwang', 'baekdusan', 'jigwi', 'jangjamari', 'dokchief', 'gangcheol', 'gildal', 'barber', 'twins', 'signal', 'horla', 'dancer', 'viy', 'captain', 'maiden', 'thief', 'crew', 'armour']; // 푸카는 바로 서서 걷는 모습이라 사람 쪽에 둔다
    const NOBODY = ['gwihwa', 'kkeomeok', 'changgwi', 'songaksi', 'dalgyal', 'mongdal', 'gwigok', 'jibak', 'palcheok', 'taejagwi', 'gaekgwi', 'yeogwi', 'juknyeo', 'gomsaekki', 'hwama', 'jwclone', 'jwshade', 'yeommae', 'yeoksin', 'gumiho', 'saja', 'geuseunde'];
    for (const id of [...HUMAN, ...NOBODY]) {
      ok(EN[id], '없는 이름표 ' + id);
      for (const p2 of [0, 1, 2]) ok(tnKind(rec(id, {p2})) === null, `${id}(${EN[id].n})가 부서짐`);
    }
    // 변신하는 강적은 모습마다 본다. 부서지는 모습을 하나하나 적어, 새 모습을 넣으면 여기서 걸리게 한다
    // (멧돼지의 두 번째는 가죽을 뚫고 일어선 사람, 늑대인간의 첫 모습은 바지를 입은 사람, 악몽의 마지막은 팔이 있는 악령이라 부서지지 않는다)
    const FORMS = {jangsan: [1], geumdwaeji: [0], geodaeha: [0, 1], bulgae: [0, 1], imugi: [0, 1, 2], eoduk: [0, 1], samdu: [0, 1, 2], bulgasari: [0, 1, 2], jiha: [0, 1, 2]};
    for (const id in BOSS) {
      const has = [0, ...(BIG[id] && BIG[id].p2 ? [1] : []), ...(BIG[id] && BIG[id].p3 ? [2] : [])],
        got = has.filter(p2 => tnKind(rec(id, {p2})));
      ok(got.join() === (FORMS[id] || []).join(), `${EN[id].n}: 부서지는 모습 [${got}] (약속 [${FORMS[id] || []}])`);
    }
    // 2. 모든 괴물이 어느 한쪽에 있다(새 괴물을 넣고 적지 않으면 여기서 잡힌다)
    const BODY = new Set(['side', 'flat', 'sprawl', 'stone']);
    let torn = 0;
    for (const id in EN) {
      const how = trLeaveOf(id)[0],
        t = TN_TEAR_ID[id] || TN_TEAR[EN[id].t],
        human = TN_HUMAN.has(id);
      if (!BODY.has(how)) {
        ok(!human && (!t || tnKind(rec(id)) === null), id + ': 몸이 남지 않는데 표에 있음');
        continue;
      }
      ok(human !== !!t || id === 'jangsan', `${id}(${EN[id].n}): 부서지는 표와 사람 표 가운데 하나에만 적어야 함`);
      ok(human === HUMAN.includes(id), `${id}: 사람 표가 시험과 다름`);
      if (t) {
        torn++;
        ok(['flesh', 'soft', 'shell', 'metal', 'stone'].includes(t), id + ': 모르는 재질 ' + t);
      }
    }
    ok(torn >= 25, '부서지는 괴물 ' + torn + '가지');
    ok(tnKind(rec('bulgasari')) === 'metal' && tnKind(rec('jiha')) === 'stone', '증기 인간은 쇠, 산의 왕은 돌');
    ok(['hwangchung', 'sikinchung', 'golsaeng'].every(id => tnKind(rec(id)) === 'soft') && tnKind(rec('geodaeha')) === 'shell', '벌레와 거머리에는 뼈가 없고, 바닷가재는 껍데기');
    // 3. 보통·끔·절약 모드·숯·그림만 바꾼 졸개는 부서지지 않는다
    for (const id in EN) {
      for (const g of ['on', 'off']) {
        meta.set.gore = g;
        ok(tnKind(rec(id, {p2: 1})) === null, `${g}인데 ${id}가 부서짐`);
      }
      meta.set.gore = 'max';
      LOW = true;
      ok(tnKind(rec(id, {p2: 1})) === null, '절약 모드인데 ' + id);
      LOW = false;
      ok(tnKind(rec(id, {p2: 1, burn: true})) === null, '숯이 된 ' + id);
      ok(tnKind(rec(id, {spr: 'bk_troll'})) === null, '그림만 바꾼 ' + id);
    }
    // 4. 그림: 부서지는 것은 따로 그리고, 사람은 보통과 같은 그림을 쓴다
    const img = (id, o) => trFallImg({flip: false, x: 0, y: 0, e: rec(id, o)});
    for (const id of ['sikingyeon', 'heukho', 'bulgae', 'bulgasari', 'jiha']) {
      meta.set.gore = 'on';
      const a = img(id);
      meta.set.gore = 'max';
      const c = img(id);
      ok(a !== c, id + ': 「진하게」의 그림이 보통과 같음');
      ok(c.width > a.width, `${id}: 벌어진 몸이 들어갈 자리가 없음(${a.width} → ${c.width})`);
    }
    for (const id of HUMAN) {
      meta.set.gore = 'on';
      const a = img(id);
      meta.set.gore = 'max';
      ok(img(id) === a, `${id}(${EN[id].n}): 「진하게」에서 그림이 달라짐`);
    }
    // 5. 자르는 자리: 작은 것은 머리 쪽 하나, 강적은 한가운데, 돌은 셋으로. 두 토막 모두 넉넉하다
    for (let sd = 0; sd < 12; sd++) {
      const s = tnCuts(20, 'flesh', false, sd),
        B = tnCuts(80, 'flesh', true, sd),
        r = tnCuts(80, 'stone', true, sd);
      ok(s.length === 1 && s[0] >= 5 && s[0] <= 8, '작은 것의 자리 ' + s);
      ok(B.length === 1 && B[0] >= 32 && B[0] <= 48, '강적의 자리 ' + B);
      ok(r.length === 2 && r[0] >= 20 && r[1] - r[0] >= 18 && r[1] <= 62, '돌의 자리 ' + r);
    }
    ok(tnGap('flesh', false) >= 3 && tnGap('flesh', true) >= 8, '벌어진 틈');
    // 6. 게임 난수를 쓰지 않는다
    let calls = 0;
    const r0 = RNG;
    RNG = () => {
      calls++;
      return r0();
    };
    TR_FIMG.clear();
    for (const id in EN) for (const p2 of BOSS[id] ? [0, 1, 2] : [0]) img(id, {p2});
    RNG = r0;
    ok(calls === 0, '게임 난수를 ' + calls + '번 씀');
  }
  meta.set.gore = 'on';
  if (fails.length) {
    console.log('FAIL torn\n  ' + [...new Set(fails)].slice(0, 40).join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS torn');
}
