// v0.58 효과음을 언제 내고 언제 내지 않는가: 가짜 소리 장치로 센다
{
  const fails = [],
    ok = (c, m) => c || fails.push(m);
  if (typeof sfxTick !== 'function') fails.push('효과음을 트는 장치(sfxTick)가 없음');
  else {
    const P = []; // 난 소리: {t, k, v, pan, rate, stop}
    const node = () => ({gain: {value: 1, setTargetAtTime() {}, setValueAtTime() {}, exponentialRampToValueAtTime() {}}, connect(n) { this.to = n; return n; }});
    const fake = () => ({
      state: 'running',
      currentTime: 100,
      destination: {},
      made: 0,
      old: 0,
      resume() { this.state = 'running'; return Promise.resolve(); },
      createGain: node,
      createDynamicsCompressor: () => Object.assign(node(), {threshold: {}, knee: {}, ratio: {}, attack: {}, release: {}}),
      createStereoPanner: () => Object.assign(node(), {pan: {value: 0}}),
      createBuffer(c, n) { this.made++; const d = new Float32Array(n); return {length: n, getChannelData: () => d}; },
      createOscillator() { AC.old++; return Object.assign(node(), {frequency: {setValueAtTime() {}, exponentialRampToValueAtTime() {}}, start() {}, stop() {}}); },
      createBufferSource() {
        const s = Object.assign(node(), {playbackRate: {value: 1}, start(t) { P.push({t, s, buf: s.buffer}); }, stop(t) { s.stopped = t; }});
        return s;
      }
    });
    const set0 = {...meta.set},
      AC0 = AC,
      reset = () => {
        for (const k of ['buf', 'ask', 'last', 'late']) SX[k] = {};
        Object.assign(SX, {q: [], got: [], play: [], open: 0, heard: 0, out: null, vol: -1, wait: 0, live: false, demo: false});
        P.length = 0;
      },
      frame1 = (dt = 1 / 60) => { AC.currentTime += dt; sfxTick(); },
      fill = () => { for (let i = 0; i < 1500 && (i < 20 || SX.q.length); i++) frame1(); }, // 든 무기의 소리를 모두 만들 때까지
      names = () => SX.play.map(p => p.k),
      has2 = k => names().includes(k);
    const run = (cid, list, evo) => {
      meta.set.story = false;
      newGame(cid, null, 0, 'normal', 'normal', 7);
      G.queue.length = 0;
      show(null);
      G.weapons.length = 0;
      for (const id of list) { addWeapon(id); const w = G.weapons.find(w => w.id === id); w.lv = 5; w.evo = !!evo; }
      recompute();
      G.P.hp = G.P.maxHp = 1e9;
    };
    AC = fake();
    muted = false;
    Object.assign(meta.set, {vol: 70, gore: 'on', vfx: 'on', perf: 'high'});
    const low0 = LOW;
    LOW = false;

    // 0. 게임의 장면(frame)이 소리 장치를 부른다. 나가는 길: 크기 → 눌러 주는 장치 → 되돌림 → 스피커
    reset();
    run('professor', ['inkshot']);
    AC.currentTime += 5;
    frame(last + 1000 / 60);
    ok(SX.live && SX.t === AC.currentTime, '게임의 장면이 소리 장치를 부르지 않음');
    ok(SX.out && SX.out.to && SX.out.to.ratio && SX.out.to.ratio.value > 4 && SX.out.to.to === SX.out.post && SX.out.post.gain.value === SFX_POST && SX.out.post.to === AC.destination, '눌러 주는 장치를 지나지 않음');
    // 0-2. 설정의 막대: 크기가 그대로 나가는 길에 걸린다
    for (const v of [100, 35, 70]) {
      meta.set.vol = v;
      frame1();
      ok(Math.abs(SX.out.gain.value - v / 70) < 1e-9, `막대 ${v}인데 나가는 크기 ${SX.out.gain.value}`);
    }

    // 1. 든 무기의 소리만 만든다. 한 장면에 하나씩
    reset();
    run('professor', ['inkshot', 'watch']);
    const m0 = AC.made;
    frame1();
    const m1 = AC.made;
    frame1();
    ok(m1 - m0 <= 1 && AC.made - m1 <= 1, `한 장면에 하나보다 많이 만듦 ${m1 - m0} → ${AC.made - m1}`);
    fill();
    ok(SX.buf.inkshot && SX.buf.inkshot.length === 3 && SX.buf.watch && !SX.buf.shotgun, '든 무기의 소리 세 벌 ' + Object.keys(SX.buf));
    ok(SX.buf.hit && SX.buf.crit && SX.buf.kill && SX.buf.killghost && SX.buf.killhard && SX.buf.killdoll, '맞음 · 쓰러짐');
    const n1 = AC.made;
    fill();
    ok(AC.made === n1, '다 만든 뒤에 또 만듦');
    // 1-1. v0.60 일꾼이 없는 브라우저: 무기와 맞는 소리는 장면마다 하나씩 서둘러 만들고, 백 가지쯤 되는 그 밖의 것은 여덟 장면에 하나씩(출정하고 몇 초 동안 화면이 멈칫거리지 않게)
    {
      reset();
      const log = [];
      let n = 0;
      for (; n < 1500 && (n < 20 || SX.q.length); n++) { const a = AC.made, k = SX.q[0] && SX.q[0][0]; frame1(); if (AC.made > a && k) log.push([n, sfxRank(sfxBase(k))]); }
      const fast = log.filter(q => q[1] < 2),
        slow = log.filter(q => q[1] > 1),
        gaps = slow.slice(1).map((q, i) => q[0] - slow[i][0]);
      ok(fast.length >= 15 && slow.length >= 25 && Math.min(...gaps) >= 1 && gaps.filter(g => g >= 8).length > gaps.length * 0.6 && !SX.q.length, `일꾼 없이 만드는 박자: 무기 ${fast.length} · 그 밖 ${slow.length} · 틈 ${gaps.slice(0, 12)}`);
    }
    // 1-2. 일꾼이 한꺼번에 여러 개를 보내도 한 장면에 하나씩만 푼다(소리 장치에 옮겨 담는 일이 화면을 멈추지 않게)
    {
      const w0 = SX.w,
        sent = [];
      reset();
      SX.w = {postMessage: q => sent.push(q)};
      const book = sfxWhole(...sfxBooks());
      // v0.60 일꾼에게는 둘씩만 맡기고, 대답이 오면 다음 것을 맡긴다
      const back = n => { for (const [k, id, i, evo, pair] of sent.slice(n)) { const r = book.make(id, i, evo, pair); sfxGot(k, r.b, r.l); } };
      frame1();
      ok(sent.length === 2, '일꾼에게 맡긴 수 ' + sent.length);
      back(0);
      const m0 = AC.made;
      let n = sent.length;
      frame1();
      ok(AC.made - m0 === 1, `한 장면에 ${AC.made - m0}개를 풂`);
      for (let i = 0; i < 400 && (sent.length > n || SX.got.length || SX.q.length); i++) { const a = n; n = sent.length; back(a); frame1(); }
      ok(sent.length > 40 && AC.made - m0 === sent.length && SX.buf.inkshot && SX.buf.inkshot.length === 3, `맡긴 ${sent.length}개를 다 풀지 못함 ${AC.made - m0}`);
      // 맡기는 차례: 든 무기 먼저, 저마다 한 벌씩 먼저(느린 휴대폰에서도 첫 발에 소리가 나게)
      const at = i => sent.map((q, j) => (q[2] === i ? j : -1)).filter(j => j >= 0);
      ok(sent[0][0] === 'inkshot' && sent[1][0] === 'watch' && Math.max(...at(1)) < Math.min(...at(2)) && Math.max(...at(2)) < Math.min(...at(3)), '맡기는 차례 ' + sent.map(q => q[0] + q[2]).join(' '));
      // 느려도 대답하는 일꾼은 기다리고, 몇 초째 대답이 없는 일꾼은 버리고 직접 만든다(소리가 영영 없지 않게)
      reset();
      let end = 0;
      const slow = {postMessage: q => sent.push(q), terminate: () => end++};
      sent.length = 0;
      SX.w = slow;
      for (let i = 0; i < 900; i++) { frame1(); if (i % 100 === 99 && sent.length) { const [k, id, n, evo, pair] = sent.shift(), r = book.make(id, n, evo, pair); sfxGot(k, r.b, r.l); } }
      ok(SX.w === slow && !end, '느린 일꾼을 버림');
      for (let i = 0; i < 400; i++) frame1();
      ok(SX.w === null && end === 1, '대답 없는 일꾼을 붙들고 있음');
      // v0.61 앱을 바꿨다 돌아오는 것처럼 게임이 통째로 몇 초 멈춘 뒤에는, 줄 서 있던 대답이 닿을 틈을 준다
      reset();
      sent.length = 0;
      end = 0;
      SX.w = slow;
      frame1();
      ok(sent.length > 0, '시험의 앞뒤: 맡긴 것이 없음');
      frame1(9);
      for (const [k, id, n, evo, pair] of sent.splice(0)) { const r = book.make(id, n, evo, pair); sfxGot(k, r.b, r.l); }
      for (let i = 0; i < 30; i++) { frame1(); for (const [k, id, n, evo, pair] of sent.splice(0)) { const r = book.make(id, n, evo, pair); sfxGot(k, r.b, r.l); } }
      ok(SX.w === slow && !end, '잠깐 멈췄다 돌아왔을 뿐인데 멀쩡한 일꾼을 버림');
      SX.w = null;
      reset();
      fill();
      P.length = 0;
      ok(SX.buf.inkshot && SX.buf.inkshot.length === 3 && sfx('inkshot'), '일꾼을 버린 뒤 소리가 없음');
      // 할 일이 없어 조용한 일꾼은 버리지 않는다(대답하는 일꾼에게 다 만들게 한 뒤, 말없는 것으로 바꿔 본다)
      SX.w = {postMessage([k, id, n, evo, pair, key]) { const r = book.make(id, n, evo, pair, key); sfxGot(k, r.b, r.l); }, terminate() {}};
      for (let i = 0; i < 400; i++) frame1();
      ok(!SX.q.length && SX.buf.i_gem, '시험의 앞뒤: 아직 만들 것이 남음');
      SX.w = slow;
      for (let i = 0; i < 900; i++) frame1();
      ok(SX.w === slow, '할 일이 없는 일꾼을 버림');
      SX.w = w0;
      reset();
      fill();
    }
    // 2. 무기가 바뀌면 옛 소리를 버린다(오래 해도 쌓이지 않게)
    G.weapons = G.weapons.filter(w => w.id !== 'watch');
    fill();
    ok(!SX.buf.watch && !SX.ask.watch && SX.buf.inkshot, '안 쓰는 소리가 남음 ' + Object.keys(SX.buf));

    // 3. 틈: 같은 소리는 0.085초 안에 다시 나지 않는다. 다른 소리는 난다
    P.length = 0;
    SX.last = {};
    SX.play = [];
    ok(sfx('inkshot') && !sfx('inkshot') && P.length === 1, '같은 장면에 두 번');
    frame1(0.05);
    ok(!sfx('inkshot'), '0.05초 뒤에 또 남');
    frame1(0.05);
    ok(sfx('inkshot'), '0.1초 뒤에는 나야 함');
    // 3-2. 되풀이되는 느낌이 없게: 세 벌을 돌려 쓰고 높이가 조금씩 다르다
    {
      const A = new Set(),
        rates = [];
      for (let i = 0; i < 60; i++) { frame1(1); sfx('inkshot'); const p = P[P.length - 1]; A.add(p.buf); rates.push(p.s.playbackRate.value); }
      ok(A.size === 3 && Math.min(...rates) < 0.965 && Math.max(...rates) > 1.035 && Math.min(...rates) >= 0.95 && Math.max(...rates) <= 1.05, `세 벌 가운데 ${A.size}벌 · 높이 ${Math.min(...rates).toFixed(3)}~${Math.max(...rates).toFixed(3)}`);
      SX.last = {};
      sfx('inkshot');
      frame1(0.1);
      sfx('inkshot');
    }
    // 4. 이어지면 조금 작게, 한참 뒤에는 제 크기로
    const vol = () => SX.play[SX.play.length - 1].g.gain.value / SX.buf.inkshot.find(b => b.a === P[P.length - 1].buf).g;
    const v1 = vol();
    frame1(3);
    sfx('inkshot');
    const v2 = vol();
    ok(v1 < 0.72 && v2 > 0.95, `이어질 때 ${v1.toFixed(2)} · 오랜만 ${v2.toFixed(2)}`);
    // 4-2. 맞는 소리가 몇 초씩 쉼 없이 이어지면 반쯤까지 물러난다(배경음이 들리게). 무기 소리는 그대로, 잠깐 쉬면 돌아온다
    const hv = () => SX.play[SX.play.length - 1].g.gain.value / SX.buf[SX.play[SX.play.length - 1].k].find(b => b.a === P[P.length - 1].buf).g;
    frame1(9);
    sfx('hit', G.P.x);
    const h1 = hv();
    for (let i = 0; i < 40; i++) { frame1(0.09); sfx('hit', G.P.x); frame1(0.02); sfx('kill', G.P.x); }
    frame1(0.125);
    SX.last = {};
    sfx('hit', G.P.x);
    const h2 = hv();
    frame1(0.125);
    SX.last = {};
    sfx('inkshot');
    const w2 = hv();
    frame1(6);
    SX.last = {};
    sfx('hit', G.P.x);
    const h3 = hv();
    ok(h1 > 0.95 && h2 < h1 * 0.7 && h2 > h1 * 0.35 && h3 > 0.95 && w2 > 0.8, `이어지는 맞는 소리 ${h1.toFixed(2)} → ${h2.toFixed(2)} → 쉬고 ${h3.toFixed(2)} · 무기 ${w2.toFixed(2)}`);
    // 5. 좌우: 왼쪽 일은 왼쪽, 오른쪽은 오른쪽. 조금만
    const pans = [];
    AC.createStereoPanner = () => { const n = Object.assign(node(), {pan: {value: 0}}); pans.push(n); return n; };
    for (const dx of [-60, 60, 900]) { frame1(1); sfx('hit', G.P.x + dx); }
    ok(pans.length === 3 && pans[0].pan.value < -0.1 && pans[1].pan.value > 0.1 && pans[2].pan.value <= 0.55, '좌우 ' + pans.map(p => p.pan.value.toFixed(2)));
    AC.createStereoPanner = undefined; // 옛 사파리
    frame1(1);
    ok(sfx('hit', G.P.x + 50), '좌우 장치가 없는 브라우저에서 소리가 안 남');
    AC.createStereoPanner = fake().createStereoPanner;

    // 6. 한꺼번에 16개까지(절약 8개). 꽉 차면 무기 소리는 맞는 소리를 밀어내고, 맞는 소리는 물러난다
    for (const [low, max] of [[false, 16], [true, 8]]) {
      LOW = low;
      frame1(5);
      SX.play = [];
      for (let i = 0; i < 30; i++) { SX.last = {}; sfx('hit', G.P.x); }
      ok(SX.play.length === max, `한꺼번에 ${SX.play.length}개 (${max}개까지)`);
      SX.last = {};
      ok(!sfx('hit', G.P.x), '꽉 찼는데 맞는 소리가 또 남');
      ok(sfx('inkshot') && SX.play.length === max && names().filter(k => k === 'hit').length === max - 1, '꽉 찼을 때 무기 소리가 맞는 소리를 밀어내지 못함');
    }
    LOW = false;
    // 6-2. v0.60 자리를 양보하는 차례: 맞음 → 무기 → 기술 · 펫 · 탄 → 보스 · 경고 · 나. 높은 것은 낮은 것 때문에 끊기지 않는다
    {
      G.weapons.push({id: 'latin', lv: 5, t: 9}, {id: 'mark', lv: 5, t: 9});
      SX.wait = 0;
      fill();
      const full = list => {
          frame1(6);
          SX.play = [];
          SX.last = {};
          for (const id of list) { SX.last = {}; sfx(id, G.P.x); }
        },
        one = id => { SX.last = {}; return sfx(id, G.P.x); },
        has = id => names().filter(k => k === id).length,
        R16 = (id, n) => Array.from({length: n}, () => id);
      full([...R16('hit', 5), ...R16('inkshot', 11)]);
      ok(names().length === 16 && has('inkshot') === 11, '시험의 앞뒤가 맞지 않음 ' + names());
      ok(one('latin') && has('hit') === 4 && has('inkshot') === 11 && names().length === 16, '기술이 맞는 소리부터 밀어내지 않음 ' + names());
      full(R16('inkshot', 16));
      ok(one('latin') && has('inkshot') === 15 && has('latin') === 1, '기술이 무기 소리를 밀어내지 못함 ' + names());
      ok(one('b_crack') && has('inkshot') === 14 && has('b_crack') === 1 && has('latin') === 1, '경고가 무기 소리를 밀어내지 못함 ' + names());
      ok(!one('hit'), '꽉 찼는데 맞는 소리가 끼어듦');
      // 보스 · 경고가 자리를 다 차지해도 무기나 기술이 끊지 못한다
      SX.play.forEach(p => Object.assign(p, {rank: 3, id: 'x', boom: true, t: SX.t - 0.5, end: SX.t + 9}));
      ok(!one('inkshot') && !one('latin') && SX.play.length === 16 && SX.play.every(p => p.rank === 3), '무기나 기술이 보스의 소리를 끊음');
      ok(one('ouch') && has('ouch') === 1 && SX.play.length === 16, '내가 맞는 소리가 자리를 얻지 못함');
      // 같은 경고 소리는 셋까지만 겹친다
      full([]);
      for (let i = 0; i < 9; i++) { frame1(0.17); sfx('b_fire', G.P.x); }
      ok(has('b_fire') === 3 && P.filter(p => SX.buf.b_fire.some(b => b.a === p.buf)).length >= 9, `같은 경고 소리가 ${has('b_fire')}겹`);
      G.weapons = G.weapons.filter(w => w.id === 'inkshot');
      SX.wait = 0;
      fill();
      ok(!SX.buf.latin, '내려놓은 기술의 소리가 남음');
    }
    // 6-3. 높이: 보스가 모습을 바꾸면 낮아진다. 낮게 틀면 그만큼 길게 자리를 지킨다
    {
      frame1(5);
      SX.play = [];
      SX.last = {};
      P.length = 0;
      sfx('b_fire', G.P.x, false, false, 0.7);
      const r = P[0].s.playbackRate.value,
        q = SX.play[0];
      ok(r >= 0.7 * 0.95 - 1e-9 && r <= 0.7 * 1.05 + 1e-9 && Math.abs(q.end - q.t - P[0].buf.length / SFX_SR / r) < 1e-9, `높이 0.7배인데 ${r.toFixed(2)}배`);
    }
    // 6-3-2. 보스 · 경고 · 내가 맞는 소리가 막 나면 무기와 맞는 소리는 한 걸음 물러났다가 0.4초 뒤 돌아온다. 내가 맞는 소리는 잇달아 나도 작아지지 않는다
    {
      const loud = id => { SX.last = {}; sfx(id, G.P.x); return SX.play[SX.play.length - 1].g.gain.value / SX.buf[id].find(b => b.a === P[P.length - 1].buf).g; };
      const calm = () => { frame1(6); SX.play = []; SX.busy = 0; };
      calm();
      const w1 = loud('inkshot');
      calm();
      loud('b_crack');
      frame1(0.2);
      const w2 = loud('inkshot'),
        h2 = loud('hit');
      calm();
      loud('b_crack');
      frame1(0.5);
      const w3 = loud('inkshot');
      ok(Math.abs(w1 - 1) < 1e-9 && Math.abs(w2 - 0.75) < 0.02 && h2 < 0.62 && Math.abs(w3 - 1) < 1e-9, `경고가 터진 뒤 무기 ${w1.toFixed(2)} → ${w2.toFixed(2)} → ${w3.toFixed(2)} · 맞는 소리 ${h2.toFixed(2)}`);
      calm();
      sfx('ouch');
      for (let i = 0; i < 4; i++) { frame1(0.42); loud('b_fire'); }
      frame1(0.01);
      ok(Math.abs(loud('ouch') - 1) < 1e-9, '내가 맞는 소리가 작아짐');
    }
    // 6-4. 보스의 목소리는 늦게 만들어져도 1초 안이면 낸다(무기는 0.2초)
    {
      frame1(5);
      SX.play = [];
      SX.last = {};
      const v = 'v_' + STAGES[G.stage].mid,
        B0 = SX.buf[v + '+'];
      delete SX.buf[v + '+'];
      SX.ask[v + '+'] = 0;
      ok(!sfx(v, G.P.x, true), '시험의 앞뒤가 맞지 않음');
      AC.currentTime += 0.7;
      SX.wait = 0;
      for (let i = 0; i < 12; i++) frame1();
      ok(has2(v + '+'), '보스의 목소리가 조금 늦었다고 버려짐 ' + names());
      SX.buf[v + '+'] = B0;
    }

    // 7. 내지 않는 때: 음소거 · 크기 0 · 창 · 소리 장치가 멈춤 · 없음. 끈 동안에는 만들지도 않는다
    const quiet = (m, on, off) => {
      frame1(5);
      SX.play = [];
      P.length = 0;
      on();
      const a = AC && AC.made;
      if (AC) AC.currentTime += 1;
      sfxTick();
      const w = {x: G.P.x, kind: G.enemies[0] ? G.enemies[0].kind : Object.keys(EN)[0]};
      sfx('inkshot');
      sfxUse(['inkshot']);
      sfxHit(w, true);
      sfxKill(w);
      sfxLand('skyrocket', 0);
      ok(!P.length, `${m}: 소리가 ${P.length}번 남`);
      G.weapons.push({id: 'dice', lv: 1, t: 9});
      for (let i = 0; i < 40; i++) sfxTick();
      if (m !== '창') ok(!AC || AC.made === a, m + ': 듣지 않는데 소리를 만듦');
      G.weapons.pop();
      off();
      frame1(1);
      fill();
      P.length = 0;
      ok(sfx('inkshot'), m + ' 뒤에 다시 나지 않음');
    };
    quiet('음소거', () => (muted = true), () => (muted = false));
    quiet('크기 0', () => (meta.set.vol = 0), () => (meta.set.vol = 70));
    quiet('창', () => (modal = 'pause'), () => (modal = null));
    quiet('전화 · 앱 전환', () => (AC.state = 'interrupted'), () => (AC.state = 'running'));
    { const A = AC; quiet('소리 장치 없음', () => (AC = null), () => (AC = A)); }

    // 7-2. 앱을 바꾸면 나던 소리를 거둔다: 돌아왔을 때 정지 창 위로 남은 여운이 나지 않게
    {
      frame1(1);
      sfx('inkshot');
      sfx('hit', G.P.x);
      const was = SX.play.slice(),
        h0 = document.hidden;
      AC.suspend = () => { AC.state = 'suspended'; return Promise.resolve(); };
      document.hidden = true;
      onVisibility();
      ok(modal === 'pause' && AC.state === 'suspended', '시험의 앞뒤가 맞지 않음 ' + modal + ' ' + AC.state);
      document.hidden = false;
      onVisibility();
      document.hidden = h0;
      ok(was.length === 2 && was.every(p => p.s.stopped !== undefined) && !SX.play.length, `앱을 바꿨다 돌아오니 남은 여운이 남 ${was.map(p => p.k + ':' + p.s.stopped)}`);
      show(null);
      frame1(1);
      ok(sfx('inkshot'), '앱을 바꿨다 돌아온 뒤 소리가 없음');
    }

    // 8. 막 얻은 무기: 다 만들기 전에 나간 첫 소리도 늦지 않게 난다
    reset();
    run('professor', ['inkshot']);
    fill();
    P.length = 0;
    addWeapon('dice');
    sfxUse(['dice']); // 얻은 바로 그 장면에 나감
    ok(!P.length && !SX.buf.dice, '시험의 앞뒤가 맞지 않음');
    for (let i = 0; i < 8; i++) frame1();
    ok(P.length === 1 && names().includes('dice'), '막 얻은 무기의 첫 소리가 없음 ' + P.length);
    // 너무 늦게 만들어지면(0.2초 넘게) 엉뚱한 때 내지 않는다
    addWeapon('raven');
    P.length = 0;
    sfx('shuttle');
    addWeapon('shuttle');
    AC.currentTime += 0.5;
    for (let i = 0; i < 12; i++) frame1();
    ok(!P.length && SX.buf.shuttle, '한참 늦은 소리가 뒤늦게 남');
    // 그 사이 창이 떴으면(레벨업에서 얻음) 창 위에서 내지 않는다
    addWeapon('handbell');
    P.length = 0;
    sfxUse(['handbell']);
    modal = 'levelup';
    for (let i = 0; i < 8; i++) frame1();
    ok(!P.length && SX.buf.handbell, '창이 떠 있는데 늦은 소리가 남 ' + P.length);
    modal = null;

    // 8-2. 닿을 때 나는 소리는 정말 닿았을 때만: 뒤에 이어지는 불·독의 피해에는 나지 않는다(맞는 소리만)
    for (const [cid, id] of [['gravedigger', 'cofflid'], ['photographer', 'plate'], ['photographer', 'magiclantern'], ['professor', 'raven']]) {
      reset();
      run(cid, [id]);
      fill();
      const e = spawnEnemy(STAGES[0].early[0], G.P.x + 40, G.P.y),
        h0 = HSRC,
        hear = burn => { frame1(3); P.length = 0; SX.last = {}; e.hp = e.maxHp = 1e6; HSRC = id; hurt(e, 5, 0, 0, 0, burn); HSRC = h0; return P.map(p => Object.keys(SX.buf).find(k => SX.buf[k].some(b => b.a === p.buf))); };
      ok(hear(false).includes(id), id + ': 닿았는데 제 소리가 없음');
      const b = hear(true);
      ok(!b.includes(id) && b.includes('hit'), `${id}: 불에 타는데 닿는 소리가 남 ${b}`);
    }

    // 9. 「시체와 핏자국」을 끄면 철퍽 대신 툭. 아이 모습은 늘 조용한 천 소리
    const by = {};
    for (const id of Object.keys(EN)) (by[trLeaveOf(id)[0]] = by[trLeaveOf(id)[0]] || []).push(id);
    const die = kind => { frame1(1); P.length = 0; SX.play = []; sfxKill({kind, x: G.P.x}); return names()[0]; };
    ok(die(by.side[0]) === 'kill' && die(by.cloth[0]) === 'killghost' && die(by.stone[0]) === 'killhard' && die(by.doll[0]) === 'killdoll', '쓰러지는 소리의 나뉨');
    meta.set.gore = 'off';
    SX.wait = 0;
    fill();
    ok(!SX.buf.kill && die(by.side[0]) === 'killsoft', '끈 사람에게 철퍽');
    meta.set.gore = 'on';

    // 10. 설정의 막대: 창이 떠 있어도 잉크 탄환 소리로 크기를 들려준다
    reset();
    G = null;
    modal = 'settings';
    $('#setVol').onchange(); // 화면의 막대를 놓은 것과 같은 길
    for (let i = 0; i < 8; i++) frame1();
    ok(P.length === 1 && names()[0] === 'inkshot', '막대를 놓아도 소리가 없음 ' + P.length);
    modal = null;

    // 11. 무기를 하나씩 들고 12초: 저마다 제 소리가 나고, 옛 전자음은 나지 않는다
    const OLD = new Set(['320,0.05', '110,0.12', '90,0.2', '90,0.12', '700,0.15', '180,0.08']),
      sn0 = snd,
      job = {};
    let beep = {};
    const ear = sfxMaker();
    snd = (f, d = 0.06) => { const k = f + ',' + d; if (OLD.has(k)) beep[k] = 1; };
    for (const c in CHARS) for (const id in WD) if (WD[id].job === c) job[id] = c;
    const sweep = (cid, ids, evo, sec, foes = 22, hp = 60, st = 0) => {
      reset();
      run(cid, ids, evo);
      fill();
      // 표에 적은 크기가 정말 그 크기로 나간다(휴대폰 스피커에서 느끼는 크기)
      for (const k in SX.buf)
        for (const o of SX.buf[k]) {
          const L = sfxLv(sfxBase(k)),
            want = k.endsWith('+') ? L[1] : L[0],
            is = 20 * Math.log10(o.g) + ear.loud(o.a.getChannelData(0));
          ok(Math.abs(is - want) < 0.2, `${k}: 정한 크기 ${want}dB인데 ${is.toFixed(1)}dB`);
        }
      P.length = 0;
      beep = {};
      const got = {};
      G.stage = st;
      for (let i = 0; i < sec * 60; i++) {
        while (G.enemies.length < foes) { const a = i + G.enemies.length * 0.7, e = spawnEnemy(STAGES[st].early[0], G.P.x + Math.cos(a) * 60, G.P.y + Math.sin(a) * 50); if (!e) break; e.hp = e.maxHp = hp; }
        Object.assign(G, {anomAt: 1e9, midDone: true, st: 30});
        G.P.next = 1e12;
        frame1();
        update(1 / 60);
        if (modal || G.queue.length) { G.queue.length = 0; show(null); }
        for (const p of SX.play) got[p.k] = 1;
      }
      return got;
    };
    const W = Object.keys(WD).filter(k => WD[k].type === 'w' && !WD[k].fuse);
    for (const id of W)
      for (const evo of [false, true]) {
        const got = sweep(job[id] || 'professor', [id], evo, 8),
          k = id + (evo ? '+' : '');
        ok(got[k], k + ': 들고 싸우는데 제 소리가 없음 ' + Object.keys(got));
        if (SFX_LAND[id]) ok(got[SFX_LAND[id] + (evo ? '+' : '')], k + ': 터지는 소리가 없음');
        ok(!Object.keys(beep).length, k + ': 옛 전자음이 겹침 ' + Object.keys(beep));
        ok(got.hit && (got.kill || got.killhard || got.killghost), k + ': 맞고 쓰러지는 소리가 없음');
      }
    // 11-2. 땅을 치는 박자마다 한 번씩: 두 번 치는 단계에서는 두 번 난다
    {
      const p0 = pulseRing;
      let beats = 0;
      pulseRing = (...a) => (beats++, p0(...a));
      for (const id of W.filter(id => SFX_BEAT[id]))
        for (const evo of [false, true]) {
          beats = 0;
          sweep(job[id], [id], evo, 8);
          const k = id + (evo ? '+' : ''),
            n = P.filter(p => SX.buf[k].some(b => b.a === p.buf)).length;
          ok(beats > 2 && n === beats, `${k}: ${beats}번 쳤는데 소리는 ${n}번`);
        }
      pulseRing = p0;
    }
    // 11-3. 붐비는 막판: 진화한 무기 여섯이 모두 제 소리를 낸다. 절약 모드의 여섯 자리를 긴 폭발음이 다 차지하지 않게. 맞는 소리는 반쯤까지만 물러난다
    for (const [low, cid, ids] of [
      [true, 'photographer', ['plate', 'lens', 'flashpowder', 'magiclantern', 'skyrocket', 'handbell']],
      [true, 'gravedigger', ['spade', 'lantern', 'cofflid', 'oilcan', 'skyrocket', 'congreve']],
      [true, 'hunter', ['shotgun', 'hound', 'trap', 'gunstock', 'skyrocket', 'revolver']],
      [false, 'hunter', ['shotgun', 'hound', 'trap', 'gunstock', 'skyrocket', 'revolver']]
    ]) {
      const s0 = sfx,
        N = {},
        V = [];
      let most = 0;
      sfx = (id, x, evo, demo) => {
        const k = evo ? id + '+' : id,
          was = SX.last[id],
          free = was === undefined || SX.t - was >= (SFX_GAP[k] || SFX_GAP[id] || 0.085),
          r = s0(id, x, evo, demo);
        if (!free || !SX.buf[k]) return r;
        most = Math.max(most, SX.play.filter(p => !p.pick).length);
        ok(SX.play.filter(p => p.pick).length <= 3, '줍는 소리가 셋 넘게 겹침'); // v0.61 줍는 소리는 자리 셋을 따로 쓴다
        if (!SFX_SMALL[id]) { const n = (N[k] = N[k] || [0, 0]); n[0]++; n[1] += r ? 1 : 0; }
        else if (r) { const p = SX.play[SX.play.length - 1]; V.push(p.g.gain.value / SX.buf[k].find(b => b.a === p.s.buffer).g); }
        return r;
      };
      LOW = low;
      sweep(cid, ids, true, 20, 80, 160, 8);
      sfx = s0;
      LOW = false;
      const tag = `${cid}${low ? '(절약)' : ''}`,
        mid = V.sort((a, b) => a - b)[V.length >> 1];
      // 나가는 소리는 거의 다, 잇달아 터지는 소리는 반 넘게
      for (const k in N) ok(N[k][1] >= N[k][0] * (k.includes('_land') ? 0.5 : 0.85), `${tag}: ${k}의 소리가 ${N[k][0]}번 가운데 ${N[k][1]}번만 남`);
      ok(Object.keys(N).length >= 6 && V.length > 20, `${tag}: 시험의 앞뒤가 맞지 않음 ${Object.keys(N)} ${V.length}`);
      ok(mid >= 0.42 && mid <= 0.8, `${tag}: 맞는 소리가 제 크기의 ${(mid || 0).toFixed(2)}`);
      ok(most <= (low ? 8 : 16), `${tag}: 한꺼번에 ${most}개`);
    }
    // 12. 합공: 제 소리도 나고, 그 안의 두 무기도 계속 소리를 낸다
    for (const f of FUSE) {
      reset();
      const cid = f.job || 'professor';
      run(cid, [f.a, f.b], true);
      doFusion(f);
      recompute();
      G.P.hp = G.P.maxHp = 1e9;
      const ws = G.weapons.slice();
      fill();
      P.length = 0;
      beep = {};
      const got = {};
      for (let i = 0; i < 9 * 60; i++) {
        while (G.enemies.length < 22) { const a = i + G.enemies.length * 0.7, e = spawnEnemy(STAGES[0].early[0], G.P.x + Math.cos(a) * 60, G.P.y + Math.sin(a) * 50); if (!e) break; e.hp = e.maxHp = 60; }
        Object.assign(G, {anomAt: 1e9, midDone: true, st: 30});
        G.P.next = 1e12;
        frame1();
        update(1 / 60);
        if (modal || G.queue.length) { G.queue.length = 0; show(null); }
        for (const p of SX.play) got[p.k] = 1;
      }
      ok(ws.length === 1 && got[f.id], `${f.id}: 합공의 소리가 없음 ${Object.keys(got)}`);
      ok(!Object.keys(beep).length, `${f.id}: 옛 전자음이 겹침 ${Object.keys(beep)}`);
      for (const k of [f.a, f.b]) ok(got[k + '+'], `${f.id}: 안에 든 ${k}의 소리가 없음`);
      if (SFX_LAND[f.id]) ok(got[SFX_LAND[f.id] + '+'], `${f.id}: 터지는 소리가 없음 ${Object.keys(got)}`);
      for (const k of [f.a, f.b]) if (SFX_LAND[k]) ok(got[SFX_LAND[k] + '+'], `${f.id}: 안에 든 ${k}의 터지는 소리가 없음 ${Object.keys(got)}`);
    }
    snd = sn0;

    // 13. 게임 난수를 쓰지 않는다: 소리를 켜든 끄든 같은 씨앗이면 같은 판
    const print = on => {
      reset();
      AC = on ? fake() : null;
      run('hunter', ['shotgun', 'hound', 'trap', 'skyrocket']);
      if (on) fill();
      for (let i = 0; i < 900; i++) {
        G.P.next = 1e12;
        if (AC) frame1();
        update(1 / 60);
        if (modal || G.queue.length) { G.queue.length = 0; show(null); }
      }
      return [G.kills, G.enemies.length, G.enemies.reduce((s, e) => s + e.hp + e.x, 0).toFixed(3), rand()].join('|');
    };
    const a = print(true),
      b = print(false);
    ok(a === b, `소리를 켜니 판이 달라짐 ${a} ≠ ${b}`);
    AC = AC0;
    LOW = low0;
    Object.assign(meta.set, set0);
    G = null;
    show('title');
  }
  if (fails.length) {
    console.log('FAIL sfx_rules (' + fails.length + ')\n  ' + [...new Set(fails)].slice(0, 50).join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS sfx_rules');
}
