/* ======================= v0.54 싸움터의 흔적 — 그림 도구 =======================
   시체·폐허를 그리는 판(TrG)과 부품. 장면은 12c_trace_scenes.js, 배치와 켜고 끄기는 12d_traces.js.
   한도(설계 docs/superpowers/specs/2026-12-24-battle-traces-design.md): 쓰러진 모습과 핏자국, 짐승의 갈비뼈까지.
   잘린 몸·속이 드러난 모습·아이의 시체·목을 맨 모습·십자가는 그리지 않는다.
   땅의 피는 어두운 밤색(밝기 40 이하)만. 붉은 경고(#ff3a2a)와 헷갈리지 않게 한다. */
const TRB = '#4c0d14', // 피(v0.55 밝힘: 땅보다 어두워 그림자처럼 보였다)
  TRB2 = '#380a0f', // 고인 피
  TRB3 = '#2c0c10', // 드러난 갈비 사이
  TRB4 = '#5e2a28', // 천에 밴 얼룩
  TRB5 = '#5a0c14', // v0.55 마르는 피
  TRB6 = '#7e0f18', // v0.55 밝은 피
  TR_BLOOD = new Set([TRB, TRB2, TRB3, TRB4, TRB5, TRB6]);
const trDk = (c, t = 0.36) => pxMix(c, '#0a0812', t),
  trLt = (c, t = 0.18) => pxMix(c, '#fff0d8', t);
/* 사람의 자세. 색표: H 머리 S 살 s 살 그늘 C 옷 D 옷 그늘 L 옷 빛 W 속옷 A 앞치마 T 바지 U 바지 그늘 B 신 */
const TR_POSE = {
  back: [
    '.........sS................',
    '........CCs................',
    '.......CLC.................',
    '..HHH.CLLCCCC....TTT.......',
    '.HHSSSCLWWLCCCCTTTTTT......',
    '.HSSSSCWWLLCCCTTTUUTTT.....',
    '.HSsSSCWLLCCCCTTU..UTTBB...',
    '.HHSSSDWCCCCCCTTTTTTTTTTBB.',
    '..HHH.DDDCCCDDUUUUTTTTTTBB.',
    '......DD.DDDD......UUUUUBB.',
    '.....DDD...................',
    '....Ss.....................',
    '....S......................'
  ],
  face: [
    '....................TTTBB..',
    '..SS.......CCCC..TTTTTBBB..',
    '..SCCCC..CCCLLCCTTTTTU.....',
    '...DCCCCCCLLLCCCCTTU.......',
    '....HHHHCCLLLCCCCTU........',
    '...HHHHHHCLLCCCCCU.........',
    '...HHHHHHDCCCCCCDUU........',
    '....HHHH.DDCCCDDUTTTT......',
    '..CCCC....DDDD...UTTTTTBB..',
    '.SCDD...............UUTTBB.',
    '.SS........................'
  ],
  dress: [
    '.........sS................',
    '.......CCCs................',
    '..HHHH.CCCC....LLLLLLL.....',
    '.HHSSSCCAACCCLLLLLLLLLLL...',
    'HHSSSSCAAAACCCCLLLCCCLLCB..',
    'HHSsSSCAAAAACCCCCCCLLLCCBB.',
    '.HHSSSCAAAAAACCCDDCCCCCC...',
    'HHHHH.DCAAAAACCDDDCCCCCCBB.',
    'H.HH..DDCAAACCCDDDDCCCCDB..',
    '.......DDCCDDDDDDDDDDDD....',
    '......DD...DDDDDDDDD.......',
    '.....sS....................'
  ],
  side: [
    '...HHHH...................',
    '..HHSSSH.CCCCC............',
    '..HSSSSSCLLLCCCC..........',
    '..HSsSSCLLCCCCCCTTTT......',
    '...HSS.CWWCCCCCCTTTTTT....',
    '......SWCCCCCCDDUUTTTTT...',
    '.....SSCCDDDDDD...UUTTTB..',
    '....SS..............UTTBB.',
    '......................BBB.'
  ]
};
const TR_SHROUD = [
    '...wwwww..................',
    '..wWWWWWwwwwwwww..........',
    '.wWWWWWWrWWWWWWWwrwwwww...',
    '.wWWWWWWrWRRWWWWWrWWWWWww.',
    '.WWWWWWgrRRRRRWWgrWWgWWWg.',
    '..RRWWWgrgRRRRWWgrgWWWWg..',
    '...Rgggg.ggRRgggg.ggggg...'
  ],
  TR_BONES = [
    '..........b...............',
    '..wwww...b................',
    '.wwwwww.bwbwbw............',
    '.wkwwkw.bwbwbwb...bbbbbbb.',
    '.wwkkww.bbbbbbbbbbb......b',
    '..wkwk..bwbwbwb..bbbb.....',
    '...ww...bwbwbw......bbbbb.',
    '.........b................',
    '........b.................'
  ],
  /* 모로 쓰러진 개: 주둥이가 왼쪽, 네 다리가 아래로 늘어진다 */
  TR_DOG = [
    '........CCCCCCC..........',
    '......CCLLLLLLCCCCC......',
    '.....CCLCLCLCCCCCCCC.....',
    '..EECCCLCLCLCCCCCCCCC....',
    '.CCEECDLCLCLCCCCCCCCCt...',
    'CCKCECDDDDDDDDDCCCCCC.tt.',
    'KCCCCD.CDD.....DCCCD...tt',
    '.TCC....CCDD....DCCDD...t',
    '..T......CCDD....CC.DD...',
    '..........CC.DD...CC.DD..',
    '...........CC.......CC...'
  ],
  TR_SKULL = ['.www.', 'wwwww', 'wkwkw', '.wwg.', '.gkg.'];
/* 그림판: u = 바닥에 스민 것(핏자국·그을음·물) · o = 물건(어두운 테두리를 두름) · v = 위를 덮는 것(눈·먼지).
   bare면 피와 몸을 그리지 않는다(설정 「시체와 핏자국」 끔) */
class TrG {
  constructor(w, h, bare) {
    this.w = w;
    this.h = h;
    this.bare = !!bare;
    this.u = new PX(w, h);
    this.o = new PX(w, h);
    this.v = new PX(w, h);
  }
  d(x, y, c) {
    this.o.d(x, y, c);
    return this;
  }
  r(x, y, w, h, c) {
    this.o.r(x, y, w, h, c);
    return this;
  }
  l(x0, y0, x1, y1, c, t = 1) {
    this.o.l(x0, y0, x1, y1, c, t);
    return this;
  }
  e(x, y, rx, ry, c) {
    this.o.e(x, y, rx, ry, c);
    return this;
  }
  p(a, c) {
    this.o.p(a, c);
    return this;
  }
  rows(x, y, rows, pal, flip) {
    rows.forEach((r, j) => {
      for (let i = 0; i < r.length; i++) {
        const c = pal[r[i]];
        if (c) this.o.d(x + (flip ? r.length - 1 - i : i), y + j, c);
      }
    });
    return this;
  }
  /* ---- 바닥에 스민 것 ---- */
  /* 가장자리가 울퉁불퉁한 웅덩이. c2는 가운데 */
  blot(cx, cy, rx, ry, c, s = 1, c2) {
    for (let y = Math.max(0, Math.floor(cy - ry - 2)); y <= Math.min(this.h - 1, cy + ry + 2); y++)
      for (let x = Math.max(0, Math.floor(cx - rx - 2)); x <= Math.min(this.w - 1, cx + rx + 2); x++) {
        const a = Math.atan2((y - cy) / ry, (x - cx) / rx),
          k = 0.82 + 0.14 * Math.sin(a * 3 + s) + 0.1 * Math.sin(a * 5 + s * 2.3) + 0.06 * Math.sin(a * 9 + s * 5),
          q = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (q < k) this.u.d(x, y, c2 && q < k * 0.62 ? c2 : c);
      }
    return this;
  }
  dots(cx, cy, n, R0, c, s = 1) {
    for (let i = 0; i < n; i++) {
      const a = hash(i + s * 17, s) * TAU,
        q = Math.sqrt(hash(i, s * 7 + 3)) * R0,
        x = Math.round(cx + Math.cos(a) * q),
        y = Math.round(cy + Math.sin(a) * q * 0.6);
      if (x < 1 || y < 1 || x > this.w - 2 || y > this.h - 2) continue;
      this.u.d(x, y, c);
      if (hash(i + 3, s * 5) < 0.4) this.u.d(x + 1, y, c);
      if (hash(i + 9, s * 3) < 0.2) this.u.d(x, y + 1, c);
    }
    return this;
  }
  blood(cx, cy, rx, ry, s = 1, n = 0) {
    if (this.bare) return this;
    this.blot(cx, cy, rx, ry, TRB, s, TRB2);
    return n ? this.dots(cx, cy, n, rx * 1.5, TRB, s) : this;
  }
  drops(cx, cy, n, R0, s = 1) {
    return this.bare ? this : this.dots(cx, cy, n, R0, TRB, s);
  }
  /* 끌고 간 자국 */
  drag(x0, y0, x1, y1, s = 1, w = 5) {
    if (this.bare) return this;
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        x = x0 + (x1 - x0) * t,
        y = y0 + (y1 - y0) * t + Math.sin(t * 5 + s) * 2;
      for (const o of [-w / 2, -w / 4, w / 4, w / 2]) if (hash(i + Math.round(o * 9), s) < 0.78 - t * 0.35) this.u.d(x, y + o * 0.8, TRB);
    }
    return this;
  }
  /* ---- 사람 ---- o: c 옷 t 바지 h 머리 s 살 w 속옷 a 앞치마 b 신 */
  man(pose, x, y, o, flip) {
    if (this.bare) return this;
    const C = o.c,
      T = o.t || '#2e2a34',
      S = o.s || '#a88c7c';
    return this.rows(x, y, TR_POSE[pose], {H: o.h || '#2e221c', S, s: trDk(S, 0.3), C, D: trDk(C, 0.42), L: trLt(C, 0.15), W: o.w || '#a8a090', A: o.a || '#989284', T, U: trDk(T, 0.42), B: o.b || '#17131a'}, flip);
  }
  shroud(x, y, flip, stain = true) {
    if (this.bare) return this;
    return this.rows(x, y, TR_SHROUD, {w: '#aca696', W: '#948e80', g: '#665f55', r: '#54452f', R: stain ? TRB4 : '#948e80'}, flip);
  }
  bones(x, y, flip) {
    return this.bare ? this : this.rows(x, y, TR_BONES, {w: '#b8ae96', b: '#9a917a', k: '#1a1418'}, flip);
  }
  skull(x, y, flip) {
    return this.bare ? this : this.rows(x, y, TR_SKULL, {w: '#b0a68e', g: '#857c68', k: '#1a1418'}, flip);
  }
  /* ---- 짐승 ---- 모두 옆으로 쓰러진 모습. 갈비(rib)까지가 한도 */
  legs(x, y, a, c, t = 3) {
    for (let i = 0; i + 1 < a.length; i++) this.l(x + a[i][0], y + a[i][1], x + a[i + 1][0], y + a[i + 1][1], c, i ? t - 1 : t);
    const e = a[a.length - 1];
    return this.r(x + e[0] - (e[0] < 20 ? 2 : 0), y + e[1], 3, 2, '#14100f');
  }
  rib(x, y, rx, ry) {
    this.e(x, y, rx, ry, TRB3);
    for (let i = 0; i < 4; i++) this.l(x - rx + 1 + i * (rx * 0.5), y - ry + 1 + (i % 3 ? 0 : 1), x - rx + 2 + i * (rx * 0.46), y + ry - 1 - (i % 3 ? 0 : 1), '#9a8f78', 1);
    return this;
  }
  /* v0.55 뜯긴 옆구리: 벌어진 자리와 갈비. 짐승의 사체에만 쓴다 */
  gash(x, y, rx, ry) {
    if (this.bare) return this;
    this.blot(x + 1, y + ry + 2, rx * 1.9, ry * 1.5, TRB, Math.round(x + y), TRB5).dots(x, y + ry, 18, rx * 2.4, TRB5, Math.round(x));
    this.e(x, y, rx, ry, TRB5).e(x, y + 0.6, rx - 1.6, ry - 1, TRB6);
    const n = Math.max(3, Math.round(rx * 0.7));
    for (let i = 0; i < n; i++) {
      const X = x - rx + 2 + i * ((2 * rx - 4) / (n - 1)),
        h = ry * Math.sqrt(Math.max(0.1, 1 - ((X - x) / rx) ** 2));
      this.l(X, y - h + 0.4, X + 1, y + h * 0.35, i % 2 ? '#a89c82' : '#bcb092', 1);
    }
    for (let i = 0; i < rx; i++) if (hash(i, Math.round(x)) < 0.6) this.d(x - rx + i * 2, y + ry + (i % 2), TRB6);
    return this;
  }
  horse(x, y, c, mane, gear = true) {
    if (this.bare) return this;
    const D = trDk(c, 0.42),
      L = trLt(c, 0.12),
      K = '#14100f';
    this.blood(x + 15, y + 13, 14, 6, 2);
    this.legs(x, y, [[21, 13], [15, 19], [8, 21]], D).legs(x, y, [[31, 13], [38, 19], [45, 21]], D);
    this.l(x + 39, y + 6, x + 45, y + 4, mane, 2).l(x + 45, y + 4, x + 50, y + 7, mane, 2).l(x + 44, y + 5, x + 49, y + 9, mane);
    this.e(x + 34, y + 8, 6, 6, c).e(x + 21, y + 8, 7, 6.4, c).p([[x + 20, y + 2], [x + 34, y + 3], [x + 34, y + 13], [x + 20, y + 14]], c);
    this.p([[x + 16, y + 11], [x + 26, y + 12], [x + 39, y + 10], [x + 36, y + 14], [x + 26, y + 14], [x + 19, y + 14]], D).l(x + 18, y + 3, x + 33, y + 3, L).l(x + 30, y + 4, x + 37, y + 4, L);
    this.legs(x, y, [[18, 12], [10, 15], [3, 15]], c).legs(x, y, [[34, 12], [42, 15], [49, 13]], c);
    this.p([[x + 18, y + 2], [x + 18, y + 11], [x + 7, y + 8], [x + 6, y + 1]], c).p([[x + 17, y + 9], [x + 17, y + 11], [x + 7, y + 8], [x + 8, y + 6]], D);
    this.p([[x + 9, y], [x + 9, y + 7], [x + 4, y + 10], [x - 4, y + 11], [x - 5, y + 8], [x + 1, y + 4]], c).p([[x + 7, y + 8], [x + 4, y + 10], [x - 4, y + 11], [x - 5, y + 9]], D);
    this.l(x + 8, y, x + 7, y - 3, c, 2).d(x + 3, y + 6, K).d(x + 4, y + 6, '#8a8270').d(x - 4, y + 9, K).l(x - 4, y + 10, x, y + 10, TRB4);
    for (let i = 0; i < 11; i++) this.l(x + 9 + i, y + 2 + (i > 7 ? 1 : 0), x + 8 + i, y - [1, 2, 0, 2, 1, 0, 2, 1, 0, 1, 0][i], i % 3 ? mane : trLt(mane, 0.1)); // 흐트러진 갈기
    if (gear) this.l(x + 24, y + 2, x + 23, y + 14, '#1a1418').l(x + 18, y + 4, x + 25, y + 3, '#1a1418').d(x + 24, y + 5, '#a8863c');
    return this;
  }
  cow(x, y, c, patch) {
    if (this.bare) return this;
    const D = trDk(c, 0.42),
      K = '#14100f',
      H = '#a89e86';
    this.blood(x + 20, y + 14, 15, 5, 4);
    this.l(x + 28, y + 12, x + 37, y + 16, D, 3).r(x + 37, y + 16, 3, 2, K).l(x + 17, y + 13, x + 20, y + 19, D, 3).r(x + 20, y + 19, 3, 2, K);
    this.p([[x + 9, y + 5], [x + 18, y + 1], [x + 30, y + 2], [x + 34, y + 7], [x + 31, y + 14], [x + 20, y + 15], [x + 10, y + 13]], c);
    this.p([[x + 10, y + 11], [x + 20, y + 13], [x + 32, y + 11], [x + 31, y + 14], [x + 20, y + 15], [x + 10, y + 13]], D);
    this.p([[x + 24, y + 2], [x + 31, y + 3], [x + 33, y + 8], [x + 26, y + 8]], patch).p([[x + 10, y + 5], [x + 14, y + 3], [x + 15, y + 8], [x + 11, y + 9]], patch);
    this.rib(x + 20, y + 8, 5, 4);
    this.l(x + 30, y + 10, x + 38, y + 8, c, 3).r(x + 38, y + 7, 3, 2, K);
    this.p([[x + 10, y + 6], [x + 10, y + 12], [x + 2, y + 14], [x, y + 10], [x + 4, y + 7]], c).p([[x + 9, y + 11], [x + 2, y + 14], [x, y + 12]], D).r(x, y + 11, 2, 2, '#6a4a4a').d(x + 5, y + 9, K).l(x + 7, y + 6, x + 5, y + 2, H).l(x + 9, y + 6, x + 10, y + 3, H);
    return this.l(x + 34, y + 5, x + 40, y + 3, D).r(x + 40, y + 2, 2, 2, K);
  }
  sheep(x, y) {
    if (this.bare) return this;
    this.blood(x + 11, y + 9, 10, 4, 6).l(x + 15, y + 8, x + 21, y + 11, '#241e22', 2).l(x + 10, y + 9, x + 10, y + 12, '#241e22', 2);
    return this.rows(x - 1, y - 1, [
      '........ww.ww.......',
      '.....ww.wWWWWww.....',
      '....wWWwWWWWWWWw....',
      '.kk.wWWWWgWWWWWWw...',
      'kkkkWWgWWWWWgWWWWw..',
      'kKkkkWWWWWWWWWWWWg..',
      'kkkkgWWWgWWWWWWgg...',
      '.kk..ggWWWWggWgg....',
      '.......gggggggg.....'
    ], {w: '#aca696', W: '#948e80', g: '#665f55', k: '#2a2228', K: '#7a7260'});
  }
  deer(x, y, rib = true) {
    if (this.bare) return this;
    const c = '#74503a',
      D = trDk(c, 0.42),
      K = '#14100f',
      A = '#a89a7c';
    this.blood(x + 18, y + 14, 13, 4.5, 3);
    this.l(x + 26, y + 11, x + 35, y + 15, D, 2).l(x + 16, y + 12, x + 18, y + 18, D, 2).l(x + 18, y + 18, x + 23, y + 19, D);
    this.p([[x + 10, y + 6], [x + 18, y + 3], [x + 27, y + 4], [x + 30, y + 8], [x + 27, y + 13], [x + 18, y + 14], [x + 11, y + 12]], c).p([[x + 11, y + 11], [x + 18, y + 12], [x + 28, y + 11], [x + 27, y + 13], [x + 18, y + 14], [x + 11, y + 12]], D);
    if (rib) this.rib(x + 19, y + 9, 4.4, 3.4);
    this.l(x + 28, y + 9, x + 36, y + 7, c, 2).r(x + 36, y + 6, 2, 2, K).l(x + 14, y + 12, x + 10, y + 17, c, 2);
    this.p([[x + 11, y + 5], [x + 12, y + 11], [x + 5, y + 12], [x + 3, y + 8]], c).p([[x + 6, y + 7], [x + 6, y + 12], [x, y + 13], [x - 1, y + 11]], c).d(x + 3, y + 10, K).d(x - 1, y + 12, K);
    return this.l(x + 4, y + 7, x + 1, y + 3, A).l(x + 1, y + 3, x - 1, y - 2, A).l(x + 1, y + 3, x - 3, y + 2, A).l(x, y, x + 3, y - 2, A).l(x + 6, y + 7, x + 7, y + 2, A).l(x + 7, y + 2, x + 10, y - 2, A).l(x + 7, y + 3, x + 11, y + 2, A).l(x + 8, y, x + 6, y - 3, A);
  }
  /* 산양: 뒤로 휜 큰 뿔 */
  goat(x, y, c = '#6e6458') {
    if (this.bare) return this;
    const D = trDk(c, 0.42),
      H = '#8a7c62',
      K = '#14100f';
    this.blood(x + 14, y + 12, 11, 4, 5);
    this.l(x + 20, y + 9, x + 27, y + 13, D, 2).r(x + 27, y + 13, 2, 2, K).l(x + 12, y + 10, x + 14, y + 15, D, 2).r(x + 14, y + 15, 2, 2, K);
    this.p([[x + 7, y + 5], [x + 13, y + 3], [x + 21, y + 4], [x + 24, y + 7], [x + 21, y + 11], [x + 13, y + 12], [x + 8, y + 10]], c).p([[x + 8, y + 9], [x + 14, y + 10], [x + 22, y + 9], [x + 21, y + 11], [x + 13, y + 12]], D);
    this.l(x + 22, y + 7, x + 29, y + 6, c, 2).r(x + 29, y + 6, 2, 2, K);
    this.p([[x + 9, y + 4], [x + 9, y + 9], [x + 3, y + 11], [x, y + 9], [x + 4, y + 6]], c).d(x + 4, y + 8, K).l(x + 3, y + 11, x + 2, y + 13, '#8a8270');
    return this.l(x + 6, y + 5, x + 4, y + 1, H, 2).l(x + 4, y + 1, x + 7, y - 2, H, 2).l(x + 7, y - 2, x + 12, y - 2, H).l(x + 8, y + 5, x + 8, y + 1, trDk(H, 0.25), 2).l(x + 8, y + 1, x + 12, y, trDk(H, 0.25));
  }
  dog(x, y, c, s = 5) {
    if (this.bare) return this;
    return this.blood(x + 7, y + 8, 9, 4, s).rows(x, y, TR_DOG, {C: c, D: trDk(c, 0.42), L: trLt(c, 0.13), E: trDk(c, 0.55), t: trDk(c, 0.2), K: '#14100f', T: '#6a3a40'});
  }
  seal(x, y, c = '#565a62') {
    if (this.bare) return this;
    const D = trDk(c, 0.42),
      K = '#14100f';
    this.blood(x + 14, y + 9, 13, 4, 7);
    this.p([[x + 2, y + 5], [x + 7, y + 2], [x + 16, y + 1], [x + 25, y + 4], [x + 31, y + 7], [x + 25, y + 10], [x + 14, y + 11], [x + 5, y + 10], [x, y + 8]], c).p([[x + 3, y + 8], [x + 14, y + 9], [x + 27, y + 8], [x + 25, y + 10], [x + 14, y + 11], [x + 5, y + 10]], D);
    this.p([[x + 29, y + 6], [x + 36, y + 3], [x + 34, y + 7], [x + 37, y + 11], [x + 30, y + 9]], D).p([[x + 11, y + 9], [x + 16, y + 9], [x + 13, y + 14]], D);
    for (let i = 0; i < 6; i++) this.d(x + 9 + i * 3, y + 4 + (i % 2), trLt(c, 0.12));
    return this.d(x + 4, y + 6, K).d(x + 1, y + 7, K).d(x + 2, y + 9, '#8a8270').d(x + 4, y + 9, '#8a8270');
  }
  /* 작은 새: 날개를 펴고 떨어진 것(위에서 봄) / flip이면 모로 누운 것 */
  bird(x, y, c, w = '#c0bcb0', flip) {
    if (this.bare) return this;
    const a = flip
      ? ['......cc...', '....cCCCc..', '.kkCCCCCCc.', 'ykkCCCCCccc', '..wCwwCC..c', '...wwwC....', '....y.y....']
      : ['.....kk.....', '.....kky....', 'cc...CC..cc.', 'cCCCCCCCCCCc', '.ccCCwwCCcc.', '....CwwC....', '....cCCc....', '.....cc.....'];
    return this.rows(x, y, a, {c, C: trDk(c, 0.26), w, k: trDk(c, 0.45), y: '#8a6a3a'});
  }
  fish(x, y, c = '#8a96a4', flip) {
    return this.bare ? this : this.rows(x, y, ['..ccc..c', 'ckcccccc', '.CCCCC.C', '..CC....'], {c, C: trDk(c, 0.35), k: '#14100f'}, flip);
  }
  rat(x, y, c = '#4e4648', flip) {
    return this.bare ? this : this.rows(x, y, ['..ccc....', 'cccccc...', 'kcCCCCttt', '..C..C...'], {c, C: trDk(c, 0.35), k: '#14100f', t: '#7a5a5a'}, flip);
  }
  /* ---- 부서진 것 ---- */
  wheel(x, y, r, flat = 0.5, c = '#544030') {
    const D = trDk(c, 0.4),
      n = flat < 0.55 ? 3 : 4;
    for (let a = 0; a < n; a++) {
      const t = (a * Math.PI) / n + 0.3;
      this.l(x - Math.cos(t) * r, y - Math.sin(t) * r * flat, x + Math.cos(t) * r, y + Math.sin(t) * r * flat, D);
    }
    this.o.o(x, y + 1, r, r * flat, D).o(x, y, r, r * flat, c);
    return this.d(x, y, '#7e7888').d(x - 1, y, '#524e5a');
  }
  /* 벽돌(돌) 벽 토막: 윗줄이 들쭉날쭉. bw 벽돌 너비 */
  brick(x, y, w, h, c, jag, s = 1, bw = 5) {
    const D = trDk(c, 0.42),
      L = trLt(c, 0.12),
      M = trDk(c, 0.6);
    for (let i = 0; i < w; i++) {
      const cut = jag ? Math.round((hash(Math.floor(i / 3) + s * 13, s) * 0.8 + (i / w) * (s & 1 ? 0.5 : -0.5) + 0.2) * jag) : 0;
      for (let j = Math.max(0, cut); j < h; j++) {
        const row = Math.floor(j / 3),
          off = row & 1 ? bw >> 1 : 0,
          k = Math.floor((i + off) / bw),
          mort = j % 3 === 2 || (i + off) % bw === bw - 1;
        this.d(x + i, y + j, mort ? M : hash(k + s, row * 3 + s) < 0.28 ? D : hash(k + s, row * 7) > 0.8 ? L : c);
      }
      if (cut < h) this.d(x + i, y + Math.max(0, cut), L);
    }
    return this;
  }
  rubble(cx, cy, n, R0, cols, s = 1) {
    for (let i = 0; i < n; i++) {
      const a = hash(i, s * 3) * TAU,
        q = Math.sqrt(hash(i + 5, s)) * R0,
        w = 1 + Math.floor(hash(i, s + 9) * 4),
        h = 1 + Math.floor(hash(i + 2, s + 4) * 2),
        x = clamp(Math.round(cx + Math.cos(a) * q), 0, this.w - w),
        y = clamp(Math.round(cy + Math.sin(a) * q * 0.5), 0, this.h - h - 1),
        c = cols[i % cols.length];
      this.r(x, y, w, h, c).r(x, y + h, w, 1, trDk(c, 0.5));
    }
    return this;
  }
  beam(x0, y0, x1, y1, c = '#2a1f1a', t = 3, ember) {
    this.l(x0, y0 + 1, x1, y1 + 1, trDk(c, 0.5), t).l(x0, y0, x1, y1, c, t - 1).l(x0, y0, x1, y1, trLt(c, 0.1));
    if (ember) for (let i = 0; i < 4; i++) if (hash(i, x0) < 0.7) this.d(x0 + ((x1 - x0) * (i + 0.5)) / 4, y0 + ((y1 - y0) * (i + 0.5)) / 4, i % 2 ? '#c8541c' : '#e08a30');
    return this;
  }
  /* 낮은 돌 기초(무너진 집터): 두 점 사이에 돌을 띄엄띄엄 */
  footing(a, c = '#544f48') {
    for (const [x0, y0, x1, y1] of a) {
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 5);
      for (let i = 0; i <= n; i++) {
        if (hash(i + 3, y0) > 0.85) continue;
        const x = x0 + ((x1 - x0) * i) / n,
          y = y0 + ((y1 - y0) * i) / n,
          k = hash(i, x0) < 0.5 ? c : trDk(c, 0.18);
        this.r(x, y, 5, 4, k).r(x, y, 5, 1, trLt(c, 0.12)).r(x, y + 3, 5, 1, trDk(c, 0.5));
      }
    }
    return this;
  }
  crate(x, y, w, h, c = '#5a4430') {
    return this.r(x, y, w, h, c).r(x, y, w, 1, trLt(c, 0.16)).r(x, y + h - 1, w, 1, trDk(c, 0.45)).r(x, y, 1, h, trDk(c, 0.25)).r(x + w - 1, y, 1, h, trDk(c, 0.45)).l(x + 1, y + 1, x + w - 2, y + h - 2, trDk(c, 0.3));
  }
  barrel(x, y, c = '#5a4030') {
    return this.r(x, y, 8, 9, c).r(x, y, 8, 1, trLt(c, 0.2)).r(x, y + 2, 8, 1, '#26222a').r(x, y + 6, 8, 1, '#26222a').r(x + 6, y, 2, 9, trDk(c, 0.3));
  }
  /* 돌기둥이 쓰러져 토막 난 것 */
  drum(x, y, w, h, c = '#67636f') {
    return this.r(x, y, w, h, c).r(x, y, w, 1, trLt(c, 0.16)).r(x, y + h - 2, w, 2, trDk(c, 0.42)).e(x + w, y + h / 2 - 0.5, 1.6, h / 2 - 0.5, trLt(c, 0.08)).l(x + w, y + h / 2 - 1, x + w, y + h / 2, trDk(c, 0.35)).l(x + 2, y + Math.round(h / 2), x + w - 3, y + Math.round(h / 2), trDk(c, 0.2));
  }
  /* 돛천·깃발·커튼 같은 구겨진 천 */
  cloth(x, y, w, h, c, s = 1) {
    const D = trDk(c, 0.42),
      L = trLt(c, 0.12),
      a = [];
    for (let i = 0; i <= 6; i++) a.push([x + (w * i) / 6, y + hash(i, s) * h * 0.35]);
    for (let i = 6; i >= 0; i--) a.push([x + (w * i) / 6 + (hash(i, s + 3) - 0.5) * 3, y + h - hash(i, s + 5) * h * 0.35]);
    this.p(a, c);
    for (let i = 1; i < 5; i++) this.l(x + (w * i) / 5, y + h * 0.3 + hash(i, s) * 2, x + (w * i) / 5 + (hash(i, s + 1) - 0.5) * 6, y + h * 0.8, i % 2 ? D : L);
    return this;
  }
  /* 바닥에 내려앉은 옷가지: 가운데가 솟고 자락이 퍼지며 주름이 진다 */
  heap(x, y, w, h, c, s = 1) {
    const D = trDk(c, 0.46),
      M = trDk(c, 0.2),
      L = trLt(c, 0.12);
    for (let i = 0; i < w; i++) {
      const t = (i + 0.5) / w,
        k = Math.sin(Math.PI * t),
        f = Math.sin(i * 0.62 + s) + 0.6 * Math.sin(i * 1.27 + s * 2.1),
        y0 = Math.round(y + h * (0.62 - 0.56 * Math.pow(k, 0.7)) + f * h * 0.06 + hash(i >> 1, s) * h * 0.12),
        y1 = Math.round(y + h * (0.66 + 0.3 * Math.pow(k, 0.5)) + (((i + s) >> 1) % 3) - 1);
      for (let j = y0; j <= y1; j++) {
        const g = f + (j - y0) * 0.12 * Math.sin(i * 0.4 + s);
        this.d(x + i, j, j === y0 ? L : j >= y1 - 1 ? D : g > 0.75 ? c : g < -0.6 ? D : M);
      }
    }
    return this;
  }
  /* 눈·먼지로 덮기 */
  snow(cx, cy, rx, ry, s = 1, c = '#8c97ac', c2 = '#6c778d') {
    for (let y = Math.max(0, Math.floor(cy - ry - 1)); y <= Math.min(this.h - 1, cy + ry + 1); y++)
      for (let x = Math.max(0, Math.floor(cx - rx - 1)); x <= Math.min(this.w - 1, cx + rx + 1); x++) {
        const a = Math.atan2((y - cy) / ry, (x - cx) / rx),
          q = Math.hypot((x - cx) / rx, (y - cy) / ry) / (0.86 + 0.1 * Math.sin(a * 4 + s) + 0.06 * Math.sin(a * 7 + s * 3)),
          v = (y - cy) / ry + (hash(x, y + s) - 0.5) * 0.7;
        if (q < 0.74 || (q < 1 && hash(x + s, y) < (1 - q) * 3)) this.v.d(x, y, v < -0.25 ? trLt(c, 0.2) : v > 0.4 ? c2 : c);
      }
    return this;
  }
  /* 세 겹을 한 장으로. dim = 물건의 밝기(1이 본디) */
  canvas(dim = 0.86) {
    const {w, h} = this,
      c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d'),
      im = x.createImageData(w, h);
    if (!im || !im.data) return c;
    const D = im.data,
      memo = {},
      put = (i, col, k, al) => {
        const q = memo[col] || (memo[col] = pxHex(col)),
          j = i * 4;
        D[j] = 8 + (q[0] - 8) * k;
        D[j + 1] = 6 + (q[1] - 6) * k;
        D[j + 2] = 14 + (q[2] - 14) * k;
        D[j + 3] = al;
      },
      m = this.o.m;
    for (let i = 0; i < w * h; i++) {
      if (this.v.m[i]) put(i, this.v.m[i], 1, 236);
      else if (m[i]) put(i, m[i], dim, 255);
      else {
        const X = i % w;
        if (m[i - w] || (X > 0 && m[i - 1])) put(i, '#07050a', 1, 192);
        else if (m[i + w] || (X < w - 1 && m[i + 1])) put(i, '#07050a', 1, 128);
        else if (this.u.m[i]) put(i, this.u.m[i], 1, 210);
      }
    }
    x.putImageData(im, 0, 0);
    return c;
  }
}
