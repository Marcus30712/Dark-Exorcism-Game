/* v0.8 보스 그림 — 보스 기술에 딸린 그림들 (모두 왼쪽을 본다)
   귀부인의 짐승 모습, 앙쿠의 수레, 떨어지는 바위. 사냥개·박쥐는 기존 몸틀에 색만 달리한다. */
Object.assign(TPL, {
  blackbeast: [
    '..A.A...........',
    '.AAAA.........AA',
    'AyAyAA.......AA.',
    'AAAAAAAAAAAAAA..',
    '.rAAAAAAAAAAAAA.',
    '..AAAAAAAAAAAAA.',
    '..AAAAAAAAAAAAA.',
    '..AAAAA..AAAAA..',
    '..BBB.....BBB...'
  ],
  // v0.9 남은 그림
  potion: ['..n..', '.www.', '..w..', '.wAw.', 'wAAAw', 'wAAAw', '.www.'],
  canehalf: ['n.....', '.n....', '..n...', '...n..', '....nk'],
  troll: [
    '..A....A..',
    '..AAAAAA..',
    '.AAyAAyAA.',
    '.AAAAAAAA.',
    'wAAkwwkAAw',
    '.BBBBBBBB.',
    'ABBBBBBBBA',
    'A.BBBBBB.A',
    '..AA..AA..',
    '.kkk..kkk.'
  ],
  egg: ['...www...', '..wwwwww.', '.wwBwwwww', '.wwwwwBww', 'wwwwwwwww', 'wBwwwwwww', 'wwwwBwwww', '.wwwwwww.', '..wwwww..'],
  crate: [
    'nnnnnnnnnnnn',
    'nAAAnAAnAAAn',
    'nnnnnnnnnnnn',
    'nAAnAAAAnAAn',
    'nAAnAAAAnAAn',
    'nnnnnnnnnnnn',
    '.BBBBBBBBBB.'
  ],
  chandelier: [
    '.....k.....',
    '.....k.....',
    '..y..k..y..',
    '..w..k..w..',
    'y.kkkkkkk.y',
    'w.k..k..k.w',
    'kkk..y..kkk',
    '.....w.....',
    '....kkk....'
  ],
  cart: [
    '.....kkkkkkk....',
    '.......kkk......',
    '.......kwk......',
    '......kkkkk.n...',
    '..nnnnkkkkknn...',
    '.nBBBBBBBBBBBn..',
    '.nBBnBBBnBBBBn..',
    '..nnnnnnnnnnn...',
    '..kkk.....kkk...',
    '...k.......k....'
  ],
  boulder: ['..AAAA..', '.AAABAA.', 'AAAAAABA', 'ABAAAAAA', 'AAAABAAA', '.AAAAAA.', '..BAAB..']
});
for (const k of ['blackbeast', 'cart']) LEFT_FACING.add(k);
const bkArt = (t, A, B) => variants(mk(TPL[t], {...PAL, A, B: B || A}));
ESPR.bk_beast = bkArt('blackbeast', '#3d3350', '#221a2e'); // 어두운 바닥에서도 윤곽이 보이는 검보라
ESPR.bk_cart = bkArt('cart', '#4a3a2a', '#4a3a2a');
ESPR.bk_boulder = bkArt('boulder', '#8a7a64', '#5e5244');
ESPR.bk_hound = bkArt('hound', '#aab4c8', '#7a8498');
ESPR.bk_bat = bkArt('bat', '#3a2a4a', '#2a1c36');
ESPR.bk_potion = bkArt('potion', '#6aa04a');
ESPR.bk_cane = bkArt('canehalf', '#6a4a2a');
ESPR.bk_troll = bkArt('troll', '#6a8a5a', '#5a4a3a');
ESPR.bk_egg = bkArt('egg', '#e8e0d0', '#b8a890');
ESPR.bk_crate = bkArt('crate', '#5a4630', '#2a2018');
ESPR.bk_chandelier = bkArt('chandelier', '#c9a24a');
ESPR.bk_piglet = bkArt('boar', '#6a5a4a', '#4a3a30');
/* 예고선을 따라 지나가는 그림. 눈에 보이기만 하고 피해는 예고선이 준다.
   arrive초 뒤에 선의 한가운데를 지나도록 맞춘다. */
function bkRunner(spr, x, y, a, len, arrive, dur, sc) {
  const v = len / dur;
  G.fx.push({
    t: 'runner',
    spr,
    x,
    y,
    vx: Math.cos(a) * v,
    vy: Math.sin(a) * v,
    wait: Math.max(0, arrive - dur / 2),
    life: dur,
    max: dur,
    sc: sc || 1
  });
}
/* 예고 원 위로 떨어지는 그림 */
function bkFall(spr, x, y, arrive, sc) {
  const dur = Math.min(0.45, arrive);
  G.fx.push({t: 'runner', spr, x, y: y - 150, vx: 0, vy: 150 / dur, wait: arrive - dur, life: dur, max: dur, sc: sc || 1});
}
/* 싸움터 장식 — 보이기만 한다(부딪히지도, 깨지지도 않는다). 보스가 사라지면 함께 사라진다.
   록의 알(「다섯째 항해」), 백작의 흙 상자(막 이야기의 「상자 쉰 개」). */
function bkArena(e) {
  const props = (G.bkProps = (G.bkProps || []).filter(p => !p.own.dead));
  const P = G.P;
  if (e.bossKind === 'samdu') props.push({spr: 'bk_egg', x: P.x + 60, y: P.y - 50, sc: 3, own: e});
  if (e.bossKind === 'geuseunde')
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.4;
      props.push({spr: 'bk_crate', x: P.x + Math.cos(a) * 120, y: P.y + Math.sin(a) * 84, sc: 2, own: e});
    }
}
