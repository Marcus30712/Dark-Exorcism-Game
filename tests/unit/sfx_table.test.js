// v0.58 효과음의 표: 무기 46가지(32 + 합공 14)와 괴물마다 빠짐없이 소리가 있고, 남는 이름이 없다
{
  const fails = [],
    ok = (c, m) => c || fails.push(m);
  if (typeof sfxBook !== 'function') fails.push('소리 요리법(sfxBook)이 없음');
  else {
    const R = sfxBook(sfxMaker()).R,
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
    // 크기: 어느 소리도 들리지 않을 만큼 작거나 귀가 아플 만큼 크지 않다. 진화해도 갑자기 커지거나 작아지지 않는다
    for (const id in SFX_LV) for (const v of SFX_LV[id]) ok(v >= -33.5 && v <= -22, `${id}: 크기 ${v}dB`);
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
    ok(N.kill > 20 && N.killghost > 5 && N.killhard >= 3 && N.killdoll >= 1, '쓰러지는 소리의 나뉨 ' + JSON.stringify(N));
  }
  if (fails.length) {
    console.log('FAIL sfx_table (' + fails.length + ')\n  ' + [...new Set(fails)].join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS sfx_table (무기 46 · 괴물 ' + Object.keys(EN).length + ')');
}
