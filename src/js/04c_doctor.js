/* ======================= v0.13 새 퇴마사 「의사」 =======================
   tools/port_doctor.py 가 만든 파일 — 손으로 고치지 말고 도구를 고쳐 다시 만든다.
   규칙·수치는 조선퇴마록 v22.8 「의원」 그대로(tests/unit/doctor.test.js), 이름·글·그림은 19세기 의료에서 새로 지음.
   고증: 거머리 치료와 사혈, 뼈톱, 에테르 마취(1846~), 키니네, 간유, 피하 주사기(1853~), 약초원은 19세기 의료의 실제 물건이다(원자료 확인은 LOG v0.13). */
Object.assign(HATS, {
  headmirror: ['..........', '...HHHH...', '..HwwHHH..'], // 이마 반사경을 두른 머리
  beak: ['...HHHH...', '..HHHHHH..', '.HHHHHHHH.'] // 챙 넓은 검은 모자(아래 긴 부리 가면과 짝)
});
Object.assign(ITEMS, {
  vial: [[10, 7, 'w'], [10, 8, 'g'], [11, 8, 'g'], [10, 9, 'g'], [11, 9, 'g']], // 독약 병
  saw: [[10, 5, 'x'], [10, 6, 'x'], [11, 6, 'w'], [10, 7, 'x'], [11, 7, 'w'], [10, 8, 'x'], [10, 9, 'n'], [10, 10, 'n']] // 뼈톱
});
{
  const DOC_IR = {
    scalpel: ['......w.', '.....xw.', '....xw..', '...xw...', '..nn....', '.nn.....', 'nn......', '........'],
    leech: ['.nnnnnn.', '..wwww..', '.w....w.', '.w.rrrw.', '.wrr..w.', '.w.rrrw.', '.w....w.', '.wwwwww.'],
    bonesaw: ['nn......', 'nxxxxxxx', 'nxwwwwwx', 'nx.x.x.x', 'nn......', '........', '........', '........'],
    pill: ['........', '..rrww..', '.rrrwww.', '.rrrwww.', '.rrrwww.', '..rrww..', '........', '........'],
    quinine: ['...oo...', '...ww...', '..wwww..', '.wwwwww.', '.wggggw.', '.wgwwgw.', '.wggggw.', '.wwwwww.'],
    codoil: ['...xx...', '...yy...', '..yyyy..', '.yywwyb.', '.ywwwbb.', '.yywwyb.', '.yyyyyy.', '.oooooo.'],
    ether: ['.w...w..', '..w.w...', '...oo...', '...bb...', '..bbbb..', '.bccccb.', 'bcwccccb', '.bbbbbb.']
  };
  for (const k in DOC_IR) {
    IR[k] = DOC_IR[k];
    ICS[k] = mk(DOC_IR[k]);
    ICON[k] = big(ICS[k], 4);
  }
}
Object.assign(WD, {
  scalpel: {
    name: '메스',
    type: 'w',
    job: 'doctor',
    max: 5,
    evo: 'tonic',
    evoName: '수술칼 한 벌',
    evoDesc: '열 자루의 메스가 넓게 퍼지고, 맞힐 때마다 조금씩 기운이 돌아온다.',
    desc: ['가는 방향으로 메스 세 자루를 세 갈래로 던진다.', '관통 +1', '메스 +1', '메스 +1, 연사 빨라짐', '메스 +1, 피해 +20%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const a = Math.atan2(P.diry, P.dirx);
      if (w.evo) {
        const n = 10 + P.amount;
        for (let i = 0; i < n; i++)
          shoot(P.x, P.y, a + (i - (n - 1) / 2) * 0.13, 250 * P.pspd, 'needle', 15 * P.might, 4, 0.65, 2, {heal: 1});
        w.t = 0.55 * P.cd;
        return;
      }
      const n = L5(w, [3, 3, 4, 5, 6]) + P.amount,
        dmg = L5(w, [7, 8, 8, 9, 11]) * P.might,
        pr = L5(w, [1, 2, 2, 2, 3]);
      for (let i = 0; i < n; i++)
        shoot(P.x, P.y, a + (i - (n - 1) / 2) * 0.17, 230 * P.pspd, 'needle', dmg, pr, 0.6, 2);
      w.t = L5(w, [0.95, 0.9, 0.85, 0.75, 0.68]) * P.cd;
    }
  },
  leech: {
    name: '거머리 단지',
    type: 'w',
    job: 'doctor',
    max: 5,
    evo: 'codoil',
    evoName: '사혈',
    evoDesc: '붙은 거머리가 나쁜 피를 크게 뽑아 내고, 그 기운으로 내 몸을 채운다.',
    desc: [
      '거머리를 붙여 괴물의 기운을 서서히 빨아들이고 체력을 조금 회복한다.',
      '거머리 +1',
      '빨아들이는 양 +',
      '거머리 +1',
      '거머리 +1, 지속 +'
    ],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = (w.evo ? 5 : L5(w, [1, 2, 2, 3, 4])) + P.amount,
        dps = (w.evo ? 18 : L5(w, [6, 6, 9, 9, 11])) * P.might;
      for (let i = 0; i < n; i++) {
        const tg = randomEnemy(120);
        const a = tg ? Math.atan2(tg.y - P.y, tg.x - P.x) : rand() * TAU;
        shoot(P.x, P.y, a, 160 * P.pspd, 'cup', 4 * P.might, 1, 0.9, 3, {
          dot: dps,
          dotT: (w.evo ? 4 : L5(w, [3, 3, 3, 3, 4])) * P.dur,
          drain: w.evo ? 0.6 : 0.25
        });
      }
      w.t = (w.evo ? 1.3 : L5(w, [2, 1.9, 1.9, 1.8, 1.7])) * P.cd;
    }
  },
  bonesaw: {
    name: '뼈톱',
    type: 'w',
    job: 'doctor',
    max: 5,
    evo: 'ether',
    evoName: '절단 톱',
    evoDesc: '네 자루의 톱날이 화면을 휘저으며 튕겨 다닌다.',
    desc: [
      '뼈를 켜는 톱날을 던진다. 화면 끝에 부딪히면 튕겨 나온다.',
      '피해 +20%',
      '날 +1',
      '지속 +, 피해 +',
      '날 +1'
    ],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = (w.evo ? 4 : L5(w, [1, 1, 2, 2, 3])) + P.amount,
        dmg = (w.evo ? 28 : L5(w, [12, 14, 14, 17, 17])) * P.might;
      for (let i = 0; i < n; i++)
        shoot(
          P.x,
          P.y,
          rand() * TAU,
          150 * P.pspd,
          'blade',
          dmg,
          999,
          (w.evo ? 4 : L5(w, [2.5, 2.5, 2.5, 3, 3])) * P.dur,
          (w.evo ? 6 : 4) * P.area,
          {bounce: 1, clr: 0}
        );
      w.t = (w.evo ? 2.6 : L5(w, [3.4, 3.3, 3.2, 3.1, 3.0])) * P.cd;
    }
  },
  pill: {
    name: '알약',
    type: 'w',
    job: 'doctor',
    lock: 1,
    max: 5,
    evo: 'quinine',
    evoName: '금박 알약', // v0.84 「만병통치약」이 의사의 궁극 오의 「만병통치」와 헷갈려 바꿈
    evoDesc: '금박 알약이 괴물 사이를 열두 번 튕기며 맞을 때마다 터진다.',
    desc: ['동그란 알약이 괴물 사이를 튕기며 여러 번 맞힌다.', '튕김 +1', '알약 +1', '튕김 +2', '알약 +1, 피해 +'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = (w.evo ? 3 : L5(w, [1, 1, 2, 2, 3])) + P.amount,
        dmg = (w.evo ? 20 : L5(w, [10, 10, 10, 12, 14])) * P.might;
      for (let i = 0; i < n; i++) {
        const tg = nearest(P.x, P.y, 200);
        const a = tg ? Math.atan2(tg.y - P.y, tg.x - P.x) + rnd(-0.4, 0.4) : rand() * TAU;
        shoot(P.x, P.y, a, 200 * P.pspd, 'pill', dmg, 1, 1.5, 3, {
          bounces: w.evo ? 12 : L5(w, [3, 4, 4, 6, 6]),
          boom: w.evo ? 14 * P.area : 0
        });
      }
      w.t = (w.evo ? 1.0 : L5(w, [1.4, 1.4, 1.3, 1.3, 1.2])) * P.cd;
    }
  }
});
Object.assign(PD, {
  quinine: {name: '키니네', max: 5, job: 'doctor', desc: '모든 회복량 +20% · 초당 회복 +0.15'},
  codoil: {name: '간유', max: 5, job: 'doctor', desc: '최대 체력 +12 · 피격 후 무적 +0.06초'},
  ether: {name: '에테르', max: 5, job: 'doctor', desc: '치명타 피해 +15%'}
});
STATS.maxHp.codoil = 12;
STATS.regen.quinine = 0.15;
STATS.critDmg.ether = 0.15;
STATS.healM.quinine = 0.2;
STATS.iframeB.codoil = 0.06;
Object.assign(WD, {
  firstaid: {
    name: '구급상자',
    type: 'c',
    g: 'F',
    col: '#2f7d6b',
    max: 5,
    desc: [
      '꾸준히 체력을 회복하고, 주기적으로 소독약 기운이 퍼져 주위를 씻어 낸다.',
      '회복 +, 피해 +',
      '범위 +',
      '회복 +, 피해 +',
      '회복 +, 범위 +'
    ],
    upd(w, dt, P) {
      heal(L5(w, [0.6, 0.9, 1.1, 1.5, 2.0]) * dt);
      w.t -= dt;
      if (w.t > 0) return;
      pulseRing(P.x, P.y, L5(w, [42, 44, 50, 52, 60]) * P.area, L5(w, [18, 24, 28, 34, 42]) * P.might, '#7fe0a0');
      LOOK.aid(P.x, P.y, L5(w, [42, 44, 50, 52, 60]) * P.area);
      w.t = 3 * P.cd;
    }
  },
  cautery: {
    name: '달군 인두',
    type: 'c',
    g: 'K',
    col: '#b0702e',
    max: 5,
    desc: [
      '몸 둘레에 달군 인두 자국을 놓는다. 불씨 위의 괴물은 타들어 간다.',
      '불씨 +1',
      '피해 +',
      '불씨 +1, 크기 +',
      '불씨 +2'
    ],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = L5(w, [3, 4, 4, 5, 7]),
        o = rand() * TAU;
      for (let i = 0; i < n; i++) {
        const a = o + (i / n) * TAU;
        zone({
          x: P.x + Math.cos(a) * 36,
          y: P.y + Math.sin(a) * 28,
          r: L5(w, [12, 12, 12, 15, 15]) * P.area,
          dmg: L5(w, [7, 7, 10, 10, 12]) * P.might,
          life: 3 * P.dur,
          col: '#ff9a4a',
          kind: 'fire'
        });
      }
      w.t = 3.2 * P.cd;
    }
  },
  medbook: {
    name: '의학 전서',
    type: 'c',
    g: 'M',
    col: '#3f9a7a',
    max: 5,
    desc: [
      '의학 전서의 지혜로 체력의 25%를 되찾고 잠시 무적이 되며, 큰 약기운이 퍼진다.',
      '피해 +',
      '회복 +',
      '빨라짐',
      '피해 +30%'
    ],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      heal(P.maxHp * L5(w, [0.25, 0.25, 0.32, 0.32, 0.35]));
      P.iframe = Math.max(P.iframe, 1.2);
      toast(_t('의학 전서'), 'big');
      G.fx.push({
        t: 'wave',
        x: P.x,
        y: P.y,
        r: 4,
        maxR: 140 * P.area,
        dmg: L5(w, [50, 64, 64, 64, 84]) * P.might,
        hit: new Set(),
        life: 9,
        col: '#7fe0a0',
        kb: 140
      });
      w.t = L5(w, [15, 15, 15, 12, 12]) * P.cd;
    }
  },
  physic: {
    name: '약초원',
    type: 'c',
    g: 'G',
    col: '#3f9a5a',
    max: 5,
    desc: [
      '둘레에 약초밭 세 곳을 일군다. 밭 위에 서면 체력이 차오르고, 밭에 든 괴물은 시든다.',
      '회복 +',
      '피해 +',
      '밭 +1',
      '회복 +, 피해 +'
    ],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = w.lv >= 4 ? 4 : 3,
        o = rand() * TAU;
      for (let i = 0; i < n; i++) {
        const a = o + (i / n) * TAU;
        zone({
          x: P.x + Math.cos(a) * 48,
          y: P.y + Math.sin(a) * 38,
          r: 22 * P.area,
          dmg: L5(w, [8, 8, 12, 12, 16]) * P.might,
          heal: L5(w, [1, 1.5, 1.5, 1.5, 2.2]),
          life: 5 * P.dur,
          col: '#7fd07f',
          kind: 'herb'
        });
      }
      w.t = 6 * P.cd;
    }
  },
  revival: {
    name: '소생술',
    type: 'c',
    g: 'V',
    col: '#9af0b0',
    max: 5,
    desc: [
      '쓰러질 때 한 번 체력의 60%로 되살아난다. 다시 쓰려면 120초를 기다려야 한다. 평소에도 초당 1.5씩 회복한다.',
      '대기 105초',
      '대기 90초',
      '대기 80초',
      '대기 70초, 되살아날 때 큰 약기운'
    ],
    upd(w, dt, P) {
      heal(1.5 * dt);
      w.t -= dt;
      w.ready = w.t <= 0;
    }
  },
  arsenic: {
    name: '비소 연기',
    type: 'c',
    g: 'N',
    col: '#5a3a7a',
    max: 5,
    desc: ['발밑에 비소를 태워 넓은 독연기를 피운다.', '피해 +', '범위 +', '빨라짐, 피해 +', '범위 +, 피해 +20%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      zone({
        x: P.x,
        y: P.y,
        r: L5(w, [38, 40, 46, 46, 54]) * P.area,
        dmg: L5(w, [7, 9, 10, 12, 15]) * P.might,
        tick: 0.3,
        life: 3.5 * P.dur,
        col: '#a070d0'
      });
      w.t = L5(w, [4.5, 4.3, 4.1, 3.6, 3.3]) * P.cd;
    }
  },
  syringe: {
    name: '독 주사',
    type: 'c',
    g: 'J',
    col: '#5a3a7a',
    max: 5,
    desc: [
      '사방으로 독 주삿바늘을 흩뿌린다. 맞은 괴물은 독이 퍼져 계속 피해를 입는다.',
      '바늘 +4',
      '독 피해 +',
      '바늘 +4, 빨라짐',
      '독 지속 +, 피해 +'
    ],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      volley(L5(w, [10, 14, 14, 18, 18]) + P.amount * 2, 6 * P.might, 2, 'needle', 230, {
        dot: L5(w, [6, 6, 9, 9, 12]) * P.might,
        dotT: L5(w, [3, 3, 3, 3, 4.5]) * P.dur,
        purple: 1
      });
      w.t = L5(w, [2.6, 2.6, 2.6, 2.2, 2.2]) * P.cd;
    }
  },
  toxins: {
    name: '만 가지 독',
    type: 'c',
    g: 'X',
    col: '#3a1a4a',
    max: 5,
    desc: [
      '온갖 독을 한꺼번에 퍼뜨려 화면 안 모든 괴물을 중독시킨다.',
      '독 피해 +',
      '빨라짐',
      '독 피해 +',
      '독 피해 +30%'
    ],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      toast(_t('만 가지 독'), 'big');
      flash('150,80,200', 0.35);
      LOOK.toxins();
      const dps = L5(w, [20, 28, 28, 36, 48]) * P.might;
      for (const e of G.enemies)
        if (!e.dead && inView(e)) {
          (e.dotSrc = HSRC || CUR_SRC || e.dotSrc), (e.dot = Math.max(e.dot || 0, dps));
          e.dotT = 5 * P.dur;
        }
      w.t = L5(w, [11, 11, 9, 9, 8]) * P.cd;
    }
  },
  vermin: {
    name: '독벌레 병',
    type: 'c',
    g: 'B',
    col: '#2a1a2a',
    max: 5,
    desc: ['병 속의 독벌레 떼를 풀어 괴물을 물게 한다. 물린 괴물은 중독된다.', '벌레 +1', '독 +', '벌레 +1', '벌레 +2, 피해 +'],
    upd(w, dt, P) {
      summon(w, L5(w, [4, 5, 5, 6, 8]) + P.amount, L5(w, [10, 10, 13, 13, 16]) * P.might, 'bug', 150, {
        dot: L5(w, [8, 8, 12, 12, 15]) * P.might
      });
    }
  },
  toxpool: {
    name: '독물 웅덩이',
    type: 'c',
    g: 'D',
    col: '#3a1a4a',
    max: 5,
    desc: [
      '발밑에 독의 웅덩이를 연다. 웅덩이 안의 괴물은 보스까지 느려지고 녹아내린다.',
      '범위 +',
      '피해 +',
      '빨라짐',
      '범위 +, 피해 +30%'
    ],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      zone({
        x: P.x,
        y: P.y,
        r: L5(w, [70, 78, 78, 78, 90]) * P.area,
        dmg: L5(w, [12, 12, 16, 16, 21]) * P.might,
        tick: 0.3,
        life: 5 * P.dur,
        col: '#7a3aa0',
        slow: 1,
        kind: 'pool'
      });
      flash('120,40,160', 0.25);
      w.t = L5(w, [9, 9, 9, 7.5, 7.5]) * P.cd;
    }
  }
});
CHARS.doctor = {
    name: '의사',
    seal: 'D',
    start: 'scalpel',
    trait: '초당 회복 0.4 · 최대 체력 +10',
    desc: '메스와 약으로 사람을 살리던 외과의. 가는 방향으로 메스를 세 갈래로 던진다.',
    base: B => {
      B.regen = 0.4;
      B.maxHp = 110;
    },
    look: lk('bowler', '#2f3a4a', {T: '#efe6d2', L: '#6a4a2a', item: 'bag'}),
    branches: [
      {
        name: '병원의 길',
        tiers: [
          {
            name: '수련의',
            skill: 'firstaid',
            bonus: '최대 체력 +30',
            apply: B => {
              B.maxHp += 30;
            },
            look: lk('flatcap', '#4f8fbf', {T: '#efe6d2', L: '#6a4a2a', item: 'bag'})
          },
          {
            name: '개업의',
            skill: 'cautery',
            bonus: '회복량 +25%',
            apply: B => {
              B.healM += 0.25;
            },
            look: lk('bowler', '#2f7d6b', {T: '#efe6d2', item: 'bag'})
          },
          {
            name: '외과 과장',
            skill: 'medbook',
            bonus: '최대 체력 +50 · 방어 +1',
            apply: B => {
              B.maxHp += 50;
              B.armor += 1;
            },
            look: lk('headmirror', '#efe6d2', {T: '#9c1f26', item: 'saw'})
          },
          {
            name: '병원장',
            skill: 'physic',
            bonus: '초당 회복 +1',
            apply: B => {
              B.regen += 1;
            },
            look: lk('tophat', '#2f6b5a', {T: '#c9a24a', C: '#efe6d2', item: 'staff'})
          },
          {
            name: '왕실 주치의',
            skill: 'revival',
            bonus: '최대 체력 +80',
            apply: B => {
              B.maxHp += 80;
            },
            look: lk('headmirror', '#1c1c24', {T: '#3f9a7a', L: '#3f9a7a', item: 'bag', aura: '#9af0b0'})
          }
        ]
      },
      {
        name: '독물의 길',
        tiers: [
          {
            name: '약제사',
            skill: 'arsenic',
            bonus: '공격력 +15%',
            apply: B => {
              B.might += 0.15;
            },
            look: lk('hood', '#5a4a6a', {H: '#4a3a30', item: 'vial'})
          },
          {
            name: '독물학자',
            skill: 'syringe',
            bonus: '범위 +10%',
            apply: B => {
              B.area += 0.1;
            },
            look: lk('hood', '#4a2a5a', {H: '#2a2228', T: '#b07fd0', item: 'vial'})
          },
          {
            name: '검시관',
            who: '17세기 프랑스의 역병 의사가 쓰던 부리 가면을 물려받았다. 나쁜 공기를 걸러 준다고 믿던 물건이다.',
            skill: 'toxins',
            bonus: '공격력 +20%',
            apply: B => {
              B.might += 0.2;
            },
            look: lk('beak', '#3a1a4a', {H: '#1a1418', T: '#b07fd0', item: 'vial'})
          },
          {
            name: '법의학 교수',
            skill: 'vermin',
            bonus: '투사체 +1',
            apply: B => {
              B.amount += 1;
            },
            look: lk('mortar', '#2a1a2a', {H: '#1a1418', T: '#7fe07f', C: '#b07fd0', item: 'vial'})
          },
          {
            name: '독물 감정관',
            who: '물려받은 17세기 부리 가면을 아직도 쓴다. 독을 다루는 밤에는 옛 믿음도 쓸모가 있다.',
            skill: 'toxpool',
            bonus: '공격력 +25%',
            apply: B => {
              B.might += 0.25;
            },
            look: lk('beak', '#1a1418', {H: '#2a2228', T: '#7fe07f', C: '#1a1418', item: 'vial', aura: '#c080ff'})
          }
        ]
      }
    ]
  };
ULT.doctor = {n: '만병통치', g: 'R', d: '24초마다 체력 35%를 회복하고, 화면 안 괴물 모두에게 독을 퍼뜨려 느리게 한다.'};
function doctorUlt(P, D) {
  heal((P.maxHp * (psBig() ? 0.5 : 0.35)) / P.healM);
  for (const e of G.enemies)
    if (!e.dead && !e.prop && inView(e)) {
      hurt(e, D * 1.2, 0, 0, 0, true);
      (e.dotSrc = HSRC || CUR_SRC || e.dotSrc), (e.dot = Math.max(e.dot || 0, D * 0.15));
      e.dotT = 4;
      e.slow = 3;
    }
  particle(P.x, P.y - 6, '#9af0b0', 30, 90, 0.8);
  LOOK.panacea();
}
const DOCTOR_FUSE = [
  {
    id: 'f_panacea',
    a: 'scalpel',
    b: 'pill',
    job: 'doctor',
    n: '수술과 처방',
    cd: 5,
    d: '5초마다 사방으로 메스 열여섯 자루를 흩뿌리고 체력 2%를 되찾는다.',
    fx(P) {
      const D = FDMG();
      for (let i = 0; i < 16; i++) shoot(P.x, P.y - 4, (i / 16) * TAU, 200 * P.pspd, 'needle', D, 2, 1, 2);
      heal(P.maxHp * 0.02);
    }
  },
  {
    id: 'f_bloodsaw',
    a: 'leech',
    b: 'bonesaw',
    job: 'doctor',
    n: '사혈 톱',
    cd: 6,
    d: '6초마다 톱날이 몸 둘레를 크게 한 바퀴 베고, 벤 기운으로 체력 3%를 채운다.',
    fx(P) {
      slash(P.x, P.y, 0, 70 * P.area, FDMG() * 1.6, Math.PI, 0, '#c23b2a');
      heal(P.maxHp * 0.03);
    }
  }
];
TASKS.push(
  T('c_doctor', '왕진 가방', '제3막 도달', 'maxStage', 3, {unlock: 'char:doctor'}, '의사 해금'),
  T('t_doctor', '의사 1차 전직', '의사로 1차 전직', 'tier_doctor', 1, {unlock: 'w:pill'}, '알약 해금'),
  T('t5_doctor', '주치의·감정관이 되다', '의사로 5차 전직', 'tier_doctor', 5, {coins: 150}, '실링 150')
);
MAXKEYS.add('tier_doctor');
