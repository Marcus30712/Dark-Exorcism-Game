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
    '..AAA.AA..AA.AA.',
    '..AA..AA..AA.AA.',
    '..B...B...B..B..'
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
