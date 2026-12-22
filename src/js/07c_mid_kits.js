/* v0.9 중간 보스 10종 고유 공격 (docs/attack-draft.md)
   막 보스(07b)와 같은 약속: 예고 피해는 bdmg(), 탄은 기본 피해, 피해 장판은 독안개 값. 새 무적 없음.
   초안의 ★(체인질링의 피리)와 화면을 어둡게 하는 것(해 물기)은 넣지 않았다. */
const mkInside = w => (G.P.x - w.x) ** 2 + (G.P.y - w.y) ** 2 < (w.r + G.P.r) ** 2;
/* 뛰어올라 예고 원에 내려찍기를 e.k번 */
function mkLeaps(e, dt, rest) {
  e.mt -= dt;
  if (e.ph === 0 && e.mt <= 0) {
    if (e.k <= 0) return true;
    const P = G.P;
    e.jx = P.x;
    e.jy = P.y;
    e.jv = Math.hypot(e.jx - e.x, e.jy - e.y) / 0.75;
    warn({x: e.jx, y: e.jy, r: 26, t: 0.75, dmg: bdmg(), col: '#9ad8ff', fx: 'slam'});
    e.ph = 1;
    e.mt = 0.75;
  } else if (e.ph === 1) {
    bkRun(e, Math.atan2(e.jy - e.y, e.jx - e.x), e.jv, dt);
    if (e.mt <= 0) {
      e.x = e.jx;
      e.y = e.jy;
      ringB(e, 14, 62, rand()); // 내려찍은 자리에서 푸른 불티가 튄다
      e.ph = 0;
      e.mt = rest;
      e.k--;
    }
  }
  return false;
}
/* 교수 둘레를 돌다가 덮치기를 e.k번 */
function mkEncircle(e, dt, orbitT, sp) {
  const P = G.P;
  e.mt -= dt;
  if (e.ph === 0) {
    e.oa += (sp / 88) * dt * e.sd;
    const tx = P.x + Math.cos(e.oa) * 88,
      ty = P.y + Math.sin(e.oa) * 70,
      d = Math.hypot(tx - e.x, ty - e.y);
    if (d > 2) bkRun(e, Math.atan2(ty - e.y, tx - e.x), Math.min(sp * 1.3, d / dt), dt);
    if (e.mt <= 0) {
      if (e.k <= 0) return true;
      e.da = angTo(e, P);
      bkLine(e.x, e.y, e.da, 130, 18, 0.35, 0);
      e.ph = 1;
      e.mt = 0.35;
    }
  } else if (e.ph === 1 && e.mt <= 0) {
    e.ph = 2;
    e.mt = 0.4;
  } else if (e.ph === 2) {
    bkRun(e, e.da, 340, dt);
    if (e.mt <= 0) {
      e.ph = 0;
      e.mt = orbitT;
      e.oa = Math.atan2(e.y - P.y, e.x - P.x);
      e.k--;
    }
  }
  return false;
}
const mkBristle = e => G.ezones.push({x: e.x, y: e.y, r: 9, life: 2.2, max: 2.2, dmg: bkZoneDmg(), col: '#7a8a4a'});
/* 두 집게가 양옆에서 가운데로 닫힌다 */
function mkScissor(e) {
  const P = G.P,
    a = angTo(e, P),
    pa = a + Math.PI / 2;
  for (const d of [-1, 1])
    bkLine(P.x + Math.cos(pa) * 95 * d, P.y + Math.sin(pa) * 95 * d, pa + (d > 0 ? Math.PI : 0), 95, 18, 0.8, bdmg(), '#d06a4a');
  snd(240, 0.15, 'square', 0.04);
}
/* 자리를 맞바꾼다. 제 자리에는 함정을 깔아 둔다. */
function mkSwap(e, dt, rest) {
  const P = G.P;
  e.mt -= dt;
  if (e.ph === 0 && e.mt <= 0) {
    if (e.k <= 0) return true;
    warn({x: e.x, y: e.y, r: 24, t: 0.9, dmg: bdmg(), col: '#b070ff'});
    e.ph = 1;
    e.mt = 0.35;
  } else if (e.ph === 1 && e.mt <= 0) {
    const x = P.x,
      y = P.y;
    particle(x, y - 8, '#b070ff', 12, 60);
    particle(e.x, e.y - 8, '#b070ff', 12, 60);
    P.x = e.x;
    P.y = e.y;
    e.x = x;
    e.y = y;
    snd(520, 0.2, 'sine', 0.05);
    e.ph = 0;
    e.mt = rest;
    e.k--;
  }
  return false;
}
function mkChainRing(cx, cy) {
  // 사슬이 둥글게 좁혀 든다. 틈이 한 곳.
  const g = (rand() * 20) | 0;
  for (let i = 0; i < 20; i++) {
    if ((i - g + 20) % 20 < 3) continue;
    const a = (i / 20) * TAU;
    ebul(cx + Math.cos(a) * 115, cy + Math.sin(a) * 115, a + Math.PI, 42, {col: '#9a9aa4', life: 2.3});
  }
}
function mkChandelier(x, y) {
  bkFall('bk_chandelier', x, y, 1.0, 3);
  warn({
    x,
    y,
    r: 26,
    t: 1.0,
    dmg: bdmg(),
    col: '#c9a24a',
    fx: 'slam',
    on2: w => {
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU + 0.5;
        G.ezones.push({x: w.x + Math.cos(a) * 20, y: w.y + Math.sin(a) * 16, r: 14, life: 3.5, max: 3.5, dmg: bkZoneDmg(), col: '#ff8a3a'});
      }
    }
  });
}
const mkGrind = () => snd(140, 0.3, 'sawtooth', 0.05); // 어릿광대: 이 가는 소리가 먼저

Object.assign(BSK, {
  /* ── 제1막 스프링힐드 잭: 담장을 넘는 도약 · 푸르고 흰 불 · 쇠 같은 손톱 ── */
  highLeap: {
    label: '높이뛰기',
    start(e) {
      e.k = 2;
      e.ph = 0;
      e.mt = 0;
    },
    tick: (e, dt) => mkLeaps(e, dt, 0.3),
    mv: 0
  },
  roofToRoof: {
    label: '지붕에서 지붕으로',
    start(e) {
      e.k = 3;
      e.ph = 0;
      e.mt = 0;
    },
    tick: (e, dt) => mkLeaps(e, dt, 0.15),
    mv: 0
  },
  blueFlame: {
    label: '푸른 불',
    start(e) {
      e.k = 1.4;
      e.kt = 0;
      e.da = angTo(e, G.P);
    },
    tick(e, dt) {
      e.k -= dt;
      e.kt -= dt;
      const want = angTo(e, G.P),
        diff = Math.atan2(Math.sin(want - e.da), Math.cos(want - e.da));
      e.da += Math.max(-1.4 * dt, Math.min(1.4 * dt, diff));
      if (e.kt <= 0) {
        e.kt = 0.05;
        ebul(e.x + Math.cos(e.da) * 8, e.y - 6 + Math.sin(e.da) * 8, e.da + rnd(-0.28, 0.28), 115, {col: '#9ad8ff', life: 0.8});
      }
      return e.k <= 0;
    },
    mv: 0
  },
  clawPass: {
    label: '손톱',
    start(e) {
      e.k = 3;
      e.ph = 0;
      e.mt = 0;
    },
    tick: (e, dt) => bkPasses(e, dt, {len: 130, w: 16, warnT: 0.35, sp: 320, runT: 0.4, rest: 0.1}),
    mv: 0
  },

  /* ── 제2막 늑대인간: 울부짖음 · 나그네를 에워싸고 덮침 ── */
  howl: {
    label: '울부짖음',
    start(e) {
      snd(200, 0.8, 'sawtooth', 0.05);
      warn({
        x: e.x,
        y: e.y,
        r: 72,
        t: 0.8,
        dmg: 0,
        col: '#c8d0e0',
        on2: w => {
          if (mkInside(w)) G.P.slowT = Math.max(G.P.slowT || 0, 1.5);
          ringB(e, 10, 60, rand());
        }
      });
      e.k = 1.2;
    },
    tick(e, dt) {
      return (e.k -= dt) <= 0;
    },
    mv: 0
  },
  encircle: {
    label: '에워싸기',
    start(e) {
      e.k = 1;
      e.ph = 0;
      e.mt = 1.5;
      e.sd = rand() < 0.5 ? 1 : -1;
      e.oa = Math.atan2(e.y - G.P.y, e.x - G.P.x);
    },
    tick: (e, dt) => mkEncircle(e, dt, 0.4, 230),
    mv: 0
  },
  theHunt: {
    label: '사냥',
    start(e) {
      e.k = 3;
      e.ph = 0;
      e.mt = 1.0;
      e.sd = rand() < 0.5 ? 1 : -1;
      e.oa = Math.atan2(e.y - G.P.y, e.x - G.P.x);
    },
    tick: (e, dt) => mkEncircle(e, dt, 0.8, 290),
    mv: 0
  },

  /* ── 제3막 저주받은 멧돼지: 독 가시털 · 새끼 일곱 마리 · 지나간 땅은 쑥대밭 ── */
  bristles: {
    label: '가시털',
    start(e) {
      e.k = 1;
      e.ph = 0;
      e.mt = 0;
    },
    tick: (e, dt) =>
      bkPasses(e, dt, {len: 240, w: 20, warnT: 0.6, sp: 320, runT: 0.7, rest: 0.2, dust: '#7a8a4a', dropEvery: 0.1, drop: mkBristle}),
    mv: 0
  },
  sevenPiglets: {
    label: '일곱 새끼',
    start(e) {
      e.k = 2;
      e.kt = 0;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        const P = G.P,
          a = angTo(e, P) + rnd(-0.2, 0.2),
          x = P.x - Math.cos(a) * 210,
          y = P.y - Math.sin(a) * 210;
        bkLine(x, y, a, 420, 14, 1.0, bdmg(), '#8a6a4a');
        for (let j = 0; j < 7; j++) bkRunner('bk_piglet', x, y, a, 420, 0.86 + j * 0.07, 0.55);
        e.k--;
        e.kt = 1.2;
      }
      return e.k <= 0 && e.kt < 0;
    },
    mv: 0.4
  },
  layWaste: {
    label: '쑥대밭',
    start(e) {
      e.k = 4;
      e.ph = 0;
      e.mt = 0;
    },
    tick: (e, dt) =>
      bkPasses(e, dt, {len: 240, w: 20, warnT: 0.4, sp: 350, runT: 0.6, rest: 0.1, dust: '#7a8a4a', dropEvery: 0.14, drop: mkBristle}),
    mv: 0
  },

  /* ── 제4막 거대 바닷가재: 두 집게 · 꼬리를 쳐서 뒤로 튐 ── */
  scissor: {
    label: '가위질',
    start(e) {
      mkScissor(e);
      e.k = 1.0;
    },
    tick(e, dt) {
      return (e.k -= dt) <= 0;
    },
    mv: 0.3
  },
  scissor3: {
    label: '가위질 세 번',
    start(e) {
      e.k = 3;
      e.kt = 0;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        mkScissor(e);
        e.k--;
        e.kt = 0.9;
      }
      return e.k <= 0 && e.kt < 0;
    },
    mv: 0.3
  },
  backDart: {
    label: '뒷걸음',
    start(e) {
      e.k = 0.5;
      e.da = angTo(e, G.P);
    },
    tick(e, dt) {
      e.k -= dt;
      bkRun(e, e.da + Math.PI, 220, dt);
      e.vx = Math.cos(e.da); // 얼굴은 교수 쪽
      if (e.k <= 0) {
        const a = angTo(e, G.P);
        for (let i = -1; i <= 1; i++) ebul(e.x, e.y - 5, a + i * 0.22, 85, {col: '#7fc0ff'});
        return true;
      }
      return false;
    },
    mv: 0
  },

  /* ── 제5막 체인질링: 끝없는 울음 · 바꿔치기 ── */
  wail: {
    label: '울음',
    start(e) {
      e.k = 4;
      e.kt = 0;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        ringB(e, 20, 58, 0, rand() * TAU);
        snd(700, 0.25, 'triangle', 0.04);
        e.k--;
        e.kt = 0.6;
      }
      return e.k <= 0 && e.kt < 0;
    },
    mv: 0.4
  },
  swapPlaces: {
    label: '바꿔치기',
    start(e) {
      e.k = 2;
      e.ph = 0;
      e.mt = 0;
    },
    tick: (e, dt) => mkSwap(e, dt, 0.9),
    mv: 0
  },
  swap3: {
    label: '바꿔치기 세 번',
    start(e) {
      e.k = 3;
      e.ph = 0;
      e.mt = 0;
    },
    tick: (e, dt) => mkSwap(e, dt, 0.8),
    mv: 0
  },

  /* ── 제6막 붉은 죽음: 색이 다른 일곱 방 · 정각을 알리는 흑단 시계 ── */
  sevenRooms: {
    label: '일곱 방',
    start(e) {
      const P = G.P,
        a = rand() < 0.5 ? 0 : Math.PI / 2,
        px = -Math.sin(a),
        py = Math.cos(a),
        cols = ['#3a5ab0', '#7a3a9a', '#3a8a4a', '#d08a3a', '#e0e0e0', '#8a5ab0', '#5a0a14'],
        order = [0, 1, 2, 3, 4, 5, 6];
      for (let i = 6; i > 0; i--) {
        const j = (rand() * (i + 1)) | 0;
        [order[i], order[j]] = [order[j], order[i]];
      }
      // 방 일곱 개에 차례로 불이 켜진다. 마지막 검붉은 방만 위험하다.
      order.forEach((slot, j) =>
        bkLine(
          P.x - Math.cos(a) * 220 + px * (slot - 3) * 30,
          P.y - Math.sin(a) * 220 + py * (slot - 3) * 30,
          a,
          440,
          28,
          j < 6 ? 0.3 + j * 0.22 : 2.1,
          j < 6 ? 0 : bdmg(),
          cols[j]
        )
      );
      e.k = 2.5;
    },
    tick(e, dt) {
      return (e.k -= dt) <= 0;
    },
    mv: 0.3
  },
  ebonyClock: {
    label: '흑단 시계',
    start(e) {
      e.k = 5;
      e.kt = 0;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        ringB(e, 14, 58, rand());
        snd(220, 0.5, 'sine', 0.05);
        e.k--;
        e.kt = 0.65;
      }
      return e.k <= 0 && e.kt < 0;
    },
    mv: 0.3
  },
  midnight: {
    label: '자정',
    start(e) {
      e.k = 12;
      e.kt = 0;
      toast(_t('자정을 알리는 종이 열두 번 울린다'), 'red');
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        ringB(e, 10, 62, (e.k % 2) * 0.31);
        snd(220, 0.5, 'sine', 0.05);
        e.k--;
        e.kt = 0.42;
      }
      return e.k <= 0 && e.kt < 0;
    },
    mv: 0.3
  },

  /* ── 제7막 이름 없는 피조물: 빙하 위를 달림 · 움켜쥠 · 횃불 ── */
  glacierRun: {
    label: '빙하 건너기',
    start(e) {
      e.k = 1;
      e.ph = 0;
      e.mt = 0;
    },
    tick: (e, dt) => mkGlacier(e, dt, 0.5, 0.2),
    mv: 0
  },
  glacierRun3: {
    label: '빙하 건너기 연속',
    start(e) {
      e.k = 3;
      e.ph = 0;
      e.mt = 0;
    },
    tick: (e, dt) => mkGlacier(e, dt, 0.4, 0.12),
    mv: 0
  },
  grasp: {
    label: '움켜쥐기',
    start(e) {
      const P = G.P;
      e.jx = P.x;
      e.jy = P.y;
      e.jv = Math.hypot(e.jx - e.x, e.jy - e.y) / 0.75;
      warn({
        x: e.jx,
        y: e.jy,
        r: 26,
        t: 0.75,
        dmg: bdmg(),
        col: '#9aa890',
        on2: w => {
          if (mkInside(w)) G.P.slowT = Math.max(G.P.slowT || 0, 1.5); // 붙들렸다
        }
      });
      e.k = 1.25;
    },
    tick(e, dt) {
      e.k -= dt;
      if (e.k > 0.5) bkRun(e, Math.atan2(e.jy - e.y, e.jx - e.x), e.jv, dt);
      return e.k <= 0;
    },
    mv: 0
  },
  torch: {
    label: '횃불',
    start(e) {
      e.k = 3;
      e.kt = 0;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        const P = G.P;
        warn({
          x: P.x + rnd(-36, 36),
          y: P.y + rnd(-30, 30),
          r: 16,
          t: 0.8,
          dmg: bdmg(),
          col: '#ff8a3a',
          on2: w => G.ezones.push({x: w.x, y: w.y, r: 18, life: 2.2, max: 2.2, dmg: bkZoneDmg(), col: '#ff8a3a'})
        });
        e.k--;
        e.kt = 0.45;
      }
      return e.k <= 0 && e.kt < -0.9;
    },
    mv: 0.5
  },

  /* ── 제8막 해를 쫓는 늑대: 해를 물어뜯음 · 달을 쫓는 둘째 늑대 ── */
  sunBite: {
    label: '해 물기',
    start(e) {
      const P = G.P;
      // 물어뜯긴 해의 불티가 떨어진다
      for (let i = 0; i < 3; i++)
        warn({
          x: P.x + (i ? rnd(-60, 60) : 0),
          y: P.y + (i ? rnd(-48, 48) : 0),
          r: 14,
          t: 0.8 + i * 0.12,
          dmg: bdmg(),
          col: '#ffb347'
        });
      e.k = 1.8;
    },
    tick(e, dt) {
      return (e.k -= dt) <= 0;
    },
    mv: 0
  },
  moonChaser: {
    label: '달을 쫓는 늑대',
    start(e) {
      e.k = 2;
      e.kt = 0;
      toast(_t('또 한 마리가 달을 쫓아 달려온다'), 'red');
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        const P = G.P,
          a = rand() * TAU,
          x = P.x - Math.cos(a) * 220,
          y = P.y - Math.sin(a) * 220;
        warn({
          kind: 'line',
          x,
          y,
          a,
          len: 440,
          w: 20,
          t: 1.0,
          dmg: bdmg(),
          col: '#bfe0ff',
          // 지나간 길에 서리가 남는다(걸음이 느려짐)
          on2: w => {
            for (let i = 1; i <= 6; i++)
              G.ezones.push({x: w.x + Math.cos(w.a) * i * 62, y: w.y + Math.sin(w.a) * i * 62, r: 14, life: 4, max: 4, slow: 1, col: '#bfe0ff'});
          }
        });
        bkRunner(e.spr, x, y, a, 440, 1.0, 0.6, e.sc);
        e.k--;
        e.kt = 1.4;
      }
      return e.k <= 0 && e.kt < 0;
    },
    mv: 0.6
  },

  /* ── 제9막 저절로 불붙은 사내: 기름 검댕 · 몸 안에서 일어나는 불 ── */
  soot: {
    label: '검댕',
    start(e) {
      e.k = 8;
      e.kt = 0;
      e.el = 0;
    },
    tick(e, dt) {
      e.el += dt;
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        // 떨어진 검댕은 잠시 뒤 한꺼번에 불붙는다
        warn({x: e.x, y: e.y, r: 15, t: 2.4 - e.el, dmg: bdmg(), col: '#3a3030'});
        e.k--;
        e.kt = 0.25;
      }
      return e.el >= 2.5;
    },
    mv: 1
  },
  fromWithin: {
    label: '안에서부터',
    start(e) {
      warn({x: e.x, y: e.y, r: 52, t: 1.2, dmg: bdmg(), col: '#ff8a3a', fx: 'slam'});
      e.k = 1.8;
      e.ph = 0;
    },
    tick(e, dt) {
      e.k -= dt;
      if (e.ph === 0 && e.k <= 0.6) {
        e.ph = 1;
        ringB(e, 18, 60, rand());
      }
      return e.k <= 0;
    },
    mv: 0
  },
  roomBurns: {
    label: '온 방이 탄다',
    start(e) {
      const P = G.P;
      for (let i = 0; i < 14; i++)
        warn({x: P.x + rnd(-90, 90), y: P.y + rnd(-70, 70), r: 15, t: 1.6, dmg: bdmg(), col: '#3a3030'});
      e.k = 2.2;
      e.ph = 0;
    },
    tick(e, dt) {
      e.k -= dt;
      if (e.ph === 0 && e.k <= 0.6) {
        e.ph = 1;
        ringB(e, 16, 60, rand());
      }
      return e.k <= 0;
    },
    mv: 0.4
  },

  /* ── 제10막 어릿광대: 사슬로 한데 묶음 · 샹들리에 · 이 가는 소리 ── */
  chainRing: {
    label: '사슬 고리',
    start(e) {
      mkGrind();
      mkChainRing(G.P.x, G.P.y);
      e.k = 3.1;
      e.ph = 0;
    },
    tick(e, dt) {
      e.k -= dt;
      if (e.ph === 0 && e.k <= 2.2) {
        // 두 번째 사슬은 틈이 다른 곳에 난다
        e.ph = 1;
        mkGrind();
        mkChainRing(G.P.x, G.P.y);
      }
      return e.k <= 0;
    },
    mv: 0.3
  },
  chandelier: {
    label: '샹들리에',
    start(e) {
      e.k = 3;
      e.kt = 0;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        mkGrind();
        mkChandelier(G.P.x, G.P.y);
        e.k--;
        e.kt = 1.2;
      }
      return e.k <= 0 && e.kt < 0;
    },
    mv: 0.3
  },
  lastJest: {
    label: '마지막 익살',
    start(e) {
      mkGrind();
      e.jx = G.P.x;
      e.jy = G.P.y;
      mkChainRing(e.jx, e.jy);
      e.k = 2.8;
      e.ph = 0;
    },
    tick(e, dt) {
      e.k -= dt;
      if (e.ph === 0 && e.k <= 1.9) {
        e.ph = 1;
        mkGrind();
        mkChandelier(e.jx, e.jy); // 사슬에 묶인 한가운데로 샹들리에가 떨어진다
      }
      return e.k <= 0;
    },
    mv: 0.3
  }
});
/* 아주 빠른 일직선 달리기. 지나간 자리 얼음이 갈라진다. */
function mkGlacier(e, dt, warnT, rest) {
  return bkPasses(e, dt, {
    len: 300,
    w: 18,
    warnT,
    sp: 460,
    runT: 0.62,
    rest,
    dust: '#bfe0ff',
    dropEvery: 0.16,
    drop: e2 => warn({x: e2.x, y: e2.y, r: 10, t: 0.5, dmg: bdmg(), col: '#bfe0ff'})
  });
}

BSK.charm.label = '넋 놓기';
BSK.shoeSteal.label = '발 묶기';

/* 중간 보스 열 종의 기술표 */
Object.assign(BOSS, {
  yagwang: {skills: ['highLeap', 'blueFlame', 'clawPass'], ults: [{n: '지붕에서 지붕으로', sk: 'roofToRoof'}]},
  jangsan: {skills: ['howl', 'encircle'], ults: [{n: '사냥', sk: 'theHunt'}]},
  geumdwaeji: {skills: ['bristles', 'sevenPiglets'], ults: [{n: '쑥대밭', sk: 'layWaste'}]},
  geodaeha: {skills: ['scissor', 'backDart'], ults: [{n: '가위질 세 번', sk: 'scissor3'}]},
  yeommae: {skills: ['wail', 'swapPlaces'], ults: [{n: '바꿔치기 세 번', sk: 'swap3'}]},
  yeoksin: {skills: ['sevenRooms', 'ebonyClock'], ults: [{n: '자정', sk: 'midnight'}]},
  baekdusan: {skills: ['glacierRun', 'grasp', 'torch'], ults: [{n: '빙하 건너기 연속', sk: 'glacierRun3'}]},
  bulgae: {skills: ['sunBite', 'fireTrail'], ults: [{n: '달을 쫓는 늑대', sk: 'moonChaser'}]},
  jigwi: {skills: ['soot', 'fromWithin'], ults: [{n: '온 방이 탄다', sk: 'roomBurns'}]},
  jangjamari: {skills: ['chainRing', 'chandelier'], ults: [{n: '마지막 익살', sk: 'lastJest'}]}
});
