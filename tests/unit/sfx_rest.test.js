// v0.61 남은 소리: 줍기 · 부름 · 조력자 · 정령 · 사건 · 숨은 막 · 창과 단추. 빠짐없이 제 소리가 있고, 정말로 그 일을 일으켜 보면 난다
// @include tests/lib/sfx_helpers.js
{
  const fails = [],
    ok = (c, m) => c || fails.push(m),
    has = typeof SFX_KEY !== 'undefined' && typeof sfxRestNeed === 'function';
  if (!has) fails.push('남은 소리의 틀(SFX_KEY · sfxRestNeed)이 없음');
  else {
    const low0 = LOW,
      set0 = {...meta.set};
    LOW = false;
    earReset();
    const R = EAR.R,
      REST = Object.keys(R).filter(id => /^[ichsexw]_/.test(id));

    // 1. 표
    ok(REST.length > 80, '새 소리의 수 ' + REST.length);
    for (const id of REST) ok(SFX_LV[id], id + ': 크기가 없음');
    for (const id in SFX_LV) if (/^[ichsexw]_/.test(id)) ok(R[id], id + ': 요리법이 없음');
    for (const id of REST) ok(!SFX_TUNED[id] === (R[id].length < 3), `${id}: 조를 받는 요리법(${R[id].length}개)과 표가 어긋남`);
    for (const [id, r] of [['i_gem', 0], ['i_coin', 0], ['i_cask', 0], ['i_guard', 2], ['i_combo', 2], ['i_aid', 3], ['h_smith', 2], ['s_pung', 2], ['c_call', 3], ['e_win', 3], ['x_key', 3], ['w_tap', 3], ['c_land', 2]]) ok(sfxRank(id) === r, `${id}: 양보하는 차례 ${sfxRank(id)} (${r}이어야 함)`);

    // 2. 배경음의 조: 가락을 적은 표(tools/bgm/songs.py)의 첫 화음과 같다. 끝없는 밤 2바퀴째와 원정도
    {
      const src = require('fs').readFileSync('tools/bgm/songs.py', 'utf8'),
        SEMI = {c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11},
        semi = n => SEMI[n[0]] + (n[1] === '#' ? 1 : n[1] === 'b' ? -1 : 0),
        root = L => {
          const m = src.match(new RegExp('^' + L + "=\\[\\('([a-g][#b]?)\\d','(\\w+)'\\)", 'm'));
          ok(m && m[2] === 'm', L + ': 첫 화음을 읽지 못함');
          return m ? (((semi(m[1]) - 2) % 12) + 12) % 12 : NaN; // 라(D)에서 몇 반음
        },
        want = {h01: root('LT'), h02: root('LB'), h03: root('LH'), h04: root('LC'), h05: root('LV'), h06: root('LM'), h07: root('LN'), h08: root('LR'), h09: root('LF'), h10: root('LK')};
      for (let i = 1; i <= 10; i++) want['s' + String(i).padStart(2, '0')] = want['b' + String(i).padStart(2, '0')] = root('L' + (i === 10 ? 'X' : i));
      for (const id in want) ok(((sfxKey(id) % 12) + 12) % 12 === want[id] && Math.abs(sfxKey(id)) <= 6, `${id}: 조 ${sfxKey(id)} (곡은 ${want[id]})`);
      ok(sfxKey('title') === 0, '시작 화면의 조');
      for (const k in HID) ok(want[HID[k].bgm] !== undefined && SFX_HID[k] && SFX_HID[k].every(id => R[id]), `${k}: 곡의 조나 방의 소리가 정해지지 않음 (${HID[k].bgm} · ${SFX_HID[k]})`);
      ok(new Set(Object.values(HID).map(h => h.bgm)).size === Object.keys(HID).length, '방마다 제 곡이 아님');
      earRun('professor', ['inkshot']);
      for (const [st, id] of [[0, 's01'], [6, 's07'], [13, 's04'], [29, 's10']]) {
        G.stage = st;
        ok(sfxKey() === sfxKey(id), `${st + 1}째 막의 조 ${sfxKey()} (${id}의 ${sfxKey(id)}이어야 함)`);
      }
      G.stage = 0;
      G.hid = {k: 'ball'};
      ok(sfxKey() === sfxKey(HID.ball ? HID.ball.bgm : 'h02'), '숨은 막의 조');
      G.hid = null;
      const g0 = G;
      G = null;
      ok(sfxKey() === 0, '시작 화면에서 조를 찾다 멈춤');
      G = g0;
    }

    // 3. 곡이 바뀌면 조를 따르는 소리만 새 조로 다시 만들고, 다 될 때까지는 앞의 것이 난다
    {
      earReset();
      earRun('professor', ['inkshot']);
      earFill();
      const g1 = SX.buf.i_gem && SX.buf.i_gem[0].a,
        ink = SX.buf.inkshot && SX.buf.inkshot[0].a,
        coin = SX.buf.i_coin && SX.buf.i_coin[0].a;
      ok(g1 && SX.buf.i_gem.length === 1, '구슬 소리를 만들어 두지 않음');
      ok(ink && coin, '무기 · 실링 소리를 만들어 두지 않음');
      G.stage = 1; // 사단조 → 가단조
      SX.wait = 0;
      let bare = 0;
      for (let i = 0; i < 90; i++) {
        earTick();
        for (const k of ['i_gem', 'w_level', 'w_pick']) if (!SX.buf[k] || SX.buf[k].length !== 1) bare++;
      }
      ok(!bare, '새 조의 소리가 다 되기 전에 앞의 것을 버림 ' + bare);
      earFill();
      ok(SX.buf.i_gem && SX.buf.i_gem.length === 1 && SX.buf.i_gem[0].a !== g1, '곡이 바뀌어도 구슬의 조가 그대로');
      ok(SX.buf.inkshot[0].a === ink && SX.buf.i_coin[0].a === coin, '조와 상관없는 소리까지 다시 만듦');
      // 정말 그 높이인가: 만든 소리를 견준다
      const hz = b => {
        // 가장 센 음(500~4000Hz)
        let best = 0,
          at = 0;
        for (let f = 500; f < 4000; f *= 1.004) {
          let c = 0,
            s = 0;
          for (let i = 0; i < Math.min(b.length, 4096); i++) (c += b[i] * Math.cos((2 * Math.PI * f * i) / 32000)), (s += b[i] * Math.sin((2 * Math.PI * f * i) / 32000));
          const p = c * c + s * s;
          if (p > best) (best = p), (at = f);
        }
        return at;
      };
      const a = hz(R.i_gem(1, false, 0)),
        b = hz(R.i_gem(1, false, 5));
      ok(Math.abs(b / a - 2 ** (5 / 12)) < 0.02, `조를 다섯 반음 올렸는데 높이가 ${(b / a).toFixed(3)}배`);
      ok(R.w_level(1, false, 5).length === R.w_level(1, false, 0).length, '조를 옮기니 길이가 달라짐');
      for (const id of ['e_start', 'c_seongju']) ok(SFX_TUNED[id], id + ': 길게 우는 음인데 배경음의 조를 따르지 않음');
    }

    // 3-2. 창을 여닫거나 체력이 오르내릴 때마다 같은 소리를 다시 만들지 않는다. 쓰지 않으면 언젠가는 버린다
    {
      earReset();
      earRun('professor', ['inkshot']);
      earFill();
      G.rr = G.bn = G.sk = 3;
      const o0 = sfxOpen,
        n = {};
      sfxOpen = (k, b, l) => ((n[k] = (n[k] || 0) + 1), o0(k, b, l));
      const wait = sec => {
        for (let i = 0; i < sec * 20; i++) earTick(0.05);
      };
      for (let i = 0; i < 6; i++) {
        openLevel();
        wait(2);
        show(null);
        G.P.hp = G.P.maxHp * (i % 2 ? 0.9 : 0.3);
        wait(12);
      }
      sfxOpen = o0;
      for (const k of ['w_shuffle', 'w_ban', 'w_buy', 'w_lose']) ok(n[k] === 1, `${k}: 1분 반 동안 ${n[k]}번 만듦`);
      G.P.hp = G.P.maxHp;
      wait(150);
      for (const k of ['w_shuffle', 'w_lose']) ok(!SX.buf[k], k + ': 2분 넘게 쓰지 않아도 들고 있음');
    }

    // 4. 조를 따르는 소리는 높이를 흔들지 않는다. 다른 소리는 흔든다
    {
      const rate = k => {
        const L = new Set();
        for (let i = 0; i < 8; i++) {
          earTick(3);
          const n = EAR.P.length;
          sfx(k);
          if (EAR.P.length > n) L.add(EAR.P[EAR.P.length - 1].s.playbackRate.value);
        }
        return L;
      };
      const a = rate('w_level'),
        b = rate('i_coin');
      ok(a.size === 1 && a.has(1), '레벨업 소리의 높이가 흔들림 ' + [...a]);
      ok(b.size > 4, '실링 소리가 늘 같은 높이 ' + [...b]);
    }

    // 5. 창과 단추의 소리만 창 위로 난다
    {
      earReset();
      earRun('professor', ['inkshot']);
      earFill();
      const m0 = modal;
      earTick(2);
      modal = 'level';
      ok(sfx('w_level') === true, '창이 떠 있으면 레벨업 소리가 안 남');
      ok(sfx('i_coin') === false && sfx('i_gem') === false && sfx('inkshot') === false, '창이 떠 있는데 줍기나 무기 소리가 남');
      modal = m0;
      ok(sfx('i_coin') === true, '창을 닫아도 실링 소리가 안 남');
    }

    // 6. 음소거 · 크기 0 · 첫 터치 전에는 아무것도 하지 않고 멈추지도 않는다
    for (const [nm, f] of [
      ['음소거', () => (muted = true)],
      ['크기 0', () => (meta.set.vol = 0)],
      ['첫 터치 전', () => (AC = null)]
    ]) {
      earReset();
      earRun('professor', ['inkshot']);
      f();
      try {
        for (let i = 0; i < 40; i++) sfxTick();
        for (const id of REST) sfx(id), sfx(id, 0, true);
        sfxGem();
        sfxTap({target: {closest: () => ({disabled: false})}});
      } catch (e) {
        ok(0, `${nm}: 터짐 ${e.message}`);
      }
      ok(!EAR.P.length && !Object.keys(SX.ask).length && !SX.q.length, nm + ': 소리를 내거나 만듦');
      meta.set.vol = 70;
    }

    /* 그 일을 정말로 일으키고 귀를 기울인다: want가 모두 나고, 옛 전자음은 없다. ready = 미리 만들어 둔 것이어야 함(늦지 않음) */
    const beep = earBeep();
    const hear = (nm, want, f, {after = 42, step = false, ready = false, not = []} = {}) => {
      for (const k in beep.log) delete beep.log[k];
      const spy = earSpy();
      let err = '';
      try {
        f();
        for (let i = 0; i < after; i++) step ? earStep() : earTick();
      } catch (e) {
        err = e.stack.split('\n').slice(0, 3).join(' | ');
      }
      spy.off();
      ok(!err, `${nm}: 터짐 ${err}`);
      for (const k of [].concat(want)) {
        ok(spy.on(k).length, `${nm}: 「${k}」 소리가 안 남`);
        if (ready) ok(spy.log.filter(o => o.k === k || o.id === k).every(o => o.had), `${nm}: 「${k}」을 미리 만들어 두지 않음`);
      }
      for (const k of not) ok(!spy.on(k).length, `${nm}: 「${k}」이 나면 안 되는데 남`);
      const old = Object.keys(beep.log);
      ok(!old.length, `${nm}: 옛 전자음이 남음 ${old}`);
      return spy;
    };
    const field = (cid = 'professor', list = ['inkshot']) => {
      earReset();
      earRun(cid, list);
      G.weapons.length = 0; // 무기 소리에 가리지 않게
      earFill();
      earTick(1);
    };

    // 7. 줍기와 몸
    {
      field();
      const P = G.P;
      const drop = k => () => {
        G.items.length = 0;
        dropItem(k, P.x, P.y);
        G.items.forEach(i => ((i.x = P.x), (i.y = P.y)));
      };
      hear('실링', 'i_coin', drop('coin'), {after: 3, step: true, ready: true});
      hear('빵', 'i_bread', drop('tteok'), {after: 3, step: true, ready: true});
      hear('행운 주머니', 'i_pouch', drop('pouch'), {after: 3, step: true, ready: true});
      hear('나무통', 'i_cask', () => {
        spawnPot();
        kill(G.enemies.find(e => e.prop));
      }, {after: 1, ready: true});
      hear('스침', 'i_graze', () => graze({x: P.x + 5, y: P.y}), {after: 1, ready: true});
      P.shieldCd = 9;
      P.shieldT = 5;
      earFill();
      P.shieldT = 0;
      P.iframe = 0;
      hear('방패', 'i_guard', () => damagePlayer(5), {after: 1, ready: true, not: ['ouch']});
      P.shieldCd = 0;
      const rates = [];
      for (const n of [100, 300, 700, 1500]) {
        G.cb.n = n - 1;
        earTick(1);
        rates.push(hear('연격 ' + n, 'i_combo', () => cbKill(), {after: 1, ready: true}).on('i_combo').map(o => o.rate)[0]);
      }
      // v0.80 타격 연출: 급소의 낮은 「쿵」과 마무리. 끔이면 없고, 쓰러뜨린 직후에 뜨는 창의 소리는 창과 함께 늦게 난다
      {
        const c0 = P.crit,
          EL = STAGES[0].elite,
          put = (k, o = {}) => Object.assign(spawnEnemy(k, P.x + 40, P.y, {novr: 1}), {hp: 1e6, maxHp: 1e6}, o),
          smack = (e, c, dot) => {
            P.crit = c;
            hurt(e, 10, 0, P.x, P.y, dot);
            P.crit = c0;
          };
        G.enemies.length = 0;
        G.eliteT = 1e9;
        meta.set.hit = 'on';
        const m = put('gwihwa');
        earFill();
        earTick(1);
        hear('보통 맞음', [], () => smack(m, 0), {after: 1, not: ['i_thud']});
        hear('불과 독', [], () => smack(m, 1, true), {after: 1, not: ['i_thud']});
        const two = hear('급소', 'i_thud', () => (smack(m, 1), smack(put('gwihwa'), 1)), {after: 1, ready: true});
        ok(two.on('i_thud').length === 1, '한꺼번에 여러 번 울림 ' + two.on('i_thud').length);
        meta.set.hit = 'off';
        earTick(1);
        hear('끔일 때의 급소', [], () => smack(m, 1), {after: 1, not: ['i_thud']});
        const fall = big => {
          G.enemies.length = 0;
          if (big) {
            spawnBoss(STAGES[0].mid, true);
            Object.assign(G.mid, {x: P.x + 50, y: P.y, hp: G.mid.maxHp * 0.3}); // 얼마 남지 않으면 미리 만들어 둔다
          } else put(EL, {elite: true});
          earFill();
          earTick(1);
          return big ? G.mid : G.enemies[0];
        };
        let e = fall();
        hear('끔일 때의 엘리트', [], () => kill(e), {after: 1, not: ['i_finish']});
        meta.set.hit = 'soft';
        e = fall();
        hear('약하게일 때의 엘리트', 'i_finish', () => kill(e), {after: 1, ready: true});
        meta.set.hit = 'on';
        e = fall();
        const s1 = hear('엘리트의 마무리', 'i_finish', () => kill(e), {after: 1, ready: true});
        ok(!s1.on('i_finish+').length, '엘리트에게 보스의 소리');
        e = fall(true);
        hear('보스의 마무리', 'i_finish+', () => kill(e), {after: 1, ready: true});
        G.items.length = 0;
        for (let i = 0; i < 6; i++) hfPace(1 / 60);
        // 진짜 게임처럼 장면마다 소리 시계와 연출의 시계가 함께 간다
        const w = hear('마무리 도중의 상자', 'w_chest', () => {
            openChest(1);
            for (let i = 0; i < 45; i++) hfPace(1 / 60), earTick();
          }, {after: 1, ready: true}),
          at = w.log.filter(o => o.k === 'w_chest');
        ok(at.length === 2 && !at[0].r && at[1].r && at[1].t - at[0].t > 0.45 && at[1].t - at[0].t < 0.55, '상자의 소리는 창이 보일 때 ' + JSON.stringify(at.map(o => [o.r, +(o.t - at[0].t).toFixed(2)])));
        show(null);
        G.queue.length = 0;
        for (let i = 0; i < 70; i++) hfPace(1 / 60);
        earTick(3);
        const w2 = hear('여느 때의 상자', 'w_chest', () => openChest(1), {after: 2, ready: true});
        ok(w2.on('w_chest').length === 1, '마무리가 없으면 바로 남');
        show(null);
        // 각성과 궁극 오의의 창도 저절로 뜬다: 나팔이 창보다 먼저 울리지 않게
        {
          G.queue = ['ult'];
          e = fall(true);
          earTick(3);
          kill(e);
          G.items.length = 0;
          G.queue.length = 0;
          for (let i = 0; i < 6; i++) hfPace(1 / 60);
          const w3 = hear('마무리 도중의 궁극 오의', 'w_awake+', () => {
              openUlt();
              for (let i = 0; i < 45; i++) hfPace(1 / 60), earTick();
            }, {after: 1, ready: true}),
            at = w3.log.filter(o => o.k === 'w_awake' || o.k === 'w_awake+');
          ok(at.length === 2 && !at[0].r && at[1].r && at[1].t - at[0].t > 0.45 && at[1].t - at[0].t < 0.55, '궁극 오의의 나팔은 창이 보일 때 ' + JSON.stringify(at.map(o => [o.r, +(o.t - at[0].t).toFixed(2)])));
          G.ult = null;
          show(null);
          for (let i = 0; i < 70; i++) hfPace(1 / 60);
          earTick(3);
        }
        // 절약 모드에는 쿵이 없다: 소리 자리가 여덟뿐이라 무기의 소리를 밀어냈다(sfx_rules)
        {
          G.queue.length = G.enemies.length = 0;
          LOW = true;
          const m3 = put('gwihwa');
          earTick(1);
          hear('절약 모드의 급소', [], () => smack(m3, 1), {after: 1, not: ['i_thud']});
          LOW = false;
        }
        show(null);
        G.queue.length = 0;
        G.enemies.length = 0;
      }
      ok(rates.every((r, i) => !i || r > rates[i - 1]), '연격 소리가 단계마다 높아지지 않음 ' + rates);
      P.revive = 1;
      P.maxHp = 100;
      P.hp = 1;
      earFill();
      P.iframe = 0;
      hear('은 로켓 목걸이', 'revival', () => damagePlayer(50), {after: 1, ready: true});
      ok(P.hp > 0 && !G.over, '목걸이: 시험의 앞뒤가 맞지 않음');

      field('doctor', ['reagent']);
      const v0 = psV;
      psV = k => (k === 'b' ? 20 : 0);
      G.ps = {a: 0, b: 1, c: 0};
      earFill();
      Object.assign(G.P, {maxHp: 100, hp: 30, iframe: 0});
      hear('응급 처치', 'i_aid', () => damagePlayer(5), {after: 1, ready: true});
      psV = v0;
    }

    // 8. 구슬: 이어 주우면 한 음씩 올라가고, 쉬면 처음부터. 수백 개가 쏟아져도 1초에 열여덟 번까지, 다른 소리를 밀어내지 않는다
    {
      field();
      const P = G.P,
        gem = n => {
          for (let i = 0; i < n; i++) G.gems.push({x: P.x, y: P.y, v: 1, mag: true});
        };
      let L = hear('구슬', 'i_gem', () => {
        for (let i = 0; i < 9; i++) {
          gem(1);
          for (let j = 0; j < 6; j++) earStep();
        }
      }, {after: 0, ready: true}).on('i_gem').map(o => o.rate);
      ok(L.length === 9 && L[0] === 1 && L.slice(1, 6).every((r, i) => r > L[i]), '이어 주운 구슬이 차례로 올라가지 않음 ' + L.map(r => r.toFixed(2)));
      ok(L.slice(6).every(r => r >= L[3] && r <= L[5]), '꼭대기의 세 음을 벗어남 ' + L.map(r => r.toFixed(2)));
      for (let i = 0; i < 40; i++) earStep();
      L = hear('쉬었다 주운 구슬', 'i_gem', () => gem(1), {after: 2, step: true}).on('i_gem').map(o => o.rate);
      ok(L[0] === 1, '쉬었다 주웠는데 처음 음이 아님 ' + L);
      earTick(1);
      const cut0 = sfxCut;
      let cut = 0;
      sfxCut = (p, s) => ((cut += p.id !== 'i_gem'), cut0(p, s));
      const n = hear('쏟아지는 구슬', 'i_gem', () => {
        for (let i = 0; i < 120; i++) gem(20), earStep();
      }, {after: 0}).on('i_gem').length;
      sfxCut = cut0;
      ok(n <= 36 && n > 20, `2초 동안 쏟아진 구슬 소리 ${n}번`);
      ok(!cut, '구슬이 다른 소리를 끊음 ' + cut);
      ok(SX.busy < 1, '구슬 때문에 맞는 소리가 작아짐 ' + SX.busy);
    }

    // 8-2. 자리가 다 찬 싸움(절약 모드)에서도 줍는 소리는 제 자리 셋에서 난다. 남의 자리를 빼앗지도, 내주지도 않는다
    {
      field();
      LOW = true;
      SX.play.length = 0;
      const full = Array.from({length: 8}, (_, i) => ({id: 'b_x' + i, k: 'b_x', rank: 3, t: SX.t, end: SX.t + 9, g: earNode(), s: {stop() {}}}));
      SX.play.push(...full);
      ok(sfx('i_gem') && sfx('i_coin') && sfx('i_bread'), '자리가 다 차면 줍는 소리가 안 남');
      ok(sfx('i_pouch') && !SX.play.some(p => p.id === 'i_gem'), '줍는 자리가 다 찼을 때 구슬이 비켜 주지 않음');
      ok(full.every(p => SX.play.includes(p)), '줍는 소리가 다른 소리를 끊음');
      ok(sfx('hit') === false, '자리가 다 찼는데 맞는 소리가 남');
      SX.play = SX.play.filter(p => p.id !== 'b_x7');
      ok(sfx('hit') === true, '줍는 소리 때문에 빈 자리를 쓰지 못함');
      LOW = false;
      SX.play.length = 0;
    }

    // 8-3. 줍는 소리가 쏟아져도 다른 소리가 작아지지 않는다
    {
      const vol = n => {
        field();
        for (let i = 0; i < n; i++) earTick(0.06), sfx('i_gem'), sfx('i_coin');
        sfx('hit');
        const p = SX.play.find(p => p.id === 'hit');
        return p.g.gain.value / SX.buf.hit.find(b => b.a === p.s.buffer).g;
      };
      const a = vol(0),
        b = vol(6);
      ok(Math.abs(a - b) < 0.01, `구슬이 쏟아지면 맞는 소리가 ${a.toFixed(2)} → ${b.toFixed(2)}`);
    }

    // 8-4. 배경 일꾼을 못 쓰는 브라우저: 싸움 중에는 이 소리들을 만들지 않고(멈칫거리지 않게), 창이 떠 있는 동안 만든다. 정작 날 때가 되면 바로 만들어 낸다
    {
      earReset(true);
      earRun('professor', ['inkshot']);
      earFill();
      ok(SX.w === null && SX.buf.inkshot && SX.buf.hit, '일꾼이 없으면 무기 소리도 없음');
      const n0 = Object.keys(SX.buf).filter(k => SFX_REST.test(k));
      ok(!n0.length, '일꾼이 없는데 싸움 중에 만든 것 ' + n0);
      hear('일꾼 없이 실링', 'i_coin', () => sfx('i_coin'), {after: 12});
      openLevel();
      for (let i = 0; i < 90; i++) earTick();
      ok(['w_level', 'i_gem', 'w_pick'].every(k => SX.buf[k]), '일꾼이 없으면 창이 떠 있어도 만들지 않음 ' + Object.keys(SX.buf));
      show(null);
    }

    // 8-5. 기억: 가장 많이 드는 싸움(9막의 막 보스, 진화 무기 여섯, 한 갈래의 기술 여섯, 펫, 조력자, 부름)에서도 14MB까지
    {
      const mb = () => Object.values(SX.buf).reduce((s, b) => s + b.reduce((q, o) => q + o.a.length * 4, 0), 0) / 1e6;
      for (const [cid, br] of [['professor', 0], ['hunter', 1], ['gravedigger', 1], ['acrobat', 0]]) {
        const ws = Object.keys(WD).filter(id => WD[id].type === 'w' && !WD[id].fuse && (!WD[id].job || WD[id].job === cid)).slice(0, 12);
        for (const set of [ws.slice(0, 6), ws.slice(-6)]) {
          earReset();
          earRun(cid, set, {evo: true});
          const P = G.P;
          P.branch = br;
          for (const t of CHARS[cid].branches[br].tiers) addWeapon(t.skill), (G.weapons[G.weapons.length - 1].lv = 5);
          Object.assign(P, {tier: 6, lvl: 70, revive: 1, shieldCd: 9});
          G.ult = {t: 5};
          recompute();
          earSafe();
          pickPet('tiger');
          G.pet.lv = 8;
          G.stage = 8;
          spawnBoss(STAGES[8].boss, false);
          summonJW('ally', 'lep');
          G.call = 60;
          earFill();
          let top = mb();
          for (let i = 0; i < 60 * 14; i++) {
            if (i % 400 === 0) (G.call = 100), castCall();
            G.boss.hp = G.boss.maxHp = 1e12;
            P.hp = P.maxHp;
            earFoes(12, 300, 8);
            earStep();
            if (i % 30 === 0) top = Math.max(top, mb());
          }
          if (process.env.SHOW) console.log(cid, set[0], top.toFixed(2) + 'MB');
          ok(top <= 14, `${cid} ${set[0]}…: 소리가 기억을 ${top.toFixed(1)}MB 씀`);
        }
      }
    }

    // 9. 성좌의 부름: 열셋이 저마다 다른 소리. 준비됨은 찰 때 한 번만
    {
      ok(Object.keys(CALL).length === 13, '부름의 수');
      for (const k in CALL) {
        field();
        G.bless = k === 'none' ? {} : {[k]: 1};
        G.blessOrder = k === 'none' ? [] : [k];
        ok(callGod() === k, k + ': 시험의 앞뒤가 맞지 않음');
        G.call = 60;
        G.callRate = 1;
        earFill();
        earFoes(12, 1e6);
        hear(`부름 ${k} 준비됨`, 'c_ready', () => {
          addCall(50);
          for (let i = 0; i < 60; i++) addCall(5), earStep();
        }, {after: 0, ready: true});
        ok(EAR.P.filter(p => p.s.buffer === SX.buf.c_ready[0].a).length === 1, k + ': 준비됨이 여러 번 남');
        hear(`부름 ${CALL[k].n}`, ['c_call', 'c_' + k].concat(k === 'jujak' ? 'c_land' : []), () => castCall(), {after: 150, step: true, ready: true});
      }
    }

    // 10. 조력자 여섯과 떨어뜨리는 물건, 정령 셋과 회오리 · 뇌우
    {
      for (const who in HELPERS) {
        field();
        earFoes(12, 1e6);
        G.helpN = who === 'magician' ? 0 : 3;
        earFill();
        const s = hear(`조력자 ${who}`, ['h_' + who, HELP_DROP[who] || 's_bolt'], () => summonJW('ally', who), {after: 60 * 5, step: true, not: Object.keys(HELPERS).filter(k => k !== who).map(k => 'h_' + k)});
        ok(s.log.filter(o => o.id === (HELP_DROP[who] || 's_bolt')).every(o => o.had), who + ': 떨어뜨리는 물건의 소리를 미리 만들어 두지 않음');
        if (who === 'magician') ok(s.log.find(o => o.id === 'h_magician').had, '첫 도움(마술사)의 소리를 미리 만들어 두지 않음');
      }
      const seen = new Set();
      for (let i = 0; i < 40 && seen.size < 3; i++) {
        field();
        for (let j = 0; j < i; j++) rand(); // 셋 가운데 누가 올지는 게임 난수가 정한다
        G.skyAt = G.st + 5;
        earFill();
        const at = 's_' + hearSky();
        seen.add(at);
      }
      function hearSky() {
        let k = '';
        const s = hear('정령의 강림', [], () => {
          G.st = G.skyAt;
          earStep();
          k = G.sky.k;
        }, {after: 2, step: true});
        ok(s.on('s_' + k).length === 1 && s.log.filter(o => o.id === 's_' + k).every(o => o.had), `정령 ${k}: 제 소리가 없거나 미리 만들어 두지 않음`);
        return k;
      }
      ok(seen.size === 3, '정령 셋을 다 만나지 못함 ' + [...seen]);
      for (const [fx, k] of [['storm', 's_gust'], ['downpour', 's_bolt']]) {
        field();
        earFoes(8, 1e6);
        G.sky = {k: 'usa', fx, t: 20, tk: 0.5};
        hear('정령의 힘 ' + fx, k, () => {}, {after: 200, step: true, ready: true});
      }
    }

    // 11. 한밤의 사건 아홉: 시작 · 할 일을 하나 마칠 때 · 해결함 · 놓침
    {
      const OWN = {pages: 'professor', sick: 'doctor', track: 'hunter', grave: 'gravedigger', photo: 'photographer', hoops: 'acrobat'},
        STEP = {pages: 'e_pages', sick: 'e_sick', track: 'e_track', grave: 'e_grave', photo: 'e_photo', hoops: 'e_hoops', lamp: 'e_lamp'},
        clear = () => ((G.enemies = G.enemies.filter(e => e.evt)), (G.ebul.length = 0), (G.P.hp = G.P.maxHp));
      ok(Object.keys(EVT).length === 9, '사건의 수');
      for (const k in EVT) {
        field(OWN[k] || 'professor');
        G.evAt = G.st + 5;
        earFill();
        G.evAt = undefined;
        hear(`사건 ${k} 시작`, 'e_start', () => evStart(k), {after: 3, step: true, ready: true});
        earFill();
        hear(`사건 ${k} 해결`, ['e_win'].concat(STEP[k] || [], k === 'track' ? 'e_found' : []), () => {
          const ev = G.ev;
          for (let i = 0; i < 60 * 40 && !ev.done; i++) {
            clear();
            const L = ev.L && ev.L.find(L => !L.on && !L.out);
            if (L) (G.P.x = L.x), (G.P.y = L.y + (k === 'grave' || k === 'sick' ? 4 : 0));
            if (k === 'coach') (G.P.x = ev.x), (G.P.y = ev.y + 6);
            if (ev.e && i % 30 === 29) hurt(ev.e, 1e9);
            earStep();
          }
          ok(ev.done === 'win', k + ': 해결하지 못함(시험의 앞뒤)');
        }, {after: 3, step: true, ready: true, not: ['e_lose']});
        field(OWN[k] || 'professor');
        evStart(k);
        earFill();
        hear(`사건 ${k} 놓침`, 'e_lose', () => {
          const ev = G.ev;
          for (let i = 0; i < 60 * 60 && !ev.done; i++) {
            clear();
            G.P.x = 9999;
            if (k === 'coach') ev.hp = Math.min(ev.hp, 1), earFoes(1, 10), G.enemies.forEach(e => ((e.x = ev.x), (e.y = ev.y)));
            earStep();
          }
          ok(ev.done === 'lose', k + ': 놓치지 않음(시험의 앞뒤)');
        }, {after: 3, step: true, ready: true, not: ['e_win']});
      }
    }

    // 12. 숨은 막 셋: 들어감 · 안의 일 · 이김 · 밀려남 · 다침
    {
      const inside = (k, f) => {
        field();
        G.stage = HID[k].at;
        openTavernLike();
        earFill();
        hear(`숨은 막 ${k} 들어감`, 'x_in', () => hidStart(k, () => {}), {after: 3, step: true, ready: true});
        earFill();
        f();
      };
      function openTavernLike() {
        G.bossDone = true;
        modal = 'tavern';
      }
      inside('train', () => {
        hear('유령 열차의 기적', 'x_whistle', () => {}, {after: 60 * 9, step: true, ready: true});
        earTick(1);
        hear('유령 열차에서 다침', 'ouch', () => ((G.P.iframe = 0), hidHurt(0.01)), {after: 1, ready: true});
        hear('유령 열차 이김', 'e_win+', () => hidEnd(true), {after: 2, step: true, ready: true});
      });
      inside('ball', () => {
        const h = G.hid,
          at = (fake, sec) => {
            for (let i = 0; i < 60 * 8 && !(h.C && h.C.length); i++) earStep();
            const c = h.C.find(c => !!c.fake === fake && !c.bad);
            for (let i = 0; i < 60 * sec; i++) (G.P.x = c.x), (G.P.y = c.y), (G.enemies.length = 0), (G.P.iframe = 9), earStep();
          };
        hear('무도회: 엉뚱한 손님', 'x_no', () => at(false, 1.7), {after: 2, step: true, ready: true});
        hear('무도회: 가짜를 찾음', 'x_yes', () => at(true, 1.7), {after: 2, step: true, ready: true});
        hear('무도회: 밀려남', 'x_out', () => hidEnd(false), {after: 2, step: true, ready: true});
      });
      inside('house', () => {
        const h = G.hid,
          rates = [];
        for (const key of h.K) rates.push(hear('저택: 열쇠', 'x_key', () => {
          G.enemies.length = 0;
          G.P.x = key.x;
          G.P.y = key.y;
        }, {after: 30, step: true, ready: true}).on('x_key').map(o => o.rate)[0]);
        ok(rates[0] < rates[1] && rates[1] < rates[2], '열쇠를 모을수록 높아지지 않음 ' + rates);
      });
    }

    // 12-2. v0.77 곁가지 보스가 있는 두 방: 방의 물건마다 소리가 있고, 보스는 나타날 때 · 공격할 때 · 쓰러질 때 목소리를 낸다
    {
      const inside = k => {
          field();
          G.stage = HID[k].at;
          G.bossDone = true;
          modal = 'tavern';
          earFill();
          const v = 'v_' + HID[k].boss;
          hear(`곁가지 막 ${k} 들어감`, ['x_in', v + '+'], () => hidStart(k, () => {}), {after: 80, step: true, ready: true});
          earFill();
          return G.hid;
        },
        // 다치지 않게 하고 몇 걸음
        run = (n, f, stop) => {
          for (let i = 0; i < n && G.hid && !G.hid.done && !(stop && stop()); i++) {
            G.P.hp = G.P.maxHp;
            G.P.iframe = 9;
            G.ebul.length = 0;
            if (f) f();
            earStep();
          }
        };
      {
        const h = inside('barber'),
          e = h.boss,
          P = G.P,
          far = () => ((P.x = 0), (P.y = 150));
        hear('이발소: 문이 떤다', 'x_creak', () => run(400, far, () => h.T.some(t => t.s === 1)), {after: 0, ready: true});
        hear('이발소: 문이 열린다', 'x_trap', () => run(120, far, () => h.T.some(t => t.s === 2)), {after: 0, ready: true});
        hear('이발소: 이발사가 빠진다', 'x_fall', () => {
          const t = h.T.find(t => t.s === 2);
          e.x = t.x;
          e.y = t.y;
          run(2, far);
        }, {after: 0, ready: true});
        ok(e.hidden, '시험의 앞뒤: 이발사가 빠지지 않음');
        for (const [i, id, nm] of [[0, 'x_blade', '면도칼'], [2, 'x_chair', '걷어찬 의자'], [1, 'b_', '가죽 숫돌띠']]) {
          run(300, far, () => !e.hidden && !e.at);
          earTick(2);
          const s = hear('이발소: ' + nm, id === 'b_' ? [] : id, () => {
            e.turn = (i + 2) % 3;
            e.cd = 0;
            for (const t of h.T) if (t.s === 1) t.s = 0; // 곁의 문이 떨면 공격을 미룬다
            h.tn = 5;
            run(75, () => ((P.x = e.x + 60), (P.y = e.y + 30)));
          }, {after: 0, ready: id !== 'b_'});
          ok(s.on('v_barber').some(o => o.k === 'v_barber'), nm + ': 공격을 시작하는 목소리가 없음');
          if (id === 'b_') ok(s.log.some(o => /^b_/.test(o.k) && o.r), nm + ': 치는 소리가 없음');
        }
        hear('이발소: 쓰러뜨림', ['e_win+', 'v_barber+', 'x_fall'], () => sideLose(e, 2), {after: 2, step: true, ready: true, not: ['x_out']});
      }
      {
        const h = inside('village'),
          P = G.P,
          moth = (x, y) => {
            h.F.length = 0;
            h.F.push({x, y, vx: 0, vy: 0, c: 0, t: 1, a: 0});
          },
          rates = [];
        for (let i = 0; i < 5; i++) {
          earTick(1);
          const s = hear('잠든 마을: 나비를 잡음', 'x_moth', () => {
            moth(P.x, P.y - 8);
            run(1);
          }, {after: 0, ready: true, not: ['x_gulp']});
          rates.push(s.on('x_moth').map(o => o.rate)[0]);
        }
        ok(rates.every((r, i) => !i || r > rates[i - 1]), '나비를 이어 잡아도 높아지지 않음 ' + rates);
        hear('잠든 마을: 쌍둥이가 나비를 먹음', 'x_gulp', () => {
          const e = h.boss;
          h.ac = 5;
          run(60, () => ((P.x = e.x), (P.y = e.y + 120)), () => !e.at && !e.dash);
          P.x = e.x;
          P.y = e.y + 120;
          moth(e.x, e.y - 22);
          run(1);
        }, {after: 0, ready: true, not: ['x_moth']});
        const who = [];
        for (let i = 0; i < 3; i++) {
          earTick(2);
          run(120, null, () => !G.enemies.some(e => e.side && (e.at > 0 || e.dash)));
          const s = hear('잠든 마을: 공격 ' + (i + 1), 'v_twins', () => {
            h.ac = 0;
            run(80);
          }, {after: 0, ready: true});
          who.push(s.on('v_twins').map(o => o.rate)[0]);
          ok(s.log.some(o => /^[bx]_/.test(o.k) && o.r), `공격 ${i + 1}: 시작하는 목소리 말고는 아무 소리가 없음`);
        }
        ok(new Set(who).size > 1, '쌍둥이 둘의 목소리 높이가 같음 ' + who);
        hear('잠든 마을: 쓰러뜨림', ['e_win+', 'v_twins+'], () => sideLose(h.boss, 2), {after: 2, step: true, ready: true, not: ['x_out']});
      }
    }

    // 12-3. v0.78 예전 세 방의 보스: 나타날 때 · 공격할 때 · 쓰러질 때의 목소리와 방의 물건(등 · 벽 · 급행 · 종 · 거울 · 책장 · 태엽)
    {
      const go = k => {
          field();
          G.stage = HID[k].at;
          G.bossDone = true;
          modal = 'tavern';
          earFill();
          hidStart(k, () => {});
          earFill();
          return G.hid;
        },
        run = (n, f, stop) => {
          for (let i = 0; i < n && G.hid && !G.hid.done && !(stop && stop()); i++) {
            G.P.hp = G.P.maxHp;
            G.P.iframe = 9;
            G.ebul.length = 0;
            G.enemies = G.enemies.filter(e => e.side);
            G.hid.sp = 9;
            if (f) f();
            earStep();
          }
        };
      {
        const h = go('train'),
          P = G.P;
        run(60 * 14.5, () => ((P.x = 0), (P.y = 60)));
        earFill();
        hear('열차: 신호수가 내려섬', 'v_signal+', () => run(60, () => ((P.x = 0), (P.y = 60))), {after: 0, ready: true});
        const e = h.boss;
        hear('열차: 등이 보임', 'x_lamp', () => run(400, () => ((e.cd = 9), (P.x = 0), (P.y = 60)), () => h.sg), {after: 0, ready: true});
        hear('열차: 신호수가 벽에 부딪힘', 'x_wall', () => run(400, () => {
          const w = h.bridges.find(q => q.two && !q.past);
          e.cd = 9;
          e.y = 0;
          if (w) e.x = -w.open * 46;
          P.x = w ? w.open * 46 : 0;
          P.y = 80;
        }, () => e.stun > 0), {after: 0, ready: true});
        for (const [i, id, nm] of [[0, 'b_', '던진 등불'], [1, 'x_express', '급행'], [2, 'x_bell', '종소리']]) {
          run(200, () => ((e.cd = 9), (h.bt = 9)), () => !(e.stun > 0) && !(e.at > 0));
          earTick(2);
          const s = hear('열차: ' + nm, id === 'b_' ? [] : id, () => {
            e.next = i;
            e.cd = 0;
            h.bridges.length = 0;
            run(130, () => ((h.bt = 9), (P.x = 40), (P.y = 40)));
          }, {after: 0, ready: id !== 'b_'});
          ok(s.on('v_signal').some(o => o.k === 'v_signal'), nm + ': 공격을 시작하는 목소리가 없음');
          if (id === 'b_') ok(s.log.some(o => /^b_/.test(o.k) && o.r), nm + ': 떨어지는 소리가 없음');
        }
        hear('열차: 쓰러뜨림', ['e_win+', 'v_signal+'], () => sideLose(e, 2), {after: 2, step: true, ready: true, not: ['x_out']});
      }
      {
        const h = go('house'),
          P = G.P;
        run(60 * 2.5);
        earFill();
        hear('저택: 오를라가 옴', 'v_horla+', () => run(60), {after: 0, ready: true});
        const e = h.boss,
          m = h.M[0];
        hear('저택: 거울에 드러남', 'x_glass', () => run(3, () => ((e.cd = 9), (e.x = m.x), (e.y = m.y + 12), (P.x = m.x + 40), (P.y = m.y + 40))), {after: 0, ready: true});
        for (const [i, id, nm] of [[1, 'x_page', '책장'], [0, 'x_chair', '던진 가구'], [2, 'x_glass', '물병']]) {
          run(200, () => (e.cd = 9), () => !(e.at > 0));
          earTick(2);
          const s = hear('저택: ' + nm, id, () => {
            e.turn = (i + 2) % 3;
            e.cd = 0;
            h.F[0].x = m.x + 90;
            h.F[0].y = m.y + 60;
            run(90, () => ((e.x = m.x), (e.y = m.y + 12), (e.bk = 0), (P.x = m.x + 40), (P.y = m.y + 40)));
          }, {after: 0, ready: true});
          ok(s.on('v_horla').some(o => o.k === 'v_horla'), nm + ': 공격을 시작하는 목소리가 없음');
        }
        hear('저택: 몰아냄', ['v_horla+', 'x_glass'], () => sideLose(e, 2), {after: 2, step: true, ready: true, not: ['e_win', 'x_out']});
      }
      {
        const h = go('ball'),
          P = G.P,
          far = () => {
            P.x = 150;
            P.y = -200;
            for (const c of h.C) c.p = 0;
          };
        hear('무도회: 무희의 첫 목소리', 'v_dancer+', () => run(70, far), {after: 0, ready: true});
        hear('무도회: 음악이 멎음', 'x_wind', () => run(700, far, () => !h.mus), {after: 0, ready: true});
        hear('무도회: 다시 감기며 후려침', 'b_dash', () => run(200, () => {
          for (const c of h.C) c.p = 0;
          P.x = h.boss.x + 70;
          P.y = h.boss.y + 20;
        }, () => h.rw && !G.warns.some(w => w.sb === h.boss)), {after: 1, ready: true, not: ['b_fire']});
        hear('무도회: 다시 감김', 'x_turn', () => run(200, far, () => h.mus), {after: 0, ready: true});
        h.boss.hp = h.boss.maxHp * 0.4;
        const s = hear('무도회: 미끄러짐', 'b_dash', () => {
          h.boss.cd = 0;
          run(80, () => ((P.x = 60), (P.y = 60)));
        }, {after: 0, ready: false});
        ok(s.on('v_dancer').some(o => o.k === 'v_dancer'), '미끄러짐: 공격을 시작하는 목소리가 없음');
        hear('무도회: 쓰러뜨림', ['e_win+', 'v_dancer+'], () => sideLose(h.boss, 2), {after: 2, step: true, ready: true, not: ['x_out']});
      }
    }

    // 12-4. v0.79 새 방 둘: 분필 · 눈꺼풀 · 뜬 눈 · 들킴 · 닭 울음 / 키 · 기우는 갑판 · 통 · 바다 · 갈고리 · 편지. 들어서는 순간의 소리도 미리 만들어 둔다
    {
      const inside = (k, ...more) => {
          field();
          G.stage = HID[k].at;
          G.bossDone = true;
          modal = 'tavern';
          earFill();
          const v = 'v_' + HID[k].boss;
          hear(`곁가지 막 ${k} 들어감`, ['x_in', v + '+', ...more], () => hidStart(k, () => {}), {after: 80, step: true, ready: true});
          earFill();
          return G.hid;
        },
        run = (n, f, stop) => {
          for (let i = 0; i < n && G.hid && !G.hid.done && !(stop && stop()); i++) {
            G.P.hp = G.P.maxHp;
            G.P.iframe = 9;
            G.ebul.length = 0;
            G.enemies = G.enemies.filter(e => e.side);
            G.hid.sp = 9;
            if (f) f();
            earStep();
          }
        };
      {
        const h = inside('chalk', 'x_chalk'),
          e = h.boss,
          P = G.P,
          hide = () => ((P.x = h.C.x), (P.y = h.C.y));
        hear('분필: 눈꺼풀을 들어 올림', 'x_lids', () => run(700, () => ((e.cd = 9), hide()), () => h.gz.s === 1), {after: 0, ready: true});
        hear('분필: 눈이 뜨임', 'x_gaze', () => run(200, hide, () => h.gz.s === 2), {after: 0, ready: true, not: ['x_seen']});
        hear('분필: 들킴', ['x_seen', 'x_chalk'], () => run(3, () => {
          P.x = h.C.x + (h.C.x > 0 ? -90 : 90);
          P.y = h.C.y;
          P.iframe = 0;
        }), {after: 0, ready: true});
        ok(!h.gz.s, '시험의 앞뒤: 들켜도 눈이 감기지 않음');
        for (const [i, nm] of [[0, '뿌리'], [1, '흙덩이'], [2, '쇠손가락']]) {
          run(900, () => (e.cd = 9), () => !h.gz.s && h.gz.t > 4 && !(e.at > 0));
          ok(!h.gz.s && h.gz.t > 4, nm + ': 시험의 앞뒤: 공격할 틈을 못 찾음');
          earTick(2);
          const s = hear('분필: ' + nm, [], () => {
            e.turn = (i + 2) % 3;
            e.cd = 0;
            run(75, () => ((P.x = clamp(e.x + 60, -120, 120)), (P.y = e.y + 60)));
          }, {after: 0});
          ok(s.on('v_viy').some(o => o.k === 'v_viy'), nm + ': 공격을 시작하는 목소리가 없음');
          ok(s.log.some(o => /^b_/.test(o.k) && o.r), nm + ': 땅을 치는 소리가 없음');
        }
        hear('분필: 쓰러뜨림', ['e_win+', 'v_viy+', 'x_cock'], () => sideLose(e, 2), {after: 2, step: true, ready: true, not: ['x_out']});
      }
      {
        const h = inside('ship'),
          e = h.boss,
          P = G.P,
          mid = () => ((e.cd = 9), (P.x = 0), (P.y = 84)); // 통의 줄 사이
        hear('배: 키가 돈다', 'x_helm', () => run(300, mid, () => h.tl.s === 1), {after: 0, ready: true});
        hear('배: 갑판이 기울고 통이 구른다', ['x_lean', 'x_roll'], () => run(90, () => (mid(), (e.x = 0), (e.y = 84)), () => h.tl.s === 2), {after: 0, ready: true});
        hear('배: 통이 난간에 부딪힘', 'x_thud', () => run(170, () => (mid(), (e.x = 0), (e.y = 84)), () => h.tl.s !== 2), {after: 0, ready: true, not: ['x_smash', 'x_splash']});
        run(500, mid, () => h.tl.s === 1);
        hear('배: 통이 선장을 들이받음', 'x_smash', () => run(140, () => (mid(), (e.x = 0), (e.y = 40)), () => e.stun > 0), {after: 0, ready: true});
        run(700, mid, () => h.tl.s === 2 && h.tl.k > 0.6);
        hear('배: 바다에 빠짐', 'x_splash', () => run(3, () => {
          const g = SH.gap.find(g => g[0] === h.tl.d);
          P.x = h.tl.d * HID.ship.hw;
          P.y = (g[1] + g[2]) / 2;
        }), {after: 0, ready: true});
        for (const [i, id, nm] of [[0, 'x_hook', '갈고리'], [1, 'x_post', '편지'], [2, 'b_', '푸른 불']]) {
          run(900, mid, () => !h.tl.s && h.nt - h.t > 2.9 && !(e.at > 0) && !(e.stun > 0));
          ok(!h.tl.s && h.nt - h.t > 2.9, nm + ': 시험의 앞뒤: 공격할 틈을 못 찾음');
          earTick(2);
          const s = hear('배: ' + nm, id === 'b_' ? [] : id, () => {
            e.turn = (i + 2) % 3;
            e.cd = 0;
            run(80, () => ((P.x = clamp(e.x + 50, -120, 120)), (P.y = e.y + 50)));
          }, {after: 0, ready: id !== 'b_'});
          ok(s.on('v_captain').some(o => o.k === 'v_captain'), nm + ': 공격을 시작하는 목소리가 없음');
          if (id === 'b_') ok(s.log.some(o => /^b_/.test(o.k) && o.r), nm + ': 떨어지는 소리가 없음');
        }
        hear('배: 쓰러뜨림', ['e_win+', 'v_captain+'], () => sideLose(e, 2), {after: 2, step: true, ready: true, not: ['x_out']});
      }
    }

    // 12-5. v0.83 새 방 둘: 서리 · 얼어붙음 · 고드름 · 전나무 썰매 · 부서진 기둥 / 종 · 줄 · 도끼 · 대포 · 훔친 종 · 가라앉음
    {
      const inside = (k, ...more) => {
          field();
          G.stage = HID[k].at;
          G.bossDone = true;
          modal = 'tavern';
          earFill();
          const v = 'v_' + HID[k].boss;
          hear(`곁가지 막 ${k} 들어감`, ['x_in', v + '+', ...more], () => hidStart(k, () => {}), {after: 80, step: true, ready: true});
          earFill();
          return G.hid;
        },
        run = (n, f, stop) => {
          for (let i = 0; i < n && G.hid && !G.hid.done && !(stop && stop()); i++) {
            G.P.hp = G.P.maxHp;
            G.P.iframe = 9;
            G.ebul.length = 0;
            G.hid.sp = 9;
            if (f) f();
            earStep();
          }
        };
      {
        const h = inside('rift'),
          e = h.boss,
          P = G.P,
          rest = () => {
            e.cd = 9;
            h.dp = 9;
          },
          pace = () => {
            rest();
            joy = {active: true, ox: 0, oy: 0, x: Math.floor(h.t * 4) % 2 ? 30 : -30, y: 0};
          };
        hear('빙하: 서리가 낀다', 'x_frost', () => run(300, rest, () => h.fr > 0.35), {after: 0, ready: true, not: ['x_ice']});
        hear('빙하: 얼어붙는다', 'x_ice', () => run(200, rest, () => P.iceT > 0), {after: 0, ready: true});
        hear('빙하: 얼음이 깨진다', 'x_thaw', () => run(120, rest, () => !(P.iceT > 0)), {after: 0, ready: true});
        run(60, pace);
        for (const [i, ids, nm] of [[0, ['x_sled', 'x_slide'], '가지 미끄럼'], [1, ['x_breath'], '서리 숨결'], [3, ['x_icicle'], '고드름 부르기']]) {
          run(300, pace, () => !(e.at > 0) && !e.sl && !(e.stun > 0));
          h.S.length = 0;
          earTick(2);
          const s = hear('빙하: ' + nm, ids, () => {
            e.turn = (i + 3) % 4;
            e.cd = 0;
            run(80, () => ((h.dp = 9), (joy = null), (h.fr = 0)));
          }, {after: 0, ready: true});
          ok(s.on('v_maiden').some(o => o.k === 'v_maiden'), nm + ': 공격을 시작하는 목소리가 없음');
        }
        run(300, pace, () => !(e.at > 0) && !e.sl);
        earTick(2);
        hear('빙하: 기둥을 들이받음', 'x_pillar', () => {
          Object.assign(e, {x: 0, y: -110, turn: 3, cd: 0});
          h.S = [{x: 0, y: -40, t0: G.time, t: 99}];
          run(120, () => ((h.dp = 9), (joy = null), (h.fr = 0), (P.x = 0), (P.y = 20)), () => e.stun > 0);
        }, {after: 0, ready: true});
        hear('빙하: 쓰러뜨림', ['e_win+', 'v_maiden+'], () => sideLose(e, 2), {after: 2, step: true, ready: true, not: ['x_out']});
        joy = null;
      }
      {
        let h = inside('reef', 'x_buoy'),
          e = h.boss;
        const P = G.P,
          far = () => {
            e.cd = 9;
            h.B.cd = 9;
            P.x = -90;
            P.y = 120;
          };
        hear('암초: 뱃사람이 줄에 매달린다', 'x_rope', () => {
          reefCrew(h, 34, 20);
          run(90, far, () => h.B.n > 0);
        }, {after: 0, ready: true});
        hear('암초: 내가 종을 울린다', 'x_toll', () => run(2, () => ((e.cd = 9), (h.B.cd = 0), (P.x = 0), (P.y = 4))), {after: 0, ready: true});
        G.enemies = [e];
        for (const [i, ids, nm] of [[0, ['x_snap'], '줄을 끊는 도끼질'], [2, ['x_axe'], '나를 치는 도끼질'], [1, ['x_gun', 'b_fire'], '대포'], [3, ['x_throw', 'x_buoy', 'b_crack'], '훔친 종']]) {
          run(300, far, () => !(e.at > 0) && !(e.stun > 0) && !h.T.length);
          Object.assign(e, {x: 32, y: 13});
          earTick(2);
          const s = hear('암초: ' + nm, ids, () => {
            e.turn = (i + 3) % 4;
            e.cd = 0;
            run(85, () => {
              h.B.cd = 9;
              h.B.t = 9;
              h.B.rope = 90;
              if (e.at > 0) e.cd = 9;
              [P.x, P.y] = i === 2 ? [62, 28] : [-90, 120];
            });
          }, {after: 0, ready: true});
          ok(s.on('v_thief').some(o => o.k === 'v_thief'), nm + ': 공격을 시작하는 목소리가 없음');
        }
        run(200, far, () => !(e.at > 0));
        hear('암초: 줄이 다 풀려 종이 가라앉음', ['x_sink', 'x_out'], () => {
          reefRope(h, 1e3);
          run(2, far);
        }, {after: 1, step: true, ready: true, not: ['e_win']});
        h = inside('reef', 'x_buoy');
        hear('암초: 쓰러뜨림', ['e_win+', 'v_thief+', 'x_sink'], () => sideLose(h.boss, 2), {after: 2, step: true, ready: true, not: ['x_out']});
      }
    }

    // 12-6. v0.84 무너지는 성: 천둥과 땅울림 · 꺼지는 바닥 · 금 간 바닥 · 손 · 칼 · 투구 · 잡힘 · 무릎 · 성문
    {
      field();
      G.stage = HID.castle.at;
      G.bossDone = true;
      modal = 'pick';
      earFill();
      hear('곁가지 막 castle 들어감', ['x_in', 'v_armour+', 'x_quake'], () => hidStart('castle', () => {}), {after: 130, step: true, ready: true});
      earFill();
      const h = G.hid,
        e = h.boss,
        P = G.P,
        run = (n, f, stop) => {
          for (let i = 0; i < n && G.hid && !G.hid.done && !(stop && stop()); i++) {
            P.hp = P.maxHp;
            P.iframe = 9;
            G.ebul.length = 0;
            h.sp = h.st = 9;
            h.fy = Math.max(h.fy, P.y + 70);
            if (f) f();
            earStep();
          }
        },
        rest = () => (e.cd = 9);
      h.O = h.O.filter(o => o.k === 'gate');
      hear('성: 바닥이 무너진다', 'x_crumble', () => run(120, rest), {after: 0, ready: true});
      hear('성: 바닥에 금이 가고 꺼진다', ['x_crack', 'x_crumble'], () => {
        h.O.unshift({k: 'crack', y0: P.y - 90, y1: P.y - 50, L: [[-50, 50]], gx: 80, t: null, id: 3});
        run(90, rest);
      }, {after: 0, ready: true});
      h.O.shift();
      for (const [i, id, nm] of [[0, 'x_hand', '내려치는 손'], [1, 'x_slash', '거대한 칼'], [2, 'x_casque', '검은 깃털 투구']]) {
        run(200, rest, () => !(e.at > 0));
        earTick(2);
        const s = hear('성: ' + nm, id, () => {
          e.turn = (i + 2) % 3;
          e.cd = 0;
          run(100, () => e.at > 0 && (e.cd = 9));
        }, {after: 0, ready: true});
        ok(s.on('v_armour').some(o => o.k === 'v_armour'), nm + ': 공격을 시작하는 목소리가 없음');
      }
      run(200, rest, () => !(e.at > 0));
      hear('성: 갑옷이 무릎을 꿇는다', 'x_kneel', () => {
        e.hp = 1;
        run(3, rest);
      }, {after: 0, ready: true});
      hear('성: 꺼지는 바닥에 잡힌다', 'x_caught', () => {
        P.y = h.fy + 1;
        P.iframe = 0;
        earStep();
      }, {after: 0, ready: true});
      run(60, rest);
      hear('성: 성문을 나선다', ['e_win+', 'x_gate'], () => {
        P.x = 0;
        P.y = h.gy - 13;
      }, {after: 2, step: true, ready: true, not: ['x_out']});
    }

    // 13. 창과 단추
    {
      const lv = f => {
        field();
        show(null);
        f();
      };
      /* 창을 열고 닫는 사이 0.7초 */
      const rest = () => {
        G.queue.length = 0;
        show(null);
        SX.play.length = 0;
        earTick(1);
      };
      lv(() => {
        G.rr = G.bn = G.sk = 3;
        hear('레벨업 창', 'w_level', () => openLevel(), {ready: true});
        hear('카드 섞기', 'w_shuffle', () => reroll(), {ready: true});
        hear('봉인', 'w_ban', () => {
          banMode = true;
          pickOpt(curOpts.findIndex(o => o.id));
        }, {ready: true});
        hear('카드 고름', 'w_pick', () => pickOpt(0), {ready: true});
        rest();
        openLevel();
        earTick(1);
        hear('물리기', 'w_buy', () => skipLevel(), {ready: true});
        rest();
        G.P.lvl = 9;
        earFill();
        hear('전직 창', 'w_adv', () => openAdv(), {ready: true});
        hear('전직함', 'w_calling', () => advPick[0](), {ready: true});
        ok(modal === 'petpick', '첫 전직 뒤에 펫 창이 열리지 않음 ' + modal);
        hear('전직의 나팔이 잦아든 뒤 펫들이 운다', 'w_pet', () => {}, {after: 60, ready: true});
        hear('펫 고름', 'w_pick', () => petPick[0](), {ready: true});
        rest();
        G.P.tier = 5;
        G.P.lvl = 69;
        G.P.branch = 0;
        earFill();
        openAdv();
        earTick(1);
        hear('마지막 전직', 'w_calling+', () => advPick[0](), {ready: true});
        rest();
        G.P.lvl = AWK_LV[0] - 1;
        earFill();
        G.P.lvl++;
        hear('오의를 깨치다', 'w_awake', () => openAwk(), {ready: true});
        hear('각성 고름', 'w_pick', () => pickFns[0](), {ready: true});
        rest();
        G.P.lvl = ULT_LV - 1;
        earFill();
        G.P.lvl++;
        hear('궁극 오의', 'w_awake+', () => openUlt(), {ready: true});
        hear('궁극 오의 받음', 'w_pick', () => pickFns[0](), {ready: true});
        rest();
        spawnShrine();
        earFill();
        G.shrine = null;
        hear('별자리 축복', 'w_bless', () => openBless(), {ready: true});
        hear('축복 고름', 'w_pick', () => blessPick[0](), {ready: true});
        rest();
        {
          const b0 = G.bless;
          G.bless = Object.fromEntries(Object.keys(BLESS).map(id => [id, 3])); // 축복이 다 차면 쌍성의 가호만 나온다
          G.duo = {};
          openBless();
          earTick(1);
          hear('쌍성의 가호 고름', 'w_pick', () => blessPick[0](), {ready: true});
          ok(Object.keys(G.duo).length === 1, '시험의 앞뒤: 쌍성의 가호를 받지 않음');
          G.bless = b0;
          rest();
        }
        G.weapons.length = 0;
        G.passives = {};
        addWeapon('inkshot');
        hear('보물상자', 'w_chest', () => openChest(1), {ready: true, not: ['w_evolve', 'w_fuse']});
        rest();
        G.weapons[0].lv = 5;
        G.passives[WD.inkshot.evo] = 1;
        earFill();
        hear('진화', 'w_evolve', () => openChest(1), {ready: true, not: ['w_chest', 'w_fuse']});
        ok(G.weapons[0].evo, '진화하지 않음(시험의 앞뒤)');
        rest();
        {
          const f = FUSE[0];
          G.weapons.length = 0;
          for (const id of [f.a, f.b]) addWeapon(id), Object.assign(G.weapons[G.weapons.length - 1], {lv: 5, evo: true, ev2: 5});
          G.P.tier = 5;
          earFill();
          if (findFusion()) hear('합공', 'w_fuse', () => openChest(1), {ready: true, not: ['w_chest', 'w_evolve']});
          else ok(0, '합공이 되지 않음(시험의 앞뒤)');
        }
        rest();
        G.weapons.length = 0;
        addWeapon('inkshot');
        /* 줄에 서 있던 것을 꺼내 창을 여는 것까지 게임과 같게: 창을 1.5초 보고 고른다 */
        const queued = (q, open) => {
          G.queue.push(q);
          earFill();
          G.queue.length = 0;
          open();
          for (let i = 0; i < 90; i++) earTick();
        };
        queued('seal', openSeal);
        hear('인장을 새김', 'w_seal', () => pickFns[0](), {ready: true, not: ['w_pick']});
        rest();
        queued('temper', openTemper);
        hear('담금질', 'w_temper', () => pickFns[0](), {ready: true, not: ['w_pick']});
        rest();
        G.dk = {x: 0, y: 0, prog: 0, need: 1, life: 9};
        earFill();
        G.dk = null;
        openDk();
        for (let i = 0; i < 90; i++) earTick();
        hear('요정의 짐', 'w_fairy', () => pickFns[0](), {ready: true, not: ['w_pick']});
        rest();
        hear('고르기 창이 열림', 'w_scene', () => openDk(), {ready: true});
        hear('요정 길을 지나침', 'w_pick', () => pickFns[1](), {ready: true});
        rest();
        hear('이야기 창', 'w_scene', () => openScene([{t: '가'}, {t: '나'}], null), {ready: true});
        earTick(1);
        hear('이야기의 다음 쪽', 'w_scene', () => ((armUntil = 0), sceneNext()), {ready: true});
        ok(modal === 'scene', '시험의 앞뒤: 이야기 창이 닫힘');
        rest();
        meta.set.story = true;
        G.stage = 0;
        hear('막 이야기', 'w_scene', () => openStory('start'));
        rest();
        G.loop = 1;
        hear('끝없는 밤의 이야기', 'w_scene', () => openStory('start'));
        ok(modal === 'story', '시험의 앞뒤: 끝없는 밤의 이야기가 열리지 않음');
        G.loop = 0;
        meta.set.story = false;
        rest();
        G.coins = 9999;
        G.bossDone = true;
        G.stage = 0;
        earFill();
        hear('선술집', 'w_tavern', () => openTavern(), {ready: true});
        ok(modal === 'tavern', '선술집이 열리지 않음 ' + modal);
        rest();
        hear('과업 달성', 'w_medal', () => taskToast(TASKS[0]), {ready: true});
        rest();
        G.bossDone = false;
        // 하나나 둘만 하면 되는 의뢰는 하나 남았을 때 만들어 둔다
        for (const [need, have] of [[1, 0], [2, 1], [100, 61]]) {
          G.q = {id: 'combo', need, base: 0, done: false};
          G.cbStage = have;
          earFill();
          G.cbStage = need;
          hear(`막 의뢰 완료(${need})`, 'w_quest', () => updQuest(), {ready: true});
          for (const o of ['buf', 'ask', 'tone', 'near', 'last']) delete SX[o].w_quest;
          rest();
        }
        G.anom = {id: ANOM[0].id, x: 0, y: 0, prog: 0, need: 9};
        earFill();
        hear('괴이를 밝힘', 'w_anom', () => investigate(G.anom), {ready: true});
        G.anom = null;
        rest();
        spawnShrine();
        earFill();
        G.shrine.prog = G.shrine.need;
        G.P.x = G.shrine.x;
        G.P.y = G.shrine.y;
        hear('별점이 끝남', 'w_star', () => {}, {after: 2, step: true, ready: true});
      });
      // 출정의 끝: 쓰러지면 낮은 종, 이기면 나팔. 그 자리에서 이룬 과업이 가리지 않는다
      for (const [win, k, no] of [[false, 'w_lose', 'w_win'], [true, 'w_win', 'w_lose']]) {
        field();
        if (win) (G.stage = stageEnd()), (G.bossDone = true);
        else G.P.hp = G.P.maxHp * 0.1;
        earFill();
        hear(win ? '출정에서 이김' : '쓰러짐', k, () => {
          endGame(win);
          taskToast(TASKS[0]);
        }, {not: [no, 'w_medal']});
      }
      // 가게와 카드: 눌러서 고르는 길(숫자 키가 아니라 손가락)까지
      {
        const ce = document.createElement,
          made = [];
        document.createElement = t => {
          const e = ce(t),
            q = {};
          e.querySelector = s => q[s] || (q[s] = ce('i'));
          e.q = q;
          made.push(e);
          return e;
        };
        const press = (nm, want, draw, find, opt) => {
          made.length = 0;
          draw();
          for (let i = 0; i < 40; i++) earTick();
          const b = find();
          if (!b) return ok(0, nm + ': 단추를 찾지 못함(시험의 앞뒤)');
          hear(nm, want, () => b.onclick({stopPropagation() {}}), {ready: true, ...opt});
        };
        const card = c => () => made.find(e => e.className === c && e.onclick),
          inner = s => () => made.map(e => e.q[s]).find(b => b && b.onclick);
        field();
        G.weapons.length = 0;
        addWeapon('inkshot');
        G.queue.push('seal');
        earFill();
        press('인장 카드를 누름', 'w_seal', openSeal, card('card'), {not: ['w_pick']});
        rest();
        press('축복 카드를 누름', 'w_pick', () => openBless(), card('card'));
        rest();
        G.pet = null;
        press('펫 카드를 누름', 'w_pick', () => openPet(), inner('.pk'));
        rest();
        G.pet = null;
        press('휴대폰에서 살펴본 펫을 데려감', 'w_pick', () => openPet(), () => $('#petGo'));
        rest();
        // 선술집: 삼과 바꿈
        G.coins = 9999;
        G.bossDone = true;
        G.stage = 0;
        G.P.hp = 1;
        openTavern();
        G.tavStock = ['gukbap'];
        press('선술집에서 삼', 'w_buy', renderTavern, inner('button'));
        {
          const it = TAVERN.find(t => t.swap === 'w');
          addWeapon('watch');
          G.weapons[0].lv = G.weapons[1].lv = 3;
          openSwap(it, () => show('tavern'));
          earTick(1);
          pickFns[0]();
          earTick(1);
          hear('무기를 바꿈', 'w_swap', () => pickFns[0](), {not: ['w_pick']});
          ok(!G.weapons.some(w => w.id === 'watch') || !G.weapons.some(w => w.id === 'inkshot'), '시험의 앞뒤: 바뀌지 않음');
        }
        rest();
        // 수련장 · 클럽 · 출정 준비(판 밖)
        const g0 = G;
        G = null;
        meta.coins = 1e6;
        meta.up = {};
        earFill();
        const u = UPG[0].id;
        shopTab = 'c';
        press('수련장에서 삼', 'w_buy', renderShop, inner('#buy-' + u));
        press('수련의 첫째 길', 'w_on', renderShop, inner('#upa-' + u));
        press('수련의 둘째 길', 'w_on', renderShop, inner('#upb-' + u));
        shopTab = 'p';
        psSel = 'professor';
        meta.ps = {};
        press('개인 수련을 삼', 'w_buy', renderShop, inner('#psb-a'));
        ok(psLv('professor', 'a') === 1, '시험의 앞뒤: 개인 수련을 사지 못함');
        shopTab = 'c';
        const own = Object.keys(NPCS)[0];
        meta.hub.aff = {[own]: 1};
        meta.hub.ks = null;
        press('기념품을 참', 'w_on', renderHub, inner('#npc-ks-' + own));
        press('기념품을 벗음', 'w_on', renderHub, inner('#npc-ks-' + own));
        hear('타로 카드 섞기', 'w_shuffle', () => $('#paeRand').onclick());
        G = g0;
        document.createElement = ce;
      }
      // 부름 단추: 다 차지 않았으면 톡, 부르면 부름만
      {
        field();
        G.call = 20;
        const e = {target: {closest: () => ({disabled: false})}, stopPropagation() {}};
        hear('덜 찬 부름 단추', 'w_tap', () => $('#callBtn').onclick(e), {after: 1, ready: true, not: ['c_call']});
        G.call = 100;
        earFill();
        hear('다 찬 부름 단추', 'c_call', () => $('#callBtn').onclick(e), {after: 1, ready: true, not: ['w_tap']});
      }
      // 클럽과 수련장(판 밖)
      {
        earReset();
        G = null;
        earFill();
        Object.assign(meta.hub, {mak: 5, aff: {}, ks: null});
        const id = Object.keys(NPCS)[0];
        hear('식구와 이야기', 'w_talk', () => npcTalk(id), {ready: true});
        earTick(1);
        hear('브랜디를 건넴', 'w_gift', () => npcGift(id), {ready: true});
      }
      // 이어 열리는 창: 앞의 큰 소리는 거두고 하나만 난다
      {
        field();
        earTick(1);
        openLevel();
        for (let i = 0; i < 34; i++) earTick();
        const a = SX.play.find(p => p.id === 'w_level');
        openChest(1);
        for (let i = 0; i < 40; i++) earTick();
        ok(a && a.s.stopped !== undefined && a.s.stopped < a.end, '다음 창이 열려도 앞의 창 소리가 그대로 남');
        ok(SX.play.filter(p => SFX_WIN[p.id]).length === 1, '창의 큰 소리가 겹침 ' + SX.play.map(p => p.id));
      }
      // 작은 것(과업)이 큰 것(전직의 나팔)을 끊지 않는다: 막 났으면 나지 않고, 한참 지났으면 겹쳐 난다
      {
        field();
        pickPet('tiger'); // 펫 창이 이어 열리지 않게
        G.queue.push('adv');
        earFill();
        openAdv();
        earTick(2);
        advPick[0]();
        for (let i = 0; i < 40; i++) earTick();
        const a = SX.play.find(p => p.id === 'w_calling');
        hear('나팔이 막 난 뒤의 과업', [], () => taskToast(TASKS[0]), {after: 1, not: ['w_medal']});
        for (let i = 0; i < 40; i++) earTick();
        hear('나팔이 한참 난 뒤의 과업', 'w_medal', () => taskToast(TASKS[0]), {after: 1});
        ok(a && a.s.stopped === undefined, '과업 소리가 전직의 나팔을 끊음');
      }
      // 단추: 톡. 제 소리가 있는 단추 · 꺼진 단추 · 단추가 아닌 곳은 내지 않는다
      {
        const at = o => ({target: {closest: q => (/button/.test(q) ? o : null)}});
        field();
        hear('단추', 'w_tap', () => sfxTap(at({disabled: false})), {after: 1, ready: true});
        earTick(1);
        hear('꺼진 단추', [], () => sfxTap(at({disabled: true})), {after: 1, not: ['w_tap']});
        hear('상태창 단추(눌림을 문서까지 보내지 않음)', 'w_tap', () => $('#statBtn').onclick({...at({disabled: false}), stopPropagation() {}}), {after: 1});
        earTick(1);
        hear('크기 막대', [], () => sfxTap({target: {type: 'range', closest: () => ({disabled: false})}}), {after: 1, not: ['w_tap']});
        hear('빈 곳', [], () => sfxTap(at(null)), {after: 1, not: ['w_tap']});
        openLevel();
        earTick(1);
        hear('카드를 고르는 단추', 'w_pick', () => {
          pickOpt(0);
          sfxTap(at({disabled: false}));
        }, {after: 1, not: ['w_tap']});
        rest();
        earTick(1);
        G.call = 100;
        hear('부름 단추', 'c_call', () => {
          castCall();
          sfxTap(at({disabled: false}));
        }, {not: ['w_tap']});
      }
    }
    beep.off();

    // 14. 남은 전자음은 설화 조각 하나뿐(이 게임에는 아직 설화가 없다)
    {
      const fs = require('fs'),
        L = [];
      for (const f of fs.readdirSync('src/js')) fs.readFileSync('src/js/' + f, 'utf8').split('\n').forEach((l, i) => /(^|[^\w.])snd\(/.test(l.replace(/\/\/.*$/, '')) && !/function snd\(/.test(l) && L.push(`${f}:${i + 1}`));
      ok(L.length === 1 && L[0].startsWith('06_run.js'), '옛 전자음을 부르는 곳 ' + L.length + ': ' + L.slice(0, 8));
    }

    Object.assign(meta.set, set0);
    LOW = low0;
    AC = null;
    muted = false;
  }
  console.log(fails.length ? 'FAIL(' + fails.length + ')\n' + [...new Set(fails)].slice(0, 200).join('\n') : 'PASS');
}
