/* ======================= v0.60 효과음 — 전직 기술 72 · 궁극 오의 6 =======================
   이름표 = 기술 이름표(WD), 뒤에 `_land`가 붙은 것은 떨어지거나 터질 때, `u_직업`은 궁극 오의. 값은 (씨앗) → 소리.
   언제 나는지는 05i의 표(SFX_CUE)에 있다. 글째로 배경 일꾼에게 넘어간다 → 바깥의 이름을 쓰지 않는다 */
function sfxSkills(M, B, K) {
  'use strict';
  const {TAU, env, hump, path, Sf} = M,
    {tick, flame, boom, bell, hits, strokes, blast, hiss, DOG, T} = B.kit,
    {flat, brass, organ, chime, pluck, harp, reed, cymbal, peep, moan, breath, laugh, slam, gun, gavel, clack, clang, shovel, blade, swish, whoosh, glass, chain, rubble, soil, shutter, claps, patter, paper, flap, bubbles, splash, sizzle, vent, arc, rumble, gallop, wheels} = K;
  const of3 = s => [1, 0.95, 1.05][s % 3]; // 벌마다 높이를 조금 다르게
  return {
    /* ── 교수 · 학회의 길 ── */
    /* 라틴어 구절: 활자가 떨어져 탁탁탁(0.33초 뒤부터 0.058초마다 박힌다) */
    latin: s => {
      const x = whoosh(new Sf(0.75, s), 0.04, 0.3, 0.8, 0.3);
      for (let i = 0; i < 4; i++) {
        const k = [1, 0.84, 1.12, 0.93][(i + s) % 4],
          at = 0.33 + i * 0.058;
        clack(x, at, 1, 1.55 * k).modes({at, L: [[1870 * k, 0.6, 0.016], [2950 * k, 0.5, 0.01], [4400 * k, 0.3, 0.006]], v: 0.5});
      }
      return x.room(0.13, 0.35).done(0.02);
    },
    /* 등불의 원: 불빛이 웅 하고 일렁인다 */
    lampring: s => {
      const k = of3(s),
        A = t => 0.72 + 0.28 * Math.sin(TAU * 4.5 * t),
        x = reed(new Sf(1.25, s), 0, [196 * k, 294 * k, 392 * k], 1.15, 0.5);
      for (let i = 0; i < x.n; i++) x.b[i] *= hump(1.2, 0.7)(i / 32000) * A(i / 32000);
      return flame(x, 0.05, 1.05, 0.22).room(0.25, 0.8).done(0.08);
    },
    /* 알파벳 스물여섯 자: 타자기처럼 타다다닥, 끝에 종이 딩(0.4초 뒤부터 0.025초마다) */
    alphabet: s => {
      const x = new Sf(1.6, s);
      for (let i = 0; i < 27; i++) {
        const at = 0.36 + i * 0.027 + x.r() * 0.014,
          k = 0.8 + x.r() * 0.45,
          v = 0.55 + x.r() * 0.45;
        clack(x, at, 0.6 * v, 1.9 * k).noise({at, d: 0.03, e: env(0.0003, 0.0006, 0.0045), f: 2400 * k, q: 0.75, v: 1.1 * v}).noise({at, d: 0.02, e: env(0.0003, 0.0004, 0.0018), type: 'hp', f: 3800, q: 0.7, v: 0.5 * v});
      }
      slam(x, 0.42, 0.3, 1.2);
      return chime(x, 1.13, 2093, 0.06, 0.12).room(0.12, 0.3).done(0.05);
    },
    /* 백과사전 낱장: 종이가 사락 벤다 */
    folio: s => {
      const x = new Sf(0.36, s),
        k = of3(s);
      x.grains(46, r => 0.26 * r, (t, r) => x.noise({at: t, d: 0.03, e: env(0.003, 0.0006, 0.004 + r() * 0.004), f: (2600 + r() * 3200) * k, q: 1.2, v: (0.4 + r() * 0.7) * Math.sin(Math.PI * Math.min(1, t / 0.27 + 0.06))}));
      return whoosh(x, 0, 0.55, 1.35 * k, 0.27).room(0.08, 0.2).done(0.02);
    },
    /* 거대한 깃펜: 사각 하고 크게 긋는다 */
    quill: s => {
      const x = new Sf(0.72, s);
      let a = 1,
        to = 1;
      const w = () => (x.r() < 0.005 && (to = 0.25 + x.r() * 0.75), (a += (to - a) * 0.012));
      x.noise({d: 0.5, e: flat(0.5, 0.05, 0.16), f: path([[0, 1700], [0.24, 3500 * of3(s)], [0.5, 2100]]), q: 1.3, v: 1.6, src: () => (x.r() * 2 - 1) * w()})
        .noise({d: 0.5, e: flat(0.5, 0.05, 0.16), type: 'hp', f: 4200, q: 0.7, v: 0.35, src: () => (x.r() * 2 - 1) * a})
        .noise({d: 0.5, e: flat(0.5, 0.05, 0.16), f: 820, q: 1, v: 0.7, src: () => (x.r() * 2 - 1) * a});
      return whoosh(x, 0, 0.5, 0.62, 0.55).room(0.12, 0.35).done(0.03);
    },
    /* 번개 새장: 지지직 모인다 */
    stormcage: s => {
      const x = new Sf(0.72, s);
      arc(x, 0, 0.3, 0.45);
      arc(x, 0.2, 0.42, 0.9);
      return x.tone({d: 0.62, e: t => (t < 0.58 ? (t / 0.58) ** 1.6 : Math.max(0, (0.62 - t) / 0.04)), f: path([[0, 420], [0.62, 1250]]), wave: 'saw', v: 0.1}).room(0.12, 0.35).done(0.02);
    },
    /* 새장이 떨어진다: 쇠창살이 철컹 */
    stormcage_land: s => {
      const x = new Sf(0.8, s);
      slam(x, 0, 0.6, 1.1);
      clang(x, 0, 1, 0.62 * of3(s), 0.16);
      clang(x, 0.045, 0.6, 0.86, 0.12);
      arc(x, 0.03, 0.28, 0.7);
      return x.drive(1.3).room(0.15, 0.5).done(0.04);
    },
    /* ── 교수 · 탐정의 길 ── */
    /* 수색 영장: 종이를 촥 펴고 도장을 쾅 */
    warrant: s => {
      const x = new Sf(0.72, s);
      paper(x, 0, 0.15, 1, 1.15, 34);
      slam(x, 0.16, 0.8, 1.35).drive(1.7);
      gavel(x, 0.16, 0.5, 1.1);
      return x.room(0.2, 0.5).done(0.03);
    },
    /* 순경 호출: 호루라기 */
    constable: s => {
      const x = new Sf(0.8, s);
      peep(x, 0, 0.2, 0.7);
      peep(x, 0.27, 0.42, 0.8);
      return x.room(0.22, 0.6, 0.35, 0.2).done(0.05);
    },
    /* 쇠사슬 수갑: 촤르륵 찰칵 */
    shackle: s => {
      const x = new Sf(0.62, s);
      chain(x, 0, 0.9, 1.1 * of3(s));
      x.modes({at: 0.34, L: [[2300, 0.8, 0.012], [3900, 0.7, 0.009], [5600, 0.4, 0.006], [1450, 0.5, 0.014]], v: 0.8}).modes({at: 0.4, L: [[1750, 0.8, 0.02], [3100, 0.7, 0.014], [4700, 0.4, 0.01]], v: 0.8});
      return x.room(0.1, 0.3).done(0.02);
    },
    /* 기소장: 판사의 망치 탕탕 */
    indict: s => {
      const x = new Sf(0.7, s);
      gavel(x, 0, 1, of3(s));
      gavel(x, 0.21, 0.9, 1.02 * of3(s));
      return x.room(0.24, 0.6).done(0.03);
    },
    /* 왕실 칙령: 나팔 두 마디와 쿵 */
    decree: s => {
      const x = new Sf(1.25, s);
      brass(x, 0, 466, 0.13, 0.6);
      brass(x, 0.15, 466, 0.1, 0.5);
      brass(x, 0.27, 622, 0.55, 0.75, {r: 0.2});
      brass(x, 0.27, 466, 0.55, 0.45, {r: 0.2});
      return slam(x, 0.27, 0.6, 1).room(0.25, 0.8).done(0.1);
    },
    /* 밀정: 귓속말 스스슥 */
    informers: s => {
      const x = new Sf(0.95, s),
        F = [[1, 0.6], [1.35, 1], [0.8, 0.75], [1.15, 1.1], [0.92, 0.7]];
      let t = 0;
      for (let i = 0; i < 4; i++) {
        const [k, h] = F[(i + s) % 5],
          d = [0.17, 0.12, 0.2, 0.15][(i + s) % 4],
          e = flat(d, d * 0.35, d * 0.5);
        x.noise({at: t, d, e, f: 1074 * k, q: 4.3, v: 1.4}).noise({at: t, d, e, f: 3026 * k * h, q: 5.6, v: 1.4}).noise({at: t, d, e, f: 4746, q: 7, v: 0.65});
        if (i % 2) x.noise({at: t - 0.03, d: d * 0.6, e: hump(d * 0.6), type: 'hp', f: 6000, q: 0.7, v: 0.4});
        t += d * 1.12;
      }
      return x.room(0.2, 0.45).done(0.03);
    },
    /* 풀려나며 퍽 */
    informers_land: s =>
      swish(new Sf(0.32, s), 0, 0.5, 0.9, 0.1)
        .tone({at: 0.05, d: 0.18, e: env(0.001, 0.005, 0.03), f: path([[0, 320 * of3(s)], [0.05, 120]]), v: 0.9})
        .noise({at: 0.05, d: 0.12, e: env(0.0006, 0.003, 0.016), type: 'lp', f: 3600, q: 0.8, v: 1.1})
        .noise({at: 0.05, d: 0.1, e: env(0.0006, 0.003, 0.014), f: 980, q: 0.9, v: 1.4})
        .drive(2)
        .room(0.1, 0.25)
        .done(0.02),
    /* ── 의사 · 병원의 길 ── */
    /* 구급상자: 걸쇠가 딸깍, 약병이 짤그랑 */
    firstaid: s => {
      const x = new Sf(0.62, s),
        k = of3(s);
      tick(x, 0, [[1450 * k, 0.8, 0.01], [2600 * k, 0.6, 0.006], [820 * k, 0.5, 0.014]], 0.6);
      tick(x, 0.07, [[1180 * k, 0.8, 0.012], [2150 * k, 0.6, 0.007], [690 * k, 0.5, 0.016]], 0.6);
      for (const [at, f, v] of [[0.14, 2480, 0.3], [0.19, 3120, 0.24], [0.28, 2790, 0.16]]) x.modes({at, L: [[f * k, 0.8, 0.06], [f * 2.3 * k, 0.5, 0.03], [f * 3.6 * k, 0.25, 0.015]], v});
      return x.room(0.12, 0.35).done(0.03);
    },
    /* 달군 인두: 지지직 지진다 */
    cautery: s => {
      const x = vent(new Sf(0.85, s), 0, 0.2, 0.5, 0.75 * of3(s));
      let z = 0;
      return x
        .noise({at: 0.01, d: 0.8, e: env(0.015, 0.24, 0.16), type: 'hp', f: 4000, q: 0.7, v: 0.9, src: () => ((z = z * 0.97 + (x.r() < 0.0142 ? x.r() * 2 : 0)), (x.r() * 2 - 1) * (0.12 + Math.min(1.5, z)))})
        .grains(44, r => 0.02 + 0.7 * r, (t, r) => x.noise({at: t, d: 0.02, e: env(0.0003, 0, 0.0032 * (0.5 + r())), f: 1500 * (0.6 + r()), q: 0.7, v: (0.3 + r() * 0.9) * (1 - t * 0.9)}))
        .room(0.12, 0.25)
        .done(0.04);
    },
    /* 의학 전서: 책장이 넘어가고 맑은 화음이 오른다 */
    medbook: s => {
      const x = new Sf(1.5, s);
      paper(x, 0, 0.24, 0.9, 1, 24);
      [[440, 0.12], [554, 0.19], [659, 0.26], [880, 0.33], [1109, 0.4]].forEach(([f, at]) => harp(x, at, f * (s % 2 ? 1 : 1.122), 0.7));
      return x.room(0.24, 0.8, 0.35).done(0.12);
    },
    /* 약초원: 잎이 사르르, 물방울 */
    physic: s => {
      const x = new Sf(0.95, s);
      x.grains(120, r => 0.72 * r, (t, r) => x.noise({at: t, d: 0.034, e: env(0.004, 0.001, 0.005 + r() * 0.006), f: 2000 + r() * 2800, q: 1.1, v: (0.35 + r() * 0.6) * Math.sin(Math.PI * Math.min(1, t / 0.72 + 0.12))}));
      x.noise({d: 0.8, e: hump(0.8, 0.7), f: 3200, q: 0.7, v: 0.35});
      return bubbles(x, 0.35, 0.4, 4, 0.12, 700).room(0.14, 0.4).done(0.04);
    },
    /* 소생술: 심장이 다시 뛰고, 숨을 크게 들이쉰다 */
    revival: s => {
      const x = new Sf(2.1, s);
      for (const [at, v] of [[0, 0.8], [0.17, 0.6], [0.5, 1], [0.67, 0.75]]) x.tone({at, d: 0.16, e: env(0.004, 0.012, 0.03), f: path([[0, 210], [0.06, 120]]), wave: 'tri', v}).noise({at, d: 0.12, e: env(0.003, 0.008, 0.02), type: 'lp', f: 760, q: 1, v: 1.5 * v});
      breath(x, 0.85, 0.5, 1, true);
      [[440, 1.2], [554, 1.27], [659, 1.34], [880, 1.41], [1319, 1.5]].forEach(([f, at]) => harp(x, at, f, 0.6));
      return x.room(0.25, 0.8, 0.35).done(0.15);
    },
    /* 석탄산 분무: 분무기를 치익(1초마다라 짧고 작게) */
    carbolic: s => {
      const k = of3(s);
      return vent(tick(new Sf(0.42, s), 0, [[1500 * k, 0.6, 0.006], [2700 * k, 0.4, 0.004]], 0.3), 0.012, 0.36, 1, k).room(0.08, 0.25).done(0.03);
    },
    /* ── 의사 · 독물의 길 ── */
    /* 비소 연기: 스으윽 타오르는 연기 */
    arsenic: s => {
      const x = vent(new Sf(1.05, s), 0, 0.95, 0.7, 0.5 * of3(s));
      x.noise({d: 0.98, e: hump(0.98, 0.6), f: path([[0, 700], [0.3, 1500], [0.98, 800]]), q: 1.1, v: 0.9});
      return x.grains(12, r => 0.04 + 0.6 * r, (t, r) => x.noise({at: t, d: 0.014, e: env(0.0006, 0, 0.002 + r() * 0.002), f: 1800 + r() * 2200, q: 0.9, v: 0.2 + r() * 0.25})).room(0.13, 0.4).done(0.05);
    },
    /* 독 주사: 바늘이 픽픽픽 */
    syringe: s => {
      const x = new Sf(0.34, s);
      for (let i = 0; i < 5; i++) {
        const at = i * 0.034,
          k = (0.9 + x.r() * 0.25) * of3(s);
        x.noise({at, d: 0.05, e: env(0.0006, 0.001, 0.009), f: path([[0, 5200 * k], [0.03, 2600 * k]]), q: 1.6, v: 1}).tone({at, d: 0.05, e: env(0.0006, 0, 0.01), f: path([[0, 2300 * k], [0.03, 1100 * k]]), v: 0.3});
      }
      return x.room(0.09, 0.22).done(0.02);
    },
    /* 만 가지 독: 병이 깨지고 부글부글 끓는다 */
    toxins: s => {
      const x = new Sf(1.35, s);
      glass(x, 0, 0.8, 0.9, 2, 7, 0.5);
      bubbles(x, 0.12, 0.95, 30, 0.5, 380);
      return sizzle(x, 0.15, 1.05, 0.28, 3400).noise({at: 0.1, d: 1, e: hump(1, 0.5), f: 620, q: 0.9, v: 0.6}).room(0.15, 0.5).done(0.06);
    },
    /* 독벌레 병: 벌레 떼가 위잉 */
    vermin: s => {
      const x = new Sf(0.7, s);
      for (const [f, v, w] of [[228, 0.5, 7], [287, 0.42, 9.5], [196, 0.4, 5.5], [341, 0.26, 12]]) {
        let ph = x.r();
        const p0 = x.r() * 6;
        x.noise({d: 0.66, e: hump(0.66, 0.85), type: 'hp', f: 620, q: 0.9, v, src: t => ((ph += (f * of3(s) * (1 + 0.07 * Math.sin(TAU * w * t + p0)) * (1 + (x.r() - 0.5) * 0.05)) / 32000), (ph -= ph | 0), (2 * ph - 1) * (0.75 + 0.25 * Math.sin(TAU * (w * 3) * t)))});
      }
      return x.room(0.07, 0.2).done(0.04);
    },
    /* 독물 웅덩이: 꿀렁 */
    toxpool: s => {
      const x = new Sf(1.05, s);
      for (const [at, k, v] of [[0, 1, 1], [0.24, 0.82, 0.8], [0.52, 1.12, 0.65]])
        x.tone({at, d: 0.26, e: hump(0.26, 0.7), f: path([[0, 300 * k], [0.12, 520 * k], [0.26, 760 * k]]), vib: 0.05, vf: 23, v: 0.7 * v}).noise({at, d: 0.24, e: hump(0.24, 0.6), f: path([[0, 560 * k], [0.24, 1250 * k]]), q: 3, v: 1.5 * v});
      return bubbles(x, 0.05, 0.85, 14, 0.4, 420).room(0.16, 0.5).done(0.05);
    },
    /* 비소 거울: 유리관에 방울이 똑, 똑 */
    arsenicmirror: s => {
      const x = new Sf(0.75, s);
      for (const [at, k, v] of [[0, 1, 1], [0.21, 1.18, 0.75], [0.4, 0.9, 0.6]]) x.tone({at, d: 0.1, e: env(0.002, 0.002, 0.02), f: path([[0, 620 * k * of3(s)], [0.05, 1500 * k * of3(s)]]), v: 0.9 * v}).modes({at: at + 0.03, L: [[2637 * k, 0.5, 0.07], [5370 * k, 0.25, 0.03]], v: 0.22 * v, soft: 0.004});
      return x.room(0.24, 0.7, 0.35).done(0.05);
    },
    /* 거울이 쨍그랑 */
    arsenicmirror_land: s => glass(new Sf(0.75, s).noise({d: 0.03, e: env(0.0004, 0.001, 0.006), f: 2600, q: 0.7, v: 1.2}), 0.004, 1, 1.08 * of3(s), 3, 9, 0.62).room(0.13, 0.4).done(0.03),
    /* ── 사냥꾼 · 사냥터의 길 ── */
    /* 표적 찍기: 과녁에 탁탁탁 */
    mark: s => {
      const x = new Sf(0.42, s);
      for (const [at, k, v] of [[0.03, 1, 1], [0.1, 1.12, 0.8], [0.16, 0.9, 0.75]]) clack(swish(x, Math.max(0, at - 0.03), 0.3 * v, 1.7, 0.05), at, v, 1.3 * k * of3(s)).noise({at, d: 0.05, e: env(0.0006, 0.002, 0.009), type: 'lp', f: 2600, q: 0.8, v: 0.8 * v});
      return x.room(0.1, 0.25).done(0.02);
    },
    /* 사냥터 지키기: 말뚝이 쿵쿵쿵 박힌다 */
    warden: s => {
      const x = new Sf(0.65, s);
      for (const [at, k, v] of [[0, 1, 1], [0.1, 1.12, 0.85], [0.2, 0.9, 0.9]]) {
        slam(x, at, 0.55 * v, 1.25 * k * of3(s));
        clack(x, at, 0.65 * v, 0.62 * k);
      }
      return soil(x.drive(1.4), 0.04, 0.4, 0.4, 14).room(0.13, 0.35).done(0.03);
    },
    /* 몰이꾼들: 몽둥이가 딱 */
    beaters: s => {
      const x = whoosh(new Sf(0.34, s), 0, 0.5, 0.75, 0.14),
        k = of3(s);
      return clack(x, 0.06, 1, 1.15 * k)
        .noise({at: 0.06, d: 0.09, e: env(0.0007, 0.003, 0.014), type: 'lp', f: 2600, q: 0.8, v: 0.8})
        .drive(1.5)
        .room(0.09, 0.22)
        .done(0.02);
    },
    /* 수배 전단: 종이가 펄럭이며 날아간다 */
    wanted: s => {
      const x = paper(new Sf(0.5, s), 0, 0.42, 0.6, 0.85 * of3(s), 13);
      for (let i = 0; i < 4; i++) flap(x, i * 0.085, 0.9 - i * 0.14, (1.7 + i * 0.1) * of3(s), 0.075);
      return x.room(0.09, 0.25).done(0.03);
    },
    /* 전단이 팍 붙는다 */
    wanted_land: s => {
      const k = of3(s);
      return paper(new Sf(0.3, s), 0.02, 0.12, 0.5, 1.2, 40)
        .noise({d: 0.05, e: env(0.0005, 0.001, 0.008), type: 'lp', f: 5200 * k, q: 0.8, v: 1.2})
        .noise({d: 0.06, e: env(0.0005, 0.002, 0.011), f: 1500 * k, q: 0.8, v: 1.4})
        .drive(1.4)
        .room(0.1, 0.25)
        .done(0.02);
    },
    /* 큰 사냥: 사냥꾼들이 잇달아 쏜다 */
    grandhunt: s => {
      const x = new Sf(1.15, s);
      for (const [at, k, v] of [[0, 1, 1], [0.1, 1.16, 0.7], [0.17, 0.9, 0.85], [0.31, 1.08, 0.7], [0.36, 0.96, 0.8], [0.51, 1.2, 0.55]]) gun(x, at + x.r() * 0.02, 0.8 * v, k * of3(s), 1.1);
      return x.drive(3.2).room(0.16, 0.6, 0.5, 0.45).done(0.05);
    },
    /* 탄이 떨어져 흙이 퍽 튄다 */
    grandhunt_land: s => soil(boom(new Sf(0.62, s), 0, 0.8, of3(s)).drive(1.8), 0.05, 0.3, 0.25, 10).room(0.12, 0.35).done(0.03),
    /* 공중의 은화: 핑 떠오르고, 탕 맞힌다 */
    skycoin: s => {
      const x = new Sf(1.2, s),
        k = of3(s),
        coin = (at, f, v, tau) => x.modes({at, L: [[f * k, 1, tau], [f * 1.685 * k, 0.68, tau * 0.85], [f * 2.647 * k, 0.2, tau * 0.6], [f * 0.603 * k, 0.15, tau * 0.5]], v});
      coin(0, 3001, 0.5, 0.13);
      x.tone({at: 0.01, d: 0.3, e: hump(0.3, 0.5), f: 3001 * k, v: 0.12, am: t => 0.5 + 0.5 * Math.sin(TAU * 26 * t)});
      gun(x, 0.3, 1, 1.05, 1.2).drive(2.6);
      for (const [at, f] of [[0.36, 3300], [0.47, 3700], [0.6, 3100], [0.7, 3500], [0.77, 3300]]) coin(at, f, 0.13, 0.05);
      return x.room(0.18, 0.6, 0.45, 0.35).done(0.05);
    },
    /* ── 사냥꾼 · 현상금의 길 ── */
    /* 갈고리 밧줄: 휭휭 돌리다 던진다 */
    grapple: s => {
      const x = new Sf(0.62, s);
      strokes(x, {...T.GALE, n: 3, gap: 0.13, d: 0.17, k2: 1.12, f0: 520, f1: 1150, f2: 560}, 0, 1, of3(s));
      return x.modes({at: 0.36, L: [[1720, 0.7, 0.05], [2890, 0.6, 0.035], [4400, 0.35, 0.02]], v: 0.1}).room(0.09, 0.25).done(0.03);
    },
    /* 사냥칼: 휙(벨 때마다 한 번) */
    huntknife: s => blade(whoosh(new Sf(0.36, s), 0, 1, 0.92 * of3(s), 0.26), 0.07, 0.18, 0.9).room(0.12, 0.35).done(0.03),
    /* 사냥 나팔: 뿌우 */
    horn: s => {
      const x = new Sf(1.2, s);
      brass(x, 0, 262, 0.2, 0.7, {a: 0.06});
      brass(x, 0.2, 392, 0.68, 1, {a: 0.06, r: 0.3});
      return x.room(0.3, 1, 0.35, 0.25).done(0.1);
    },
    /* 사냥 마차: 말발굽과 바퀴, 방울 */
    coach: s => {
      const x = new Sf(1.55, s);
      gallop(x, 0, 1.4, 1, 1.05, 0.42);
      gallop(x, 0.08, 1.3, 0.6, 0.93, 0.43);
      wheels(x, 0.05, 1.3, 0.12, 1);
      x.grains(14, (r, i) => 0.05 + i * 1.2 + r * 0.03, (t, r) => x.modes({at: t, L: [[4300 + r() * 500, 0.8, 0.045], [6700 + r() * 600, 0.4, 0.025]], v: 0.05 * Math.sin(Math.PI * Math.min(0.9, t / 1.3 + 0.08))}));
      return x.room(0.09, 0.45).done(0.12);
    },
    /* 몰이사냥: 산탄이 사방으로 흩어진다 */
    drive: s => {
      const x = new Sf(0.62, s);
      gun(x, 0, 0.8, 0.95, 1);
      gun(x, 0.05, 0.6, 1.15, 0.8);
      x.grains(22, r => 0.03 + 0.24 * r, (t, r) => x.noise({at: t, d: 0.03, e: env(0.0006, 0, 0.006), f: 2200 + r() * 2600, q: 1.8, v: 0.5 * (1 - t * 2)}));
      return x.drive(3).room(0.12, 0.4, 0.5, 0.3).done(0.03);
    },
    /* 여덟 방위에서 한꺼번에 펑 */
    drive_land: s => {
      const x = new Sf(1, s);
      for (const [at, k] of [[0, 1.25], [0.018, 0.9], [0.04, 1.1], [0.07, 0.8]]) boom(x, at, k, 0.7);
      return soil(x.drive(2.3), 0.08, 0.5, 0.35, 18).room(0.18, 0.6, 0.5, 0.25).done(0.04);
    },
    /* 추격대: 다그닥 다그닥 */
    posse: s => wheels(gallop(gallop(new Sf(1.2, s), 0, 1.1, 1, 0.98 * of3(s), 0.42), 0.08, 1.02, 0.5, 0.88, 0.43), 0.05, 1, 0.07, 0.9).room(0.09, 0.5).done(0.08),
    /* ── 묘지기 · 묘지의 길 ── */
    /* 흙더미 뒤집기: 삽이 푹 박히고 흙이 촤악 */
    upheave: s => {
      const x = new Sf(0.75, s);
      x.noise({d: 0.13, e: hump(0.13, 0.7), f: path([[0, 1500], [0.13, 3000]]), q: 1.4, v: 0.9});
      slam(x, 0.1, 0.62, 1.1 * of3(s)).drive(1.5);
      x.noise({at: 0.11, d: 0.42, e: hump(0.42, 0.45), f: path([[0, 700], [0.1, 1500], [0.42, 800]]), q: 0.8, v: 0.9});
      return soil(x, 0.13, 0.5, 1, 46).room(0.1, 0.3).done(0.03);
    },
    /* 묘비 던지기: 부웅 */
    tombstone: s => strokes(new Sf(0.5, s), {...T.GALE, n: 1, d: 0.42, f0: 380, f1: 900, f2: 420}, 0, 1, of3(s)).room(0.1, 0.3).done(0.03),
    /* 묘비가 쿠웅, 돌이 갈라진다 */
    tombstone_land: s => rubble(slam(new Sf(0.85, s), 0, 1, 0.9 * of3(s)).drive(2.4), 0.05, 0.8, 0.9, 0.7).room(0.16, 0.5, 0.45, 0.15).done(0.03),
    /* 영구 마차: 말발굽과 바퀴 */
    hearse: s => {
      const x = new Sf(1.7, s);
      gallop(x, 0, 1.55, 1, 0.94, 0.44);
      gallop(x, 0.09, 1.45, 0.55, 0.84, 0.45);
      wheels(x, 0.05, 1.4, 0.2, 0.78);
      return x.room(0.11, 0.55).done(0.12);
    },
    /* 무덤 일꾼들: 삽이 챙강 */
    diggers: s => soil(shovel(whoosh(new Sf(0.45, s), 0, 0.4, 0.85, 0.12), 0.06, 1, 1.02 * of3(s)), 0.08, 0.26, 0.4, 14).drive(1.17).room(0.11, 0.25).done(0.03),
    /* 땅울림: 쿵(칠 때마다 한 번) */
    tremor: s => {
      const x = new Sf(0.75, s);
      slam(x, 0, 1, 0.82 * of3(s));
      slam(x, 0.03, 0.5, 0.6).drive(2.6);
      rumble(x, 0.02, 0.55, 0.22);
      return soil(x, 0.05, 0.45, 0.25, 12).room(0.2, 0.55).done(0.04);
    },
    /* 꺼지는 땅: 우르르 무너져 내린다 */
    sinkhole: s => {
      const x = new Sf(1.35, s);
      rumble(x, 0, 1.25, 1, 1.05);
      rubble(x, 0.1, 0.8, 0.95, 0.62);
      rubble(x, 0.45, 0.65, 0.8, 0.62);
      return soil(x, 0.1, 1, 0.8, 60).drive(1.3).room(0.15, 0.5).done(0.08);
    },
    /* ── 묘지기 · 파수의 길 ── */
    /* 사방 사격: 총 여럿이 거의 한꺼번에 */
    roundfire: s => {
      const x = new Sf(0.55, s);
      for (const [at, k, v] of [[0, 1.05, 1], [0.024, 1.25, 0.75], [0.052, 0.95, 0.8], [0.085, 1.35, 0.6]]) gun(x, at, 0.75 * v, k * of3(s), 0.7);
      return x.drive(3.4).room(0.1, 0.35, 0.5, 0.35).done(0.03);
    },
    /* 납탄 비: 후두두둑 쏟아진다 */
    leadrain: s => patter(patter(new Sf(1.15, s), 0, 1.02, 58, 1, of3(s)), 0.05, 0.9, 40, 0.5, 1.6).room(0.15, 0.3).done(0.05),
    /* 숨 멈춘 한 발: 한 발과 긴 메아리 */
    longshot: s => {
      const x = gun(new Sf(1.5, s), 0, 1.1, 0.88 * of3(s), 1.7);
      x.noise({at: 0.02, d: 1.2, e: env(0.012, 0.02, 0.26), type: 'lp', f: path([[0, 2600], [1.2, 700]]), q: 0.7, v: 0.3}).drive(3.6);
      return x.room(0.2, 0.9, 0.45, 0.8).done(0.12);
    },
    /* 세 번 연달아 쏘기: 탕(쏠 때마다 한 번) */
    tripleshot: s => gun(new Sf(0.5, s), 0, 1, 1.08 * of3(s), 0.9).drive(3.6).room(0.09, 0.35, 0.5, 0.4).done(0.02),
    /* 불꽃 신호탄: 피이융 솟는다 */
    flares: s => {
      const x = new Sf(0.78, s).noise({d: 0.12, e: env(0.002, 0.004, 0.025), type: 'lp', f: 2100, q: 0.8, v: 0.9});
      for (const [at, k, v] of [[0.01, 0.8, 1], [0.1, 0.96, 0.6]]) {
        const e = t => Math.min(1, t / 0.05) * (t < 0.36 ? 1 : Math.exp(-(t - 0.36) / 0.08));
        x.tone({at, d: 0.62, e, f: path([[0, 720 * k], [0.5, 1900 * k]]), vib: 0.014, vf: 19, v: 0.13 * v}).noise({at, d: 0.62, e, f: path([[0, 1500 * k], [0.5, 3900 * k]]), q: 1.1, v: 1.2 * v});
      }
      return x.room(0.16, 0.5).done(0.04);
    },
    /* 신호탄이 불덩이로 퍼엉 */
    flares_land: s => {
      const x = new Sf(0.85, s).noise({d: 0.18, e: hump(0.18, 0.45), type: 'lp', f: path([[0, 1100], [0.05, 2600], [0.18, 800]]), q: 0.8, v: 1.3});
      boom(x, 0.008, 0.95, 0.9).drive(1.8);
      return flame(x, 0.04, 0.68, 0.5).room(0.12, 0.4).done(0.04);
    },
    /* 보비의 밤샘: 작은 털북숭이가 컁 */
    vigildogs: s => {
      const x = new Sf(0.5, s);
      for (const [at, k, v] of s % 2 ? [[0, 1, 1], [0.17, 1.08, 0.85]] : [[0, 1.06, 1]]) x.voice({...DOG, f0: DOG.f0 * 1.42 * k, d: 0.15, F1: 1050, F2: 2450}, {at, v, seed: s + 40 + Math.round(at * 100)});
      return x.done(0.03);
    },
    /* 야경꾼의 등불: 딱딱이를 치고 빛을 비춘다 */
    vigildogs_land: s => {
      const x = new Sf(0.6, s);
      for (const [at, v] of [[0, 1], [0.085, 0.8]]) clack(x, at, v, 1.7 * of3(s));
      return x.noise({at: 0.06, d: 0.4, e: hump(0.4, 0.5), f: path([[0, 900], [0.12, 2100], [0.4, 1000]]), q: 1.6, v: 0.6}).room(0.2, 0.55).done(0.04);
    },
    /* ── 사진사 · 사진관의 길 ── */
    /* 그림자 조수: 그림자가 스윽 물고 지나간다 */
    shadowaide: s => {
      const x = moan(new Sf(0.55, s), 0, 0.8, 0.82 * of3(s), 0.42);
      return tick(x, 0.24, [[1500, 0.7, 0.008], [2500, 0.5, 0.005]], 0.6).noise({at: 0.24, d: 0.05, e: env(0.0006, 0.001, 0.008), f: 1200, q: 0.8, v: 1}).room(0.16, 0.5).done(0.04);
    },
    /* 단두 셔터: 큰 날이 쉭, 철컥 */
    dropshutter: s => shutter(blade(whoosh(new Sf(0.4, s), 0, 0.8, 1.1, 0.16), 0.03, 0.25, 0.78 * of3(s), 0.05), 0.1, 1, 0.82 * of3(s)).room(0.09, 0.25).done(0.02),
    /* 단체 사진: 찰칵, 섬광 가루가 펑 */
    groupphoto: s => {
      const x = new Sf(1.05, s);
      shutter(x, 0, 0.9, 0.85);
      blast(x, T.FLASH, 0.1, 1, 0.85).drive(1.6);
      return hiss(x, T.FLASH, 0.1, 1.1).room(0.17, 0.7).done(0.05);
    },
    /* 혼이 찍힌 건판: 찰칵, 넋이 휘이 빨려 든다 */
    soulplate: s => {
      const x = shutter(new Sf(0.75, s), 0, 1, 1.05 * of3(s));
      return moan(x, 0.08, 0.8, 1.35 * of3(s), 0.5).room(0.2, 0.7, 0.35).done(0.05);
    },
    /* 긴 암막: 천이 펄럭 */
    longcloth: s => {
      const x = new Sf(0.5, s),
        k = of3(s);
      for (let i = 0; i < 4; i++) flap(x, i * 0.072, [1, 0.75, 0.9, 0.55][i], [0.72, 0.95, 0.8, 1.05][i] * k, 0.09);
      return x.tone({d: 0.1, e: env(0.004, 0.004, 0.02), f: path([[0, 260 * k], [0.08, 150 * k]]), v: 0.5}).room(0.1, 0.25).done(0.03);
    },
    /* 하늘과 지하: 바람이 불고 셔터가 찰칵 */
    skybelow: s => {
      const x = new Sf(0.95, s);
      strokes(x, {...T.GALE, n: 1, d: 0.75, f0: 480, f1: 1350, f2: 620}, 0, 0.9, of3(s));
      return shutter(x, 0.26, 1, 0.92).room(0.2, 0.7).done(0.05);
    },
    /* 하늘의 빛줄기가 꽂힌다 */
    skybelow_land: s => {
      const k = of3(s),
        x = blast(new Sf(0.5, s), {...T.FLASH, t: 0.06, h: 0.012, ck: 0.7}, 0, 0.9, 1.35 * k);
      return chime(x, 0.005, 1568 * k, 0.4, 0.12).room(0.17, 0.5).done(0.03);
    },
    /* ── 사진사 · 심령 사진의 길 ── */
    /* 섬광 한 방: 파앗 */
    flashbolt: s => {
      const k = of3(s),
        x = blast(new Sf(0.46, s), {...T.FLASH, a: 0.003, h: 0.014, t: 0.05, ck: 0.8}, 0, 1, 1.25 * k).drive(1.4);
      return x.noise({at: 0.02, d: 0.36, e: env(0.006, 0.01, 0.075), type: 'hp', f: 2700, q: 0.7, v: 0.4}).room(0.12, 0.4).done(0.03);
    },
    /* 삼각대 다섯: 나무 다리가 딱딱딱 */
    fivetripods: s => {
      const x = new Sf(0.72, s);
      [0, 0.085, 0.16, 0.25, 0.33].forEach((at, i) => clack(x, at, [1, 0.8, 0.9, 0.75, 1][i], [1.3, 1.5, 1.38, 1.6, 1.2][i] * of3(s)));
      return tick(x, 0.42, [[1900, 0.6, 0.014], [3100, 0.5, 0.01]], 0.3).room(0.12, 0.3).done(0.03);
    },
    /* 깨지는 건판: 유리판들이 스르릉 떠오른다 */
    plateshatter: s => {
      const x = new Sf(0.95, s);
      for (let i = 0; i < 5; i++) blade(x, i * 0.1, 0.7 - i * 0.05, (0.8 + i * 0.09) * of3(s), 0.12);
      return x.noise({d: 0.75, e: hump(0.75, 0.8), f: path([[0, 2400], [0.75, 5600]]), q: 3, v: 0.55}).room(0.22, 0.7, 0.35).done(0.05);
    },
    /* 건판이 와장창 */
    plateshatter_land: s => {
      const x = new Sf(0.85, s).noise({d: 0.05, e: env(0.0004, 0.002, 0.009), type: 'lp', f: 6500, q: 0.8, v: 1.5}).tone({d: 0.14, e: env(0.001, 0.004, 0.03), f: path([[0, 260], [0.05, 120]]), v: 0.7});
      return glass(x, 0.004, 1.1, 0.8 * of3(s), 3, 10, 0.72).room(0.14, 0.45).done(0.03);
    },
    /* 양화와 음화: 하나는 화르, 하나는 쨍 */
    posneg: s =>
      s % 2
        ? flame(new Sf(0.42, s).noise({d: 0.14, e: hump(0.14, 0.45), type: 'lp', f: path([[0, 900], [0.04, 2600], [0.14, 900]]), q: 0.8, v: 1.2}), 0.01, 0.36, 0.75).room(0.09, 0.25).done(0.03)
        : new Sf(0.42, s).noise({d: 0.04, e: env(0.0004, 0.001, 0.007), f: 3200, q: 0.8, v: 0.8}).modes({L: [[2790, 0.7, 0.07], [4180, 0.6, 0.055], [6230, 0.4, 0.035], [8900, 0.2, 0.018]], v: 0.55}).room(0.13, 0.4).done(0.03),
    /* 연속 섬광: 팟(내리꽂힐 때마다) */
    flashburst: s => blast(new Sf(0.28, s), {...T.FLASH, a: 0.002, h: 0.008, t: 0.028, ck: 0.9, lt: 0.03}, 0, 1, [1.3, 1.55, 1.12][s % 3]).drive(1.3).room(0.1, 0.25).done(0.02),
    /* 사진 총: 필름을 드르륵 감는다 */
    photogun: s => {
      const x = new Sf(0.45, s);
      for (let i = 0; i < 8; i++) {
        const at = i * 0.03 + x.r() * 0.006,
          k = 0.92 + x.r() * 0.16;
        tick(x, at, [[1476 * k, 0.6, 0.004], [2670 * k, 0.6, 0.003]], 0.5).noise({at, d: 0.03, e: env(0.0003, 0.0006, 0.004), f: 3034 * k * of3(s), q: 0.74, v: 0.75});
      }
      return x.noise({d: 0.27, e: hump(0.27, 1), f: 1700, q: 1.4, v: 0.3}).room(0.07, 0.17).done(0.02);
    },
    /* 찰칵 */
    photogun_land: s => shutter(new Sf(0.24, s), 0, 1, 1.06 * of3(s)).room(0.065, 0.15).done(0.02),
    /* ── 곡예사 · 무대의 길 ── */
    /* 팡파르: 빰빠밤 */
    fanfare: s => {
      const x = new Sf(0.95, s),
        k = s % 2 ? 1 : 1.122;
      brass(x, 0, 392 * k, 0.11, 0.7, {a: 0.02, r: 0.03});
      brass(x, 0.12, 392 * k, 0.1, 0.65, {a: 0.02, r: 0.03});
      brass(x, 0.23, 523 * k, 0.48, 0.8, {a: 0.03, r: 0.2});
      brass(x, 0.23, 392 * k, 0.48, 0.5, {a: 0.03, r: 0.2});
      return x.room(0.24, 0.7).done(0.06);
    },
    /* 숨죽인 객석: 다 같이 헉, 작은북이 자르르 */
    hush: s => {
      const x = new Sf(1.15, s);
      for (const [at, d, v] of [[0, 0.46, 1], [0.03, 0.42, 0.85], [0.07, 0.48, 0.8], [0.02, 0.38, 0.75], [0.1, 0.42, 0.6]]) breath(x, at, d, v, true);
      return breath(x, 0.62, 0.4, 0.22, false).room(0.3, 1).done(0.1);
    },
    /* 느린 왈츠: 쿵 짝 짝 */
    slowwaltz: s => {
      const x = new Sf(1.65, s),
        [lo, a] = s % 2 ? [220, [440, 554, 659]] : [165, [415, 494, 659]];
      reed(x, 0, [lo, lo * 2], 0.34, 0.6).noise({d: 0.06, e: env(0.001, 0.003, 0.012), type: 'lp', f: 1200, q: 0.8, v: 0.5});
      for (const at of [0.5, 1]) reed(x, at, a, 0.27, 0.42);
      return x.room(0.24, 0.7).done(0.12);
    },
    /* 리본 두 줄기: 비단이 휘릭 */
    ribbons: s => strokes(new Sf(0.4, s), {...T.LENS, d: 0.3, ad: 0.35, am: 21, f0: 900, f1: 2600, f2: 1100, to: 0, me: 0, bo: 0.2}, 0, 1, of3(s)).room(0.1, 0.25).done(0.03),
    /* 기립 박수: 박수와 환호 */
    ovation: s => {
      const x = new Sf(2.1, s),
        E = u => Math.min(1, u * 6) * (u < 0.55 ? 1 : (1 - u) / 0.45);
      claps(x, 0, 1.9, 300, 1, E);
      for (const [at, k, v] of [[0.08, 1, 0.4], [0.2, 1.25, 0.32], [0.34, 0.85, 0.36]]) {
        const F = path([[0, 480 * k], [0.25, 760 * k], [0.9, 560 * k]]);
        for (const [q, a] of [[1, 1], [2, 0.7], [3, 0.4]]) x.tone({at, d: 0.9, e: hump(0.9, 0.6), f: t => F(t) * q, vib: 0.012, vf: 6, v: 0.16 * v * a});
        x.noise({at, d: 0.9, e: hump(0.9, 0.6), f: t => F(t) * 2, q: 3, v: v});
      }
      return x.room(0.28, 1).done(0.2);
    },
    /* 나이아가라 외줄: 줄이 팅 울리고 물결이 퍼진다 */
    tightrope: s => {
      const x = new Sf(0.8, s);
      pluck(x, 0, 247 * of3(s), 0.7, 0.16);
      return splash(x, 0.03, 0.9, 0.9 * of3(s), 0.62).room(0.14, 0.45).done(0.05);
    },
    /* ── 곡예사 · 칼의 길 ── */
    /* 칼 네 자루: 챙 */
    fourknives: s => blade(clang(new Sf(0.34, s), 0, 0.6, 1.5 * of3(s), 0.05), 0, 0.9, 1.05 * of3(s), 0.075).room(0.1, 0.3).done(0.03),
    /* 색종이 소나기: 사르르 쏟아진다 */
    confettirain: s => {
      const x = new Sf(1, s);
      x.grains(120, r => 0.85 * r, (t, r) => x.noise({at: t, d: 0.03, e: env(0.004, 0.0006, 0.005 + r() * 0.004), f: 2300 + r() * 3000, q: 1.3, v: (0.4 + r() * 0.6) * Math.sin(Math.PI * Math.min(1, t / 0.88 + 0.1))}));
      return x.noise({d: 0.92, e: hump(0.92, 0.7), f: 3600, q: 0.7, v: 0.4}).room(0.13, 0.4).done(0.05);
    },
    /* 세 바퀴 돌기: 휙(돌 때마다) */
    triplespin: s => blade(whoosh(new Sf(0.3, s), 0, 1, 1.22 * of3(s), 0.2), 0.05, 0.16, 1.2).room(0.1, 0.3).done(0.02),
    /* 칼 던지기: 슈슈슉 */
    knifethrow: s => {
      const x = new Sf(0.45, s);
      for (let i = 0; i < 4; i++) blade(whoosh(x, i * 0.05, 1 - i * 0.1, (1.25 + i * 0.12) * of3(s), 0.12), i * 0.05 + 0.03, 0.12, 1.1 + i * 0.07, 0.04);
      return x.room(0.09, 0.25).done(0.02);
    },
    /* 춤추는 칼: 챙챙 부딪힌다 */
    dancingknives: s => {
      const x = new Sf(0.42, s);
      for (const [at, k, v] of [[0, 1, 1], [0.09, 1.22, 0.75]]) blade(clang(x, at, 0.75 * v, 1.22 * k * of3(s), 0.06), at, 0.8 * v, 0.92 * k, 0.08);
      return x.room(0.11, 0.35).done(0.03);
    },
    /* 칼의 물결: 칼들이 촤아 밀려간다 */
    knifetide: s => {
      const x = whoosh(new Sf(0.95, s), 0, 1, 0.8 * of3(s), 0.62);
      for (let i = 0; i < 8; i++) {
        const at = 0.05 + i * 0.06 + x.r() * 0.025;
        blade(clang(x, at, 0.28, 1 + x.r() * 0.5, 0.05), at, 0.16, 0.8 + x.r() * 0.4, 0.05);
      }
      return x.room(0.14, 0.45).done(0.04);
    },
    /* ── 궁극 오의 ── */
    /* 대강의: 큰 책을 탕 덮고, 책장이 파르르, 빛이 치솟는다 */
    u_professor: s => {
      const x = new Sf(1.9, s);
      slam(x, 0, 0.9, 1.25).drive(1.7);
      paper(x, 0.1, 0.9, 0.8, 0.95, 12);
      organ(x, 0.1, [220, 277, 330, 440], 1.5, 0.11);
      [[1319, 0.3], [1661, 0.42], [1976, 0.54], [2637, 0.68]].forEach(([f, at]) => x.modes({at, L: [[f, 0.7, 0.28], [f * 2.004, 0.3, 0.15], [f * 3.01, 0.15, 0.08]], v: 0.3, soft: 0.004}));
      return x.room(0.28, 1, 0.35).done(0.25);
    },
    /* 글자가 떨어져 텅 박힌다 */
    u_professor_land: s => {
      const p = [0.94, 1, 1.07][s % 3];
      return slam(new Sf(0.5, s), 0, 0.8, 1.2 * p).drive(1.6).modes({L: [[880 * p, 0.6, 0.11], [1320 * p, 0.5, 0.09], [2217 * p, 0.3, 0.05]], v: 0.35, soft: 0.002}).room(0.16, 0.45).done(0.03);
    },
    /* 만병통치: 맑은 종이 번지고 깊은 숨이 돈다 */
    u_doctor: s => {
      const x = new Sf(2.5, s);
      [[262, 0], [330, 0.07], [392, 0.14], [523, 0.21], [659, 0.28], [784, 0.36], [1047, 0.45], [1319, 0.55]].forEach(([f, at]) => harp(x, at, f, 0.7, 0.6));
      organ(x, 0.1, [262, 330, 392, 523], 2, 0.09);
      breath(x, 0.15, 0.8, 0.5, true);
      breath(x, 1, 0.9, 0.4);
      return bubbles(x, 0.45, 1, 8, 0.1, 760).room(0.32, 1.2, 0.3).done(0.3);
    },
    /* 일제 사격: 짧은 나팔 뒤에 총성이 쏟아진다 */
    u_hunter: s => {
      const x = new Sf(2.1, s);
      brass(x, 0, 392, 0.11, 0.6, {a: 0.02, r: 0.03});
      brass(x, 0.12, 523, 0.3, 0.8, {a: 0.03, r: 0.12});
      for (let i = 0; i < 13; i++) gun(x, 0.36 + i * 0.075 + x.r() * 0.03, 0.5 + x.r() * 0.35, 0.85 + x.r() * 0.45, 0.9);
      return x.drive(3).room(0.18, 0.7, 0.5, 0.45).done(0.15);
    },
    /* 탄이 꽂혀 터진다 */
    u_hunter_land: s => soil(boom(new Sf(0.55, s), 0, 0.72, 1).drive(2), 0.05, 0.3, 0.4, 10).room(0.12, 0.35).done(0.03),
    /* 장례 행렬: 조종이 울리고 마차 셋이 달려온다 */
    u_gravedigger: s => {
      const x = new Sf(2.6, s);
      bell(x, 0, 311, 0.95, 0.9);
      organ(x, 0.05, [147, 175, 220, 294], 1.9, 0.1);
      gallop(x, 0.3, 2.1, 0.55, 0.95, 0.31);
      gallop(x, 0.42, 1.9, 0.4, 1.12, 0.33);
      wheels(x, 0.35, 1.9, 0.3, 0.85);
      return x.room(0.22, 0.9, 0.35).done(0.3);
    },
    /* 일제 섬광: 섬광 가루가 잇달아 펑펑(0.12초마다 열넷) */
    u_photographer: s => {
      const x = new Sf(2.3, s);
      shutter(x, 0, 0.8, 0.8);
      for (let i = 0; i < 14; i++) blast(x, {...T.FLASH, a: 0.003, h: 0.012, t: 0.05, ck: 0.7}, 0.02 + i * 0.12 + x.r() * 0.045, 0.45 + x.r() * 0.55, 0.85 + x.r() * 0.75);
      x.drive(1.5);
      return hiss(x, {...T.FLASH, ht: 0.5, hi: 0.5}, 0.4, 1, 1.7).room(0.2, 0.8).done(0.2);
    },
    /* 대단원: 심벌즈와 나팔, 객석의 환호 */
    u_acrobat: s => {
      const x = new Sf(2.5, s),
        E = u => Math.min(1, u * 5) * (u < 0.5 ? 1 : (1 - u) / 0.5);
      cymbal(x, 0, 0.8, 0.4);
      slam(x, 0, 0.6, 1.1);
      brass(x, 0.02, 523, 0.12, 0.6, {a: 0.02, r: 0.03});
      brass(x, 0.16, 659, 0.12, 0.6, {a: 0.02, r: 0.03});
      brass(x, 0.3, 784, 0.75, 0.75, {a: 0.03, r: 0.3});
      brass(x, 0.3, 1047, 0.75, 0.4, {a: 0.03, r: 0.3});
      cymbal(x, 0.3, 0.7, 0.45);
      claps(x, 0.5, 1.9, 260, 0.6, E);
      return x.room(0.28, 1).done(0.25);
    }
  };
}
