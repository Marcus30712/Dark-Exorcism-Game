/* ======================= v0.40 새 퇴마사 「곡마단 곡예사」 =======================
   tools/port_acrobat.py 가 만든 파일 — 손으로 고치지 말고 도구를 고쳐 다시 만든다.
   규칙·수치는 조선퇴마록 v22.8 「기생」 그대로(tests/unit/acrobat.test.js), 이름·글·그림은 19세기 떠돌이 곡마단에서 새로 지음.
   소재: 굴렁쇠 묘기, 칼 저글링과 칼 던지기, 줄타기, 공중그네, 행진 북(원자료 확인 여부는 LOG v0.40 · docs/sources.md). */
Object.assign(ITEMS, {
  hoopring: [[10, 5, 'y'], [11, 5, 'y'], [9, 6, 'y'], [11, 7, 'y'], [9, 8, 'y'], [10, 9, 'y'], [11, 9, 'y'], [11, 6, 'r'], [9, 7, 'r'], [11, 8, 'r']], // 굴렁쇠
  jknife: [[11, 3, 'w'], [11, 4, 'w'], [11, 5, 'w'], [11, 6, 'w'], [11, 7, 'x'], [10, 8, 'y'], [11, 8, 'y'], [11, 9, 'R']], // 던지는 칼
  drumstick: [[11, 3, 'w'], [11, 4, 'w'], [11, 5, 'o'], [11, 6, 'o'], [11, 7, 'o'], [11, 8, 'o'], [11, 9, 'o']] // 북채
});
{
  const ACRO_IR = {
    hoop: ['..yyyy..', '.yrrrry.', 'yr....ry', 'yr....ry', 'yr....ry', 'yr....ry', '.yrrrry.', '..yyyy..'],
    juggle: ['w....w..', '.w...w..', '..w.w..w', '..yw..w.', '.RR.yw..', 'RR..RRy.', '....RR..', '........'],
    confetti: ['y..c..p.', '.r..y..g', 'c..g..r.', '.p..c..y', 'g..r..p.', '.y..g..c', 'r..p..y.', '.c..r..g'],
    bassdrum: ['..rrrr..', '.rwwwwr.', 'rwwyywwr', 'rwywwywr', 'rwywwywr', 'rwwyywwr', '.rwwwwr.', '..rrrr.o'],
    plume: ['.....ww.', '....wwcw', '...wwcw.', '..wwcw..', '.wwcw...', '.wcw....', '.yw.....', 'y.......'],
    chalk: ['........', '.wwww...', 'wwwwww..', 'wwxwww.w', 'wwwwww..', '.wwww.w.', '...w...w', '.w...w..'],
    circlet: ['........', '.y.y.y..', 'yyyyyyy.', 'yryryry.', 'yyyyyyy.', 'y.....y.', '.y...y..', '..yyy...']
  };
  for (const k in ACRO_IR) {
    IR[k] = ACRO_IR[k];
    ICS[k] = mk(ACRO_IR[k]);
    ICON[k] = big(ICS[k], 4);
  }
}
Object.assign(SKART, {
  // 곡예사 — 무대의 길
  fanfare: g => {
    g.p([[2, 10], [12, 9], [20, 4], [20, 19], [12, 14], [2, 13]], '#e0b048').p([[2, 12], [12, 12], [20, 13], [20, 19], [12, 14], [2, 13]], '#b07a2a').r(1, 9, 2, 5, '#fff0b0');
    g.r(7, 6, 2, 3, '#c9a24a').r(11, 5, 2, 4, '#c9a24a').o(20, 11, 3, 8, '#fff0b0').d(22, 3, '#ff8ab0').d(23, 7, '#8fd3ff').d(22, 20, '#7fe07f');
  },
  hush: g => {
    g.r(0, 19, 24, 5, '#3a2a3a');
    for (let i = 0; i < 6; i++) g.e(2 + i * 4, 19, 2, 2, i % 2 ? '#6a5a6a' : '#5a4a5a');
    g.l(0, 14, 23, 14, '#efe6d2');
    pxMan(g, 10, 0, '#c23b2a', '#e0b048');
    g.l(3, 7, 20, 7, '#a8743a');
  },
  slowwaltz: g => {
    g.o(12, 12, 10, 10, '#b07fd0').o(12, 12, 7, 7, '#8a5ab0').o(12, 12, 4, 4, '#d8b0f0');
    g.r(11, 4, 1, 9, '#fff0b0').r(12, 4, 4, 1, '#fff0b0').r(15, 4, 1, 5, '#fff0b0').e(10, 14, 2, 1.6, '#fff0b0').e(14, 10, 2, 1.6, '#fff0b0');
  },
  ribbons: g => {
    for (let i = 0; i < 22; i++) {
      g.r(1 + i, Math.round(7 + Math.sin(i * 0.6) * 4), 1, 3, '#ff8ab0').r(1 + i, Math.round(16 + Math.cos(i * 0.6) * 4), 1, 3, '#8fd3ff');
    }
    g.l(0, 1, 3, 8, '#a8743a').l(0, 22, 3, 16, '#a8743a');
  },
  ovation: g => {
    for (const [x, y, c] of [[3, 12, '#e8b98f'], [9, 9, '#d8a27a'], [15, 9, '#e8b98f'], [21, 12, '#d8a27a']]) g.r(x - 2, y, 4, 12, c).r(x - 2, y, 4, 2, '#fff0d8').r(x - 2, y + 9, 4, 3, '#2a2238');
    g.d(6, 5, '#ffd86a').d(12, 3, '#ff8ab0').d(18, 5, '#8fd3ff').d(4, 2, '#7fe07f').d(20, 2, '#ffd86a').d(12, 6, '#ffffff');
  },
  // 곡예사 — 칼의 길
  fourknives: g => {
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.5,
        c = Math.cos(a),
        s = Math.sin(a);
      g.l(12 + c * 4, 12 + s * 4, 12 + c * 10, 12 + s * 10, '#e6e8f0', 2).l(12 + c * 2, 12 + s * 2, 12 + c * 4, 12 + s * 4, '#7a2018', 2);
    }
    g.o(12, 12, 11, 11, '#5a6070').d(12, 12, '#e0b048');
  },
  confettirain: g => {
    const C = ['#ffd86a', '#ff8ab0', '#8fd3ff', '#7fe07f', '#f2e6d2'];
    for (let i = 0; i < 26; i++) g.r((i * 7 + 2) % 23, (i * 5 + 1) % 20, 2, 1 + (i % 2), C[i % 5]);
    g.r(1, 21, 22, 2, '#4a3a4a').r(1, 21, 22, 1, '#6a5a6a');
  },
  triplespin: g => {
    g.o(12, 13, 10, 5, '#e6e8f0').o(12, 13, 7, 3.4, '#aab0bc').o(12, 13, 4, 2, '#e6e8f0');
    pxMan(g, 10, 3, '#c23b2a', '#e0b048');
    g.l(15, 11, 22, 9, '#e6e8f0').d(22, 9, '#ffffff');
  },
  knifethrow: g => {
    g.e(17, 12, 6, 9, '#efe6d2').e(17, 12, 4, 6, '#c23b2a').e(17, 12, 2, 3, '#efe6d2').d(17, 12, '#1a1418');
    g.l(1, 12, 5, 12, '#7a2018', 2).l(5, 12, 15, 12, '#e6e8f0', 2).d(15, 12, '#ffffff').l(2, 5, 8, 7, '#aab0bc').l(2, 19, 8, 17, '#aab0bc');
  },
  dancingknives: g => {
    for (const [x, y, t] of [[5, 4, 1], [12, 8, -1], [19, 3, 1]]) {
      g.l(x, y, x + t * 2, y + 11, '#e6e8f0', 2).r(x - 2 + t * 2, y + 11, 5, 1, '#e0b048').r(x + t * 2, y + 12, 1, 3, '#7a2018').d(x, y - 1, '#ffffff');
      g.d(x - 3, y + 4, '#ffb0d0').d(x + 4, y + 7, '#ffb0d0');
    }
  }
});
Object.assign(WD, {
  hoop: {
    name: '굴렁쇠',
    type: 'w',
    job: 'acrobat',
    max: 5,
    evo: 'hipflask',
    evoName: '불 굴렁쇠',
    evoDesc: '불붙은 굴렁쇠가 사방으로 물결치며 괴물 넷까지 꿰뚫는다.',
    desc: ['굴렁쇠를 굴려 물결치는 길로 가까운 괴물에게 보낸다. 굴렁쇠는 괴물을 꿰뚫는다.', '피해 +20%', '굴렁쇠 +1', '관통 +1, 빨라짐', '굴렁쇠 +1, 피해 +15%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      if (w.evo) {
        w.spin = (w.spin || 0) + 0.5;
        const n = 10 + P.amount;
        for (let i = 0; i < n; i++)
          shoot(P.x, P.y - 4, w.spin + (i / n) * TAU, 150 * P.pspd, 'note', 18 * P.might, 4, 1.2, 3, {ph: i});
        w.t = 0.8 * P.cd;
        return;
      }
      const n = L5(w, [3, 3, 4, 4, 5]) + P.amount,
        dmg = L5(w, [9, 11, 11, 12, 14]) * P.might,
        pr = L5(w, [2, 2, 2, 3, 3]);
      const tg = nearest(P.x, P.y, 220);
      const a = tg ? Math.atan2(tg.y - P.y, tg.x - P.x) : Math.atan2(P.diry, P.dirx);
      for (let i = 0; i < n; i++)
        shoot(P.x, P.y - 4, a + (i - (n - 1) / 2) * 0.2, 150 * P.pspd, 'note', dmg, pr, 1.2, 3, {ph: i * 1.3});
      w.t = L5(w, [1.2, 1.1, 1.1, 1.0, 0.95]) * P.cd;
    }
  },
  juggle: {
    name: '저글링 칼',
    type: 'w',
    job: 'acrobat',
    max: 5,
    evo: 'plume',
    evoName: '여섯 자루 저글링',
    evoDesc: '여섯 자루 칼이 몸 가까이 돌고, 쉬지 않고 한 바퀴씩 크게 벤다.',
    desc: ['두 자루 칼이 몸 가까이 빠르게 돌고, 이따금 한 바퀴 크게 벤다.', '피해 +20%', '칼 +1', '큰 베기가 잦아진다', '칼 +1, 피해 +20%'],
    upd(w, dt, P) {
      const n = (w.evo ? 6 : L5(w, [2, 2, 3, 3, 4])) + P.amount,
        dmg = (w.evo ? 24 : L5(w, [10, 12, 12, 13, 16])) * P.might;
      orbit(w, n, (w.evo ? 28 : 22) * P.area, dmg, 5, 'gm', 'blade');
      w.t -= dt;
      if (w.t > 0) return;
      slash(P.x, P.y, 0, (w.evo ? 40 : 32) * P.area, dmg * 1.5, Math.PI, 0, '#ffb0d0');
      w.t = (w.evo ? 1.5 : L5(w, [3, 3, 3, 2.4, 2.4])) * P.cd;
    }
  },
  confetti: {
    name: '색종이',
    type: 'w',
    job: 'acrobat',
    max: 5,
    evo: 'circlet',
    evoName: '색종이 비',
    evoDesc: '색종이 물결이 두 겹으로 퍼지고, 색종이 비가 내린 자리는 괴물을 묶어 둔다.',
    desc: ['색종이를 뿌려 물결을 둥글게 퍼뜨린다. 물결에 맞은 괴물은 느려진다.', '물결 범위 +', '피해 +', '빨라짐', '범위 +, 피해 +'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const R0 = (w.evo ? 80 : L5(w, [50, 58, 58, 58, 68])) * P.area,
        dmg = (w.evo ? 26 : L5(w, [12, 12, 16, 16, 20])) * P.might;
      for (let i = 0; i < (w.evo ? 2 : 1); i++)
        G.fx.push({
          t: 'wave',
          x: P.x,
          y: P.y,
          r: 4 - i * 30,
          maxR: R0,
          dmg,
          hit: new Set(),
          life: 9,
          col: '#ff9ac0',
          kb: 30,
          slow: 1
        });
      if (w.evo)
        for (let i = 0; i < 3; i++) {
          const tg = randomEnemy(120);
          if (tg)
            zone({
              x: tg.x,
              y: tg.y,
              r: 18 * P.area,
              dmg: 8 * P.might,
              life: 2.5,
              col: '#ff9ac0',
              slow: 1,
              hold: 1,
              kind: 'petal'
            });
        }
      w.t = (w.evo ? 1.8 : L5(w, [2.4, 2.3, 2.3, 2.0, 1.9])) * P.cd;
    }
  },
  bassdrum: {
    name: '큰북',
    type: 'w',
    job: 'acrobat',
    lock: 1,
    max: 5,
    evo: 'chalk',
    evoName: '행진 북',
    evoDesc: '행진 북이 쉼 없이 울려 둘레의 괴물을 붙잡아 둔다.',
    desc: ['큰북을 쳐서 둘레의 괴물을 치고 잠깐 멈춰 세운다.', '범위 +', '피해 +', '두 번 연달아 친다', '빨라짐, 피해 +'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const R0 = (w.evo ? 70 : L5(w, [40, 46, 46, 50, 56])) * P.area,
        dmg = (w.evo ? 20 : L5(w, [8, 8, 11, 11, 14])) * P.might,
        k = w.evo ? 1 : w.lv >= 4 ? 2 : 1;
      for (let i = 0; i < k; i++)
        qpush({
          t: i * 0.25,
          f: () => {
            pulseRing(P.x, P.y, R0, dmg, '#e0b048', 20);
            for (const e of near(P.x, P.y, R0, TMP2)) if (!e.boss) e.frz = Math.max(e.frz, w.evo ? 0.6 : 0.4);
            sfx('bassdrum', undefined, !!w.evo); // v0.58
          }
        });
      w.t = (w.evo ? 1.0 : L5(w, [2.0, 1.9, 1.8, 1.6, 1.4])) * P.cd;
    }
  }
});
Object.assign(PD, {
  plume: {name: '깃털 장식', max: 5, job: 'acrobat', desc: '치명타 +4% · 이동 속도 +4%'},
  chalk: {name: '분필 가루', max: 5, job: 'acrobat', desc: '투사체 속도 +8% · 재사용 대기 −4%'},
  circlet: {name: '금박 머리띠', max: 5, job: 'acrobat', desc: '범위 +8% · 경험치 +5%'}
});
STATS.crit.plume = 0.04;
STATS.spd.plume = 0.04;
STATS.pspd.chalk = 0.08;
STATS.cd.chalk = 0.04;
STATS.area.circlet = 0.08;
STATS.xpGain.circlet = 0.05;
Object.assign(WD, {
  fanfare: {
    name: '팡파르',
    type: 'c',
    g: 'F',
    col: '#9a3a6a',
    max: 5,
    desc: ['나팔 소리가 둥글게 퍼져 둘레를 치고, 굴렁쇠가 사방으로 흩어진다.', '피해 +', '범위 +', '굴렁쇠 +4', '피해 +30%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      pulseRing(P.x, P.y, L5(w, [60, 60, 70, 70, 80]) * P.area, L5(w, [22, 28, 28, 34, 44]) * P.might, '#ff9ac0');
      const n = w.lv >= 4 ? 12 : 8;
      for (let i = 0; i < n; i++)
        shoot(P.x, P.y - 4, (i / n) * TAU, 140, 'note', L5(w, [10, 12, 12, 14, 18]) * P.might, 2, 0.9, 3, {ph: i});
      w.t = 2.5 * P.cd;
    }
  },
  hush: {
    name: '숨죽인 객석',
    type: 'c',
    g: 'Q',
    col: '#d86a8a',
    max: 5,
    desc: ['아슬아슬한 묘기에 화면 안 괴물이 넋을 잃고 멈춰 서서 서서히 깎인다. 보스는 멈추지 않는다.', '멈추는 시간 +', '피해 +', '빨라짐', '멈추는 시간 +, 피해 +30%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      toast(_t('숨죽인 객석'), 'big');
      const fr = L5(w, [1.5, 1.8, 1.8, 1.8, 2.5]),
        dps = L5(w, [10, 10, 14, 14, 20]) * P.might;
      for (const e of G.enemies)
        if (!e.dead && !e.prop && inView(e)) {
          if (!e.boss) e.frz = Math.max(e.frz, fr);
          (e.dotSrc = HSRC || CUR_SRC || e.dotSrc), (e.dot = Math.max(e.dot || 0, dps));
          e.dotT = 3;
          if (rand() < 0.3) particle(e.x, e.y - 8, '#ff7ab0', 2, 15, 0.6);
        }
      w.t = L5(w, [12, 12, 12, 10, 9]) * P.cd;
    }
  },
  slowwaltz: {
    name: '느린 왈츠',
    type: 'c',
    g: 'W',
    col: '#7a2a5a',
    max: 5,
    desc: ['느린 왈츠가 흐르는 동안 화면의 괴물이 모두 느려지고 계속 피해를 입는다.', '지속 +', '피해 +', '빨라짐', '지속 +, 피해 +30%'],
    upd(w, dt, P) {
      if (w.on > 0) {
        w.on -= dt;
        w.tk = (w.tk || 0) - dt;
        if (w.tk <= 0) {
          w.tk = 0.5;
          LOOK.waltz();
          for (const e of G.enemies.slice())
            if (!e.dead && !e.prop && inView(e)) {
              e.slow = 0.6;
              hurt(e, L5(w, [6, 8, 8, 9, 12]) * P.might, 0, 0, 0, true);
            }
        }
        return;
      }
      w.t -= dt;
      if (w.t > 0) return;
      toast(_t('느린 왈츠'), 'big');
      w.on = L5(w, [4, 5, 5, 5, 6]) * P.dur;
      w.t = L5(w, [14, 14, 12, 12, 11]) * P.cd;
    }
  },
  ribbons: {
    name: '리본 두 줄기',
    type: 'c',
    g: 'R',
    col: '#3a5f9e',
    max: 5,
    desc: ['긴 리본 두 줄기가 물결치며 주위를 길게 훑는다.', '길이 +', '피해 +', '줄기 +1', '빨리 돈다, 피해 +30%'],
    upd(w, dt, P) {
      sweep(
        w,
        w.lv >= 4 ? 3 : 2,
        L5(w, [100, 114, 114, 124, 140]) * P.area,
        L5(w, [16, 16, 22, 22, 30]) * P.might,
        L5(w, [1.2, 1.2, 1.2, 1.2, 1.6]),
        'ps',
        'note',
        5
      );
    }
  },
  ovation: {
    name: '기립 박수',
    type: 'c',
    g: 'V',
    col: '#e0b048',
    max: 5,
    desc: ['묘기가 절정에 이르러 화면 안 모든 괴물을 크게 치고, 내 체력을 20% 되찾는다.', '피해 +', '빨라짐', '피해 +', '회복 30%, 피해 +30%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      toast(_t('기립 박수'), 'big');
      flash('255,200,220', 0.35);
      nuke(L5(w, [100, 120, 140, 140, 180]) * P.might, 0);
      heal(P.maxHp * (w.lv >= 5 ? 0.3 : 0.2));
      w.t = L5(w, [16, 14, 14, 13, 12]) * P.cd;
    }
  },
  fourknives: {
    name: '칼 네 자루',
    type: 'c',
    g: 'K',
    col: '#3a5f9e',
    max: 5,
    desc: ['공중에 던진 칼날 넷이 몸 둘레를 넓게 돈다.', '피해 +', '칼날 +2', '반경 +', '칼날 +2, 피해 +25%'],
    upd(w, dt, P) {
      orbit(
        w,
        L5(w, [4, 4, 6, 6, 8]),
        L5(w, [48, 48, 48, 56, 56]) * P.area,
        L5(w, [18, 22, 22, 26, 32]) * P.might,
        2.6,
        'sg',
        'blade',
        6
      );
    }
  },
  confettirain: {
    name: '색종이 소나기',
    type: 'c',
    g: 'C',
    col: '#d86a8a',
    max: 5,
    desc: ['괴물 무리 위로 색종이를 뿌린다. 색종이 속 괴물은 느려지고 붙잡힌다.', '소나기 +1', '피해 +', '범위 +', '소나기 +2, 피해 +'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = L5(w, [2, 3, 3, 3, 5]);
      for (let i = 0; i < n; i++) {
        const tg = randomEnemy();
        zone({
          x: tg ? tg.x : P.x + rnd(-60, 60),
          y: tg ? tg.y : P.y + rnd(-40, 40),
          r: L5(w, [26, 26, 26, 32, 32]) * P.area,
          dmg: L5(w, [10, 10, 14, 14, 18]) * P.might,
          tick: 0.3,
          life: 3 * P.dur,
          col: '#ff9ac0',
          slow: 1,
          hold: 1,
          kind: 'petal'
        });
      }
      w.t = 3 * P.cd;
    }
  },
  triplespin: {
    name: '세 바퀴 돌기',
    type: 'c',
    g: 'S',
    col: '#c23b2a',
    max: 5,
    desc: ['몸을 세 번 돌려 둘레를 칼로 벤다.', '피해 +', '범위 +', '빨라짐', '네 번 돈다, 피해 +'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const k = w.lv >= 5 ? 4 : 3,
        R0 = L5(w, [50, 50, 58, 58, 62]) * P.area,
        dmg = L5(w, [30, 36, 36, 42, 54]) * P.might;
      for (let i = 0; i < k; i++)
        qpush({t: i * 0.18, f: () => slash(P.x, P.y, i * 1.3, R0, dmg, Math.PI, 0, '#ffb0d0')});
      w.t = L5(w, [4, 4, 4, 3.2, 3]) * P.cd;
    }
  },
  knifethrow: {
    name: '칼 던지기',
    type: 'c',
    g: 'T',
    col: '#1a2b4a',
    max: 5,
    desc: ['던진 칼이 사방으로 날아가 길게 꿰뚫는다.', '칼 +2', '피해 +', '빨라짐', '칼 +4, 피해 +25%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      volley(L5(w, [8, 10, 10, 10, 14]) + P.amount * 2, L5(w, [24, 24, 30, 30, 40]) * P.might, 5, 'knife', 260);
      w.t = L5(w, [2.5, 2.5, 2.5, 2, 1.8]) * P.cd;
    }
  },
  dancingknives: {
    name: '춤추는 칼',
    type: 'c',
    g: 'D',
    col: '#d86a8a',
    max: 5,
    desc: ['저절로 춤추는 칼들이 내려와 괴물을 쫓아다니며 벤다.', '칼 +1', '피해 +', '칼 +1', '칼 +2, 피해 +25%'],
    upd(w, dt, P) {
      summon(w, L5(w, [3, 4, 4, 5, 7]) + P.amount, L5(w, [30, 30, 38, 38, 48]) * P.might, 'sword', 165);
    }
  }
});
CHARS.acrobat = {
  name: '곡마단 곡예사',
  seal: 'A',
  start: 'hoop',
  trait: '이동 속도 +10% · 경험치 +10%',
  desc: '떠돌이 곡마단의 간판 곡예사. 굴렁쇠가 물결치며 굴러가 괴물을 꿰뚫는다.',
  base: B => {
    B.maxHp = 95;
    B.spd += 0.1;
    B.xpGain += 0.1;
  },
  look: lk('feathercap', '#c23b2a', {H: '#7a2018', h: '#e0b048', T: '#e0b048', item: 'hoopring'}),
  branches: [
    {
      name: '무대의 길',
      tiers: [
        {
          name: '신입 단원',
          skill: 'fanfare',
          bonus: '투사체 +1',
          apply: B => {
            B.amount += 1;
          },
          look: lk('kerchief', '#8a6a9a', {H: '#c23b2a', T: '#efe6d2', item: 'hoopring'})
        },
        {
          name: '줄타기 곡예사',
          skill: 'hush',
          bonus: '범위 +10%',
          apply: B => {
            B.area += 0.1;
          },
          look: lk('wreath', '#3a7a8a', {H: '#e0b048', h: '#efe6d2', T: '#efe6d2', item: 'hoopring'})
        },
        {
          name: '공중그네 곡예사',
          skill: 'slowwaltz',
          bonus: '재사용 대기 −8%',
          apply: B => {
            B.cd *= 0.92;
          },
          look: lk('feathercap', '#2a4a8a', {H: '#1a2b4a', h: '#e0b048', T: '#e0b048', item: 'drumstick'})
        },
        {
          name: '간판 곡예사',
          skill: 'ribbons',
          bonus: '공격력 +15%',
          apply: B => {
            B.might += 0.15;
          },
          look: lk('tophat', '#9a2a3a', {H: '#1a1418', h: '#e0b048', T: '#e0b048', C: '#efe6d2', item: 'hoopring'})
        },
        {
          name: '곡마단의 별',
          skill: 'ovation',
          bonus: '공격력 +20% · 최대 체력 +50',
          apply: B => {
            B.might += 0.2;
            B.maxHp += 50;
          },
          look: lk('wreath', '#f2e6d2', {H: '#e0b048', h: '#ffd86a', T: '#e0b048', L: '#c23b2a', item: 'hoopring', aura: '#ffb0d0'})
        }
      ]
    },
    {
      name: '칼의 길',
      tiers: [
        {
          name: '칼 던지기 조수',
          skill: 'fourknives',
          bonus: '치명타 +6%',
          apply: B => {
            B.crit += 0.06;
          },
          look: lk('kerchief', '#4a4a5a', {H: '#2a2a38', T: '#c23b2a', item: 'jknife'})
        },
        {
          name: '칼 삼키는 이',
          skill: 'confettirain',
          bonus: '이동 속도 +10%',
          apply: B => {
            B.spd += 0.1;
          },
          look: lk('bicorne', '#5a2a4a', {h: '#e0b048', T: '#e0b048', item: 'jknife'})
        },
        {
          name: '칼 던지기 명수',
          skill: 'triplespin',
          bonus: '공격력 +15%',
          apply: B => {
            B.might += 0.15;
          },
          look: lk('feathercap', '#1a1418', {H: '#1a1418', h: '#c23b2a', T: '#c23b2a', item: 'jknife'})
        },
        {
          name: '불칼 곡예사',
          skill: 'knifethrow',
          bonus: '치명 피해 +30%',
          apply: B => {
            B.critDmg += 0.3;
          },
          look: lk('hood', '#7a2a18', {H: '#3a1410', T: '#ffb04a', C: '#1a1418', item: 'jknife'})
        },
        {
          name: '칼춤의 대가',
          skill: 'dancingknives',
          bonus: '공격력 +20% · 치명타 +8%',
          apply: B => {
            B.might += 0.2;
            B.crit += 0.08;
          },
          look: lk('bicorne', '#efe6d2', {H: '#efe6d2', h: '#d86a8a', T: '#d86a8a', L: '#e0b048', item: 'jknife', aura: '#ffb0d0'})
        }
      ]
    }
  ]
};
/* 몸 이름표: 04f_exorcists.js 가 이 파일보다 먼저 읽히므로 여기서 직접 붙인다 */
CHARS.acrobat.look.b = 'acrobat';
for (const br of CHARS.acrobat.branches)
  br.tiers.forEach((t, i) => {
    t.look.b = 'acrobat';
    t.look.n = i + 1;
  });
ULT.acrobat = {n: '대단원', g: 'E', d: '24초마다 화면 안 괴물이 3초 동안 넋을 잃고 멈추고, 색종이 바람이 휩쓴다.'};
function acroUlt(P, D) {
    const st = psBig() ? 4.5 : 3;
    for (const e of G.enemies)
      if (!e.dead && !e.prop && inView(e)) {
        if (e.boss) e.slow = st;
        else e.frz = Math.max(e.frz, st);
      }
    G.fx.push({
      t: 'wave',
      x: P.x,
      y: P.y,
      r: 4,
      maxR: 160 * P.area,
      dmg: D * 1.5,
      hit: new Set(),
      life: 9,
      col: '#ffb0d0',
      kb: 80
    });
  }
const ACRO_FUSE = [
  {
    id: 'f_hoopmarch',
    a: 'hoop',
    b: 'bassdrum',
    job: 'acrobat',
    n: '굴렁쇠 행진',
    cd: 5,
    d: '5초마다 북이 둘레를 울리고 굴렁쇠 열두 개가 사방으로 퍼진다.',
    fx(P) {
      const D = FDMG();
      pulseRing(P.x, P.y, 70 * P.area, D * 1.2, '#ffb0d0');
      for (let i = 0; i < 12; i++) shoot(P.x, P.y - 4, (i / 12) * TAU, 150 * P.pspd, 'note', D, 3, 1.2, 3, {ph: i});
    }
  },
  {
    id: 'f_knifeconfetti',
    a: 'juggle',
    b: 'confetti',
    job: 'acrobat',
    n: '칼과 색종이',
    cd: 5,
    d: '5초마다 색종이 세 곳을 뿌리고 칼로 한 바퀴 크게 벤다.',
    fx(P) {
      const D = FDMG();
      for (let i = 0; i < 3; i++) {
        const tg = randomEnemy(140);
        if (tg)
          zone({
            x: tg.x,
            y: tg.y,
            r: 24 * P.area,
            dmg: D * 0.4,
            tick: 0.3,
            life: 2.5,
            col: '#ff9ac0',
            slow: 1,
            hold: 1,
            kind: 'petal'
          });
      }
      slash(P.x, P.y, 0, 56 * P.area, D * 1.4, Math.PI, 0, '#ffb0d0');
    }
  }
];
TASKS.push(
  T('c_acrobat', '천막의 초대장', '제9막 도달', 'maxStage', 9, {unlock: 'char:acrobat'}, '곡마단 곡예사 해금'),
  T('t_acrobat', '곡예사 1차 전직', '곡마단 곡예사로 1차 전직', 'tier_acrobat', 1, {unlock: 'w:bassdrum'}, '큰북 해금'),
  T('t5_acrobat', '별·칼춤의 대가가 되다', '곡마단 곡예사로 5차 전직', 'tier_acrobat', 5, {coins: 150}, '실링 150')
);
MAXKEYS.add('tier_acrobat');
