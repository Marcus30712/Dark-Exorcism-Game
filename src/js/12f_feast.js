/* ======================= v0.55 이야기 — 뜯는 짐승과 파리 =======================
   보이기만 한다. 때릴 수도 부딪힐 수도 없다. 표 TR_FEED(12c)의 장면 열에 여섯에서 짐승이 사체를 뜯는다.
   퇴마사가 120칸 안에 오면 고개를 들고, 84칸이면 달아나 그 막에는 돌아오지 않는다(G.fled).
   산 괴물로 헷갈리지 않게 더 어둡게 그린다(평균 밝기 75 이하, 눈빛 E만 밝다) */
const FE_UP = 120,
  FE_FLEE = 84,
  FE_RUN = 2.2; // 달아나 사라지기까지(초)
const feRows = o => {
  for (const k in o)
    if (Array.isArray(o[k]) && typeof o[k][0] === 'string') {
      const w = Math.max(...o[k].map(r => r.length));
      o[k] = o[k].map(r => r.padEnd(w, '.'));
    }
  return o;
};
/* eat·up은 왼쪽을, run은 오른쪽을 본다. mz = eat에서 주둥이가 닿는 칸 */
const FE_WOLF = {
  eat0: ['...........CCCCCC......t', '........CCCCCCCCCCC...tt', '......CCCLLLLCCCCCCCttt.', '....CCCCCCCCCCCCCCCCC...', '..KCCCCCCCCCCCCCCDCCC...', '.CCECCCC.CCDDDDD.DCCC...', 'CCCCCC...CC......D.CC...', 'RRCC.....CC......D..CC..', 'R.R......C.......D...C..', '.........CC......DD..CC.'],
  eat1: ['...........CCCCCC.......', '........CCCCCCCCCCC...tt', '......CCCLLLLCCCCCCCttt.', '...KCCCCCCCCCCCCCCCCC...', '..CCECCCCCCCCCCCCDCCC...', '.CCCCCC..CCDDDDD.DCCC...', '.RRCC....CC......D.CC...', 'RR.......CC......D..CC..', '.........C.......D...C..', '.........CC......DD..CC.'],
  up: ['..KK....................', '.CCCK..................t', 'CCECCC.....CCCCCC.....tt', 'RCCCCCC.CCCCCCCCCCC.ttt.', '.RCCCCCCCLLLLCCCCCCCC...', '....CCCCCCCCCCCCCCCC....', '......CCCCCCCCCCDCCC....', '.......CC.DDDDD.DCCC....', '.......CC......D..CC....', '.......C.......D...C....', '.......CC......DD..CC...'],
  run0: ['......................KK..', 'tt.................CCCCEC.', '.ttt...CCCCCCCCCC.CCCCCCCR', '...CCCCCCLLLLLLCCCCCCC....', '..CCCCCCCCCCCCCCCCCC......', '.CCDCCCCCCCCCCCDCC........', 'CC.D...DDDDDDD..DCC.......', 'C..DD............D.CC.....', '....D.............D..C....'],
  run1: ['......................KK..', '...................CCCCEC.', 'tttt...CCCCCCCCCC.CCCCCCCR', '...CCCCCCLLLLLLCCCCCCC....', '..CCCCCCCCCCCCCCCCCC......', '...CCCCCCCCCCCCCCC........', '....CCDDDDDDDDCCD.........', '.....CC.D..D..CD..........', '......C.D...DC............'],
  mz: [1, 8]
};
const FE_ART = {
  wolf: {pal: {C: '#544d46', D: '#302b29', L: '#665f54', K: '#1c181a', t: '#443e38', R: '#7e0f18', E: '#d8b84a'}, ...FE_WOLF},
  hound: {pal: {C: '#2e2a34', D: '#1a171e', L: '#403b48', K: '#121016', t: '#262230', R: '#7e0f18', E: '#d86a3a'}, ...FE_WOLF},
  snow: {pal: {C: '#4a505a', D: '#2c313a', L: '#5e646e', K: '#1c1e24', t: '#3e444e', R: '#7e0f18', E: '#d8b84a'}, ...FE_WOLF},
  /* 시체를 먹는 구울: 등을 굽히고 웅크렸다가 네 발로 달아난다 */
  ghoul: {
    pal: {G: '#465040', D: '#282e25', L: '#58614c', H: '#535b47', K: '#14160f', R: '#7e0f18', E: '#c8d860'},
    eat0: ['.......GGGG.....', '.....GGGGGGG....', '....GGLGGGGGG...', '...GGLGGGDGGGG..', '..HGGGGGDGGGGG..', '.HHHHGGDGGGGGG..', 'HHHHHHDGGGGGGG..', 'HEHHH.DGDDGGGD..', 'RHHH.GGD.DDGDD..', 'RRR.GGG..GGDGG..', '...GGG...GG.GGG.', '.........GGG.GGG'],
    eat1: ['.......GGGG.....', '.....GGGGGGG....', '....GGLGGGGGG...', '...GGLGGGDGGGG..', '.HHHGGGGDGGGGG..', 'HHHHHGGDGGGGGG..', 'HEHHH.DGGGGGGG..', 'HHHH..DGDDGGGD..', '.RR..GGD.DDGDD..', 'R...GGG..GGDGG..', '...GGG...GG.GGG.', '.........GGG.GGG'],
    up: ['..HHHH..........', '.HHHHHH.........', '.HEHHEH.GGG.....', '.HHHHHHGGGGG....', '..RRRHGGGGGGG...', '...RGGGLGGGGG...', '...GGGGGDGGGGG..', '..GGGDDDDGGGGG..', '.RG..GG.DGGGDD..', 'RR..GGG.DDGGDDG.', '....GG...GG.GGG.', '....GGG..GGG.GG.'],
    run0: ['..............HHHH..', '......GGGGG..HHHHHH.', '...GGGGGGGGGGHHEHEH.', '..GGGLLGGGGGGGHHHH..', '.GGGGGGGGGGGGG.RR...', '.GGDGGGDDGGGG.......', 'GG.DD.....GGDG......', 'G...DD.....G.DG.....', 'GG...DD....GG.GG....'],
    run1: ['..............HHHH..', '......GGGGG..HHHHHH.', '...GGGGGGGGGGHHEHEH.', '..GGGLLGGGGGGGHHHH..', '..GGGGGGGGGGGG.RR...', '...GGDGDDGGGDD......', '....GGDD..GGDD......', '.....GDD.GG.D.......', '....GG.DDG..DD......'],
    mz: [1, 9]
  },
  /* 버려진 마을의 돼지 */
  pig: {
    pal: {P: '#5c4a45', D: '#382c2a', L: '#6c5952', N: '#765a55', K: '#1c1614', t: '#4e3f3a', R: '#7e0f18', E: '#d0b878'},
    eat0: ['........PPPPPPPP....', '......PPPPPPPPPPPP.t', '....PPPLLLLPPPPPPPPt', '..KPPPPPPPPPPPPPPPP.', '.PPPPPPPPPPPPPPPPPP.', 'PPEPPPPPPPPPPPDPPPP.', 'NNPPPDDDPPPPPDDDPPP.', 'NNPP.PP.DDDD.PP.DD..', 'RR...PP......PP.DD..', '.....KK......KK.KK..'],
    eat1: ['........PPPPPPPP....', '......PPPPPPPPPPPP..', '..K.PPPLLLLPPPPPPPPt', '.PPPPPPPPPPPPPPPPPPt', 'PPEPPPPPPPPPPPPPPPP.', 'NNPPPPPPPPPPPPDPPPP.', 'NNPP.DDDPPPPPDDDPPP.', '.R...PP.DDDD.PP.DD..', '.....PP......PP.DD..', '.....KK......KK.KK..'],
    up: ['..KK....PPPPPPPP....', '.PPPP.PPPPPPPPPPPP.t', 'PPEPPPPPLLLLPPPPPPPt', 'NNPPPPPPPPPPPPPPPPP.', 'NNPPPPPPPPPPPPPPPPP.', '.RPPPPPPPPPPPPDPPPP.', '....PDDDPPPPPDDDPPP.', '.....PP.DDDD.PP.DD..', '.....PP......PP.DD..', '.....KK......KK.KK..'],
    run0: ['....PPPPPPPP..KK....', 't.PPPPPPPPPPPPPPPP..', 'tPPPPLLLLPPPPPPPEPP.', '.PPPPPPPPPPPPPPPPPNN', '.PPPPPPPPPPPPPPPPPNN', '.PPPPDDDDDDPPPPP.R..', '.PP.D.....DPP.......', 'KK..DD.....D.PP.....', '.....K......K.KK....'],
    run1: ['....PPPPPPPP..KK....', '..PPPPPPPPPPPPPPPP..', 'ttPPPLLLLPPPPPPPEPP.', '.PPPPPPPPPPPPPPPPPNN', '.PPPPPPPPPPPPPPPPPNN', '..PPPDDDDDDPPPPP.R..', '...PPDD..DDPP.......', '....PD....PD........', '....KK....KK........'],
    mz: [0, 8]
  },
  rat: {
    pal: {r: '#4e4446', D: '#302a2c', L: '#5e5254', K: '#141012', t: '#6a4e4e', R: '#7e0f18', E: '#c86a5a'},
    eat0: ['..K..rr....', '.rrrrLLrr..', 'rErrrrrrrr.', 'RDrDDDDrDtt', '..r..r.r..t'],
    eat1: ['..K..rr....', '.rrrrLLrr..', '.rErrrrrrrt', 'R.rDDDDrDt.', '..r..r.r...'],
    up: ['.K.........', 'rrr..rr....', 'rErrrLLrr..', 'Rrrrrrrrrrt', '..rDDDDrDt.', '..r..r.r...'],
    run0: ['....rr..K..', '..rrLLrrrr.', 'trrrrrrrrEr', '.tDrDDDDrDR', '..r.r..r.r.'],
    run1: ['....rr..K..', '..rrLLrrrr.', '.rrrrrrrrEr', 'ttDrDDDDrDR', '...rr..rr..'],
    mz: [0, 3]
  }
};
for (const k in FE_ART) feRows(FE_ART[k]);
const FE_IMG = new Map();
function feImg(k, pose, flip) {
  const key = k + pose + (flip ? '<' : '');
  let c = FE_IMG.get(key);
  if (!c) {
    const A = FE_ART[k],
      rows = A[pose],
      g = new TrG(rows[0].length + 2, rows.length + 2);
    g.rows(1, 1, rows, A.pal, flip);
    FE_IMG.set(key, (c = g.canvas(1)));
  }
  return c;
}
/* 칸 (gx, gy)의 장면에서 뜯는 짐승들: x·y는 발밑 가운데, flip이면 오른쪽을 본다 */
function feAt(si, gx, gy) {
  const q = trSceneAt(si, gx, gy),
    F = q && q.fed && TR_FEED[q.s.id];
  if (!F || !F.at) return [];
  const A = FE_ART[F.k],
    w = A.eat0[0].length,
    h = A.eat0.length;
  return F.at.map(([mx, my, r], i) => {
    const flip = !!r !== q.flip,
      X = q.x + (q.flip ? q.s.w - mx : mx);
    return {scene: si + ':' + gx + ':' + gy, i, k: F.k, x: X + (flip ? A.mz[0] - w / 2 : w / 2 - A.mz[0]), y: q.y + my + h - A.mz[1], flip, ph: hash(gx + i * 5, gy + 3) * 9};
  });
}
const fePose = (c, d) => (d < FE_UP ? 'up' : 'eat');
function feDraw(cx, cy) {
  if (LOW || !trGore()) return;
  const P = G.P,
    T = G.time;
  for (const c of trNear(cx, cy).beasts) {
    const d = Math.hypot(P.x - c.x, P.y - c.y);
    if (d < FE_FLEE && !G.fled[c.scene]) G.fled[c.scene] = {t: T || 0.01, dx: c.x < P.x ? -1 : 1, dy: c.y < P.y ? -1 : 1};
    const f = G.fled[c.scene];
    let x = c.x,
      y = c.y,
      im;
    if (!f) {
      const pose = fePose(c, d),
        look = pose === 'eat' && (T + c.ph) % 5.3 < 0.6; // 이따금 고개를 들어 둘러본다
      im = feImg(c.k, pose === 'up' || look ? 'up' : 'eat' + (Math.floor((T + c.ph) * 3.2) % 2), c.flip);
    } else {
      const t = T - f.t - c.i * 0.14; // 하나씩 뒤따라 달아난다
      if (t > FE_RUN || T < f.t) continue;
      if (t <= 0) im = feImg(c.k, 'up', c.flip);
      else {
        x += f.dx * (40 * t + 46 * t * t);
        y += f.dy * (8 * t + 9 * t * t);
        im = feImg(c.k, 'run' + (Math.floor(T * 11 + c.i) % 2), f.dx < 0);
        b.globalAlpha = Math.min(1, (FE_RUN - t) * 1.6);
      }
    }
    const X = R(x - im.width / 2 - cx),
      Y = R(y - im.height + 1 - cy);
    if (X < W && Y < H && X + im.width > 0 && Y + im.height > 0) b.drawImage(im, X, Y);
    b.globalAlpha = 1;
  }
}
/* 4초가 지난 시체 위의 파리: 화면에 보이는 여덟 구까지 */
function feFlies(cx, cy) {
  if (LOW || !trGore()) return;
  const T = G.time;
  let n = 0;
  for (let k = G.fallen.length - 1; k >= 0 && n < 8; k--) {
    const q = G.fallen[k];
    if (T - q.t < 4 || q.e.burn || !blOf(q.e)) continue;
    const x = q.x - cx,
      y = q.y - cy;
    if (x < 0 || y < 0 || x > W || y > H) continue;
    n++;
    for (let i = 0; i < 4; i++) {
      const a = T * (2.1 + i * 0.7) + i * 1.9 + q.x,
        r = 5 + 3 * Math.sin(T * 1.3 + i * 2 + q.y);
      b.fillStyle = i % 2 ? '#8c8f7c' : '#5c5f52';
      b.fillRect(R(x + Math.cos(a) * r * 1.3), R(y - 6 + Math.sin(a * 1.4) * r * 0.6), 1, 1);
    }
  }
}
