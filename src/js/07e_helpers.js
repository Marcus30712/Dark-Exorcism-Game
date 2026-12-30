/* ======================= v0.23 조력자 여섯과 탈것 =======================
   체력이 낮아지면 클럽 식구 가운데 한 사람이 탈것을 몰고 와서 돕고, 몇 마디 하다가 떠난다.
   도움의 때(50%·20%)·쉬는 시간·싸우는 5초·탄과 큰 한 방의 세기는 예전 마술사 그대로다. 들어오고 나가는 동안은 공격하지 않는다.
   떠돌이 마술사의 유령마차만 부딪힌 괴물을 일정 확률로 밀어낸다(보스는 밀리지 않음). */
const HELP_IN = 0.8,
  HELP_OUT = 1.3,
  RAM_P = 0.45; // 밀어내는 확률(괴물 하나에 0.6초마다 한 번 굴림)
/* 탈것에 앉은 사람: (x, y) = 엉덩이 자리 */
function hpMan(c, x, y, o) {
  c.p([[x - 4, y], [x - 3, y - 9], [x + 4, y - 9], [x + 5, y]], o.coat).p([[x - 4, y], [x - 3, y - 9], [x - 1, y - 9], [x - 1, y]], exDk(o.coat, 0.3)).r(x + 3, y - 7, 5, 2, o.coat).r(x + 7, y - 7, 2, 2, o.skin || '#ecc4a0');
  c.r(x - 2, y - 15, 6, 6, o.skin || '#ecc4a0').r(x - 2, y - 15, 1, 6, exDk(o.skin || '#ecc4a0', 0.25)).r(x + 1, y - 13, 1, 1, '#1a1014').r(x + 3, y - 13, 1, 1, '#1a1014');
  if (o.beard) c.r(x - 1, y - 11, 5, 3, o.beard);
  if (o.hair) c.r(x - 3, y - 15, 2, 6, o.hair);
}
const hpWheel = (c, x, y, r, f, w = '#8a5a34', s = '#e0b87a') => {
  c.e(x - r, y - r, x + r, y + r, '#2a1a12').e(x - r + 1.4, y - r + 1.4, x + r - 1.4, y + r - 1.4, w).e(x - r + 3, y - r + 3, x + r - 3, y + r - 3, '#1c1420');
  const a = f * 0.4;
  for (let i = 0; i < 3; i++) {
    const t = a + (i * Math.PI) / 3;
    c.l(x - Math.cos(t) * (r - 2), y - Math.sin(t) * (r - 2), x + Math.cos(t) * (r - 2), y + Math.sin(t) * (r - 2), s, 1);
  }
  c.r(x - 1, y - 1, 2, 2, '#fff0c0');
};
/* 끄는 짐승: (x, y) = 앞발 땅. o.t = horse · donkey · goat */
function hpBeast(c, x, y, f, o) {
  const j = f ? 2 : -2,
    B = o.c,
    D = exDk(B, 0.3),
    L = exLt(B, 0.25);
  for (const [dx, k] of [[-17, j], [-13, -j], [-3, -j], [1, j]]) c.l(x + dx, y - 10, x + dx + k, y - 1, D, 2.4).r(x + dx + k - 1, y - 2, 3, 2, o.hoof || '#1a1418');
  c.p([[x - 19, y - 18], [x + 1, y - 19], [x + 3, y - 12], [x - 1, y - 9], [x - 18, y - 9]], B).p([[x - 18, y - 18], [x, y - 19], [x + 1, y - 16], [x - 17, y - 15]], L);
  c.p([[x - 2, y - 17], [x + 4, y - 28], [x + 9, y - 29], [x + 7, y - 20], [x + 3, y - 13]], B).p([[x + 4, y - 30], [x + 9, y - 30], [x + 16, y - 24], [x + 15, y - 21], [x + 7, y - 23]], L).r(x + 8, y - 28, 2, 2, o.eye || '#1a1014');
  if (o.t === 'donkey') c.p([[x + 4, y - 29], [x + 2, y - 37], [x + 6, y - 31]], B).p([[x + 7, y - 30], [x + 7, y - 38], [x + 10, y - 30]], B);
  else if (o.t === 'goat') c.l(x + 5, y - 30, x + 1, y - 37, '#e8dcb8', 2).l(x + 8, y - 30, x + 4, y - 38, '#cdbf96', 2).p([[x + 11, y - 22], [x + 14, y - 21], [x + 11, y - 16]], '#f4eee0');
  else c.p([[x + 4, y - 29], [x + 4, y - 34], [x + 7, y - 30]], B);
  for (let i = 0; i < 5; i++) if (o.t !== 'goat') c.l(x + 4 - i, y - 28 + i * 2.6, x - i - (i % 2), y - 27 + i * 2.6 + (f ? 1 : 0), o.mane || D, 2);
  c.l(x - 19, y - 17, x - 23, y - 10 + j / 2, o.mane || D, 2);
}
const HP_ART = {
  // 유령마차: 푸른 유령 말, 창 안에 빛이 도는 검은 고딕 마차, 지붕 앞자리의 마술사
  magician: f => {
    const c = new SPX(88, 58, 0.8);
    hpBeast(c, 70, 54, f, {t: 'horse', c: '#7fc4e0', mane: '#d8f6ff', eye: '#ffffff', hoof: '#e8fbff'});
    c.l(44, 38, 56, 38, '#4a4468', 1.4).l(44, 26, 72, 28, '#9ad8f0', 1);
    c.p([[4, 18], [40, 18], [43, 26], [38, 42], [8, 42], [2, 26]], '#2c2446').p([[4, 18], [40, 18], [41, 21], [3, 21]], '#5a4c88').p([[8, 42], [2, 26], [4, 18], [8, 18], [7, 26], [12, 42]], '#1c1630');
    c.p([[3, 18], [8, 12], [36, 12], [41, 18]], '#3a3060').r(3, 17, 38, 1.4, '#c9a24a');
    for (const x of [6, 21, 36]) c.p([[x - 1, 12], [x + 0.5, 5], [x + 2, 12]], '#c9a24a');
    for (const x of [11, 25]) c.p([[x, 36], [x, 26], [x + 4.5, 21], [x + 9, 26], [x + 9, 36]], '#9ff0ff').p([[x + 1.6, 35], [x + 1.6, 27], [x + 4.5, 23.6], [x + 7.4, 27], [x + 7.4, 35]], f ? '#5ac0e0' : '#7fe0f4').r(x + 4, 22, 1, 14, '#2c2446').r(x, 29, 9, 1, '#2c2446');
    c.r(43, 22, 4, 6, '#c9a24a').r(44, 23, 2, 4, '#eaffff');
    hpMan(c, 45, 20, {coat: '#7a2018'});
    c.p([[42, 14], [36, 22 + (f ? 1 : -1)], [38, 11]], '#a8323a').r(40, 5, 10, 1.4, '#15131c').r(42, -1, 6, 6, '#26222f').r(42, 3, 6, 1.3, '#d04040');
    c.l(53, 13, 58, 6, '#1a1418', 1.4).r(57, 4, 2, 2, '#fff6c0');
    hpWheel(c, 12, 47, 8, f, '#5a4c88', '#9ff0ff');
    hpWheel(c, 34, 47, 8, f, '#5a4c88', '#9ff0ff');
    return c.spr('#0b0912');
  },
  // 술통 수레: 당나귀가 끄는 납작한 수레에 술통 셋과 마사
  jumo: f => {
    const c = new SPX(84, 50, 0.8);
    hpBeast(c, 68, 47, f, {t: 'donkey', c: '#9a8f86', mane: '#5a4f48'});
    c.l(42, 32, 54, 32, '#6a4428', 1.4);
    for (const [x, y] of [[9, 24], [23, 24], [16, 11]]) c.e(x - 7, y - 7, x + 7, y + 7, '#a86a3a').e(x - 5, y - 5, x + 5, y + 5, '#c98a50').l(x - 5, y, x + 5, y, '#7a4a26').l(x, y - 5, x, y + 5, '#7a4a26').r(x - 1, y - 1, 2.4, 2.4, '#3a2414');
    c.r(1, 31, 42, 4, '#7a4e2c').r(1, 31, 42, 1.4, '#b98a50');
    hpMan(c, 36, 31, {coat: '#8a4444', hair: '#8a4e2a'});
    c.r(35, 23, 5, 8, '#f2ead6').e(31, 7, 43, 15, '#fbf6e8').r(32, 14, 10, 1.4, '#d04a3a').r(45, 21, 5, 5, '#d8a05a').r(45, 19.4, 5, 2, '#fff8e8');
    hpWheel(c, 12, 40, 7, f);
    hpWheel(c, 33, 40, 7, f);
    return c.spr('#120d0a');
  },
  // 증기 수레: 말 없이 달리는 보일러와 굴뚝, 망치를 든 대장장이 휴
  smith: f => {
    const c = new SPX(72, 56, 0.84);
    for (const [x, y, r] of f ? [[52, 5, 4], [45, 2, 3]] : [[50, 4, 3], [43, 3, 4]]) c.e(x - r, y - r, x + r, y + r, '#d8d8e0');
    c.r(50, 8, 6, 14, '#4a4450').r(48, 7, 10, 3, '#6a6474').r(51, 9, 1.4, 12, '#8a8494');
    c.e(34, 20, 64, 40, '#8a6a3a').r(34, 24, 28, 12, '#b08a4a').r(34, 24, 28, 2, '#e0c078');
    for (const x of [39, 47, 55]) c.r(x, 21, 1.6, 18, '#5a4422');
    c.e(58, 24, 67, 36, '#3a3440').e(60, 26, 65, 34, f ? '#ffb040' : '#ff7a2a').e(61, 29, 64, 33, '#ffe9a0');
    c.r(4, 34, 34, 5, '#5a3a24').r(4, 34, 34, 1.4, '#9a6a40').r(3, 24, 3, 12, '#5a3a24').e(6, 27, 16, 34, '#2a2630').e(9, 25, 14, 31, '#3a3642');
    hpMan(c, 24, 34, {coat: '#5f5448', skin: '#d8a27a', beard: '#4a2f1e'});
    c.r(21, 27, 6, 7, '#7a4a2a').p([[20, 20], [20, 17], [28, 16], [31, 19]], '#4a4450').l(32, 27, 38, 15, '#8a5a34', 1.6).r(34, 11, 8, 5, '#aab0bc').r(34, 11, 8, 1.4, '#e6e8f0');
    hpWheel(c, 13, 44, 9, f, '#6a6474', '#c8ccd6');
    hpWheel(c, 50, 45, 8, f, '#6a6474', '#c8ccd6');
    return c.spr('#0f0c10');
  },
  // 포장마차: 둥근 지붕의 집 마차, 밤색 말, 수정 구슬을 든 늙은 점성술사
  astro: f => {
    const c = new SPX(88, 58, 0.8);
    hpBeast(c, 72, 54, f, {t: 'horse', c: '#9a5a38', mane: '#f0e2c8'});
    c.l(46, 40, 58, 40, '#6a4428', 1.4);
    c.p([[4, 18], [40, 18], [37, 42], [8, 42]], '#6a2f7a').p([[4, 18], [10, 18], [13, 42], [8, 42]], '#4a1f58').p([[1, 18], [6, 8], [38, 8], [44, 18]], '#2f8a7a').p([[1, 18], [6, 8], [38, 8], [40, 11], [8, 12], [4, 18]], '#5ac0a8').r(1, 17, 43, 1.6, '#f0c050');
    for (let i = 0; i < 7; i++) c.p([[3 + i * 6, 18.6], [8 + i * 6, 18.6], [5.5 + i * 6, 22]], i % 2 ? '#f0c050' : '#e05a4a');
    c.r(14, 24, 9, 10, '#f0c050').r(15.4, 25.4, 6, 7, '#ffe9a0').r(18, 25, 1, 8, '#a8742a').r(27, 24, 8, 17, '#c23b4a').r(33, 32, 1.2, 1.2, '#f0c050').r(29, 26, 4, 4, '#ffd86a').r(8, 40, 30, 2, '#f0c050');
    hpMan(c, 46, 38, {coat: '#4a2f6a', skin: '#d8a888', hair: '#d8d4dc'});
    c.p([[42, 26], [43, 20], [51, 20], [52, 25]], '#c23b4a').p([[43, 21], [38, 27], [42, 29]], '#9a2a3a').r(45, 21, 1.4, 1.4, '#f0c050').r(49, 21, 1.4, 1.4, '#f0c050').e(53, 26, 60, 33, '#9adfff').e(55, 27, 58, 30, '#ffffff');
    hpWheel(c, 12, 47, 7, f, '#c23b4a', '#f0c050');
    hpWheel(c, 34, 47, 7, f, '#c23b4a', '#f0c050');
    return c.spr('#0d0a12');
  },
  // 열기구: 별무늬 기구와 바구니의 별지기
  star: f => {
    const c = new SPX(50, 78, 0.8);
    c.e(3, 0, 47, 42, '#24356a').p([[9, 34], [41, 34], [31, 50], [19, 50]], '#24356a');
    c.e(13, 0, 37, 42, '#3a5aa8').p([[15, 34], [35, 34], [29, 50], [21, 50]], '#3a5aa8').e(20, 0, 30, 42, '#e0b048').p([[21, 34], [29, 34], [27, 50], [23, 50]], '#e0b048').e(8, 5, 16, 18, '#4a6ac0');
    for (const [x, y] of [[9, 24], [16, 12], [40, 20], [36, 32], [13, 33]]) c.r(x, y, 2, 2, '#fff0b0');
    c.r(9, 24, 32, 1.4, '#f4e0a0').l(19, 50, 18, 60, '#c9b088').l(31, 50, 32, 60, '#c9b088').p([[23, 57], [25, f ? 50 : 52], [27, 57]], '#ffb040');
    hpMan(c, 24, 66, {coat: '#2f4a8a', skin: '#ecc4a0', beard: '#e8e4ec'});
    c.p([[21, 52], [25, 43], [30, 52]], '#2f4a8a').r(20, 51, 11, 1.4, '#e0b048').r(25, 47, 1.4, 1.4, '#fff0b0').l(31, 59, 41, 54, '#c9a24a', 2).r(41, 53, 2, 3, '#c8f0ff');
    c.p([[16, 61], [34, 61], [32, 75], [18, 75]], '#a8743a').p([[16, 61], [20, 61], [21, 75], [18, 75]], '#7a4e26').r(15, 60, 20, 2, '#d8a860');
    for (const y of [65, 69]) c.r(17, y, 16, 1, '#7a4e26');
    c.e(12, 66, 16, 72, '#c8b48a').e(34, 66, 38, 72, '#c8b48a');
    return c.spr('#0a0c16');
  },
  // 염소 수레: 흰 염소가 끄는 작은 수레와 금화 단지, 초록 옷의 레프러콘
  lep: f => {
    const c = new SPX(72, 46, 0.84);
    hpBeast(c, 56, 43, f, {t: 'goat', c: '#e8e2d4', hoof: '#4a3a30'});
    c.l(32, 31, 42, 31, '#6a4428', 1.4).p([[2, 22], [34, 22], [31, 35], [6, 35]], '#4f8a4a').p([[2, 22], [34, 22], [33, 25], [3, 25]], '#8fd07a').r(6, 29, 25, 1.4, '#e0b048');
    c.e(4, 12, 17, 25, '#3a3642').r(4, 13, 13, 2.4, '#5a5664');
    for (const [x, y] of [[6, 11], [9, 9], [12, 10], [14, 12], [8, 12], [11, 12]]) c.e(x - 1.6, y - 1.6, x + 1.6, y + 1.6, '#ffd84a').r(x - 0.6, y - 1, 1, 1, '#fff6c0');
    hpMan(c, 26, 23, {coat: '#2f8a4a', skin: '#f0c4a0', beard: '#d0602a', hair: '#d0602a'});
    c.r(22, 6, 11, 1.6, '#1f5a30').r(24, 0, 7, 6, '#2f8a4a').r(24, 4, 7, 1.6, '#1a1418').r(26.6, 3.8, 2, 2, '#ffd84a').r(25, 16, 2, 2, '#ffd84a');
    hpWheel(c, 11, 37, 6, f, '#e0b048', '#fff0b0');
    hpWheel(c, 27, 37, 6, f, '#e0b048', '#fff0b0');
    return c.spr('#0c120c');
  }
};
const HELPERS = {
  magician: {npc: 'jeonwoochi', ride: '유령마차', col: '#7fc4e0', say: ['막이 오르네! 비켜들 서게!', '내 말은 여물을 안 먹는다네.', '카드 한 장 뽑게. 늘 자네 편이지.', '박수는 살아남은 뒤에 치게나.', '이 마차, 마부가 없어진 지 백 년일세.', '사라지는 건 내 장기지. 자네 말고.', '모자에서 토끼 말고 벼락이 나온다네!', '유령마차에 치이면 유령도 아프지.', '표값은 외상으로 달아 두겠네.', '마지막 마술은 자네가 사는 걸세.']},
  jumo: {npc: 'jumo', ride: '술통 수레', col: '#c98a50', say: ['밥도 안 먹고 싸우면 못써요!', '술통 조심해요! 굴러가요!', '당나귀가 배달보다 빠르다니까.', '깨진 잔값은 달아 둘게요.', '쓰러지면 스튜는 내가 다 먹어요.', '우리 단골한테 손대지 마!', '브랜디 한 모금이면 거뜬해요.', '문 닫기 전에 끝내고 와요.', '국자보다 술통이 더 아프죠?', '자리 데워 놨으니 꼭 돌아와요.']},
  smith: {npc: 'daejang', ride: '증기 수레', col: '#ff9a4a', say: ['비켜! 이거 멈추는 법을 몰라!', '쇠는 뜨거울 때 치는 거다.', '보일러가 터지기 전에 끝내자고.', '네 무기, 날이 다 나갔구나.', '모루 떨어진다! 머리 조심!', '석탄값이 만만치 않아. 빨리 하자.', '두드리면 다 펴진다. 괴물도.', '울지 마라. 연기 때문이라고 해 두지.', '이 수레는 말보다 고집이 세.', '살아서 오면 날을 갈아 주마.']},
  astro: {npc: 'halmeom', ride: '포장마차', col: '#c080ff', say: ['올 줄 알았지. 카드가 그러더라.', '구슬 속 자네는 아직 서 있네.', '오늘은 죽을 날이 아니야.', '뒤집힌 카드가 꼭 나쁜 건 아니란다.', '점값은 다음에 두 배로 받으마.', '왼쪽이야! 아니, 자네 왼쪽!', '내 눈은 흐려도 앞일은 또렷해.', '저놈들 운은 여기까지라네.', '별이 자네를 가리키고 있어.', '서두르렴. 다음 카드가 급하구나.']},
  star: {npc: 'seonghwang', ride: '열기구', col: '#ffe08a', say: ['위에서 보니 빠져나갈 틈이 있네!', '별은 낮에도 거기 있다네.', '바람이 바뀌었어. 자네 쪽으로!', '모래주머니 떨어진다! 조심하게!', '하늘에서는 괴물도 점으로 보이지.', '고개를 들게. 별이 보이나?', '저기 새벽이 오는 게 보여.', '기구가 새기 전에 끝내세.', '길을 잃으면 가장 밝은 별을 보게.', '밤하늘은 늘 자네 편일세.']},
  lep: {npc: 'dokkaebi', ride: '염소 수레', col: '#8fd07a', say: ['내 금화 밟지 마! 하나도!', '던진 건 꼭 돌려받을 거야.', '염소가 배고프대. 빨리 싸워!', '무지개 끝에서 여기까지 왔다고.', '이건 도움이 아니야. 투자지.', '구두 밑창이 다 닳았네. 쯧쯧.', '내 단지에 손대면 너도 때린다?', '네 잎이야! 오늘은 이긴다!', '작다고 얕보면 정강이를 찬다!', '살아 있어야 빚을 갚지!']}
};
for (const k in HELPERS) Object.defineProperty(HELPERS[k], 'spr', {value: [0, 1].map(HP_ART[k])}); // 번역 표를 훑을 때 그림까지 뒤지지 않게 숨은 칸으로
/* 큰 한 방으로 떨어지는 물건 */
{
  const S1 = (w, h, k, f, o) => {
    const c = new SPX(w, h, k);
    f(c);
    return c.spr(o);
  };
  ESPR.h_barrel = S1(16, 18, 0.8, c => c.e(0, 0, 16, 18, '#a86a3a').r(1, 4, 14, 2, '#4a4450').r(1, 12, 14, 2, '#4a4450').r(4, 1, 2, 16, '#c98a50'), '#120d0a');
  ESPR.h_anvil = S1(20, 14, 0.8, c => c.p([[0, 1], [20, 1], [16, 5], [12, 6], [13, 11], [16, 14], [4, 14], [7, 11], [8, 6], [3, 5]], '#7a7684').r(1, 1, 18, 1.6, '#c8ccd6'), '#0f0c10');
  ESPR.h_orb = S1(16, 16, 0.8, c => c.e(1, 0, 15, 14, '#9adfff').e(4, 2, 9, 7, '#ffffff').r(3, 13, 10, 3, '#c9a24a'), '#0d0a12');
  ESPR.h_pot = S1(18, 16, 0.8, c => c.e(1, 3, 17, 16, '#4a4654').r(1, 4, 16, 2, '#6a6674').e(3, 0, 8, 5, '#ffd84a').e(8, 0, 14, 5, '#ffe88a'), '#0c120c');
}
const HELP_DROP = {jumo: 'h_barrel', smith: 'h_anvil', astro: 'h_orb', lep: 'h_pot'};
function helperPick() {
  if (!G.helpN) return 'magician'; // 출정의 첫 도움은 언제나 마술사
  const l = Object.keys(HELPERS).filter(k => k !== G.helpLast);
  return l[(rand() * l.length) | 0];
}
function summonJW(mode, who) {
  const P = G.P;
  if (!G.helper || G.helper.out) {
    const w = who || (mode === 'ally' ? 'magician' : helperPick()),
      side = rand() < 0.5 ? -1 : 1,
      c = HELPERS[w].say.map((_, i) => i), // v0.82 할 말은 몇째 말인지만 적어 둔다(판 도중에 언어를 바꿔도 남은 마디가 함께 바뀌게)
      q = [];
    while (q.length < 3) q.push(c.splice((vrand() * c.length) | 0, 1)[0]);
    G.helpN = (G.helpN || 0) + 1;
    G.helpLast = w;
    // 화면 밖에서 달려 들어온다. 공전은 들어온 쪽에서 시작
    G.helper = {who: w, x: P.x + side * (W / 2 + 34), y: P.y - 14, at: 0, bt: 0, ph: side > 0 ? 0 : Math.PI, in: HELP_IN, out: 0, dir: -side, q, say: '', st: 0};
  }
  const h = G.helper;
  h.t = 5;
  h.mode = mode;
  const n = NPCS[HELPERS[h.who].npc].n;
  if (mode === '20') {
    heal((P.maxHp * 0.4) / P.healM);
    G.jwBuff = 10;
    toastBig(_t('{n} · {ride}', {n, ride: HELPERS[h.who].ride}), _t('강철 살갗 · 회복과 방어'), 1.5);
    flash('255,230,160', 0.4);
    particle(P.x, P.y - 6, '#e0b048', 24, 60, 0.7);
  } else {
    toastBig(n, HELPERS[h.who].ride, 1.5);
    flash('230,240,255', 0.25);
  }
  sfx('h_' + h.who, h.x);
}
/* 유령마차에 부딪힌 괴물: 일정 확률로 밀려난다. 피해는 없다 */
function helperRam(h) {
  if (h.who !== 'magician') return;
  for (const e of G.enemies) {
    if (e.dead || e.boss || e.prop || e.inv || (e.ramT || 0) > G.time) continue;
    if ((e.x - h.x) ** 2 + ((e.y - h.y) * 1.4) ** 2 > (24 + e.r) ** 2) continue;
    e.ramT = G.time + 0.6;
    if (rand() >= RAM_P) continue;
    const dx = e.x - h.x || h.dir,
      dy = e.y - h.y,
      d = Math.hypot(dx, dy) || 1,
      m = 190 * (e.heavy ? 0.25 : e.elite ? 0.15 : 1);
    e.kx += (dx / d) * m;
    e.ky += (dy / d) * m;
    particle(e.x, e.y - 4, '#9ff0ff', 5, 50, 0.35);
  }
}
function updHelper(dt) {
  const P = G.P,
    h = G.helper;
  if (!h) return;
  const x0 = h.x;
  h.st += dt;
  // 대사: 등장 알림이 옅어진 뒤부터 세 마디를 나누어 말한다
  const i = Math.floor((h.st - 1.5) / 1.9);
  h.say = i < 0 ? '' : HELPERS[h.who].say[h.q[Math.min(i, h.q.length - 1)]] || '';
  if (h.out > 0) {
    // 떠남: 가던 쪽으로 속도를 올려 화면 밖으로
    h.out -= dt;
    h.x += h.dir * (150 + (HELP_OUT - h.out) * 160) * dt;
    if (h.who === 'star') h.y -= 46 * dt;
    helperRam(h);
    if (h.out <= 0) {
      G.helper = null;
      toast(_t('{n:이} 떠난다', {n: NPCS[HELPERS[h.who].npc].n}));
    }
    return;
  }
  const go = h.in > 0;
  if (!go) h.ph += dt;
  const tx = P.x + Math.cos(h.ph * 1.25) * 56,
    ty = P.y - 8 + Math.sin(h.ph * 1.25) * 34,
    k = Math.min(1, (go ? 5 : 6) * dt);
  h.x += (tx - h.x) * k;
  h.y += (ty - h.y) * k;
  if (Math.abs(h.x - x0) > 0.15) h.dir = h.x > x0 ? 1 : -1;
  helperRam(h);
  if (go) {
    h.in -= dt;
    return;
  }
  h.t -= dt;
  const s = G.stage;
  h.at -= dt;
  if (h.at <= 0) {
    h.at = 0.35;
    for (let i = 0; i < 2; i++) {
      const tg = randomEnemy();
      shoot(h.x, h.y - 12, tg ? Math.atan2(tg.y - h.y, tg.x - h.x) + rnd(-0.4, 0.4) : rand() * TAU, 90, 'jtal', 12 + 12 * s, 2, 2, 3, {tg, hk: h.who});
    }
  }
  h.bt -= dt;
  if (h.bt <= 0) {
    h.bt = 1.2;
    const tg = randomEnemy();
    if (tg) {
      const D = HELP_DROP[h.who];
      sfx(D || 's_bolt', tg.x); // v0.61 떨어뜨리는 물건(마술사와 별지기는 벼락)
      if (!D) bolt(tg.x, tg.y, 16, 40 + 40 * s);
      else {
        aoe(tg.x, tg.y, 16, 40 + 40 * s, 10);
        bkFall(D, tg.x, tg.y, 0.16, 1);
        G.fx.push({t: 'ring', x: tg.x, y: tg.y, r: 3, maxR: 16, col: HELPERS[h.who].col, life: 0.25, max: 0.25});
      }
    }
  }
  if (h.t <= 0) h.out = HELP_OUT;
}
function drawJW() {
  const h = G.helper;
  if (!h) return;
  const H0 = HELPERS[h.who],
    k = heroK(),
    f = Math.floor(G.time * (h.who === 'star' ? 3 : 9)) % 2,
    s = H0.spr[f],
    fly = h.who === 'star' ? 14 : 0,
    bob = h.who === 'star' ? Math.sin(G.time * 2) * 2 : f ? 0 : -1,
    al = h.out > 0 ? Math.min(1, h.out * 2.2) : 1;
  b.globalAlpha = al * 0.35;
  b.fillStyle = '#000';
  b.beginPath();
  b.ellipse(h.x, h.y + 1, s.w * 0.36 * k, 4 * k, 0, 0, TAU);
  b.fill();
  if (h.who === 'magician') {
    // 유령마차가 지나간 자리의 푸른 안개
    b.fillStyle = '#7fe0f4';
    for (let i = 0; i < 5; i++) {
      b.globalAlpha = al * (0.22 - i * 0.035);
      b.beginPath();
      b.ellipse(h.x - h.dir * (14 + i * 11) * k, h.y - 4 + Math.sin(G.time * 5 + i) * 2, (9 - i) * k, (5 - i * 0.6) * k, 0, 0, TAU);
      b.fill();
    }
  }
  b.globalAlpha = 1;
  drawSpr(s, h.x, h.y + 2 - fly * k + bob, h.dir < 0, false, k, h.who === 'magician' ? al * 0.9 : al);
  b.globalAlpha = 1;
  if (h.say) BUBQ.push({x: h.x - RCX, y: h.y - (s.hgt + fly) * k - RCY, txt: h.say, col: H0.col, a: al});
}
/* 조력자가 던지는 것 (탄의 크기·세기는 모두 같고 그림만 다르다) */
function drawHelperShot(p, x, y, a) {
  const F = (c, i, j, w, h) => {
    b.fillStyle = c;
    b.fillRect(x + i, y + j, w, h);
  };
  switch (p.hk) {
    case 'jumo':
      F('#d8a05a', -2, -2, 4, 5);
      F('#fff8e8', -2, -3, 4, 2);
      F('#8a5a2b', 2, -1, 1, 3);
      break;
    case 'smith':
      F('#ff7a2a', -2, -1, 5, 3);
      F('#ffe9a0', -1, 0, 2, 1);
      F('#ffb040', R(-Math.cos(a) * 5), R(-Math.sin(a) * 5), 2, 1);
      break;
    case 'astro':
      F('#f4ecd8', -2, -3, 5, 7);
      F('#7a3a9a', -1, -2, 3, 5);
      F('#ffe08a', 0, 0, 1, 1);
      break;
    case 'star':
      F('#ffe08a', -3, 0, 7, 1);
      F('#ffe08a', 0, -3, 1, 7);
      F('#fff8d8', -1, -1, 3, 3);
      F('#c9a24a', -2, -2, 1, 1);
      F('#c9a24a', 2, 2, 1, 1);
      F('#c9a24a', 2, -2, 1, 1);
      F('#c9a24a', -2, 2, 1, 1);
      break;
    case 'lep':
      F('#c9922a', -2, -2, 5, 5);
      F('#ffd84a', -1, -2, 3, 4);
      F('#fff6c0', -1, -1, 1, 1);
      break;
    default:
      return false;
  }
  return true;
}
