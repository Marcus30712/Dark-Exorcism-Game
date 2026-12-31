// v0.58 효과음의 표: 무기 46가지(32 + 합공 14)와 괴물마다 빠짐없이 소리가 있고, 남는 이름이 없다. v0.60 기술 · 보스 · 경고까지, 그리고 일꾼에게 넘기는 글이 홀로 돌아간다
{
  const fails = [],
    ok = (c, m) => c || fails.push(m);
  if (typeof sfxBook !== 'function') fails.push('소리 요리법(sfxBook)이 없음');
  else {
    const B = sfxWhole(...sfxBooks()),
      R = B.R,
      W = Object.keys(WD).filter(k => WD[k].type === 'w'),
      base = W.filter(k => !WD[k].fuse);
    ok(W.length === 46 && base.length === 32, `무기 수 ${W.length} · ${base.length}`);
    for (const id of base) {
      ok(typeof R[id] === 'function', id + ': 요리법이 없음');
      ok(SFX_LV[id] && SFX_LV[id].length === 2, id + ': 크기 목표(원래·진화)가 없음');
      ok(R[id] && R[id].length === 2, id + ': 진화한 소리가 따로 없음');
    }
    for (const f of FUSE) ok(R[f.a] && R[f.b] && sfxLv(f.id), f.id + ': 합공의 두 소리가 없음');
    for (const id in SFX_LAND) ok(WD[id] && R[SFX_LAND[id]] && SFX_LV[SFX_LAND[id]], id + ': 터지는 소리가 없음');
    for (const id in SFX_TOUCH) ok(WD[id] && R[SFX_TOUCH[id]], id + ': 닿는 소리가 없음');
    for (const id in SFX_LV) ok(R[id], id + ': 크기만 있고 요리법이 없음');
    for (const id in R) ok(SFX_LV[id], id + ': 요리법만 있고 크기가 없음');
    for (const id in SFX_GAP) ok(R[sfxBase(id)], id + ': 틈만 있고 소리가 없음');
    // 요리법의 이름이 겹치면 뒤엣것이 앞엣것을 말없이 덮는다(v0.84를 만들며 이발사의 칼날과 배의 키가 그렇게 바뀔 뻔했다)
    {
      const fs = require('fs'),
        seen = {};
      for (const f of (process.env.SFX_SRC ? [process.env.SFX_SRC] : []).concat(fs.readdirSync('src/js').filter(n => /^05g\d?_/.test(n)).map(n => 'src/js/' + n)))
        for (const [, id] of fs.readFileSync(f, 'utf8').matchAll(/^ {4}(\w+): (?:\([^)]*\)|\w+) =>/gm)) {
          if (!R[id]) continue;
          ok(!seen[id], `${id}: 요리법이 둘 ${seen[id]} · ${f}`);
          seen[id] = f;
        }
      const lost = Object.keys(R).filter(id => !seen[id]);
      ok(!lost.length, '소스에서 찾지 못한 요리법(이 시험이 이름을 놓침) ' + lost.slice(0, 5));
    }
    // 크기: 어느 소리도 들리지 않을 만큼 작거나 귀가 아플 만큼 크지 않다. 진화해도 갑자기 커지거나 작아지지 않는다
    // v0.61 구슬 · 스침 · 단추는 쉴 새 없이 나므로 더 작아도 된다
    for (const id in SFX_LV) for (const v of SFX_LV[id]) ok(v >= (/^(i_gem|i_graze|w_tap)$/.test(id) ? -35 : -33.5) && v <= -22, `${id}: 크기 ${v}dB`);
    for (const id of base) ok(Math.abs(SFX_LV[id][0] - SFX_LV[id][1]) <= 4, `${id}: 진화하면 크기가 ${SFX_LV[id]}`);
    ok(SFX_FUSE_LV >= -28 && SFX_FUSE_LV <= -22, '합공의 크기 ' + SFX_FUSE_LV);
    // 크기: 무기 소리가 맞는 소리보다 작지 않고, 가장 큰 것은 총 · 포
    const lv = base.map(id => SFX_LV[id][0]);
    ok(Math.max(...lv) <= -22 && Math.min(...lv) >= -32, `무기 크기의 폭 ${Math.min(...lv)} ~ ${Math.max(...lv)}`);
    // 괴물: 남기는 것마다 쓰러지는 소리. 형체가 없는 다섯만 「휘이」로 넘어간다
    const soft = new Set(['cloth', 'scorch', 'ash', 'wax', 'robe']),
      N = {};
    for (const id of Object.keys(EN)) {
      const [how, , add] = trLeaveOf(id);
      ok(SFX_KILL[how] || soft.has(how), `${id}: 남기는 것 「${how}」의 쓰러지는 소리가 정해지지 않음`);
      const k = add === 'cog' ? 'killhard' : SFX_KILL[how] || 'killghost';
      ok(R[k], id + ': 쓰러지는 소리가 없음 ' + k);
      N[k] = (N[k] || 0) + 1;
      if (EN[id].t === 'child') ok(k === 'killdoll', id + ': 아이 모습인데 ' + k);
    }
    for (const s in TR_LEAVE_SPR) ok(SFX_KILL[TR_LEAVE_SPR[s][0]], s + ': 쓰러지는 소리가 없음');
    // v0.60 배경 일꾼에게는 글만 넘어간다: 게임의 이름이 하나도 없는 곳에서도 모든 소리가 똑같이 만들어진다
    {
      const only = require('vm').runInNewContext(`(${sfxWhole})(${sfxBooks().join(',')})`, {});
      ok(Object.keys(only.R).length === Object.keys(R).length && Object.keys(R).length >= 188, `일꾼이 아는 소리 ${Object.keys(only.R).length} · 여기 ${Object.keys(R).length}`);
      for (const id in R)
        for (const evo of R[id].length > 1 ? [false, true] : [false]) {
          let r = null;
          try {
            r = only.make(id, 1, evo);
          } catch (e) {
            ok(false, `${id}${evo ? '+' : ''}: 일꾼 안에서 터짐 ${e.message}`);
            continue;
          }
          const q = B.make(id, 1, evo);
          ok(r.b.length === q.b.length && Math.abs(r.l - q.l) < 1e-6 && r.b.every((x, i) => x === q.b[i]), `${id}${evo ? '+' : ''}: 일꾼이 만든 소리가 다름`);
        }
      // 실제로 넘기는 글도 같은 것인가
      const B0 = global.Blob,
        W0 = global.Worker,
        U0 = global.URL;
      let text = '';
      global.Blob = function (a) { text = a.join(''); };
      global.Worker = function () {};
      global.URL = {createObjectURL: () => 'blob:'};
      const w = sfxWorker();
      Object.assign(global, {Blob: B0, Worker: W0, URL: U0});
      const got = [],
        box = {postMessage: m => got.push(m)};
      require('vm').runInNewContext(text, box);
      for (const q of [['tremor', 'tremor', 2, false, null], ['v_jangsan+', 'v_jangsan', 1, true, null], ['f_volley', 'f_volley', 1, true, ['skyrocket', 'congreve']], ['w_level', 'w_level', 1, false, null, 5]]) box.onmessage({data: q});
      // v0.61 배경음의 조까지 넘어간다
      const at = k => B.make('w_level', 1, false, null, k).b;
      ok(got[3] && at(5).every((x, i) => x === got[3][1][i]) && at(0).some((x, i) => x !== got[3][1][i]), '일꾼이 배경음의 조를 모름');
      ok(w && got.length === 4 && got.every(m => m[1].length > 3000 && isFinite(m[2])) && got[0][0] === 'tremor' && got[1][0] === 'v_jangsan+', '일꾼에게 넘긴 글이 일을 하지 않음 ' + got.map(m => m[0]));
    }
    ok(N.kill > 20 && N.killghost > 5 && N.killhard >= 3 && N.killdoll >= 1, '쓰러지는 소리의 나뉨 ' + JSON.stringify(N));
  }
  if (fails.length) {
    console.log('FAIL sfx_table (' + fails.length + ')\n  ' + [...new Set(fails)].join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS sfx_table (무기 46 · 소리 ' + Object.keys(sfxWhole(...sfxBooks()).R).length + ' · 괴물 ' + Object.keys(EN).length + ')');
}
