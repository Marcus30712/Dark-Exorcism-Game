/* ======================= v19.4 막별 새 엘리트(설계 docs/specs/2026-11-03-막별-엘리트.md) =======================
   중간 보스를 쓰러뜨리기 전에는 기존 엘리트(STAGES[i].elite), 뒤에는 새 엘리트(STAGES[i].elite2, 없으면 기존).
   새 엘리트는 12×16 격자 세 장(걷기 2장 + 행동 1장), 행동은 ELITE_AI[eai](e,dt,P,vx,vy) → [vx,vy] 또는 없음.
   보조물(helper: 대통 여인·새끼 곰)은 도감·만남·엘리트 상자에 넣지 않는다(퇴치 수는 셈). */
const ESPR2 = {};
const ELITE_AI = {};
function addElite2(id, def) {
  EN[id] = def;
  const pal = {...PAL, A: def.A, B: def.B || def.A, ...(def.pal || {})};
  const fr = def.frames.map(g => variants(mk(g, pal)));
  ESPR[id] = fr[0];
  if (fr.length > 1) ESPR2[id] = fr;
  if (!def.helper && !def.tale && !DOGAM_IDS.includes(id)) DOGAM_IDS.push(id);
}
function pickEliteId() {
  const s = curStg();
  return G.mode !== 'tale' && s.elite2 && EN[s.elite2] && G.midDone && !G.mid ? s.elite2 : s.elite;
} // 설화 출정은 막의 짜임을 바꾸지 않게 기존 엘리트(검토 지적)
function eliteFrame(e) {
  if (!ESPR2[e.spr2 || e.kind]) return 0;
  if (e.eact || e.nm || (BIGEL.has(e.kind) && e.cs)) return 2; // v0.48 덤비기 앞·덤비는 중
  return Math.floor(((G && G.time) || 0) / 0.25) % 2;
}

/* 「들러붙음」(사슬 찬 유령): 퇴마사 이동 배율. 느려짐(slowT)과 곱으로만 겹친다 */
function playerMoveMul() {
  const P = G.P;
  if (P.iceT > 0) return 0; // v0.83 빙하의 틈: 얼어 있는 동안
  return (P.slowT > 0 ? 0.6 : 1) * (P.clingT > 0 ? 0.65 : 1);
}
/* 행동 전 경고(0.6~1초) — 퇴마사 쪽 피해는 없다(표시만) */
function eWarn(x, y, r, t) {
  warn({x, y, r, t, dmg: 0, col: '#ff8a3a'});
  return G.warns[G.warns.length - 1];
} // 쓰러지면 거둘 수 있게 돌려줌

/* ---- 1막 사슬 찬 유령(客鬼): 집 밖에서 죽은 혼. 다가와 0.6초 웅크린 뒤 들러붙어 3초 동안 이동 −35%, 떨어지면 2초 물러나고 6초 뒤 다시 ----
   출처: 한국민족문화대백과사전 「사슬 찬 유령」. 들러붙어 느리게 하는 것은 「사람에게 들러붙어 오한·입맛 잃음」을 게임 속에 옮긴 각색 */
addElite2('gaekgwi', {
  n: '사슬 찬 유령',
  c: 'e',
  st: 1,
  t: 'ghost',
  A: '#c9cbbb',
  B: '#8c8f80',
  fly: 1,
  eai: 'cling',
  sc: 1.3,
  hp: 115, // v19.5 균형: 잡는 시간이 기존 엘리트의 0.68배 → 체력 90 → 115

  d: '살아서 만든 사슬을 끌고 다니는 넋. 다가와 들러붙어 걸음을 무겁게 한다.',
  src: '찰스 디킨스 『크리스마스 캐럴』(1843) · 들러붙는 행동은 게임 속 각색',
  frames: [
    [
      '............',
      '....AAAA....',
      '...AAAAAA...',
      '...AkAAkA...',
      '...AAAAAA...',
      '...AAkkAA...',
      '....AAAA....',
      '..xBBBBBBx..',
      '.x.BBBBBB.x.',
      'x..BBxxBB..x',
      'x..BBBBBB..x',
      '.x.BBBBBB.x.',
      '...BBBBBB...',
      '...BBBBBB...',
      '..BB.BB.BB..',
      '..B..B...B..'
    ],
    [
      '............',
      '....AAAA....',
      '...AAAAAA...',
      '...AkAAkA...',
      '...AAAAAA...',
      '...AAkkAA...',
      '....AAAA....',
      '..xBBBBBBx..',
      '.x.BBBBBB.x.',
      'x..BBxxBB..x',
      'x..BBBBBB..x',
      '.x.BBBBBB.x.',
      '...BBBBBB...',
      '...BBBBBB...',
      '..BB.BB.BB..',
      '..B...B..B..'
    ],
    [
      '............',
      '....AAAA....',
      '...AAAAAA...',
      '...AkAAkA...',
      '...AAAAAA...',
      '...AAkkAA...',
      '....AAAA....',
      'x.xBBBBBBx.x',
      'x.ABBBBBBA.x',
      '.xABBxxBBAx.',
      '...BBBBBB...',
      '...BBBBBB...',
      '...BBBBBB...',
      '...BBBBBB...',
      '..BB.BB.BB..',
      '..B..B...B..'
    ]
  ]
});
ELITE_AI.cling = (e, dt, P, vx, vy) => {
  e.cd = (e.cd || 0) - dt;
  const dx = P.x - e.x,
    dy = P.y - e.y,
    d = Math.hypot(dx, dy) || 1;
  if (e.clT > 0) {
    e.clT -= dt;
    e.x = P.x + (e.cside || 1) * 6;
    e.y = P.y - 2;
    if (e.clT <= 0) {
      e.clT = 0;
      e.eact = null;
      P.clingT = 0;
      e.backT = 2;
      e.cd = 6;
    } else P.clingT = Math.max(P.clingT, 0.05);
    return [0, 0];
  }
  if (e.backT > 0) {
    e.backT -= dt;
    return [(-dx / d) * e.spd * 1.6, (-dy / d) * e.spd * 1.6];
  }
  if (e.prepT > 0) {
    e.prepT -= dt;
    if (e.prepT <= 0) {
      e.eact = null;
      if (d < e.r + P.r + 14 && P.iframe <= 0 && !G.over) {
        e.clT = 3;
        e.eact = 'cling';
        e.cside = dx < 0 ? 1 : -1;
        P.clingT = 3;
        toast(_t('사슬 찬 유령이 들러붙었다! 걸음이 무겁다'), 'red');
      } else e.cd = 1;
    }
    return [(dx / d) * e.spd * 0.4, (dy / d) * e.spd * 0.4];
  }
  if (e.cd <= 0 && d < 36 && P.iframe <= 0) {
    e.prepT = 0.6;
    e.eact = 'cling';
    eWarn(e.x, e.y, e.r + 6, 0.6);
  }
  return [vx, vy];
};

/* ---- 2막 죽통 나그네(竹筒): 대통에 여인 둘을 넣고 다니는 정체 모를 나그네. 8초마다 0.8초 대통을 열어 여인 둘을 꺼낸다(동시 최대 4) ----
   출처: 한국민족문화대백과사전 「죽통미녀 설화」(『수이전』 일문·『대동운부군옥』 권9). 여인이 나와 싸우는 것은 게임 속 각색 */
addElite2('juktong', {
  n: '인형극 흥행사',
  c: 'e',
  st: 2,
  t: 'giant',
  A: '#8a8a7a',
  B: '#4a4a40',
  eai: 'summon',
  sc: 1.3,
  d: '상자에 인형 둘을 넣고 다니는 정체 모를 나그네. 상자를 열어 인형을 불러낸다.',
  src: '19세기 영국의 거리 인형극 · 인형이 싸우는 것은 게임 속 각색',
  frames: [
    [
      '....kkkk....',
      '....kkkk....',
      '....krrk....',
      '..kkkkkkkk..',
      '....ssss....',
      '....sksk....',
      '....swws....',
      '..AAAAAAAA..',
      '.AAAAyAAAAoo',
      '.AAAAAAAAono',
      '.sAAAyAAAsoo',
      '..AAAAAAAAoo',
      '..AAAAAAAA..',
      '..BBB..BBB..',
      '..BBB..BBB..',
      '..kkk..kkk..'
    ],
    [
      '....kkkk....',
      '....kkkk....',
      '....krrk....',
      '..kkkkkkkk..',
      '....ssss....',
      '....sksk....',
      '....swws....',
      '..AAAAAAAA..',
      '.AAAAyAAAAoo',
      '.AAAAAAAAono',
      '.sAAAyAAAsoo',
      '..AAAAAAAAoo',
      '..AAAAAAAA..',
      '..BBB..BBB..',
      '..BBB..BBB..',
      '..kkk..kkk..'
    ],
    [
      '....kkkk....',
      '....kkkk....',
      '....krrk....',
      '..kkkkkkkk..',
      '....ssss....',
      '....sksk....',
      '....swws....',
      '..AAAAAAAA..',
      '.AAAAyAAAArw',
      '.AAAAAAAAoro',
      '.sAAAyAAAsoo',
      '..AAAAAAAAoo',
      '..AAAAAAAA..',
      '..BBB..BBB..',
      '..BBB..BBB..',
      '..kkk..kkk..'
    ]
  ]
});
addElite2('juknyeo', {
  n: '상자 속 인형',
  c: 'n',
  st: 2,
  t: 'child',
  A: '#d88aa8',
  helper: 1,
  hp: 18,
  spd: 30,
  dmg: 8,
  r: 4,
  xp: 2,
  d: '인형극 흥행사가 상자에서 꺼낸 인형.',
  frames: [
    [
      '..rrrr..',
      '.rrrrry.',
      '..ssss..',
      '..sksk..',
      '..srrs..',
      '.AAAAAA.',
      'sAAyAAAs',
      '.AAAAAA.',
      '.AAyAAA.',
      '..AAAA..',
      '..n..n..',
      '..n..n..'
    ]
  ]
});
ELITE_AI.summon = (e, dt, P, vx, vy) => {
  if (e.sT === undefined) e.sT = 3;
  e.kids = (e.kids || []).filter(k => !k.dead);
  if (e.openT > 0) {
    e.openT -= dt;
    if (e.openT <= 0) {
      e.eact = null;
      const st = curStg(),
        hs = st.early.map(id => EN[id].hp || 22),
        avg = hs.reduce((a, b) => a + b, 0) / hs.length;
      for (let i = 0; i < 2 && e.kids.length < 4; i++) {
        const c = spawnEnemy('juknyeo', e.x + (i ? 8 : -8), e.y + 4, {novr: 1, ek: e.kind});
        c.hp = c.maxHp = (c.maxHp / EN.juknyeo.hp) * avg * 2;
        pushOut(c, c.r);
        e.kids.push(c);
      }
      particle(e.x, e.y - 6, '#7fd07f', 8, 40, 0.4);
    }
    return [vx * 0.2, vy * 0.2];
  }
  e.sT -= dt;
  if (e.sT <= 0) {
    e.sT = 8;
    if (e.kids.length < 4) {
      e.openT = 0.8;
      e.eact = 'open';
      eWarn(e.x, e.y, e.r + 8, 0.8);
    }
  }
  return [vx, vy];
};

/* ---- 3막 범이 된 남편: 부적으로 범이 되었다가 사람으로 돌아오지 못한 남자(허리에 옷자락이 남음). 7초마다 1초 웅크려(떨어질 자리 경고) 0.3초 만에 덮친다 ----
   출처: 한국민족문화대백과사전 「호랑이로 변한 남편」. 덮치기는 게임 속 각색 */
addElite2('beomnam', {
  n: '늑대 띠를 두른 사내',
  c: 'e',
  st: 3,
  t: 'tiger',
  A: '#7a6a5a',
  B: '#3a3540',
  eai: 'pounce',
  sc: 1.3,
  pal: {b: '#3a5f9e'},
  d: '늑대 가죽 띠를 둘러 늑대가 되었다가 사람으로 돌아오지 못한 남자. 웅크렸다가 덮친다.',
  src: '세이바인 베어링굴드 『늑대인간의 책』(1865) · 덮치는 행동은 게임 속 각색',
  frames: [
    [
      '..A......A..',
      '..AA....AA..',
      '...AAAAAA...',
      '...AyAAyA...',
      '...AAAAAA...',
      '....AwwA....',
      '..AAAAAAAA..',
      '.AAAAAAAAAA.',
      '.AAbbbbbbAA.',
      '.AA.AAAA.AA.',
      '.w..AAAA..w.',
      '....AAAA....',
      '...AAAAAA...',
      '...AA..AA...',
      '..AA....AA..',
      '..kk....kk..'
    ],
    [
      '..A......A..',
      '..AA....AA..',
      '...AAAAAA...',
      '...AyAAyA...',
      '...AAAAAA...',
      '....AwwA....',
      '..AAAAAAAA..',
      '.AAAAAAAAAA.',
      '.AAbbbbbbAA.',
      '.AA.AAAA.AA.',
      '.w..AAAA..w.',
      '....AAAA....',
      '...AAAAAA...',
      '...AA..AA...',
      '..AA....AA..',
      '..kk....kk..'
    ],
    [
      '..A......A..',
      '..AA....AA..',
      '...AAAAAA...',
      '...AyAAyA...',
      '...AAAAAA...',
      '....AwwA....',
      '..AAAAAAAA..',
      '.AAAAAAAAAA.',
      '.AAbbbbbbAA.',
      'AAA.AAAA.AAA',
      'ww..AAAA..ww',
      '....AAAA....',
      '...AAAAAA...',
      '...AA..AA...',
      '.AA......AA.',
      '.kk......kk.'
    ]
  ]
});
ELITE_AI.pounce = (e, dt, P, vx, vy) => {
  if (e.pT === undefined) e.pT = 3;
  e.pT -= dt; // 웅크림·도약 중에도 세어 도약 사이가 7초
  if (e.eact === 'crouch') {
    e.aT -= dt;
    if (e.aT <= 0) {
      e.eact = 'leap';
      e.aT = 0.3;
      e.sx = e.x;
      e.sy = e.y;
    }
    return [0, 0];
  }
  if (e.eact === 'leap') {
    e.aT -= dt;
    const k = Math.min(1, 1 - e.aT / 0.3);
    e.x = e.sx + (e.tx - e.sx) * k;
    e.y = e.sy + (e.ty - e.sy) * k;
    if (e.aT <= 0) {
      e.eact = null;
      particle(e.x, e.y, '#d9822b', 8, 60, 0.4);
      G.shake = Math.max(G.shake, 2);
      sfx('b_crack', e.x, true); // v0.60 이 예고도 피해가 0이고, 내려앉는 몸이 다치게 한다
      if ((P.x - e.tx) ** 2 + (P.y - e.ty) ** 2 < (40 + P.r) ** 2 && P.iframe <= 0) damageFrom(e.kind, e.dmg * 1.5);
      G.fx.push({t: 'ring', x: e.tx, y: e.ty, r: 3, maxR: 40, col: '#ff8a3a', life: 0.25, max: 0.25});
    }
    return [0, 0];
  } // 피해는 내려앉을 때(쓰러지거나 얼면 없음)
  if (e.pT <= 0) {
    e.pT = 7;
    e.eact = 'crouch';
    e.aT = 1;
    e.tx = P.x;
    e.ty = P.y;
    warn({x: P.x, y: P.y, r: 40, t: 1.3, dmg: 0, col: '#ff8a3a'});
    e.w = G.warns[G.warns.length - 1];
  }
  return [vx, vy];
};

/* ---- 4막 곰나루 암곰: 어부를 잡아가 자식을 낳은 곰(공주 곰나루). 새끼 곰 둘과 함께 나오고, 새끼가 쓰러질 때마다 이동·피해 ×1.25 ----
   출처: 한국민족문화대백과사전 「곰나루」. 새끼와 함께 싸우는 것은 게임 속 각색 */
addElite2('gomnaru', {
  n: '곡마단의 어미 곰',
  c: 'e',
  st: 4,
  t: 'bear',
  A: '#6a4a30',
  B: '#3a2818',
  eai: 'brood',
  sc: 1.3,
  d: '떠돌이 곡마단에서 달아난 암곰. 새끼 곰을 데리고 다니고, 새끼를 잃으면 성이 나 거세진다.',
  src: '게임에서 지음(19세기 유럽의 춤추는 곰에서 착안) · 새끼와 함께 싸우는 것은 게임 속 각색',
  frames: [
    [
      '............',
      '..AA....AA..',
      '..AAAAAAAA..',
      '..AkAAAAkA..',
      '..AAABBAAA..',
      '...AABBAA...',
      '..rwrwrwrw..',
      '.AAAAAAAAAA.',
      'AAAAAAAAAAAA',
      'AAAABBBBAAAA',
      'AA.ABBBBA.AA',
      '...ABBBBA...',
      '...AAAAAA...',
      '..AAA..AAA..',
      '..AAA..AAA..',
      '..kkk..kkk..'
    ],
    [
      '............',
      '..AA....AA..',
      '..AAAAAAAA..',
      '..AkAAAAkA..',
      '..AAABBAAA..',
      '...AABBAA...',
      '..rwrwrwrw..',
      '.AAAAAAAAAA.',
      'AAAAAAAAAAAA',
      'AAAABBBBAAAA',
      'AA.ABBBBA.AA',
      '...ABBBBA...',
      '...AAAAAA...',
      '..AAA..AAA..',
      '..AAA..AAA..',
      '..kkk..kkk..'
    ],
    [
      'AA........AA',
      'AAAA....AAAA',
      '..AAAAAAAA..',
      '..AkAAAAkA..',
      '..AAABBAAA..',
      '...AABBAA...',
      '..rwrwrwrw..',
      '.AAAAAAAAAA.',
      '.AAAAAAAAAA.',
      '...ABBBBA...',
      '...ABBBBA...',
      '...ABBBBA...',
      '...AAAAAA...',
      '..AAA..AAA..',
      '..AAA..AAA..',
      '..kkk..kkk..'
    ]
  ]
});
addElite2('gomsaekki', {
  n: '새끼 곰',
  c: 'n',
  st: 4,
  t: 'bear',
  A: '#7a5a3a',
  helper: 1,
  hp: 26,
  spd: 30,
  dmg: 8,
  r: 4,
  xp: 2,
  d: '곡마단 어미 곰의 새끼.',
  frames: [
    [
      '........',
      '.AA..AA.',
      '.AAAAAA.',
      '.AkAAkA.',
      '.AAwwAA.',
      '..AAAA..',
      '.rwrwrw.',
      'AAAAAAAA',
      'A.AAAA.A',
      '..AAAA..',
      '..A..A..',
      '..k..k..'
    ]
  ]
});
ELITE_AI.brood = (e, dt, P, vx, vy) => {
  if (!e.kidsInit) {
    e.kidsInit = true;
    e.bs = e.spd;
    e.bd = e.dmg;
    e.kids = [];
    for (let i = 0; i < 2; i++) {
      if (G.enemies.length >= CAP.e) break;
      const c = spawnEnemy('gomsaekki', e.x + (i ? 10 : -10), e.y + 6, {novr: 1, ek: e.kind});
      pushOut(c, c.r);
      e.kids.push(c);
    }
  }
  const lost = e.kids.filter(k => k.dead).length;
  if (lost !== e.lost) {
    if (lost > (e.lost || 0)) {
      toast(_t('새끼를 잃은 암곰이 성이 났다'), 'red');
      particle(e.x, e.y - 6, '#ff5a3a', 8, 50, 0.4);
      e.eact = 'rage';
      e.rT = 0.8;
    }
    e.lost = lost;
    e.spd = e.bs * Math.pow(1.25, lost);
    e.dmg = e.bd * Math.pow(1.25, lost);
  }
  if (e.rT > 0) {
    e.rT -= dt;
    if (e.rT <= 0) e.eact = null;
  }
  return [vx, vy];
};

/* ---- 5막 길달(吉達): 사람으로 나타나 집사 벼슬을 하던 요정, 여우로 변해 달아났다(『삼국유사』). 6초마다 0.6초 여우로 변해 사라졌다가 퇴마사에서 80~120 떨어진 곳에 나타나며 탄 8 ----
   출처: 한국민족문화대백과사전 「길달」. 순간이동은 「여우로 변해 달아남」을 게임 속에 옮긴 각색 */
addElite2('gildal', {
  n: '푸카',
  c: 'e',
  st: 5,
  t: 'goblin',
  A: '#2f6b5a',
  B: '#1d4d42',
  eai: 'blink',
  sc: 1.3,
  d: '말이나 염소, 사람 꼴로 나타나 나그네를 골탕 먹이는 변신 요정. 다른 모습으로 사라졌다가 다른 곳에 나타난다.',
  src: '토머스 크로프턴 크로커 『아일랜드 남부의 요정 전설』(1825) · 순간이동은 게임 속 각색',
  frames: [
    [
      '.A........A.',
      '.AA......AA.',
      '..AA....AA..',
      '...AAAAAA...',
      '...AyAAyA...',
      '...AAAAAA...',
      '....AwwA....',
      '....AwwA....',
      '..BBBBBBBB..',
      '.BBBBBBBBBB.',
      '.BB.BBBB.BB.',
      '.A..BBBB..A.',
      '....BBBB....',
      '...BB..BB...',
      '...BB..BB...',
      '..kk....kk..'
    ],
    [
      '.A........A.',
      '.AA......AA.',
      '..AA....AA..',
      '...AAAAAA...',
      '...AyAAyA...',
      '...AAAAAA...',
      '....AwwA....',
      '....AwwA....',
      '..BBBBBBBB..',
      '.BBBBBBBBBB.',
      '.BB.BBBB.BB.',
      '.A..BBBB..A.',
      '....BBBB....',
      '...BB..BB...',
      '...BB..BB...',
      '..kk....kk..'
    ],
    [
      '.A........A.',
      '.AA......AA.',
      '..AA....AA..',
      '...AAAAAA...',
      '...AwAAwA...',
      '...AAAAAA...',
      '....AwwA....',
      '....AwwA....',
      '..BBBBBBBB..',
      '.BBBBBBBBBB.',
      'ABB.BBBB.BBA',
      '....BBBB....',
      '....BBBB....',
      '...BB..BB...',
      '...BB..BB...',
      '..kk....kk..'
    ]
  ]
});
ELITE_AI.blink = (e, dt, P, vx, vy) => {
  if (e.bT === undefined) e.bT = 2;
  if (e.eact === 'fox') {
    e.aT -= dt;
    if (e.aT <= 0) {
      e.eact = null;
      e.x = e.dx2;
      e.y = e.dy2;
      e.inv = e.inv0;
      ringB(e, 8, 60, rand());
      particle(e.x, e.y, '#e07a2e', 10, 60, 0.4);
    }
    return [0, 0];
  }
  e.bT -= dt;
  if (e.bT <= 0) {
    e.bT = 6;
    let q = null;
    for (let t = 0; t < 16 && !q; t++) {
      const a = rand() * TAU,
        dd = rnd(80, 120),
        c = {x: P.x + Math.cos(a) * dd, y: P.y + Math.sin(a) * dd};
      pushOut(c, e.r);
      pushOut(c, e.r);
      const d2 = Math.hypot(c.x - P.x, c.y - P.y);
      const c2 = {x: c.x, y: c.y};
      pushOut(c2, e.r);
      if (
        d2 >= 80 &&
        d2 <= 120 &&
        Math.abs(c.x - P.x) < W / 2 - 6 &&
        Math.abs(c.y - P.y) < H / 2 - 6 &&
        Math.abs(c2.x - c.x) < 0.01 &&
        Math.abs(c2.y - c.y) < 0.01
      )
        q = c;
    }
    if (q) {
      e.eact = 'fox';
      e.aT = 0.6;
      e.dx2 = q.x;
      e.dy2 = q.y;
      e.inv0 = !!e.inv;
      e.inv = true;
      eWarn(q.x, q.y, e.r + 6, 0.6);
      particle(e.x, e.y, '#e07a2e', 8, 40, 0.3);
    }
  }
  return [vx, vy];
};

/* ---- 6막 여귀(厲鬼): 제명에 못 죽은 외로운 혼, 역병을 퍼뜨린다고 여겨 나라가 여제로 달랬다. 다니는 길에 1초마다 독 안개(5초, 동시 최대 8) ----
   출처: 한국민족문화대백과사전 「유령」·「잡귀」. 독 안개 장판은 게임 속 각색 */
addElite2('yeogwi', {
  n: '떠도는 망자',
  c: 'e',
  st: 6,
  t: 'ghost',
  A: '#9fb89a',
  B: '#5a7a5a',
  fly: 1,
  eai: 'miasma',
  sc: 1.3,
  d: '묻힐 곳을 얻지 못해 무덤에서 돌아온 외로운 넋. 다니는 길에 역병 기운을 남긴다.',
  src: '유럽의 되살아난 망자(레버넌트) 전설 · 독 안개는 게임 속 각색',
  frames: [
    [
      '............',
      '....AAAA....',
      '...AAAAAA...',
      '...AkAAkA...',
      '...AAkAAA...',
      '...AkkkkA...',
      '....AAAA....',
      '..BBBBBBBB..',
      '.BBBBBBBBBB.',
      '.BA.BBBB.AB.',
      '.A..BBBB..A.',
      '....BBBB....',
      '....BBBB....',
      '...BBBBBB...',
      '...BB..BB...',
      '...AA..AA...'
    ],
    [
      '............',
      '....AAAA....',
      '...AAAAAA...',
      '...AkAAkA...',
      '...AAkAAA...',
      '...AkkkkA...',
      '....AAAA....',
      '..BBBBBBBB..',
      '.BBBBBBBBBB.',
      '.BA.BBBB.AB.',
      '.A..BBBB..A.',
      '....BBBB....',
      '....BBBB....',
      '...BBBBBB...',
      '...BB..BB...',
      '...AA..AA...'
    ],
    [
      '............',
      '....AAAA....',
      '...AAAAAA...',
      '...AkAAkA...',
      '...AAkAAA...',
      '...AkkkkA...',
      '....AAAA....',
      '..BBBBBBBB..',
      'ABBBBBBBBBBA',
      'A.B.BBBB.B.A',
      '....BBBB....',
      '....BBBB....',
      '....BBBB....',
      '...BBBBBB...',
      '...BB..BB...',
      '...AA..AA...'
    ]
  ]
});
ELITE_AI.miasma = (e, dt, P, vx, vy) => {
  e.mT = (e.mT === undefined ? 1 : e.mT) - dt;
  if (e.mT <= 0) {
    e.mT = 1;
    const mine = G.ezones.filter(z => z.kind === 'miasma');
    if (mine.length >= 8) {
      const o = mine[0];
      o.life = 0;
    }
    G.ezones.push({
      x: e.x,
      y: e.y + 3,
      r: 14,
      life: 5,
      max: 5,
      dmg: 4 + G.stage * 2,
      col: '#7fb07a',
      kind: 'miasma',
      owner: e
    });
    e.eact = 'breath';
    e.bT = 0.3;
  }
  if (e.bT > 0) {
    e.bT -= dt;
    if (e.bT <= 0) e.eact = null;
  }
  return [vx, vy];
};

/* ---- 7막 흑룡(黑龍): 백두산 전설에서 물줄기를 불칼로 지져 말리고(「천지」) 태양을 훔치려 한(「세 쌍둥이 별」) 악룡. 10초마다 0.8초 경고 뒤 4초 동안 화면 가장자리가 어두워진다(가운데 반지름 90은 보임) ----
   출처: 한국민족문화대백과사전 「백두산 설화」·「삼태성 설화」. 어둠은 「해를 삼킴」을 게임 속에 옮긴 각색 */
const ECLIPSE_R = 90;
addElite2('heukryong', {
  n: '타첼부름',
  c: 'e',
  st: 7,
  t: 'serpent',
  A: '#2a2a38',
  B: '#5a3a6a',
  eai: 'eclipse',
  sc: 1.3,
  d: '알프스 골짜기에 산다는 앞발 달린 검은 뱀. 독한 숨으로 하늘을 가려 앞이 어두워진다.',
  src: '알프스 지방 민속 · 어둠은 게임 속 각색',
  frames: [
    [
      '............',
      '..A....A....',
      '..AA..AA....',
      '..AAAAAA....',
      '..AyAAyA....',
      '..AAAAAA....',
      '...AwwA.....',
      '..BAAAAB....',
      '.AAAAAAAA...',
      '.A.AAAA.A...',
      '...AAAAA....',
      '....AAAAA..B',
      '.....AAAAABB',
      '..AAAAAAAAB.',
      '.AAAAAAAAA..',
      '..AAAAAAA...'
    ],
    [
      '............',
      '..A....A....',
      '..AA..AA....',
      '..AAAAAA....',
      '..AyAAyA....',
      '..AAAAAA....',
      '...AwwA.....',
      '..BAAAAB....',
      '.AAAAAAAA...',
      '.A.AAAA.A...',
      '...AAAAA....',
      '....AAAAA..B',
      '.....AAAAABB',
      '..AAAAAAAAB.',
      '..AAAAAAAAA.',
      '...AAAAAAA..'
    ],
    [
      '............',
      '..A....A....',
      '..AA..AA....',
      '..AAAAAA....',
      '..AyAAyA....',
      '..AAAAAA....',
      '...ArrA.....',
      '..BAAAAB....',
      'AAAAAAAAAA..',
      'A..AAAA..A..',
      '...AAAAA....',
      '....AAAAA..B',
      '.....AAAAABB',
      '..AAAAAAAAB.',
      '.AAAAAAAAA..',
      '..AAAAAAA...'
    ]
  ]
});
ELITE_AI.eclipse = (e, dt, P, vx, vy) => {
  if (e.xT === undefined) e.xT = 4;
  e.xT -= dt;
  if (e.wT > 0) {
    e.wT -= dt;
    if (e.wT <= 0) {
      e.eact = null;
      G.eclipse = 4;
      G.eclOwner = e;
      toast(_t('타첼부름의 독한 숨이 하늘을 가렸다'), 'red');
    }
    return [vx * 0.3, vy * 0.3];
  }
  if (e.xT <= 0) {
    e.xT = 10;
    e.wT = 0.8;
    e.eact = 'swallow';
    e.w = eWarn(e.x, e.y, e.r + 10, 0.8);
  }
  return [vx, vy];
};
function drawEclipse(b, cx, cy) {
  const k = Math.min(1, (G.eclipse || 0) / 0.4, 1),
    P = G.P;
  if (k <= 0) return;
  if (typeof b.createRadialGradient !== 'function') {
    b.globalAlpha = 0.6 * k;
    b.fillStyle = '#05040a';
    b.fillRect(cx, cy, W, H);
    b.globalAlpha = 1;
    return;
  }
  const g = b.createRadialGradient(P.x, P.y, ECLIPSE_R, P.x, P.y, ECLIPSE_R + 70);
  g.addColorStop(0, 'rgba(5,4,10,0)');
  g.addColorStop(1, 'rgba(5,4,10,' + 0.82 * k + ')');
  b.fillStyle = g;
  b.fillRect(cx, cy, W, H);
}

/* v21.2 불길한 카드 귀문관살: 퇴마사 둘레 110px까지 맑고 190px에서 0.7 어둠(흑룡 어둠과 겹치면 둘 다 그림 — 더 어두운 쪽이 이김) */
function drawGwimun(b, cx, cy) {
  const P = G.P;
  if (typeof b.createRadialGradient !== 'function') {
    b.globalAlpha = 0.45;
    b.fillStyle = '#05040a';
    b.fillRect(cx, cy, W, H);
    b.globalAlpha = 1;
    return;
  }
  const g = b.createRadialGradient(P.x, P.y, 110, P.x, P.y, 190);
  g.addColorStop(0, 'rgba(5,4,10,0)');
  g.addColorStop(1, 'rgba(5,4,10,0.7)');
  b.fillStyle = g;
  b.fillRect(cx, cy, W, H);
}

/* ---- 8막 바닷속 큰 메기: 바다 밑 굴에 살며 들고 나는 데 따라 밀물·썰물이 생긴다는 큰 메기. 경고 뒤 끌어당김 3초 ↔ 밀쳐 냄 3초(세기 = 보스 끌어당김 × 0.5) ----
   출처: 한국민족문화대백과사전 「밀물썰물 설화」. 퇴마사를 끌고 미는 것은 게임 속 각색 */
const TIDE_SPD = 18;
addElite2('keunmegi', {
  n: '큰소용돌이',
  c: 'e',
  st: 8,
  t: 'fish',
  A: '#4a5a6a',
  B: '#2a3440',
  eai: 'tide',
  sc: 1.3,
  d: '노르웨이 앞바다에서 배를 빨아들인다는 큰 소용돌이의 주인. 퇴마사를 끌어당겼다 밀어낸다.',
  src: '에드거 앨런 포 「큰소용돌이에 빨려들어」(1841) · 물고기 모습과 끌고 미는 것은 게임 속 각색',
  frames: [
    [
      '............',
      '...BBBBBB...',
      '.BBAAAAAABB.',
      'BAAABBBBAAAB',
      'BAABAAAABAAB',
      'BABAAwwAABAB',
      'BABAwkkwABAB',
      'BABAwkkwABAB',
      'BABAAwwAABAB',
      'BAABAAAABAAB',
      'BAAABBBBAAAB',
      '.BBAAAAAABB.',
      '...BBBBBB...',
      '..c..cc..c..',
      '.c..c..c..c.',
      '............'
    ],
    [
      '............',
      '...BBBBBB...',
      '.BBAAAAAABB.',
      'BAAABBBBAAAB',
      'BAABAAAABAAB',
      'BABAAwwAABAB',
      'BABAwkkwABAB',
      'BABAwkkwABAB',
      'BABAAwwAABAB',
      'BAABAAAABAAB',
      'BAAABBBBAAAB',
      '.BBAAAAAABB.',
      '...BBBBBB...',
      '..c..cc..c..',
      '.c..c..c..c.',
      '............'
    ],
    [
      '............',
      '...BBBBBB...',
      '.BBAAAAAABB.',
      'BAAABBBBAAAB',
      'BAABAAAABAAB',
      'BABAwwwwABAB',
      'BABwkkkkwBAB',
      'BABwkkkkwBAB',
      'BABAwwwwABAB',
      'BAABAAAABAAB',
      'BAAABBBBAAAB',
      '.BBAAAAAABB.',
      '...BBBBBB...',
      '..c..cc..c..',
      '.c..c..c..c.',
      '............'
    ]
  ]
});
ELITE_AI.tide = (e, dt, P, vx, vy) => {
  if (e.tT === undefined) {
    e.tT = 2;
    e.tPh = 0;
  }
  e.tT -= dt;
  if (e.tPh && e.tPh !== 0.5 && e.tT <= 0.6 && !e.fw) {
    e.fw = true;
    e.w = eWarn(e.x, e.y, e.r + 12, 0.6);
  } // 끌기↔밀기가 바뀌기 0.6초 전에도 경고(검토 지적)
  if (e.tT <= 0) {
    if (e.tPh === 0) {
      e.tPh = 0.5;
      e.tT = 0.8;
      e.w = eWarn(e.x, e.y, e.r + 12, 0.8);
      e.eact = 'tide';
    } else {
      const dir = e.tPh === 1 ? -1 : 1;
      e.tPh = dir === 1 ? 1 : -1;
      e.tT = 3;
      e.fw = false;
      G.tide = {src: e, dir, spd: TIDE_SPD};
      e.eact = 'tide';
    }
  }
  return [vx * 0.5, vy * 0.5];
};

addElite2('samdugumi', {
  n: '시체 도굴꾼',
  c: 'e',
  st: 9,
  t: 'giant',
  A: '#6a3a5a',
  B: '#3a1a30',
  eai: 'revive',
  sc: 1.3,
  hp: 72, // v19.5 균형: 잡는 시간이 기존 엘리트의 2.19배 → 체력 90 → 72, 다시 일어날 때 50% → 30% → 20%(두 번째 조정: 1.56배)
  d: '해부학 교실에 팔 시신을 밤마다 파내던 자의 망령. 쓰러뜨려도 한 번 다시 일어난다.',
  src: '로버트 루이스 스티븐슨 「시체 도둑」(1884) · 큰 몸집과 다시 일어남은 게임 속 각색',
  frames: [
    [
      '............',
      '....kkkk....',
      '...kkkkkk...',
      '..kkkkkkkk..',
      '....ssss...x',
      '....sksk..xx',
      '....ssss...n',
      '..AAAAAAAA.n',
      '.AAAAAAAAAAn',
      '.AAAAAAAAAsn',
      '.sAAAAAAAA.n',
      'y.AAAAAAAA.n',
      'yy.BBBBBB..n',
      'y..BB..BB...',
      '...BB..BB...',
      '..kkk..kkk..'
    ],
    [
      '............',
      '....kkkk....',
      '...kkkkkk...',
      '..kkkkkkkk..',
      '....ssss...x',
      '....sksk..xx',
      '....ssss...n',
      '..AAAAAAAA.n',
      '.AAAAAAAAAAn',
      '.AAAAAAAAAsn',
      '.sAAAAAAAA.n',
      'y.AAAAAAAA.n',
      'yy.BBBBBB..n',
      'y..BB..BB...',
      '...BB..BB...',
      '..kkk..kkk..'
    ],
    [
      '............',
      '....kkkk....',
      '...kkkkkk...',
      '..kkkkkkkk..',
      '....ssss.xx.',
      '....sksk..n.',
      '....ssss..n.',
      '..AAAAAAAAn.',
      '.AAAAAAAAAs.',
      '.AAAAAAAAA..',
      '.sAAAAAAAA..',
      'y.AAAAAAAA..',
      'yy.BBBBBB...',
      'y..BB..BB...',
      '...BB..BB...',
      '..kkk..kkk..'
    ]
  ]
});
ELITE_AI.revive = (e, dt, P, vx, vy) => (e.invT > 0 ? [vx * 0.2, vy * 0.2] : [vx, vy]); // 무적 시간은 엔진이 셈(얼어도 흐르게)
/* 삼두구미 처치 갈래(kill 맨 앞에서 부름): 첫 처치면 다시 일어나고 true */
function eliteRevive(e) {
  if (e.kind !== 'samdugumi' || e.revived || !e.elite) return false;
  e.revived = true;
  e.hp = e.maxHp * 0.2;
  e.inv = true;
  e.invT = 0.8;
  e.spr2 = 'samdugumi2';
  e.eact = 'rise';
  particle(e.x, e.y - 8, '#c07aa0', 12, 60, 0.5);
  toast(_t('시체 도둑이 쓰러졌다가 다시 일어난다'), 'red');
  return true;
}

/* ---- 10막 화마(火魔): 궁궐에 불을 내는 기운(백과 본문의 표현은 「화기(火氣)」). 근정전 앞 무쇠 물독 드므의 물에 얼굴이 비치면 놀라 숨거나 움츠린다고 여겼다.
   2초마다 불 장판 셋(4초, 동시 최대 6). 화마가 나오면 드므 둘(표시물, 지나갈 수 있음)이 놓이고, 화마가 드므 곁(반지름 30)에 오면 불이 꺼지고 받는 피해 ×1.5 ----
   출처: 한국민족문화대백과사전 「경복궁 근정전」(드므). 불 장판과 드므에서 약해짐은 게임 속 각색 */
const DEUMEU_R = 30;
addElite2('hwama', {
  n: '성을 삼키는 불',
  c: 'e',
  st: 10,
  t: 'wisp',
  A: '#e05a2a',
  B: '#ffb040',
  fly: 1,
  eai: 'fire',
  sc: 1.3,
  d: '오래된 성을 안에서부터 태우는 불의 기운. 안뜰 돌 수반의 물에 제 모습이 비치면 놀라 움츠러든다.',
  src: '게임에서 지음 · 불 장판과 수반에서 약해짐은 게임 속 각색',
  frames: [
    [
      '.....B......',
      '....BB..B...',
      '...BAAB.BB..',
      '..BAAAABAB..',
      '..BAAAAAAB..',
      '.BAAkAAkAAB.',
      '.BAAAAAAAAB.',
      '.BAAAkkAAAB.',
      'BAAAkkkkAAAB',
      'BAAAAAAAAAAB',
      'BAAAAAAAAAAB',
      '.BAAAAAAAAB.',
      '.BBAAAAAABB.',
      '..BBAAAABB..',
      '...BBBBBB...',
      '....BBBB....'
    ],
    [
      '.....B......',
      '....BB..B...',
      '...BAAB.BB..',
      '..BAAAABAB..',
      '..BAAAAAAB..',
      '.BAAkAAkAAB.',
      '.BAAAAAAAAB.',
      '.BAAAkkAAAB.',
      'BAAAkkkkAAAB',
      'BAAAAAAAAAAB',
      'BAAAAAAAAAAB',
      '.BAAAAAAAAB.',
      '.BBAAAAAABB.',
      '..BBAAAABB..',
      '...BBBBBB...',
      '....BBBB....'
    ],
    [
      '..B..B...B..',
      '.BB.BB..BB..',
      '...BAAB.BB..',
      '..BAAAABAB..',
      '..BAAAAAAB..',
      '.BAAkAAkAAB.',
      '.BAAAAAAAAB.',
      '.BAAkkkkAAB.',
      'BAAkkkkkkAAB',
      'BAAAAAAAAAAB',
      'BAAAAAAAAAAB',
      '.BAAAAAAAAB.',
      '.BBAAAAAABB.',
      '..BBAAAABB..',
      '...BBBBBB...',
      '....BBBB....'
    ]
  ]
});
// 성 안뜰의 돌 수반(받침대 위 물그릇)
const DEUMEU_SPR = variants(
  mk(['.xxxxxxxx.', 'xXccccccXx', 'xXccwcccXx', '.xXXXXXXx.', '...xXXx...', '...xXXx...', '..xxXXxx..', '.xxxxxxxx.', '..........'], PAL)
);
ELITE_AI.fire = (e, dt, P, vx, vy) => {
  if (!e.dmInit) {
    e.dmInit = true;
    G.deumeu = G.deumeu || [];
    const mine = [];
    for (let i = 0; i < 2; i++) {
      let q = null;
      for (let t = 0; t < 20 && !q; t++) {
        const a = rand() * TAU,
          d = rnd(60, 110),
          c = {x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d};
        const c2 = {x: c.x, y: c.y};
        pushOut(c2, 6);
        if (
          Math.abs(c2.x - c.x) < 0.01 &&
          Math.abs(c2.y - c.y) < 0.01 &&
          !G.deumeu.some(o => Math.hypot(o.x - c.x, o.y - c.y) < 40)
        )
          q = c;
      }
      if (q) {
        const dm = {x: q.x, y: q.y, owner: e};
        G.deumeu.push(dm);
        mine.push(dm);
      }
    }
    if (mine.length) toast(_t('안뜰에 돌 수조가 놓였다 — 불을 수조 곁으로'), '');
  }
  const wet = (G.deumeu || []).some(d => (d.x - e.x) ** 2 + (d.y - e.y) ** 2 < DEUMEU_R * DEUMEU_R);
  if (wet) {
    if (!(e.wetT > 0)) {
      for (const z of G.ezones) if (z.kind === 'fire' && z.owner === e) z.life = 0;
      particle(e.x, e.y - 6, '#8fd3ff', 8, 40, 0.4);
    }
    e.wetT = 0.2;
    e.eact = 'wet';
  } else if (e.wetT > 0) {
    e.wetT -= dt;
    if (e.wetT <= 0) e.eact = null;
  }
  e.fT = (e.fT === undefined ? 2 : e.fT) - dt;
  if (e.fT <= 0) {
    e.fT = 2;
    if (!wet) {
      for (let k = 0; k < 3; k++) {
        const a = rand() * TAU,
          dd = k ? rnd(14, 24) : 0;
        G.ezones.push({
          x: e.x + Math.cos(a) * dd,
          y: e.y + 3 + Math.sin(a) * dd * 0.75,
          r: 14,
          life: 4,
          max: 4,
          dmg: 5 + G.stage * 2,
          col: '#ff6a2a',
          kind: 'fire',
          owner: e
        });
      } // 불길이 퍼짐: 한 번에 셋(4초 × 2초 간격 → 많아야 6)
      const all = G.ezones.filter(z => z.kind === 'fire' && z.owner === e && z.life > 0);
      for (let k = 0; k < all.length - 6; k++) all[k].life = 0;
      e.eact = 'flare';
      e.flT = 0.3;
    }
  }
  if (e.flT > 0) {
    e.flT -= dt;
    if (e.flT <= 0 && e.eact === 'flare') e.eact = null;
  }
  return [vx, vy];
};
function hwamaWetFrozen(e, dt) {
  if (!(e.wetT > 0)) return;
  const wet = (G.deumeu || []).some(d => (d.x - e.x) ** 2 + (d.y - e.y) ** 2 < DEUMEU_R * DEUMEU_R);
  if (!wet) {
    e.wetT -= dt;
    if (e.wetT <= 0 && e.eact === 'wet') e.eact = null;
  }
} // 얼어 있어도 드므를 떠나면 마름
function drawDeumeu(b) {
  if (!G.deumeu) return;
  for (const d of G.deumeu) {
    b.globalAlpha = 0.18;
    b.fillStyle = '#8fd3ff';
    b.beginPath();
    b.ellipse(d.x, d.y, DEUMEU_R, DEUMEU_R * 0.75, 0, 0, TAU);
    b.fill();
    b.globalAlpha = 1;
    drawSpr(DEUMEU_SPR, d.x, d.y, false, false, 1.3, 1);
  }
}

/* 막 표에 새 엘리트를 붙인다(v19.4: 1~5막) */
STAGES[0].elite2 = 'gaekgwi';
STAGES[1].elite2 = 'juktong';
STAGES[2].elite2 = 'beomnam';
STAGES[3].elite2 = 'gomnaru';
STAGES[4].elite2 = 'gildal';
STAGES[5].elite2 = 'yeogwi';
STAGES[6].elite2 = 'heukryong';
STAGES[7].elite2 = 'keunmegi';
STAGES[8].elite2 = 'samdugumi';
STAGES[9].elite2 = 'hwama';

/* ======================= v21.2 엘리트 성난 행동(설계 docs/specs/2026-11-17-엘리트-성난-행동.md) =======================
   체력 절반 이하(삼두구미는 다시 일어난 뒤)에 한 번 성나고, 그 뒤 자기 행동과 함께 주기마다 성난 행동. 모두 경고 뒤 피해.
   경고 원은 own(그 엘리트 종류)으로 받은 피해를 셈, 탄은 EBUL_OWN으로 셈 */
const rageDmg = () => bdmg() * 0.8;
function rageWarn(e, x, y, r, t, extra) {
  warn(Object.assign({x, y, r, t, dmg: rageDmg(), col: '#ff4a3a', own: e.kind}, extra || {}));
}
function rageFan(e, n, spread, sp) {
  const P = G.P,
    a0 = Math.atan2(P.y - e.y, P.x - e.x);
  EBUL_OWN = e.kind;
  try {
    for (let i = 0; i < n; i++) ebul(e.x, e.y - 6, a0 + (n > 1 ? (i / (n - 1) - 0.5) * spread : 0), sp);
  } finally {
    EBUL_OWN = null;
  }
}
const ELITE_RAGE = {
  gaekgwi: {d: '퇴마사 자리에 원한의 손이 솟는다.', cd: 4, f: (e, P) => rageWarn(e, P.x, P.y, 30, 0.9)}, // 원한의 손
  juktong: {d: '상자에서 탄 다섯 발을 부채꼴로 쏜다.', cd: 4, f: e => rageFan(e, 5, 1.0, 70)}, // 대통 탄
  beomnam: {
    d: '퇴마사 자리를 두 번 연달아 할퀸다.',
    cd: 5,
    f: (e, P) => {
      rageWarn(e, P.x, P.y, 28, 0.8);
      rageWarn(e, P.x + rnd(-20, 20), P.y + rnd(-20, 20), 28, 1.4);
    }
  }, // 발톱 자국
  gomnaru: {d: '자기 둘레 땅을 크게 내리친다.', cd: 5, f: e => rageWarn(e, e.x, e.y, 60, 1.0)}, // 땅 내리치기
  gildal: {d: '푸른 불 여섯 개를 사방으로 날린다.', cd: 4, f: e => ringB(e, 6, 60, rand() * TAU)}, // 푸른 불
  yeogwi: {
    d: '퇴마사 자리에 역병 자국을 남겨 독 안개가 핀다.',
    cd: 4,
    f: (e, P) =>
      rageWarn(e, P.x, P.y, 24, 1.0, {
        on2: w => G.ezones.push({x: w.x, y: w.y, r: 24, life: 3, max: 3, dmg: 4 + G.stage * 2, col: '#7fb07a', kind: 'miasma', owner: e})
      })
  }, // 역병 자국
  heukryong: {
    d: '퇴마사 쪽으로 불칼을 길게 내리긋는다.',
    cd: 3.5,
    f: (e, P) => rageWarn(e, e.x, e.y, 0, 0.9, {kind: 'line', a: Math.atan2(P.y - e.y, P.x - e.x), len: 220, w: 16})
  }, // 불칼
  keunmegi: {d: '물살 열 줄기를 사방으로 뿜는다.', cd: 4, f: e => ringB(e, 10, 60, rand() * TAU)}, // 물살
  samdugumi: {d: '다시 일어난 뒤 남은 머리로 세 갈래 탄을 쏜다.', cd: 3, f: e => rageFan(e, 3, 0.7, 80)}, // 세 갈래 탄(다시 일어난 뒤)
  hwama: {
    d: '퇴마사 둘레 세 곳에 불기둥이 솟는다.',
    cd: 5,
    f: (e, P) => {
      for (let i = 0; i < 3; i++) {
        const a = rand() * TAU,
          d = rand() * 60;
        rageWarn(e, P.x + Math.cos(a) * d, P.y + Math.sin(a) * d, 26, 1.0);
      }
    }
  } // 불기둥
};
function eliteRage(e, dt, P) {
  const R = ELITE_RAGE[e.kind];
  if (!R || !e.elite || e.dead || e.frz > 0) return;
  if (!e.rage) {
    if (e.kind === 'samdugumi' ? !e.revived || e.inv : e.hp > e.maxHp * 0.5) return;
    e.rage = true;
    e.rT = 1.2; // 성난 뒤 첫 행동까지 틈
    particle(e.x, e.y - 8, '#ff4a3a', 14, 70, 0.5);
    toast(_t('{n:이} 성났다', {n: EN[e.kind].n}), 'red');
    return;
  }
  e.rT -= dt;
  if (e.rT > 0) return;
  e.rT = R.cd;
  R.f(e, P);
}
