// v0.54 싸움터의 흔적: 막마다의 장면·폐허 토막·까마귀·설정. 자리는 세상 좌표로만 정해지고 규칙에 영향이 없다
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const lum = c => {
    const [r, g, u] = rgb(c);
    return 0.2126 * r + 0.7152 * g + 0.0722 * u;
  };
  const far = (c, d) => {
    const A = rgb(c),
      B = rgb(d);
    return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]);
  };
  if (typeof TR_SCENE === 'undefined' || typeof trSceneAt !== 'function') fails.push('장면 표 TR_SCENE과 trSceneAt이 없음');
  else {
    newGame('professor', null, 0, 'normal');
    G.queue.length = 0;
    show(null);
    LOW = false;
    // 1. 막마다 장면 다섯 가지 이상, 주민·동물·무너진 것이 하나씩은 있다. 폐허 토막은 세 가지 이상
    ok(TR_SCENE.length === 10 && TR_RUIN.length === 10, '열 막');
    const ids = new Set();
    TR_SCENE.forEach((L, i) => {
      ok(L.length >= 5, `${i + 1}막 장면 ${L.length}가지`);
      for (const k of ['man', 'beast', 'ruin']) ok(L.some(s => s.k.includes(k)), `${i + 1}막에 ${k}가 없음`);
      ok(TR_RUIN[i].length >= 3, `${i + 1}막 폐허 토막 ${TR_RUIN[i].length}가지`);
      for (const s of [...L, ...TR_RUIN[i]]) {
        ok(/^[a-z0-9]+$/.test(s.id) && !ids.has(s.id), '이름표가 겹치거나 이상함: ' + s.id);
        ids.add(s.id);
      }
    });
    // 2. 그림: 그림판 밖으로 새지 않고, 비지 않고, 경고의 붉은색과 멀고, 땅의 피는 어둡다
    const d0 = PX.prototype.d;
    const paint = (s, bare) => {
      const g = new TrG(s.w, s.h, bare);
      let out = 0,
        all = 0;
      PX.prototype.d = function (x, y, c) {
        all++;
        x = Math.round(x);
        y = Math.round(y);
        if (x < 0 || y < 0 || x >= this.w || y >= this.h) out++;
        return d0.call(this, x, y, c);
      };
      s.f(g);
      PX.prototype.d = d0;
      return {g, out: out / Math.max(1, all)};
    };
    const every = [];
    TR_SCENE.forEach((L, i) => L.forEach(s => every.push([`${i + 1}막 ${s.id}`, s, 'scene'])));
    TR_RUIN.forEach((L, i) => L.forEach(s => every.push([`${i + 1}막 토막 ${s.id}`, s, 'ruin'])));
    TR_BIT.forEach(s => every.push([`흔적 ${s.id}`, s, 'bit']));
    for (const [n, s, t] of every) {
      const {g, out} = paint(s, false);
      const cells = g.o.m.filter(Boolean).length + g.u.m.filter(Boolean).length;
      ok(out < 0.03, `${n}: 그림판 밖으로 ${(out * 100).toFixed(1)}%`);
      ok(cells > (t === 'bit' ? 8 : 60), `${n}: 그린 칸 ${cells}`);
      for (const c of new Set([...g.o.m, ...g.u.m].filter(Boolean))) {
        ok(/^#[0-9a-f]{6}$/i.test(c), `${n}: 색 ${c}`);
      }
      const near = [...g.o.m, ...g.u.m].filter(c => c && far(c, '#ff3a2a') <= 110).length;
      ok(near <= 14, `${n}: 경고의 붉은색과 비슷한 칸 ${near}(불씨 몇 칸만 됨)`);
      for (const c of new Set(g.u.m.filter(Boolean))) ok(lum(c) <= 40, `${n}: 땅에 스민 색이 밝음 ${c} ${lum(c).toFixed(0)}`);
      // 끄면 피와 몸이 사라지고, 건물 장면은 남는다
      const q = paint(s, true).g;
      ok(![...q.o.m, ...q.u.m].some(c => TR_BLOOD.has(c)), `${n}: 시체와 핏자국을 껐는데 피색이 남음`);
      if (t === 'ruin' || (t === 'scene' && s.k.includes('ruin'))) ok(q.o.m.filter(Boolean).length > 60, `${n}: 껐을 때 무너진 건물이 남지 않음`);
    }
    // 3. 배치: 늘 같은 자리·같은 장면, 칸 안, 이웃과 다른 장면, 길을 막는 물건과 겹치지 않음, 게임 난수를 쓰지 않음
    let calls = 0;
    const g0 = RNG;
    RNG = () => {
      calls++;
      return g0();
    };
    const N = 14;
    for (let si = 0; si < 10; si++) {
      G.stage = si;
      let n = 0,
        same = 0,
        hit = 0;
      const at = new Map();
      for (let gy = -N; gy <= N; gy++)
        for (let gx = -N; gx <= N; gx++) {
          const q = trSceneAt(si, gx, gy),
            r = trSceneAt(si, gx, gy);
          ok(JSON.stringify(q && [q.s.id, q.x, q.y, q.flip]) === JSON.stringify(r && [r.s.id, r.x, r.y, r.flip]), `${si + 1}막 (${gx},${gy}) 물을 때마다 다름`);
          if (!q) continue;
          n++;
          at.set(gx + ',' + gy, q);
          if (q.x < gx * TR_CELL || q.y < gy * TR_CELL || q.x + q.s.w > (gx + 1) * TR_CELL || q.y + q.s.h > (gy + 1) * TR_CELL) fails.push(`${si + 1}막 ${q.s.id} 칸을 넘음`);
          for (let j = Math.floor(q.y / OT) - 1; j <= Math.floor((q.y + q.s.h) / OT) + 1; j++)
            for (let i = Math.floor(q.x / OT) - 1; i <= Math.floor((q.x + q.s.w) / OT) + 1; i++) {
              const o = obstAt(i, j);
              if (o && o.x > q.x && o.x < q.x + q.s.w && o.y > q.y + 4 && o.y < q.y + q.s.h) hit++;
            }
          for (const [a, c] of [[-1, 0], [0, -1]]) {
            const p = at.get(gx + a + ',' + (gy + c));
            if (p && p.s === q.s) same++;
          }
        }
      const all = (2 * N + 1) ** 2;
      ok(n / all > 0.42 && n / all < 0.75, `${si + 1}막 장면이 있는 칸 ${((n / all) * 100).toFixed(0)}%`);
      ok(hit === 0, `${si + 1}막 장면이 길을 막는 물건과 ${hit}번 겹침`);
      ok(same === 0, `${si + 1}막 이웃 칸에 같은 장면 ${same}번`);
      // 4. 폐허 토막: 부딪히는 너비보다 양쪽 5칸 넘게 넓지 않고, 길을 막는 물건의 절반 남짓
      let ob = 0,
        ru = 0;
      const used = new Set();
      for (let ty = -60; ty <= 60; ty++)
        for (let tx = -60; tx <= 60; tx++) {
          const o = obstAt(tx, ty);
          if (!o) continue;
          ob++;
          const r = trRuinAt(si, tx, ty, o);
          if (!r) continue;
          ru++;
          used.add(r.id);
          if (r.w > 2 * (o.r + 5) + 0.01) fails.push(`${si + 1}막 토막 ${r.id} 너비 ${r.w} > ${(2 * (o.r + 5)).toFixed(1)}`);
        }
      ok(ru / ob > 0.42 && ru / ob < 0.72, `${si + 1}막 토막의 몫 ${((ru / ob) * 100).toFixed(0)}%`);
      ok(used.size === TR_RUIN[si].length, `${si + 1}막 쓰이지 않는 토막이 있음: ${[...used]}`);
    }
    // 길을 막는 자리와 크기는 v0.53 그대로
    let sum = 0;
    for (let ty = -60; ty <= 60; ty++)
      for (let tx = -60; tx <= 60; tx++) {
        const o = obstAt(tx, ty);
        if (o) sum = (Math.imul(sum ^ Math.round(o.x * 100 + o.y * 7 + o.r * 1000), 16777619) + 0x9e3779b9) | 0;
      }
    ok(sum >>> 0 === 279728540, `길을 막는 물건의 지문이 바뀜: ${sum >>> 0}`);
    // 5. 까마귀: 멀면 앉아 있고, 46칸 안으로 오면 날고, 그 막에는 돌아오지 않는다
    G.stage = 5;
    trClear();
    let spot = null;
    for (let gy = -6; gy <= 6 && !spot; gy++)
      for (let gx = -6; gx <= 6 && !spot; gx++) {
        const q = trSceneAt(5, gx, gy);
        if (q && q.s.crow && q.s.crow.length) spot = {q, gx, gy};
      }
    ok(spot, '까마귀가 있는 장면');
    if (spot) {
      const c = trCrows(5, spot.gx, spot.gy)[0],
        P = G.P;
      const go = d => {
        P.x = c.x + d;
        P.y = c.y;
        drawCrows(R(P.x - W / 2), R(P.y - H / 2));
      };
      go(120);
      ok(!G.crows[c.key], '멀리 있으면 앉아 있음');
      go(50);
      ok(!G.crows[c.key], '46칸 밖에서는 앉아 있음');
      go(40);
      ok(G.crows[c.key] > 0, '다가가면 날아감');
      const t = G.crows[c.key];
      G.time += 30;
      go(120);
      go(40);
      ok(G.crows[c.key] === t, '그 막에는 돌아오지 않음');
      trClear();
      ok(Object.keys(G.crows).length === 0, '막이 바뀌면 다시 앉아 있음');
      LOW = true;
      go(40);
      ok(Object.keys(G.crows).length === 0, '절약 모드에는 까마귀가 없음');
      LOW = false;
    }
    // 그리는 동안 게임 난수를 쓰지 않음
    G.stage = 2;
    VFXS.chunkSi = -1;
    for (let i = 0; i < 12; i++) render();
    RNG = g0;
    ok(calls === 0, '배치·그리기가 게임 난수를 ' + calls + '번 씀');
    // 6. 설정: 기본 켬, 옛 저장도 켬, 끄면 이미 구운 땅을 버림. 분위기 효과를 끄거나 숨은 막이면 흔적이 없음
    // v0.55 세 단계: 끔 · 보통 · 진하게. 옛 저장의 켬은 보통, 끔은 끔
    ok(metaSetDefaults({}).gore === 'on', '기본은 보통');
    for (const [v, w] of [[true, 'on'], [false, 'off'], ['on', 'on'], ['off', 'off'], ['max', 'max'], ['x', 'on'], [null, 'on'], [1, 'on']]) {
      meta.set.gore = v;
      normSet();
      ok(meta.set.gore === w, `저장의 ${v} → ${meta.set.gore} (바라던 것 ${w})`);
    }
    const box = $('#setGore'),
      ask = globalThis.confirm;
    ok(typeof box.onchange === 'function', '설정 칸 #setGore');
    if (box.onchange) {
      let asked = 0,
        yes = false;
      globalThis.confirm = () => (asked++, yes);
      const pick = v => {
        const t = {value: v};
        VFXS.chunkSi = 3;
        box.onchange({target: t});
        return t.value;
      };
      meta.set.gore = 'on';
      ok(pick('off') === 'off' && meta.set.gore === 'off' && VFXS.chunkSi === -1, '끄면 구운 땅을 버림');
      ok(trOn() && !trGore() && !trMax(), '시체를 꺼도 폐허는 남음');
      ok(pick('on') === 'on' && meta.set.gore === 'on' && trGore() && !trMax() && asked === 0, '보통으로는 묻지 않음');
      ok(pick('max') === 'on' && meta.set.gore === 'on' && asked === 1, '「진하게」는 묻고, 아니라고 하면 고르기 전으로');
      yes = true;
      ok(pick('max') === 'max' && meta.set.gore === 'max' && trGore() && trMax() && asked === 2, '「진하게」 켬');
      ok(VFXS.chunkSi === -1, '바꾸면 땅을 다시 굽는다');
      ok(pick('on') === 'on' && meta.set.gore === 'on' && asked === 2, '내릴 때는 묻지 않음');
      globalThis.confirm = ask;
    }
    // 7. 제3막 바위(v0.55): 네모가 아니라 모난 바위. 그림만 바뀌고 부딪히는 자리와 크기는 v0.54 그대로
    let obN = 0,
      obSum = 0;
    for (let y = -30; y <= 30; y++)
      for (let x = -30; x <= 30; x++) {
        const o = obstAt(x, y);
        if (o) obN++, (obSum += o.x * 3 + o.y * 5 + o.r * 7);
      }
    ok(obN === 517 && obSum.toFixed(3) === '250230.901', `장애물의 자리가 달라짐: ${obN} · ${obSum.toFixed(3)}`);
    if (typeof rockArt !== 'function') fails.push('모난 바위 rockArt가 없음');
    else {
      for (let r = 6; r <= 12; r++)
        for (const v of [0, 1]) {
          const g = rockArt(r, v),
            rows = [];
          for (let y = 0; y < g.h; y++) {
            const L = [];
            for (let x = 0; x < g.w; x++) if (g.o.m[y * g.w + x]) L.push(x);
            if (L.length) rows.push([L[0], L[L.length - 1]]);
          }
          const w = Math.max(...rows.map(q => q[1])) - Math.min(...rows.map(q => q[0])) + 1;
          ok(w <= r * 2 + 10 && w >= r * 1.6, `바위 r${r} v${v}: 너비 ${w}`);
          ok(rows.length >= r * 1.2 && rows.length <= r * 2.2, `바위 r${r} v${v}: 높이 ${rows.length}`);
          ok(new Set(rows.map(q => q[1] - q[0])).size >= 5, `바위 r${r} v${v}: 옆선이 반듯해 네모로 보임`);
          ok(new Set(g.o.m.filter(Boolean)).size >= 4, `바위 r${r} v${v}: 면의 밝기가 모자람`);
          ok(!g.u.m.concat(g.o.m, g.v.m).some(c => TR_BLOOD.has(c)), '바위에 피가 그려져 있음');
        }
      const dI = b.drawImage;
      for (const lv of ['off', 'on']) {
        let n = 0;
        meta.set.gore = lv;
        b.drawImage = () => n++;
        drawOb('rock', 40, 40, 9);
        b.drawImage = dI;
        ok(n === 1, `설정 ${lv}: 바위가 새 그림이 아님`);
      }
      meta.set.gore = 'on';
    }
    meta.set.vfx = 'off';
    ok(!trOn() && !trGore() && !trMax() && !trRuinAt(0, 5, 5, {x: 0, y: 0, r: 12}), '분위기 효과를 끄면 흔적 없음');
    meta.set.vfx = 'on';
  }
  if (fails.length) {
    console.log('FAIL traces\n  ' + [...new Set(fails)].slice(0, 40).join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS traces');
}
