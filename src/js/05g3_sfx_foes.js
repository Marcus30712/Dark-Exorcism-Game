/* ======================= v0.60 효과음 — 보스 21 · 경고 · 펫 · 내가 맞음 =======================
   v_<보스> 목소리(big = 나타날 때·필살기·변신) · b_<재질> 경고가 터짐(big = 넓은 자리) · b_shot 탄 · k_<박자> 기술 안의 박자 · p_<펫> · morph · fall · ouch
   언제 나는지는 05i에 있다. 글째로 배경 일꾼에게 넘어간다 → 바깥의 이름을 쓰지 않는다 */
function sfxFoes(M, B, K) {
  'use strict';
  const {TAU, env, hump, path, Sf} = M,
    {tick, flame, boom, hits, strokes, T} = B.kit,
    {MEOW, BIGDOG, GROWL, HOWL, WHINNY, SQUAWK, SCREAM, CRY, GROAN, BOAR, SQUEAL, CATHISS, LOWLAUGH, LADY, flat, brass, organ, chime, box, steam, bell, mouth, moan, breath, laugh, hoot, squeaks, boing, slam, clack, pawl, ticktock, clang, blade, swish, whoosh, glass, chain, rubble, soil, flap, bubbles, splash, vent, arc, thunder, rumble} = K;
  const of3 = s => [1, 0.95, 1.05][s % 3];
  /* 마른 굴대가 끼이익 울고, 바퀴살이 덜컥인다 */
  const axle = (x, at, d, v, k, seed) => {
    mouth(x, {...SQUEAL, d, br: 0.2, rough: 0.7, r0: 0.6, r1: 0.9}, at, v, 0.86 * k, seed);
    clack(x, at + d * 0.45, 0.5 * v, 0.9 * k);
    return clack(x, at + d * 0.95, 0.4 * v, 1.05 * k);
  };
  /* v0.78 터널에서 부르는 목청 「어—이」. 값은 모델이 사람의 말로 알아들을 때까지 맞춘 것이다. 손으로 고치지 않는다 */
  const HAIL = {d: 0.643, f0: 174.9, r0: 0.998, rm: 1.083, r1: 0.682, br: 0.146, rough: 0.0349, rf: 45.9, F1a: 425.8, F1b: 861.8, F1c: 341.7, F2a: 1158.3, F2b: 951, F2c: 2268.2, F3: 2851.6, hp: 132.7, tp: 0.121, jit: 0.0146, oq: 0.364, pw: 1.012, at: 0.09, hold: 0.845, rel: 0.188, m1: 0.45, m2: 0.725, Q1: 4.208, Q2: 8, A2: 0.82, Q3: 7.188, A3: 0.832, dry: 0.0547, drv: 1.256, room: 0.193},
    hail = (x, at, v, k, seed, d = HAIL.d) => {
      x.noise({at, d: 0.098, e: hump(0.098, 0.6), f: 1404 * k, q: 1.3, v: 0.12 * v}); // 숨이 먼저
      mouth(x, {...HAIL, d}, at + 0.049, v, k, seed);
      return mouth(x, {...HAIL, d, A2: 0.57, A3: 0.33}, at + 0.243, 0.14 * v, k, seed); // 터널 벽에 한 번 되울림
    };
  /* v0.78 보이지 않는 것의 속삭임: d초 동안 소곤거린다(말은 되지 않는다) */
  const hushed = (x, at, d, v, s, k = 1) => {
    const F = [[1, 0.6], [1.35, 1], [0.8, 0.75], [1.15, 1.1], [0.92, 0.7], [1.25, 0.9]];
    for (let t = 0, i = 0; t < d; i++) {
      const w = 0.197 * (0.6 + x.r() * 0.8),
        [a, h] = F[(i + s) % 6],
        e = flat(w, w * 0.296, w * 0.508),
        g = v * (1 - (0.55 * t) / d);
      x.noise({at: at + t, d: w, e, f: path([[0, 1171.7 * a * k], [w, 1115 * a * k]]), q: 4.451, v: 1.4 * g})
        .noise({at: at + t, d: w, e, f: path([[0, 3244.5 * a * h * k], [w, 3082 * a * h * k]]), q: 8, v: 0.993 * g})
        .noise({at: at + t, d: w, e, f: 5301.8, q: 7.068, v: 0.311 * g});
      t += w * 0.923;
    }
    return x;
  };
  return {
    /* ── 중간 보스 ── */
    /* 스프링힐드 잭: 용수철이 보잉, 미친 웃음 */
    v_yagwang: (s, big) => {
      const x = new Sf(big ? 1.8 : 1, s);
      boing(x, 0, big ? 0.8 : 0.5, big ? 0.9 : 1.1 * of3(s), big ? 0.8 : 0.4);
      laugh(x, big ? 0.32 : 0.16, 1, of3(s), big ? 8 : 5, s);
      return x.room(0.16, 0.6, 0.45, 0.35).done(0.06);
    },
    /* 늑대인간: 긴 울부짖음. 큰 것은 멀리서 한 마리가 더 답한다 */
    v_jangsan: (s, big) => {
      const x = new Sf(big ? 2.25 : 0.95, s);
      mouth(x, big ? HOWL : {...HOWL, d: 0.72}, 0, 1, big ? 0.94 : 1.02 * of3(s), s + 5);
      if (big) mouth(x, {...HOWL, d: 1.2}, 0.62, 0.42, 1.14, s + 6);
      return x.room(0.28, 1.1, 0.35, 0.4).done(0.12);
    },
    /* 저주받은 멧돼지: 꿀꿀, 큰 것은 꽥 */
    v_geumdwaeji: (s, big) => {
      const x = new Sf(big ? 1.6 : 0.75, s);
      if (big) {
        mouth(x, {...BOAR, d: 0.28}, 0, 1, 0.88 * of3(s), s + 7);
        mouth(x, {...SQUEAL, d: 0.8}, 0.24, 1, 0.86, s + 9);
        mouth(x, {...BOAR, d: 0.3}, 1.08, 0.9, 0.95 * of3(s), s + 8);
      } else {
        mouth(x, {...BOAR, d: 0.24}, 0, 1, 1.05 * of3(s), s + 7);
        mouth(x, {...BOAR, d: 0.26}, 0.3, 0.9, 1.2 * of3(s), s + 8);
      }
      return x.room(0.13, 0.5).done(0.05);
    },
    /* 거대 바닷가재: 집게가 딱딱, 거품이 보글 */
    v_geodaeha: (s, big) => {
      const x = new Sf(big ? 1.7 : 0.75, s);
      for (const [at, k, v] of big ? [[0, 0.8, 1], [0.12, 0.92, 0.8], [0.42, 0.76, 1], [0.52, 0.9, 0.8], [0.62, 0.84, 0.9], [0.95, 0.8, 0.8], [1.03, 0.92, 0.7]] : [[0, 1, 1], [0.1, 1.15, 0.85], [0.19, 1.05, 0.7]])
        clack(x, at, v, 1.9 * k * of3(s)).modes({at, L: [[1460 * k, 0.8, 0.012], [2390 * k, 0.7, 0.009], [3720 * k, 0.4, 0.005]], v: 0.5 * v});
      bubbles(x, 0.12, big ? 1.4 : 0.5, big ? 16 : 5, 0.16, 420);
      if (big) splash(mouth(x, {...GROWL, d: 0.9}, 0.25, 0.8, 0.85, s), 0.3, 0.6, 0.8, 1.1);
      return x.room(0.2, 0.7).done(0.06);
    },
    /* 체인질링: 어긋난 오르골. 큰 것은 요람에서 흐느낀다 */
    v_yeommae: (s, big) => {
      const x = new Sf(big ? 2.3 : 1, s),
        k = [1, 1.06, 0.94][s % 3];
      (big ? [[1175, 0], [1397, 0.2], [1109, 0.4], [1480, 0.6], [1175, 0.82], [880, 1.06]] : [[1175, 0], [1480, 0.16], [1109, 0.32]]).forEach(([f, at], i) => box(x, at, f * k * (1 + (i % 2 ? 0.012 : -0.01)), 0.55));
      if (big) mouth(x, CRY, 0.75, 0.75, 1.02, s + 11);
      return x.room(0.28, 1, 0.3).done(0.12);
    },
    /* 붉은 죽음: 흑단 시계가 댕댕. 큰 것은 큰 종과 넋의 한숨 */
    v_yeoksin: (s, big) => {
      const x = new Sf(big ? 2.4 : 1.1, s);
      if (!big) {
        ticktock(bell(x, 0.004, 330 * of3(s), 0.8, 0.26), 0, 0.7);
        return ticktock(bell(x, 0.244, 262 * of3(s), 1, 0.36), 0.24, 0.7, 0.88).room(0.25, 0.8, 0.35).done(0.1);
      }
      for (let i = 0; i < 2; i++) ticktock(x, i * 0.3, 1, i % 2 ? 0.88 : 1);
      bell(x, 0.55, 262, 1, 0.75);
      organ(x, 0.6, [131, 156, 185, 262], 1.5, 0.09);
      return moan(x, 0.75, 0.4, 0.66, 1.1).room(0.28, 1.1, 0.35).done(0.2);
    },
    /* 이름 없는 피조물: 꿰맨 목의 신음, 실밥 사이의 전기 */
    v_baekdusan: (s, big) => {
      const x = new Sf(big ? 1.9 : 0.95, s);
      mouth(x, big ? {...GROAN, d: 1.35} : {...GROAN, d: 0.7}, 0, 1, (big ? 1.02 : 1.16) * of3(s), s + 12);
      arc(x, 0.05, big ? 0.35 : 0.2, 0.3);
      if (big) {
        arc(x, 0.75, 0.3, 0.45);
        arc(x, 1.2, 0.4, 0.35);
      }
      return x.room(0.24, 0.9, 0.45, 0.25).done(0.08);
    },
    /* 해를 쫓는 늑대: 으르렁, 불길이 인다 */
    v_bulgae: (s, big) => {
      const x = new Sf(big ? 1.9 : 0.85, s);
      mouth(x, big ? {...GROWL, d: 0.95} : {...GROWL, d: 0.5}, 0, 1, (big ? 0.95 : 1.12) * of3(s), s + 13);
      flame(x, big ? 0.35 : 0.1, big ? 1.3 : 0.6, 0.55);
      if (big) mouth(x, {...HOWL, d: 0.9}, 0.75, 0.6, 0.84, s + 14);
      return x.room(0.2, 0.8).done(0.08);
    },
    /* 저절로 불붙은 사내: 불길이 확 일고, 그 속에서 신음한다 */
    v_jigwi: (s, big) => {
      const x = new Sf(big ? 1.9 : 0.95, s).noise({d: 0.3, e: hump(0.3, 0.7), type: 'lp', f: path([[0, 700], [0.1, 2600 * of3(s)], [0.3, 900]]), q: 0.8, v: 1});
      flame(x, 0.04, big ? 1.7 : 0.8, 0.45);
      mouth(x, {...GROAN, d: 0.7}, big ? 0.15 : 0.08, 1, 1.25 * of3(s), s + 15);
      if (big) mouth(x, {...GROAN, d: 0.8}, 0.85, 1, 1.12 * of3(s), s + 25);
      return x.room(0.18, 0.7).done(0.08);
    },
    /* 어릿광대: 이를 갈고 키득거린다 */
    v_jangjamari: (s, big) => {
      const x = new Sf(big ? 2.1 : 1, s);
      strokes(x, {...T.SAW, n: big ? 2 : 1, gap: 0.24, d: 0.2, am: 58, ad: 0.9, f0: 900, f1: 1700, f2: 1100, q: 1.8, bo: 0.6, bf: 640, me: 0}, 0, 0.8);
      laugh(x, big ? 0.5 : 0.24, 1, 1.32 * of3(s), big ? 9 : 5, s + 3, 0.125);
      if (big) brass(brass(x, 0, 311, 0.16, 0.5, {a: 0.02, r: 0.04}), 0.2, 233, 0.24, 0.5, {a: 0.02, r: 0.06});
      return x.room(0.22, 0.8, 0.45, 0.3).done(0.08);
    },
    /* ── 곁가지 막의 보스(v0.77) ── 음은 그 방의 곡(h04 나단조 · h05 바단조)에 맞추었다 */
    /* 회전의자 이발사: 가위를 짤깍이며 휘파람을 분다. 큰 것은 숫돌띠에 면도칼을 쓱싹쓱싹 간 뒤에 */
    v_barber: (s, big) => {
      const x = new Sf(big ? 2.4 : 1.05, s),
        snip = (at, v, k) => blade(blade(x, at, 0.7 * v, 1.12 * k, 0.03), at + 0.05, v, 0.96 * k, 0.05).noise({at: at + 0.05, d: 0.02, e: env(0.0004, 0.001, 0.004), f: 3300, q: 0.8, v: 1.2 * v}),
        // 휘파람: 음을 끊지 않고 미끄러지듯 잇고, 입김을 많이 섞는다(또렷한 음만 남기면 전화벨이 된다)
        whistle = (at, L, v) => {
          let d = 0;
          const P = [];
          for (const [f, q] of L) {
            P.push([d, f * 0.985], [d + 0.035, f], [d + q * 0.75, f * 1.004]);
            d += q;
          }
          P.push([d, L[L.length - 1][0] * 0.9]);
          const F = path(P),
            e = t => flat(d, 0.04, 0.1)(t) * (0.75 + 0.25 * Math.sin(TAU * 5.5 * t + 1));
          x.tone({at, d, e, f: F, vib: 0.012, vf: 6.1, v: 0.5 * v}).noise({at, d, e, f: F, q: 14, v: 2.2 * v}).noise({at, d, e, f: t => F(t) * 2, q: 6, v: 0.35 * v}).noise({at, d, e, type: 'hp', f: 3000, q: 0.7, v: 0.16 * v});
        },
        FS = 1479.98,
        G = 1567.98,
        E = 1318.51,
        D = 1174.66,
        B5 = 987.77;
      if (!big) {
        snip(0, 1, of3(s));
        snip(0.13, 0.9, 1.06 * of3(s));
        whistle(0.28, [[[FS, 0.22], [D, 0.36]], [[G, 0.22], [E, 0.36]], [[E, 0.22], [B5, 0.36]]][s % 3], 1);
        return x.room(0.26, 0.9, 0.4, 0.25).done(0.08);
      }
      for (let i = 0; i < 4; i++) x.noise({at: i * 0.19, d: 0.2, e: hump(0.2, 0.62), f: path([[0, i % 2 ? 1900 : 800], [0.2, i % 2 ? 900 : 2100]]), q: 1.2, v: 1.5}).noise({at: i * 0.19, d: 0.2, e: hump(0.2, 0.7), type: 'hp', f: 3800, q: 0.7, v: 0.5});
      snip(0.8, 1, 1);
      whistle(0.96, [[FS, 0.17], [G, 0.17], [FS, 0.17], [D, 0.17], [B5, 0.46]], 1.1);
      snip(2.04, 0.8, 1.05);
      return x.room(0.28, 1.1, 0.35, 0.3).done(0.12);
    },
    /* 꿈을 먹는 쌍둥이: 「쉬이」 하고 재우며 두 목소리가 겹쳐 자장가를 부른다. 둘 가운데 누구인지는 높이로 나뉜다(09h의 vk) */
    v_twins: (s, big) => {
      const x = new Sf(big ? 2.6 : 1.3, s),
        hush = (at, d, v) => x.noise({at, d, e: hump(d, 0.4), f: path([[0, 3000], [d * 0.4, 4300], [d, 3400]]), q: 1.6, v: 1.3 * v}).noise({at, d, e: hump(d, 0.45), type: 'hp', f: 5200, q: 0.7, v: 0.35 * v}),
        sing = (at, d, f, v, i) => mouth(x, {...LADY, d, r0: 0.975, rm: 1.005, r1: 0.96, at: 0.12, vib: 0.02, br: 0.24, F1a: 700, F1b: 760, F1c: 560, F2a: 1180, F2b: 1220, F2c: 980}, at, v, f / LADY.f0, s * 3 + i);
      hush(0, big ? 0.5 : 0.36, 0.9);
      if (!big) {
        const [a, b] = [[415.3, 349.23], [466.16, 349.23], [392, 311.13]][s % 3];
        sing(0.24, 0.85, a, 0.9, 1);
        sing(0.28, 0.85, b, 0.8, 2);
        return x.room(0.36, 1.3, 0.3).done(0.14);
      }
      flap(x, 0.3, 0.35, 1.3, 0.12);
      flap(x, 0.47, 0.3, 1.45, 0.12);
      // 높이 오르거나 크게 미끄러지면 사이렌으로 들린다: 낮은 두 화음만 천천히
      sing(0.36, 1.05, 415.3, 0.9, 1);
      sing(0.4, 1.05, 349.23, 0.8, 2);
      sing(1.26, 1.05, 466.16, 0.9, 3);
      sing(1.3, 1.05, 349.23, 0.8, 4);
      return x.room(0.38, 1.5, 0.3).done(0.18);
    },
    /* 터널의 신호수: 터널 속에서 「어—이」 하고 부른다. 큰 것은 두 번 부르고 멀리서 종이 한 번 */
    v_signal: (s, big) => {
      const x = new Sf(big ? 2.7 : 1.3, s);
      if (!big) return hail(x, 0.01, 1, [1, 0.94, 1.07][s % 3], s + 3).room(0.21, 1.15).done(0.16);
      hail(x, 0.01, 1, 1.02, s + 3);
      hail(x, 0.8, 1.05, 1.16, s + 4, 0.86);
      bell(x, 1.6, 415, 0.35, 0.7);
      return x.room(0.26, 1.7).done(0.25);
    },
    /* 보이지 않는 오를라: 숨을 들이켜고 귓가에서 소곤거린다. 젖은 유리가 아주 작게 운다. 큰 것은 소곤거리며 멀어진다 */
    v_horla: (s, big) => {
      const x = new Sf(big ? 2.5 : 1.15, s),
        rim = (at, d, f, v) => x.tone({at, d, e: flat(d, d * 0.4, d * 0.45), f: path([[0, f], [d * 0.5, f * 1.012], [d, f * 0.985]]), vib: 0.006, vf: 5.3, v});
      if (big) {
        // 소곤거림이 먼저 겹치고, 길게 숨을 들이켜고, 낮게 소곤거리며 멀어진다
        hushed(x, 0, 0.5, 0.8, s + 1, 1.12);
        hushed(x, 0.09, 0.5, 0.8, s + 3, 0.86);
        breath(x, 0.56, 0.5, 1.1, true);
        hushed(x, 1.02, 1.05, 0.9, s + 2, 0.9 * of3(s));
      } else {
        breath(x, 0, 0.31, 1, true);
        hushed(x, 0.26, 0.62, 1, s, of3(s));
      }
      rim(0.3, big ? 1.7 : 0.7, 1290 * of3(s), 0.03);
      return x.room(big ? 0.28 : 0.17, big ? 1.5 : 0.9).done(0.14);
    },
    /* 눈꺼풀이 긴 비이: 땅 밑에서 올라오는 소리. 흙이 부슬부슬 떨어지며 낮고 굵게 웅얼거린다. 큰 것은 두 마디 */
    v_viy: (s, big) => {
      const x = new Sf(big ? 2.7 : 1.35, s),
        k = of3(s),
        word = (at, d, v, q, i) => {
          mouth(x, {...GROAN, d, rough: 0.2, rf: 27, br: 0.2}, at, v, q, s * 3 + i);
          mouth(x, {...GROAN, d, rough: 0.3, rf: 21, br: 0.24}, at + 0.012, 0.5 * v, q * 0.752, s * 3 + i + 1);
        };
      if (big) {
        word(0.02, 0.95, 1, 0.96 * k, 1);
        word(1.02, 1.3, 1.05, 0.82 * k, 5);
        soil(x, 0.1, 2.1, 0.55, 80);
      } else {
        word(0.02, 0.92, 1, [0.92, 1.02, 0.84][s % 3], 1);
        soil(x, 0.15, 0.9, 0.5, 34);
      }
      return x.drive(1.3).room(0.3, big ? 1.6 : 1.1).done(0.16);
    },
    /* 항구에 닿지 못하는 선장: 바람에 찢기는 늙은 목소리로 부른다. 큰 것은 두 번 부르고 배의 종이 멀리서 받는다 */
    v_captain: (s, big) => {
      const x = new Sf(big ? 2.7 : 1.4, s),
        gale = (at, d, v) => x.noise({at, d, e: hump(d, 0.5), f: path([[0, 420], [d * 0.5, 900], [d, 380]]), q: 1.4, v}).noise({at, d, e: hump(d, 0.6), f: path([[0, 1100], [d * 0.6, 2100], [d, 1000]]), q: 3, v: 0.35 * v}),
        call = (at, v, q, i) => {
          mouth(x, {...HAIL, d: 0.24, f0: 128, rough: 0.35, rf: 34, br: 0.3, r0: 0.92, rm: 0.98, r1: 0.94, F1a: 520, F1b: 560, F1c: 520}, at, 0.8 * v, q, s * 5 + i);
          mouth(x, {...HAIL, d: 0.74, f0: 158, rough: 0.4, rf: 31, br: 0.32, r1: 0.62}, at + 0.23, v, q, s * 5 + i + 1);
        };
      gale(0, big ? 2.4 : 1.25, 0.5);
      call(0.03, 1, big ? 1.06 : [1, 0.93, 1.08][s % 3], 1);
      if (big) {
        call(1.06, 1.05, 1.18, 3);
        bell(x, 1.9, 659, 0.22, 0.55);
      }
      return x.room(0.26, big ? 1.6 : 1.1).done(0.18);
    },
    /* 거인의 갑옷(v0.84): 빈 투구 속에서 우는 바람 같은 낮은 신음과 쇳소리. 큰 것은 두 번 */
    v_armour: (s, big) => {
      const x = new Sf(big ? 2.6 : 1.4, s),
        cry = (at, d, v, k, i) => {
          mouth(x, {...GROAN, d, f0: 74, rough: 0.22, rf: 19, br: 0.3, r0: 0.86, rm: 1.08, r1: 0.7}, at, v, k, s * 7 + i);
          mouth(x, {...GROAN, d, f0: 74, rough: 0.1, rf: 13, br: 0.5}, at + 0.03, 0.4 * v, 1.5 * k, s * 7 + i + 1);
        };
      if (big) {
        cry(0.04, 0.95, 1, 1.05, 1);
        cry(1, 1.25, 1.05, 0.84, 3);
        for (const [t, k] of [[0.02, 0.7], [0.92, 0.56], [2.02, 0.62]]) clang(x, t, 0.3, k, 0.12);
      } else {
        cry(0.04, 0.95, 1, [1, 0.88, 1.12][s % 3], 1);
        clang(x, 0.01, 0.3, 0.66, 0.1);
      }
      chain(x, 0.15, 0.25, 0.6, big ? 18 : 9, big ? 2 : 0.8);
      return x.drive(1.3).room(0.36, big ? 1.8 : 1.3).done(0.18);
    },
    /* 얼음 처녀(v0.83): 다섯째 음을 겹친 두 목소리의 차가운 콧노래. 큰 것은 두 마디를 부르고 얼음에 금이 간다 */
    v_maiden: (s, big) => {
      const x = new Sf(big ? 2.7 : 1.35, s),
        sing = (at, d, v, k, i, br = 0.16) => mouth(x, {...LADY, d, at: Math.min(0.2, d * 0.16), br}, at, v, k, s * 3 + i);
      if (!big) {
        const k = 0.86 * [1, 0.9, 1.1][s % 3];
        sing(0.05, 1.05, 0.9, k, 1);
        sing(0.09, 1.05, 0.6, k * 1.5, 2);
        return x.room(0.4, 1.6, 0.3).done(0.14);
      }
      sing(0.04, 1.05, 1, 1.13, 1);
      sing(1, 1.45, 1, 0.96, 2);
      sing(1.04, 1.45, 0.6, 1.44, 3);
      glass(x, 1.9, 0.35, 1.2, 2, 9, 0.45);
      return x.room(0.38, 1.6, 0.3).done(0.18);
    },
    /* 종을 떼어 가는 해적(v0.83): 걸걸하게 끙 하고, 몸에 매단 종과 쇠붙이가 덜그럭거린다. 큰 것은 두 번 */
    v_thief: (s, big) => {
      const x = new Sf(big ? 2.4 : 1.15, s),
        arr = (at, d, v, k, i) => mouth(x, {...GROAN, d, f0: 126, rough: 0.3, rf: 26, br: 0.14, r0: 0.9, rm: 1.15, r1: 0.62, F1a: 520, F1b: 680, F1c: 470, F2a: 1150, F2b: 1300, F2c: 1180}, at, v, k, s * 5 + i);
      if (big) {
        arr(0.02, 0.62, 0.9, 1.08, 1);
        arr(0.82, 1.05, 1, 0.9, 2);
        chain(x, 0.12, 0.3, 0.75, 8, 0.55);
        chain(x, 0.95, 0.35, 0.72, 12, 0.85);
      } else {
        arr(0.02, 0.68, 1, [1, 0.92, 1.08][s % 3], 1);
        chain(x, 0.12, 0.3, 0.75, 8, 0.55);
      }
      return x.drive(1.2).room(big ? 0.22 : 0.18, big ? 1 : 0.7).done(0.1);
    },
    /* 태엽 무희: 태엽이 짧게 감기고 오르골이 어긋난 왈츠를 친다(그 방의 곡과 같은 가단조). 큰 것은 태엽이 풀리며 느려진다.
       맑은 음만 또렷하면 전화벨로 들린다 → 낮은 음 둘을 어긋나게, 톱니 소리와 함께 */
    v_dancer: (s, big) => {
      const x = new Sf(big ? 2.6 : 1.15, s),
        duo = (at, f, v) => box(box(x, at, f, 0.6 * v), at + 0.007, f * 1.02, 0.45 * v);
      if (!big) {
        for (let i = 0; i < 11; i++) pawl(x, i * 0.031, 0.8 + i * 0.03, 0.8 + i * 0.012);
        [[329.63, 261.63], [246.94, 329.63], [261.63, 220]][s % 3].forEach((f, i) => duo(0.38 + i * 0.19, f, 1));
        return x.room(0.22, 0.8, 0.3).done(0.1);
      }
      let t = 0;
      [329.63, 440, 261.63, 329.63, 246.94, 415.3, 329.63, 220].forEach((f, i) => {
        for (let j = 0; j < 3; j++) pawl(x, t + j * (0.03 + i * 0.006), 0.8, 1 - i * 0.03);
        duo(t, f * (1 - i * 0.004), 1);
        t += 0.12 + i * i * 0.0065;
      });
      boing(x, t - 0.06, 0.45, 0.8, 0.5);
      return x.room(0.26, 1, 0.3).done(0.16);
    },
    /* ── 막 보스 ── */
    /* 하이드 씨: 지팡이로 돌바닥을 딱딱, 낮은 웃음 */
    v_dokchief: (s, big) => {
      const x = new Sf(big ? 2.1 : 1.05, s);
      clack(x, 0, 1, 1.25 * of3(s));
      if (big) clack(x, 0.2, 0.9, 1.15 * of3(s));
      return laugh(x, big ? 0.42 : 0.16, 1, of3(s), big ? 6 : 4, s + 4, big ? 0.2 : 0, LOWLAUGH).room(0.16, 0.6, 0.5, 0.4).done(0.06);
    },
    /* 흡혈 귀부인: 속삭임과, 젖은 손가락으로 문지른 유리잔의 울림 */
    v_gumiho: (s, big) => {
      const x = new Sf(big ? 2.4 : 1.15, s),
        k = of3(s);
      breath(x, 0, 0.42, 0.6, false);
      mouth(x, big ? {...LADY, d: 1.05} : {...LADY, d: 0.8, at: 0.12}, 0.1, 1, 1.12 * k, s + 24);
      if (big) mouth(x, {...LADY, d: 1.05}, 0.95, 0.95, 0.944 * k, s + 25);
      if (big) mouth(x, {...LADY, d: 1.7}, 0.25, 0.4, 1.68 * k, s + 26);
      return x.room(0.32, 1.3, 0.3).done(0.15);
    },
    /* 폭풍 사냥꾼: 사냥 나팔. 큰 것은 천둥과 함께 */
    v_gangcheol: (s, big) => {
      const x = new Sf(big ? 2.3 : 0.85, s);
      if (big) thunder(x, 0.05, 0.75, 1.7);
      if (big) brass(x, 0.1, 220, 0.34, 0.8, {a: 0.07, cut: 9});
      brass(x, big ? 0.44 : 0, big ? 330 : 294 * of3(s), big ? 1.3 : 0.62, 1, {a: 0.07, r: 0.25, cut: 9, vib: 0.007});
      brass(x, big ? 0.44 : 0.02, big ? 220 : 196 * of3(s), big ? 1.3 : 0.6, 0.6, {a: 0.09, r: 0.25, cut: 8, vib: 0.006});
      return x.drive(1.3).room(0.3, 1.1, 0.35, 0.3).done(0.2);
    },
    /* 바다뱀: 물이 갈라지고 깊은 데서 포효한다 */
    v_imugi: (s, big) => {
      const x = new Sf(big ? 2.2 : 1, s);
      splash(x, 0, 0.9, 0.75 * of3(s), big ? 1.2 : 0.6);
      mouth(x, {...GROWL, d: big ? 1.3 : 0.75}, big ? 0.15 : 0.05, 1.1, 0.84 * of3(s), s + 16);
      if (big) splash(x, 1.1, 0.5, 0.6, 0.9);
      return x.room(0.26, 1).done(0.12);
    },
    /* 악몽: 유령 말이 운다 */
    v_eoduk: (s, big) => {
      const x = new Sf(big ? 2 : 0.9, s);
      mouth(x, big ? {...WHINNY, d: 1.25} : {...WHINNY, d: 0.62}, 0, 1, (big ? 0.92 : 1.02) * of3(s), s + 17);
      moan(x, big ? 0.25 : 0.1, 0.28, 0.62, big ? 1.4 : 0.6);
      return x.room(0.24, 1.1, 0.35, 0.3).done(0.12);
    },
    /* 증기 인간: 증기 기적과 쇳소리 */
    v_bulgasari: (s, big) => {
      const x = new Sf(big ? 2.1 : 0.95, s);
      if (!big) return clang(steam(x, 0, 587 * of3(s), 0.6, 1), 0.62, 0.1, 0.6, 0.04).room(0.18, 0.6).done(0.05);
      steam(steam(x, 0, 587, 0.35, 0.8), 0.42, 587, 0.95, 1);
      for (const at of [1.3, 1.5, 1.68]) x.noise({at, d: 0.16, e: env(0.004, 0.02, 0.035), type: 'hp', f: 1300, q: 0.7, v: 0.7}).modes({at, L: [[312, 0.7, 0.05], [515, 0.8, 0.045], [873, 0.7, 0.035], [1420, 0.5, 0.02]], v: 0.45});
      return x.room(0.18, 0.6, 0.4, 0.2).done(0.1);
    },
    /* 산의 왕: 포효하고, 바위가 굴러 내린다 */
    v_jiha: (s, big) => {
      const x = new Sf(big ? 2.1 : 1, s);
      if (!big) {
        rumble(mouth(x, {...GROWL, d: 0.7}, 0, 1.3, 0.8 * of3(s), s + 18), 0, 0.85, 0.25, 1.1);
        return rubble(x, 0.28, 0.16, 0.8, 0.6).room(0.24, 1, 0.5).done(0.12);
      }
      mouth(x, {...GROWL, d: 0.75}, 0, 0.9, 0.84 * of3(s), s + 18);
      mouth(x, {...GROWL, d: 0.95}, 0.55, 1.3, 0.76 * of3(s), s + 19);
      return rubble(rubble(x, 0.35, 0.22, 0.8, 0.6), 1.2, 0.25, 0.7, 0.7).room(0.26, 1.1, 0.5).done(0.12);
    },
    /* 록: 하늘을 찢는 외침, 큰 것은 날개까지 */
    v_samdu: (s, big) => {
      const x = new Sf(big ? 2.1 : 0.85, s);
      mouth(x, big ? {...SQUAWK, d: 0.95} : {...SQUAWK, d: 0.55}, 0, 1, (big ? 0.8 : 0.92) * of3(s), s + 19);
      if (big) {
        mouth(x, {...SQUAWK, d: 0.7}, 0.85, 0.75, 0.88, s + 20);
        for (const [at, v] of [[0.3, 0.35], [0.72, 0.4], [1.18, 0.35], [1.6, 0.25]]) whoosh(x, at, v, 0.55, 0.36);
      }
      return x.room(0.28, 1.1, 0.35, 0.45).done(0.12);
    },
    /* 앙쿠: 수레가 삐걱. 큰 것은 낮은 종과 넋의 한숨 */
    v_saja: (s, big) => {
      const x = new Sf(big ? 2.4 : 0.9, s);
      axle(x, 0, big ? 0.62 : 0.58, 1, 0.94 * of3(s), s + 27);
      if (big) {
        axle(x, 0.74, 0.55, 0.8, 0.8, s + 28);
        bell(x, 0.35, 220, 0.8, 0.9);
        moan(x, 0.9, 0.6, 0.6, 1.2);
      } else moan(x, 0.12, 0.25, 0.68, 0.6);
      return x.room(0.24, 1.1, 0.35).done(0.15);
    },
    /* 밤의 백작: 성의 풍금, 박쥐 떼 */
    v_geuseunde: (s, big) => {
      const x = new Sf(big ? 2.5 : 1.05, s),
        k = [1, 0.944, 1.06][s % 3],
        H = big ? [147, 175, 220, 294, 349, 440] : [294, 349, 440];
      organ(x, 0, H.map(f => f * (big ? 1 : k)), big ? 2.1 : 0.75, big ? 0.16 : 0.24);
      squeaks(x, 0.1, big ? 1.6 : 0.6, big ? 22 : 8, 0.3);
      if (big) for (let i = 0; i < 12; i++) whoosh(x, 0.25 + i * 0.13 + x.r() * 0.05, 0.25 + x.r() * 0.25, 0.8 + x.r() * 0.4, 0.09);
      return x.room(0.34, 1.4, 0.3).done(0.2);
    },
    /* 마술사의 분신: 반짝이며 나타난다 */
    v_jwclone: (s, big) => {
      const x = new Sf(big ? 1.6 : 0.8, s),
        n = big ? 12 : 6;
      for (let i = 0; i < n; i++) chime(x, i * 0.055 + x.r() * 0.02, [1319, 1568, 1760, 2093, 2349, 2637][(i * 5 + s) % 6], 0.28, 0.12);
      return vent(x, 0, big ? 0.5 : 0.3, 0.4, 0.8).room(0.28, 1, 0.3).done(0.08);
    },
    /* ── 모습을 바꾸고 쓰러짐 ── */
    /* 빨려 들다가 터진다 */
    morph: s => {
      const x = new Sf(2.1, s),
        e = t => (t < 0.93 ? (t / 0.93) ** 2 : Math.max(0, (0.95 - t) / 0.02));
      x.noise({d: 0.95, e, f: path([[0, 260], [0.95, 3600]]), q: 1.6, v: 1.2});
      for (const k of [1, 1.5, 2.02]) x.tone({d: 0.95, e, f: path([[0, 110 * k], [0.95, 440 * k]]), wave: 'saw', v: 0.14});
      boom(x, 0.95, 1.6, 1.1).drive(1.9);
      return x.noise({at: 0.98, d: 1, e: env(0.02, 0.05, 0.22), f: 520, q: 0.6, v: 0.6}).room(0.25, 0.9).done(0.2);
    },
    /* 큰 몸이 무너진다 */
    fall: s => {
      const x = new Sf(2.1, s);
      slam(x, 0.12, 0.8, 0.9);
      slam(x, 0.42, 1, 0.74).drive(2.1);
      rumble(x, 0.1, 1.5, 0.6);
      rubble(rubble(x, 0.2, 0.6, 0.9, 0.8), 0.6, 0.7, 0.75, 0.9);
      soil(x, 0.3, 1.2, 0.4, 40);
      return moan(x, 0.5, 0.45, 0.6, 1.3).room(0.26, 1).done(0.15);
    },
    /* ── 경고가 터진다 ── */
    /* 돌 · 몸통 · 발톱 */
    b_crack: (s, big) => rubble(slam(new Sf(big ? 0.8 : 0.55, s), 0, 1, (big ? 0.85 : 1.1) * of3(s)).drive(big ? 2.4 : 1.8), 0.03, big ? 0.7 : 0.5, of3(s), big ? 0.7 : 0.45).room(0.13, 0.4).done(0.03),
    /* 불 */
    b_fire: (s, big) => {
      const x = new Sf(big ? 1 : 0.7, s).noise({d: 0.2, e: hump(0.2, 0.45), type: 'lp', f: path([[0, 900], [0.05, 2300 * of3(s)], [0.2, 700]]), q: 0.8, v: 1.4});
      boom(x, 0.01, big ? 1.15 : 0.85, 0.75).drive(1.7);
      return flame(x, 0.04, big ? 0.85 : 0.55, 0.6).room(0.12, 0.4).done(0.04);
    },
    /* 얼음 */
    b_ice: (s, big) => {
      const x = new Sf(big ? 0.8 : 0.55, s).noise({d: 0.06, e: env(0.0004, 0.002, 0.01), f: 2400, q: 0.7, v: 1.3}).tone({d: 0.12, e: env(0.001, 0.002, 0.024), f: path([[0, 320], [0.05, 140]]), v: 0.5});
      return glass(x, 0.005, 0.8, (big ? 0.86 : 1.05) * of3(s), big ? 3 : 2, big ? 10 : 7, big ? 0.7 : 0.5).room(0.14, 0.4).done(0.03);
    },
    /* 번개 */
    b_bolt: (s, big) => {
      const x = new Sf(big ? 1.4 : 0.9, s);
      arc(x, 0, 0.13, 1.1);
      thunder(x, 0.07, 0.8, big ? 1.25 : 0.72);
      arc(x, 0.16, big ? 0.34 : 0.2, 0.45);
      return x.drive(1.5).room(0.14, 0.5).done(0.06);
    },
    /* 물 */
    b_water: (s, big) => splash(new Sf(big ? 1.05 : 0.65, s).tone({d: 0.2, e: env(0.002, 0.006, 0.04), f: path([[0, 260], [0.08, 110]]), v: 0.7}), 0, 1, (big ? 0.78 : 1) * of3(s), big ? 0.95 : 0.56).room(0.17, 0.5).done(0.04),
    /* 독: 철벅, 부글부글 녹는다 */
    b_acid: (s, big) => {
      const x = new Sf(big ? 1 : 0.72, s),
        d = big ? 0.92 : 0.64,
        k = of3(s);
      let z = 0;
      splash(x, 0, 0.8, 0.8 * k, 0.24);
      x.noise({at: 0.02, d, e: env(0.02, d * 0.35, d * 0.2), f: 1500 * k, q: 0.9, v: 1.2, src: () => ((z = z * 0.96 + (x.r() < 0.012 ? x.r() * 2 : 0)), (x.r() * 2 - 1) * (0.1 + Math.min(1.6, z)))});
      return bubbles(x, 0.05, d * 0.85, big ? 20 : 12, 0.34, 480 * k).room(0.12, 0.35).done(0.04);
    },
    /* 넋 · 비명 · 요정의 기운 */
    b_ghost: (s, big) => moan(new Sf(big ? 1 : 0.8, s), 0, 1, (big ? 0.8 : 1) * of3(s), big ? 0.8 : 0.6).room(0.25, 0.9).done(0.05),
    /* 김: 치이익 */
    b_steam: (s, big) => vent(new Sf(big ? 0.9 : 0.62, s).noise({d: 0.05, e: env(0.0006, 0.002, 0.01), type: 'lp', f: 4200, q: 0.8, v: 0.9}), 0.005, big ? 0.8 : 0.52, 1, 0.8 * of3(s)).room(0.14, 0.4).done(0.04),
    /* 몸으로 달려든다: 휙, 뒤따라 묵직하게 부웅, 발에 흙이 튄다. 발소리를 고르게 넣으면 북 치는 것처럼 들린다 */
    b_dash: s => soil(whoosh(whoosh(new Sf(0.7, s), 0, 0.9, of3(s), 0.36), 0.09, 0.7, 0.62 * of3(s), 0.42), 0, 0.36, 0.4).room(0.14, 0.4).done(0.03),
    /* 탄을 뿌린다: 슈욱 */
    b_shot: s => whoosh(new Sf(0.3, s), 0, 1, 0.62 * [1, 0.88, 1.12][s % 3], 0.2).tone({d: 0.12, e: env(0.004, 0.004, 0.026), f: path([[0, 620 * of3(s)], [0.1, 300]]), v: 0.4}).room(0.1, 0.25).done(0.02),
    /* ── 기술 안의 박자 ── */
    /* 시계가 한 번 친다 */
    k_clock: s => ticktock(bell(new Sf(1.5, s), 0.004, 294 * [1, 0.997, 1.003][s % 3], 1, 0.5), 0, 0.5).room(0.24, 0.9, 0.35).done(0.15),
    /* 바늘이 넘어간다 */
    k_tick: s => ticktock(new Sf(0.24, s), 0, 1, s % 2 ? 0.88 : 1).room(0.26, 0.3).done(0.03),
    /* 집게가 맞물린다: 착 */
    k_snap: s => {
      const x = whoosh(new Sf(0.42, s), 0, 0.5, 0.8, 0.12);
      return clang(clack(x, 0.07, 1, 1.5 * of3(s)), 0.07, 0.6, 1.3 * of3(s), 0.035).drive(1.4).room(0.12, 0.35).done(0.03);
    },
    /* 이를 간다: 드드득 */
    k_grind: s => strokes(new Sf(0.5, s), {...T.SAW, n: 1, d: 0.42, am: 62}, 0, 1, 0.8 * of3(s)).drive(1.3).room(0.12, 0.3).done(0.03),
    /* 수레가 삐걱 */
    k_creak: s => axle(new Sf(0.95, s), 0, 0.66, 1, 0.9 * of3(s), s + 29).room(0.16, 0.6).done(0.04),
    /* 증기 기적 한 번 */
    k_whistle: s => steam(new Sf(0.6, s), 0, 620 * of3(s), 0.46, 1).room(0.18, 0.6).done(0.05),
    /* 김을 뺀다 */
    k_vent: s => vent(vent(new Sf(0.95, s), 0, 0.85, 1, 0.62 * of3(s)), 0.02, 0.4, 0.6, 0.9).room(0.16, 0.5).done(0.05),
    /* 자리를 바꾼다: 쑥 빨려 들어가 펑 */
    k_blink: s =>
      new Sf(0.55, s)
        .noise({d: 0.22, e: t => (t <= 0 || t >= 0.22 ? 0 : (t / 0.22) ** 1.8), f: path([[0, 700], [0.22, 3600 * of3(s)]]), q: 2, v: 1.4})
        .tone({at: 0.21, d: 0.14, e: env(0.001, 0.004, 0.028), f: path([[0, 760 * of3(s)], [0.06, 260]]), v: 0.9})
        .noise({at: 0.21, d: 0.09, e: env(0.0005, 0.002, 0.012), f: 1500, q: 0.8, v: 1.1})
        .room(0.2, 0.6)
        .done(0.04),
    /* 비명: 사람 같지 않게 갈라진다 */
    k_scream: s => mouth(new Sf(0.8, s), {...SCREAM, d: 0.55}, 0, 1, [1, 1.05, 0.96][s % 3], s + 21).room(0.24, 0.8, 0.4, 0.3).done(0.05),
    /* 울음 */
    k_wail: s => mouth(new Sf(0.7, s), {...CRY, d: 0.5}, 0, 1, [1, 1.06, 0.95][s % 3], s + 22).room(0.22, 0.8).done(0.05),
    /* 우르릉: 산과 하늘이 무너진다 */
    k_rumble: s => rubble(rubble(rumble(new Sf(1.35, s), 0, 1.2, 0.8, 1.1 * of3(s)), 0.05, 0.8, 0.8, 0.8), 0.4, 0.7, 0.7, 0.8).drive(1.3).room(0.2, 0.7).done(0.1),
    /* 큰 날개를 친다 */
    k_flap: s => whoosh(whoosh(new Sf(0.72, s), 0, 1, 0.55 * of3(s), 0.36), 0.3, 0.6, 0.66 * of3(s), 0.3).room(0.16, 0.5).done(0.04),
    /* ── 펫 ── */
    /* 마스티프가 문다: 크앙 */
    p_bite: s =>
      mouth(new Sf(0.6, s), {...GROWL, d: 0.34, at: 0.03}, 0, 1, [1, 1.08, 0.94][s % 3], s + 20)
        .modes({at: 0.3, L: [[1900, 0.8, 0.006], [3100, 0.6, 0.004]], v: 0.8})
        .noise({at: 0.3, d: 0.04, e: env(0.0006, 0.001, 0.006), f: 1300, q: 0.8, v: 1.1})
        .done(0.02),
    /* 컹 컹 컹 */
    p_bark: s => {
      const x = new Sf(1.15, s);
      for (const [at, k, v] of [[0, 1, 1], [0.29, 0.95, 0.95], [0.6, 1.05, 1]]) mouth(x, BIGDOG, at, v, k, s + Math.round(at * 100));
      return x.room(0.12, 0.5, 0.45, 0.4).done(0.08);
    },
    /* 유령 사냥개의 울음 */
    p_howl: s => mouth(new Sf(1.7, s), {...HOWL, d: 1.15}, 0, 1, 0.86 * of3(s), s + 23).room(0.32, 1.3, 0.3, 0.4).done(0.12),
    /* 고양이가 할퀸다: 샥 */
    p_claw: s => {
      const x = new Sf(0.36, s).noise({d: 0.2, e: flat(0.2, 0.012, 0.12), type: 'hp', f: 2600, q: 0.8, v: 0.4});
      for (let i = 0; i < 3; i++) swish(x, 0.02 + i * 0.026, 0.8, (1.35 + i * 0.14) * of3(s), 0.1);
      return x.done(0.02);
    },
    /* 홀리는 눈: 하악 */
    p_hiss: s => vent(new Sf(0.85, s), 0, 0.72, 1, [0.92, 1, 0.86][s % 3], CATHISS).room(0.1, 0.35).done(0.05),
    /* 한밤의 울음: 이야아옹 */
    p_yowl: s => mouth(new Sf(1.1, s), MEOW, 0, 1, [1, 0.97, 1.03][s % 3], s + 3).room(0.1, 0.5, 0.4, 0.15).done(0.06),
    /* 올빼미가 내리꽂힌다: 쉭 */
    p_dive: s => {
      const x = whoosh(new Sf(0.38, s), 0, 1, 0.95 * of3(s), 0.24);
      return x.noise({at: 0.16, d: 0.06, e: env(0.0012, 0.002, 0.01), f: 1500, q: 0.9, v: 0.6}).tone({at: 0.16, d: 0.1, e: env(0.002, 0.002, 0.018), f: path([[0, 380], [0.04, 200]]), v: 0.4}).room(0.09, 0.25).done(0.02);
    },
    /* 날개 회오리 */
    p_gale: s => {
      const x = strokes(new Sf(1.05, s), {...T.GALE, n: 3, gap: 0.24, d: 0.42}, 0, 1, 0.9 * of3(s));
      for (let i = 0; i < 5; i++) whoosh(x, i * 0.17, 0.35, 0.75, 0.16);
      return x.room(0.15, 0.45).done(0.05);
    },
    /* 부엉, 부엉 */
    p_hoot: s => hoot(hoot(hoot(new Sf(1.45, s), 0, 0.17, 0.75, 1.12 * of3(s)), 0.33, 0.17, 0.8, 1.12 * of3(s)), 0.66, 0.46, 1, 1.12 * of3(s)).room(0.22, 0.7, 0.4).done(0.08),
    /* ── 내가 맞음: 둔하게 퍽 ── */
    ouch: s => {
      const k = of3(s);
      return new Sf(0.34, s)
        .tone({d: 0.26, e: env(0.0012, 0.004, 0.0165), f: path([[0, 345 * k], [0.03, 230 * k], [0.2, 95 * k]]), v: 1.1})
        .noise({d: 0.16, e: env(0.001, 0.003, 0.0232), type: 'lp', f: 3159, q: 0.8, v: 1.94})
        .noise({d: 0.16, e: env(0.001, 0.004, 0.0256), f: 858 * k, q: 1.34, v: 0.86})
        .noise({d: 0.05, e: env(0.0004, 0.001, 0.0081), f: 3694, q: 0.8, v: 0.43})
        .drive(1.4)
        .room(0.085, 0.32)
        .done(0.02);
    }
  };
}
