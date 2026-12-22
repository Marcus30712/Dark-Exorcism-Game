/* v0.7 막 보스 10종 고유 공격 (docs/superpowers/specs/2026-12-22-boss-kits-design.md)
   종마다 출처의 장면에서 가져온 기술을 쓴다. 숫자는 그대로: 예고 피해는 bdmg(), 탄은 ebul 기본 피해,
   피해 장판은 독안개와 같은 값(6 + 막 × 3). 새 무적·숨김은 없다. 옛 기술은 중간 보스가 계속 쓴다. */
const bkLine = (x, y, a, len, w, t, dmg, col) =>
  warn(Object.assign({kind: 'line', x, y, a, len, w, t, dmg}, col ? {col} : {}));
const bkRun = (e, a, sp, dt) => {
  e.x += Math.cos(a) * sp * dt;
  e.y += Math.sin(a) * sp * dt;
  e.vx = Math.cos(a);
};
const bkZoneDmg = () => 6 + G.stage * 3;
/* 예고선 → 달리기를 e.k번 되풀이 (짓밟기 · 약을 들이켜다 · 하늘 달리기 · 거꾸로 기어 내려오다가 함께 씀) */
function bkPasses(e, dt, o) {
  e.mt -= dt;
  if (e.ph === 0 && e.mt <= 0) {
    if (e.k <= 0) return true;
    if (o.place) o.place(e);
    e.da = o.aim ? o.aim(e) : angTo(e, G.P);
    bkLine(e.x, e.y, e.da, o.len, o.w, o.warnT, 0, o.col);
    e.ph = 1;
    e.mt = o.warnT;
  } else if (e.ph === 1 && e.mt <= 0) {
    e.ph = 2;
    e.mt = o.runT;
    e.dropT = 0;
  } else if (e.ph === 2) {
    bkRun(e, e.da, o.sp, dt);
    if (vrand() < 0.4) particle(e.x, e.y, o.dust || '#5a5560', 1, 20);
    if (o.drop) {
      e.dropT -= dt;
      if (e.dropT <= 0) {
        e.dropT = o.dropEvery;
        o.drop(e);
      }
    }
    if (e.mt <= 0) {
      e.ph = 0;
      e.mt = o.rest;
      e.k--;
    }
  }
  return false;
}
/* 악몽이 「열쇠 구멍」으로 줄어든 채 다른 기술로 넘어가면 원래 크기로 돌려놓는다 */
function bkWispOff(e) {
  if (e.wisp0) {
    e.sc = e.wisp0;
    e.wisp0 = 0;
  }
}
/* 귀부인이 짐승 모습인 채 다른 기술로 넘어가면 사람 모습으로 돌려놓는다 */
function bkBeastOff(e) {
  if (e.form0) {
    e.spr = e.form0.spr;
    e.left = e.form0.left;
    e.form0 = null;
  }
}

Object.assign(BSK, {
  /* ── 제1막 하이드 씨: 넘어진 아이를 밟고 지나감 · 지팡이가 부러지도록 침 · 약 ── */
  trample: {
    label: '짓밟기',
    start(e) {
      e.k = 2;
      e.ph = 0;
      e.mt = 0;
    },
    tick: (e, dt) => bkPasses(e, dt, {len: 240, w: 20, warnT: 0.6, sp: 330, runT: 0.7, rest: 0.25}),
    mv: 0
  },
  caneFlurry: {
    label: '지팡이 난타',
    start(e) {
      e.k = 3;
      e.kt = 0;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        const a = angTo(e, G.P),
          last = e.k === 1;
        warn({
          x: e.x + Math.cos(a) * 26,
          y: e.y + Math.sin(a) * 26,
          r: last ? 24 : 20,
          t: 0.5,
          dmg: bdmg(),
          fx: 'slam',
          // 세 번째에 지팡이가 부러져 조각이 튄다
          on2: last
            ? w => {
                for (let i = 0; i < 8; i++) ebul(w.x, w.y, (i / 8) * TAU + 0.2, 70, {col: '#8a6a3a'});
                // 부러진 지팡이 두 토막이 튄다(그림)
                for (const d of [-1, 1])
                  G.fx.push({t: 'runner', spr: 'bk_cane', x: w.x, y: w.y, vx: d * 70, vy: -50, life: 0.5, max: 0.5, sc: 2});
              }
            : undefined
        });
        e.k--;
        e.kt = 0.32;
      }
      return e.k <= 0 && e.kt < -0.8;
    },
    mv: 0.5
  },
  potion: {
    label: '약병',
    start(e) {
      e.k = 3;
      e.kt = 0;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        const P = G.P,
          x = P.x + rnd(-34, 34),
          y = P.y + rnd(-28, 28);
        bkFall('bk_potion', x, y, 0.8, 2);
        warn({
          x,
          y,
          r: 18,
          t: 0.8,
          dmg: bdmg(),
          col: '#6aa04a',
          on2: w => G.ezones.push({x: w.x, y: w.y, r: 20, life: 3.5, max: 3.5, dmg: bkZoneDmg(), col: '#6aa04a'})
        });
        e.k--;
        e.kt = 0.4;
      }
      return e.k <= 0 && e.kt < -0.9;
    },
    mv: 0.4
  },
  drinkPotion: {
    label: '약을 들이켜다',
    start(e) {
      e.k = 4;
      e.ph = 0;
      e.mt = 0.7;
      particle(e.x, e.y - 8, '#6aa04a', 18, 60, 0.6);
      toast(_t('약병이 비었다. 사내의 눈빛이 달라진다'), 'red');
    },
    tick: (e, dt) => bkPasses(e, dt, {len: 220, w: 20, warnT: 0.4, sp: 350, runT: 0.55, rest: 0.12, dust: '#6aa04a'}),
    mv: 0
  },

  /* ── 제2막 흡혈 귀부인: 검은 짐승 꼴 · 곁에 있으면 나른함 · 잠긴 문을 지나감 · 세 이름 ── */
  prowl: {
    label: '검은 짐승',
    start(e) {
      bkBeastOff(e);
      e.form0 = {spr: e.spr, left: e.left};
      e.spr = 'bk_beast';
      e.left = true;
      particle(e.x, e.y - 8, '#17131c', 12, 50);
      e.k = 2;
      e.ph = 0;
      e.mt = 1.1;
      e.sd = rand() < 0.5 ? 1 : -1;
    },
    tick(e, dt) {
      e.mt -= dt;
      if (e.ph === 0) {
        // 좌우로 서성인다
        const a = angTo(e, G.P) + (Math.PI / 2) * (Math.sin(e.mt * 7) > 0 ? e.sd : -e.sd);
        bkRun(e, a, 110, dt);
        if (e.mt <= 0) {
          if (e.k <= 0) {
            particle(e.x, e.y - 8, '#17131c', 12, 50);
            bkBeastOff(e);
            return true;
          }
          e.da = angTo(e, G.P);
          bkLine(e.x, e.y, e.da, 150, 18, 0.4, 0);
          e.ph = 1;
          e.mt = 0.4;
        }
      } else if (e.ph === 1 && e.mt <= 0) {
        e.ph = 2;
        e.mt = 0.45;
      } else if (e.ph === 2) {
        bkRun(e, e.da, 340, dt);
        if (e.mt <= 0) {
          e.ph = 0;
          e.mt = 0.8;
          e.k--;
        }
      }
      return false;
    },
    mv: 0
  },
  languor: {
    label: '나른함',
    start(e) {
      e.k = 4;
      e.kt = 0;
      e.n = 0;
    },
    tick(e, dt) {
      const P = G.P;
      e.k -= dt;
      e.kt -= dt;
      if ((P.x - e.x) ** 2 + (P.y - e.y) ** 2 < 90 * 90) P.slowT = Math.max(P.slowT || 0, 0.25);
      if (e.kt <= 0) {
        e.kt = 0.5;
        G.fx.push({t: 'ring', x: e.x, y: e.y, r: 4, maxR: 90, col: '#c080d0', life: 0.5, max: 0.5});
        if (e.n++ % 2 === 0) {
          const a = angTo(e, P);
          for (let i = -1; i <= 1; i++) ebul(e.x, e.y - 6, a + i * 0.35, 45, {col: '#c080d0'});
        }
      }
      return e.k <= 0;
    },
    mv: 0.6
  },
  lockedDoor: {
    label: '잠긴 문',
    start(e) {
      e.k = 2;
      e.kt = 0;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        const P = G.P;
        particle(e.x, e.y - 8, '#4a4552', 10, 50);
        e.x = P.x - P.dirx * 52;
        e.y = P.y - P.diry * 44;
        particle(e.x, e.y - 8, '#4a4552', 10, 50);
        const a = angTo(e, P);
        for (let i = -2; i <= 2; i++) ebul(e.x, e.y - 6, a + i * 0.2, 80, {col: '#c080d0'});
        e.k--;
        e.kt = 0.9;
      }
      return e.k <= 0 && e.kt < 0;
    },
    mv: 0
  },
  threeNames: {
    label: '세 개의 이름',
    start(e) {
      e.k = 2;
      e.kt = 0;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        // 셋으로 나뉜다. 하나만 진짜.
        const P = G.P,
          o = rand() * TAU,
          real = (rand() * 3) | 0;
        for (let i = 0; i < 3; i++) {
          const a = o + (i / 3) * TAU,
            x = P.x + Math.cos(a) * 92,
            y = P.y + Math.sin(a) * 74;
          if (i === real) {
            particle(e.x, e.y - 8, '#c080d0', 10, 50);
            e.x = x;
            e.y = y;
          } else {
            const c = spawnEnemy('baekyeou', x, y, {clone: true, spr: e.spr, sc: e.sc, r: 9, mode: 'tele', mt: 0.9});
            c.hp = c.maxHp = 40 + G.stage * 30;
            c.dmg = bdmg();
          }
          const b = Math.atan2(P.y - y, P.x - x);
          for (let j = -2; j <= 2; j++) ebul(x, y - 6, b + j * 0.18, 70, {col: '#c080d0'});
        }
        e.k--;
        e.kt = 2.4;
      }
      return e.k <= 0 && e.kt < 0;
    },
    mv: 0
  },

  /* ── 제3막 폭풍 사냥꾼: 나팔과 사냥개 · 하늘을 달림 · 길 한가운데는 지나쳐 간다 ── */
  huntHorn: {
    label: '사냥 나팔',
    start(e) {
      e.k = 2;
      e.kt = 0;
      snd(110, 0.7, 'sawtooth', 0.05);
      toast(_t('사냥 나팔이 울린다. 길 한가운데로!'), 'red');
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        // 사냥개 네 줄. 안쪽 두 줄 사이(길 한가운데)가 비어 있다.
        const P = G.P,
          a = angTo(e, P),
          px = -Math.sin(a),
          py = Math.cos(a),
          c = (rand() < 0.5 ? 1 : -1) * 30;
        [-36, -12, 12, 36].forEach((off, i) => {
          const x = P.x - Math.cos(a) * 210 + px * (c + off),
            y = P.y - Math.sin(a) * 210 + py * (c + off);
          bkLine(x, y, a, 420, 12, 0.95 + i * 0.1, bdmg(), '#c8d0e0');
          for (let j = 0; j < 2; j++) bkRunner('bk_hound', x, y, a, 420, 0.95 + i * 0.1 + j * 0.14, 0.5, 2);
        });
        e.k--;
        e.kt = 1.5;
      }
      return e.k <= 0 && e.kt < 0;
    },
    mv: 0.3
  },
  skyRide: {
    label: '하늘 달리기',
    start(e) {
      e.k = 2;
      e.ph = 0;
      e.mt = 0;
    },
    tick: (e, dt) =>
      bkPasses(e, dt, {
        len: 300,
        w: 18,
        warnT: 0.55,
        sp: 420,
        runT: 0.7,
        rest: 0.2,
        dust: '#bfe0ff',
        dropEvery: 0.18,
        drop: e2 => warn({x: e2.x, y: e2.y, r: 14, t: 0.6, dmg: bdmg(), col: '#bfe0ff'})
      }),
    mv: 0
  },
  wildHunt: {
    label: '거친 사냥',
    start(e) {
      e.k = 3;
      e.kt = 0;
      e.da = rand() * TAU;
      snd(90, 1.0, 'sawtooth', 0.06);
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        // 사냥 행렬이 일곱 줄로 지나간다. 줄 사이 빈 길이 안전하다.
        const P = G.P,
          a = e.da,
          px = -Math.sin(a),
          py = Math.cos(a),
          sh = e.k % 2 ? 17 : 0;
        for (let i = -3; i <= 3; i++) {
          const x = P.x - Math.cos(a) * 230 + px * (i * 34 + sh),
            y = P.y - Math.sin(a) * 230 + py * (i * 34 + sh);
          bkLine(x, y, a, 460, 16, 1.0, bdmg(), '#c8d0e0');
          for (let j = 0; j < 2; j++) bkRunner('bk_hound', x, y, a, 460, 1.0 + j * 0.14, 0.5, 2);
        }
        e.k--;
        e.kt = 0.95;
      }
      return e.k <= 0 && e.kt < -0.2;
    },
    mv: 0.3
  },

  /* ── 제4막 바다뱀: 머리를 치켜들고, 구불거리지 않고 곧게 지나갔다는 목격 보고 ── */
  straightPass: {
    label: '곧게 지나가기',
    start(e) {
      particle(e.x, e.y, '#7fc0ff', 14, 60, 0.5);
      e.k = 2;
      e.ph = 0;
      e.mt = 0;
      e.sd = rand() < 0.5 ? 0 : Math.PI;
    },
    tick: (e, dt) =>
      bkPasses(e, dt, {
        place(e2) {
          // 물속으로 사라졌다가 화면 한쪽 끝에서 떠오른다. 두 번째는 반대쪽에서.
          const P = G.P;
          e2.pa = e2.sd + (e2.k === 2 ? 0 : Math.PI) + rnd(-0.3, 0.3);
          e2.x = P.x - Math.cos(e2.pa) * 190;
          e2.y = P.y - Math.sin(e2.pa) * 190;
          particle(e2.x, e2.y, '#7fc0ff', 14, 60, 0.5);
        },
        aim: e2 => e2.pa,
        len: 380,
        w: 22,
        warnT: 0.9,
        sp: 250,
        runT: 1.5,
        rest: 0.2,
        col: '#7fc0ff',
        dust: '#7fc0ff',
        dropEvery: 0.12,
        // 긴 몸이 지나간 물길이 잠깐 벽이 된다
        drop: e2 => G.ezones.push({x: e2.x, y: e2.y, r: 13, life: 2, max: 2, dmg: bkZoneDmg(), col: '#3a7ab0'})
      }),
    mv: 0
  },
  rearStrike: {
    label: '머리 치켜들기',
    start(e) {
      e.k = 5;
      e.kt = 0;
      e.da = angTo(e, G.P);
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        const off = [0.25, -0.25, 0.5, -0.5, 0][e.k - 1];
        bkLine(e.x, e.y, e.da + off, 190, 24, 0.9, bdmg(), '#7fc0ff');
        for (let i = -2; i <= 2; i++) ebul(e.x, e.y - 5, e.da + off + i * 0.14, 85, {col: '#7fc0ff'}); // 물보라
        e.k--;
        e.kt = 0.35;
      }
      return e.k <= 0 && e.kt < -1;
    },
    mv: 0
  },

  /* ── 제5막 악몽: 가슴에 올라앉아 누름 · 열쇠 구멍으로 들어옴 · 쳐다볼수록 커짐(게임 속 각색) ── */
  pressDown: {
    label: '가위눌림',
    start(e) {
      e.k = 4;
      e.kt = 0;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        const lead = e.k % 2 ? 30 : 0; // 한 번은 발밑, 한 번은 가는 길 앞
        warn({
          x: G.P.x + G.P.dirx * lead,
          y: G.P.y + G.P.diry * lead,
          r: 28,
          t: 0.9,
          dmg: bdmg(),
          col: '#5a4a7a',
          fx: 'slam',
          on2: w => {
            const P = G.P;
            if ((P.x - w.x) ** 2 + (P.y - w.y) ** 2 < (w.r + P.r) ** 2) P.slowT = Math.max(P.slowT || 0, 2);
          }
        });
        e.k--;
        e.kt = 0.8;
      }
      return e.k <= 0 && e.kt < -1;
    },
    mv: 0.4
  },
  keyhole: {
    label: '열쇠 구멍',
    start(e) {
      e.wisp0 = e.sc;
      e.sc = e.sc * 0.45;
      e.k = 1.3;
    },
    tick(e, dt) {
      const P = G.P;
      e.k -= dt;
      bkRun(e, angTo(e, P) + Math.sin(e.k * 14) * 0.9, 190, dt);
      if (vrand() < 0.6) particle(e.x, e.y - 4, '#4a4552', 1, 20);
      if (e.k <= 0 || (P.x - e.x) ** 2 + (P.y - e.y) ** 2 < 18 * 18) {
        bkWispOff(e);
        ringB(e, 14, 65, rand());
        return true;
      }
      return false;
    },
    mv: 0
  },
  gazeGrow: {
    label: '쳐다볼수록',
    start(e) {
      e.gz0 = e.sc; // 이번에 커진 만큼만 도로 줄어든다(칠흑으로 커진 크기는 그대로)
      e.k = 3.2;
      e.kt = 0.45;
      ringB(e, 10, 55, rand());
    },
    tick(e, dt) {
      const P = G.P,
        dx = e.x - P.x,
        dy = e.y - P.y,
        d = Math.hypot(dx, dy) || 1;
      e.k -= dt;
      e.kt -= dt;
      if ((P.dirx * dx + P.diry * dy) / d > 0.3) {
        // 교수가 악몽 쪽을 보고 있다
        e.sc = Math.min(4.6, e.sc + 0.35 * dt);
        if (e.kt <= 0) {
          e.kt = 0.35;
          ebul(e.x, e.y - 6, angTo(e, P), 75, {col: '#5a4a7a'});
        }
      } else e.sc = Math.max(e.gz0, e.sc - 0.5 * dt);
      if (e.k <= 0) ringB(e, 12, 60, rand());
      return e.k <= 0;
    },
    mv: 0.5
  },

  /* ── 제6막 증기 인간: 코의 기적 · 달릴수록 빨라짐 · 마지막에 보일러가 터짐 ── */
  whistle: {
    label: '기적',
    start(e) {
      e.k = 2;
      e.kt = 0;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        const a = angTo(e, G.P);
        snd(880, 0.35, 'square', 0.04);
        for (let i = -1; i <= 1; i++) {
          bkLine(e.x, e.y, a + i * 0.38, 130, 22, 0.7, bdmg(), '#e8e8f0');
          // 김(그림)
          for (let j = 1; j <= 5; j++)
            particle(e.x + Math.cos(a + i * 0.38) * j * 24, e.y - 6 + Math.sin(a + i * 0.38) * j * 24, '#e8e8f0', 3, 26, 0.7);
        }
        e.k--;
        e.kt = 1.1;
      }
      return e.k <= 0 && e.kt < 0.3;
    },
    mv: 0
  },
  sprint: {
    label: '질주',
    start(e) {
      e.k = 2.4;
      e.kt = 0;
      e.da = angTo(e, G.P);
    },
    tick(e, dt) {
      e.k -= dt;
      // 방향을 잘 못 바꾼다
      const want = angTo(e, G.P),
        diff = Math.atan2(Math.sin(want - e.da), Math.cos(want - e.da));
      e.da += Math.max(-1.1 * dt, Math.min(1.1 * dt, diff));
      bkRun(e, e.da, 110 + ((2.4 - e.k) / 2.4) * 220, dt);
      e.kt -= dt;
      if (e.kt <= 0) {
        e.kt = 0.24;
        G.ezones.push({x: e.x, y: e.y, r: 9, life: 0.8, max: 0.8, dmg: bkZoneDmg(), col: '#e8e8f0'});
      }
      return e.k <= 0;
    },
    mv: 0
  },
  overheat: {
    label: '과열',
    start(e) {
      warn({x: e.x, y: e.y, r: 58, t: 1.2, dmg: bdmg(), col: '#ff8a3a'});
      e.k = 2.7;
      e.ph = 0;
    },
    tick(e, dt) {
      e.k -= dt;
      if (e.ph === 0 && e.k <= 1.5) {
        e.ph = 1;
        ringB(e, 10, 60, rand());
        snd(300, 0.5, 'sawtooth', 0.04);
      }
      return e.k <= 0; // 김을 뺀 뒤 1.5초는 멈춰 있다(반격할 틈)
    },
    mv: 0
  },
  boilerBurst: {
    label: '보일러 폭발',
    start(e) {
      warn({x: e.x, y: e.y, r: 105, t: 1.6, dmg: bdmg(), col: '#ff8a3a', fx: 'slam'});
      e.k = 2.6;
      e.ph = 0;
      toast(_t('보일러가 끓어 넘친다. 물러서라!'), 'red');
    },
    tick(e, dt) {
      e.k -= dt;
      if (e.ph === 0 && e.k <= 1.0) {
        e.ph = 1;
        ringB(e, 20, 70, rand());
        const P = G.P;
        for (let i = 0; i < 6; i++)
          warn({x: P.x + rnd(-70, 70), y: P.y + rnd(-55, 55), r: 16, t: 0.8, dmg: bdmg(), col: '#8a8a94'});
      }
      return e.k <= 0;
    },
    mv: 0
  },

  /* ── 제7막 산의 왕: 왕홀 · 달려드는 트롤 떼 · 궁전이 무너져 사라짐 ── */
  trollSwarm: {
    label: '트롤 떼',
    start(e) {
      const P = G.P,
        m = e.def.minion || 'baekduyacha';
      for (let i = 0; i < 10; i++) {
        const s = i % 4,
          u = rnd(-0.9, 0.9);
        spawnEnemy(
          m,
          P.x + (s === 0 ? -1 : s === 1 ? 1 : u) * (W / 2 + 8),
          P.y + (s === 2 ? -1 : s === 3 ? 1 : u) * (H / 2 + 8),
          {spr: 'bk_troll'} // 트롤 그림(능력치는 졸개 그대로)
        );
      }
      toast(_t('사방에서 트롤 떼가 달려든다'), 'red');
      e.k = 0.9;
    },
    tick(e, dt) {
      return (e.k -= dt) <= 0;
    },
    mv: 0.4
  },
  sceptre: Object.assign({}, BSK.slam, {label: '왕홀'}),
  mountainEcho: {
    label: '산 울림',
    start(e) {
      e.k = 3;
      e.kt = 0;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        ringB(e, 18, 55, 0, rand() * TAU); // 고리마다 틈이 한 곳
        G.shake = Math.max(G.shake, 2);
        e.k--;
        e.kt = 0.7;
      }
      return e.k <= 0 && e.kt < 0;
    },
    mv: 0
  },
  hallCollapse: {
    label: '궁전이 무너진다',
    start(e) {
      e.k = 3.4;
      e.kt = 0;
      toast(_t('멀리서 종이 울린다. 천장이 내려앉는다'), 'red');
    },
    tick(e, dt) {
      e.k -= dt;
      e.kt -= dt;
      if (e.kt <= 0) {
        e.kt = 0.12;
        const x = G.P.x + rnd(-W / 2 + 10, W / 2 - 10),
          y = G.P.y + rnd(-H / 2 + 10, H / 2 - 10);
        warn({x, y, r: 15, t: 0.8, dmg: bdmg(), col: '#8a8a94', fx: 'slam'});
        bkFall('bk_boulder', x, y, 0.8, 2);
      }
      return e.k <= 0;
    },
    mv: 0.3
  },

  /* ── 제8막 록: 발톱에 쥔 바위를 떨어뜨림 · 짝이 함께 날아옴 ── */
  boulderDrop: {
    label: '바위 떨어뜨리기',
    start(e) {
      e.k = 5;
      e.kt = 0;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        const P = G.P,
          lead = P.moving ? 28 : 0;
        bkFall('bk_boulder', P.x + P.dirx * lead, P.y + P.diry * lead, 1.0, 3);
        warn({
          x: P.x + P.dirx * lead,
          y: P.y + P.diry * lead,
          r: 22,
          t: 1.0,
          dmg: bdmg(),
          col: '#9a8a70',
          fx: 'slam',
          on2: w => {
            for (let i = 0; i < 10; i++) ebul(w.x, w.y, (i / 10) * TAU + 0.3, 60, {col: '#9a8a70'});
          }
        });
        e.k--;
        e.kt = 0.45;
      }
      return e.k <= 0 && e.kt < -1;
    },
    mv: 0.6
  },
  mate: {
    label: '짝이 온다',
    start(e) {
      e.k = 4;
      e.kt = 0;
      e.lt = 0.2;
      toast(_t('또 한 마리가 날아온다'), 'red');
    },
    tick(e, dt) {
      const P = G.P;
      e.k -= dt;
      e.kt -= dt;
      e.lt -= dt;
      if (e.kt <= 0) {
        e.kt = 0.5;
        warn({x: P.x, y: P.y, r: 22, t: 1.0, dmg: bdmg(), col: '#9a8a70', fx: 'slam'});
        bkFall('bk_boulder', P.x, P.y, 1.0, 3);
      }
      if (e.lt <= 0) {
        // 짝이 화면을 가로질러 덮친다
        e.lt = 2;
        const a = rand() * TAU;
        bkLine(P.x - Math.cos(a) * 220, P.y - Math.sin(a) * 220, a, 440, 22, 1.0, bdmg(), '#9a8a70');
        bkRunner('samdu', P.x - Math.cos(a) * 220, P.y - Math.sin(a) * 220, a, 440, 1.0, 0.6, e.sc);
      }
      return e.k <= 0;
    },
    mv: 0.5
  },

  /* ── 제9막 앙쿠: 삐걱대는 수레 · 날이 앞으로 선 낫 · 빙빙 도는 머리 ── */
  cart: {
    label: '수레',
    start(e) {
      e.k = 2;
      e.kt = 0;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        const P = G.P,
          a = rand() < 0.5 ? 0 : Math.PI;
        snd(170, 0.6, 'sawtooth', 0.04); // 삐걱 소리가 먼저
        bkLine(P.x - Math.cos(a) * 230, P.y, a, 460, 26, 1.1, bdmg(), '#8a7a5a');
        bkRunner('bk_cart', P.x - Math.cos(a) * 230, P.y, a, 460, 1.1, 0.6, 3);
        e.k--;
        e.kt = 1.3;
      }
      return e.k <= 0 && e.kt < 0;
    },
    mv: 0.3
  },
  scythe: {
    label: '거꾸로 선 낫',
    start(e) {
      e.da = angTo(e, G.P);
      e.k = 2;
      e.kt = 0;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        // 당기지 않고 밀어서 벤다: 가까운 호 → 먼 호
        const near = e.k === 2,
          n = near ? 2 : 3,
          R0 = near ? 42 : 74,
          st = near ? 0.42 : 0.3;
        for (let i = -n; i <= n; i++)
          warn({
            x: e.x + Math.cos(e.da + i * st) * R0,
            y: e.y + Math.sin(e.da + i * st) * R0,
            r: 15,
            t: 0.7,
            dmg: bdmg(),
            col: '#b070ff'
          });
        e.k--;
        e.kt = 0.35;
      }
      return e.k <= 0 && e.kt < -0.8;
    },
    mv: 0
  },
  turningHead: {
    label: '도는 머리',
    start(e) {
      e.da = angTo(e, G.P) + 0.6;
      e.sd = rand() < 0.5 ? 1 : -1;
      e.k = 9;
      e.kt = 0;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0 && e.k > 0) {
        bkLine(e.x, e.y, e.da + e.sd * (9 - e.k) * (TAU / 9), 200, 12, 0.6, bdmg(), '#b070ff');
        e.k--;
        e.kt = 0.16;
      }
      return e.k <= 0 && e.kt < -0.7;
    },
    mv: 0
  },

  /* ── 제10막 밤의 백작: 늑대를 부림 · 박쥐 · 안개 · 벽을 머리부터 거꾸로 기어 내려옴 ── */
  nightChildren: {
    label: '밤의 아이들',
    start(e) {
      summonRing(G.P, 'sikingyeon', 8, 95);
      toast(_t('멀리서 늑대들이 운다'), 'red');
      e.k = 1;
    },
    tick(e, dt) {
      return (e.k -= dt) <= 0;
    },
    mv: 0.4
  },
  batSwarm: {
    label: '박쥐 떼',
    start(e) {
      e.k = 2;
      e.ph = 0;
      e.kt = 0;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0) {
        if (e.ph === 0) {
          if (e.k <= 0) return true;
          const P = G.P;
          e.da = rand() * TAU;
          e.bx = P.x - Math.cos(e.da) * 200;
          e.by = P.y - Math.sin(e.da) * 200;
          bkLine(e.bx, e.by, e.da, 400, 24, 0.6, 0, '#5a3a6a');
          e.ph = 1;
          e.kt = 0.6;
        } else {
          const px = -Math.sin(e.da),
            py = Math.cos(e.da);
          for (let i = 0; i < 6; i++) {
            const o = rnd(-10, 10);
            ebul(e.bx + px * o, e.by + py * o, e.da + rnd(-0.05, 0.05), 190 + rnd(0, 60), {col: '#5a3a6a', life: 2.5, spr: 'bk_bat'});
          }
          e.ph = 0;
          e.kt = 0.5;
          e.k--;
        }
      }
      return false;
    },
    mv: 0.4
  },
  mist: {
    label: '안개',
    start(e) {
      const P = G.P;
      for (let i = 0; i < 3; i++)
        G.ezones.push({x: P.x + rnd(-60, 60), y: P.y + rnd(-48, 48), r: 30, life: 5, max: 5, slow: 1, col: '#8a8a9a'});
      e.k = 0.8;
    },
    tick(e, dt) {
      return (e.k -= dt) <= 0;
    },
    mv: 0.5
  },
  wallCrawl: {
    label: '거꾸로 기어 내려오다',
    start(e) {
      e.k = 2;
      e.ph = 0;
      e.mt = 0;
    },
    tick: (e, dt) =>
      bkPasses(e, dt, {
        place(e2) {
          const P = G.P;
          particle(e2.x, e2.y - 8, '#2a2430', 12, 50);
          e2.x = P.x + rnd(-40, 40);
          e2.y = P.y - H / 2 + 12;
          particle(e2.x, e2.y - 8, '#2a2430', 12, 50);
        },
        aim: () => Math.PI / 2,
        len: 260,
        w: 22,
        warnT: 0.7,
        sp: 380,
        runT: 0.7,
        rest: 0.3,
        dust: '#2a2430'
      }),
    mv: 0
  }
});

/* 악몽: 줄어든 채 다른 기술로 넘어가는 일을 막는다 */
for (const k of ['pressDown', 'gazeGrow', 'summon', 'blackout']) {
  const s0 = BSK[k].start;
  BSK[k].start = e => {
    bkWispOff(e);
    s0(e);
  };
}
/* 귀부인: 짐승 모습인 채 다른 기술로 넘어가는 일을 막는다 */
for (const k of ['languor', 'lockedDoor', 'threeNames']) {
  const s0 = BSK[k].start;
  BSK[k].start = e => {
    bkBeastOff(e);
    s0(e);
  };
}

/* 공용 기술의 조선판 이름 */
BSK.ring.label = '흩뿌리기';
BSK.foxOrbs.label = '도는 불씨';
BSK.ring2.label = '푸른 불 고리';
BSK.ledger.label = '이름 부르기';
BSK.gate.label = '넋의 행렬';
BSK.heads.label = '세 갈래 숨결';
/* 이제 아무도 쓰지 않는 조선판 필살기 */
for (const k of ['goldRain', 'nineHeads', 'tripleDive', 'ironFeast', 'eat', 'hailStorm']) delete BSK[k];

/* 막 보스 열 종의 기술표 */
Object.assign(BOSS, {
  dokchief: {skills: ['trample', 'caneFlurry', 'potion'], ults: [{n: '약을 들이켜다', sk: 'drinkPotion'}]},
  gumiho: {skills: ['prowl', 'languor', 'lockedDoor'], ults: [{n: '세 개의 이름', sk: 'threeNames'}]},
  gangcheol: {skills: ['huntHorn', 'skyRide', 'hail'], ults: [{n: '거친 사냥', sk: 'wildHunt'}]},
  imugi: {skills: ['straightPass', 'rearStrike', 'coil', 'pillars'], ults: [{n: '솟구치기', sk: 'ascend'}]},
  eoduk: {
    skills: ['pressDown', 'keyhole', 'gazeGrow', 'summon'],
    minion: 'dalgyal',
    ults: [{n: '칠흑', sk: 'blackout'}]
  },
  bulgasari: {skills: ['whistle', 'sprint', 'overheat', 'slam'], ults: [{n: '보일러 폭발', sk: 'boilerBurst'}]},
  jiha: {
    skills: ['trollSwarm', 'sceptre', 'mountainEcho'],
    minion: 'baekduyacha',
    ults: [{n: '궁전이 무너진다', sk: 'hallCollapse'}]
  },
  samdu: {skills: ['boulderDrop', 'dive', 'feather'], ults: [{n: '짝이 온다', sk: 'mate'}]},
  saja: {
    skills: ['cart', 'scythe', 'turningHead', 'gate'],
    minion: 'jibak',
    ults: [{n: '명부 집행', sk: 'judgement'}]
  },
  geuseunde: {
    skills: ['nightChildren', 'batSwarm', 'mist', 'wallCrawl', 'shadowWall', 'grow'],
    minion: 'kkeomeok',
    ults: [
      {n: '그림자 장막', sk: 'eclipse'},
      {n: '칠흑', sk: 'blackout'}
    ],
    thr: [0.7, 0.4, 0.15]
  }
});
