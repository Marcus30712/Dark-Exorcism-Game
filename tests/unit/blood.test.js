// v0.55 피의 움직임: 튀고, 번지고, 3초 뒤 땅에 새겨져 막이 끝날 때까지 남는다. 벽·옷·발자국·흘리며 걷기·숯. 보이기만 한다
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)),
    lum = c => {
      const [r, g, u] = rgb(c);
      return 0.2126 * r + 0.7152 * g + 0.0722 * u;
    },
    far = (c, d) => {
      const A = rgb(c),
        B = rgb(d);
      return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]);
    };
  const start = (st = 2) => {
    G = null;
    newGame('professor', null, 0, 'normal');
    G.queue.length = 0;
    show(null);
    G.stage = st;
    G.enemies.length = 0;
    LOW = false;
    meta.set.gore = 'on';
    meta.set.vfx = 'on';
    VFXS.chunks.clear();
    VFXS.chunkSi = vfxSi();
    CUR_SRC = null;
    HSRC = null;
  };
  const put = (k, dx, dy, o = {}) => Object.assign(spawnEnemy(k, G.P.x + dx, G.P.y + dy, {novr: 1}), {elite: false}, o);
  const WOLF = 'sikingyeon'; // 고갯길 늑대: 붉은 피
  const stains = (kind = 'big') => [...G.blood.values()].reduce((n, L) => n + L[kind].length, 0);
  if (typeof blKill !== 'function' || typeof blTick !== 'function') fails.push('피를 다루는 blKill·blTick이 없음');
  else {
    // 1. 쓰러지면 갓 튄 피 하나: 퇴마사의 반대쪽으로
    start();
    for (const [dx, dy, want] of [[60, 0, 0], [0, 60, 4], [-60, 0, 8], [0, -60, 12]]) {
      G.fresh.length = 0;
      kill(put(WOLF, dx, dy));
      const q = G.fresh[0],
        d = q && Math.min((q.dirs[0] - want + 16) % 16, (want - q.dirs[0] + 16) % 16);
      ok(G.fresh.length === 1 && q.dirs.length === 1 && d <= 1, `(${dx},${dy})에서 쓰러지면 반대쪽(${want})으로: ${q && q.dirs}`);
    }
    // 2. 번지고 나면(0.35초) 마른 자국을 땅에 새겨 두고, 그 위의 젖은 피는 3초에 걸쳐 옅어진다. 가운데가 놓인 조각과 걸친 조각 모두에 적힌다
    start();
    kill(put(WOLF, 60, 0));
    const dI = b.drawImage;
    let rec = [],
      als = [];
    const spy = f => {
      rec = [];
      als = [];
      b.globalAlpha = 1;
      b.drawImage = (...a) => (rec.push(a[0]), als.push(b.globalAlpha));
      f();
      b.drawImage = dI;
      return rec;
    };
    G.time += 0.2;
    blTick();
    ok(G.fresh.length === 1 && stains() === 0, '번지는 동안에는 땅에 새기지 않음');
    G.time += 0.3;
    spy(() => blDraw(0, 0)); // 그림을 처음 만드는 것은 세지 않는다
    ok(spy(() => blDraw(0, 0)).length === 2 && als.every(a => a === 1), '젖은 피는 웅덩이와 부채꼴 둘을 그림: ' + rec.length);
    blTick();
    const set = stains();
    ok(G.fresh.length === 1 && set >= 2, '번지고 나면 마른 자국을 새기고, 젖은 피는 그 위에 남음: ' + set);
    const fade = [0.8, 0.7, 0.7].map(dt => {
      G.time += dt;
      blTick();
      spy(() => blDraw(0, 0));
      return als[0];
    });
    ok(fade[0] < 1 && fade[1] < fade[0] && fade[2] < fade[1] && fade[2] < 0.25, '젖은 피가 점점 옅어짐: ' + fade.map(a => a && a.toFixed(2)));
    G.time += 0.4;
    blTick();
    ok(G.fresh.length === 0 && stains() === set, `3초 뒤 목록에서 빠지고 자국은 그대로(${set} → ${stains()})`);
    // 깜빡임이 없다: 쓰러진 뒤 어느 장면이든, 땅에 이미 자국이 있거나 젖은 피가 그려진다(땅을 먼저 그리고 drawFallen을 부른다)
    start();
    kill(put(WOLF, 60, 0));
    let blank = 0;
    for (let i = 0; i < 260; i++) {
      G.time += 1 / 60;
      const ground = stains();
      spy(() => drawFallen(R(G.P.x - W / 2), R(G.P.y - H / 2)));
      if (!ground && !rec.some(im => [...BL_IMG.values()].includes(im))) blank++;
    }
    ok(blank === 0, '피가 보이지 않는 장면 ' + blank);
    G.time += 500;
    blTick();
    drawFallen(0, 0);
    ok(stains() >= 2, '시체가 사라져도 자국은 남음');
    // 3. 멀리 갔다 와서 조각을 다시 구워도 같은 자국이 나온다
    const [key, L] = [...G.blood.entries()].find(([, v]) => v.big.length),
      [si, ix, iy] = key.split(':').map(Number);
    VFXS.chunks.clear();
    const again = spy(() => vfxChunk(si, ix, iy)).filter(im => L.big.some(s => s.im === im)).length;
    ok(again === L.big.length, `다시 구운 조각의 자국 ${again} / ${L.big.length}`);
    meta.set.gore = 'off';
    VFXS.chunks.clear();
    ok(spy(() => vfxChunk(si, ix, iy)).filter(im => L.big.some(s => s.im === im)).length === 0, '끄면 자국을 굽지 않음');
    meta.set.gore = 'on';
    // 4. 한도: 조각 하나에 작은 괴물 서른 마리의 피까지 남는다. 넘치면 새기지 않고 옅어지며 사라진다. 강적의 피는 늘 남는다. 젖은 피는 16곳
    start();
    const cx = (Math.floor(G.P.x / VFX_CH) + 3) * VFX_CH + 64,
      cy = Math.floor(G.P.y / VFX_CH) * VFX_CH + 64,
      drop = (k, i = 0, o = {}) => {
        const e = put(k, 0, 0, o);
        e.x = cx + (i % 9) - 4;
        e.y = cy + (i % 7) - 3;
        kill(e);
      },
      here = () => G.blood.get(vfxSi() + ':' + Math.floor(cx / VFX_CH) + ':' + Math.floor(cy / VFX_CH));
    for (let i = 0; i < 80; i++) {
      drop(WOLF, i);
      ok(G.fresh.length <= BL_FRESH, '젖은 피 한도: ' + G.fresh.length);
    }
    ok(G.due.length > 0, '넘친 것은 차례를 기다림');
    G.time += 10;
    for (let i = 0; i < 12; i++) blTick();
    ok(G.due.length === 0 && BL_FRESH === 16 && typeof BL_KILLS === 'number' && BL_KILLS === 30 && here() && here().n === 30 && here().big.length === 60, `조각 하나에 남은 피 ${here() && here().n}마리 · 자국 ${here() && here().big.length}`);
    drop(WOLF);
    const last = G.fresh[G.fresh.length - 1],
      look = () => blDraw(R(cx - W / 2), R(cy - H / 2));
    G.time += 2.6;
    blTick();
    spy(look);
    ok(last && G.fresh.includes(last) && here().big.length === 60 && als.length > 0 && als.every(a => a < 0.3), '가득 찬 자리의 피는 새기지 않고 옅어짐: ' + als.map(a => a.toFixed(2)));
    G.time += 1;
    blTick();
    drop('heukho', 0, {elite: true});
    G.time += 1;
    blTick();
    ok(here().big.length >= 62, '강적의 피는 가득 찬 자리에도 남음: ' + here().big.length);
    // 한꺼번에 쓰러져 한도가 차면 먼저 것부터 옅다(뚝 사라지지 않게)
    start();
    for (let i = 0; i < 16; i++) kill(put(WOLF, 40 + i * 9, (i % 5) * 14 - 28));
    G.time += 0.5;
    spy(() => blDraw(R(G.P.x - W / 2), R(G.P.y - H / 2)));
    ok(als[0] <= 0.34 && als[als.length - 1] === 1, `먼저 튄 피의 진하기 ${als[0]}, 마지막 ${als[als.length - 1]}`);
    // 5. 피가 없는 것: 유령·빛·돌. 절약 모드·숨은 막·끔·분위기 효과 끔
    start();
    for (const k of ['changgwi', 'gwihwa', 'kkeomeok', 'daein', 'songaksi']) {
      G.fresh.length = 0;
      kill(put(k, 60, 0));
      ok(G.fresh.length === 0, `${EN[k].n}: 피가 없어야 함`);
    }
    for (const [n, on, off] of [['절약 모드', () => (LOW = true), () => (LOW = false)], ['끔', () => (meta.set.gore = 'off'), () => (meta.set.gore = 'on')], ['분위기 효과 끔', () => (meta.set.vfx = 'off'), () => (meta.set.vfx = 'on')], ['숨은 막', () => (G.hid = {}), () => (G.hid = null)]]) {
      G.fresh.length = 0;
      on();
      kill(put(WOLF, 60, 0));
      const n0 = G.fresh.length;
      off();
      ok(n0 === 0, n + '이면 튀지 않음');
    }
    // 6. 피가 아닌 것도 제 색으로. 어느 색이든 경고의 붉은색과 멀고, 마른 색은 어둡다
    const seen = new Set();
    for (const id in EN)
      if (ESPR[id]) {
        const c = blOf({kind: id, spr: id});
        if (c) seen.add(c);
      }
    ok(seen.has(TRB) && seen.size >= 4, '피 색의 가짓수 ' + seen.size);
    for (const bl of seen) {
      const h = blHue(bl);
      for (const k of ['f', 'w', 'm', 'd', 'o']) ok(/^#[0-9a-f]{6}$/i.test(h[k]) && far(h[k], '#ff3a2a') >= 110, `피 색 ${bl}.${k} ${h[k]} 경고색과의 거리 ${far(h[k], '#ff3a2a').toFixed(0)}`);
      ok(lum(h.d) <= 40 && lum(h.o) <= 40, `마른 피 ${bl}가 밝음`);
      ok(lum(h.f) > lum(h.m) && lum(h.m) > lum(h.d), `${bl}: 마를수록 어두워져야 함`);
    }
    // 7. 벽과 물건: 튄 쪽의 가까운 것만, 셋까지
    start();
    let spot = null;
    for (let ty = 3; ty < 60 && !spot; ty++)
      for (let tx = 3; tx < 60 && !spot; tx++) {
        const o = obstAt(tx, ty);
        if (!o) continue;
        let lone = true;
        for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if ((i || j) && obstAt(tx + i, ty + j)) lone = false;
        if (lone) spot = {o, k: tx + ':' + ty};
      }
    const {o, k} = spot;
    const at = (dx, px) => {
      G.P.x = o.x + px;
      G.P.y = o.y;
      const e = put(WOLF, 0, 0);
      e.x = o.x + dx;
      e.y = o.y;
      kill(e);
    };
    at(-20, 60);
    ok(!G.splat[k], '튄 쪽의 반대편 물건에는 묻지 않음');
    at(-90, -150);
    ok(!G.splat[k], '멀면 묻지 않음');
    at(-20, -80);
    ok(G.splat[k] && G.splat[k].n === 1 && G.splat[k].bl === TRB, '튄 쪽의 가까운 물건에 묻음: ' + JSON.stringify(G.splat[k]));
    for (let i = 0; i < 6; i++) at(-20, -80);
    ok(G.splat[k].n === 3, '세 단계까지: ' + G.splat[k].n);
    // 벌레의 진물은 물건에도 제 색으로
    {
      delete G.splat[k];
      G.P.x = o.x - 80;
      const e = put('hwangchung', 0, 0);
      e.x = o.x - 20;
      e.y = o.y;
      kill(e);
      ok(G.splat[k] && G.splat[k].bl === TR_GOO, '벌레의 진물: ' + JSON.stringify(G.splat[k]));
      const cols = new Set(),
        fR = b.fillRect;
      b.fillRect = () => cols.add(b.fillStyle);
      blObDots('lamp', o.x, o.y, o.r, 3, 5, TR_GOO);
      blSoak({width: 20, height: 20}, 3, 5, 0.2, false, TR_GOO);
      b.fillRect = fR;
      const goo = Object.values(blHue(TR_GOO));
      ok(cols.size > 0 && [...cols].every(c => goo.includes(c)), '물건에 묻은 진물의 색: ' + [...cols]);
    }
    // 8. 퇴마사의 옷: 가까이서 쓰러뜨릴수록. 6·25·70마리. 막이 바뀌면 씻겨 있다
    start();
    const spr = heroFrames(playerLook()).stand,
      lv = () => {
        const s = blHero(spr);
        return s === spr ? 0 : s.soak;
      };
    const near = n => {
      for (let i = 0; i < n; i++) kill(put(WOLF, 30, 0));
    };
    for (let i = 0; i < 40; i++) kill(put(WOLF, 120, 0));
    ok(lv() === 0, '먼 데서 쓰러뜨리면 묻지 않음');
    near(5);
    ok(lv() === 0, '다섯까지는 깨끗함');
    near(1);
    ok(lv() === 1, '여섯부터 한 단계: ' + lv());
    near(19);
    ok(lv() === 2, '스물다섯부터 두 단계: ' + lv());
    near(45);
    ok(lv() === 3 && blHero(spr) === blHero(spr) && blHero(spr).w === spr.w && blHero(spr).hgt === spr.hgt, '일흔부터 세 단계, 크기는 그대로: ' + lv());
    // 「그림 다듬기」를 끄면 피 묻은 옷도 다듬지 않은 그림으로
    const fine = blHero(spr);
    meta.set.refine = 'off';
    ok(blHero(spr) !== fine && blHero(spr).pad === spr.pad, '다듬기를 꺼도 피 묻은 옷은 다듬은 그림 그대로');
    meta.set.refine = 'on';
    nextStage();
    G.queue.length = 0;
    show(null);
    ok(lv() === 0 && G.fresh.length === 0 && G.blood.size === 0 && Object.keys(G.splat).length === 0, '다음 막에서 옷·자국·벽이 깨끗함');
    // 9. 발자국: 젖은 웅덩이를 밟은 뒤 열두 걸음
    start();
    kill(put(WOLF, 60, 0));
    const wx = G.P.x + 60,
      wy = G.P.y;
    G.time += 0.5;
    for (let i = 0; i < 6; i++) {
      G.P.x -= 8;
      blTick();
    }
    ok(stains('small') === 0, '밟기 전에는 발자국이 없음');
    G.P.x = wx;
    G.P.y = wy;
    blTick();
    const uniq = () => new Set([...G.blood.values()].flatMap(L => L.small.map(s => s.x + ',' + s.y))).size;
    for (let i = 0; i < 30; i++) {
      G.P.x += 8;
      blTick();
    }
    ok(uniq() === 12, '열두 걸음: ' + uniq());
    G.P.x += 400;
    blTick();
    ok(uniq() === 12, '순간 이동은 걸음이 아님');
    // 10. 흘리며 걷기: 체력이 절반 아래인 엘리트와 보스만
    start();
    const el = put('heukho', 80, 40, {elite: true}),
      gh = put('gaekgwi', 80, -40, {elite: true}),
      mob = put(WOLF, 80, 0);
    const stroll = () => {
      for (let i = 0; i < 12; i++) {
        for (const e of [el, gh, mob]) e.x += 5;
        blTick();
      }
      return uniq();
    };
    ok(stroll() === 0, '멀쩡하면 흘리지 않음');
    for (const e of [gh, mob]) e.hp = e.maxHp * 0.3;
    ok(stroll() === 0, '유령과 보통 괴물은 흘리지 않음: ' + uniq());
    el.hp = el.maxHp * 0.4;
    ok(stroll() >= 4, '다친 엘리트는 지나간 자리에 흘림: ' + uniq());
    // 11. 숯: 불과 번개로 죽으면 피 대신 그을음
    start();
    CUR_SRC = 'oilcan';
    kill(put(WOLF, 60, 0));
    CUR_SRC = 'scalpel';
    kill(put(WOLF, 60, 40));
    CUR_SRC = null;
    HSRC = 'stormcage';
    kill(put(WOLF, 60, 80));
    HSRC = null;
    ok(G.fallen.map(q => !!q.e.burn).join() === 'true,false,true', '숯이 되는 것: ' + G.fallen.map(q => !!q.e.burn).join());
    ok(G.fresh.length === 1, '숯은 피가 튀지 않음: ' + G.fresh.length);
    ok(trFallImg(G.fallen[0]) !== trFallImg(G.fallen[1]), '숯이 된 시체는 다른 그림');
    for (const id of TR_BURN) ok(WD[id], '숯 표에 없는 무기: ' + id);
    // 12. 숨은 막·새 판에서 비우고, 게임 난수를 쓰지 않는다
    start();
    kill(put(WOLF, 60, 0));
    hidClear();
    ok(G.fresh.length === 0 && G.blood.size === 0, '숨은 막에서 비움');
    let calls = 0;
    const g0 = RNG;
    const es = [];
    for (let i = 0; i < 20; i++) es.push(put(WOLF, 40 + i * 3, i));
    es.push(put('heukho', 60, 60, {elite: true}));
    es[20].hp = 1;
    RNG = () => {
      calls++;
      return g0();
    };
    for (const e of es) trFall(e);
    for (let i = 0; i < 300; i++) {
      G.time += 1 / 60;
      G.P.x += 1;
      es[20].x += 1;
      drawFallen(0, 0);
      drawObstacles(R(G.P.x - W / 2), R(G.P.y - H / 2));
      drawHeroBody();
    }
    RNG = g0;
    ok(calls === 0, '게임 난수를 ' + calls + '번 씀');
    // 13. 싸우다 절약 모드로 바뀌면: 젖은 피는 마른 자국으로 넘기고 더 그리지 않는다(영영 남아 느려지던 것)
    start();
    for (let i = 0; i < 6; i++) kill(put(WOLF, 40 + i * 22, 10));
    const m0 = stains();
    ok(G.fresh.length === 6, '젖은 피 여섯: ' + G.fresh.length);
    LOW = true;
    const draw0 = b.drawImage;
    let drawn = 0;
    drawFallen(R(G.P.x - W / 2), R(G.P.y - H / 2)); // 첫 장면: 넘기고, 절약 모드의 시체 그림을 만든다
    b.drawImage = () => drawn++;
    drawFallen(R(G.P.x - W / 2), R(G.P.y - H / 2));
    b.drawImage = draw0;
    ok(G.fresh.length === 0 && stains() > m0, `절약 모드: 젖은 피 ${G.fresh.length}곳이 남음`);
    ok(drawn <= G.fallen.length, `절약 모드: 시체 ${G.fallen.length}구에 그림 ${drawn}장`);
    LOW = false;
    // 14. 시체의 그림은 단계를 바꾸면 다시 고른다(그림을 시체에 적어 두므로)
    start();
    kill(put('heukho', 60, 0, {elite: true}));
    const pic = () => {
      let im = null;
      b.drawImage = (a, x, y, w) => {
        if (w !== undefined && [...TR_FIMG.values()].includes(a)) im = a;
      };
      drawFallen(R(G.P.x - W / 2), R(G.P.y - H / 2));
      b.drawImage = draw0;
      return im;
    };
    const p1 = pic();
    meta.set.gore = 'max';
    const p2 = pic();
    meta.set.gore = 'on';
    ok(p1 && p2 && p1 !== p2 && pic() === p1, '단계를 바꿔도 시체의 그림이 그대로');
    // 15. 새 판은 지난 판의 피가 배지 않은 땅에서 시작한다(같은 막이면 구워 둔 땅 조각을 그대로 쓰던 것)
    start();
    const tile = () => {
      vfxGroundChunks(R(G.P.x - W / 2), R(G.P.y - H / 2));
      return VFXS.chunks.get(vfxSi() + ':' + Math.floor(G.P.x / VFX_CH) + ':' + Math.floor(G.P.y / VFX_CH));
    };
    for (let i = 0; i < 12; i++) tile();
    const t0 = tile();
    ok(t0 && tile() === t0, '같은 판에서는 구운 땅을 그대로 씀');
    const st0 = G.stage;
    newGame('professor', null, 0, 'normal');
    G.queue.length = 0;
    show(null);
    G.stage = st0;
    for (let i = 0; i < 12; i++) tile();
    ok(tile() && tile() !== t0, '새 판에서 지난 판의 땅을 그대로 씀');
    const t1 = tile();
    trClear();
    for (let i = 0; i < 12; i++) tile();
    ok(tile() !== t1, '비운 뒤에도 피 묻은 땅이 남음');
    // 16. 「캐릭터·괴물 크기」를 키우면 피도 한 단계 크게(큰 그림의 강적은 그대로)
    start();
    const ent = meta.set.ent;
    meta.set.ent = 2;
    ok(entK({kind: WOLF}) === 2, '크기 2배 설정');
    kill(put(WOLF, 60, 0));
    kill(put('heukho', 90, 30, {elite: true}));
    ok(G.fresh[0].size === 1 && G.fresh[1].size === 1, '2배에서 피의 크기: ' + G.fresh.map(q => q.size));
    meta.set.ent = 1;
    G.fresh.length = 0;
    kill(put(WOLF, 60, 0));
    ok(G.fresh[0].size === 0, '기본 크기에서는 작은 피');
    meta.set.ent = ent;
    // 17. 절약 모드는 v0.54와 같다: 숯도 불씨도 없다
    start();
    CUR_SRC = 'congreve';
    kill(put(WOLF, 60, 0));
    ok(G.fallen[0].e.burn, '고화질에서는 숯');
    LOW = true;
    let px = 0;
    const fr0 = b.fillRect;
    b.fillRect = () => px++;
    blEmbers(0, 0);
    b.fillRect = fr0;
    ok(px === 0, '절약 모드의 불씨 ' + px);
    G.fallen.length = 0;
    kill(put(WOLF, 60, 40));
    ok(G.fallen.length === 1 && !G.fallen[0].e.burn, '절약 모드에는 숯이 없음');
    LOW = false;
    // 18. 진화하면 불이 되는 무기(불 굴렁쇠)는 진화한 뒤에만 숯
    for (const evo of [false, true]) {
      start();
      G.weapons.push({id: 'hoop', lv: 5, t: 0, evo});
      CUR_SRC = 'hoop';
      kill(put(WOLF, 60, 0));
      ok(!!G.fallen[0].e.burn === evo, `굴렁쇠(진화 ${evo}) → 숯 ${!!G.fallen[0].e.burn}`);
    }
    CUR_SRC = null;
    // 19. 분신은 피를 흘리지 않는다
    start();
    VFXS.debris.length = 0;
    vfxDebris({kind: WOLF, spr: WOLF, x: 60, y: 0, clone: true});
    ok(VFXS.debris.length > 0 && VFXS.debris.every(d => !Object.values(blHue(TRB)).includes(d.c)), '분신의 핏방울');
  }
  if (fails.length) {
    console.log('FAIL blood\n  ' + [...new Set(fails)].slice(0, 40).join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS blood');
}
