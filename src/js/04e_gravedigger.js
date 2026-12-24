/* ======================= v0.15 새 퇴마사 「묘지기」 =======================
   tools/port_gravedigger.py 가 만든 파일 — 손으로 고치지 말고 도구를 고쳐 다시 만든다.
   규칙·수치는 조선퇴마록 v22.8 「장수」 그대로(tests/unit/gravedigger.test.js), 이름·글·그림은 19세기 묘지에서 새로 지음.
   소재: 무덤 일꾼, 야경꾼, 도굴을 막던 묘지 파수, 영구 마차, 묘지 종(원자료 확인 여부는 LOG v0.15). */
Object.assign(HATS, {
  slouch: ['..........', '...HHHH...', 'hhhhhhhhhh'], // 챙이 처진 넓은 모자
  watchhat: ['...HHHH...', '...HHHH...', '.hhhhhhhh.'] // 야경꾼의 높은 모자
});
Object.assign(ITEMS, {
  shovel: [[11, 1, 'n'], [11, 2, 'n'], [11, 3, 'n'], [11, 4, 'n'], [11, 5, 'n'], [11, 6, 'n'], [11, 7, 'n'], [10, 8, 'x'], [11, 8, 'x'], [10, 9, 'x'], [11, 9, 'w'], [10, 10, 'x'], [11, 10, 'x']], // 삽
  gravelamp: [[10, 6, 'x'], [11, 6, 'x'], [10, 7, 'y'], [11, 7, 'y'], [10, 8, 'y'], [11, 8, 'w'], [10, 9, 'x'], [11, 9, 'x']] // 손등불
});
{
  const GRV_IR = {
    spade: ['nnn.....', '.nn.....', '...n....', '....n...', '.....xx.', '.....xwx', '....xxwx', '.....xx.'],
    lantern: ['x.......', '.x......', '..x.xx..', '...xxxx.', '...xyyx.', '...xywx.', '...xyyx.', '...xxxx.'],
    cofflid: ['...yy...', '..yooy..', '.yooooy.', '.yowwoy.', '.yooooy.', '..yooy..', '..yooy..', '...yy...'],
    oilcan: ['....rr..', '.xxxxr..', 'x.xx....', 'xrrrrx..', 'xryyrx..', 'xryyrx..', 'xrrrrx..', '.xxxx...'],
    leathercap: ['........', '..oooo..', '.oyyooo.', '.oooooo.', '.xxxxxx.', 'oooooooo', '.nn..nn.', '........'],
    gravebell: ['...nn...', '...yy...', '..yyyy..', '..ywyy..', '.yywyyy.', '.yyyyyy.', 'oooooooo', '...oo...'],
    hearsehorse: ['....r.x.', '....rxxx', '...xxxwx', '.xxxxx.x', 'xxxxxx..', 'x.xxxx..', '..x..x..', '..n..n..']
  };
  for (const k in GRV_IR) {
    IR[k] = GRV_IR[k];
    ICS[k] = mk(GRV_IR[k]);
    ICON[k] = big(ICS[k], 4);
  }
}
Object.assign(WD, {
  spade: {
    name: '삽',
    type: 'w',
    job: 'gravedigger',
    max: 5,
    evo: 'greatcoat',
    evoName: '무덤 파는 삽',
    evoDesc: '수천 번 무덤을 판 삽. 사방을 한꺼번에 후려친다.',
    desc: ['바라보는 쪽을 삽으로 크게 후려친다.', '피해 +20%', '뒤쪽도 함께 친다', '닿는 거리 +10%', '피해 +20%, 빨라짐'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const dmg = (w.evo ? 52 : L5(w, [18, 22, 24, 26, 32])) * P.might,
        rng = (w.evo ? 58 : L5(w, [34, 36, 36, 40, 42])) * P.area;
      const dirs = w.evo
        ? [0, Math.PI / 2, Math.PI, -Math.PI / 2]
        : w.lv >= 3
          ? [P.face > 0 ? 0 : Math.PI, P.face > 0 ? Math.PI : 0]
          : [P.face > 0 ? 0 : Math.PI];
      dirs.forEach((a, i) => slash(P.x, P.y, a, rng, dmg, 0.85, i * 0.08));
      w.t = (w.evo ? 0.9 : L5(w, [1.4, 1.3, 1.25, 1.15, 1.0])) * P.cd;
    }
  },
  lantern: {
    name: '사슬 등불',
    type: 'w',
    job: 'gravedigger',
    max: 5,
    evo: 'hearsehorse',
    evoName: '무쇠 사슬 등불',
    evoDesc: '무쇠 사슬에 매단 등불이 두 바퀴를 크게 돈다.',
    desc: ['사슬에 매단 등불을 한 바퀴 크게 휘둘러 둘레의 괴물을 모두 친다.', '피해 +20%', '범위 +10%', '빨라짐', '피해 +20%, 범위 +'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const dmg = (w.evo ? 44 : L5(w, [20, 24, 24, 24, 30])) * P.might,
        rng = (w.evo ? 66 : L5(w, [38, 38, 42, 42, 48])) * P.area;
      slash(P.x, P.y, 0, rng, dmg, Math.PI, 0, '#c9a06a');
      if (w.evo) slash(P.x, P.y, Math.PI, rng * 0.8, dmg, Math.PI, 0.15, '#c9a06a');
      w.t = (w.evo ? 1.6 : L5(w, [2.4, 2.3, 2.3, 2.0, 1.9])) * P.cd;
    }
  },
  cofflid: {
    name: '관 뚜껑',
    lvName: ['소나무 관 뚜껑', '느릅나무 관 뚜껑', '참나무 관 뚜껑', '놋쇠 테 관 뚜껑', '납 입힌 관 뚜껑'],
    type: 'w',
    job: 'gravedigger',
    max: 5,
    evo: 'leathercap',
    evoName: '쇠 관 뚜껑',
    evoDesc: '앞뒤로 쇠 관 뚜껑이 서서 괴물 탄을 되받아치고 몸으로 밀어붙인다.',
    desc: ['가는 방향 앞에 관 뚜껑을 세운다. 괴물 탄을 막고 닿는 괴물을 밀쳐 낸다.', '피해 +', '뚜껑 크기 +', '밀쳐 내는 힘 +', '피해 +, 크기 +'],
    upd(w, dt, P) {
      const n = w.evo ? 2 : 1,
        r = (w.evo ? 13 : L5(w, [8, 8, 10, 10, 12])) * P.area,
        dmg = (w.evo ? 20 : L5(w, [8, 10, 10, 12, 15])) * P.might,
        kb = w.evo ? 120 : L5(w, [60, 60, 60, 90, 90]);
      const a0 = Math.atan2(P.diry, P.dirx);
      w.shields = [];
      const dd = Math.max(14, r * 0.55 + 9);
      for (let i = 0; i < n; i++) {
        const a = a0 + i * Math.PI,
          x = P.x + Math.cos(a) * dd,
          y = P.y - 3 + Math.sin(a) * dd;
        w.shields.push([x, y, a, r]);
        for (const e of near(x, y, r, TMP).slice()) {
          if ((e.hc.dp || 0) < G.time) {
            e.hc.dp = G.time + 0.35;
            hurt(e, dmg, kb, P.x, P.y);
          }
        }
        for (const q of G.ebul) {
          if (q.life > 0 && (q.x - x) ** 2 + (q.y - y) ** 2 < (r + 3) ** 2) {
            q.life = 0;
            if (w.evo) shoot(x, y, Math.atan2(q.y - P.y, q.x - P.x), 220, 'ink', 30 * P.might, 3, 1, 3);
          }
        }
      }
    }
  },
  oilcan: {
    name: '등잔 기름통',
    type: 'w',
    job: 'gravedigger',
    lock: 1,
    max: 5,
    evo: 'gravebell',
    evoName: '기름통 네 개',
    evoDesc: '종소리에 맞춰 기름통 네 개가 한꺼번에 떨어져 크게 터진다.',
    desc: ['등잔 기름통을 던진다. 떨어진 뒤 잠시 후 크게 터진다.', '폭발 범위 +', '기름통 +1', '피해 +25%', '기름통 +1, 빨라짐'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = (w.evo ? 4 : L5(w, [1, 1, 2, 2, 3])) + P.amount,
        dmg = (w.evo ? 70 : L5(w, [34, 34, 34, 44, 44])) * P.might,
        br = (w.evo ? 44 : L5(w, [28, 32, 32, 34, 36])) * P.area;
      for (let i = 0; i < n; i++) {
        const tg = randomEnemy(140);
        const tx = tg ? tg.x + rnd(-8, 8) : P.x + rnd(-80, 80),
          ty = tg ? tg.y + rnd(-8, 8) : P.y + rnd(-60, 60);
        const a = Math.atan2(ty - P.y, tx - P.x);
        shoot(P.x, P.y, a, 140, 'bomb', dmg, 1, 9, 3, {tx, ty, br, fuse: -1});
      }
      w.t = (w.evo ? 2.4 : L5(w, [3.2, 3.1, 3.0, 2.9, 2.6])) * P.cd;
    }
  }
});
Object.assign(PD, {
  leathercap: {name: '가죽 모자', max: 5, job: 'gravedigger', desc: '방어 +1 · 최대 체력 +5'},
  gravebell: {name: '묘지 종', max: 5, job: 'gravedigger', desc: '공격력 +6% · 재사용 대기 −3%'},
  hearsehorse: {name: '마차 말', max: 5, job: 'gravedigger', desc: '이동 속도 +7% · 끌어오는 거리 +10%'}
});
STATS.armor.leathercap = 1;
STATS.maxHp.leathercap = 5;
STATS.might.gravebell = 0.06;
STATS.cd.gravebell = 0.03;
STATS.spd.hearsehorse = 0.07;
STATS.magnet.hearsehorse = 0.1;
Object.assign(WD, {
  upheave: {
    name: '흙더미 뒤집기',
    type: 'c',
    g: 'U',
    col: '#c8402c',
    max: 5,
    desc: ['삽으로 땅을 뒤집어 흙더미가 둥글게 퍼져 나가며 괴물을 밀쳐 낸다.', '피해 +', '범위 +', '빨라짐, 피해 +', '범위 +, 피해 +20%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      G.fx.push({
        t: 'wave',
        x: P.x,
        y: P.y,
        r: 6,
        maxR: L5(w, [90, 92, 104, 108, 122]) * P.area,
        dmg: L5(w, [26, 32, 36, 42, 52]) * P.might,
        hit: new Set(),
        life: 9,
        kb: 120
      });
      w.t = L5(w, [3.6, 3.4, 3.2, 2.8, 2.6]) * P.cd;
    }
  },
  tombstone: {
    name: '묘비 던지기',
    type: 'c',
    g: 'S',
    col: '#4a4552',
    max: 5,
    desc: ['무거운 묘비를 던져 떨어진 자리를 크게 부순다.', '묘비 +1', '피해 +', '폭발 범위 +', '묘비 +1, 피해 +'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = L5(w, [2, 3, 3, 3, 4]);
      for (let i = 0; i < n; i++) {
        const tg = randomEnemy();
        const a = tg ? Math.atan2(tg.y - P.y, tg.x - P.x) : rand() * TAU;
        shoot(P.x, P.y, a, 150, 'ball', L5(w, [50, 50, 64, 64, 80]) * P.might, 1, 1.4, 4, {
          br: L5(w, [30, 30, 30, 38, 38]) * P.area
        });
      }
      snd(70, 0.3, 'sawtooth', 0.05);
      w.t = 2.8 * P.cd;
    }
  },
  hearse: {
    name: '영구 마차',
    type: 'c',
    g: 'H',
    col: '#7a2018',
    max: 5,
    desc: ['관을 실은 영구 마차가 화면을 가로질러 달리며 앞을 막는 괴물을 모두 들이받는다.', '피해 +', '마차 +1', '빨라짐', '피해 +30%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      toast(_t('영구 마차'), 'big');
      const n = w.lv >= 3 ? 2 : 1,
        dmg = L5(w, [120, 150, 150, 150, 200]) * P.might;
      for (let i = 0; i < n; i++) {
        const dir = i % 2 ? -1 : 1,
          y = P.y + (n > 1 ? (i ? 24 : -24) : 0);
        G.movers.push({
          x: P.x - dir * (W / 2 + 40),
          y,
          vx: dir * 170,
          r: 18,
          dmg,
          hit: new Set(),
          life: (W + 80) / 170 + 0.3,
          dir,
          kind: 'ship'
        });
      }
      snd(60, 0.6, 'sawtooth', 0.06);
      w.t = L5(w, [14, 14, 14, 11, 11]) * P.cd;
    }
  },
  diggers: {
    name: '무덤 일꾼들',
    type: 'c',
    g: 'D',
    col: '#1a2b4a',
    max: 5,
    desc: ['삽을 든 무덤 일꾼들을 불러 함께 싸운다.', '일꾼 +1', '피해 +', '일꾼 +1', '일꾼 +1, 피해 +25%'],
    upd(w, dt, P) {
      summon(w, L5(w, [3, 4, 4, 5, 6]) + P.amount, L5(w, [24, 24, 30, 30, 38]) * P.might, 'navy', 125);
    }
  },
  tremor: {
    name: '땅울림',
    type: 'c',
    g: 'Q',
    col: '#e0b048',
    max: 5,
    desc: ['땅을 세 번 내리쳐 묘지 전체를 울린다. 울림에 맞은 괴물은 잠시 굳는다.', '피해 +', '범위 +', '빨라짐', '피해 +30%'],
    upd(w, dt, P) {
      if (w.wq > 0) {
        w.wt -= dt;
        if (w.wt <= 0) {
          w.wq--;
          w.wt = 0.35;
          G.fx.push({
            t: 'wave',
            x: P.x,
            y: P.y,
            r: 6,
            maxR: L5(w, [130, 130, 150, 150, 150]) * P.area,
            dmg: L5(w, [60, 72, 72, 72, 96]) * P.might,
            hit: new Set(),
            life: 9,
            kb: 150,
            frz: 1,
            col: '#e0b048'
          });
          G.shake = Math.max(G.shake, 3);
          snd(60, 0.25, 'sawtooth', 0.05);
        }
      }
      w.t -= dt;
      if (w.t > 0) return;
      w.wq = 3;
      w.wt = 0;
      w.t = L5(w, [10, 10, 10, 8, 8]) * P.cd;
    }
  },
  roundfire: {
    name: '사방 사격',
    type: 'c',
    g: 'M',
    col: '#b0702e',
    max: 5,
    desc: ['사방으로 납탄을 쏟아 낸다.', '납탄 +2', '피해 +', '납탄 +4, 빨라짐', '납탄 +4, 피해 +20%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      volley(L5(w, [12, 14, 14, 18, 22]) + P.amount * 2, L5(w, [14, 15, 18, 20, 24]) * P.might, 3);
      w.t = L5(w, [3, 2.9, 2.8, 2.4, 2.1]) * P.cd;
    }
  },
  leadrain: {
    name: '납탄 비',
    type: 'c',
    g: 'L',
    col: '#4a3a30',
    max: 5,
    desc: ['하늘을 향해 쏜 납탄이 괴물 무리 위로 비처럼 쏟아진다.', '범위 +', '비 +1', '피해 +', '비 +1, 피해 +'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = L5(w, [1, 1, 2, 2, 3]);
      for (let i = 0; i < n; i++) {
        const tg = randomEnemy();
        zone({
          x: tg ? tg.x : P.x + rnd(-60, 60),
          y: tg ? tg.y : P.y + rnd(-40, 40),
          r: L5(w, [26, 32, 32, 32, 36]) * P.area,
          dmg: L5(w, [10, 10, 10, 14, 16]) * P.might,
          tick: 0.25,
          life: 2.5 * P.dur,
          col: '#c9a06a',
          kind: 'arrows'
        });
      }
      w.t = 3.0 * P.cd;
    }
  },
  longshot: {
    name: '숨 멈춘 한 발',
    type: 'c',
    g: 'O',
    col: '#c8402c',
    max: 5,
    desc: ['숨을 멈추고 쏜 한 발이 화면 끝까지 일직선으로 꿰뚫는다.', '피해 +', '굵기 +', '빨라짐', '한 번에 두 발'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const tg = nearest(P.x, P.y, 300);
      const a = tg ? Math.atan2(tg.y - P.y, tg.x - P.x) : Math.atan2(P.diry, P.dirx),
        len = Math.hypot(W, H),
        dmg = L5(w, [90, 120, 120, 120, 150]) * P.might,
        wd = L5(w, [10, 10, 16, 16, 16]) * P.area;
      beam(P.x, P.y - 3, a, len, wd, dmg, '#ffe3a0');
      if (w.lv >= 5) beam(P.x, P.y - 3, a + Math.PI, len, wd, dmg, '#ffe3a0');
      snd(1400, 0.2, 'square', 0.04);
      w.t = L5(w, [5, 5, 5, 4, 4]) * P.cd;
    }
  },
  tripleshot: {
    name: '세 번 연달아 쏘기',
    type: 'c',
    g: 'Y',
    col: '#1d4d42',
    max: 5,
    desc: ['장전해 둔 총을 바꿔 쥐며 세 번 연달아 넓게 쏘아 댄다.', '납탄 +2', '피해 +', '빨라짐', '납탄 +3, 피해 +'],
    upd(w, dt, P) {
      if (w.vq > 0) {
        w.vt -= dt;
        if (w.vt <= 0) {
          w.vq--;
          w.vt = 0.15;
          const tg = nearest(P.x, P.y, 260),
            a = tg ? Math.atan2(tg.y - P.y, tg.x - P.x) : Math.atan2(P.diry, P.dirx),
            n = L5(w, [5, 7, 7, 7, 10]);
          for (let i = 0; i < n; i++)
            shoot(
              P.x,
              P.y,
              a + (i - (n - 1) / 2) * 0.09,
              340,
              'arrow',
              L5(w, [16, 16, 20, 20, 24]) * P.might,
              4,
              0.8,
              2
            );
          snd(1100, 0.04, 'square', 0.02);
        }
      }
      w.t -= dt;
      if (w.t > 0) return;
      w.vq = 3;
      w.vt = 0;
      w.t = L5(w, [2.2, 2.2, 2.2, 1.8, 1.8]) * P.cd;
    }
  },
  flares: {
    name: '불꽃 신호탄',
    type: 'c',
    g: 'Z',
    col: '#e0b048',
    max: 5,
    desc: ['하늘 높이 쏘아 올린 신호탄이 불덩이로 떨어져 괴물 무리를 터뜨린다.', '신호탄 +2', '피해 +', '빨라짐', '신호탄 +4, 피해 +25%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = L5(w, [10, 12, 12, 12, 16]),
        dmg = L5(w, [90, 90, 110, 110, 140]) * P.might;
      for (let i = 0; i < n; i++) {
        const tg = randomEnemy();
        warn({
          x: tg ? tg.x : P.x + rnd(-W / 2, W / 2),
          y: tg ? tg.y : P.y + rnd(-H / 2, H / 2),
          r: 18 * P.area,
          t: 0.6 + i * 0.05,
          dmg,
          friendly: 1,
          col: '#ffe3a0'
        });
      }
      w.t = L5(w, [8, 8, 8, 6.5, 6.5]) * P.cd;
    }
  }
});
CHARS.gravedigger = {
    name: '묘지기',
    seal: 'G',
    start: 'spade',
    trait: '최대 체력 +30 · 방어 +1',
    desc: '밤마다 무덤을 지키는 사람. 바라보는 쪽을 삽으로 크게 후려친다.',
    base: B => {
      B.maxHp = 130;
      B.armor = 1;
      B.spd = 0.95;
    },
    look: lk('slouch', '#4a4038', {H: '#2a2420', h: '#1a1418', T: '#8a7a5a', L: '#3a3028', item: 'shovel'}),
    branches: [
      {
        name: '묘지의 길',
        tiers: [
          {
            name: '무덤 일꾼',
            skill: 'upheave',
            bonus: '방어 +2 · 최대 체력 +30',
            apply: B => {
              B.armor += 2;
              B.maxHp += 30;
            },
            look: lk('kerchief', '#6a5a4a', {H: '#7a2018', T: '#c9b088', item: 'shovel'})
          },
          {
            name: '수석 묘지기',
            skill: 'tombstone',
            bonus: '공격력 +10%',
            apply: B => {
              B.might += 0.1;
            },
            look: lk('slouch', '#2f3a4a', {H: '#1a1a22', h: '#8a8494', T: '#c9b088', item: 'shovel'})
          },
          {
            name: '묘지 관리인',
            skill: 'hearse',
            bonus: '최대 체력 +50',
            apply: B => {
              B.maxHp += 50;
            },
            look: lk('tophat', '#1a1418', {H: '#1a1418', h: '#8a8494', T: '#efe6d2', item: 'shovel'})
          },
          {
            name: '납골당지기',
            skill: 'diggers',
            bonus: '방어 +2',
            apply: B => {
              B.armor += 2;
            },
            look: lk('hood', '#2a2a38', {H: '#1a1a22', T: '#8a8494', C: '#4a4552', item: 'gravelamp'})
          },
          {
            name: '망자의 벗',
            skill: 'tremor',
            bonus: '공격력 +20% · 최대 체력 +60',
            apply: B => {
              B.might += 0.2;
              B.maxHp += 60;
            },
            look: lk('slouch', '#1a1418', {H: '#efe6d2', h: '#8a8494', T: '#9ad0ff', L: '#9ad0ff', C: '#2a2a38', item: 'gravelamp', aura: '#9ad0ff'})
          }
        ]
      },
      {
        name: '파수의 길',
        tiers: [
          {
            name: '야경꾼',
            skill: 'roundfire',
            bonus: '재사용 대기 −10%',
            apply: B => {
              B.cd *= 0.9;
            },
            look: lk('watchhat', '#3a3a30', {H: '#4a3a30', h: '#c9a06a', T: '#c9b088', item: 'gravelamp'})
          },
          {
            name: '묘지 파수꾼',
            skill: 'leadrain',
            bonus: '투사체 +1',
            apply: B => {
              B.amount += 1;
            },
            look: lk('watchhat', '#2f4a3a', {H: '#2a2420', h: '#e0b048', T: '#c9a06a', item: 'gun'})
          },
          {
            name: '도굴꾼 잡이',
            skill: 'longshot',
            bonus: '치명타 +10%',
            apply: B => {
              B.crit += 0.1;
            },
            look: lk('bowler', '#4a2a2a', {H: '#1a1418', T: '#c23b2a', item: 'gun'})
          },
          {
            name: '야경대장',
            skill: 'tripleshot',
            bonus: '재사용 대기 −8%',
            apply: B => {
              B.cd *= 0.92;
            },
            look: lk('watchhat', '#1a2b4a', {H: '#1a2238', h: '#e0b048', T: '#e0b048', C: '#c23b2a', item: 'gun'})
          },
          {
            name: '밤의 문지기',
            skill: 'flares',
            bonus: '치명 피해 +40%',
            apply: B => {
              B.critDmg += 0.4;
            },
            look: lk('watchhat', '#efe6d2', {H: '#e8e4d8', h: '#e0b048', T: '#e0b048', C: '#4a4552', item: 'gun', aura: '#ffe3a0'})
          }
        ]
      }
    ]
  };
ULT.gravedigger = {n: '장례 행렬', g: 'V', d: '24초마다 영구 마차 세 대가 화면을 가로지르며 들이받는다.'};
function graveUlt(P, D) {
    const n = psBig() ? 5 : 3;
    for (let i = 0; i < n; i++) {
      const dir = i % 2 ? -1 : 1,
        y = P.y + (i - (n - 1) / 2) * 40;
      G.movers.push({
        x: P.x - dir * (W / 2 + 40),
        y,
        vx: dir * 190,
        r: 20,
        dmg: D * 2.5,
        hit: new Set(),
        life: (W + 80) / 190 + 0.3,
        dir,
        kind: 'ship'
      });
    }
    snd(60, 0.6, 'sawtooth', 0.06);
  }
const GRAVE_FUSE = [
  {
    id: 'f_spadechain',
    a: 'spade',
    b: 'lantern',
    job: 'gravedigger',
    n: '삽과 등불',
    cd: 4,
    d: '4초마다 삽과 사슬 등불로 몸 둘레를 두 번 크게 휘두른다.',
    fx(P) {
      const D = FDMG() * 2,
        R0 = 64 * P.area;
      slash(P.x, P.y, 0, R0, D, Math.PI, 0, '#efe6d2');
      qpush({t: 0.15, f: () => slash(P.x, P.y, Math.PI, R0, D, Math.PI, 0, '#e0b048')});
    }
  },
  {
    id: 'f_lidfire',
    a: 'cofflid',
    b: 'oilcan',
    job: 'gravedigger',
    n: '불타는 관',
    cd: 6,
    d: '6초마다 관 뚜껑 둘레 네 곳에서 기름통이 터진다.',
    fx(P) {
      const D = FDMG() * 1.8;
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + G.time;
        bolt(P.x + Math.cos(a) * 50 * P.area, P.y + Math.sin(a) * 40 * P.area, 22, D);
      }
    }
  }
];
TASKS.push(
  T('c_gravedigger', '녹슨 묘지 열쇠', '제7막 도달', 'maxStage', 7, {unlock: 'char:gravedigger'}, '묘지기 해금'),
  T('t_gravedigger', '묘지기 1차 전직', '묘지기로 1차 전직', 'tier_gravedigger', 1, {unlock: 'w:oilcan'}, '등잔 기름통 해금'),
  T('t5_gravedigger', '망자의 벗·문지기가 되다', '묘지기로 5차 전직', 'tier_gravedigger', 5, {coins: 150}, '실링 150')
);
MAXKEYS.add('tier_gravedigger');
