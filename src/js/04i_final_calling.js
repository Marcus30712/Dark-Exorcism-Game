/* ======================= v0.52 마지막 전직 =======================
   5차 전직을 마친 퇴마사가 레벨 70에 19세기에 실제로 살았던 사람의 이름을 잇는다. 설계: docs/superpowers/specs/2026-12-24-final-calling-design.md
   이 파일은 규칙만: 기술 열둘(WD)과 갈래의 여섯째 칸 {name, skill, bonus, apply, look, who 소개 한 줄, src 출처 주소들}.
   기술의 동작과 숫자는 조선퇴마록 6차 기술의 5단계 그대로다(tests/unit/final_skills.test.js가 코드까지 견준다).
   둘만 다르다(v0.53, 사용자 승인): 「칼의 물결」의 5단계 피해 140 → 560(새 기술 가운데 피해 비중이 가장 낮았다),
   「공중의 은화」의 5단계 피해 195 → 165(전체 피해의 30%를 넘는 판이 있었다).
   그림: 사람과 아이콘 04j_final_people.js · 효과 13e_final_looks.js(FLK.*, 그림만 그린다).
   실존 인물은 이 열두 사람에게만 쓴다. 소개 글은 설계서의 표에 있는 것만 적는다. */
const FINAL_LV = 70;
/* 5차를 마쳤고 레벨 70 이상이면 전직을 대기열에 한 번. 레벨이 오를 때와 전직을 마칠 때 부른다 */
function queueFinal() {
  const P = G.P;
  if (P.tier === 5 && P.lvl >= FINAL_LV && tierMax(G.cid, P.branch) > 5 && !G.queue.includes('adv')) G.queue.push('adv');
}
/* 화면 안 괴물 가운데 둘레 r 안에 다른 괴물이 가장 많은 자리 */
function flDense(r) {
  let best = null,
    bn = -1;
  const vs = G.enemies.filter(e => !e.dead && !e.prop && !e.inv && inView(e));
  for (const e of vs) {
    let n = 0;
    for (const o of vs) if ((o.x - e.x) ** 2 + (o.y - e.y) ** 2 < r * r) n++;
    if (n > bn) {
      bn = n;
      best = e;
    }
  }
  return best;
}
/* 화면 안에서 체력이 많은 괴물 n마리 */
function flStrong(n, noBoss) {
  return G.enemies
    .filter(e => !e.dead && !e.prop && !e.inv && inView(e) && !(noBoss && e.boss))
    .sort((a, c) => c.hp - a.hp)
    .slice(0, n);
}
/* 기술은 늘 5단계로 받는다(P.tier가 6이 되는 전직). 표의 1~4단계 값은 조선판과 견주려고 그대로 둔다. 설명은 완성된 기술 한 줄 */
Object.assign(WD, {
  /* ---- 교수 ---- */
  stormcage: {
    name: '번개 새장',
    type: 'c',
    g: 'M',
    col: '#4a5a9a',
    max: 5,
    desc: ['괴물이 가장 많이 몰린 곳에 번개가 흐르는 쇠 새장 셋이 이어 떨어진다. 갇힌 괴물은 잠깐 굳는다. 보스는 굳지 않는다.'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = L5(w, [1, 2, 2, 2, 3]),
        r = L5(w, [34, 38, 42, 42, 46]) * P.area,
        dmg = L5(w, [70, 80, 100, 120, 140]) * P.might;
      const tg0 = flDense(40) || nearest(P.x, P.y, 200);
      for (let i = 0; i < n; i++) {
        const tg = tg0;
        const x = tg ? tg.x + rnd(-8, 8) : P.x + rnd(-60, 60),
          y = tg ? tg.y + rnd(-6, 6) : P.y + rnd(-40, 40);
        FLK.cage(x, y, r, 0.6 + i * 0.25);
        warn({
          x,
          y,
          r,
          t: 0.6 + i * 0.25,
          dmg,
          friendly: 1,
          col: '#8fb8ff',
          on: z => {
            for (const e of near(z.x, z.y, z.r, TMP2)) if (!e.boss && !e.dead) e.frz = Math.max(e.frz, 0.6);
            particle(z.x, z.y, '#c8dcff', 10, 70, 0.5);
          }
        });
      }
      w.t = L5(w, [6, 6, 5.5, 5, 5]) * P.cd;
    }
  },
  informers: {
    name: '밀정',
    type: 'c',
    g: 'V',
    col: '#4a5a44',
    max: 5,
    desc: ['변장한 밀정 다섯이 화면에서 가장 센 괴물들을 묶어 두었다가 크게 친다. 보스는 묶이지 않는 대신 받는 피해가 늘어난다.'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = L5(w, [3, 4, 4, 4, 5]),
        hold = L5(w, [2, 2, 2.5, 2.5, 2.5]),
        dmg = L5(w, [144, 162, 180, 225, 288]) * P.might;
      for (const e of flStrong(n, false)) {
        FLK.spy(e, e.boss ? 0.9 : hold);
        if (e.boss) {
          e.mark = G.time + 4;
          hurt(e, dmg * 0.5, 0);
          continue;
        }
        e.frz = Math.max(e.frz, hold);
        qpush({
          t: hold,
          f: () => {
            if (!e.dead) {
              hurt(e, dmg, 0);
              FLK.strike(e.x, e.y);
            }
          }
        });
      }
      w.t = L5(w, [5, 5, 4.5, 4.5, 4]) * P.cd;
    }
  },
  /* ---- 의사 ---- */
  carbolic: {
    name: '석탄산 분무',
    type: 'c',
    g: 'L',
    col: '#3a7a74',
    max: 5,
    desc: ['소독 안개가 몸 둘레를 감싼다. 안개 속 괴물은 느려지며 다치고, 퇴마사는 조금씩 회복한다.'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const r = L5(w, [40, 48, 48, 52, 56]) * P.area,
        dmg = L5(w, [18, 22, 22, 29, 36]) * P.might,
        hv = L5(w, [1.5, 1.5, 2.2, 2.2, 3]);
      for (const e of near(P.x, P.y, r, TMP2).slice()) {
        if (e.dead) continue;
        if (!e.boss) e.slow = Math.max(e.slow || 0, L5(w, [0.8, 0.8, 0.8, 1.2, 1.2]));
        hurt(e, dmg, 0);
      }
      heal(hv);
      FLK.mist(r, 1 * P.cd);
      w.t = 1 * P.cd;
    }
  },
  arsenicmirror: {
    name: '비소 거울',
    type: 'c',
    g: 'O',
    col: '#5a6a62',
    max: 5,
    desc: ['가장 튼튼한 괴물 셋의 몸에서 3초 동안 독을 드러낸다. 다 드러나면 거울처럼 깨지며 둘레로 터진다.'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = L5(w, [1, 1, 2, 2, 3]),
        tk = L5(w, [14, 18, 18, 20, 26]) * P.might,
        bd = L5(w, [50, 60, 60, 72, 90]) * P.might,
        r = L5(w, [26, 26, 26, 34, 36]) * P.area;
      for (const e of flStrong(n, false)) {
        FLK.tube(e, 3.05);
        for (let i = 1; i <= 6; i++)
          qpush({
            t: i * 0.5,
            f: () => {
              if (!e.dead) {
                hurt(e, tk, 0);
                particle(e.x, e.y - 4, '#a8d8a0', 2, 30, 0.3);
              }
            }
          });
        qpush({
          t: 3.05,
          f: () => {
            const x = e.x,
              y = e.y;
            aoe(x, y, r, bd, 30);
            FLK.shatter(x, y, r);
            particle(x, y, '#c8d0dc', 10, 70, 0.4);
          }
        });
      }
      w.t = L5(w, [4, 4, 4, 3.6, 3.4]) * P.cd;
    }
  },
  /* ---- 사냥꾼 ---- */
  skycoin: {
    name: '공중의 은화',
    type: 'c',
    g: 'A',
    col: '#8a6a2a',
    max: 5,
    desc: ['은화가 머리 위로 조금씩 떠오른다. 실링을 주우면 더 빨리 오른다. 다 오르면 쏘아 맞혀 둘레를 금빛으로 터뜨린다.'],
    upd(w, dt, P) {
      if (w.c0 === undefined) w.c0 = G.coins;
      const got = Math.max(0, G.coins - w.c0);
      w.c0 = G.coins;
      w.fill = (w.fill || 0) + got * L5(w, [1, 1.3, 1.3, 1.3, 1.6]) + dt * L5(w, [3.2, 3.8, 3.8, 3.8, 4.6]);
      if (w.fill < 30) return;
      w.fill = 0;
      w.pops = (w.pops || 0) + 1;
      const R0 = L5(w, [70, 70, 70, 90, 96]) * P.area,
        dmg = L5(w, [120, 120, 150, 150, 165]) * P.might;
      pulseRing(P.x, P.y, R0, dmg, '#e0b048', 30);
      FLK.coinshot(P.x, P.y, R0);
    }
  },
  posse: {
    name: '추격대',
    type: 'c',
    g: 'R',
    col: '#6a4a2a',
    max: 5,
    desc: ['말 탄 동료 다섯이 따라다니며 싸운다. 체력이 얼마 남지 않았을 때 괴물이 붙으면 말에 태워 빠져나온다(15초마다).'],
    upd(w, dt, P) {
      summon(w, Math.min(8, L5(w, [2, 3, 3, 4, 5]) + P.amount), L5(w, [16, 16, 20, 20, 26]) * P.might, 'posse', 120);
      w.esc = (w.esc || 0) - dt;
      if (w.esc > 0 || P.hp > P.maxHp * 0.25 || G.pull) return;
      const e = nearest(P.x, P.y, 60);
      if (!e) return; // 가까운 괴물이 있을 때만, 보스가 끌어당기는 동안은 안 함
      const a = Math.atan2(P.y - e.y, P.x - e.x),
        d = L5(w, [50, 50, 50, 70, 70]);
      FLK.gallop(P.x, P.y, a, d);
      P.x += Math.cos(a) * d;
      P.y += Math.sin(a) * d * 0.8;
      pushOut(P, 5);
      P.iframe = Math.max(P.iframe || 0, 0.8);
      particle(P.x, P.y, '#c9a06a', 10, 60, 0.4);
      toast(_t('말에 올라 몸을 피한다'));
      w.esc = 15;
    }
  },
  /* ---- 묘지기 ---- */
  sinkhole: {
    name: '꺼지는 땅',
    type: 'c',
    g: 'W',
    col: '#5a4a34',
    max: 5,
    desc: ['괴물이 몰린 땅 세 곳이 꺼진다. 둘레의 괴물을 구덩이 가운데로 끌어당기며 친다. 보스는 끌려오지 않는다.'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = L5(w, [1, 1, 2, 2, 3]),
        r = L5(w, [30, 30, 30, 36, 38]) * P.area,
        dmg = L5(w, [9, 12, 12, 14, 18]) * P.might,
        life = L5(w, [3, 3, 3, 3.5, 3.5]) * P.dur;
      for (let i = 0; i < n; i++) {
        const tg = i === 0 ? flDense(40) : randomEnemy();
        const x = tg ? tg.x : P.x + rnd(-70, 70),
          y = tg ? tg.y : P.y + rnd(-50, 50);
        zone({x, y, r, dmg, life, col: '#a8804a', vtx: 1, vtxK: L5(w, [1, 1, 1, 1.4, 1.7])});
      }
      w.t = L5(w, [6, 6, 5.5, 5.5, 5]) * P.cd;
    }
  },
  vigildogs: {
    name: '보비의 밤샘',
    type: 'c',
    g: 'B',
    col: '#3a4a6a',
    max: 5,
    desc: ['털북숭이 개 넷이 곁을 지키며 싸운다. 때때로 야경꾼의 등불이 두 번 어둠을 꿰뚫는다.'],
    upd(w, dt, P) {
      summon(w, Math.min(8, L5(w, [2, 3, 3, 4, 4]) + P.amount), L5(w, [20, 20, 24, 24, 30]) * P.might, 'vigildogs', 140);
      w.t -= dt;
      if (w.t > 0) return;
      const tg = nearest(P.x, P.y, 220),
        a = tg ? Math.atan2(tg.y - P.y, tg.x - P.x) : P.face < 0 ? Math.PI : 0,
        k = w.lv >= 5 ? 2 : 1,
        dmg = L5(w, [60, 60, 80, 80, 104]) * P.might;
      for (let i = 0; i < k; i++)
        qpush({
          t: i * 0.35,
          f: () => {
            beam(P.x, P.y - 3, a + i * 0.3, 170, 14 * P.area, dmg, '#ffd27a');
            FLK.watchman(P.x, P.y, a + i * 0.3, 170);
          }
        });
      w.t = L5(w, [8, 8, 7, 7, 6.5]) * P.cd;
    }
  },
  /* ---- 사진사 ---- */
  skybelow: {
    name: '하늘과 지하',
    type: 'c',
    g: 'N',
    col: '#8a4a3a',
    max: 5,
    desc: ['하늘 사진은 빛 다섯 줄기로 치고, 지하 사진은 화면의 괴물을 모두 느리게 하며 조금 친다. 이따금 둘 다 찍힌다.'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const pDg = L5(w, [0.2, 0.2, 0.3, 0.3, 0.4]),
        r = rand(),
        k = r < pDg ? 'both' : r < pDg + (1 - pDg) / 2 ? 'sky' : 'under',
        dmg = L5(w, [40, 55, 55, 70, 90]) * P.might;
      w.last = k;
      FLK.photo(k);
      if (k !== 'under')
        for (let i = 0; i < 5; i++) {
          const tg = randomEnemy();
          warn({
            x: tg ? tg.x : P.x + rnd(-80, 80),
            y: tg ? tg.y : P.y + rnd(-60, 60),
            r: 24 * P.area,
            t: 0.4 + i * 0.08,
            dmg,
            friendly: 1,
            col: '#ffe08a',
            fx: 'gold'
          });
        }
      if (k !== 'sky')
        for (const e of G.enemies)
          if (!e.dead && !e.prop && inView(e)) {
            if (!e.boss) e.slow = Math.max(e.slow || 0, 2.5);
            hurt(e, dmg * 0.3, 0);
          }
      w.t = L5(w, [5, 5, 5, 4.5, 4.5]) * P.cd;
    }
  },
  photogun: {
    name: '사진 총',
    type: 'c',
    g: 'E',
    col: '#3a5a7a',
    max: 5,
    desc: ['보스가 노리는 자리와 괴물 탄이 몰린 곳 일곱 군데를 먼저 찍는다. 찍힌 탄은 사라지고 괴물은 다친다.'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = L5(w, [3, 4, 4, 5, 7]),
        r = L5(w, [20, 20, 26, 26, 28]) * P.area,
        dmg = L5(w, [30, 30, 30, 40, 52]) * P.might,
        pts = [];
      const lt = i => 0.3 + i * 0.06; // 찍히는 때. 움직이는 탄은 그때 있을 자리를 노린다
      for (const z of G.warns) if (!z.friendly && pts.length < n) pts.push([z.x, z.y]);
      const qs = G.ebul.filter(q => q.life > 0 && Math.abs(q.x - P.x) < W / 2 && Math.abs(q.y - P.y) < H / 2);
      for (let i = 0; i < qs.length && pts.length < n; i += Math.max(1, Math.floor(qs.length / n))) {
        const q = qs[i],
          t = lt(pts.length);
        pts.push([q.x + (q.vx || 0) * t, q.y + (q.vy || 0) * t]);
      }
      while (pts.length < n) {
        const tg = randomEnemy();
        pts.push(tg ? [tg.x, tg.y] : [P.x + rnd(-80, 80), P.y + rnd(-60, 60)]);
      }
      FLK.aim(pts, r, lt);
      pts.forEach(([x, y], i) =>
        warn({
          x,
          y,
          r,
          t: lt(i),
          dmg,
          friendly: 1,
          col: '#8fd3ff',
          on: z => {
            for (const q of G.ebul)
              if (q.life > 0 && (q.x - z.x) ** 2 + (q.y - z.y) ** 2 < (z.r * 1.3) ** 2) q.life = 0;
          }
        })
      );
      w.t = L5(w, [4, 4, 4, 3.6, 3.4]) * P.cd;
    }
  },
  /* ---- 곡마단 곡예사 ---- */
  tightrope: {
    name: '나이아가라 외줄',
    type: 'c',
    g: 'C',
    col: '#2a6a8a',
    max: 5,
    desc: ['외줄 아래에서 물결 고리 셋이 크게 퍼지며 괴물을 밀어내고 친다. 보스는 밀리지 않는다.'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const k = L5(w, [1, 1, 2, 2, 3]),
        R0 = L5(w, [60, 60, 60, 72, 78]) * P.area,
        dmg = L5(w, [20, 26, 26, 32, 40]) * P.might,
        kb = L5(w, [50, 50, 50, 80, 80]);
      FLK.rope(R0, k * 0.45 + 0.35);
      for (let i = 0; i < k; i++)
        qpush({
          t: i * 0.45,
          f: () => {
            pulseRing(P.x, P.y, R0, dmg, '#9ad0e0', kb);
            FLK.spray(P.x, P.y, R0);
          }
        });
      w.t = L5(w, [4.5, 4.5, 4.5, 4, 4]) * P.cd;
    }
  },
  knifetide: {
    name: '칼의 물결',
    type: 'c',
    g: 'S',
    col: '#8a3a2a',
    max: 5,
    desc: ['저글링하던 칼과 놋쇠 공이 앞으로 휩쓸고 지나간다. 엘리트와 보스처럼 강한 괴물은 두 배 넘는 힘으로 친다.'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const a = Math.atan2(P.diry || 0, P.dirx || 1),
        len = 190,
        wd = L5(w, [18, 18, 24, 24, 30]) * P.area,
        dmg = L5(w, [72, 94, 94, 108, 560]) * P.might,
        xm = L5(w, [1.6, 1.6, 1.6, 2.1, 2.1]);
      const x0 = P.x,
        y0 = P.y - 3,
        ex = x0 + Math.cos(a) * len,
        ey = y0 + Math.sin(a) * len;
      for (const e of G.enemies.slice()) {
        if (e.dead || e.inv) continue;
        if (segDist(e.x, e.y, x0, y0, ex, ey) < wd / 2 + e.r) hurt(e, dmg * (e.boss || e.elite ? xm : 1), 30, x0, y0);
      }
      FLK.knives(x0, y0, a, len, wd);
      w.t = L5(w, [5, 5, 4.6, 4.6, 4.2]) * P.cd;
    }
  }
});
/* 늘 켜져 있는 기술(떠오르는 은화·동료)은 각성에서 극의만 나온다(연환·신속은 효과가 없어서) */
AWK_STATIC.add('skycoin');
AWK_STATIC.add('posse');
/* ---- 갈래의 여섯째 칸 ---- look: fl = 04j의 그림 이름표, A = 소매 색, sk = 살빛 */
{
  const last = (cid, i, t) => {
    t.look = {b: cid, n: 6, ...t.look};
    CHARS[cid].branches[i].tiers.push(t);
  };
  last('professor', 0, {
    name: '마이클 패러데이',
    skill: 'stormcage',
    bonus: '공격력 +25% · 재사용 −10%',
    apply: B => {
      B.might += 0.25;
      B.cd *= 0.9;
    },
    look: {fl: 'faraday', A: '#454a68', sk: '#ecc4a0'},
    who: '전자기 유도를 밝힌 왕립연구소의 교수. 1853년에는 저절로 돈다던 강신술 탁자를 실험해, 손이 저도 모르게 민 것임을 보였다.',
    src: ['https://www.rigb.org/node/2696', 'https://epsilon.ac.uk/view/faraday/letters/Faraday2691']
  });
  last('professor', 1, {
    name: '외젠 비도크',
    skill: 'informers',
    bonus: '이동 속도 +15% · 최대 체력 +40',
    apply: B => {
      B.spd += 0.15;
      B.maxHp += 40;
    },
    look: {fl: 'vidocq', A: '#4a6a52', sk: '#e8b890'},
    who: '감옥을 드나들다 경찰의 눈이 되어 파리의 수사대를 처음 이끌었고, 1833년 첫 사설 탐정 사무소를 열었다.',
    src: ['https://publicdomainreview.org/essay/eugene-francois-vidocq-and-the-birth-of-the-detective/']
  });
  last('doctor', 0, {
    name: '조지프 리스터',
    skill: 'carbolic',
    bonus: '최대 체력 +50 · 회복량 +20%',
    apply: B => {
      B.maxHp += 50;
      B.healM += 0.2;
    },
    look: {fl: 'lister', A: '#56688e', sk: '#efc3a0'},
    who: '석탄산으로 상처가 곪는 것을 막는 소독 수술을 연 외과의. 빅토리아 여왕의 종기도 이 방법으로 고쳤다.',
    src: ['https://archiveandlibrary.rcsed.ac.uk/surgeon/3770446-joseph-lister']
  });
  last('doctor', 1, {
    name: '마티외 오르필라',
    skill: 'arsenicmirror',
    bonus: '공격력 +20% · 범위 +10%',
    apply: B => {
      B.might += 0.2;
      B.area += 0.1;
    },
    look: {fl: 'orfila', A: '#a8323e', sk: '#e8bc98'},
    who: '독물학의 창시자로 꼽히는 파리의 의사. 1840년 라파르주 사건에서 몸에 남은 비소를 찾아냈다.',
    src: ['https://www.nlm.nih.gov/exhibition/visibleproofs/galleries/cases/orfila.html']
  });
  last('hunter', 0, {
    name: '애니 오클리',
    skill: 'skycoin',
    bonus: '공격력 +20% · 끌어오는 거리 +30%',
    apply: B => {
      B.might += 0.2;
      B.magnet += 0.3;
    },
    look: {fl: 'oakley', A: '#b87e48', sk: '#efc4a2'},
    who: '오하이오의 숲에서 사냥해 식구를 먹여 살린 명사수. 1887년 빅토리아 여왕의 즉위 50년 잔치에서 솜씨를 보였다.',
    src: ['https://centerofthewest.org/explore/buffalo-bill/research/annie-oakley/']
  });
  last('hunter', 1, {
    name: '배스 리브스',
    skill: 'posse',
    bonus: '최대 체력 +60 · 이동 속도 +10%',
    apply: B => {
      B.maxHp += 60;
      B.spd += 0.1;
    },
    look: {fl: 'reeves', A: '#6e573c', sk: '#8a5838'},
    who: '노예로 태어나 자유를 얻은 뒤, 1875년부터 서른두 해 동안 연방 보안관보로 일했다.',
    src: ['https://www.nps.gov/fosm/learn/historyculture/bass_reeves.htm']
  });
  last('gravedigger', 0, {
    name: '조지 워커',
    skill: 'sinkhole',
    bonus: '공격력 +20% · 범위 +15%',
    apply: B => {
      B.might += 0.2;
      B.area += 0.15;
    },
    look: {fl: 'walker', A: '#50506a', sk: '#e0b896'},
    who: '넘치던 런던 도심의 묘지를 책으로 알려 장례 개혁을 이끈 의사. 사람들은 그를 「묘지 워커」라 불렀다.',
    src: ['https://en.wikisource.org/wiki/Dictionary_of_National_Biography,_1885-1900/Walker,_George_Alfred']
  });
  last('gravedigger', 1, {
    name: '존 그레이와 보비',
    skill: 'vigildogs',
    bonus: '투사체 +1 · 이동 속도 +10%',
    apply: B => {
      B.amount += 1;
      B.spd += 0.1;
    },
    look: {fl: 'gray', A: '#4a6090', sk: '#e0b494'},
    who: '에든버러의 야경꾼과 그의 개. 1858년 주인이 묻힌 뒤 보비가 14년 동안 무덤 곁을 지켰다고 전한다(전하는 이야기).',
    src: ['https://www.historic-uk.com/HistoryUK/HistoryofScotland/Greyfriars-Bobby/']
  });
  last('photographer', 0, {
    name: '나다르',
    skill: 'skybelow',
    bonus: '치명타 +8% · 재사용 −8%',
    apply: B => {
      B.crit += 0.08;
      B.cd *= 0.92;
    },
    look: {fl: 'nadar', A: '#c23b34', sk: '#efc4a0'},
    who: '기구를 타고 첫 항공 사진을 찍고, 전등을 들고 파리의 지하 묘지까지 내려가 찍은 사진사.',
    src: ['https://expositions.bnf.fr/les-nadar/en/innovation/underground-paris.html']
  });
  last('photographer', 1, {
    name: '에티엔 쥘 마레',
    skill: 'photogun',
    bonus: '범위 +15% · 재사용 −8%',
    apply: B => {
      B.area += 0.15;
      B.cd *= 0.92;
    },
    look: {fl: 'marey', A: '#56607c', sk: '#e8bfa0'},
    who: '새가 나는 모습을 1초에 열두 장 찍는 「사진 총」을 만든 생리학자.',
    src: ['https://numerabilis.u-paris.fr/medica/bibliotheque-numerique/presentations/marey/03-en.php']
  });
  last('acrobat', 0, {
    name: '샤를 블롱댕',
    skill: 'tightrope',
    bonus: '공격력 +20% · 범위 +15%',
    apply: B => {
      B.might += 0.2;
      B.area += 0.15;
    },
    look: {fl: 'blondin', A: '#b8386a', sk: '#f0c8a8'},
    who: '1859년 나이아가라 협곡을 외줄로 건넌 첫 사람.',
    src: ['https://www.smithsonianmag.com/history/the-daredevil-of-niagara-falls-110492884/']
  });
  last('acrobat', 1, {
    name: '라모 사미',
    skill: 'knifetide',
    bonus: '공격력 +25% · 치명 피해 +20%',
    apply: B => {
      B.might += 0.25;
      B.critDmg += 0.2;
    },
    look: {fl: 'samee', A: '#c8443a', sk: '#9a6440'},
    who: '런던에서 이름을 떨친 인도 출신의 곡예사. 저글링과 칼 삼키기로 이름났다.',
    src: ['https://southasianbritain.org/people/ramo-samee/']
  });
}
