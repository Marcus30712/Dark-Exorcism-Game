/* ======================= v0.61 효과음 — 줍기 · 부름 · 조력자 · 정령 · 사건 · 숨은 막 · 창과 단추 =======================
   설계: docs/superpowers/specs/2026-12-25-remaining-sounds-design.md. 언제 나는지는 05j에 있다.
   i_ 줍기와 몸 · c_ 성좌의 부름 · h_ 조력자 · s_ 정령 · e_ 한밤의 사건 · x_ 숨은 막 · w_ 창과 단추. 값은 (씨앗, 큰 것, 조) → 소리.
   조: 음이 있는 소리는 라단조로 짓고, 지금 배경음의 조만큼(반음) 옮긴다. 빠르기는 그대로라 종이나 문 소리는 달라지지 않는다.
   음 몇 개만 또렷이 울리면 전화벨이나 초인종으로 들린다 → 줄을 한꺼번에 훑거나 다른 물건의 소리를 섞는다.
   글째로 배경 일꾼에게 넘어간다 → 바깥의 이름을 쓰지 않는다 */
function sfxRest(M, B, K) {
  'use strict';
  const {SR, env, hump, path, Sf} = M,
    {flame, boom, bell} = B.kit,
    {MEOW, BIGDOG, GROWL, flat, brass, organ, chime, pluck, harp, reed, box, cymbal, steam, mouth, moan, breath, laugh, hoot, creak, slam, gun, gavel, clack, pawl, clang, blade, shovel, swish, whoosh, glass, chain, rubble, soil, shutter, patter, paper, flap, bubbles, splash, vent, thunder, rumble, gallop, wheels} = K;
  /* 목청의 값. 소리 판별 모델(작업실에서만 씀)이 그 짐승으로 알아들을 때까지 맞춘 것이다. 손으로 고치지 않는다 */
  const LION = {d: 1.181, f0: 160, r0: 0.766, rm: 1.139, r1: 0.812, br: 0.28, rough: 0.947, rf: 17.9, F1a: 373.1, F1b: 773.6, F1c: 413.2, F2a: 1514.3, F2b: 1283.6, F2c: 981.6, F3: 2896.4, hp: 123.9, tp: 0.263, jit: 0.03114, oq: 0.53, pw: 1.797, at: 0.149, hold: 0.647, rel: 0.225, m1: 0.265, m2: 0.523, Q1: 3.551, Q2: 7.068, A2: 1.018, Q3: 6.769, A3: 0.35, dry: 0.113, drv: 1.359, room: 0.133},
    GOAT = {d: 0.839, f0: 412.1, r0: 1.069, rm: 1.131, r1: 0.941, br: 0.341, rough: 0.812, rf: 15.5, vib: 0.07871, vf: 10.7, F1a: 1050.9, F1b: 1053.8, F1c: 749.1, F2a: 1534.2, F2b: 1960.1, F2c: 2162.4, F3: 3163.7, hp: 407.6, tp: 0.479, jit: 0.00519, oq: 0.117, pw: 2.746, at: 0.03093, hold: 0.655, rel: 0.168, m1: 0.259, m2: 0.651, Q1: 4.464, Q2: 7.795, A2: 0.631, Q3: 3.829, A3: 0.412, dry: 0.217, drv: 1.126, room: 0.188},
    SHEEP = {d: 0.846, f0: 212.6, r0: 0.85, rm: 1.03, r1: 0.84, br: 0.5, rough: 0.859, rf: 9.282, vib: 0.176, vf: 11.5, F1a: 485.3, F1b: 805.2, F1c: 792.2, F2a: 1502.8, F2b: 2300, F2c: 1630.5, F3: 3132.8, hp: 386.5, tp: 0.497, jit: 0.03593, oq: 0.232, pw: 1.818, at: 0.02946, hold: 0.861, rel: 0.09859, m1: 0.218, m2: 0.629, Q1: 7, Q2: 7.832, A2: 0.31, Q3: 7.361, A3: 0.9, dry: 0.134, drv: 1.166, room: 0.114},
    BULL = {d: 1.25, f0: 126.8, r0: 0.753, rm: 1.073, r1: 0.87, br: 0.0771, rough: 0.04991, rf: 22.6, vib: 0.00851, vf: 5.998, F1a: 275.8, F1b: 327, F1c: 322.2, F2a: 1001.4, F2b: 885, F2c: 731.9, F3: 2727.4, hp: 122.6, tp: 0.168, jit: 0.02008, oq: 0.153, pw: 1.452, at: 0.22, hold: 0.757, rel: 0.25, m1: 0.37, m2: 0.67, Q1: 5.178, Q2: 6.994, A2: 1.063, Q3: 5.956, A3: 0.285, dry: 0.07705, drv: 1.886, room: 0.073},
    MAN = {d: 0.479, f0: 180.8, r0: 0.907, rm: 0.993, r1: 0.566, br: 0.134, rough: 0.05363, rf: 32.3, F1a: 733.2, F1b: 720.5, F1c: 513.8, F2a: 1430.1, F2b: 1673, F2c: 1228.8, F3: 2598.2, hp: 151.2, tp: 0.265, jit: 0.01889, oq: 0.386, pw: 1.689, at: 0.01638, hold: 0.534, rel: 0.267, m1: 0.237, m2: 0.78, Q1: 4.731, Q2: 7.569, A2: 0.531, Q3: 6.261, A3: 0.734, dry: 0.07761, drv: 2.238, room: 0.157};
  const of3 = s => [1, 0.96, 1.04][s % 3],
    D = {D3: 146.83, A3: 220, C4: 261.63, D4: 293.66, F4: 349.23, G4: 392, A4: 440, As4: 466.16, C5: 523.25, D5: 587.33, E5: 659.26, F5: 698.46, G5: 783.99, A5: 880, C6: 1046.5, D6: 1174.66, E6: 1318.5, F6: 1396.9, G6: 1568, A6: 1760, C7: 2093, D7: 2349.3},
    /* 라단조의 음을 지금 조로 */
    tune = key => {
      const k = Math.pow(2, (key || 0) / 12),
        N = {};
      for (const n in D) N[n] = D[n] * k;
      return N;
    };
  /* 동전 한 닢이 챙 · 여러 닢이 쏟아짐 */
  const coin = (x, at, v, k = 1) => x.modes({at, L: [[3180 * k, 0.5, 0.05], [4270 * k, 0.8, 0.06], [5930 * k, 0.6, 0.045], [7900 * k, 0.4, 0.03], [10400 * k, 0.2, 0.015]], v: 0.5 * v}).noise({at, d: 0.012, e: env(0.0002, 0.0004, 0.0016), type: 'hp', f: 3500, q: 0.7, v: 0.5 * v}),
    coins = (x, at, d, n, v) => x.grains(n, (r, i) => at + d * (i + (r * 0.8) / n), (t, r) => coin(x, t, v * (0.5 + r() * 0.5), 0.86 + r() * 0.34)),
    /* 걸쇠가 찰칵 */
    latch = (x, at, v, k = 1) => x.modes({at, L: [[1450 * k, 0.5, 0.014], [2300 * k, 0.8, 0.012], [3900 * k, 0.7, 0.009], [5600 * k, 0.4, 0.006]], v: 0.8 * v}).noise({at, d: 0.02, e: env(0.0003, 0.0006, 0.003), f: 2600, q: 0.8, v}),
    /* 쩍 갈라진다: 얼음 · 굵은 줄 */
    split = (x, at, v, k = 1) => x.noise({at, d: 0.05, e: env(0.0002, 0.001, 0.0075), f: 2100 * k, q: 0.9, v: 1.6 * v}).noise({at, d: 0.02, e: env(0.0001, 0.0005, 0.002), type: 'hp', f: 3600, q: 0.7, v}),
    /* 두꺼운 쇠판: 조금만 울리고 만다 */
    plate = (x, at, v, k = 1, t = 0.05) => x.modes({at, L: [[431 * k, 0.5, t], [713 * k, 0.8, t * 0.9], [1187 * k, 0.8, t * 0.7], [1669 * k, 0.7, t * 0.55], [2531 * k, 0.6, t * 0.4], [3697 * k, 0.45, t * 0.28], [5203 * k, 0.3, t * 0.2]], v: 0.8 * v}).noise({at, d: 0.05, e: env(0.0003, 0.002, 0.009), f: 1900 * k, q: 0.7, v: 1.1 * v}),
    /* 모서리가 닳은 돌이 흙과 함께 굴러떨어진다: d초 동안 n개 */
    stones = (x, at, d, n, v, k = 1) => {
      x.grains(n, r => at + d * r ** 1.3, (t, r) => {
        const u = v * (0.2 + 0.8 * r()),
          q = k * (0.55 + r() * 1.2);
        x.noise({at: t, d: 0.2, e: env(0.006, 0.012, 0.045), f: 300 * q, q: 1, v: 1.7 * u}).noise({at: t + 0.002, d: 0.09, e: env(0.003, 0.006, 0.018), f: 820 * q, q: 0.8, v: 0.7 * u});
      });
      return soil(x, at + 0.04, d * 1.1, 0.5 * v, Math.round(d * 70));
    },
    /* 유리구슬 하나 */
    bead = (x, at, f, v) => x.modes({at, L: [[f, 0.5, 0.04], [f * 1.51, 0.5, 0.03], [f * 2.32, 0.42, 0.02], [f * 3.13, 0.25, 0.012]], v, soft: 0.0005}).noise({at, d: 0.012, e: env(0.0002, 0.0003, 0.0014), type: 'hp', f: 3500, q: 0.7, v: 0.6 * v}),
    /* 하프를 훑는다. fs = 음들, gap = 줄 사이의 초 */
    strum = (x, at, fs, gap, v, tau) => (fs.forEach((f, i) => harp(x, at + i * gap, f, v, tau)), x),
    /* 마개가 퐁 */
    cork = (x, at, v, k = 1) => x.tone({at, d: 0.1, e: env(0.001, 0.003, 0.016), f: path([[0, 420 * k], [0.03, 980 * k]]), v: 0.9 * v}).noise({at, d: 0.03, e: env(0.0004, 0.001, 0.005), f: 1500, q: 0.8, v: 1.1 * v}),
    /* 그릇이 달그락 */
    dish = (x, at, v, k = 1) => x.modes({at, L: [[1180 * k, 0.6, 0.07], [2090 * k, 0.8, 0.055], [3370 * k, 0.6, 0.04], [5210 * k, 0.35, 0.02]], v: 0.55 * v}).noise({at, d: 0.015, e: env(0.0003, 0.0005, 0.0024), f: 2800, q: 0.7, v: 0.7 * v}),
    /* 솟구치는 바람: d초 동안 차오르다 뚝 */
    rise = (x, at, d, v, f0 = 500, f1 = 4200) => x.noise({at, d, e: t => (t < d - 0.02 ? (t / (d - 0.02)) ** 2.2 : Math.max(0, (d - t) / 0.02)), f: path([[0, f0], [d, f1]]), q: 1.1, v: 1.3 * v}),
    /* 바람이 휘이: 세기가 제멋대로 흔들린다 */
    wind = (x, at, d, v, k = 1) => {
      let a = 0.5,
        to = 0.5;
      const e = flat(d, Math.min(0.26, d * 0.3), Math.min(0.6, d * 0.4)),
        gust = () => (x.r() < 0.00112 && (to = x.r()), (a += (to - a) * 0.00197));
      return x
        .noise({at, d, e, type: 'lp', f: () => 580.6 * k * (0.6 + 0.8 * a), q: 1.311, v: 1.879 * v, src: () => (x.r() * 2 - 1) * (0.106 + 0.894 * gust())})
        .noise({at, d, e, f: () => 386.8 * k * (0.75 + 0.5 * a), q: 3.511, v: 0.24 * v, src: () => (x.r() * 2 - 1) * (0.106 + 0.894 * a)})
        .noise({at, d, e, f: () => 1180 * k * (0.7 + 0.5 * a), q: 5, v: 0.9 * v, src: () => (x.r() * 2 - 1) * a * a});
    },
    /* 물에 빠진다: 풍, 하고 들었다가 솟은 물이 쏟아진다(모델이 물에 빠지는 소리로 알아들을 때까지 맞춘 값) */
    plunge = (x, k) => {
      const dip = env(0.02477, 0.04224, 0.05221),
        e = env(0.131, 0.0495, 0.2);
      x.noise({at: 0.005, d: 0.7, e: dip, type: 'lp', f: path([[0, 2220 * k], [0.1, 2082 * k]]), q: 0.8, v: 0.484}).noise({at: 0.005, d: 0.7, e: dip, f: path([[0, 1604 * k], [0.04224, 3538 * k], [0.7, 1604 * k]]), q: 1.89, v: 0.732});
      x.grains(43, r => 0.02 + 0.814 * r ** 1.716, (t, r) => {
        const f = 456.4 * (0.6 + r() * 1.4) * k;
        x.tone({at: t, d: 0.12, e: env(0.001, 0, 0.04666 * (0.5 + r())), f: path([[0, f], [0.03, f * 1.603]]), v: 1.336 * (0.3 + r() * 0.8) * (1 - 0.54 * t)});
      });
      // 솟은 물이 쏟아진다
      x.noise({at: 0.05061, d: 1.1, e, type: 'lp', f: path([[0, 3353], [0.5, 2295]]), q: 0.8, v: 0.24}).noise({at: 0.05061, d: 1.1, e, type: 'hp', f: 4935, q: 0.7, v: 0.08});
      x.grains(61, r => 0.05061 + 0.9 * r ** 1.303, (t, r) => {
        const f = 1080 * (0.6 + r() * 1.4) * k,
          v = (0.3 + r() * 0.8) * (1 - 0.54 * t);
        x.tone({at: t, d: 0.05, e: env(0.001, 0, 0.00491 * (0.5 + r())), f: path([[0, f], [0.03, f * 1.4]]), v: 0.104 * v}).noise({at: t, d: 0.03, e: env(0.001, 0, 0.009), f: 1400 + r() * 3000, q: 1.2, v: 0.24 * v});
      });
      return x;
    },
    /* 열쇠 꾸러미가 짤랑: m번 */
    keys = (x, at, v, m = 2, k = 1) => {
      for (let i = 0; i < m; i++)
        x.grains(16, r => at + i * 0.2 + 0.12 * r, (t, r) => {
          const f = 3902 * k * (0.89 + 0.22 * r()),
            a = 0.4 + r() * 0.6;
          x.modes({at: t, L: [[f, 0.7, 0.034], [f * 1.8, 1, 0.027], [f * 2.47, 0.9, 0.019], [f * 3.66, 0.3, 0.012]], v: 0.4 * a * v}).noise({at: t, d: 0.012, e: env(0.0002, 0.0004, 0.00157), type: 'hp', f: 4146, q: 0.7, v: 0.88 * a * v});
        });
      return x;
    },
    /* 종이를 찌이익 찢는다 */
    tear = (x, at, d, v) => {
      let g = 1;
      const e = flat(d, 0.02, 0.09),
        src = (t, i) => (i % 169 || (g = x.r() < 0.363 ? 1 : 0.299), (x.r() * 2 - 1) * g);
      return x.noise({at, d, e, f: path([[0, 2185], [d, 5500]]), q: 2.027, v: 1.4 * v, src}).noise({at, d, e, type: 'hp', f: 4437, q: 0.7, v: 0.374 * v, src: () => (x.r() * 2 - 1) * g});
    },
    /* 사람들이 웅성웅성: n사람 */
    chat = (x, at, d, v, n = 4) => {
      for (let k = 0; k < n; k++) {
        const fk = 0.75 + x.r() * 0.7;
        for (let t = x.r() * 0.12; t < d - 0.1; ) {
          const w = 0.0864 * (0.6 + x.r() * 0.9),
            i = Math.floor(x.r() * 4),
            f1 = [320, 480, 640, 780][i] * fk,
            f2 = [2000, 1700, 1200, 1050][i] * (0.85 + x.r() * 0.3),
            f0 = 174.3 * fk * (0.85 + x.r() * 0.3),
            e = hump(w, 0.7);
          let ph = x.r();
          const src = () => ((ph += f0 / 32000), (ph -= ph | 0), (ph < 0.4 ? Math.sin((Math.PI * ph) / 0.4) ** 1.6 : -0.24) * 0.805 + (x.r() * 2 - 1) * 0.195);
          x.noise({at: at + t, d: w, e, f: f1, q: 7.3, v: 0.9 * v, src}).noise({at: at + t, d: w, e, f: f2, q: 8.7, v: 0.6 * v, src});
          t += w * (0.944 + x.r() * 1.09);
        }
      }
      return x;
    },
    /* 자갈과 마른 풀을 밟는 발 하나 */
    step = (x, at, v, k = 1) =>
      x.noise({at, d: 0.16, e: env(0.00856, 0.00333, 0.01995), type: 'lp', f: 1442 * k, q: 0.8, v: 1.187 * v}).grains(18, r => at + 0.15 * r, (t, r) => x.noise({at: t, d: 0.03, e: env(0.00103, 0.0006, 0.00242 * (0.5 + r())), f: 3279 * k * (0.6 + r() * 0.9), q: 1.835, v: 1.073 * v * (0.4 + r() * 0.8) * (1 - (0.6 * (t - at)) / 0.15)})),
    /* 증기 기관이 칙 */
    chuff = (x, at, v, d = 0.17) => x.noise({at, d, e: hump(d, 0.55), f: path([[0, 1100], [d * 0.3, 2100], [d, 900]]), q: 0.8, v: 1.3 * v}).noise({at, d, e: hump(d, 0.55), type: 'hp', f: 3000, q: 0.7, v: 0.4 * v}),
    /* 모루에 망치 */
    anvil = (x, at, v, k = 1) => clang(x, at, v, 1.18 * k, 0.11).noise({at, d: 0.05, e: env(0.0004, 0.002, 0.008), type: 'lp', f: 2600, q: 0.8, v: 0.9 * v});
  return {
    /* ── 줍기와 몸 ── */
    /* 구슬: 유리구슬이 톡. 이어 주우면 높아진다(05j의 sfxGem) */
    i_gem: (s, big, key) => bead(new Sf(0.2, s), 0, tune(key).A6, 0.9).room(0.05, 0.12).done(0.02),
    /* 실링 */
    i_coin: s => coin(coin(new Sf(0.3, s), 0, 1, of3(s)), 0.05, 0.6, 1.1 * of3(s)).room(0.08, 0.2).done(0.02),
    /* 빵: 바삭, 그리고 따뜻해짐 */
    i_bread: (s, big, key) => {
      const N = tune(key),
        x = new Sf(0.7, s);
      x.grains(9, (r, i) => 0.004 + i * 0.024 + r * 0.018, (t, r) => x.noise({at: t, d: 0.04, e: env(0.0008, 0.002, 0.006 + r() * 0.007), f: 1300 + r() * 1700, q: 1.1, v: 1.5 * (1 - t * 2.4)}));
      return strum(x, 0.14, [N.F4, N.A4, N.D5], 0.018, 0.38, 0.32).room(0.12, 0.35).done(0.04);
    },
    /* 행운 주머니: 동전이 쏟아지고 줄이 올라간다 */
    i_pouch: (s, big, key) => {
      const N = tune(key),
        x = new Sf(1.3, s);
      flap(x, 0, 0.5, 1.1);
      coins(x, 0.03, 0.42, 10, 0.7);
      return strum(x, 0.05, [N.D4, N.F4, N.A4, N.D5, N.F5, N.A5], 0.05, 0.46, 0.35).room(0.18, 0.5).done(0.08);
    },
    /* 나무통이 부서짐 */
    i_cask: s => {
      const x = new Sf(0.6, s);
      slam(x, 0, 0.45, 1.5 * of3(s));
      for (let i = 0; i < 6; i++) clack(x, 0.004 + i * 0.036 + x.r() * 0.02, 0.85 * (1 - i * 0.12), 0.62 + x.r() * 0.5);
      return rubble(x, 0.03, 0.3, 0.8, 0.36).drive(1.4).room(0.1, 0.25).done(0.03);
    },
    /* 스침: 탄이 귓가를 핏 */
    i_graze: s => swish(new Sf(0.16, s), 0, 0.7, 1.5 * of3(s), 0.1).done(0.02),
    /* 방패가 막음: 텅 */
    i_guard: s => {
      const x = new Sf(0.6, s);
      slam(x, 0, 0.35, 1.3);
      return x.modes({L: [[612, 0.9, 0.07], [1130, 0.7, 0.05], [1870, 0.5, 0.034], [2960, 0.3, 0.02]], v: 0.7}).noise({d: 0.05, e: env(0.0004, 0.001, 0.007), f: 1700, q: 0.8, v: 1.1}).room(0.16, 0.45).done(0.04);
    },
    /* 응급 처치: 약병이 퐁, 숨이 돌아옴 */
    i_aid: (s, big, key) => {
      const N = tune(key),
        x = new Sf(1.3, s);
      cork(x, 0, 0.8);
      bubbles(x, 0.07, 0.24, 5, 0.3);
      breath(x, 0.16, 0.5, 0.4, true);
      return strum(x, 0.3, [N.D4, N.A4, N.D5, N.F5], 0.026, 0.5, 0.5).room(0.18, 0.5).done(0.08);
    },
    /* 연격: 북이 잦아들며 칼끝이 챙. 단계마다 높게 튼다 */
    i_combo: s => {
      const x = new Sf(0.8, s);
      for (let i = 0; i < 7; i++) slam(x, i * 0.034, 0.16 + i * 0.05, 1.7);
      clang(x, 0.24, 0.8, 1.35, 0.13);
      return whoosh(x, 0.12, 0.5, 1.1, 0.2).room(0.16, 0.5).done(0.05);
    },
    /* v0.80 급소의 낮은 「쿵」: 둔한 몸 · 딱 · 짧은 바람 */
    i_thud: s => {
      const x = new Sf(0.4, s),
        k = of3(s);
      slam(x, 0, 1, 1.05 * k);
      clack(x, 0.001, 0.5, 0.62 * k);
      return x.noise({d: 0.09, e: env(0.001, 0.004, 0.02), f: path([[0, 2600 * k], [0.08, 700 * k]]), q: 0.8, v: 1}).drive(1.6).room(0.1, 0.3).done(0.05);
    },
    /* v0.80 마무리 한 방: 쩍, 그리고 한 박자 뒤에 쿵. 보스는 더 길게 울린다 */
    i_finish: (s, big) => {
      const x = new Sf(big ? 1.6 : 1.1, s);
      slam(x, 0, 1.3, 0.8);
      gavel(x, 0.002, 0.9, 0.55);
      glass(x, 0.005, 0.35, 0.8, 2, 8, 0.4);
      slam(x, 0.13, 1.2, 0.6);
      rumble(x, 0.13, big ? 0.95 : 0.55, 0.6, 0.8);
      if (big) clang(x, 0.14, 0.16, 0.42, 0.35);
      return x.drive(1.5).room(big ? 0.34 : 0.24, big ? 1.2 : 0.7).done(big ? 0.16 : 0.12);
    },
    /* ── 성좌의 부름 ── */
    /* 준비됨: 별빛이 차올라 챙 */
    c_ready: (s, big, key) => {
      const N = tune(key),
        x = new Sf(1.7, s);
      rise(x, 0, 0.46, 0.55, 900, 5200);
      strum(x, 0.04, [N.D4, N.A4, N.D5, N.F5, N.A5, N.D6], 0.066, 0.42, 0.5);
      cymbal(x, 0.45, 0.2, 0.4);
      return strum(x, 0.45, [N.D4, N.A4, N.D5], 0.012, 0.5, 0.7).room(0.32, 1).done(0.14);
    },
    /* 부름의 앞소리: 하늘이 열린다 */
    c_call: (s, big, key) => {
      const N = tune(key),
        x = new Sf(1.9, s);
      organ(x, 0, [N.D4, N.A4, N.D5], 1.35, 0.16);
      cymbal(x, 0.02, 0.22, 0.5);
      return strum(x, 0.02, [N.D4, N.A4, N.D5, N.F5, N.A5, N.D6], 0.024, 0.36, 0.6).room(0.32, 1).done(0.14);
    },
    /* 퇴마의 외침 */
    c_none: s => {
      const x = new Sf(1.4, s);
      x.noise({d: 0.14, e: hump(0.14, 0.6), f: 900, q: 1.3, v: 0.262}).noise({d: 0.14, e: hump(0.14, 0.6), f: 2901, q: 1.6, v: 0.18});
      mouth(x, MAN, 0.06, 1, of3(s), s);
      slam(x, 0.24, 0.18, 0.9);
      return whoosh(x, 0.2, 0.7, 0.6, 0.7).room(0.3, 0.9, 0.35, 0.3).done(0.1);
    },
    /* 황소의 돌진 */
    c_sansin: s => {
      const x = new Sf(2, s);
      mouth(x, BULL, 0, 1, of3(s), s);
      gallop(x, 0.5, 1.4, 0.5, 0.62, 0.36);
      return rumble(x, 0.5, 1.2, 0.12).room(0.2, 0.7).done(0.1);
    },
    /* 염소의 방벽: 우는 소리와 함께 돌벽이 솟는다 */
    c_seonghwang: s => {
      const x = new Sf(1.7, s);
      mouth(x, GOAT, 0, 0.8, 0.9 * of3(s), s);
      slam(x, 0.5, 0.8, 0.9);
      return rubble(x, 0.52, 0.7, 0.8, 0.7).room(0.22, 0.7).done(0.1);
    },
    /* 천칭의 금화비 */
    c_eopsin: s => {
      const x = new Sf(1.8, s);
      flap(x, 0, 0.5, 0.8);
      /* 고르게 뿌리면 전화벨처럼 울린다 → 몇 줌씩 쏟아진다 */
      for (const [at, n, v] of [[0.04, 9, 1], [0.34, 12, 0.9], [0.62, 8, 0.7], [0.95, 5, 0.5]]) x.grains(n, r => at + 0.2 * r * r, (t, r) => coin(x, t, v * (0.25 + r() * 0.5), 0.62 + r() * 0.7).noise({at: t, d: 0.03, e: env(0.0005, 0.001, 0.006), f: 1600 + r() * 1500, q: 1, v: 0.7 * v}));
      return x.room(0.16, 0.5).done(0.08);
    },
    /* 처녀의 수확: 낫이 스르륵, 줄이 물결친다 */
    c_samsin: (s, big, key) => {
      const N = tune(key),
        x = new Sf(1.8, s);
      swish(x, 0, 0.8, 0.8, 0.26);
      paper(x, 0.14, 0.34, 0.6, 1, 40);
      const L = [N.D4, N.F4, N.A4, N.C5, N.D5, N.F5, N.A5, N.C6, N.D6];
      strum(x, 0.12, L, 0.038, 0.42, 0.55);
      return strum(x, 0.5, L.slice(2, 8).reverse(), 0.045, 0.3, 0.55).room(0.26, 0.9).done(0.12);
    },
    /* 물병의 한파: 쏟아진 물이 쩌저적 언다 */
    c_yong: s => {
      const x = new Sf(1.8, s);
      wind(x, 0, 1.6, 0.8, 2);
      for (let i = 0; i < 4; i++) glass(x, 0.3 + i * 0.15 + x.r() * 0.05, 0.5, 1.2 - i * 0.1, 1, 6, 0.4);
      return x.room(0.24, 0.8).done(0.1);
    },
    /* 사자의 질주 */
    c_baekho: s => {
      const x = new Sf(1.8, s);
      mouth(x, LION, 0, 1, of3(s), s);
      return whoosh(x, 0.42, 0.5, 0.6, 0.5).room(0.2, 0.7).done(0.1);
    },
    /* 쌍둥이의 번개: 두 번 갈라진다 */
    c_cheongryong: s => thunder(thunder(new Sf(2, s), 0, 0.9, 1.1), 0.26, 1, 1.5).drive(1.5).room(0.2, 0.8).done(0.12),
    /* 양의 불비 */
    c_jujak: s => {
      const x = new Sf(1.7, s);
      mouth(x, SHEEP, 0, 0.8, of3(s), s);
      x.noise({at: 0.4, d: 1, e: flat(1, 0.25, 0.6), type: 'lp', f: path([[0, 900], [0.3, 2200], [1, 900]]), q: 0.8, v: 0.9});
      return flame(x, 0.5, 0.95, 0.8).room(0.18, 0.6).done(0.1);
    },
    /* 불비 하나가 떨어짐 */
    c_land: s => flame(boom(whoosh(new Sf(0.7, s), 0, 0.3, 1.1, 0.1), 0.02, 0.6, 1.1 * of3(s)), 0.05, 0.4, 0.5).room(0.1, 0.3).done(0.03),
    /* 게의 철갑: 판이 차례로 닫힌다 */
    c_hyeonmu: s => {
      const x = new Sf(1.5, s);
      [0, 0.13, 0.23, 0.31].forEach((t, i) => clang(x, t, 0.55 + i * 0.12, 0.72 + i * 0.07, 0.1));
      slam(x, 0.42, 0.7, 1);
      clang(x, 0.42, 1, 0.56, 0.2);
      return latch(x, 0.5, 0.5, 0.8).room(0.22, 0.7).done(0.1);
    },
    /* 물고기의 잔칫상: 그릇이 달그락, 물이 찰박 */
    c_jowang: s => {
      const x = new Sf(1.6, s);
      splash(x, 0, 0.5, 1.2, 0.36);
      for (let i = 0; i < 8; i++) dish(x, 0.2 + i * 0.075 + x.r() * 0.04, 0.5 + x.r() * 0.4, 0.8 + x.r() * 0.5);
      return cork(x, 0.92, 0.8, 0.9).room(0.18, 0.5).done(0.08);
    },
    /* 궁수의 별똥별: 시위를 놓고, 별이 줄줄이 떨어진다 */
    c_chilseong: s => {
      const x = new Sf(1.9, s);
      pluck(x, 0, 196, 0.8, 0.12);
      swish(x, 0.02, 0.7, 1.2, 0.16);
      for (let i = 0; i < 6; i++) {
        const at = 0.2 + i * 0.12,
          f = 3400 - i * 130 + x.r() * 300;
        x.tone({at, d: 0.34, e: hump(0.34, 0.6), f: path([[0, f], [0.34, f * 0.42]]), v: 0.16}).noise({at, d: 0.34, e: hump(0.34, 0.6), f: path([[0, f], [0.34, f * 0.42]]), q: 6, v: 1});
        glass(x, at + 0.3, 0.22, 1.4, 1, 3, 0.2);
      }
      return x.room(0.26, 0.8).done(0.12);
    },
    /* 전갈의 수호: 껍질이 다라락, 낮은 울림이 감싼다 */
    c_seongju: (s, big, key) => {
      const N = tune(key),
        x = new Sf(1.7, s);
      patter(x, 0, 0.55, 46, 0.8, 1.5);
      reed(x, 0.2, [N.D3, N.A3, N.D4], 1.2, 0.4);
      return clang(x, 0.5, 0.6, 0.62, 0.18).room(0.24, 0.8).done(0.1);
    },
    /* ── 조력자: 타고 오는 것 ── */
    /* 마술사의 유령마차 */
    h_magician: s => {
      const x = new Sf(2.1, s);
      gallop(x, 0, 1.85, 1, 1.02, 0.42);
      gallop(x, 0.08, 1.7, 0.55, 0.9, 0.43);
      wheels(x, 0.05, 1.7, 0.12, 0.9);
      return moan(x, 0.25, 0.3, 0.85, 1.3).room(0.2, 0.8, 0.35).done(0.12);
    },
    /* 안주인의 술통 수레: 당나귀가 울고 통이 구른다 */
    h_jumo: s => {
      const x = new Sf(2, s),
        k = 1.04 * of3(s);
      gallop(x, 0, 1.85, 1, k, 0.5);
      gallop(x, 0.1, 1.6, 0.4, 0.9 * k, 0.52);
      wheels(x, 0.05, 1.7, 0.2, 0.9);
      for (const at of [0.3, 0.38, 1.12, 1.18]) dish(x, at, 0.22, 1.2 + x.r() * 0.3);
      return x.room(0.2, 0.7).done(0.1);
    },
    /* 대장장이의 증기 수레: 칙칙폭폭, 짧은 기적 */
    h_smith: s => {
      const x = new Sf(2, s);
      steam(x, 0, 466, 0.22, 0.6);
      steam(x, 0.3, 466, 0.5, 0.8);
      for (let i = 0, t = 0.72; t < 1.8; i++) {
        chuff(x, t, (i % 2 ? 0.7 : 1) * (1 - i * 0.07));
        t += 0.2 - i * 0.012 + x.r() * 0.02;
      }
      return x.room(0.2, 0.7).done(0.1);
    },
    /* 점술사의 포장마차: 바퀴가 삐걱, 방울이 짤랑 */
    h_astro: s => {
      const x = new Sf(2, s);
      gallop(x, 0, 1.85, 1, 0.98, 0.46);
      wheels(x, 0.05, 1.7, 0.15, 0.85);
      for (const at of [0.1, 0.56, 1.02, 1.48]) x.grains(7, r => at + 0.2 * r, (t, r) => x.modes({at: t, L: [[3600 + r() * 900, 0.8, 0.05], [6100 + r() * 900, 0.4, 0.03]], v: 0.09}));
      return x.room(0.2, 0.7).done(0.1);
    },
    /* 별지기의 열기구: 불길이 화르륵 두 번, 밧줄이 삐걱 */
    h_star: s => {
      const x = new Sf(2, s);
      /* 버너의 불길: 천천히 열리고 닫혀야 총소리로 들리지 않는다 */
      for (const [at, d] of [[0, 0.8], [0.95, 0.9]]) {
        x.noise({at, d, e: flat(d, 0.2, 0.4), type: 'lp', f: path([[0, 500], [0.2, 1100], [d, 600]]), q: 0.8, v: 1.6});
        whoosh(x, at, 0.8, 0.5, d);
      }
      return x.room(0.18, 0.6).done(0.1);
    },
    /* 레프러콘의 염소 수레 */
    h_lep: s => {
      const x = new Sf(2, s);
      mouth(x, {...GOAT, d: 0.6}, 0, 0.8, 1.1 * of3(s), s);
      mouth(x, {...GOAT, d: 0.5}, 0.78, 0.6, 1.24 * of3(s), s + 1);
      wheels(x, 0.05, 1.6, 0.22, 1.15);
      return coins(x, 0.35, 1.2, 9, 0.28).room(0.14, 0.45).done(0.1);
    },
    /* 떨어뜨리는 물건: 술통 · 모루 · 수정 구슬 · 금화 단지 */
    h_barrel: s => {
      const x = new Sf(0.8, s);
      slam(x, 0, 0.6, 1.2 * of3(s));
      for (let i = 0; i < 5; i++) clack(x, 0.004 + i * 0.03 + x.r() * 0.02, 0.9 - i * 0.12, 0.5 + x.r() * 0.3);
      return splash(x, 0.05, 0.5, 0.9, 0.4).drive(1.3).room(0.12, 0.35).done(0.04);
    },
    h_anvil: s => anvil(slam(new Sf(0.9, s), 0, 0.7, of3(s)), 0.002, 1, 0.8 * of3(s)).room(0.16, 0.5).done(0.05),
    h_orb: s => glass(slam(new Sf(0.8, s), 0, 0.3, 1.4), 0.002, 0.9, 1.05 * of3(s), 3, 8, 0.6).room(0.16, 0.5).done(0.04),
    h_pot: s => coins(anvil(slam(new Sf(0.9, s), 0, 0.4, 1.2), 0, 0.4, 0.6 * of3(s)), 0.02, 0.5, 13, 0.6).room(0.14, 0.4).done(0.05),
    /* ── 정령 ── */
    /* 실프: 바람이 휘돌고 피리처럼 운다 */
    s_pung: (s, big, key) => {
      const N = tune(key),
        x = new Sf(2, s);
      wind(x, 0, 1.85, 1, 1.3);
      wind(x, 0.15, 1.6, 0.6, 2.6);
      for (const [f, at] of [[N.A5, 0.3], [N.D6, 0.62]]) x.noise({at, d: 0.9, e: hump(0.9, 0.8), f, q: 22, v: 1.5}).tone({at, d: 0.9, e: hump(0.9, 0.8), f, vib: 0.012, vf: 5, v: 0.07});
      return x.room(0.3, 1).done(0.12);
    },
    /* 운디네: 물이 솟고 물방울이 구른다 */
    s_usa: (s, big, key) => {
      const N = tune(key),
        x = new Sf(2, s);
      x.noise({d: 1.8, e: flat(1.8, 0.25, 0.7), f: path([[0, 500], [0.6, 1100], [1.8, 600]]), q: 0.8, v: 1.2});
      x.grains(190, r => 1.7 * r, (t, r) => {
        const g = 500 + 1500 * r() * r();
        x.tone({at: t, d: 0.07, e: env(0.002, 0, 0.012 + 0.012 * r()), f: path([[0, g], [0.05, g * 1.5]]), v: 0.3 * r() * Math.sin(Math.PI * Math.min(0.97, 0.05 + t / 1.8))});
      });
      return strum(x, 0.35, [N.D5, N.C5, N.A4, N.F4, N.D4], 0.08, 0.2, 0.5).room(0.2, 0.7).done(0.12);
    },
    /* 님부스: 먼 천둥과 부푸는 구름 */
    s_unsa: (s, big, key) => {
      const N = tune(key),
        x = new Sf(2.2, s);
      let a = 1,
        to = 1;
      x.noise({d: 2, e: flat(2, 0.3, 1.2), type: 'lp', f: path([[0, 500], [0.4, 1100], [2, 350]]), q: 0.7, v: 1.6, src: () => (x.r() < 0.0009 && (to = 0.15 + x.r()), (a += (to - a) * 0.0016), (x.r() * 2 - 1) * a)});
      wind(x, 0, 2, 0.5, 1.1);
      return organ(x, 0.3, [N.D4, N.F4, N.A4], 1.6, 0.05).room(0.32, 1).done(0.14);
    },
    /* 회오리가 밀어냄 · 뇌우가 내리침 */
    s_gust: s => whoosh(whoosh(new Sf(0.7, s), 0, 0.9, 0.75 * of3(s), 0.4), 0.1, 0.6, 1.1, 0.34).room(0.14, 0.4).done(0.04),
    s_bolt: s => thunder(new Sf(1.1, s), 0, 0.8, 0.95).drive(1.4).room(0.14, 0.5).done(0.06),
    /* ── 한밤의 사건 ── */
    /* 시작: 먼 탑의 종이 두 번, 밤바람 */
    e_start: (s, big, key) => {
      const N = tune(key),
        x = new Sf(2.4, s);
      bell(x, 0.004, N.D4, 1, 0.95);
      bell(x, 0.78, N.D4, 0.8, 1);
      return wind(x, 0, 2.2, 0.35, 1.1).room(0.3, 1.1).done(0.2);
    },
    /* 해결함. 큰 것은 숨은 막을 이겼을 때 */
    e_win: (s, big, key) => {
      const N = tune(key),
        x = new Sf(big ? 2.4 : 1.9, s);
      strum(x, 0, [N.D4, N.A4, N.D5], 0.02, 0.6, 0.5);
      strum(x, 0.16, [N.F4, N.C5, N.F5, N.A5], 0.02, 0.6, 0.5);
      strum(x, 0.34, [N.D4, N.A4, N.D5, N.F5, N.A5, N.D6], 0.022, 0.7, 0.8);
      coins(x, 0.42, 0.3, 5, 0.25);
      if (big) {
        cymbal(x, 0.34, 0.3, 0.4);
        for (const [f, v] of [[N.D4, 0.3], [N.A4, 0.28], [N.D5, 0.26]]) brass(x, 0.34, f, 1.1, v, {r: 0.5});
      }
      return x.room(0.26, 0.9).done(0.12);
    },
    /* 놓침: 줄이 처지고 바람만 남는다 */
    e_lose: (s, big, key) => {
      const N = tune(key),
        x = new Sf(1.5, s);
      strum(x, 0, [N.F4, N.D4], 0.02, 0.6, 0.35);
      strum(x, 0.26, [N.As4 * 0.5, N.D4, N.F4], 0.02, 0.6, 0.6);
      return wind(x, 0.1, 1.3, 0.7, 1).room(0.26, 0.8).done(0.1);
    },
    /* 현상수배가 튀어나옴 */
    e_found: s => {
      const x = new Sf(1.2, s);
      mouth(x, GROWL, 0, 1.2, of3(s), s);
      slam(x, 0, 0.3, 0.9);
      return brass(brass(x, 0.03, 233, 0.42, 0.2, {r: 0.2}), 0.03, 311, 0.42, 0.17, {r: 0.2}).room(0.2, 0.7).done(0.08);
    },
    /* 원고 한 장을 낚아챔 */
    e_pages: s => clack(paper(paper(new Sf(0.5, s), 0, 0.16, 1, 1.1 * of3(s), 30), 0.12, 0.18, 0.7, 0.9, 44), 0.13, 0.3, 1.2).room(0.1, 0.25).done(0.03),
    /* 불 굴렁쇠를 지남: 화르륵. 지날수록 높게 튼다 */
    e_hoops: s => flame(whoosh(new Sf(0.7, s), 0, 1, 0.9, 0.3), 0.03, 0.42, 0.8).room(0.12, 0.35).done(0.03),
    /* 발자국을 찾음: 흙이 자박 */
    e_track: s => step(step(new Sf(0.62, s), 0.005, 1, of3(s)), 0.23, 0.95, 1.06 * of3(s)).room(0.14, 0.25).done(0.03),
    /* 가스등에 불이 붙음 */
    e_lamp: s => {
      const x = new Sf(0.85, s);
      latch(x, 0, 0.45, 0.7);
      vent(x, 0.03, 0.16, 0.3);
      x.noise({at: 0.17, d: 0.2, e: env(0.004, 0.012, 0.045), type: 'lp', f: path([[0, 2600], [0.1, 700]]), q: 0.9, v: 1.5}).tone({at: 0.17, d: 0.16, e: env(0.002, 0.006, 0.035), f: path([[0, 420], [0.06, 210]]), v: 0.7});
      return flame(x, 0.18, 0.55, 0.8).room(0.14, 0.4).done(0.04);
    },
    /* 숨이 돌아옴 */
    e_sick: (s, big, key) => {
      const N = tune(key),
        x = new Sf(1.2, s);
      breath(x, 0, 0.5, 1, true);
      breath(x, 0.54, 0.45, 0.6);
      return strum(x, 0.48, [N.D4, N.A4, N.D5], 0.03, 0.4, 0.45).room(0.2, 0.5).done(0.08);
    },
    /* 무덤을 덮음 */
    e_grave: s => {
      const x = new Sf(0.9, s);
      shovel(x, 0, 0.7, of3(s));
      soil(x, 0.1, 0.36, 1, 40);
      return slam(x, 0.42, 0.35, 0.9).room(0.12, 0.35).done(0.04);
    },
    /* 유령을 찍음: 찰칵, 섬광, 넋이 스러짐 */
    e_photo: s => {
      const x = new Sf(1.2, s);
      shutter(x, 0, 1);
      x.noise({at: 0.05, d: 0.4, e: env(0.002, 0.02, 0.09), type: 'lp', f: path([[0, 5200], [0.2, 1200]]), q: 0.8, v: 1});
      return moan(x, 0.2, 0.5, 1.15, 0.7).room(0.2, 0.7).done(0.08);
    },
    /* ── 숨은 막 ── */
    /* 들어감: 무거운 문이 열린다 */
    x_in: s => {
      const x = new Sf(2.1, s);
      latch(x, 0, 0.8, 0.6);
      creak(x, 0.1, 0.95, 1.1, 0.9);
      wind(x, 0.6, 1.4, 0.7, 1);
      gavel(x, 1.12, 0.6, 0.6);
      return slam(x, 1.12, 0.3, 0.8).room(0.32, 1.1).done(0.14);
    },
    /* 굴다리가 다가옴: 기적 */
    x_whistle: s => steam(steam(new Sf(1.7, s), 0, 392, 0.3, 0.6), 0.42, 392, 0.85, 0.8).room(0.3, 1).done(0.12),
    /* 가짜를 찾음: 가면이 쩍 갈라지고 웃음 */
    x_yes: s => {
      const x = new Sf(1.3, s);
      clack(x, 0, 1, 1.1);
      glass(x, 0.01, 0.6, 1.1, 2, 6, 0.4);
      return laugh(x, 0.24, 0.6, 1.1, 5).room(0.24, 0.7).done(0.08);
    },
    /* 엉뚱한 손님: 다들 헉 */
    x_no: s => {
      const x = new Sf(1.4, s);
      for (const f of [233.1, 246.9]) pluck(x, 0, f, 0.25, 0.3);
      return chat(x, 0.05, 1.2, 1, 5).room(0.28, 0.8).done(0.08);
    },
    /* 열쇠: 짤랑, 찰칵. 모을수록 높게 튼다 */
    x_key: s => {
      const x = new Sf(0.95, s);
      keys(x, 0.005, 0.9, 2, 0.9);
      return latch(x, 0.5, 0.9, 0.8).room(0.16, 0.5).done(0.05);
    },
    /* 밀려남: 문이 쾅 닫힌다 */
    x_out: s => {
      const x = new Sf(1.3, s);
      whoosh(x, 0, 0.8, 0.6, 0.3);
      slam(x, 0.2, 1, 0.85);
      gavel(x, 0.2, 0.6, 0.7);
      return latch(x, 0.34, 0.5, 0.6).drive(1.3).room(0.3, 0.9).done(0.1);
    },
    /* ── 곁가지 막 두 방(v0.77) ── */
    /* 뚜껑문이 떤다: 나무가 점점 빠르게 덜컥이고 경첩이 삐걱 */
    x_creak: s => {
      const x = new Sf(1.2, s),
        k = of3(s);
      creak(x, 0.02, 0.86, 1.1, 1.1 * k);
      // 고르게 두드리면 북소리로 들린다: 박자를 흐트러뜨린다
      for (const [t, v] of [[0, 0.6], [0.07, 0.35], [0.2, 0.55], [0.26, 0.45], [0.41, 0.65], [0.47, 0.4], [0.53, 0.6], [0.66, 0.7], [0.72, 0.55], [0.78, 0.75]]) clack(x, t + x.r() * 0.02, v * (0.8 + x.r() * 0.4), (0.86 + x.r() * 0.2) * k);
      return x.room(0.2, 0.6).done(0.06);
    },
    /* 뚜껑문이 열린다: 걸쇠가 풀리고 문짝이 젖혀져 쾅, 아래에서 찬 바람이 올라온다 */
    x_trap: s => {
      const x = new Sf(0.95, s),
        k = of3(s);
      latch(x, 0, 0.9, 0.75 * k);
      gavel(x, 0.06, 1, 0.7 * k);
      gavel(x, 0.2, 0.45, 0.84 * k);
      whoosh(x, 0.08, 0.7, 0.62, 0.42);
      return x.room(0.28, 0.9).done(0.08);
    },
    /* 떨어진다: 휘이 멀어지다 저 아래에서 쿵 */
    x_fall: s => {
      const x = new Sf(1.3, s),
        k = of3(s);
      whoosh(x, 0, 1, 0.9 * k, 0.62);
      slam(x, 0.6, 1, 0.9 * k);
      gavel(x, 0.62, 0.6, 0.6 * k);
      return x.room(0.34, 1.1).done(0.12);
    },
    /* 면도칼 셋이 날아간다: 스릉 스릉 스릉 */
    x_blade: s => {
      const x = new Sf(0.75, s),
        k = of3(s);
      for (let i = 0; i < 3; i++) {
        swish(x, i * 0.06, 1.1, (1.1 + i * 0.1) * k, 0.2);
        blade(x, 0.01 + i * 0.06, 0.5, (0.9 + i * 0.08) * k, 0.06);
      }
      return x.room(0.14, 0.5).done(0.05);
    },
    /* 걷어찬 의자: 퍽, 무거운 다리가 마루를 긁으며 미끄러지다 벽에 쿵 */
    x_chair: s => {
      const x = new Sf(1.05, s),
        k = of3(s);
      gavel(x, 0, 0.8, 0.95 * k);
      creak(x, 0.03, 0.44, 0.9, 0.74 * k);
      x.noise({at: 0.03, d: 0.46, e: hump(0.46, 0.35), f: path([[0, 900 * k], [0.2, 1500 * k], [0.46, 700 * k]]), q: 1.1, v: 1, src: t => (x.r() * 2 - 1) * (0.55 + 0.45 * Math.sin(6.283 * 34 * t))});
      slam(x, 0.47, 0.6, 1.05 * k);
      clack(x, 0.52, 0.6, 0.9 * k);
      return clack(x, 0.62, 0.35, 1.05 * k).room(0.2, 0.6).done(0.06);
    },
    /* 꿈 나비를 돌려보냄: 날개가 파닥이고 하프 줄이 올라간다. 이어 잡을수록 높아진다 */
    x_moth: (s, big, key) => {
      const x = new Sf(1, s),
        N = tune(key);
      paper(x, 0, 0.24, 1.1, 1.5, 30);
      return strum(x, 0.02, [N.D5, N.F5, N.A5, N.D6, N.F6], 0.028, 0.36, 0.24).room(0.34, 1.1).done(0.1);
    },
    /* 쌍둥이가 꿈을 먹음: 후루룩 들이마시고 꿀꺽, 꿈이 낮게 운다 */
    x_gulp: s => {
      const x = new Sf(1, s),
        k = of3(s);
      breath(x, 0, 0.28, 1.1, true);
      for (const [at, v] of [[0.25, 1], [0.37, 0.6]]) x.tone({at, d: 0.14, e: env(0.004, 0.018, 0.036), f: path([[0, 330 * k], [0.06, 720 * k], [0.14, 390 * k]]), v}).noise({at, d: 0.04, e: env(0.001, 0.003, 0.01), f: 950 * k, q: 1, v: 0.8 * v});
      return moan(x, 0.34, 0.4, 1.5 * k, 0.5).room(0.24, 0.8).done(0.09);
    },
    /* ── 예전 세 방의 보스(v0.78) ── */
    /* 굴다리의 등이 보인다: 고리에 걸린 등이 끼익, 끼익 흔들린다 */
    x_lamp: s => {
      const x = new Sf(1.05, s),
        k = of3(s);
      latch(x, 0, 0.7, 0.8 * k);
      creak(x, 0.05, 0.34, 0.9, 1.9 * k);
      clang(x, 0.44, 0.4, 1.5 * k, 0.05);
      creak(x, 0.52, 0.3, 0.7, 1.45 * k);
      return x.room(0.2, 0.8).done(0.08);
    },
    /* 신호수가 벽에 부딪힘: 쿵, 벽돌이 우수수 */
    x_wall: s => {
      const x = new Sf(1.2, s),
        k = of3(s);
      slam(x, 0, 1.2, 0.8 * k);
      gavel(x, 0.01, 0.8, 0.6 * k);
      rubble(x, 0.07, 1, 0.9 * k, 0.8);
      soil(x, 0.16, 0.7, 0.8, 46);
      return x.room(0.3, 0.9).done(0.1);
    },
    /* 옆 철길의 급행: 바람이 몰려오고 증기가 칙칙칙칙, 기적이 지나가며 낮아진다 */
    x_express: s => {
      const x = new Sf(1.6, s),
        e = hump(1.4, 0.34);
      x.noise({at: 0, d: 1.4, e, f: path([[0, 400], [0.45, 1100], [1.4, 350]]), q: 0.6, v: 1.7});
      for (let i = 0; i < 11; i++) {
        const t = 0.03 + i * 0.115;
        chuff(x, t, 1.2 * e(t) + 0.15, 0.1);
      }
      steam(x, 0.06, 466, 0.36, 0.7);
      steam(x, 0.44, 392, 0.7, 0.6);
      return x.room(0.26, 0.9).done(0.12);
    },
    /* 터널의 종: 땡, 길게 되울린다 */
    x_bell: s => bell(new Sf(1.8, s), 0, 415 * of3(s), 1, 0.8).room(0.4, 1.7).done(0.2),
    /* 거울이 울리고 유리가 깨진다 */
    x_glass: s => {
      const x = new Sf(0.95, s),
        k = of3(s);
      glass(x, 0, 1, 1.05 * k, 2, 10, 0.5);
      for (const [f, v] of [[1480, 0.4], [2217, 0.3], [3322, 0.2]]) x.modes({at: 0.01, L: [[f * k, 1, 0.16]], v});
      return x.room(0.26, 0.9).done(0.08);
    },
    /* 책장이 넘어간다: 낱장이 사르륵, 툭 이어진다(모델이 종이로 알아들을 때까지 맞춘 값) */
    x_page: s => {
      const x = new Sf(0.95, s);
      for (let t = 0.005, i = 0; t < 0.71; i++) {
        const d = 0.186 * (0.8 + x.r() * 0.5),
          k = 0.8 + x.r() * 0.4,
          e = hump(d, 0.724);
        let g = 1;
        const src = (u, j) => (j % 230 || (g = x.r() < 0.512 ? 1 : 0.376), (x.r() * 2 - 1) * g);
        x.noise({at: t, d, e, f: path([[0, 3000 * k], [d * 0.724, 4387 * k], [d, 1030 * k]]), q: 1.396, v: 0.9, src})
          .noise({at: t, d, e, type: 'hp', f: 4559, q: 0.7, v: 0.1, src})
          .noise({at: t + d * 0.724, d: 0.02, e: env(0.0008, 0.002, 0.005), f: 1420, q: 1, v: 0.37});
        t += 0.0839 * 1.06 ** i * (0.8 + x.r() * 0.4);
      }
      return x.room(0.09, 0.6).done(0.05);
    },
    /* 음악이 멎는다: 태엽이 드르르 풀리며 느려지고, 마지막 음이 처진다 */
    x_wind: (s, big, key) => {
      const x = new Sf(1.4, s),
        f = tune(key).D5 / 2;
      let t = 0;
      for (let i = 0; i < 19; i++) {
        pawl(x, t, 1 - i * 0.012, (1.06 - i * 0.016) * of3(s));
        t += 0.026 + i * i * 0.00026;
      }
      box(box(x, t, f, 0.4), t + 0.007, f * 1.02, 0.3);
      x.tone({at: t, d: 0.5, e: env(0.004, 0.05, 0.13), f: path([[0, f], [0.5, f * 0.72]]), v: 0.2});
      return x.room(0.2, 0.7).done(0.1);
    },
    /* 다시 감긴다: 태엽이 드르르륵 점점 빨라지다 찰칵 */
    x_turn: s => {
      const x = new Sf(1, s),
        k = of3(s);
      let t = 0;
      for (let i = 0; i < 26; i++) {
        pawl(x, t, 0.85 + 0.0077 * i, (0.92 + 0.0085 * i) * k);
        t += 0.034 - 0.00031 * i;
      }
      clack(x, t + 0.03, 0.6, 1.2 * k);
      return x.room(0.1, 0.25).done(0.06);
    },
    /* ── 새 방 둘(v0.79) ── */
    /* 분필이 돌바닥을 긋는다: 끽, 끽, 길게 한 번(값은 모델이 「끽」으로 알아들을 때까지 맞춘 것) */
    x_chalk: s => {
      const x = new Sf(1.62, s),
        K = of3(s);
      for (let t = 0.01, i = 0; i < 5; i++) {
        const d = i < 4 ? 0.14 * (0.7 + x.r() * 0.6) : 0.32,
          k = K * (0.9 + x.r() * 0.2),
          e = flat(d, 0.03, d * 0.55),
          F = path([[0, 1939 * k], [d, 4179 * k]]);
        let g = 1,
          ph = 0;
        const src = (u, j) => {
          ph += (42.7 * (1 + 0.3 * Math.sin(u * 40))) / SR;
          ph -= ph | 0;
          if (j % 177 === 0) g = x.r() < 0.464 ? 1 : 0.127;
          return (x.r() * 2 - 1) * g * (0.8 + 0.2 * (1 - ph) ** 2);
        };
        x.noise({at: t, d, e, f: F, q: 2.51, v: 1.3, src}).noise({at: t, d, e, f: u => F(u) * 2.387, q: 1.95, v: 1.03, src}).noise({at: t, d, e, type: 'hp', f: 5159, q: 0.7, v: 0.19, src}).tone({at: t, d, e, f: u => F(u) * 1.028, vib: 0.02, vf: 30, v: 0.19});
        t += d + 0.09 * (0.6 + x.r() * 0.8);
      }
      return x.room(0.08, 0.2).done(0.05);
    },
    /* 졸개들이 눈꺼풀을 들어 올린다: 낮게 삐걱이고, 마른 가죽이 뻣뻣하게 젖혀지고, 흙이 쏟아진다 */
    x_lids: s => {
      const x = new Sf(1.7, s),
        k = of3(s);
      creak(x, 0.01, 0.8, 1.3, 0.74 * k);
      creak(x, 0.42, 0.95, 1.1, 0.98 * k);
      paper(x, 0.3, 0.9, 0.4, 0.5, 12);
      return soil(x, 0.75, 0.8, 0.28, 26).room(0.28, 1).done(0.12);
    },
    /* 눈이 뜨인다: 둥, 낮은 쇳소리가 부풀고 어둠이 운다 */
    x_gaze: s => {
      const x = new Sf(1.9, s),
        k = of3(s);
      slam(x, 0, 1, 0.7 * k);
      clang(x, 0.005, 0.6, 0.46 * k, 0.42);
      for (const [f, v] of [[110, 0.5], [116.5, 0.42], [164.8, 0.3]]) brass(x, 0.03, f * k, 1.35, v, {a: 0.34});
      return moan(x, 0.12, 0.5, 0.62 * k, 1.3).room(0.34, 1.4).done(0.16);
    },
    /* 들켰다: 나팔이 어긋나게 찢어지고 괴물들이 으르렁댄다 */
    x_seen: s => {
      const x = new Sf(1.35, s),
        k = of3(s);
      slam(x, 0, 0.9, 0.9 * k);
      for (const [f, v] of [[233.1, 0.5], [246.9, 0.5], [349.2, 0.42]]) brass(x, 0.005, f * k, 0.5, v, {a: 0.018});
      mouth(x, GROWL, 0.16, 0.8, 1.05 * k, s);
      return mouth(x, GROWL, 0.34, 0.7, 0.82 * k, s + 3).room(0.26, 0.9).done(0.1);
    },
    /* 닭이 운다: 꼬 끼 오 오—(모델이 수탉으로 알아들을 때까지 맞춘 값) */
    x_cock: s => {
      const x = new Sf(1.9, s),
        k = of3(s),
        P = {f0: 704, br: 0.232, rough: 1.05, rf: 52.2, vib: 0.0172, vf: 14, F1a: 1300, F1b: 1103.5, F1c: 1074.4, F2a: 3453.7, F2b: 2891.3, F2c: 2724.8, F3: 5560.6, hp: 776.9, tp: 0.389, jit: 0.101, oq: 0.265, pw: 2.227, at: 0.0409, hold: 0.582, m1: 0.251, Q1: 5.389, Q2: 4.854, A2: 0.48, Q3: 9, A3: 0.495, dry: 0.245, drv: 1.047, room: 0.179};
      let t = 0.01;
      [[0.22, 0.977], [0.127, 0.62], [0.136, 0.935], [0.783, 1.224]].forEach(([d, a], i) => {
        const z = i === 3;
        x.voice({...P, f0: P.f0 * k, d, r0: a * 0.801, rm: a * (z ? 1.083 : 1.06), r1: a * (z ? 0.705 : 0.96), at: Math.min(P.at, d * 0.3), rel: z ? 0.206 : 0.12, F1: path([[0, P.F1a], [d * P.m1, P.F1b], [d, P.F1c]]), F2: path([[0, P.F2a], [d * P.m1, P.F2b], [d, P.F2c]])}, {at: t, v: z ? 1 : 0.736 + 0.1 * i, seed: s * 4 + i});
        t += d + 0.1;
      });
      return x.room(0.05, 0.6).done(0.12);
    },
    /* 키가 돈다: 바퀴살이 드르르 넘어가고 밧줄이 팽팽해진다 */
    x_helm: s => {
      const x = new Sf(1.2, s),
        k = of3(s);
      for (let i = 0, t = 0; i < 17; i++) {
        pawl(x, t, 0.8 + 0.012 * i, (0.62 + 0.006 * i) * k);
        t += 0.062 - i * 0.0016;
      }
      return creak(x, 0.5, 0.55, 0.9, 0.95 * k).room(0.16, 0.5).done(0.07);
    },
    /* 배가 기운다: 온 뱃전이 길게 삐걱이고 물이 쏠린다 */
    x_lean: s => {
      const x = new Sf(2.1, s),
        k = of3(s),
        e = hump(1.6, 0.55);
      // 길게 한 번 울리면 경보음이 된다: 짧은 삐걱 셋을 잇고 이음매가 튄다
      creak(x, 0, 0.7, 1.1, 0.8 * k);
      creak(x, 0.6, 0.8, 1.2, 0.7 * k);
      creak(x, 1.2, 0.7, 1.1, 0.9 * k);
      clack(x, 0.58, 0.5, 0.7 * k);
      clack(x, 1.24, 0.4, 0.8 * k);
      return x.noise({at: 0.3, d: 1.6, e, f: path([[0, 700], [0.8, 1900], [1.6, 800]]), q: 0.8, v: 0.22}).room(0.25, 0.9).done(0.12);
    },
    /* 통이 구른다: 널이 우당탕, 점점 빠르게 */
    x_roll: s => {
      const x = new Sf(1.7, s),
        k = of3(s),
        e = hump(1.55, 0.45);
      x.noise({d: 1.55, e, type: 'lp', f: 1100, q: 0.8, v: 1.5, src: t => (x.r() * 2 - 1) * (0.45 + 0.55 * Math.max(0, Math.sin(6.283 * (5 + 4 * t) * t)))});
      for (let i = 0, t = 0.02; t < 1.45; i++) {
        gavel(x, t, (0.35 + 0.5 * e(t)) * (0.7 + x.r() * 0.5), (0.56 + 0.12 * (i % 3)) * k);
        t += 0.15 - 0.05 * Math.min(1, t) + x.r() * 0.03;
      }
      return x.room(0.18, 0.6).done(0.07);
    },
    /* 통이 난간에 쿵 */
    x_thud: s => {
      const x = new Sf(0.5, s),
        k = of3(s);
      gavel(x, 0, 1, 0.62 * k);
      return clack(x, 0.012, 0.6, 0.7 * k).room(0.16, 0.4).done(0.04);
    },
    /* 통이 부서진다: 우지끈, 널과 쇠테가 흩어진다 */
    x_smash: s => {
      const x = new Sf(0.9, s),
        k = of3(s);
      slam(x, 0, 0.7, 1.15 * k);
      for (let i = 0; i < 9; i++) clack(x, 0.002 + i * 0.04 + x.r() * 0.025, 1.1 * (1 - i * 0.09), (0.56 + x.r() * 0.5) * k);
      x.grains(26, r => 0.01 + 0.4 * r * r, (t, r) => x.noise({at: t, d: 0.03, e: env(0.0005, 0.001, 0.004 + r() * 0.006), f: 900 + r() * 1900, q: 1.2, v: 0.8 * (0.4 + r()) * (1 - t * 1.6)}));
      return x.drive(1.4).room(0.12, 0.35).done(0.05);
    },
    /* 바다에 풍덩 */
    x_splash: s => plunge(new Sf(1.35, s), of3(s)).room(0.155, 0.315).done(0.08),
    /* 쇠갈고리: 사슬이 풀려 나가 챙 */
    x_hook: s => {
      const x = new Sf(0.8, s),
        k = of3(s);
      swish(x, 0, 0.8, 0.9 * k, 0.2);
      clang(x, 0.02, 0.8, 0.8 * k, 0.1);
      chain(x, 0.05, 0.6, 0.8 * k, 9, 0.34);
      return x.room(0.18, 0.6).done(0.05);
    },
    /* 편지가 흩날린다: 낱장이 파르르 */
    x_post: s => {
      const x = new Sf(0.75, s);
      for (let t = 0, i = 0; i < 6; i++) {
        const d = 0.15 * (0.8 + x.r() * 0.5),
          k = 0.85 + x.r() * 0.4,
          e = hump(d, 0.7);
        let g = 1;
        const src = (u, j) => (j % 230 || (g = x.r() < 0.5 ? 1 : 0.36), (x.r() * 2 - 1) * g);
        x.noise({at: t, d, e, f: path([[0, 3000 * k], [d * 0.7, 4400 * k], [d, 1100 * k]]), q: 1.4, v: 0.9, src}).noise({at: t + d * 0.7, d: 0.02, e: env(0.0008, 0.002, 0.005), f: 1420, q: 1, v: 0.3});
        t += 0.06 + i * 0.012;
      }
      return x.room(0.1, 0.4).done(0.04);
    },
    /* ── 새 방 둘(v0.83) ── */
    /* 서리가 낀다: 얼음 결정이 바지직 자란다 */
    x_frost: s => {
      const x = new Sf(1.1, s),
        k = of3(s);
      x.grains(70, r => 0.95 * r ** 0.8, (t, r) => {
        const f = (2300 + r() * 3600) * k,
          v = (0.25 + r() * 0.75) * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t / 0.95)));
        x.noise({at: t, d: 0.012, e: env(0.0002, 0.0004, 0.0016), f, q: 2, v: 1.1 * v});
        if (r() < 0.35) x.modes({at: t, L: [[f, 0.5, 0.009], [f * 1.47, 0.35, 0.006]], v: 0.3 * v});
      });
      return x.noise({at: 0.05, d: 0.9, e: hump(0.9, 0.6), type: 'hp', f: 5200, q: 0.7, v: 0.1}).room(0.18, 0.5).done(0.06);
    },
    /* 얼어붙는다: 쩍, 얼음이 온몸을 감싸고 낮게 운다 */
    x_ice: s => {
      const x = new Sf(1.1, s),
        k = of3(s);
      slam(x, 0, 0.4, 1.3 * k);
      for (const [t, v, q] of [[0, 1.2, 1], [0.04, 0.8, 1.2], [0.09, 1, 0.8], [0.17, 0.6, 1.1]]) split(x, t, v, q * k);
      glass(x, 0.02, 1.1, 0.8 * k, 4, 18, 0.5);
      return x.drive(1.3).room(0.2, 0.7).done(0.08);
    },
    /* 얼음이 깨져 녹는다: 와르르, 물방울 */
    x_thaw: s => {
      const x = new Sf(1.05, s),
        k = of3(s);
      split(x, 0, 0.7, 0.9 * k);
      glass(x, 0, 1.3, 0.85 * k, 4, 18, 0.45);
      rubble(x, 0.05, 0.5, 1.6 * k, 0.45);
      return x.room(0.18, 0.6).done(0.07);
    },
    /* 고드름이 박힌다: 휙, 얼음이 바위에 꽂혀 짱 */
    x_icicle: s => {
      const x = new Sf(0.85, s),
        k = of3(s);
      slam(x, 0, 0.75, 1.2 * k);
      x.modes({at: 0.002, L: [[930 * k, 0.6, 0.06], [1483 * k, 0.7, 0.05], [2410 * k, 0.6, 0.036], [3890 * k, 0.4, 0.02]], v: 0.5});
      glass(x, 0.01, 0.55, 0.9 * k, 2, 9, 0.3);
      return x.room(0.24, 0.8).done(0.07);
    },
    /* 가지가 얼음을 긁으며 돌아선다 */
    x_sled: s => {
      const x = new Sf(0.8, s),
        k = of3(s),
        e = flat(0.7, 0.12, 0.3);
      let g = 1;
      x.noise({d: 0.7, e, f: path([[0, 1700 * k], [0.35, 3000 * k], [0.7, 2100 * k]]), q: 1.6, v: 1.7, src: (t, i) => (i % 150 || (g = x.r() < 0.5 ? 1 : 0.3), (x.r() * 2 - 1) * g)});
      return x.noise({d: 0.7, e, f: 900 * k, q: 1, v: 0.6, src: () => (x.r() * 2 - 1) * g}).room(0.12, 0.4).done(0.05);
    },
    /* 미끄러져 온다: 쏴아 */
    x_slide: s => {
      const x = new Sf(1.05, s);
      whoosh(x, 0, 1.3, of3(s), 0.95);
      return x.noise({d: 1, e: hump(1, 0.5), type: 'hp', f: 3600, q: 0.7, v: 0.35}).room(0.14, 0.5).done(0.07);
    },
    /* 기둥을 들이받는다: 쾅, 얼음 기둥이 와장창 */
    x_pillar: s => {
      const x = new Sf(1.35, s),
        k = of3(s);
      slam(x, 0, 1, 0.95 * k);
      glass(x, 0.004, 1.2, 0.7 * k, 5, 22, 0.55);
      glass(x, 0.1, 0.7, 1.05 * k, 3, 14, 0.6);
      rubble(x, 0.06, 0.6, 1.3 * k, 0.7);
      return x.drive(1.3).room(0.26, 0.9).done(0.1);
    },
    /* 서리 숨결: 차가운 숨이 후우 */
    x_breath: s => {
      const x = new Sf(1.1, s);
      return wind(x, 0, 1.05, 1.2, 1.3 * of3(s)).room(0.2, 0.7).done(0.08);
    },
    /* 암초의 종이 물결에 저절로 울린다: 쉰 놋쇠가 한 번, 추가 되받아 한 번. 지금 곡의 음 */
    x_buoy: (s, big, key) => {
      const x = new Sf(2, s),
        f = tune(key).D4;
      bell(x, 0, f, 1, 0.8);
      return bell(x, 0.36, f * 0.997, 0.4, 0.6).room(0.42, 1.7).done(0.22);
    },
    /* 내가 부딪혀 크게 울린다: 뎅— */
    x_toll: (s, big, key) => {
      const x = new Sf(2.6, s),
        f = tune(key).D4;
      slam(x, 0, 0.3, 1.1);
      bell(x, 0, f, 1.1, 1.25);
      return bell(x, 0.42, f * 0.998, 0.35, 0.9).room(0.38, 1.9).done(0.28);
    },
    /* 줄에 매달린다: 밧줄이 팽팽해지며 끼익 */
    x_rope: s => {
      const x = new Sf(0.75, s),
        k = of3(s);
      creak(x, 0, 0.3, 1, k);
      return creak(x, 0.26, 0.36, 1.1, 1.25 * k).room(0.12, 0.4).done(0.05);
    },
    /* 도끼가 줄을 끊는다: 퍽, 밧줄이 팅 하고 튄다 */
    x_snap: s => {
      const x = new Sf(0.8, s),
        k = of3(s);
      swish(x, 0, 0.8, 0.9 * k, 0.1);
      gavel(x, 0.08, 1.1, 0.95 * k);
      split(x, 0.082, 1.2, 0.8 * k);
      x.grains(16, r => 0.1 + 0.2 * r * r, (t, r) => x.noise({at: t, d: 0.02, e: env(0.0004, 0.001, 0.004), f: 900 + r() * 2200, q: 1.2, v: 0.7 * (0.4 + r())}));
      return x.room(0.14, 0.45).done(0.05);
    },
    /* 도끼를 크게 휘두른다: 부웅, 바위에 깡 */
    x_axe: s => {
      const x = new Sf(0.8, s),
        k = of3(s);
      whoosh(x, 0, 1.2, 0.78 * k, 0.26);
      gavel(x, 0.15, 0.8, 0.7 * k);
      clang(x, 0.152, 0.8, 0.95 * k, 0.06);
      return rubble(x, 0.17, 0.4, 1.1 * k, 0.3).room(0.2, 0.6).done(0.06);
    },
    /* 안개 속의 대포: 먼 배에서 쿠웅, 쿠웅 */
    x_gun: s => {
      const x = new Sf(1.7, s);
      gun(x, 0, 1, 0.5 * of3(s), 3);
      boom(x, 0.004, 2, 0.6);
      boom(x, 0.28, 1.8, 0.55);
      return x.drive(2).room(0.28, 1.3).done(0.16);
    },
    /* 훔친 종을 던진다: 끙, 휙, 종 안의 추가 덜그럭 */
    x_throw: s => {
      const x = new Sf(0.85, s),
        k = of3(s);
      whoosh(x, 0, 1.4, 0.9 * k, 0.4);
      return chain(x, 0.03, 0.5, 0.8 * k, 6, 0.36).room(0.16, 0.5).done(0.06);
    },
    /* 가라앉는다: 풍덩, 꾸르륵, 물방울이 올라와 터진다 */
    x_sink: s => {
      const x = new Sf(2, s),
        k = of3(s);
      plunge(x, 0.86 * k);
      bubbles(x, 0.6, 0.8, 11, 0.1, 300 * k);
      return bubbles(x, 0.95, 0.9, 12, 0.08, 430 * k).room(0.17, 0.6).done(0.12);
    },
    /* 무너지는 성(v0.84) */
    /* 성이 울린다: 천둥이 치고 땅이 흔들린다 */
    x_quake: s => {
      const x = new Sf(2.4, s),
        k = of3(s);
      thunder(x, 0, 0.8, 1.5);
      rumble(x, 0.2, 2, 1, 0.9 * k);
      rubble(x, 0.5, 0.7, 0.8 * k, 1);
      return rubble(x, 1.1, 0.6, 0.65 * k, 1).drive(1.3).room(0.24, 1).done(0.2);
    },
    /* 바닥이 무너져 떨어진다: 돌덩이가 쏟아지고 아래에서 되울린다 */
    x_crumble: s => {
      const x = new Sf(1.6, s);
      thunder(x, 0, of3(s), 1.2);
      return soil(x, 0.05, 1.1, 0.7, 70).room(0.26, 1).done(0.14);
    },
    /* 바닥에 금이 간다: 돌이 쩍, 쩍 */
    x_crack: s => {
      const x = new Sf(1, s),
        k = of3(s);
      for (const [t, v, q] of [[0, 1.1, 0.95], [0.04, 0.7, 1.2], [0.09, 0.5, 1], [0.2, 1, 0.85], [0.25, 0.7, 1.05], [0.43, 0.8, 0.9]]) split(x, t, v, q * k);
      x.grains(26, r => 0.02 + 0.7 * r, (t, r) => x.noise({at: t, d: 0.012, e: env(0.0003, 0.0006, 0.0022), f: 1200 + r() * 2600, q: 1.4, v: 0.6 * (0.2 + r())}));
      return x.room(0.18, 0.5).done(0.07);
    },
    /* 갑옷 낀 손이 내려친다: 휙, 쇳덩이가 돌바닥을 친다 */
    x_hand: s => {
      const x = new Sf(1.1, s),
        k = of3(s);
      slam(x, 0, 1.3, 0.7 * k);
      plate(x, 0.002, 1, 1.4 * k, 0.05);
      clang(x, 0.004, 0.4, 0.9 * k, 0.05);
      return soil(x, 0.03, 0.4, 0.7, 26).drive(1.5).room(0.22, 0.8).done(0.08);
    },
    /* 거대한 투구가 떨어져 포석을 깬다 */
    x_casque: s => {
      const x = new Sf(1.7, s),
        k = of3(s);
      slam(x, 0, 1.4, 0.58 * k);
      plate(x, 0.002, 1.2, 1.5 * k, 0.045);
      clang(x, 0.004, 0.5, k, 0.045);
      chain(x, 0.02, 0.4, k, 8, 0.3);
      plate(x, 0.22, 0.7, 1.6 * k, 0.04);
      clang(x, 0.224, 0.35, 1.15 * k, 0.04);
      return soil(x, 0.03, 0.7, 0.8, 44).drive(1.5).room(0.28, 1.1).done(0.14);
    },
    /* 거대한 칼이 복도를 긋는다: 무거운 바람과 돌벽에 긁히는 쇠 */
    x_slash: s => {
      const x = new Sf(1.1, s),
        k = of3(s);
      whoosh(x, 0, 1.6, 0.6 * k, 0.5);
      whoosh(x, 0.05, 1, 1.2 * k, 0.5);
      return x.noise({at: 0.2, d: 0.35, e: hump(0.35, 0.4), f: path([[0, 3000 * k], [0.35, 4600 * k]]), q: 2, v: 0.35}).room(0.24, 0.8).done(0.08);
    },
    /* 꺼진 바닥에 잡혀 앞으로 던져진다 */
    x_caught: s => {
      const x = new Sf(0.95, s);
      whoosh(x, 0, 1.8, 0.8 * of3(s), 0.55);
      return soil(x, 0, 0.3, 0.6, 22).room(0.16, 0.5).done(0.06);
    },
    /* 갑옷이 무릎을 꿇는다: 쇳조각이 와르르 주저앉는다 */
    x_kneel: s => {
      const x = new Sf(1.7, s),
        k = of3(s);
      for (let i = 0, t = 0; i < 12; i++) {
        clang(x, t, (i === 4 ? 1.1 : 0.6) * (1 - i / 16), (0.85 + x.r() * 0.7) * k, 0.035 + x.r() * 0.03);
        t += 0.05 + x.r() * 0.075;
      }
      slam(x, 0.36, 1, 0.65 * k);
      chain(x, 0.1, 0.7, 0.8 * k, 20, 1);
      return stones(x, 0.4, 0.5, 10, 0.5, 0.9 * k).drive(1.2).room(0.26, 1).done(0.12);
    },
    /* 성문을 나서자 등 뒤에서 성이 내려앉는다 */
    x_gate: s => {
      const x = new Sf(3, s),
        k = of3(s);
      boom(x, 0.03, 2.2, 0.6);
      thunder(x, 0.02, 1.1, 2.2);
      rubble(x, 0.2, 0.4, 0.55 * k, 1.4);
      for (const [t, v, q] of [[0.5, 0.3, 0.9], [0.86, 0.25, 1.1], [1.3, 0.2, 1]]) clang(x, t, v, q * k, 0.05);
      return soil(x, 0.1, 2, 0.6, 130).room(0.32, 1.5).done(0.3);
    },
    /* ── 창과 단추 ── */
    /* 단추: 나무를 톡 */
    w_tap: s => clack(new Sf(0.09, s), 0, 0.7, 1.5 * of3(s)).done(0.01),
    /* 켬과 끔: 찰칵(끌 때는 낮게 튼다) */
    w_on: s => latch(new Sf(0.14, s), 0, 0.8, 0.9).room(0.05, 0.1).done(0.02),
    /* 레벨업: 책장이 넘어가고 오르골 세 음 */
    w_level: (s, big, key) => {
      const N = tune(key),
        x = new Sf(1.2, s);
      paper(x, 0, 0.17, 0.8, 1.1, 26);
      strum(x, 0.06, [N.D4, N.A4], 0.02, 0.28, 0.5);
      box(x, 0.06, N.D5, 0.6);
      box(x, 0.15, N.A5, 0.6);
      return box(x, 0.24, N.D6, 0.6).room(0.22, 0.7).done(0.1);
    },
    /* 카드를 고름 */
    w_pick: (s, big, key) => {
      const N = tune(key),
        x = new Sf(0.55, s);
      paper(x, 0, 0.09, 0.6, 1.2, 30);
      clack(x, 0.045, 0.6, 0.85);
      return chime(chime(x, 0.05, N.D6, 0.4, 0.16), 0.05, N.A6, 0.22, 0.14).room(0.14, 0.35).done(0.04);
    },
    /* 카드 섞기: 차르르륵 */
    w_shuffle: s => {
      const x = new Sf(0.7, s);
      let t = 0.005;
      for (let i = 0; t < 0.36; i++) {
        x.noise({at: t, d: 0.05, e: env(0.002, 0.0029, 0.0021 * (0.7 + x.r() * 0.6)), f: 1991 * (0.8 + x.r() * 0.4), q: 2.4, v: (0.5 + x.r() * 0.6) * (1 - (0.267 * t) / 0.36)}).noise({at: t, d: 0.03, e: env(0.002, 0.0015, 0.0013), type: 'hp', f: 3434, q: 0.7, v: 0.22 * (0.5 + x.r() * 0.5)});
        t += 0.0186 * Math.pow(1.011, i) * (0.8 + x.r() * 0.4);
      }
      return clack(paper(x, 0.37, 0.16, 0.75, 1.1, 26), 0.49, 0.4, 1.1).room(0.14, 0.27).done(0.03);
    },
    /* 봉인: 종이를 찢고 도장을 쾅 */
    w_ban: s => gavel(tear(new Sf(0.9, s), 0, 0.36, 1), 0.44, 0.55, 0.9).room(0.18, 0.45).done(0.04),
    /* 전직 창: 장막이 오른다 */
    w_adv: (s, big, key) => {
      const N = tune(key),
        x = new Sf(1.9, s);
      organ(x, 0, [N.D3, N.A3, N.D4, N.F4], 1.4, 0.2);
      brass(x, 0.05, N.D4, 1.1, 0.35, {a: 0.25, r: 0.5});
      cymbal(x, 0.05, 0.14, 0.5);
      return strum(x, 0.12, [N.D5, N.A5, N.D6], 0.05, 0.4, 0.5).room(0.3, 1).done(0.14);
    },
    /* 전직함: 옷자락이 펄럭, 나팔이 울린다. 큰 것은 마지막 전직 */
    w_calling: (s, big, key) => {
      const N = tune(key),
        x = new Sf(big ? 3 : 2.4, s),
        h = big ? 1.5 : 1.05;
      whoosh(x, 0, 0.7, 0.7, 0.4);
      flap(x, 0.1, 0.5, 0.8);
      brass(x, 0.16, N.D4, 0.13, 0.5);
      brass(x, 0.31, N.A4, 0.13, 0.5);
      for (const [f, v] of [[N.D5, 0.6], [N.A4, 0.45], [N.D4, 0.45], [N.F5, 0.32]]) brass(x, 0.47, f, h, v, {r: 0.45});
      cymbal(x, 0.47, 0.5, 0.45);
      slam(x, 0.47, 0.5, 1);
      bell(x, 0.48, N.D5, 0.3, 0.6);
      if (big) {
        organ(x, 0.47, [N.D3, N.A3, N.D4, N.A4], 1.8, 0.16);
        bell(x, 1.1, N.A4, 0.3, 0.8);
      }
      return x.room(0.28, 1).done(0.16);
    },
    /* 오의를 깨침: 안에서 빛이 솟는다. 큰 것은 궁극 오의 */
    w_awake: (s, big, key) => {
      const N = tune(key),
        x = new Sf(big ? 2.4 : 1.8, s);
      rise(x, 0, 0.5, 0.8);
      strum(x, 0.48, [N.D4, N.A4, N.D5, N.G5, N.A5, N.D6, N.E6], 0.02, 0.5, 0.7);
      cymbal(x, 0.48, big ? 0.4 : 0.2, 0.4);
      if (big) organ(x, 0.48, [N.D4, N.A4, N.D5], 1.5, 0.18), slam(x, 0.48, 0.6, 0.9);
      return x.room(0.3, 1).done(0.14);
    },
    /* 별자리 축복: 별들이 하나씩 켜진다 */
    w_bless: (s, big, key) => {
      const N = tune(key),
        x = new Sf(1.9, s),
        L = [N.D6, N.A6, N.F6, N.C7, N.A6, N.D7];
      organ(x, 0, [N.D4, N.A4], 1.5, 0.12);
      L.forEach((f, i) => bead(x, 0.04 + i * 0.13 + x.r() * 0.03, f, 0.5));
      return strum(x, 0.05, [N.D5, N.A5], 0.08, 0.36, 0.7).room(0.36, 1.1).done(0.14);
    },
    /* 펫: 발톱이 자박자박, 컹 · 야옹 · 부엉 */
    w_pet: s => {
      const x = new Sf(2, s);
      for (let i = 0; i < 4; i++) clack(x, i * 0.075, 0.25, 1.9 + (i % 2) * 0.2);
      mouth(x, BIGDOG, 0.34, 0.7, 1.5, s);
      mouth(x, MEOW, 0.62, 0.6, 1.15, s);
      return hoot(x, 1.28, 0.5, 0.3, 1.2).room(0.18, 0.6).done(0.1);
    },
    /* 보물상자: 걸쇠, 삐걱, 반짝 */
    w_chest: (s, big, key) => {
      const N = tune(key),
        x = new Sf(1.9, s);
      latch(x, 0, 0.8);
      latch(x, 0.09, 0.6, 0.86);
      creak(x, 0.16, 0.42, 0.55);
      slam(x, 0.56, 0.32, 1.2);
      coins(x, 0.6, 0.55, 11, 0.45);
      return strum(x, 0.58, [N.D4, N.A4, N.D5, N.F5, N.A5, N.D6], 0.03, 0.5, 0.6).room(0.24, 0.8).done(0.12);
    },
    /* 진화: 솟구쳐 터진다 */
    w_evolve: (s, big, key) => {
      const N = tune(key),
        x = new Sf(2.3, s);
      latch(x, 0, 0.5);
      rise(x, 0, 0.62, 1);
      cymbal(x, 0.6, 0.5, 0.4);
      for (const [f, v] of [[N.D4, 0.5], [N.A4, 0.45], [N.D5, 0.42], [N.F5, 0.3]]) brass(x, 0.6, f, 0.95, v, {r: 0.4});
      slam(x, 0.6, 0.6, 1);
      return strum(x, 0.62, [N.D4, N.A4, N.D5, N.F5, N.A5], 0.026, 0.4, 0.7).room(0.28, 1).done(0.16);
    },
    /* 합공: 두 음이 하나로 모여 쾅 */
    w_fuse: (s, big, key) => {
      const N = tune(key),
        x = new Sf(2.5, s),
        e = t => (t < 0.68 ? (t / 0.68) ** 1.5 : Math.max(0, (0.72 - t) / 0.04));
      x.tone({d: 0.72, e, f: path([[0, N.D4], [0.7, N.A4]]), wave: 'tri', v: 0.4}).tone({d: 0.72, e, f: path([[0, N.F5], [0.7, N.A4]]), wave: 'tri', v: 0.4});
      rise(x, 0, 0.72, 0.5, 700, 3000);
      clang(x, 0.7, 0.9, 0.7, 0.2);
      slam(x, 0.7, 0.9, 0.8);
      thunder(x, 0.72, 0.4, 1.3);
      for (const [f, v] of [[N.D4, 0.4], [N.A4, 0.4], [N.D5, 0.34]]) brass(x, 0.7, f, 1.1, v, {r: 0.5});
      return x.drive(1.2).room(0.26, 0.9).done(0.16);
    },
    /* 인장을 새김: 달군 쇠가 치익 */
    w_seal: s => vent(gavel(new Sf(1.1, s), 0, 0.6, 1.1 * of3(s)), 0.03, 0.85, 0.7, 0.8).room(0.14, 0.4).done(0.05),
    /* 담금질: 망치 셋, 물에 치이익 */
    w_temper: s => {
      const x = new Sf(1.7, s);
      anvil(x, 0, 0.9, 1.02);
      anvil(x, 0.24, 0.8, 0.96);
      anvil(x, 0.42, 1, 1.05);
      return vent(x, 0.62, 0.95, 0.5, 0.8).room(0.2, 0.6).done(0.08);
    },
    /* 요정의 짐: 키득키득 */
    w_fairy: s => laugh(new Sf(1.3, s), 0, 1, 1, 6, s).room(0.2, 0.6).done(0.1),
    /* 이야기: 책장을 넘긴다 */
    w_scene: s => {
      const x = new Sf(0.7, s);
      paper(x, 0, 0.3, 1, 0.85 * of3(s), 20);
      return x.noise({at: 0.26, d: 0.1, e: env(0.002, 0.006, 0.016), type: 'lp', f: 1800, q: 0.8, v: 1}).room(0.12, 0.3).done(0.04);
    },
    /* 선술집: 문이 열리고 잔이 부딪히고 웅성거림 */
    w_tavern: s => {
      const x = new Sf(2, s);
      creak(x, 0, 0.3, 0.4);
      chat(x, 0.12, 1.6, 0.8, 5);
      for (const [at, k] of [[0.34, 1.3], [0.38, 1.42], [0.96, 1.18]]) dish(x, at, 0.45, k);
      return x.room(0.28, 1).done(0.1);
    },
    /* 삼: 동전을 나무 탁자에 */
    w_buy: s => {
      const x = new Sf(0.7, s);
      clack(x, 0, 0.6, 0.8);
      return coins(x, 0.01, 0.22, 6, 0.9).room(0.12, 0.35).done(0.04);
    },
    /* 바꿈: 내려놓고 집어 든다 */
    w_swap: s => {
      const x = new Sf(0.7, s);
      clack(x, 0, 0.9, 0.7);
      swish(x, 0.1, 0.5, 0.9, 0.18);
      clang(x, 0.26, 0.6, 1.3, 0.08);
      return latch(x, 0.27, 0.6).room(0.12, 0.35).done(0.04);
    },
    /* 말을 걺: 찻잔을 내려놓는다 */
    w_talk: s => dish(dish(new Sf(0.4, s), 0, 0.7, 1.25 * of3(s)), 0.05, 0.4, 1.5 * of3(s)).room(0.12, 0.3).done(0.03),
    /* 브랜디를 건넴: 마개가 퐁, 쪼르륵 */
    w_gift: s => bubbles(cork(new Sf(1, s), 0, 0.9), 0.16, 0.6, 24, 0.5, 560).noise({at: 0.14, d: 0.64, e: hump(0.64, 0.8), f: 1300, q: 1.4, v: 0.35}).room(0.14, 0.4).done(0.05),
    /* 과업을 이룸: 휘장을 단다 */
    w_medal: (s, big, key) => {
      const N = tune(key),
        x = new Sf(1.1, s);
      flap(x, 0, 0.5, 1.2);
      latch(x, 0.05, 0.8, 1.1);
      return strum(x, 0.07, [N.D4, N.A4, N.D5, N.F5, N.A5], 0.022, 0.46, 0.5).room(0.2, 0.6).done(0.08);
    },
    /* 막 의뢰 완료: 도장을 찍고 삯을 받는다 */
    w_quest: (s, big, key) => {
      const N = tune(key),
        x = new Sf(1.5, s);
      paper(x, 0, 0.12, 0.7, 1.1, 30);
      gavel(x, 0.12, 0.8, 1);
      coins(x, 0.3, 0.34, 8, 0.5);
      return strum(x, 0.3, [N.D4, N.A4, N.D5, N.F5, N.A5], 0.024, 0.5, 0.6).room(0.2, 0.6).done(0.1);
    },
    /* 별점이 끝남: 수정 구슬이 웅 */
    w_star: (s, big, key) => {
      const N = tune(key),
        x = new Sf(1.5, s);
      for (const [f, v] of [[N.D4, 0.28], [N.D4 * 1.008, 0.24], [N.A4, 0.4], [N.A4 * 1.006, 0.32], [N.D5 * 1.003, 0.26]]) x.tone({d: 1.2, e: hump(1.2, 0.6), f, v});
      x.noise({d: 1.2, e: hump(1.2, 0.6), f: N.A5, q: 9, v: 1.1});
      return glass(x, 0.3, 0.2, 1.5, 1, 3, 0.3).room(0.34, 1).done(0.12);
    },
    /* 괴이를 밝힘: 유리잔이 스산하게 운다 */
    w_anom: (s, big, key) => {
      const N = tune(key),
        x = new Sf(1.8, s);
      paper(x, 0, 0.16, 0.6, 1, 30);
      for (const [f, at] of [[N.As4, 0], [N.A4, 0.45]]) for (const [k, v] of [[1, 0.4], [1.013, 0.34], [2.02, 0.12]]) x.tone({at, d: 1.05, e: hump(1.05, 0.6), f: f * k, v});
      return moan(x, 0.2, 0.5, 0.85, 1.2).room(0.36, 1.1).done(0.14);
    },
    /* 쓰러짐: 낮은 종, 마지막 숨, 무릎이 꺾인다 */
    w_lose: (s, big, key) => {
      const N = tune(key),
        x = new Sf(2.8, s);
      slam(x, 0.02, 0.5, 0.8);
      flap(x, 0.05, 0.6, 0.6, 0.2);
      bell(x, 0.3, N.D4, 0.9, 1.1);
      breath(x, 0.34, 0.9, 0.5);
      return strum(x, 0.34, [N.D4, N.F4, N.A4], 0.05, 0.4, 0.9).room(0.34, 1.2).done(0.2);
    },
    /* 이김: 새벽의 나팔과 풍금, 종 */
    w_win: (s, big, key) => {
      const N = tune(key),
        x = new Sf(3, s);
      for (const [f, at, d] of [[N.D4, 0, 0.16], [N.F4, 0.18, 0.16], [N.A4, 0.36, 0.16]]) brass(x, at, f, d, 0.5);
      for (const [f, v] of [[N.D5, 0.55], [N.A4, 0.45], [N.F4, 0.4], [N.D4, 0.4]]) brass(x, 0.56, f, 1.6, v, {r: 0.6});
      organ(x, 0.56, [N.D3, N.A3, N.D4, N.F4], 1.9, 0.18);
      cymbal(x, 0.56, 0.5, 0.5);
      bell(x, 0.57, N.D5, 0.35, 0.8);
      bell(x, 1.2, N.A4, 0.3, 0.9);
      return strum(x, 0.58, [N.D5, N.F5, N.A5, N.D6], 0.03, 0.4, 0.8).room(0.3, 1.1).done(0.2);
    }
  };
}
