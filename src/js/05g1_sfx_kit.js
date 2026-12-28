/* ======================= v0.60 효과음 — 함께 쓰는 연장 =======================
   설계: docs/superpowers/specs/2026-12-25-skill-boss-sounds-design.md
   기술(05g2)과 괴물(05g3)의 요리법이 나눠 쓰는 악기와 물건. 05f·05g처럼 글째로 배경 일꾼에게 넘어간다 → 바깥의 이름을 쓰지 않는다.
   받는 것: M = sfxMaker(), B = sfxBook(M). 연장은 모두 (판 x, 때 at, …, 크기 v)로 부르고 x를 돌려준다 */
function sfxKit(M, B) {
  'use strict';
  const {SR, TAU, env, hump, path, Sf} = M,
    {hits, strokes, bell, T} = B.kit;
  /* a초에 오르고 r초에 내리는 평평한 크기 */
  const flat = (d, a, r) => t => (t <= 0 || t >= d ? 0 : Math.min(1, t / a, (d - t) / r));
  /* 아래 표의 값은 소리 판별 모델(작업실에서만 씀)이 그 물건으로 알아들을 때까지 맞춘 것이다. 손으로 고치지 않는다 */
  const HORN = {det: 0.00146, a: 0.04567, r: 0.278, ba: 1.205, cut: 7.094, br: 0.771, q: 1.486, pw: 0.225, jit: 0.00234, vib: 0.00841, from: 0.908, ff: 744.7, fq: 1.218, fv: 0.57},
    HOOF = {beat: 0.468, hg: 0.02062, hv: 0.317, o2: 0.271, o3: 0.481, v2: 0.822, k2: 1.066, k3: 0.933, sw: 0.02188, f: 1008.3, gl: 0.952, cl: 0.845, r2: 1.589, a2: 0.21, r3: 3.482, a3: 0.8, tau: 0.00421, nf: 1440.2, nq: 1.085, nv: 1.21, nt: 0.00821, h: 0.0015},
    PEA = {f: 2665.9, dev: 0.04602, rate: 31, am: 0.95, ph: 3.003, k2: 2.022, v2: 0.15, q: 10.9, nz: 0.19, hi: 0.463, a: 0.02684, r: 0.07895},
    GAVEL = {f: 336.6, r2: 2.215, a2: 0.833, r3: 2.9, a3: 0.27, r4: 4.989, a4: 0.179, tau: 0.019, nf: 1918.5, h: 0.00073, nt: 0.00608, nv: 0.822, lt: 0.00878, lf: 185.2, lo: 0.614},
    MOAN = {d: 0.626, f0: 535.7, f1: 602.4, f2: 353.1, pk: 0.334, vib: 0.03465, vf: 5.886, de: 1.116, tv: 0.14, nq: 6.978, nv: 2.178, n2: 2.231, nv2: 0.554, hi: 0.15, am: 11.7, ad: 0.361, hk: 0.904},
    MEOW = {d: 0.696, f0: 766.5, r0: 0.885, rm: 0.943, r1: 0.792, br: 0.144, rough: 0, rf: 52.8, F1a: 800, F1b: 838.4, F1c: 694.1, F2a: 2685.5, F2b: 1698.8, F2c: 1131.2, F3: 3257.5, hp: 301.8, tp: 0.152, jit: 0.01743, oq: 0.306, pw: 2.096, at: 0.08824, hold: 0.478, rel: 0.132, m1: 0.45, m2: 0.601, Q1: 5.094, Q2: 6.34, A2: 1.015, Q3: 5.413, A3: 0.195, dry: 0.142, drv: 1.08, room: 0.138},
    BIGDOG = {d: 0.227, f0: 297.4, r0: 0.603, rm: 0.87, r1: 0.417, br: 0.181, rough: 0.901, rf: 75.2, F1a: 679.5, F1b: 925.5, F1c: 677.6, F2a: 1688.3, F2b: 1461.5, F2c: 1247.9, F3: 3566.9, hp: 317.1, tp: 0.353, jit: 0.00886, oq: 0.392, pw: 1.206, at: 0.02464, hold: 0.286, rel: 0.218, m1: 0.284, m2: 0.658, Q1: 5.559, Q2: 7.822, A2: 1.032, Q3: 7.463, A3: 0.9, dry: 0.08218, drv: 1.12, room: 0.216},
    GROWL = {d: 0.586, f0: 147.4, r0: 0.788, rm: 1.136, r1: 0.745, br: 0.137, rough: 0.895, rf: 22.4, F1a: 571.7, F1b: 791.6, F1c: 412.3, F2a: 1251.1, F2b: 1259.1, F2c: 1128.6, F3: 3304.7, hp: 167.3, tp: 0.2, jit: 0.03145, oq: 0.512, pw: 1.966, at: 0.108, hold: 0.682, rel: 0.205, m1: 0.281, m2: 0.51, Q1: 3.366, Q2: 6.943, A2: 1.039, Q3: 7.62, A3: 0.531, dry: 0.243, drv: 1.356, room: 0.115},
    HOWL = {d: 1.435, f0: 778.4, r0: 0.773, rm: 0.928, r1: 0.762, br: 0.03106, rough: 0.229, rf: 34.6, vib: 0.01133, vf: 5.081, F1a: 453.9, F1b: 802, F1c: 493.2, F2a: 1259.7, F2b: 1042.3, F2c: 1161.1, F3: 2477.4, hp: 327, tp: 0.204, jit: 0.00875, oq: 0.499, pw: 2.11, at: 0.08833, hold: 0.575, rel: 0.123, m1: 0.292, m2: 0.551, Q1: 3.813, Q2: 7.106, A2: 1.098, Q3: 5.696, A3: 0.261, dry: 0.144, drv: 1.048, room: 0.18},
    WHINNY = {d: 1.078, f0: 1634.9, r0: 0.956, rm: 0.666, r1: 0.576, br: 0.211, rough: 0.452, rf: 31.7, vib: 0.06672, vf: 8.201, F1a: 1162.4, F1b: 849.5, F1c: 660.6, F2a: 3774.4, F2b: 2719.7, F2c: 2058.3, F3: 3568, hp: 533.2, tp: 0.336, jit: 0.02474, oq: 0.341, pw: 1.788, at: 0.04176, hold: 0.768, rel: 0.185, m1: 0.276, m2: 0.51, Q1: 4.572, Q2: 4.535, A2: 1.078, Q3: 4.324, A3: 0.228, dry: 0.07058, drv: 1.626, room: 0.07318},
    SQUAWK = {d: 0.71, f0: 624.2, r0: 0.928, rm: 0.946, r1: 0.54, br: 0.591, rough: 0.239, rf: 67.7, vib: 0.01959, vf: 8.541, F1a: 1528.9, F1b: 1659.8, F1c: 1963.1, F2a: 3549.5, F2b: 3438.4, F2c: 1986.8, F3: 4555.2, hp: 1050.9, tp: 0.374, jit: 0.03575, oq: 0.351, pw: 1.187, at: 0.02173, hold: 0.541, rel: 0.117, m1: 0.244, m2: 0.511, Q1: 4.462, Q2: 6.666, A2: 0.513, Q3: 7.198, A3: 0.505, dry: 0.163, drv: 1.282, room: 0.117},
    SCREAM = {d: 0.771, f0: 1308.1, r0: 0.926, rm: 0.959, r1: 0.602, br: 0.178, rough: 0.956, rf: 63.7, vib: 0.01524, vf: 15.7, F1a: 1957.2, F1b: 2162.4, F1c: 2372.7, F2a: 4510.5, F2b: 3113.2, F2c: 3606.1, F3: 5066.1, hp: 1136.1, tp: 0.251, jit: 0.00701, oq: 0.402, pw: 1.48, at: 0.03345, hold: 0.781, rel: 0.256, m1: 0.226, m2: 0.607, Q1: 6.16, Q2: 5.458, A2: 0.677, Q3: 5.455, A3: 0.223, dry: 0.09199, drv: 1.135, room: 0.102},
    CRY = {d: 0.797, f0: 382.6, r0: 1.013, rm: 1.301, r1: 0.816, br: 0.15, rough: 0.283, rf: 36.3, vib: 0.02698, vf: 6.755, F1a: 908, F1b: 1052.6, F1c: 1334.6, F2a: 1934.2, F2b: 2282.9, F2c: 2632.2, F3: 4957.4, hp: 565.7, tp: 0.385, jit: 0.00761, oq: 0.13, pw: 1.788, at: 0.142, hold: 0.724, rel: 0.264, m1: 0.316, m2: 0.606, Q1: 7.963, Q2: 5.758, A2: 0.731, Q3: 7.333, A3: 0.614, dry: 0.06048, drv: 1.063, room: 0.08002},
    GROAN = {d: 1.081, f0: 95.1, r0: 0.873, rm: 0.881, r1: 0.579, br: 0.162, rough: 0.08118, rf: 24.2, vib: 0.03, vf: 4.36, F1a: 467.1, F1b: 459.2, F1c: 415.9, F2a: 1092.9, F2b: 1227.5, F2c: 1032.5, F3: 2750.7, hp: 206.1, tp: 0.201, jit: 0.01914, oq: 0.5, pw: 1.704, at: 0.166, hold: 0.656, rel: 0.256, m1: 0.237, m2: 0.524, Q1: 5.028, Q2: 7.232, A2: 1.023, Q3: 7.793, A3: 0.316, dry: 0.05288, drv: 1.323, room: 0.0904},
    BOAR = {d: 0.221, f0: 116.5, r0: 0.759, rm: 1.2, r1: 0.868, br: 0.443, rough: 0.989, rf: 56.8, F1a: 380, F1b: 441, F1c: 339, F2a: 1398, F2b: 1341, F2c: 1137.5, F3: 3340.6, hp: 169.4, tp: 0.446, jit: 0.01176, oq: 0.545, pw: 1.426, at: 0.0294, hold: 0.615, rel: 0.167, m1: 0.304, m2: 0.558, Q1: 3.887, Q2: 5.65, A2: 1.03, Q3: 5.674, A3: 0.658, dry: 0.0473, drv: 1.304, room: 0.138},
    SQUEAL = {d: 0.671, f0: 1152.2, r0: 0.839, rm: 1.126, r1: 0.61, br: 0.419, rough: 0.849, rf: 53.9, vib: 0.02151, vf: 21.7, F1a: 1437.2, F1b: 1004, F1c: 1012.3, F2a: 3044.6, F2b: 2650.4, F2c: 2727.3, F3: 4029.9, hp: 513.5, tp: 0.351, jit: 0.02842, oq: 0.409, pw: 1.079, at: 0.03925, hold: 0.44, rel: 0.267, m1: 0.286, m2: 0.708, Q1: 3.209, Q2: 6.011, A2: 0.469, Q3: 7.37, A3: 0.734, dry: 0.111, drv: 1.829, room: 0.06983},
    LAUGH = {gap: 0.143, gg: 0.05418, d: 0.155, kd: 0.936, vd: 0.839, f0: 420, r0: 1.119, rm: 0.983, r1: 0.686, br: 0.145, rough: 0.163, rf: 58.3, h1: 1201, hv: 1.247, F1: 754.9, F2: 1839.9, F3: 3428, hp: 300, jit: 0.01191, oq: 0.394, pw: 1.282, at: 0.02048, hold: 0.708, rel: 0.227, Q1: 3.298, Q2: 7.103, A2: 0.563, Q3: 7.628, A3: 0.511, dry: 0.0567, drv: 1.416},
    LOWLAUGH = {gap: 0.218, gg: 0.01661, d: 0.121, kd: 0.911, vd: 0.854, f0: 163.9, r0: 1.096, rm: 0.964, r1: 0.654, br: 0.332, rough: 0.403, rf: 52.2, h1: 615.9, hv: 0.35, F1: 700.5, F2: 1221.7, F3: 2725.9, hp: 220, jit: 0.04032, oq: 0.358, pw: 1.021, at: 0.07623, hold: 0.8, rel: 0.236, Q1: 4.083, Q2: 4.967, A2: 0.584, Q3: 6.37, A3: 0.626, dry: 0.04151, drv: 1.658},
    LADY = {d: 1.434, f0: 331.9, r0: 0.897, rm: 1.031, r1: 0.812, br: 0.07258, rough: 0.02268, rf: 29.1, vib: 0.02725, vf: 5.596, F1a: 401.9, F1b: 489.4, F1c: 388.1, F2a: 1500, F2b: 900, F2c: 1319.3, F3: 3189.7, hp: 180, tp: 0.425, jit: 0.00374, oq: 0.569, pw: 1.24, at: 0.192, hold: 0.745, rel: 0.172, m1: 0.243, m2: 0.523, Q1: 4.31, Q2: 6.756, A2: 0.653, Q3: 7.947, A3: 0.428, dry: 0.113, drv: 1.113, room: 0.198},
    TICK = {f: 1403.8, r2: 2.092, a2: 0.726, r3: 2.795, a3: 0.765, r4: 5.058, a4: 0.156, tau: 0.00205, nf: 1618.2, nq: 0.925, nv: 0.243, nt: 0.00261},
    CAMERA = {gap: 0.07323, k2: 1.121, v2: 1.013, f: 1476.2, r2: 1.809, a2: 0.906, r3: 2.407, a3: 0.757, tau: 0.00443, nf: 3033.9, nq: 0.742, nv: 0.955, nt: 0.00575, hi: 0.06332, sf: 1621.3, sv: 0.55},
    GUN = {cf: 1376.9, cv: 1.055, t1: 0.01371, f1: 5043.8, f2: 700, t2: 0.01, mf: 1231.9, mv: 2.082, t3: 0.01159, hf: 3457.8, hv: 1.4, lt: 0.01871, tt: 0.134, tf: 1225.4, tv: 0.629},
    KNOCK = {f: 430.6, r2: 1.949, a2: 0.614, r3: 2.784, a3: 0.381, r4: 5.229, a4: 0.101, tau: 0.00574, nf: 1388.1, nq: 1.792, nv: 0.314, nt: 0.005, lt: 0.00672, lf: 164.8, lo: 1.176},
    SHOVEL = {f: 708.5, r2: 1.722, r3: 2.395, a3: 0.811, r4: 3.669, a4: 0.485, r5: 7, a5: 0.127, tau: 0.06843, nt: 0.00767, nf: 2392.4, nv: 1.322},
    WHOOSH = {d: 0.296, hk: 1.324, pk: 0.357, f0: 694.4, f1: 3800, f2: 1425.8, q: 0.887, hf: 3943.1, hi: 0.103, bf: 476.5, bo: 0.603},
    CLAP = {f: 1465.3, a: 0.00147, nt: 0.01065, q: 2.482, bf: 1189.6, bg: 0.275},
    PATTER = {f: 1990.1, a: 0.002, nt: 0.00703, q: 1.565, mp: 0.616, mf: 0.585, mt: 0.00619, mv: 0.616},
    SPRAY = {a: 0.03483, h: 0.591, t: 0.262, f0: 4401.8, f1: 5608.5, q: 1.34, v1: 1.098, m0: 2014.7, m1: 2903.2, mq: 2.955, v2: 0.962},
    CATHISS = {a: 0.16, h: 0.276, t: 0.104, f0: 4348.8, f1: 5414.2, q: 1.561, v1: 0.354, m0: 4305.2, m1: 4028.2, mq: 5, v2: 1.481},
    HOOT = {f: 330, g0: 0.816, g1: 0.8, a: 0.01876, h2: 0.169, h3: 0.03274, nz: 0.24, q: 9.589, vib: 0.00283, vf: 7.481};
  /* ── 악기 ── */
  /* 놋쇠 나팔: 살짝 어긋난 두 관, 세게 불수록 밝아진다 */
  const brass = (x, at, f, d, v, o) => {
      const p = {...HORN, ...o},
        e = flat(d, p.a, Math.min(p.r, d * 0.45)),
        y = new Sf(d + 0.02, 1 + Math.floor(x.r() * 1e6));
      for (const k of [1 - p.det, 1 + p.det]) {
        let ph = x.r(),
          j = 0;
        const F = path([[0, f * p.from], [p.a * p.ba, f], [d, f]]);
        y.noise({
          d,
          e,
          type: 'lp',
          f: t => f * (1.2 + p.cut * Math.pow(e(t), p.br)),
          q: p.q,
          v: 0.5,
          src: (t, i) => {
            if (!(i & 63)) j += ((x.r() - 0.5) * p.jit - j) * 0.3;
            ph += (F(t) * k * (1 + j + p.vib * Math.sin(TAU * 5.3 * t) * Math.min(1, t * 3))) / SR;
            ph -= ph | 0;
            return ph < p.pw ? Math.sin((Math.PI * ph) / p.pw) * 2 - p.pw * 1.27 : -p.pw * 1.27;
          }
        });
      }
      const z = y.b.slice();
      y.noise({d, e: () => 1, f: p.ff, q: p.fq, v: p.fv, src: (t, i) => z[i]});
      return x.add(y.b, {at, v});
    },
    /* 풍금 · 합창처럼 겹친 음 */
    organ = (x, at, fs, d, v) => {
      for (const f of fs) for (const [k, a] of [[1, 1], [2, 0.6], [3, 0.35], [4, 0.28], [6, 0.12], [8, 0.1]]) x.tone({at, d, e: flat(d, 0.05, d * 0.35), f: f * k * (1 + (x.r() - 0.5) * 0.003), v: v * a});
      return x;
    },
    /* 맑은 종 · 유리종 */
    chime = (x, at, f, v, tau = 0.25) => x.modes({at, L: [[f * 0.998, 0.6, tau], [f * 1.0024, 0.45, tau * 0.9], [f * 2, 0.12, tau * 0.5], [f * 2.996, 0.36, tau * 0.45], [f * 4.72, 0.16, tau * 0.22]], v, soft: 0.0016}),
    /* 튕긴 줄 */
    pluck = (x, at, f, v, tau = 0.3) => x.modes({at, L: [[f, 1, tau], [f * 2.003, 0.55, tau * 0.6], [f * 3.01, 0.34, tau * 0.42], [f * 4.03, 0.2, tau * 0.3], [f * 5.06, 0.12, tau * 0.2]], v, soft: 0.0012}).noise({at, d: 0.02, e: env(0.0004, 0.0006, 0.003), f: f * 3, q: 0.8, v: v * 0.4}),
    /* 하프: 손끝으로 훑는 줄 */
    harp = (x, at, f, v, tau = 0.5) => x.modes({at, L: [[f, 1, tau], [f * 2.002, 0.65, tau * 0.9], [f * 3.006, 0.03, tau * 0.38], [f * 4.012, 0.31, tau * 0.26], [f * 5.02, 0.19, tau * 0.19]], v: v * 0.6, soft: 0.0047}).noise({at, d: 0.03, e: env(0.0005, 0.001, 0.0049), f: f * 2.49, q: 1, v: v * 0.2}),
    /* 손풍금: 살짝 어긋난 떨림판 */
    reed = (x, at, fs, d, v) => {
      const y = new Sf(d + 0.02, 5 + Math.floor(x.r() * 1e6)),
        e = flat(d, 0.02, d * 0.4);
      for (const f of fs) for (const k of [0.994, 1, 1.006]) y.tone({d, e, f: f * k, wave: 'saw', v: 0.3});
      const z = y.b.slice();
      y.b.fill(0);
      y.noise({d, e: () => 1, type: 'lp', f: 2600, q: 0.8, v: 1, src: (t, i) => z[i]}).noise({d, e: () => 1, f: 1100, q: 1.3, v: 0.5, src: (t, i) => z[i]});
      return x.add(y.b, {at, v});
    },
    /* 오르골 */
    box = (x, at, f, v) => x.modes({at, L: [[f, 1, 0.34], [f * 2.76, 0.32, 0.12], [f * 5.4, 0.22, 0.05], [f * 8.9, 0.1, 0.02]], v, soft: 0.001}).noise({at, d: 0.012, e: env(0.0003, 0.0004, 0.0016), type: 'hp', f: 3000, q: 0.7, v: v * 0.3}),
    /* 심벌즈 */
    cymbal = (x, at, v, tau = 0.35) => {
      for (let i = 0; i < 14; i++) x.modes({at, L: [[(2100 + i * 640) * (0.96 + x.r() * 0.08), 1, tau * (0.5 + x.r() * 0.7)]], v: v * 0.07});
      return x.noise({at, d: tau * 5, e: env(0.001, 0.01, tau * 0.8), type: 'hp', f: 3400, q: 0.7, v: v * 0.6}).noise({at, d: 0.05, e: env(0.0004, 0.002, 0.012), f: 2600, q: 0.7, v: v * 0.9});
    },
    /* 증기 기적: 세 관이 함께 운다 */
    steam = (x, at, f, d, v) => {
      const e = flat(d, 0.04, 0.12);
      for (const [k, a] of [[1, 1], [1.26, 0.8], [1.5, 0.7], [2.01, 0.3]]) x.tone({at, d, e, f: path([[0, f * k * 0.88], [0.07, f * k], [d * 0.8, f * k], [d, f * k * 0.9]]), vib: 0.004, vf: 9, v: v * a * 0.5, wave: 'tri'});
      return x.noise({at, d, e, type: 'hp', f: 2400, q: 0.7, v: v * 0.45}).noise({at, d, e, f: f * 1.3, q: 3, v: v * 1.1});
    },
    /* 호루라기: 안의 구슬이 떨어 삐리리릭 */
    peep = (x, at, d, v) => {
      const p = PEA,
        e = flat(d, p.a, p.r),
        F = t => p.f * (1 + p.dev * Math.sin(TAU * p.rate * t)),
        A = t => 1 - p.am + p.am * (0.5 + 0.5 * Math.sin(TAU * p.rate * t + p.ph));
      return x
        .tone({at, d, e, f: F, v, am: A})
        .tone({at, d, e, f: t => p.k2 * F(t), v: v * p.v2, am: A})
        .noise({at, d, e, f: p.f, q: p.q, v: v * p.nz, src: t => (x.r() * 2 - 1) * A(t)})
        .noise({at, d, e, type: 'hp', f: 3000, q: 0.7, v: v * p.hi});
    };
  /* ── 목청 ── */
  /* 움직이는 입 모양으로 내는 목청. p는 위의 표 */
  const mouth = (x, p, at, v, k = 1, seed = 1) => {
      const d = p.d,
        P = (a, b, c) => path([[0, a], [d * p.m1, b], [d * p.m2, b * 0.5 + c * 0.5], [d, c]]);
      return x.voice({...p, f0: p.f0 * k, F1: P(p.F1a, p.F1b, p.F1c), F2: P(p.F2a, p.F2b, p.F2c)}, {at, v, seed});
    },
    /* 넋의 울음: 바람 속에서 두 목소리가 어긋나 운다 */
    moan = (x, at, v, k = 1, d = MOAN.d) => {
      const p = MOAN,
        e = hump(d, p.hk),
        F = path([[0, p.f0 * k], [d * p.pk, p.f1 * k], [d, p.f2 * k]]),
        A = t => 1 - p.ad + p.ad * (0.5 + 0.5 * Math.sin(TAU * p.am * t));
      return x
        .tone({at, d, e, f: F, vib: p.vib, vf: p.vf, v: p.tv * v, am: A})
        .tone({at, d, e, f: t => F(t) * p.de, vib: p.vib * 1.2, vf: p.vf * 0.87, v: p.tv * 0.7 * v, am: A})
        .noise({at, d, e, f: F, q: p.nq, v: p.nv * v, src: t => (x.r() * 2 - 1) * A(t)})
        .noise({at, d, e, f: t => F(t) * p.n2, q: p.nq * 0.8, v: p.nv2 * v})
        .noise({at, d, e, type: 'hp', f: 3200, q: 0.7, v: p.hi * v});
    },
    /* 숨: in이면 들이쉼(점점 밝고 세게), 아니면 내쉼 */
    breath = (x, at, d, v, inn) => {
      const e = inn ? t => (t <= 0 || t >= d ? 0 : Math.min((t / (d * 0.82)) ** 1.4, (d - t) / (d * 0.18))) : hump(d, 0.55),
        F = inn ? path([[0, 800], [d, 1900]]) : path([[0, 1500], [d, 700]]);
      return x.noise({at, d, e, f: F, q: 2.2, v: 1.5 * v}).noise({at, d, e, f: t => F(t) * 2.3, q: 3, v: 0.9 * v}).noise({at, d, e, type: 'hp', f: 3600, q: 0.7, v: 0.22 * v});
    },
    /* 웃음: n음절이 이어지며 낮아진다. p를 LOWLAUGH로 바꾸면 굵은 웃음 */
    laugh = (x, at, v, k = 1, n = 5, seed = 1, gap = 0, p = LAUGH) => {
      gap = gap || p.gap;
      let t = at,
        q = 1,
        a = v;
      for (let i = 0; i < n; i++) {
        const d = p.d * (0.9 + x.r() * 0.2) * Math.min(1.5, gap / p.gap);
        x.noise({at: t, d: d * 0.45, e: hump(d * 0.45, 0.7), f: p.h1, q: 1.6, v: p.hv * 0.6 * a}).noise({at: t, d: d * 0.45, e: hump(d * 0.45, 0.7), f: p.h1 * 2.2, q: 2, v: p.hv * 0.42 * a});
        x.voice({...p, f0: p.f0 * q * k, tp: 0.3, d, room: 0.05}, {at: t + d * 0.12, v: a, seed: seed * 7 + i});
        t += gap * (1 + i * p.gg);
        q *= p.kd;
        a *= p.vd;
      }
      return x;
    },
    /* 부엉 */
    hoot = (x, at, d, v, k = 1) => {
      const p = HOOT,
        e = flat(d, p.a, d * 0.45),
        F = path([[0, p.f * p.g0 * k], [d * 0.3, p.f * k], [d, p.f * p.g1 * k]]);
      return x
        .tone({at, d, e, f: F, vib: p.vib, vf: p.vf, v})
        .tone({at, d, e, f: t => 2 * F(t), v: v * p.h2})
        .tone({at, d, e, f: t => 3 * F(t), v: v * p.h3})
        .noise({at, d, e, f: F, q: p.q, v: v * p.nz * 3});
    },
    /* 박쥐가 찍찍 */
    squeaks = (x, at, d, n, v) =>
      x.grains(n, r => at + r * d, (t, r) => {
        const f = 4054 * (0.8 + r() * 0.5),
          w = 0.023 * (0.7 + r() * 1.1);
        x.tone({at: t, d: w, e: hump(w, 0.7), f: path([[0, f * 0.78], [w * 0.4, f], [w, f * 0.83]]), wave: 'tri', v: v * (0.5 + r() * 0.5)}).noise({at: t, d: w, e: hump(w, 0.7), f, q: 6, v: v * 0.25});
      }),
    /* 나무가 삐걱: 걸렸다 미끄러지며 운다 */
    creak = (x, at, d, v, k = 1) => {
      const F = path([[0, 520 * k], [d * 0.35, 790 * k], [d * 0.7, 700 * k], [d, 930 * k]]),
        A = t => 0.35 + 0.65 * Math.max(0, Math.sin(TAU * (31 + 26 * (t / d)) * t)) ** 1.5,
        e = flat(d, d * 0.16, d * 0.3),
        y = new Sf(d + 0.02, 3 + Math.floor(x.r() * 1e6));
      let ph = 0,
        j = 0;
      const saw = (t, i) => (i & 31 || (j += ((x.r() - 0.5) * 0.09 - j) * 0.4), (ph += (F(t) * (1 + j)) / SR), (ph -= ph | 0), (2 * ph - 1) * A(t));
      for (const [f, q, g] of [[1050, 6, 1], [1850, 7, 0.9], [3100, 6, 0.55]]) y.noise({d, e, f: f * k, q, v: g, src: saw});
      return x.add(y.b, {at, v: v * 0.8}).noise({at, d, e, f: 1500 * k, q: 1.5, v: 0.25 * v, src: t => (x.r() * 2 - 1) * A(t)});
    },
    /* 용수철이 보잉 */
    boing = (x, at, v, k = 1, d = 0.6) => {
      const F = t => 330 * k * (1 + 0.42 * Math.exp(-t / 0.16) * Math.sin(TAU * 15 * t)) * (1 + 0.5 * Math.min(1, t / d)),
        e = env(0.002, 0.02, d * 0.26);
      for (const [q, a] of [[1, 1], [2, 0.55], [3.02, 0.5], [4.98, 0.3], [7.1, 0.16]]) x.tone({at, d, e, f: t => F(t) * q, v: v * a * 0.6});
      return x.noise({at, d: 0.03, e: env(0.0004, 0.001, 0.005), f: 2300 * k, q: 0.7, v: 0.8 * v});
    };
  /* ── 부딪히고 터지는 것 ── */
  /* 땅을 크게 치는 것 */
  const slam = (x, at, v, k = 1) =>
      x
        .tone({at, d: 0.5, e: env(0.0018, 0.012, 0.09), f: path([[0, 150 * k], [0.05, 80 * k], [0.3, 44]]), v: 1.1 * v})
        .noise({at, d: 0.3, e: env(0.0008, 0.008, 0.045), type: 'lp', f: path([[0, 3000], [0.09, 620]]), q: 0.8, v: 1.5 * v})
        .noise({at, d: 0.12, e: env(0.0005, 0.002, 0.016), f: 1250, q: 0.8, v: 1.2 * v})
        .modes({at, L: [[262 * k, 0.9, 0.04], [438 * k, 0.9, 0.03], [615 * k, 0.8, 0.022], [1040 * k, 0.6, 0.014]], v: 0.5 * v}),
    /* 총 한 발. t는 여운의 길이. 끝에 drive(2~4)로 눌러야 총다워진다 */
    gun = (x, at, v, k = 1, t = 1) => {
      const p = GUN;
      return x
        .noise({at, d: 0.008, e: env(0.0002, 0.0008, 0.0014), type: 'hp', f: p.cf * k, q: 0.7, v: p.cv * v})
        .noise({at, d: 0.3 * t, e: env(0.0004, 0.005, p.t1 * t), type: 'lp', f: path([[0, 9500], [0.03, p.f1 * k], [0.12, p.f2 * k]]), q: 0.75, v: 1.5 * v})
        .noise({at, d: 0.2 * t, e: env(0.0004, 0.004, p.t2 * t), f: p.mf * k, q: 0.7, v: p.mv * v})
        .noise({at, d: 0.12, e: env(0.0004, 0.002, p.t3), f: p.hf * k, q: 0.9, v: p.hv * v})
        .tone({at, d: 0.22 * t, e: env(0.0008, 0.005, p.lt * t), f: path([[0, 230 * k], [0.03, 118 * k], [0.12, 58 * k]]), v: 0.6 * v})
        .noise({at: at + 0.015, d: 0.5 * t, e: env(0.008, 0, p.tt * t), type: 'lp', f: p.tf, q: 0.7, v: p.tv * v});
    },
    /* 나무 망치 */
    gavel = (x, at, v, k = 1) => {
      const p = GAVEL;
      return x
        .modes({at, L: [[p.f * k, 1, p.tau], [p.f * p.r2 * k, p.a2, p.tau * 0.75], [p.f * p.r3 * k, p.a3, p.tau * 0.5], [p.f * p.r4 * k, p.a4, p.tau * 0.3]], v: 0.8 * v})
        .noise({at, d: 0.04, e: env(0.0004, p.h, p.nt), type: 'lp', f: p.nf, q: 0.8, v: p.nv * v})
        .tone({at, d: 0.1, e: env(0.001, 0.003, p.lt), f: path([[0, p.lf * 1.7], [0.04, p.lf]]), v: p.lo * v});
    },
    /* 나무를 딱 */
    clack = (x, at, v, k = 1) => {
      const p = KNOCK;
      return x
        .modes({at, L: [[p.f * k, 1, p.tau], [p.f * p.r2 * k, p.a2, p.tau * 0.75], [p.f * p.r3 * k, p.a3, p.tau * 0.5], [p.f * p.r4 * k, p.a4, p.tau * 0.35]], v: 0.7 * v})
        .noise({at, d: 0.04, e: env(0.0004, 0.001, p.nt), f: p.nf * k, q: p.nq, v: p.nv * 2 * v})
        .tone({at, d: 0.1, e: env(0.001, 0.002, p.lt), f: path([[0, p.lf * 1.7 * k], [0.03, p.lf * k]]), v: p.lo * v});
    },
    /* 시계 바늘이 째깍 */
    ticktock = (x, at, v, k = 1) => {
      const p = TICK;
      return x.modes({at, L: [[p.f * k, 1, p.tau], [p.f * p.r2 * k, p.a2, p.tau * 0.75], [p.f * p.r3 * k, p.a3, p.tau * 0.5], [p.f * p.r4 * k, p.a4, p.tau * 0.35]], v: 0.7 * v}).noise({at, d: 0.04, e: env(0.0004, 0.001, p.nt), f: p.nf * k, q: p.nq, v: p.nv * v});
    },
    /* 삽이 챙강 */
    shovel = (x, at, v, k = 1) => {
      const p = SHOVEL;
      return x
        .modes({at, L: [[p.f * k, 0.7, p.tau], [p.f * p.r2 * k, 1, p.tau * 0.9], [p.f * p.r3 * k, p.a3, p.tau * 0.7], [p.f * p.r4 * k, p.a4, p.tau * 0.5], [p.f * p.r5 * k, p.a5, p.tau * 0.3]], v: 0.5 * v})
        .noise({at, d: 0.05, e: env(0.0004, 0.001, p.nt), f: p.nf * k, q: 0.7, v: p.nv * v});
    },
    /* 쇠끼리 챙: 낮은 k는 굵은 쇠 */
    clang = (x, at, v, k = 1, tau = 0.09) => x.modes({at, L: [[612 * k, 0.6, tau * 0.7], [1130 * k, 0.8, tau], [1694 * k, 0.8, tau * 0.85], [2480 * k, 0.65, tau * 0.6], [3560 * k, 0.45, tau * 0.4], [5120 * k, 0.3, tau * 0.22]], v: 0.5 * v}).noise({at, d: 0.03, e: env(0.0004, 0.001, 0.005), f: 2300 * k, q: 0.7, v: 0.9 * v}),
    /* 톱니를 넘는 걸쇠 하나(v0.78). 이어서 부르면 태엽이 풀리거나 감긴다: 값은 모델이 「래칫」으로 알아들을 때까지 맞춘 것 */
    pawl = (x, at, v, k = 1) => {
      const j = k * (0.99 + 0.02 * x.r()),
        e = env(0.0012, 0.0008, 0.0038);
      return x
        .modes({at, L: [[1828.9 * j, 0.7, 0.004], [2787.2 * j, 0.572, 0.0032], [6114 * j, 0.142, 0.0022]], v: 0.388 * v})
        .noise({at, d: 0.03, e, f: 4509.4 * j, q: 1.178, v: 1.206 * v})
        .noise({at: at + 0.0161, d: 0.03, e, f: 2962.7 * j, q: 1.178, v: 0.88 * v});
    },
    /* 얇은 날이 스릉 */
    blade = (x, at, v, k = 1, tau = 0.07) => x.modes({at, L: [[2140 * k, 0.6, tau], [3390 * k, 0.8, tau * 1.2], [3425 * k, 0.55, tau * 1.1], [5210 * k, 0.5, tau * 0.75], [7480 * k, 0.3, tau * 0.4]], v: 0.4 * v, soft: 0.004}),
    /* 바람을 가르는 날 */
    swish = (x, at, v, k = 1, d = 0.2) => strokes(x, {...T.KNIFE, n: 1, d}, at, v, k),
    /* 휙 크게 휘두름 */
    whoosh = (x, at, v, k = 1, d = WHOOSH.d) => {
      const p = WHOOSH,
        e = hump(d, p.hk);
      return x
        .noise({at, d, e, f: path([[0, p.f0 * k], [d * p.pk, p.f1 * k], [d, p.f2 * k]]), q: p.q, v: 1.6 * v})
        .noise({at, d, e, type: 'hp', f: p.hf, q: 0.7, v: p.hi * v})
        .noise({at, d, e, f: p.bf * k, q: 1, v: p.bo * v});
    },
    /* 유리가 깨진다 */
    glass = (x, at, v, k = 1, m = 2, n = 8, d = 0.55) => hits(x, {...T.SHARD, m, n, d}, at, v, k),
    /* 쇠사슬 */
    chain = (x, at, v, k = 1, n = 12, d = 0.5) => hits(x, {...T.CHAIN, n, d}, at, v, k),
    /* 돌 부스러기 */
    rubble = (x, at, v, k = 1, d = 0.6) => hits(x, {...T.RUBBLE, d}, at, v, k),
    /* 흙이 쏟아진다 */
    soil = (x, at, d, v, n = 34) => x.grains(n, r => at + r * d, (t, r) => x.noise({at: t, d: 0.016, e: env(0.0008, 0, 0.0034), f: 800 + r() * 2000, q: 1.3, v: v * (0.3 + r() * 0.6) * (1 - (0.8 * (t - at)) / d)})),
    /* 셔터가 찰칵 */
    shutter = (x, at, v, k = 1) => {
      const p = CAMERA;
      for (const [o, q, a] of [[0, 1, 1], [p.gap, p.k2, p.v2]])
        x.modes({at: at + o, L: [[p.f * q * k, 1, p.tau], [p.f * p.r2 * q * k, p.a2, p.tau * 0.7], [p.f * p.r3 * q * k, p.a3, p.tau * 0.5]], v: 0.6 * a * v})
          .noise({at: at + o, d: 0.04, e: env(0.0003, 0.0008, p.nt), f: p.nf * q * k, q: p.nq, v: p.nv * a * v})
          .noise({at: at + o, d: 0.03, e: env(0.0003, 0.0006, p.nt * 0.6), type: 'hp', f: 3800, q: 0.7, v: p.hi * a * v});
      return x.noise({at: at + 0.01, d: p.gap, e: hump(p.gap, 0.9), f: path([[0, p.sf * k], [p.gap, p.sf * 1.6 * k]]), q: 1.6, v: p.sv * v});
    },
    /* 박수: d초 동안 1초에 n번 */
    claps = (x, at, d, n, v, e = () => 1) => {
      const p = CLAP;
      return x
        .grains(Math.round(n * d), r => at + r * d, (t, r) => x.noise({at: t, d: 0.04, e: env(p.a, 0.001, p.nt * (0.4 + r() * 1.1)), f: p.f * (0.6 + r() * 0.9), q: p.q * (0.7 + r() * 0.6), v: v * (0.25 + r() * r() * 0.9) * e((t - at) / d)}))
        .noise({at, d, e: t => e(t / d), f: p.bf, q: 0.6, v: p.bg * v});
    },
    /* 후두둑: d초 동안 1초에 n알 */
    patter = (x, at, d, n, v, k = 1) => {
      const p = PATTER;
      return x.grains(Math.round(n * d), r => at + r * d, (t, r) => {
        const f = p.f * (0.5 + r() * 1.3) * k;
        x.noise({at: t, d: 0.03, e: env(p.a, 0.0004, p.nt * (0.4 + r())), f, q: p.q, v: v * (0.4 + r() * 0.8)});
        if (r() < p.mp) x.modes({at: t, L: [[f * p.mf, 0.8, p.mt], [f * p.mf * 1.7, 0.4, p.mt * 0.6]], v: v * p.mv});
      });
    };
  /* ── 바람 · 물 · 불 · 전기 ── */
  /* 종이 · 천이 파르르 */
  const paper = (x, at, d, v, k = 1, w = 30) => x.noise({at, d, e: t => hump(d, 0.6)(t) * (0.3 + 0.7 * Math.max(0, Math.sin(TAU * (w + w * 2 * t) * t)) ** 2), f: path([[0, 1900 * k], [d * 0.4, 3600 * k], [d, 2400 * k]]), q: 0.9, v: 1.5 * v}),
    /* 날갯짓 · 천이 펄럭 */
    flap = (x, at, v, k = 1, d = 0.11) => x.noise({at, d, e: hump(d, 0.9), f: path([[0, 480 * k], [d * 0.5, 1250 * k], [d, 520 * k]]), q: 0.9, v: 1.7 * v}).noise({at: at + d * 0.1, d: d * 0.7, e: hump(d * 0.7, 0.8), type: 'hp', f: 2300, q: 0.7, v: 0.2 * v}),
    /* 거품 n개 */
    bubbles = (x, at, d, n, v, f = 420) =>
      x.grains(n, r => at + r * d, (t, r) => {
        const g = f * (0.75 + r() * 0.8);
        x.tone({at: t, d: 0.08, e: env(0.003, 0, 0.017), f: path([[0, g], [0.055, g * 2.2]]), v: v * (0.5 + r() * 0.6)});
      }),
    /* 물이 철썩, 방울이 흩어진다 */
    splash = (x, at, v, k = 1, d = 0.6) => {
      const e = env(0.008, d * 0.07, d * 0.34);
      x.noise({at, d, e, type: 'lp', f: path([[0, 3815 * k], [d * 0.25, 3457 * k], [d, 1716 * k]]), q: 0.8, v: 1.1 * v}).noise({at, d, e, f: path([[0, 1500 * k], [d * 0.2, 2600 * k], [d, 1500 * k]]), q: 0.7, v: v});
      return x
        .grains(Math.round(d * 210), r => at + 0.02 + d * 0.86 * r, (t, r) => {
          const g = 886 * (0.6 + r() * 1.2) * k;
          x.tone({at: t, d: 0.06, e: env(0.001, 0, 0.0122 * (0.5 + r())), f: path([[0, g], [0.03, g * 1.43]]), v: v * 0.5 * (0.3 + r() * 0.8) * (1 - ((t - at) / d) * 0.7)});
        })
        .grains(Math.round(d * 240), r => at + 0.01 + d * 0.86 * r, (t, r) => x.noise({at: t, d: 0.03, e: env(0.001, 0, 0.0099 * (0.5 + r())), f: 1400 + r() * 3000, q: 1.2, v: v * 0.4 * (0.3 + r() * 0.8) * (1 - ((t - at) / d) * 0.8)}));
    },
    /* 지글지글 · 치익 */
    sizzle = (x, at, d, v, f = 3000, e = env(0.02, d * 0.3, d * 0.22)) => {
      let z = 0;
      return x.noise({at, d, e, type: 'hp', f, q: 0.7, v, src: () => ((z = z * 0.9 + (x.r() < 0.05 ? x.r() * 2 : 0)), (x.r() * 2 - 1) * (0.4 + Math.min(1.5, z)))});
    },
    /* 칙 뿜는다: 분무기 · 새는 김. p를 바꾸면 고양이의 하악(CATHISS) */
    vent = (x, at, d, v, k = 1, p = SPRAY) => {
      const e0 = env(Math.min(p.a, d * 0.2), d * p.h, d * p.t),
        e = t => e0(t) * Math.min(1, ((d - t) / (d * 0.3)) ** 1.5 || 0); // 끝을 잠그듯 뚝 끊지 않고 잦아들게
      return x.noise({at, d, e, type: 'hp', f: path([[0, p.f0 * k], [d, p.f1 * k]]), q: p.q, v: p.v1 * v}).noise({at, d, e, f: path([[0, p.m0 * k], [d, p.m1 * k]]), q: p.mq, v: p.v2 * v});
    },
    /* 전기가 튄다: 지지직 */
    arc = (x, at, d, v) => {
      let g = 1,
        ph = x.r();
      return x.noise({at, d, e: flat(d, 0.002, d * 0.6), type: 'hp', f: 1500, q: 0.8, v, src: (t, i) => (i % 90 || (g = x.r() < 0.35 ? 0.05 : 0.5 + x.r()), (ph += (118 + 40 * Math.sin(t * 60)) / SR), (ph -= ph | 0), (x.r() * 2 - 1) * g * (1 - ph) ** 2 * 2)});
    },
    /* 천둥: 쩍 갈라지고 우르릉 */
    thunder = (x, at, v, d = 1.4) => {
      x.grains(10, r => at + 0.075 * r * r, (t, r) => x.noise({at: t, d: 0.035, e: env(0.0004, 0.002, 0.004 + r() * 0.007), type: 'hp', f: 800 + r() * 900, q: 0.7, v: v * (0.5 + r() * 0.7)}));
      let a = 1,
        to = 1;
      const wob = () => (x.r() < 0.0009 && (to = 0.2 + x.r()), (a += (to - a) * 0.0016));
      x.noise({at: at + 0.02, d, e: env(0.012, 0.08, d * 0.24), type: 'lp', f: path([[0, 3600], [0.12, 1500], [d, 420]]), q: 0.7, v: v * 1.6, src: () => (x.r() * 2 - 1) * wob()});
      return x.noise({at: at + 0.02, d, e: env(0.02, 0.1, d * 0.2), f: 620, q: 0.6, v: v * 1.1, src: () => (x.r() * 2 - 1) * a});
    },
    /* 땅이 우르르 */
    rumble = (x, at, d, v, k = 1) => {
      let a = 0.6,
        to = 0.6;
      const w = () => (x.r() < 0.0016 && (to = 0.25 + x.r() * 0.9), (a += (to - a) * 0.003));
      return x.noise({at, d, e: flat(d, d * 0.12, d * 0.55), type: 'lp', f: 900 * k, q: 0.8, v: 2 * v, src: () => (x.r() * 2 - 1) * w()}).noise({at, d, e: flat(d, d * 0.12, d * 0.5), f: 560 * k, q: 0.7, v: 1.4 * v, src: () => (x.r() * 2 - 1) * a});
    };
  /* ── 말과 마차 ── */
  /* 말굽 한 번: 발끝과 뒤꿈치가 잇달아 닿는다 */
  const hoof = (x, at, v, k = 1) => {
      const p = HOOF;
      for (const [o, a] of [[0, 1], [p.hg, p.hv]]) {
        const t = at + o;
        x.noise({at: t, d: 0.05, e: env(0.0006, p.h, p.nt), f: p.nf * k, q: p.nq, v: p.nv * v * a})
          .modes({at: t, L: [[p.f * k, 1, p.tau], [p.f * p.r2 * k, p.a2, p.tau * 0.8], [p.f * p.r3 * k, p.a3, p.tau * 0.5]], v: 0.6 * v * a})
          .tone({at: t, d: 0.05, e: env(0.001, 0.002, p.tau), f: path([[0, p.f * k * p.gl], [0.02, p.f * k * 0.92]]), v: p.cl * v * a});
      }
      return x;
    },
    /* 다그닥 다그닥: 다가왔다가 멀어진다 */
    gallop = (x, at, d, v, k = 1, beat = HOOF.beat) => {
      const p = HOOF,
        K = [1, p.k2, p.k3, p.k2 * p.k3];
      let i = 0;
      for (let t = 0.01; t < d - 0.1; t += beat)
        for (const [o, a] of [[0, 0.8], [p.o2, p.v2], [p.o3, 1], [p.o3 + p.o2, p.v2]]) {
          const u = t + o * beat + (x.r() - 0.5) * p.sw;
          if (u > 0 && u < d - 0.08) hoof(x, at + u, v * a * (0.8 + x.r() * 0.4) * (0.4 + 0.6 * Math.sin(Math.PI * Math.min(0.88, Math.max(0.12, u / d)))), k * K[i++ % 4] * (0.96 + x.r() * 0.08));
        }
      return x;
    },
    /* 돌길을 구르는 바퀴 */
    wheels = (x, at, d, v, k = 1) => {
      for (let t = 0; t < d - 0.2; t += 0.5) hits(x, {...T.HOOP, wh: 0.3, d: 0.6}, at + t, v * Math.sin(Math.PI * Math.min(0.85, Math.max(0.2, (t + 0.3) / d))), k);
      return x;
    };
  return {
    // 목청의 값
    MEOW, BIGDOG, GROWL, HOWL, WHINNY, SQUAWK, SCREAM, CRY, GROAN, BOAR, SQUEAL, CATHISS, LOWLAUGH, LADY,
    // 악기
    flat, brass, organ, chime, pluck, harp, reed, box, cymbal, steam, peep, bell,
    // 목청
    mouth, moan, breath, laugh, hoot, squeaks, creak, boing,
    // 물건
    slam, gun, gavel, clack, pawl, ticktock, clang, shovel, blade, swish, whoosh, glass, chain, rubble, soil, shutter, claps, patter,
    // 바람 · 물 · 불 · 전기
    paper, flap, bubbles, splash, sizzle, vent, arc, thunder, rumble,
    // 말
    hoof, gallop, wheels
  };
}
