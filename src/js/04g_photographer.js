/* ======================= v0.39 새 퇴마사 「사진사」 =======================
   tools/port_photographer.py 가 만든 파일 — 손으로 고치지 말고 도구를 고쳐 다시 만든다.
   규칙·수치는 조선퇴마록 v22.8 「무당」 그대로(tests/unit/photographer.test.js), 이름·글·그림은 19세기 사진술에서 새로 지음.
   소재: 유리 건판, 암막 천, 명함판 사진, 섬광 가루, 환등기, 추모 사진과 심령 사진(원자료 확인 여부는 LOG v0.39 · docs/sources.md). */
Object.assign(ITEMS, {
  camera: [[10, 5, 'n'], [11, 5, 'n'], [10, 6, 'n'], [11, 6, 'y'], [10, 7, 'x'], [11, 7, 'x'], [10, 8, 'x'], [11, 9, 'x'], [10, 10, 'x']], // 삼각대에 올린 상자 카메라
  platebox: [[10, 6, 'o'], [11, 6, 'o'], [10, 7, 'c'], [11, 7, 'w'], [10, 8, 'c'], [11, 8, 'c'], [10, 9, 'o'], [11, 9, 'o']], // 유리 건판 상자
  mlantern: [[11, 4, 'x'], [10, 5, 'n'], [11, 5, 'n'], [10, 6, 'n'], [11, 6, 'y'], [10, 7, 'n'], [11, 7, 'w'], [10, 8, 'n'], [11, 8, 'n']] // 손에 든 환등기
});
{
  const PHOTO_IR = {
    plate: ['........', '.oooooo.', '.occwco.', '.ocwcco.', '.occcco.', '.occcwo.', '.oooooo.', '........'],
    lens: ['..yyyy..', '.yooooy.', 'yocccoyo', 'yoccwoyo', 'yocwcoyo', 'yocccoyo', '.yooooy.', '..yyyy..'],
    flashpowder: ['w..y..w.', '.y.w.y..', '..ywy...', 'ywwwwwy.', '..ywy...', '.xxxxx..', '..xnx...', '...n....'],
    magiclantern: ['....xx..', '....xx..', '.oooooo.', '.oxxooyy', '.oxxooyw', '.oooooo.', '.x....x.', '.x....x.'],
    darkcloth: ['..xxxx..', '.xXXXXx.', 'xXXpXXXx', 'xXpXXpXx', 'xXXXpXXx', 'xXXpXXXx', 'x.xX.xx.', '..x..x..'],
    cdv: ['.wwwwww.', '.wnnnnw.', '.wnssnw.', '.wnssnw.', '.wnBBnw.', '.wnnnnw.', '.wwwwww.', '.w.yy.w.'],
    distwater: ['...oo...', '...ww...', '..wwww..', '.wccccw.', '.wcwccw.', '.wccccw.', '.wccccw.', '.wwwwww.']
  };
  for (const k in PHOTO_IR) {
    IR[k] = PHOTO_IR[k];
    ICS[k] = mk(PHOTO_IR[k]);
    ICON[k] = big(ICS[k], 4);
  }
}
Object.assign(SKART, {
  // 사진사 — 사진관의 길
  shadowaide: g => {
    g.r(3, 2, 18, 20, '#8a6a4a').r(5, 4, 14, 16, '#efe2c0').r(5, 18, 14, 2, '#cdb884');
    pxMan(g, 10, 6, '#2a2238', '#1a1420', '#4a4458');
    g.r(15, 13, 5, 1, '#2a2238').d(20, 13, '#8fd3ff');
  },
  dropshutter: g => {
    g.r(3, 1, 2, 21, '#8a5a2b').r(19, 1, 2, 21, '#8a5a2b').r(3, 1, 18, 2, '#a8743a');
    g.p([[5, 5], [19, 5], [19, 10], [5, 15]], '#c8ccd6').l(5, 15, 19, 10, '#ffffff').r(5, 5, 14, 1, '#8a90a0');
    g.e(12, 19, 3, 3, '#c9a24a').e(12, 19, 1.8, 1.8, '#8fd3ff');
  },
  groupphoto: g => {
    pxMan(g, 2, 7, '#4a5a7a', '#2a2228');
    pxMan(g, 10, 5, '#7a2a3a', '#1a1418');
    pxMan(g, 18, 7, '#5a6a4a', '#4a3a30');
    g.r(1, 21, 22, 1, '#8a6a4a').e(12, 2, 2, 1.6, '#fff6c0').d(12, 2, '#ffffff');
  },
  soulplate: g => {
    g.r(4, 1, 16, 22, '#6a4a2a').r(6, 3, 12, 18, '#9ad0ff').r(6, 3, 2, 5, '#dff2ff');
    g.e(12, 10, 4, 4, '#ffffff').r(8, 10, 9, 7, '#ffffff').d(9, 17, '#ffffff').d(12, 17, '#ffffff').d(15, 17, '#ffffff');
    g.r(10, 9, 2, 2, '#1a2238').r(13, 9, 2, 2, '#1a2238');
  },
  longcloth: g => {
    g.p([[2, 5], [8, 3], [14, 6], [21, 4], [22, 15], [16, 19], [9, 17], [3, 20]], '#4a4460').p([[2, 5], [8, 3], [9, 9], [3, 12]], '#6a6488');
    g.l(8, 3, 9, 17, '#2a2438').l(14, 6, 16, 19, '#2a2438').l(3, 20, 9, 17, '#a8a4c8').l(9, 17, 16, 19, '#a8a4c8').l(16, 19, 22, 15, '#a8a4c8');
  },
  // 사진사 — 심령 사진의 길
  flashbolt: g => {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      g.l(12 + Math.cos(a) * 5, 9 + Math.sin(a) * 5, 12 + Math.cos(a) * 9, 9 + Math.sin(a) * 9, '#ffd86a');
    }
    g.e(12, 9, 5, 5, '#fff6c0').e(12, 9, 2.6, 2.6, '#ffffff').r(6, 19, 12, 2, '#8a90a0').r(11, 21, 2, 3, '#6a4a2a');
  },
  fivetripods: g => {
    for (const [x, y] of [[5, 8], [12, 5], [19, 8], [8, 15], [16, 15]]) {
      g.l(x, y + 2, x - 3, y + 8, '#a8743a').l(x, y + 2, x, y + 8, '#8a5a2b').l(x, y + 2, x + 3, y + 8, '#a8743a');
      g.r(x - 2, y - 2, 5, 4, '#4a3424').r(x - 2, y - 2, 5, 1, '#7a5a3a').d(x + 3, y, '#8fd3ff');
    }
  },
  plateshatter: g => {
    g.p([[3, 2], [12, 3], [10, 11], [4, 12]], '#9ad0ff').p([[14, 2], [21, 4], [20, 12], [13, 9]], '#bfe6ff').p([[5, 14], [11, 13], [13, 21], [6, 22]], '#7ab8ea').p([[15, 13], [21, 15], [19, 22], [14, 19]], '#9ad0ff');
    g.l(3, 2, 12, 3, '#ffffff').l(14, 2, 21, 4, '#ffffff').l(5, 14, 11, 13, '#ffffff').d(12, 12, '#ffffff').d(13, 11, '#ffd86a').d(11, 13, '#ffd86a').d(12, 10, '#ffd86a');
  },
  posneg: g => {
    g.r(1, 3, 10, 16, '#c9a24a').r(2, 4, 8, 14, '#fff6dc').r(5, 7, 3, 3, '#3a2a20').r(4, 10, 5, 6, '#3a2a20');
    g.r(13, 5, 10, 16, '#5a6a8a').r(14, 6, 8, 14, '#1a2238').r(17, 9, 3, 3, '#dff2ff').r(16, 12, 5, 6, '#dff2ff');
  },
  flashburst: g => {
    for (const [x, y, r] of [[6, 6, 4], [17, 8, 5], [10, 16, 4]]) {
      g.e(x, y, r, r, '#ffd86a').e(x, y, r - 1.6, r - 1.6, '#fff6c0').d(x, y, '#ffffff');
      g.d(x - r - 1, y, '#ffb03a').d(x + r + 1, y, '#ffb03a').d(x, y - r - 1, '#ffb03a').d(x, y + r + 1, '#ffb03a');
    }
    g.l(19, 15, 21, 22, '#bfe6ff').l(3, 13, 2, 21, '#bfe6ff');
  }
});
Object.assign(WD, {
  plate: {
    name: '유리 건판',
    type: 'w',
    job: 'photographer',
    max: 5,
    evo: 'tophat',
    evoName: '은판 여섯 장',
    evoDesc: '여섯 장의 은판이 쉬지 않고 넓게 돈다.',
    desc: ['유리 건판 두 장이 몸 둘레를 돌며 닿는 괴물을 벤다.', '피해 +20%', '건판 +1', '도는 반경 +, 지속 +', '건판 +1, 피해 +15%'],
    upd(w, dt, P) {
      w.t -= dt;
      const n = (w.evo ? 6 : L5(w, [2, 2, 3, 3, 4])) + P.amount,
        dmg = (w.evo ? 22 : L5(w, [9, 11, 11, 14, 16])) * P.might,
        rad = (w.evo ? 46 : L5(w, [30, 32, 34, 38, 40])) * P.area;
      if (!w.evo) {
        if (w.t <= 0) {
          w.on = !w.on;
          w.t = w.on ? L5(w, [3, 3, 3.5, 4, 4]) * P.dur : 2 * P.cd;
        }
      } else w.on = true;
      if (!w.on) {
        w.pos = [];
        return;
      }
      orbit(w, n, rad, dmg, w.evo ? 4 : 3.2, 'bj', 'talisman');
    }
  },
  lens: {
    name: '놋쇠 렌즈',
    type: 'w',
    job: 'photographer',
    max: 5,
    evo: 'darkcloth',
    evoName: '일곱 렌즈',
    evoDesc: '일곱 개의 렌즈가 회오리처럼 돌며 꿰뚫고 나간다.',
    desc: ['놋쇠 렌즈를 돌려 가며 던진다. 던지는 방향이 계속 바뀌어 사방을 훑는다.', '렌즈 +1', '관통 +1', '렌즈 +1, 빨라짐', '피해 +25%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      w.spin = (w.spin || 0) + 0.7;
      const n = (w.evo ? 7 : L5(w, [2, 3, 3, 4, 4])) + P.amount,
        dmg = (w.evo ? 24 : L5(w, [10, 10, 10, 10, 13])) * P.might;
      for (let i = 0; i < n; i++)
        shoot(P.x, P.y, w.spin + (i / n) * TAU, 200 * P.pspd, 'knife', dmg, w.evo ? 6 : L5(w, [1, 1, 2, 2, 2]), 0.8, 3);
      w.t = (w.evo ? 0.6 : L5(w, [1.0, 1.0, 1.0, 0.85, 0.85])) * P.cd;
    }
  },
  flashpowder: {
    name: '섬광 가루',
    type: 'w',
    job: 'photographer',
    max: 5,
    evo: 'cdv',
    evoName: '마그네슘 섬광',
    evoDesc: '섬광 가루를 터뜨릴 때마다 눈부신 빛이 화면 절반까지 퍼진다.',
    desc: ['섬광 가루를 터뜨려 둥글게 퍼지는 빛으로 괴물을 밀어낸다.', '섬광 범위 +', '피해 +', '두 번 연달아 터뜨린다', '범위 +, 피해 +'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const R0 = (w.evo ? 110 : L5(w, [46, 54, 54, 54, 64])) * P.area,
        dmg = (w.evo ? 34 : L5(w, [12, 12, 16, 16, 20])) * P.might,
        k = w.evo ? 2 : w.lv >= 4 ? 2 : 1;
      for (let i = 0; i < k; i++)
        G.fx.push({
          t: 'wave',
          x: P.x,
          y: P.y,
          r: 4 - i * 30,
          maxR: R0,
          dmg,
          hit: new Set(),
          life: 9,
          col: '#e0b048',
          kb: 60
        });
      w.t = (w.evo ? 2.0 : L5(w, [2.6, 2.5, 2.4, 2.4, 2.2])) * P.cd;
    }
  },
  magiclantern: {
    name: '환등기',
    type: 'w',
    job: 'photographer',
    lock: 1,
    max: 5,
    evo: 'distwater',
    evoName: '쌍안 환등기',
    evoDesc: '렌즈 둘 달린 환등기가 두 줄기 빛을 쉬지 않고 돌린다.',
    desc: ['환등기가 빛줄기를 비추며 천천히 주위를 훑는다.', '빛 길이 +', '피해 +', '빛줄기 +1', '빨리 돈다, 피해 +'],
    upd(w, dt, P) {
      sweep(
        w,
        w.evo ? 2 : w.lv >= 4 ? 2 : 1,
        (w.evo ? 110 : L5(w, [60, 74, 74, 80, 86])) * P.area,
        (w.evo ? 14 : L5(w, [6, 6, 8, 8, 10])) * P.might,
        w.evo ? 2.2 : L5(w, [1.3, 1.3, 1.3, 1.4, 1.8]),
        'md',
        w.evo ? 'sun' : 'light'
      );
    }
  }
});
Object.assign(PD, {
  darkcloth: {name: '암막 천', max: 5, job: 'photographer', desc: '범위 +6% · 지속시간 +6%'},
  cdv: {name: '명함판 사진', max: 5, job: 'photographer', desc: '빵·실링·행운 주머니가 더 자주 나온다 (+25%)'},
  distwater: {name: '증류수 병', max: 5, job: 'photographer', desc: '초당 회복 +0.25 · 경험치 +4%'}
});
STATS.area.darkcloth = 0.06;
STATS.dur.darkcloth = 0.06;
STATS.drop.cdv = 0.25;
STATS.regen.distwater = 0.25;
STATS.xpGain.distwater = 0.04;
Object.assign(WD, {
  shadowaide: {
    name: '그림자 조수',
    type: 'c',
    g: 'A',
    col: '#3a5f9e',
    max: 5,
    desc: ['사진 속 그림자를 불러내 괴물을 물어뜯게 한다.', '그림자 +1', '피해 +', '그림자 +1', '그림자 +1, 피해 +20%'],
    upd(w, dt, P) {
      summon(w, L5(w, [1, 2, 2, 3, 4]) + P.amount, L5(w, [16, 20, 26, 30, 38]) * P.might, 'spirit', 110);
    }
  },
  dropshutter: {
    name: '단두 셔터',
    type: 'c',
    g: 'U',
    col: '#8a8494',
    max: 5,
    desc: ['큰 셔터 날이 몸 둘레를 넓게 돈다.', '날 +1', '피해 +', '날 +1, 반경 +', '날 +1, 피해 +25%'],
    upd(w, dt, P) {
      orbit(
        w,
        L5(w, [2, 3, 3, 4, 5]),
        L5(w, [54, 54, 54, 62, 62]) * P.area,
        L5(w, [20, 20, 26, 26, 32]) * P.might,
        1.8,
        'jd',
        'blade'
      );
    }
  },
  groupphoto: {
    name: '단체 사진',
    type: 'c',
    g: 'E',
    col: '#c8402c',
    max: 5,
    desc: ['단체 사진을 찍는다. 사진 속 사람들이 잠시 걸어 나와 날뛰고 화면이 걷힌다.', '피해 +', '그림자 +2', '빨라짐', '피해 +30%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      toast(_t('단체 사진'), 'big');
      flash('255,200,150', 0.3);
      nuke(L5(w, [40, 52, 52, 52, 68]) * P.might, 0);
      const n = L5(w, [6, 6, 8, 8, 8]);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        G.spirits.push({
          own: 'temp',
          look: 'spirit',
          x: P.x + Math.cos(a) * 20,
          y: P.y + Math.sin(a) * 20,
          ph: a,
          id: rand(),
          dmg: 24 * P.might,
          sp: 140,
          life: 6 * P.dur
        });
      }
      w.t = L5(w, [16, 16, 16, 13, 13]) * P.cd;
    }
  },
  soulplate: {
    name: '혼이 찍힌 건판',
    type: 'c',
    g: 'O',
    col: '#efe6d2',
    max: 5,
    desc: ['괴물이 쓰러질 때 일정 확률로 건판에 찍혀, 잠시 내 편이 되어 싸운다.', '확률 +', '그림자의 힘 +', '확률 +', '확률 +, 지속 +'],
    upd(w, dt, P) {
      G.soulplate = {
        ch: L5(w, [0.08, 0.1, 0.12, 0.14, 0.16]), // v0.83 4단계 12 → 14%(승인): 「확률 +」인데 오르는 것이 없었다
        dmg: L5(w, [18, 18, 24, 24, 30]) * P.might,
        life: L5(w, [5, 5, 5, 5, 8]) * P.dur
      };
    }
  },
  longcloth: {
    name: '긴 암막',
    type: 'c',
    g: 'H',
    col: '#efe6d2',
    max: 5,
    desc: ['긴 암막 천이 길게 펼쳐져 돌며 괴물을 쓸어 낸다.', '천 길이 +', '피해 +', '천 +1', '빨리 돈다, 피해 +30%'],
    upd(w, dt, P) {
      sweep(
        w,
        w.lv >= 4 ? 3 : 2,
        L5(w, [110, 124, 124, 134, 150]) * P.area,
        L5(w, [18, 18, 24, 24, 32]) * P.might,
        L5(w, [1.5, 1.5, 1.5, 1.5, 2]),
        'longcloth',
        'cloth',
        5
      );
    }
  },
  flashbolt: {
    name: '섬광 한 방',
    type: 'c',
    g: 'Z',
    col: '#9a6a10',
    max: 5,
    desc: ['눈부신 섬광이 괴물 머리 위로 떨어진다.', '섬광 +1', '피해 +', '섬광 +1, 빨라짐', '섬광 +1, 피해 +20%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = L5(w, [2, 3, 3, 4, 5]) + P.amount,
        dmg = L5(w, [32, 38, 46, 52, 64]) * P.might;
      for (let i = 0; i < n; i++) {
        const tg = randomEnemy();
        if (!tg) break;
        bolt(tg.x, tg.y, 12 * P.area, dmg);
      }
      w.t = L5(w, [2.0, 1.8, 1.7, 1.45, 1.25]) * P.cd;
    }
  },
  fivetripods: {
    name: '삼각대 다섯',
    type: 'c',
    g: 'T',
    col: '#2f7d6b',
    max: 5,
    desc: ['동서남북과 가운데에 삼각대 다섯을 세운다. 삼각대 둘레의 괴물은 계속 피해를 입는다.', '피해 +', '범위 +', '지속 +', '피해 +30%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const cols = ['#3a6fd0', '#d04030', '#e0b048', '#efe6d2', '#4a4552'],
        life = L5(w, [6, 6, 6, 8, 8]) * P.dur;
      [
        [0, -46],
        [46, 0],
        [0, 46],
        [-46, 0],
        [0, 0]
      ].forEach((p, i) =>
        zone({
          x: P.x + p[0],
          y: P.y + p[1] * 0.8,
          r: L5(w, [18, 18, 22, 22, 22]) * P.area,
          dmg: L5(w, [8, 11, 11, 11, 15]) * P.might,
          life,
          col: cols[i],
          kind: 'flag'
        })
      );
      w.t = 7 * P.cd;
    }
  },
  plateshatter: {
    name: '깨지는 건판',
    type: 'c',
    g: 'Y',
    col: '#1a2b4a',
    max: 5,
    desc: ['유리 건판 일곱 장이 떨어져 크게 터진다.', '피해 +', '범위 +', '빨라짐', '피해 +30%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      toast(_t('깨지는 건판'), 'big');
      const dmg = L5(w, [80, 100, 100, 100, 130]) * P.might,
        r = L5(w, [26, 26, 32, 32, 32]) * P.area;
      for (let i = 0; i < 7; i++) {
        const tg = randomEnemy();
        warn({
          x: tg ? tg.x : P.x + rnd(-W / 2, W / 2),
          y: tg ? tg.y : P.y + rnd(-H / 2, H / 2),
          r,
          t: 0.7 + i * 0.12,
          dmg,
          friendly: 1,
          col: '#e0b048'
        });
      }
      w.t = L5(w, [9, 9, 9, 7.5, 7.5]) * P.cd;
    }
  },
  posneg: {
    name: '양화와 음화',
    type: 'c',
    g: 'I',
    col: '#c23b2a',
    max: 5,
    desc: ['밝은 판과 어두운 판이 몸 둘레를 크게 돌며 닿는 괴물을 태우고 얼린다.', '피해 +', '판이 커진다', '판 한 쌍 더', '피해 +30%'],
    upd(w, dt, P) {
      orbit(
        w,
        w.lv >= 4 ? 4 : 2,
        64 * P.area,
        L5(w, [40, 48, 48, 56, 72]) * P.might,
        1.4,
        'iw',
        'sun',
        L5(w, [7, 7, 10, 10, 10])
      );
    }
  },
  flashburst: {
    name: '연속 섬광',
    type: 'c',
    g: 'X',
    col: '#3a6fd0',
    max: 5,
    desc: ['몇 초 동안 쉬지 않고 섬광이 내리꽂힌다.', '피해 +', '이어지는 시간 +', '빨라짐', '피해 +30%'],
    upd(w, dt, P) {
      if (w.storm > 0) {
        w.storm -= dt;
        w.bt = (w.bt || 0) - dt;
        if (w.bt <= 0) {
          w.bt = 0.12;
          const tg = randomEnemy();
          if (tg) bolt(tg.x, tg.y, 14 * P.area, L5(w, [40, 46, 46, 52, 66]) * P.might);
          if (tg) sfx('flashburst', tg.x); // v0.60
        }
        return;
      }
      w.t -= dt;
      if (w.t > 0) return;
      toast(_t('연속 섬광'), 'big');
      flash('200,230,255', 0.3);
      w.storm = L5(w, [4, 4, 5, 5, 5]) * P.dur;
      w.t = L5(w, [12, 12, 12, 10, 10]) * P.cd;
    }
  }
});
CHARS.photographer = {
    name: '사진사',
    seal: 'C',
    start: 'plate',
    trait: '레벨업 선택지 4개 · 범위 +10%',
    desc: '유리판에 밤을 담는 사진사. 몸 둘레로 유리 건판이 돌며 괴물을 벤다.',
    base: B => {
      B.area = 1.1;
      B.luck = 1;
    },
    look: lk('bowler', '#5a4632', {H: '#2a2018', h: '#c9a24a', T: '#efe6d2', item: 'camera'}),
    branches: [
      {
        name: '사진관의 길',
        tiers: [
          {
            name: '사진관 조수',
            skill: 'shadowaide',
            bonus: '투사체 +1',
            apply: B => {
              B.amount += 1;
            },
            look: lk('flatcap', '#7a6a52', {H: '#4a3a2a', T: '#efe6d2', item: 'platebox'})
          },
          {
            name: '초상 사진사',
            skill: 'dropshutter',
            bonus: '범위 +10%',
            apply: B => {
              B.area += 0.1;
            },
            look: lk('bowler', '#3a4a5a', {H: '#1a1a22', T: '#efe6d2', item: 'camera'})
          },
          {
            name: '사진관 주인',
            skill: 'groupphoto',
            bonus: '재사용 대기 −8%',
            apply: B => {
              B.cd *= 0.92;
            },
            look: lk('tophat', '#4a2a3a', {H: '#1a1418', h: '#c9a24a', T: '#e0b048', item: 'camera'})
          },
          {
            name: '왕실 사진사',
            skill: 'soulplate',
            bonus: '지속시간 +15%',
            apply: B => {
              B.dur += 0.15;
            },
            look: lk('tophat', '#1a2b4a', {H: '#1a1a22', h: '#e0b048', T: '#e0b048', C: '#7a2018', item: 'platebox'})
          },
          {
            name: '빛의 거장',
            skill: 'longcloth',
            bonus: '공격력 +20% · 범위 +10%',
            apply: B => {
              B.might += 0.2;
              B.area += 0.1;
            },
            look: lk('grayhair', '#f2ecd8', {H: '#d8d8e0', T: '#e0b048', L: '#c9a24a', item: 'camera', aura: '#ffe3a0'})
          }
        ]
      },
      {
        name: '심령 사진의 길',
        tiers: [
          {
            name: '떠돌이 사진사',
            skill: 'flashbolt',
            bonus: '범위 +15%',
            apply: B => {
              B.area += 0.15;
            },
            look: lk('slouch', '#5a5a48', {H: '#3a3428', h: '#1a1418', T: '#c9b088', item: 'platebox'})
          },
          {
            name: '추모 사진사',
            skill: 'fivetripods',
            bonus: '지속시간 +15%',
            apply: B => {
              B.dur += 0.15;
            },
            look: lk('tophat', '#22202a', {H: '#1a1418', h: '#4a4552', T: '#8a8494', item: 'mlantern'})
          },
          {
            name: '심령 사진사',
            skill: 'plateshatter',
            bonus: '공격력 +15%',
            apply: B => {
              B.might += 0.15;
            },
            look: lk('hood', '#3a3050', {H: '#1a1a22', T: '#b07fd0', item: 'camera'})
          },
          {
            name: '유령 사냥 사진사',
            skill: 'posneg',
            bonus: '치명타 +8%',
            apply: B => {
              B.crit += 0.08;
            },
            look: lk('deerstalker', '#3a4a48', {H: '#2a3432', h: '#8fd3ff', T: '#8fd3ff', item: 'mlantern'})
          },
          {
            name: '밤을 찍는 자',
            skill: 'flashburst',
            bonus: '공격력 +20% · 범위 +10%',
            apply: B => {
              B.might += 0.2;
              B.area += 0.1;
            },
            look: lk('hood', '#14141c', {H: '#0e0e14', T: '#8fd3ff', C: '#2a2a48', item: 'mlantern', aura: '#a0d8ff'})
          }
        ]
      }
    ]
  };
/* 몸 이름표: 04f_exorcists.js 가 이 파일보다 먼저 읽히므로 여기서 직접 붙인다 */
CHARS.photographer.look.b = 'photographer';
for (const br of CHARS.photographer.branches)
  br.tiers.forEach((t, i) => {
    t.look.b = 'photographer';
    t.look.n = i + 1;
  });
ULT.photographer = {n: '일제 섬광', g: 'F', d: '24초마다 눈부신 섬광 열넷이 괴물 위로 내리꽂힌다.'};
function photoUlt(P, D) {
    for (let i = 0; i < (psBig() ? 20 : 14); i++)
      qpush({
        t: i * 0.12,
        f: () => {
          const e = randomEnemy();
          if (e) bolt(e.x, e.y, 20 * P.area, D * 1.6);
        }
      });
  }
const PHOTO_FUSE = [
  {
    id: 'f_platelens',
    a: 'plate',
    b: 'lens',
    job: 'photographer',
    n: '건판 렌즈',
    cd: 5,
    d: '5초마다 건판을 끼운 렌즈 열 개가 사방으로 날아가 꿰뚫는다.',
    fx(P) {
      const D = FDMG();
      for (let i = 0; i < 10; i++)
        shoot(P.x, P.y - 4, (i / 10) * TAU + G.time, 210 * P.pspd, 'knife', D * 1.1, 3, 1.2, 2);
    }
  },
  {
    id: 'f_lanternflash',
    a: 'flashpowder',
    b: 'magiclantern',
    job: 'photographer',
    n: '환등 섬광',
    cd: 6,
    d: '6초마다 환등기 빛의 울림이 퍼져 둘레 괴물을 치고 1초 동안 얼린다.',
    fx(P) {
      const R0 = 90 * P.area;
      pulseRing(P.x, P.y, R0, FDMG() * 1.4, '#e0b048', 80);
      for (const e of near(P.x, P.y, R0, TMP2)) if (!e.boss) e.frz = Math.max(e.frz, 1);
    }
  }
];
TASKS.push(
  T('c_photographer', '첫 건판', '점성술 천막에서 3번 기도', 'shrines', 3, {unlock: 'char:photographer'}, '사진사 해금'),
  T('t_photographer', '사진사 1차 전직', '사진사로 1차 전직', 'tier_photographer', 1, {unlock: 'w:magiclantern'}, '환등기 해금'),
  T('t5_photographer', '거장·밤을 찍는 자가 되다', '사진사로 5차 전직', 'tier_photographer', 5, {coins: 150, unlock: 'card:munchang'}, '실링 150<br>타로 카드 · 은둔자')
);
MAXKEYS.add('tier_photographer');
