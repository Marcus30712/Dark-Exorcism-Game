/* ======================= v0.14 새 퇴마사 「사냥꾼」 =======================
   tools/port_hunter.py 가 만든 파일 — 손으로 고치지 말고 도구를 고쳐 다시 만든다.
   규칙·수치는 조선퇴마록 v22.8 「상인」 그대로(tests/unit/hunter.test.js), 이름·글·그림은 19세기 사냥터에서 새로 지음.
   소재: 사냥터지기, 쌍발 엽총, 강철 덫, 사냥개, 몰이꾼, 사냥 나팔 — 19세기 영지 사냥의 흔한 것들(원자료 확인 여부는 LOG v0.14). */
Object.assign(HATS, {
  feathercap: ['......w...', '...HHHHw..', '..hhhhhhh.'], // 깃털 꽂은 사냥 모자
  furcap: ['..........', '..HHHHHH..', '.HHhhhhHH.'] // 털모자
});
Object.assign(ITEMS, {
  gun: [[10, 3, 'x'], [10, 4, 'x'], [10, 5, 'x'], [10, 6, 'x'], [10, 7, 'n'], [10, 8, 'n'], [11, 8, 'n'], [10, 9, 'n']], // 어깨에 멘 엽총
  huntinghorn: [[10, 7, 'y'], [11, 7, 'y'], [11, 8, 'y'], [10, 8, 'o'], [11, 9, 'o']] // 사냥 나팔
});
{
  const HUN_IR = {
    shotgun: ['......xx', '.....xx.', '....xx..', '...xx...', '..nx....', '.nn.....', 'nn......', '........'],
    hound: ['.o......', '.oo...oo', '.o...oyo', '.ooooooo', '.oooooo.', '.oooooo.', '.o.oo.o.', '.n.nn.n.'],
    trap: ['........', 'x.x.x.x.', 'xxxxxxx.', 'x.....x.', 'xxkkkxx.', 'x.....x.', 'xxxxxxx.', '.x.x.x..'],
    gunstock: ['......xx', '.....xw.', '....xx..', '..oox...', '.oyoo...', 'ooyoo...', 'oooo....', '.oo.....'],
    huntlog: ['.oooooo.', '.owwwwo.', '.owkkwo.', '.owwwwo.', '.owkkwo.', '.owwwwo.', '.oooooo.', '........'],
    purse: ['...oo...', '..oyyo..', '...oo...', '.oooooo.', 'ooyyyyoo', 'ooyyyyoo', '.oooooo.', '..oooo..'],
    scale: ['...xx...', 'xxxxxxxx', 'x..xx..x', 'x..xx..x', 'yyy.xyyy', '.y..x.y.', '...xx...', '..xxxx..'],
    bait: ['....x...', '....x...', '...xx...', '..rr....', '.rrrr...', '.rrwr...', '..rr....', '........']
  };
  for (const k in HUN_IR) {
    IR[k] = HUN_IR[k];
    ICS[k] = mk(HUN_IR[k]);
    ICON[k] = big(ICS[k], 4);
  }
}
Object.assign(WD, {
  shotgun: {
    name: '엽총',
    type: 'w',
    job: 'hunter',
    max: 5,
    evo: 'huntlog',
    evoName: '쌍발 엽총',
    evoDesc: '쌍발 엽총이 쉼 없이 불을 뿜어 산탄 열두 발을 사방으로 꿰뚫어 보낸다.',
    desc: ['산탄을 가까운 괴물에게 넓게 퍼뜨려 쏜다.', '산탄 +1', '피해 +20%', '관통 +1, 빨라짐', '산탄 +1, 피해 +15%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      if (w.evo) {
        w.spin = (w.spin || 0) + 0.4;
        const n = 12 + P.amount;
        for (let i = 0; i < n; i++)
          shoot(P.x, P.y - 4, w.spin + (i / n) * TAU, 230 * P.pspd, 'bead', 12 * P.might, 3, 0.8, 2);
        /* v19.2 16→12(피해 비중 57~60%) */ w.t = 0.85 * P.cd;
        return;
      }
      const n = L5(w, [3, 4, 4, 4, 5]) + P.amount,
        dmg = L5(w, [9, 9, 11, 11, 13]) * P.might,
        pr = L5(w, [1, 1, 1, 2, 2]);
      const tg = nearest(P.x, P.y, 220);
      const a = tg ? Math.atan2(tg.y - P.y, tg.x - P.x) : Math.atan2(P.diry, P.dirx);
      for (let i = 0; i < n; i++)
        shoot(P.x, P.y - 4, a + (i - (n - 1) / 2) * 0.16, 230 * P.pspd, 'bead', dmg, pr, 0.8, 2);
      w.t = L5(w, [1.1, 1.1, 1.05, 0.95, 0.9]) * P.cd;
    }
  },
  hound: {
    name: '사냥개',
    type: 'w',
    job: 'hunter',
    max: 5,
    evo: 'purse',
    evoName: '사냥개 떼',
    evoDesc: '사냥개 여섯 마리가 괴물과 괴물 사이를 여섯 번씩 뛰어 옮겨 다닌다.',
    desc: ['사냥개를 푼다. 사냥개는 문 괴물에게서 가까운 괴물로 뛰어 옮겨 간다.', '옮겨 물기 +1', '사냥개 +1', '피해 +', '옮겨 물기 +1, 사냥개 +1'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = (w.evo ? 6 : L5(w, [1, 1, 2, 2, 3])) + P.amount,
        dmg = (w.evo ? 20 : L5(w, [12, 12, 12, 15, 17])) * P.might,
        bn = w.evo ? 6 : L5(w, [2, 3, 3, 3, 4]);
      for (let i = 0; i < n; i++) {
        const tg = randomEnemy(160);
        const a = tg ? Math.atan2(tg.y - P.y, tg.x - P.x) + (i - (n - 1) / 2) * 0.25 : rand() * TAU;
        shoot(P.x, P.y - 4, a, 210 * P.pspd, 'coin', dmg, 1, 1.4, 2.5, {bounces: bn});
      }
      w.t = (w.evo ? 1.1 : L5(w, [1.5, 1.4, 1.4, 1.3, 1.2])) * P.cd;
    }
  },
  trap: {
    name: '강철 덫',
    type: 'w',
    job: 'hunter',
    max: 5,
    evo: 'bait',
    evoName: '덫밭',
    evoDesc: '덫을 한가득 풀어, 괴물 무리 셋 위로 덫밭을 크게 펼쳐 붙잡아 둔다.',
    desc: ['강철 덫을 괴물 무리 위에 깐다. 덫밭 위의 괴물은 느려지고 깎인다.', '덫밭 +1', '범위 +', '피해 +', '덫밭 +1, 오래 남는다'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = w.evo ? 3 : L5(w, [1, 2, 2, 2, 3]),
        R0 = (w.evo ? 34 : L5(w, [22, 22, 26, 26, 28])) * P.area,
        dmg = (w.evo ? 12 : L5(w, [6, 6, 7, 9, 9])) * P.might;
      for (let i = 0; i < n; i++) {
        const tg = randomEnemy(150);
        zone({
          x: tg ? tg.x : P.x + rnd(-60, 60),
          y: tg ? tg.y : P.y + rnd(-40, 40),
          r: R0,
          dmg,
          tick: 0.35,
          life: (w.evo ? 4 : L5(w, [2.5, 2.5, 2.5, 2.5, 3.5])) * P.dur,
          col: '#efe6d2',
          slow: 1,
          hold: w.evo ? 1 : 0,
          kind: 'rice'
        });
      }
      w.t = (w.evo ? 2.2 : L5(w, [2.8, 2.6, 2.6, 2.4, 2.4])) * P.cd;
    }
  },
  gunstock: {
    name: '개머리판',
    type: 'w',
    job: 'hunter',
    lock: 1,
    max: 5,
    evo: 'scale',
    evoName: '무쇠 개머리판',
    evoDesc: '무쇠를 댄 개머리판을 두 번 내리찍어 둘레를 크게 부수고 괴물을 멀리 날린다.',
    desc: ['개머리판을 쿵 내리찍어 둘레의 괴물을 치고 밀어낸다.', '범위 +', '피해 +', '빨라짐', '범위 +, 피해 +25%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const R0 = (w.evo ? 72 : L5(w, [44, 50, 50, 54, 60])) * P.area,
        dmg = (w.evo ? 40 : L5(w, [22, 22, 28, 28, 35])) * P.might,
        k = w.evo ? 2 : 1;
      for (let i = 0; i < k; i++)
        qpush({
          t: i * 0.3,
          f: () => {
            pulseRing(P.x, P.y, R0, dmg, '#c9a06a', 150);
            LOOK.quake(P.x, P.y, R0);
            G.shake = Math.max(G.shake, meta.set.shake ? 2 : 0);
            particle(P.x, P.y, '#c9a06a', 10, 60, 0.35);
            sfx('gunstock', undefined, !!w.evo); // v0.58
          }
        });
      w.t = (w.evo ? 2.2 : L5(w, [3, 3, 3, 2.6, 2.5])) * P.cd;
    }
  }
});
Object.assign(PD, {
  huntlog: {name: '사냥 일지', max: 5, job: 'hunter', desc: '경험치 +6% · 치명타 +3%'},
  purse: {name: '돈주머니', max: 5, job: 'hunter', desc: '줍는 범위 +20% · 실링 +10%'},
  scale: {name: '저울', max: 5, job: 'hunter', desc: '치명 피해 +12% · 공격력 +4%'},
  bait: {name: '미끼', max: 5, job: 'hunter', desc: '빵·실링·행운 주머니가 더 자주 나온다 (+15%)'}
});
STATS.xpGain.huntlog = 0.06;
STATS.crit.huntlog = 0.03;
STATS.magnet.purse = 0.2;
STATS.coinPlus.purse = 0.1; // v0.38 조선판은 0.2
STATS.critDmg.scale = 0.12;
STATS.might.scale = 0.04;
STATS.drop.bait = 0.15; // v0.38 조선판은 0.25
Object.assign(WD, {
  mark: {
    name: '표적 찍기',
    type: 'c',
    g: 'T',
    col: '#9a6a10',
    max: 5,
    desc: ['사냥감을 찍는다. 화면 안 괴물 몇에 표적을 붙이고 친다. 표적이 붙은 괴물은 받는 피해 +50%.', '표적 +2', '피해 +', '빨라짐', '표적 +3, 피해 +30%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = L5(w, [4, 6, 6, 6, 9]) + P.amount,
        dmg = L5(w, [24, 24, 30, 30, 40]) * P.might;
      const l = G.enemies
        .filter(e => !e.dead && !e.prop && !e.inv && inView(e))
        .sort((a, b) => b.hp - a.hp)
        .slice(0, n);
      for (const e of l) {
        e.mark = G.time + 4;
        hurt(e, dmg, 0);
        G.fx.push({t: 'bolt', x: e.x, y: e.y, life: 0.15, max: 0.15, seed: vrand() * 99});
        particle(e.x, e.y - 6, '#e0b048', 4, 30, 0.4);
      }
      w.t = L5(w, [4, 4, 4, 3.4, 3.2]) * P.cd;
    }
  },
  warden: {
    name: '사냥터 지키기',
    type: 'c',
    g: 'W',
    col: '#7a2018',
    max: 5,
    desc: ['사냥터를 지킨다. 둘레에 허락 없이 들어온 괴물을 크게 쳐서 멀리 몰아내고 늦춘다.', '범위 +', '피해 +', '빨라짐', '범위 +, 피해 +30%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const R0 = L5(w, [64, 72, 72, 80, 88]) * P.area,
        dmg = L5(w, [26, 26, 34, 34, 44]) * P.might;
      pulseRing(P.x, P.y, R0, dmg, '#c23b2a', 220);
      LOOK.stakes(P.x, P.y, R0);
      for (const e of near(P.x, P.y, R0, TMP2)) e.slow = Math.max(e.slow, 1.2);
      w.t = L5(w, [3.6, 3.6, 3.6, 3, 2.8]) * P.cd;
    }
  },
  beaters: {
    name: '몰이꾼들',
    type: 'c',
    g: 'B',
    col: '#2f6b5a',
    max: 5,
    desc: ['몰이꾼들이 달려 나와 몽둥이로 괴물을 친다.', '몰이꾼 +1', '피해 +', '몰이꾼 +1', '몰이꾼 +2, 피해 +25%'],
    upd(w, dt, P) {
      summon(w, L5(w, [2, 3, 3, 4, 6]) + P.amount, L5(w, [20, 20, 26, 26, 34]) * P.might, 'porter', 125);
    }
  },
  wanted: {
    name: '수배 전단',
    type: 'c',
    g: 'P',
    col: '#e0b048',
    max: 5,
    desc: ['도장 찍힌 수배 전단이 날아가 괴물을 끝까지 쫓아 꿰뚫고, 닿은 자리에서 터진다.', '전단 +1', '피해 +', '전단 +2', '빨라짐, 피해 +30%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = L5(w, [3, 4, 4, 6, 6]) + P.amount,
        dmg = L5(w, [26, 26, 32, 32, 42]) * P.might;
      for (let i = 0; i < n; i++) {
        const tg = randomEnemy();
        shoot(P.x, P.y - 4, (i / n) * TAU, 170 * P.pspd, 'letter', dmg, 2, 2.2, 3, {tg, bill: 1, boom: 12});
      }
      w.t = L5(w, [2.6, 2.6, 2.6, 2.6, 2.1]) * P.cd;
    }
  },
  grandhunt: {
    name: '큰 사냥',
    type: 'c',
    g: 'G',
    col: '#e0b048',
    max: 5,
    desc: ['큰 사냥이 열린다. 괴물 무리 위로 탄이 쏟아져 크게 터지고 실링이 흩어진다.', '탄 +2', '피해 +', '빨라짐', '탄 +4, 피해 +30%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      toast(_t('큰 사냥'), 'big');
      const n = L5(w, [6, 8, 8, 8, 12]),
        dmg = L5(w, [70, 70, 90, 90, 120]) * P.might;
      for (let i = 0; i < n; i++) {
        const tg = randomEnemy();
        warn({
          x: tg ? tg.x : P.x + rnd(-W / 2, W / 2),
          y: tg ? tg.y : P.y + rnd(-H / 2, H / 2),
          r: 24 * P.area,
          t: 0.5 + i * 0.06,
          dmg,
          friendly: 1,
          col: '#e0b048',
          fx: 'gold'
        });
      }
      w.t = L5(w, [10, 10, 10, 8.5, 8]) * P.cd;
    }
  },
  grapple: {
    name: '갈고리 밧줄',
    type: 'c',
    g: 'R',
    col: '#8a5a2b',
    max: 5,
    desc: ['갈고리 밧줄을 휘둘러 던진다. 갈고리는 멀리 갔다가 되돌아오며 길 위의 괴물을 친다.', '갈고리 +1', '피해 +', '크기 +', '갈고리 +2, 피해 +25%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = L5(w, [2, 3, 3, 3, 5]) + P.amount,
        dmg = L5(w, [18, 18, 24, 24, 30]) * P.might,
        a0 = rand() * TAU;
      for (let i = 0; i < n; i++)
        shoot(P.x, P.y, a0 + (i / n) * TAU, 180 * P.pspd, 'boomer', dmg, 99, 3, L5(w, [5, 5, 5, 6, 6]) * P.area, {
          v0: 180 * P.pspd,
          tt: 0,
          bundle: 1
        });
      w.t = L5(w, [2.4, 2.4, 2.4, 2.4, 2]) * P.cd;
    }
  },
  huntknife: {
    name: '사냥칼',
    type: 'c',
    g: 'K',
    col: '#4a3a30',
    max: 5,
    desc: ['긴 사냥칼을 휘둘러 몸 둘레를 두 번 크게 벤다.', '피해 +', '범위 +', '빨라짐', '세 번 벤다, 피해 +'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const k = w.lv >= 5 ? 3 : 2,
        R0 = L5(w, [46, 46, 54, 54, 58]) * P.area,
        dmg = L5(w, [26, 32, 32, 38, 48]) * P.might;
      for (let i = 0; i < k; i++)
        qpush({t: i * 0.2, f: () => slash(P.x, P.y, i * Math.PI, R0, dmg, Math.PI, 0, '#c9a06a')});
      w.t = L5(w, [3, 3, 3, 2.5, 2.4]) * P.cd;
    }
  },
  horn: {
    name: '사냥 나팔',
    type: 'c',
    g: 'N',
    col: '#3a5f9e',
    max: 5,
    desc: ['사냥 나팔을 불어 사냥꾼 동료를 부른다. 동료들이 괴물을 쫓아다니며 친다.', '동료 +1', '피해 +', '동료 +1', '동료 +2, 피해 +25%'],
    upd(w, dt, P) {
      summon(w, L5(w, [2, 3, 3, 4, 6]) + P.amount, L5(w, [24, 24, 30, 30, 40]) * P.might, 'peddler', 140);
    }
  },
  coach: {
    name: '사냥 마차',
    type: 'c',
    g: 'C',
    col: '#9a6a10',
    max: 5,
    desc: ['사냥 마차가 화면을 가로질러 달리며 앞을 막는 괴물을 들이받는다.', '마차 +1', '피해 +', '빨라짐', '마차 +2, 피해 +30%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = L5(w, [2, 3, 3, 3, 5]),
        dmg = L5(w, [40, 40, 52, 52, 68]) * P.might;
      for (let i = 0; i < n; i++) {
        const dir = i % 2 ? -1 : 1,
          y = P.y + (i - (n - 1) / 2) * 34;
        G.movers.push({
          x: P.x - dir * (W / 2 + 30),
          y,
          vx: dir * 200,
          r: 16,
          dmg,
          hit: new Set(),
          life: (W + 60) / 200 + 0.3,
          dir,
          kind: 'cart'
        });
      }
      w.t = L5(w, [7, 7, 7, 6, 5.5]) * P.cd;
    }
  },
  drive: {
    name: '몰이사냥',
    type: 'c',
    g: 'O',
    col: '#e0b048',
    max: 5,
    desc: ['사방에서 몰이가 시작된다. 여덟 방위에서 화약이 터지고 산탄이 사방으로 흩어진다.', '피해 +', '범위 +', '빨라짐', '산탄 +8, 피해 +30%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const R1 = L5(w, [60, 60, 70, 70, 76]) * P.area,
        dmg = L5(w, [50, 60, 60, 72, 90]) * P.might;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        warn({
          x: P.x + Math.cos(a) * R1,
          y: P.y + Math.sin(a) * R1 * 0.8,
          r: 22 * P.area,
          t: 0.45,
          dmg,
          friendly: 1,
          col: '#e0b048'
        });
      }
      volley(w.lv >= 5 ? 24 : 16, dmg * 0.3, 2, 'bead', 240);
      w.t = L5(w, [6, 6, 6, 5, 4.5]) * P.cd;
    }
  }
});
CHARS.hunter = {
  name: '사냥꾼',
  seal: 'H',
  start: 'shotgun',
  trait: '실링 +30% · 줍는 범위 +20%',
  desc: '현상금이 걸린 괴물을 쫓는 사냥꾼. 엽총 산탄으로 괴물을 맞히고, 눈이 밝은 만큼 실링도 잘 모은다.',
  base: B => {
    B.maxHp = 95;
    B.magnet += 0.2;
  },
  look: lk('feathercap', '#4a5a3a', {H: '#3a4a2a', h: '#c23b2a', T: '#c9a06a', L: '#4a3a30', item: 'gun'}),
  branches: [
    {
      name: '사냥터의 길',
      tiers: [
        {
          name: '몰이꾼',
          skill: 'mark',
          bonus: '치명타 +6%',
          apply: B => {
            B.crit += 0.06;
          },
          look: lk('flatcap', '#6a5a3a', {H: '#4a3a30', T: '#c9a06a', item: 'staff'})
        },
        {
          name: '사냥터지기',
          skill: 'warden',
          bonus: '범위 +10%',
          apply: B => {
            B.area += 0.1;
          },
          look: lk('feathercap', '#2f5a3a', {H: '#1d3a2a', h: '#e0b048', T: '#c9a06a', item: 'gun'})
        },
        {
          name: '수석 사냥터지기',
          skill: 'beaters',
          bonus: '최대 체력 +40',
          apply: B => {
            B.maxHp += 40;
          },
          look: lk('bowler', '#3a4a2a', {H: '#2a2228', T: '#e0b048', C: '#efe6d2', item: 'gun'})
        },
        {
          name: '왕실 사냥터 관리인',
          skill: 'wanted',
          bonus: '공격력 +15%',
          apply: B => {
            B.might += 0.15;
          },
          look: lk('tophat', '#1d4d42', {H: '#1a1a22', h: '#e0b048', T: '#e0b048', L: '#e0b048', item: 'huntinghorn'})
        },
        {
          name: '숲의 주인',
          skill: 'grandhunt',
          bonus: '공격력 +20% · 최대 체력 +50',
          apply: B => {
            B.might += 0.2;
            B.maxHp += 50;
          },
          look: lk('wreath', '#2f6b5a', {h: '#e0b048', T: '#e0b048', L: '#e0b048', C: '#e0b048', item: 'spear', aura: '#9af0b0'})
        }
      ]
    },
    {
      name: '현상금의 길',
      tiers: [
        {
          name: '추적자',
          skill: 'grapple',
          bonus: '이동 속도 +10%',
          apply: B => {
            B.spd += 0.1;
          },
          look: lk('hood', '#5a4a3a', {H: '#4a3a30', T: '#8a7a5a', item: 'scope'})
        },
        {
          name: '덫사냥꾼',
          skill: 'huntknife',
          bonus: '방어 +1',
          apply: B => {
            B.armor += 1;
          },
          look: lk('furcap', '#6a4a2a', {H: '#8a6a4a', h: '#4a3a30', T: '#c23b2a', item: 'bag'})
        },
        {
          name: '맹수 사냥꾼',
          skill: 'horn',
          bonus: '공격력 +10%',
          apply: B => {
            B.might += 0.1;
          },
          look: lk('furcap', '#7a2018', {H: '#8a6a4a', h: '#4a3a30', T: '#e0b048', item: 'gun'})
        },
        {
          name: '괴물 사냥꾼',
          skill: 'coach',
          bonus: '재사용 대기 −8%',
          apply: B => {
            B.cd *= 0.92;
          },
          look: lk('deerstalker', '#2a2228', {H: '#3a3540', h: '#c23b2a', T: '#e0b048', item: 'gun'})
        },
        {
          name: '전설의 사냥꾼',
          skill: 'drive',
          bonus: '공격력 +20% · 최대 체력 +50',
          apply: B => {
            B.might += 0.2;
            B.maxHp += 50;
          },
          look: lk('furcap', '#1a1418', {H: '#efe6d2', h: '#e0b048', T: '#e0b048', L: '#e0b048', item: 'gun', aura: '#ffe080'})
        }
      ]
    }
  ]
};
ULT.hunter = {n: '일제 사격', g: 'V', d: '24초마다 화면의 괴물 위로 탄이 쏟아져 크게 치고, 현상금 실링이 흩어진다.'};
function hunterUlt(P, D) {
    for (let i = 0; i < (psBig() ? 32 : 16); i++) {
      // v0.51 비전 재장전: 뒤의 열여섯은 절반 세기
      const tg = randomEnemy();
      warn({
        x: tg ? tg.x : P.x + rnd(-W / 2, W / 2),
        y: tg ? tg.y : P.y + rnd(-H / 2, H / 2),
        r: 28 * P.area,
        t: 0.4 + i * 0.07 + (i < 16 ? 0 : 0.3),
        dmg: D * (i < 16 ? 2.2 : 1.1),
        friendly: 1,
        col: '#e0b048',
        fx: 'gold'
      });
    }
    G.coins += 10 + 5 * G.stage;
  }
const HUNTER_FUSE = [
  {
    id: 'f_packfire',
    a: 'shotgun',
    b: 'hound',
    job: 'hunter',
    n: '총성과 사냥개',
    cd: 5,
    d: '5초마다 산탄 열여섯 발과 사냥개 여섯 마리가 한꺼번에 사방으로 쏟아진다.',
    fx(P) {
      const D = FDMG();
      for (let i = 0; i < 16; i++) shoot(P.x, P.y - 4, (i / 16) * TAU, 240 * P.pspd, 'bead', D, 3, 0.9, 2);
      for (let i = 0; i < 6; i++)
        shoot(P.x, P.y - 4, (i / 6) * TAU + 0.3, 210 * P.pspd, 'coin', D * 1.2, 1, 1.6, 2.5, {bounces: 5});
    }
  },
  {
    id: 'f_deadfall',
    a: 'trap',
    b: 'gunstock',
    job: 'hunter',
    n: '함정 사냥',
    cd: 6,
    d: '6초마다 개머리판을 쿵 내리찍어 둘레를 크게 부수고, 덫밭 넷을 펼친다.',
    fx(P) {
      const D = FDMG();
      pulseRing(P.x, P.y, 80 * P.area, D * 1.8, '#c9a06a', 160);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + 0.4;
        zone({
          x: P.x + Math.cos(a) * 50,
          y: P.y + Math.sin(a) * 40,
          r: 26 * P.area,
          dmg: D * 0.35,
          tick: 0.35,
          life: 3,
          col: '#efe6d2',
          slow: 1,
          hold: 1,
          kind: 'rice'
        });
      }
    }
  }
];
TASKS.push(
  T('c_hunter', '현상금 벽보', '제5막 도달', 'maxStage', 5, {unlock: 'char:hunter'}, '사냥꾼 해금'),
  T('t_hunter', '사냥꾼 1차 전직', '사냥꾼으로 1차 전직', 'tier_hunter', 1, {unlock: 'w:gunstock'}, '개머리판 해금'),
  T('t5_hunter', '숲의 주인·전설이 되다', '사냥꾼으로 5차 전직', 'tier_hunter', 5, {coins: 150}, '실링 150')
);
MAXKEYS.add('tier_hunter');
