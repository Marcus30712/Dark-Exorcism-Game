// v0.58 효과음 만들기: 비거나 넘치거나 뚝 끊기지 않고, 휴대폰 스피커에서도 들리고, 무기마다 다르다. v0.60 기술 · 보스 · 경고 · 펫도
{
  const fails = [],
    ok = (c, m) => c || fails.push(m);
  if (typeof sfxBook !== 'function') fails.push('소리 요리법(sfxBook)이 없음');
  else {
    const M = sfxMaker(),
      B = sfxWhole(() => M, ...sfxBooks().slice(1)),
      SR = M.SR;
    // 24띠 × 16칸(첫 0.5초)의 무늬: 두 소리가 얼마나 비슷한지 잰다(1 = 같음)
    const N = 512,
      cs = Array.from({length: N / 2}, (_, i) => [Math.cos((2 * Math.PI * i) / N), Math.sin((2 * Math.PI * i) / N)]),
      win = Array.from({length: N}, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)),
      edge = Array.from({length: 25}, (_, i) => Math.round((150 * Math.pow(14000 / 150, i / 24) * N) / SR));
    const power = (b, o) => {
      const re = new Float64Array(N),
        im = new Float64Array(N);
      for (let i = 0; i < N; i++) {
        let j = 0;
        for (let k = i, m = N >> 1; m; m >>= 1, k >>= 1) j = (j << 1) | (k & 1);
        re[j] = (b[o + i] || 0) * win[i];
      }
      for (let s = 2; s <= N; s *= 2)
        for (let i = 0; i < N; i += s)
          for (let k = 0; k < s / 2; k++) {
            const [c, n] = cs[(k * N) / s],
              x = re[i + k + s / 2] * c + im[i + k + s / 2] * n,
              y = im[i + k + s / 2] * c - re[i + k + s / 2] * n;
            re[i + k + s / 2] = re[i + k] - x;
            im[i + k + s / 2] = im[i + k] - y;
            re[i + k] += x;
            im[i + k] += y;
          }
      return edge.slice(0, 24).map((e, i) => {
        let p = 0;
        for (let k = Math.max(1, e); k < Math.max(e + 1, edge[i + 1]); k++) p += re[k] * re[k] + im[k] * im[k];
        return p;
      });
    };
    const feat = b => {
      const f = [];
      for (let t = 0; t < 16; t++) {
        const s = new Array(24).fill(0);
        for (let q = 0; q < 4; q++) power(b, t * 1000 + q * 250).forEach((p, i) => (s[i] += p));
        f.push(...s);
      }
      const top = Math.max(...f),
        l = f.map(p => Math.log10(p / top + 1e-5)),
        m = l.reduce((a, x) => a + x, 0) / l.length,
        n = Math.hypot(...l.map(x => x - m));
      return l.map(x => (x - m) / n);
    };
    const like = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
    const look = (name, b, long) => {
      let bad = 0,
        top = 0;
      for (const x of b) {
        if (!(Math.abs(x) <= 1.0001)) bad++;
        top = Math.max(top, Math.abs(x));
      }
      const sec = b.length / SR;
      ok(!bad && top > 0.99, `${name}: 값이 깨지거나 비었음 (이상 ${bad}, 가장 큰 곳 ${top})`);
      ok(sec >= (/^w_(tap|on)/.test(name) ? 0.04 : 0.1) && sec <= long, `${name}: 길이 ${sec.toFixed(2)}초`);
      ok(Math.abs(b[b.length - 1]) < 1e-3, `${name}: 끝이 0이 아님 ${b[b.length - 1]}`);
      // 끝 0.02초의 크기는 가장 센 곳의 100분의 1쯤: 뚝 끊기는 느낌이 없게
      let tail = 0;
      for (let i = b.length - 640; i < b.length; i++) tail = Math.max(tail, Math.abs(b[i]));
      ok(tail < 0.06, `${name}: 끝이 뚝 끊김 ${tail.toFixed(3)}`);
      // v0.61 들리지 않는 꼬리(가장 큰 곳보다 54dB 아래)를 들고 있지 않는다
      let still = 0;
      while (still < b.length && Math.abs(b[b.length - 1 - still]) < 0.002) still++;
      ok(still / SR < 0.03, `${name}: 끝의 ${(still / SR).toFixed(2)}초가 들리지 않는 자리`);
      const phone = M.loud(b),
        ear = M.loud(b, false);
      ok(ear - phone <= 3, `${name}: 휴대폰 스피커에서 ${(ear - phone).toFixed(1)}dB를 잃음`);
      ok(phone > -24, `${name}: 너무 작음 ${phone.toFixed(1)}dB`);
    };
    const F = {};
    for (const id in B.R) {
      const evos = B.R[id].length > 1 ? [false, true] : [false];
      for (const evo of evos) {
        const k = id + (evo ? '+' : ''),
          a = B.make(id, 1, evo).b,
          a2 = B.make(id, 1, evo).b;
        ok(a.length === a2.length && a.every((x, i) => x === a2[i]), k + ': 같은 씨앗인데 다른 소리');
        F[k] = feat(a);
        for (const s of [1, 2, 3]) {
          const b = s === 1 ? a : B.make(id, s, evo).b;
          look(`${k}#${s}`, b, /^[wchsex]_/.test(id) ? 3.1 : /^(v_|u_|morph|fall|ovation|revival)/.test(id) ? 2.8 : 2); // 보스의 긴 목소리 · 궁극 오의 · 환호 · 드물게 나는 큰 순간은 길어도 된다
          if (s > 1) ok(b.length !== a.length || b.some((x, i) => x !== a[i]), `${k}: 세 벌이 똑같음`);
        }
      }
      if (evos.length > 1 && WD[id]) ok(like(F[id], F[id + '+']) < 0.96, `${id}: 진화해도 거의 같은 소리 ${like(F[id], F[id + '+']).toFixed(2)}`);
    }
    for (const f of FUSE) {
      const b = B.make(f.id, 1, true, [f.a, f.b]).b;
      look(f.id, b, 1.75);
      const x = feat(b);
      for (const k of [f.a, f.b]) ok(like(x, F[k + '+']) < 0.97, `${f.id}: ${k} 하나와 거의 같음 ${like(x, F[k + '+']).toFixed(2)}`);
    }
    // 한 판에 함께 들 수 있는 무기끼리(같은 직업, 또는 모두의 무기)는 귀로 가려져야 한다
    const W = Object.keys(WD).filter(k => WD[k].type === 'w' && !WD[k].fuse);
    let worst = [0];
    for (const a of W)
      for (const b of W)
        if (a < b && (!WD[a].job || !WD[b].job || WD[a].job === WD[b].job)) {
          const s = like(F[a], F[b]);
          if (s > worst[0]) worst = [s, a, b];
          ok(s < 0.95, `${a} · ${b}: 거의 같은 소리 ${s.toFixed(2)}`);
        }
    // v0.60 한 판에 함께 드는 같은 갈래의 기술끼리, 기술과 그 직업의 무기끼리, 보스끼리, 경고의 재질끼리도 가려져야 한다
    const apart = (list, top, what) => {
      let w = [0];
      for (const a of list)
        for (const b of list)
          if (a < b) {
            const s = like(F[a], F[b]);
            if (s > w[0]) w = [s, a, b];
            ok(s < top, `${what} ${a} · ${b}: 거의 같은 소리 ${s.toFixed(2)}`);
          }
      return w;
    };
    let near = [0];
    for (const c in CHARS)
      for (const br of CHARS[c].branches) {
        const l = br.tiers.map(t => t.skill),
          x = apart(l.concat(W.filter(k => WD[k].job === c)), 0.95, '기술');
        if (x[0] > near[0]) near = x;
      }
    const V = Object.keys(B.R).filter(k => k.startsWith('v_')),
      v1 = apart(V, 0.95, '보스'),
      v2 = apart(V.map(k => k + '+'), 0.95, '보스(긴 것)'),
      m1 = apart(Object.keys(B.R).filter(k => k.startsWith('b_')), 0.95, '경고');
    for (const k of Object.keys(B.R).filter(k => /^[vb]_/.test(k) && F[k + '+'])) ok(like(F[k], F[k + '+']) < 0.99, `${k}: 보통 것과 큰 것이 같음 ${like(F[k], F[k + '+']).toFixed(2)}`);
    const tell = x => `${x[1]}·${x[2]} ${x[0].toFixed(2)}`;
    if (!fails.length) console.log(`   기술 ${tell(near)} · 보스 ${tell(v1)} · 긴 목소리 ${tell(v2)} · 경고 ${tell(m1)}`);
    if (!fails.length) console.log('PASS sfx_make (소리 ' + Object.keys(F).length + ' × 3 · 합공 14 · 가장 비슷한 짝 ' + worst[1] + '·' + worst[2] + ' ' + worst[0].toFixed(2) + ')');
  }
  if (fails.length) {
    console.log('FAIL sfx_make (' + fails.length + ')\n  ' + [...new Set(fails)].slice(0, 60).join('\n  '));
    process.exitCode = 1;
  }
}
