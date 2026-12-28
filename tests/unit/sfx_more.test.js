// v0.60 전직 기술 72 · 궁극 오의 6 · 보스 21 · 경고 · 펫 · 내가 맞음: 빠짐없이 제 소리가 있고, 정말로 켜 보면 난다
// @include tests/lib/sfx_helpers.js
{
  const fails = [],
    ok = (c, m) => c || fails.push(m),
    keys = o => Object.keys(o).join(' ');
  const SK = []; // [직업, 기술]
  for (const c in CHARS) for (const b of CHARS[c].branches) for (const t of b.tiers) SK.push([c, t.skill]);
  if (typeof sfxWhole !== 'function' || typeof SFX_CUE === 'undefined') fails.push('기술 · 보스 소리의 틀(sfxWhole · SFX_CUE)이 없음');
  else {
    const low0 = LOW,
      set0 = {...meta.set};
    LOW = false;
    earReset();
    const R = EAR.R;

    // 1. 표: 빠진 것도 남는 것도 없다
    ok(SK.length === 72 && new Set(SK.map(s => s[1])).size === 72, '기술 수 ' + SK.length);
    for (const [c, id] of SK) {
      ok(typeof R[id] === 'function', `${c} ${id}: 요리법이 없음`);
      ok(SFX_LV[id], `${c} ${id}: 크기가 없음`);
      ok(['use', 'beat', 'touch', 'event'].includes(SFX_CUE[id]), `${c} ${id}: 언제 나는지가 없음 ${SFX_CUE[id]}`);
      if (SFX_CUE[id] === 'touch') ok(SFX_GAP[id] >= 0.3 && SFX_GAP[id] <= 6, `${id}: 닿을 때 나는데 틈이 ${SFX_GAP[id]}`);
    }
    for (const id in SFX_CUE) ok(SK.some(s => s[1] === id), id + ': 기술이 아닌데 표에 있음');
    for (const c in CHARS) ok(R['u_' + c] && SFX_LV['u_' + c], c + ': 궁극 오의의 소리가 없음');
    ok(Object.keys(BOSS).length === 21, '보스 수 ' + Object.keys(BOSS).length);
    for (const k in HID) if (HID[k].boss) ok(R['v_' + HID[k].boss] && R['v_' + HID[k].boss].length === 2 && SFX_LV['v_' + HID[k].boss] && SFX_LV['v_' + HID[k].boss].length === 2, HID[k].boss + ': 곁가지 보스의 목소리(짧은 것 · 긴 것)가 없음');
    for (const b in BOSS) ok(R['v_' + b] && R['v_' + b].length === 2 && SFX_LV['v_' + b] && SFX_LV['v_' + b].length === 2, b + ': 목소리(짧은 것 · 긴 것)가 없음');
    for (const m in WDECO) ok(SFX_BURST[m] && R[SFX_BURST[m]] && R[SFX_BURST[m]].length === 2, m + ': 이 재질의 경고가 터지는 소리가 없음');
    for (const p in PETSK) for (const k of ['a', 'h', 'u']) ok(SFX_PET[p] && R[SFX_PET[p][k]] && SFX_LV[SFX_PET[p][k]], `${p} ${k}: 펫의 소리가 없음`);
    for (const id in R) ok(SFX_LV[id], id + ': 요리법만 있고 크기가 없음');
    // 자리를 양보하는 차례
    for (const [id, r] of [['hit', 0], ['kill', 0], ['inkshot', 1], ['skyrocket_land', 1], ['latin', 2], ['tombstone_land', 2], ['p_bark', 2], ['b_shot', 2], ['v_jangsan', 3], ['b_ice', 3], ['k_clock', 3], ['u_doctor', 3], ['morph', 3], ['fall', 3], ['ouch', 3], ['revival', 3]]) ok(sfxRank(id) === r, `${id}: 양보하는 차례 ${sfxRank(id)} (${r}이어야 함)`);
    for (const f of FUSE) ok(sfxRank(f.id) === 1, f.id + ': 합공은 무기의 차례');

    // 2. 기술을 하나씩 들고 싸운다: 제 소리가 나고(터지는 것은 터지는 소리도), 옛 전자음은 없다
    const beep = earBeep();
    for (const [c, id] of SK) {
      earReset();
      earRun(c, [id]);
      earFill();
      for (const k in beep.log) delete beep.log[k];
      const spy = earSpy(),
        land = SFX_LAND[id];
      let err = '';
      try {
        if (id === 'revival') {
          G.weapons[0].t = 0;
          G.P.maxHp = 100;
          G.P.hp = 1;
          G.P.iframe = 0;
          damagePlayer(50);
          ok(G.P.hp > 0 && !G.over, '소생술: 시험의 앞뒤가 맞지 않음');
        } else
          for (let i = 0; i < 40 * 60 && !(i > 600 && spy.on(id).length > 1 && (!land || spy.on(land).length)); i++) {
            earFoes(24, 400);
            if (id === 'soulplate' && i % 20 === 0) hurt(G.enemies.find(e => !e.dead && !e.prop), 1e9); // 이 기술은 괴물이 쓰러져야 일한다
            if (id === 'skycoin' && i % 60 === 0) G.coins += 6;
            if (id === 'posse' && i === 300) (G.P.hp = G.P.maxHp * 0.1), spawnEnemy(STAGES[0].early[0], G.P.x + 20, G.P.y);
            G.stage = 0;
            G.st = 30;
            earStep();
          }
      } catch (e) {
        err = e.message;
      }
      spy.off();
      ok(!err, `${id}: 터짐 ${err}`);
      ok(spy.on(id).length, `${c} ${id}「${WD[id].name}」: 40초를 싸워도 제 소리가 없음`);
      if (land) ok(spy.on(land).length, `${id}: 떨어지거나 터지는 소리(${land})가 없음`);
      const old = Object.keys(beep.log);
      ok(!old.length, `${id}: 옛 전자음이 남음 ${old}`);
      // 만들어 두지 않아 놓친 소리가 없다
      const miss = [...new Set(spy.log.filter(o => !o.had).map(o => o.k))];
      ok(!miss.length, `${id}: 미리 만들어 두지 않은 소리 ${miss}`);
    }

    // 2-2. 「연환」을 깨친 기술은 0.4초 뒤 한 번 더 나간다: 그때도 제 소리가 난다
    {
      let n = 0;
      for (const [c, id] of SK) {
        if (SFX_CUE[id] !== 'use' || !awkTypes(id).includes('echo')) continue;
        n++;
        earReset();
        earRun(c, [id]);
        const w = G.weapons[0];
        w.awk = 'echo';
        earFill();
        const spy = earSpy();
        let cast = 0,
          t0 = w.t;
        for (let i = 0; i < 40 * 60 && cast < 2; i++) {
          earFoes(24, 1e6);
          G.st = 30;
          earStep();
          if (w.t > t0 + 0.05) cast++;
          t0 = w.t;
          if (cast === 1) {
            for (let k = 0; k < 40; k++) earStep();
            cast = 2;
          }
        }
        spy.off();
        const got = spy.on(id);
        ok(got.length === 2 && got[1].t - got[0].t > 0.3 && got[1].t - got[0].t < 0.6, `${id}「${WD[id].name}」: 연환으로 두 번 나가는데 소리는 ${got.length}번`);
      }
      ok(n > 30, '연환을 깨칠 수 있는 기술 ' + n);
    }
    // 2-3. 겨눌 괴물이 없으면 아무 일도 하지 않는 기술은 소리도 내지 않는다(빈 들판에서 사슬이 촤르륵 울리지 않게)
    for (const [c, id] of SK.filter(s => ['shackle', 'indict', 'mark', 'informers', 'arsenicmirror', 'flashbolt'].includes(s[1]))) {
      earReset();
      earRun(c, [id]);
      earFill();
      const spy = earSpy();
      for (let i = 0; i < 12 * 60; i++) {
        G.enemies.length = 0;
        G.st = 30;
        G.spawnT = 9;
        earStep();
      }
      spy.off();
      ok(!spy.on(id).length, `${id}: 괴물이 하나도 없는데 소리가 ${spy.on(id).length}번`);
    }

    // 3. 궁극 오의 여섯: 저마다 제 소리. 떨어지는 것은 그 자리에서 한 번 더
    for (const c in CHARS) {
      earReset();
      earRun(c, [Object.keys(WD).find(k => WD[k].type === 'w' && (WD[k].job === c || !WD[k].job))]);
      G.ult = {t: 1e9};
      earFill();
      for (const k in beep.log) delete beep.log[k];
      const spy = earSpy();
      earFoes(24, 1e6);
      castUlt();
      for (let i = 0; i < 240; i++) earStep();
      spy.off();
      ok(spy.on('u_' + c).length === 1, `${c}: 궁극 오의의 소리 ${spy.on('u_' + c).length}번`);
      if (R['u_' + c + '_land']) ok(spy.on('u_' + c + '_land').length > 1, `${c}: 궁극 오의가 떨어지는 소리가 없음`);
      ok(!Object.keys(beep.log).length, `${c}: 궁극 오의에 옛 전자음 ${keys(beep.log)}`);
    }

    // 4. 내가 맞음
    earReset();
    earRun('professor', ['inkshot']);
    earFill();
    for (const k in beep.log) delete beep.log[k];
    {
      const spy = earSpy();
      G.P.iframe = 0;
      damagePlayer(10);
      spy.off();
      ok(spy.on('ouch').length === 1 && !Object.keys(beep.log).length, `맞는 소리 ${spy.log.map(o => o.k)} · 옛 전자음 ${keys(beep.log)}`);
    }

    // 5. 보스 21: 나타남 · 기술 · 필살기 · 변신 · 쓰러짐
    const own = {}; // 기술 → [[보스, 모습]]
    for (const id in BOSS) {
      const D = BOSS[id],
        put = (l, w) => (l || []).forEach(s => (own[s] = own[s] || []).push([id, w]));
      put(D.skills, 1);
      put(D.ults ? D.ults.map(u => u.sk) : [D.ult], 1);
      for (const [k, w] of [['p2', 2], ['p3', 3]])
        if (D[k]) {
          put(D[k].add, w);
          put((D[k].ults || []).map(u => u.sk), w);
        }
    }
    const home = id => Math.max(0, STAGES.findIndex(s => s.boss === id || s.mid === id)),
      isMid = id => STAGES[home(id)].mid === id,
      meet = id => {
        earReset();
        earRun('professor', ['inkshot'], {diff: 'hard'});
        G.stage = home(id);
        G.enemies.length = 0;
        earFill();
        for (const k in beep.log) delete beep.log[k];
        spawnBoss(id, isMid(id));
        const e = isMid(id) ? G.mid : G.boss;
        e.hp = e.maxHp = 1e12;
        e.cd = 1e9;
        return e;
      };
    for (const id in BOSS) {
      const v = 'v_' + id;
      earReset();
      const spy = earSpy();
      const e = meet(id);
      if (id === 'jwclone') for (let i = 0; i < 90; i++) earStep(); // 이 막의 보스가 아니라 뒤늦게 만든다
      ok(spy.on(v + '+').length === 1, `${id}: 나타나는 소리 ${spy.on(v + '+').length}번 ${spy.log.map(o => o.k + ':' + o.r)}`);
      // 기술을 시작할 때는 짧게
      for (let i = 0; i < 200; i++) earTick();
      spy.log.length = 0;
      e.ults = [];
      e.cd = 0;
      e.act = null;
      for (let i = 0; i < 30 && !spy.log.some(o => o.id === v && o.r); i++) (G.st = 30), earStep();
      ok(spy.on(v).length === 1, `${id}: 기술을 시작하는데 목소리가 없음 ${spy.log.map(o => o.k)}`);
      // 필살기는 길게
      for (let i = 0; i < 400; i++) earTick();
      G.warns.length = 0;
      spy.log.length = 0;
      Object.assign(e, {act: null, ulting: false, ults: [0.99], hp: e.maxHp * 0.98});
      earStep();
      ok(spy.on(v + '+').length === 1, `${id}: 필살기의 목소리가 없음 ${spy.log.map(o => o.k)}`);
      // 기술을 막 시작했는데 필살기가 끊고 들어와도 긴 목소리가 난다(짧은 것은 거둔다). 제 울음이 곧 필살기인 것도 한 번만
      for (const dt of [0.1, 0.35, 0.55]) {
        for (let i = 0; i < 400; i++) earTick();
        G.warns.length = G.ebul.length = 0;
        spy.log.length = 0;
        Object.assign(e, {act: null, ulting: false, ults: [], first: e.skills.find(k => !['howl', 'huntHorn'].includes(k)), cd: 0, hp: e.maxHp * 0.98});
        for (let i = 0; i < dt * 60; i++) earStep();
        const n0 = spy.on(v).length;
        e.ults = [0.99];
        earStep();
        const big = spy.on(v + '+');
        ok(n0 === 1 && big.length === 1 && SX.play.filter(p => p.id === v).length === 1, `${id}: 기술 ${dt}초 뒤의 필살기에 긴 목소리 ${big.length}번 · 겹친 목소리 ${SX.play.filter(p => p.id === v).length}`);
        G.ebul.length = G.warns.length = 0;
      }
      e.act = null;
      e.ulting = false;
      // 변신: 빨려 들었다 터지는 소리, 새 모습의 목소리
      if (phaseNext(e)) {
        for (let i = 0; i < 300; i++) earTick();
        spy.log.length = 0;
        phase2Start(e);
        for (let i = 0; i < 400 && G.morph; i++) earStep();
        const big = spy.on(v + '+');
        ok(spy.on('morph').length === 1 && big.length === 1 && big[0].rate < 0.96, `${id}: 변신 ${spy.log.map(o => o.k + '×' + o.rate.toFixed(2))}`);
      }
      for (let i = 0; i < 10; i++) earTick();
      spy.log.length = 0;
      e.inv = false;
      bossDown(e);
      const last = spy.on(v + '+');
      ok(last.length === 1 && last[0].rate < 0.8 && spy.on('fall').length === 1, `${id}: 쓰러지는 소리 ${spy.log.map(o => o.k + '×' + o.rate.toFixed(2))}`);
      spy.off();
      ok(!Object.keys(beep.log).length, `${id}: 보스에 옛 전자음 ${keys(beep.log)}`);
    }

    // 6. 보스 기술 170가지를 하나씩 켠다: 저마다 무엇인가 들리고, 그때 쓸 소리를 미리 만들어 두었고, 옛 전자음은 없다
    // 박자가 중요한 기술은 그 박자의 소리가 정해진 만큼 난다: [소리, 적어도 몇 번]
    const BEAT = {howl: ['v_jangsan+', 1], huntHorn: ['v_gangcheol+', 1], wildHunt: ['v_gangcheol+', 1], whistle: ['k_whistle', 2], overheat: ['k_vent', 1], cart: ['k_creak', 2], scissor: ['k_snap', 1], scissor3: ['k_snap', 3], sprint: ['b_steam', 6], dreamFire: ['b_fire', 6], trollSwarm: ['k_rumble', 1], nightChildren: ['v_jangsan+', 1], gate: ['k_creak', 1], swapPlaces: ['k_blink', 1], swap3: ['k_blink', 3], wail: ['k_wail', 4], ebonyClock: ['k_clock', 5], midnight: ['k_clock', 12], twelfthBell: ['k_tick', 11], chainRing: ['k_grind', 1], chandelier: ['k_grind', 1], lastJest: ['k_grind', 1], furnaceBurst: ['k_rumble', 8], avalanche: ['k_rumble', 2], tempest: ['k_rumble', 2], skyFall: ['k_rumble', 2], mountainKneel: ['k_rumble', 2], rendingCry: ['k_scream', 4], doctorScream: ['k_scream', 5], runawayTrain: ['k_whistle', 2], fourWings: ['k_flap', 2]};
    for (const k in BEAT) ok(own[k], k + ': 박자를 정한 기술이 보스 표에 없음');
    const STILL = ['mist']; // 안개는 소리 없이 깔린다: 시작하는 목소리만
    let nSk = 0,
      nDash = 0;
    for (const sk in own)
      for (const [id, ph] of own[sk]) {
        if (id === 'jwclone') continue;
        nSk++;
        const e = meet(id);
        e.ults = [];
        for (let i = 1; i < ph; i++) {
          phase2Start(e);
          for (let k = 0; k < 400 && G.morph; k++) earStep();
        }
        for (let i = 0; i < 240; i++) earTick();
        for (const k in beep.log) delete beep.log[k];
        Object.assign(e, {act: null, first: sk, hp: e.maxHp, cd: 0});
        G.warns.length = 0;
        const spy = earSpy(),
          rw = resolveWarn,
          lane = []; // 피해 0인 예고선: 그 뒤 보스가 몸으로 달려든다
        let err = '';
        resolveWarn = w => (!w.friendly && !w.dmg && w.kind === 'line' && lane.push({t: SX.t, x: e.x, y: e.y, far: 0}), rw(w));
        try {
          for (let i = 0; i < 9 * 60; i++) {
            G.st = 30;
            G.P.hp = G.P.maxHp;
            earStep();
            for (const d of lane) if (SX.t - d.t < 0.45) d.far = Math.max(d.far, Math.hypot(e.x - d.x, e.y - d.y));
            if (e.act && e.act !== sk) break;
            e.first = null;
          }
        } catch (x) {
          err = x.message;
        }
        resolveWarn = rw;
        spy.off();
        for (const d of lane.filter(d => d.far > 40)) {
          nDash++;
          ok(spy.on('b_dash').some(o => Math.abs(o.t - d.t) < 0.1), `${id} ${sk}「${BSK[sk].label}」: 몸으로 달려드는데 소리가 없음`);
        }
        const heard = [...new Set(spy.log.filter(o => o.r && sfxRank(o.id) > 1).map(o => o.k))],
          miss = [...new Set(spy.log.filter(o => !o.had).map(o => o.k))];
        ok(!err, `${id} ${sk}: 터짐 ${err}`);
        ok(STILL.includes(sk) || heard.some(k => /^[bk]_/.test(k) || (k[0] === 'v' && !k.startsWith('v_' + id))), `${id} ${sk}「${BSK[sk].label}」: 시작하는 목소리 말고는 아무 소리가 없음 ${heard}`);
        ok(!miss.length, `${id} ${sk}: 미리 만들어 두지 않은 소리 ${miss}`);
        if (BEAT[sk]) {
          const [k, n] = BEAT[sk],
            got = spy.log.filter(o => o.r && o.k === k);
          ok(got.length >= n, `${id} ${sk}「${BSK[sk].label}」: ${k}가 ${n}번은 나야 하는데 ${got.length}번`);
          if (sk === 'doctorScream') ok(got[4] && got[4].rate < got[0].rate - 0.1, '의사의 비명이 고리마다 낮아지지 않음');
        }
        ok(!Object.keys(beep.log).length, `${id} ${sk}: 옛 전자음 ${keys(beep.log)}`);
      }
    ok(nSk >= 160, '보스 기술 수 ' + nSk);
    ok(nDash >= 40, '몸으로 달려든 수 ' + nDash);

    // 7. 경고의 재질마다 다른 소리, 넓은 자리는 큰 소리. 수백 개가 한꺼번에 터져도 재질마다 1초에 8번까지
    earReset();
    earRun('professor', ['inkshot']);
    G.stage = home('bulgasari'); // 흰 김은 증기 인간의 막에서만 만들어 둔다
    earFill();
    {
      const X = G.P.x,
        Y = G.P.y,
        spy = earSpy(),
        seen = {};
      for (const [col, want] of [['#8a6a3a', 'b_crack'], ['#ff8a3a', 'b_fire'], ['#5ab4ff', 'b_fire'], ['#bfe0ff', 'b_ice'], ['#8fe8ff', 'b_bolt'], ['#7fc0ff', 'b_water'], ['#c8d0e0', 'b_ghost'], ['#e8e8f0', 'b_steam']]) {
        for (let i = 0; i < 60; i++) earTick();
        spy.log.length = 0;
        G.P.iframe = 9;
        resolveWarn({x: X + 40, y: Y, r: 20, t: 0, max: 1, dmg: 5, col});
        ok(spy.log.length === 1 && spy.log[0].k === want && spy.log[0].r, `${col}: ${want}가 나야 하는데 ${spy.log.map(o => o.k)}`);
        for (let i = 0; i < 60; i++) earTick();
        spy.log.length = 0;
        resolveWarn({x: X + 40, y: Y, r: 58, t: 0, max: 1, dmg: 5, col});
        ok(spy.log.length === 1 && spy.log[0].k === want + '+', `${col}: 넓은 자리인데 ${spy.log.map(o => o.k)}`);
        seen[want] = 1;
      }
      // 색이 이름과 어긋나는 것: 번개 사슬은 얼음색이지만 번개, 바닷가재의 집게는 불색이지만 딱딱한 것. 벼락을 그리는 경고(fx: bolt)는 늘 번개
      for (const [col, want, o] of [['#5ad8ff', 'b_bolt', {kind: 'line', a: 0, len: 60, w: 12}], ['#d06a4a', 'b_crack', {kind: 'line', a: 0, len: 60, w: 18}], ['#ffe08a', 'b_bolt', {kind: 'line', a: 0, len: 60, w: 12}], ['#3a8aff', 'b_water', {r: 18}], ['#8fd3ff', 'b_bolt', {r: 22, fx: 'bolt'}]]) {
        for (let i = 0; i < 60; i++) earTick();
        spy.log.length = 0;
        resolveWarn({x: X + 20, y: Y, t: 0, max: 1, dmg: 5, col, ...o});
        ok(spy.log.length === 1 && spy.log[0].id === want, `${col}: ${want}가 나야 하는데 ${spy.log.map(o => o.k)}`);
      }
      spy.log.length = 0;
      resolveWarn({x: X, y: Y, r: 20, t: 0, max: 1, dmg: 0, col: '#ff8a3a'});
      ok(!spy.log.length, '피해 없는 표식이 터지는 소리를 냄');
      // 화면 밖의 것은 내지 않는다
      resolveWarn({x: X + 900, y: Y, r: 20, t: 0, max: 1, dmg: 5, col: '#ff8a3a'});
      ok(!spy.on('b_fire').length, '화면 밖의 경고가 들림');
      for (let i = 0; i < 60; i++) earTick();
      spy.log.length = 0;
      const t0 = SX.t;
      for (let i = 0; i < 120; i++) {
        earTick();
        G.P.iframe = 9;
        for (let j = 0; j < 4; j++) resolveWarn({x: X + (j - 2) * 30, y: Y, r: 20, t: 0, max: 1, dmg: 5, col: j % 2 ? '#bfe0ff' : '#ff8a3a'});
      }
      const sec = SX.t - t0;
      for (const k of ['b_ice', 'b_fire']) {
        const n = spy.on(k).length / sec;
        ok(n >= 4 && n <= 8.2, `${k}: 1초에 ${n.toFixed(1)}번`);
      }
      ok(SX.play.filter(p => p.k === 'b_ice').length <= 3 && SX.play.length <= 16, `쌓인 소리 ${SX.play.length} · 얼음 ${SX.play.filter(p => p.k === 'b_ice').length}`);
      spy.off();
    }

    // 7-2. 보스와 엘리트가 뿌리는 탄은 슈욱(고리 하나에 한 번), 졸개가 한 발씩 쏘는 탄은 조용하다(수십 마리가 쏘면 쉴 새 없이 난다)
    {
      const spy = earSpy();
      for (let i = 0; i < 60; i++) earTick();
      const mob = STAGES.map((s, i) => [i, s.early.concat(s.late).find(id => EN[id].ai === 'shoot')]).find(q => q[1]);
      ok(mob, '쏘는 졸개가 없음(시험의 앞뒤가 맞지 않음)');
      G.enemies.length = G.ebul.length = 0;
      const e = spawnEnemy(mob[1], G.P.x + 90, G.P.y);
      e.hp = e.maxHp = 1e9;
      e.ct = 0;
      G.weapons.length = 0;
      let shots = 0;
      for (let i = 0; i < 300; i++) {
        const n = G.ebul.length;
        earStep();
        if (G.ebul.length > n) shots++;
      }
      ok(shots > 0 && !spy.log.some(o => o.k === 'b_shot'), `졸개의 탄 ${shots}발에 소리 ${spy.log.filter(o => o.k === 'b_shot').length}번`);
      spy.log.length = 0;
      ringB({x: G.P.x + 60, y: G.P.y, elite: false, kind: mob[1]}, 24, 60, 0);
      ok(spy.on('b_shot').length === 1, `탄의 고리 하나에 소리 ${spy.on('b_shot').length}번`);
      spy.off();
    }

    // 8. 엘리트 스물: 저마다의 경고와 탄에도 소리가 난다. 막마다의 새 엘리트는 성났을 때(체력 절반 아래) 피해 주는 경고를 낸다
    const EL = [];
    STAGES.forEach((s, i) => [s.elite, s.elite2].forEach(id => id && EL.push([id, i])));
    ok(EL.length === 20, '엘리트 수 ' + EL.length);
    for (const [id, st] of EL) {
      earReset();
      earRun('professor', ['inkshot'], {diff: 'hard'});
      G.stage = st;
      G.enemies.length = 0;
      earFill();
      const spy = earSpy(),
        e = Object.assign(spawnEnemy(id, G.P.x + 80, G.P.y - 10), {elite: true, et: 2});
      let warned = 0,
        leaps = 0,
        landed = 0,
        err = '';
      const w0 = resolveWarn;
      resolveWarn = w => (!w.friendly && w.dmg && warned++, w0(w));
      try {
        for (let i = 0; i < 26 * 60; i++) {
          G.st = 30;
          G.P.hp = G.P.maxHp;
          if (STAGES[st].elite2 === id) (e.revived = true), (e.maxHp = 1e9), (e.hp = 4e8);
          else e.hp = e.maxHp = 1e9;
          if (e) (e.x += (G.P.x + 60 - e.x) * 0.02), (e.y += (G.P.y - e.y) * 0.02);
          const was = e.eact,
            n = spy.on('b_crack').length;
          earStep();
          if (was === 'leap' && e.eact !== 'leap') leaps++, (landed += spy.on('b_crack').length > n ? 1 : 0);
        }
      } catch (x) {
        err = x.message;
      }
      ok(landed === leaps && (EN[id].eai !== 'pounce' || leaps > 1), `엘리트 ${id}: ${leaps}번 덮쳐 내려앉았는데 소리는 ${landed}번`);
      resolveWarn = w0;
      spy.off();
      const n = spy.log.filter(o => o.r && /^b_/.test(o.id)).length;
      ok(!err, `${id}: 터짐 ${err}`);
      ok(n > 0, `엘리트 ${id}: 26초 동안 경고 ${warned}개, 소리는 없음`);
    }

    // 9. 펫 셋의 기술 셋씩
    for (const p in PETSK) {
      earReset();
      earRun('professor', ['inkshot']);
      pickPet(p);
      G.pet.lv = 8;
      earFill();
      for (const k in beep.log) delete beep.log[k];
      for (const k of ['a', 'h', 'u']) {
        G.weapons.length = 0;
        for (let i = 0; i < 180; i++) earTick();
        earFoes(16, 1e6);
        const spy = earSpy();
        Object.assign(G.pet, {cdA: 99, cdH: 99, cdU: 99, hold: 0, x: G.P.x, y: G.P.y});
        CUR_SRC = 'pet:' + p;
        const did = PETSK[p][k](G.pet);
        CUR_SRC = null;
        for (let i = 0; i < 90; i++) Object.assign(G.pet, {cdA: 99, cdH: 99, cdU: 99}), earStep();
        spy.off();
        ok(did !== false, `${p} ${k}: 시험의 앞뒤가 맞지 않음`);
        ok(spy.on(SFX_PET[p][k]).length, `${p} ${k}: 제 소리(${SFX_PET[p][k]})가 없음 ${spy.log.map(o => o.k)}`);
      }
      ok(!Object.keys(beep.log).length, `${p}: 펫에 옛 전자음 ${keys(beep.log)}`);
    }
    beep.off();

    // 10. 끝없는 밤 두 바퀴째 · 숨은 막 · 원정 · 이야기: 보스 소리를 찾다가 멈추지 않는다
    {
      let err = '';
      try {
        earReset();
        earRun('professor', ['inkshot']);
        for (const [s, l] of [[0, 1], [9, 3]]) {
          Object.assign(G, {stage: s, loop: l, midDone: true, st: 30});
          earFill();
          ok(SX.buf['v_' + STAGES[s].mid] && SX.buf['v_' + STAGES[s].boss + '+'], `${l + 1}바퀴째 ${s + 1}막: 보스의 소리를 만들어 두지 않음`);
          ok(!SX.buf['v_' + STAGES[s ? 0 : 9].boss], '다른 막의 보스 소리가 남음');
        }
        // 이 막의 것이 아닌 보스(사냥꾼의 밤 · 원정)는 나온 뒤 1초 안에 되면 그때 낸다
        G.stage = 0;
        earFill();
        const spy = earSpy();
        EAR.P.length = 0;
        spawnBoss('jangsan', true);
        for (let i = 0; i < 50; i++) earTick();
        ok(SX.buf['v_jangsan+'] && spy.log.some(o => o.k === 'v_jangsan+' && o.r), '다른 막의 보스가 나왔는데 목소리가 없음 ' + spy.log.map(o => o.k + ':' + o.r));
        spy.off();
        // 원정: 고르는 창이 떠 있는 동안 후보 셋의 목소리를 만들어 둔다. 고르자마자 레벨업 창이 덮어도 등장하는 소리가 난다
        for (let r = 0; r < 4; r++) {
          earReset();
          earRun('professor', ['inkshot']);
          Object.assign(G, {mode: 'rush', stage: r * 2 + 1});
          const op = openPick;
          let cards = null;
          openPick = (...a) => ((cards = a[3]), op(...a));
          rushRound();
          openPick = op;
          ok(modal && cards && cards.length === 3, '원정의 고르는 창이 뜨지 않음(시험의 앞뒤가 맞지 않음)');
          for (let i = 0; i < 1500 && (i < 40 || SX.q.length); i++) earTick();
          const spy = earSpy();
          for (const c of cards) {
            for (let i = 0; i < 90; i++) earTick();
            spy.log.length = 0;
            G.boss = null;
            G.enemies.length = 0;
            modal = 'pick';
            c.f();
            const v = 'v_' + G.boss.bossKind + '+';
            ok(spy.on(v).length === 1, `원정 ${r * 2 + 2}번째: ${EN[G.boss.bossKind].n}가 소리 없이 나타남`);
          }
          spy.off();
          G.mode = 'normal';
          G.boss = null;
        }
        // 막 번호가 표를 넘어도(만들어 둔 막보다 큰 수) 멈추지 않는다
        const st = G.stage;
        G.stage = 25;
        SX.wait = 0;
        earTick();
        G.stage = st;
      } catch (x) {
        err = x.message;
      }
      ok(!err, '막 번호 · 다른 막의 보스에서 터짐: ' + err);
    }

    // 10-2. 어려움의 끝 막처럼 기술이 쉴 새 없이 이어져도 열에 여덟은 시작하는 목소리가 난다
    for (const id of [STAGES[8].boss, STAGES[9].boss]) {
      const e = meet(id);
      G.weapons.length = 0;
      e.ults = [];
      e.cd = 1;
      const spy = earSpy(),
        b0 = sfxBoss;
      let act = 0;
      sfxBoss = (e, how) => (how === 'act' && act++, b0(e, how));
      for (let i = 0; i < 100 * 60; i++) {
        G.st = 30;
        G.P.hp = G.P.maxHp;
        e.hp = e.maxHp;
        G.spawnT = 9;
        if (G.ebul.length > 300) G.ebul.length = 0;
        earStep();
      }
      sfxBoss = b0;
      spy.off();
      const n = spy.on('v_' + id).length - 1;
      ok(act > 20 && n >= act * 0.8, `${EN[id].n}: 기술 ${act}번에 목소리는 ${n}번`);
    }

    // 11. 만드는 차례: 저마다 한 벌씩 먼저, 그 안에서는 무기 → 맞음 → 기술 → 보스와 경고 → 펫. 막 얻은 무기는 맨 앞으로
    {
      earReset();
      earRun('hunter', ['shotgun', 'coach', 'trap', 'horn']);
      pickPet('tiger');
      SX.wait = 0;
      const sent = [];
      SX.w = {postMessage: q => sent.push(q), terminate() {}};
      earTick();
      ok(sent.length >= 1 && sent.length <= 2, `일꾼에게 한꺼번에 ${sent.length}개를 맡김(막 얻은 무기가 뒤로 밀린다)`);
      const seq = [];
      let got = 0;
      for (let i = 0; i < 700 && (sent.length || SX.q.length); i++) {
        while (sent.length) {
          const [k, id, s, evo, pair] = sent.shift(),
            r = EAR.memo.make(id, s, evo, pair);
          seq.push([k, s]);
          sfxGot(k, r.b, r.l);
        }
        if (i === 6) {
          got = seq.length;
          addWeapon('revolver');
          sfxUse(['revolver']);
        }
        earTick();
      }
      const one = seq.filter(q => q[1] === 1).map(q => q[0]),
        at = k => one.indexOf(k);
      ok(at('shotgun') === 0 && at('trap') === 1 && at('hit') > 1 && at('coach') > at('hit') && at('v_' + STAGES[0].mid) > at('horn') && at('b_crack') > at('coach') && at('p_bite') > at('b_crack'), '만드는 차례 ' + one.slice(0, 24).join(' '));
      const rv = seq.findIndex(q => q[0] === 'revolver');
      ok(rv >= 0 && rv - got <= 2, `막 얻은 무기가 줄에서 ${rv - got}개를 기다림`);
      const last1 = Math.max(...seq.map((q, i) => (q[1] === 1 && q[0] !== 'revolver' ? i : -1))),
        first2 = seq.findIndex(q => q[1] === 2);
      ok(first2 > last1, `두 벌째를 먼저 만듦 ${first2} < ${last1}`);
      ok(new Set(seq.map(q => q.join())).size === seq.length, '같은 것을 두 번 맡김');
      SX.w = null;
    }

    // 12. 게임 난수를 쓰지 않는다: 기술 · 보스 · 펫과 함께 싸워도 소리를 켜든 끄든 같은 판
    const print = on => {
      earReset();
      if (!on) AC = null;
      earRun('gravedigger', ['spade', 'tremor', 'vigildogs', 'flares'], {diff: 'hard'});
      G.stage = 3;
      pickPet('falcon');
      G.pet.lv = 8;
      spawnBoss(STAGES[3].boss, false);
      G.boss.hp = G.boss.maxHp = 1e7;
      for (let i = 0; i < 1500; i++) {
        G.P.hp = G.P.maxHp;
        if (AC) earTick();
        update(1 / 60);
        if (modal || G.queue.length) {
          G.queue.length = 0;
          show(null);
        }
      }
      return [G.kills, G.enemies.length, G.enemies.reduce((s, e) => s + e.hp + e.x, 0).toFixed(3), rand()].join('|');
    };
    const a = print(true),
      b2 = print(false);
    ok(a === b2, `소리를 켜니 판이 달라짐 ${a} ≠ ${b2}`);
    AC = null;
    LOW = low0;
    Object.assign(meta.set, set0);
    G = null;
    show('title');
  }
  if (fails.length) {
    console.log('FAIL sfx_more (' + fails.length + ')\n  ' + [...new Set(fails)].slice(0, 60).join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS sfx_more (기술 72 · 궁극 오의 6 · 보스 21과 기술 · 재질 · 엘리트 20 · 펫 3)');
}
