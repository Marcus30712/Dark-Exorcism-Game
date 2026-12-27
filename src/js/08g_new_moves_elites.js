/* v0.69 엘리트 스물의 새 기술 마흔. 틀은 08e, 그림은 08f, 출처와 첫 수는 설계서.
   f(e, P)의 P는 살아 있는 퇴마사다: 나중에 불릴 일(nmAt) 안에서 읽으면 그때의 자리다. 지금 자리를 붙잡으려면 따로 적어 둔다.
   몸에서 뻗는 기술은 nmBack으로 거리를 벌린 뒤에 쓴다(붙어 있으면 피할 틈이 없다) */
{
  const {cos, sin, PI, atan2, hypot, min, max, abs, floor} = Math;
  /* 걸은 자리마다: n번, gap초마다 그때의 자리에. 거의 움직이지 않았으면 every번에 한 번만(가만히 선 사람을 내리 때리지 않게) */
  const trail = (e, P, n, gap, every, f) => {
    let q = null;
    for (let i = 0; i < n; i++)
      nmAt(e, i * gap, () => {
        if (q && i % every && hypot(P.x - q[0], P.y - q[1]) < 9) return;
        q = [P.x, P.y];
        f(P.x, P.y, i);
      });
  };
  const T = nmT;
  Object.assign(NEWM, {
    /* ── 1막 구울 ── */
    geolgwi: [
      T('뼈다귀 던지기', '날아간 뼈다귀가 같은 길로 되돌아온다', 1.8, (e, P) => {
        nmBack(e, P, 46);
        const a = nmA(e, P),
          x = e.x,
          y = e.y - 4;
        for (const s of [-0.42, 0, 0.42]) {
          const q = a + s,
            X = x + cos(q) * 180,
            Y = y + sin(q) * 180;
          nmL(e, x, y, q, 180, 13, 0.85, {col: '#c8bc9a'});
          bkRunner('nm_bone', x, y, q, 180, 0.85, 0.4);
          nmAt(e, 0.75, () => {
            nmL(e, X, Y, q + PI, 180, 13, 0.85, {col: '#c8bc9a'});
            bkRunner('nm_bone', X, Y, q + PI, 180, 0.85, 0.4);
          });
        }
      }, 0.5),
      T('열린 무덤', '발밑을 따라 무덤이 잇달아 열린다. 멈추지 않는다', 3.4, (e, P) =>
        trail(e, P, 7, 0.4, 4, (x, y) => {
          nmC(e, x, y, 15, 0.8, {col: '#8a7a5a'});
          nmAt(e, 0.71, () => nmProp(e, 'nm_grave', x, y + 9, {life: 0.9, keep: 1}));
        })
      )
    ],
    /* ── 1막 사슬 찬 유령 ── */
    gaekgwi: [
      T('사슬 후리기', '긴 사슬로 앞을 반 바퀴 쓴다', 1.8, (e, P) => {
        nmBack(e, P, 40);
        const a = nmA(e, P),
          s = nmSide(),
          x = e.x,
          y = e.y - 4;
        for (let i = 0; i < 8; i++) nmL(e, x, y, a + s * (i - 3.2) * 0.4, 100, 14, 0.8 + i * 0.12, {col: '#9aa4b8'});
        nmAt(e, 0.7, () => sfx('k_grind', x));
      }, 0.5),
      T('열쇠와 자물쇠', '짝끼리 사슬이 팽팽해진다. 사슬 사이에 선다', 2.3, (e, P) => {
        for (const k of [0, 1])
          nmAt(e, k * 1.2, () => {
            const x = P.x,
              y = P.y - 3,
              r = rand() * PI;
            [0, -27, 27].forEach((o, i) => {
              const a = r + i * 1.047,
                cx = x - sin(a) * o,
                cy = y + cos(a) * o;
              nmBar(e, cx, cy, a, 144, 11, 1, {col: '#b8a468'});
              nmProp(e, 'nm_key', cx - cos(a) * 76, cy - sin(a) * 76 + 14, {life: 1.1, up: 1});
              nmProp(e, 'nm_lock', cx + cos(a) * 76, cy + sin(a) * 76 + 12, {life: 1.1, up: 1});
            });
            nmAt(e, 0.85, () => sfx('k_grind', x));
          });
      })
    ],
    /* ── 2막 바게스트 ── */
    samjokgu: [
      T('두 눈의 불빛', '두 줄기 빛이 가위처럼 오므라든다', 1.6, (e, P) => {
        nmBack(e, P, 60);
        const a = nmA(e, P),
          x = e.x,
          y = e.y - 6;
        [0.66, 0.38, 0.1].forEach((o, i) => {
          for (const s of [-1, 1]) nmL(e, x, y, a + s * o, 180, 12, 0.85 + i * 0.34, {col: '#ff6a3a'});
        });
      }, 0.5),
      T('발자취 쫓기', '걸어온 자취가 차례로 터진다. 되돌아가지 않는다', 3.3, (e, P) => {
        const L = [];
        trail(e, P, 14, 0.15, 7, (x, y) => {
          L.push([x, y]);
          nmC(e, x, y, 14, 1.25, {col: '#ff6a3a'});
          nmProp(e, 'nm_paw', x, y + 5, {life: 1.25, up: 1});
        });
        nmRun(e, 1.05, 3.3, k => {
          const q = L[min(L.length - 1, floor(k * L.length))];
          if (!q) return;
          e.vx = q[0] - e.x;
          e.x += (q[0] - e.x) * 0.3;
          e.y += (q[1] - e.y) * 0.3;
        });
      }, 0)
    ],
    /* ── 2막 인형극 흥행사 ── */
    juktong: [
      T('몽둥이질', '큰 몽둥이가 방향을 바꾸며 세 번 내리친다', 2.5, (e, P) => {
        const k0 = floor(rand() * 3);
        for (let i = 0; i < 3; i++)
          nmAt(e, i * 0.8, () => {
            const k = (k0 + i) % 3,
              x = P.x,
              y = P.y - 3,
              s = 'nm_stick' + k,
              b2 = y + (k ? 57 : 13);
            nmBar(e, x, y, (k * PI) / 3, 104, 20, 0.88, {col: '#d8a868', fx: 'slam'});
            bkFall(s, x, b2, 0.88, 1);
            nmAt(e, 0.88, () => nmProp(e, s, x, b2, {life: 0.35, keep: 1}));
          });
      }),
      T('악어 인형', '위아래 이빨이 먼저, 가운데가 나중에 닫힌다', 3.2, (e, P) => {
        const s0 = P.x < e.x ? -1 : 1;
        for (const k of [0, 1])
          nmAt(e, k * 1.65, () => {
            const s = k ? -s0 : s0,
              x = P.x - s * 120,
              y = P.y - 3,
              a = s > 0 ? 0 : PI;
            for (const o of [-21, 21]) nmL(e, x, y + o, a, 172, 16, 0.95, {col: '#5a9a48'});
            nmL(e, x, y, a, 172, 22, 1.33, {col: '#5a9a48', fx: 'slam'});
            const p = nmProp(e, 'nm_croc', x, y + 21, {life: 1.6, flip: s < 0, sc: 1.4});
            nmRun(e, 0, 1.0, q => {
              p.x = x + s * 104 * q;
            });
            nmAt(e, 1.3, () => {
              p.spr = 'nm_crocshut';
              sfx('k_snap', p.x);
            });
          });
      })
    ],
    /* ── 3막 제보당의 야수 ── */
    heukho: [
      T('목덜미 물기', '등 뒤를 세 번 문다. 앞으로 달리면 빗나간다', 3, (e, P) => {
        for (let i = 0; i < 3; i++)
          nmAt(e, i * 1.05, () =>
            nmC(e, P.x - P.dirx * 20, P.y - P.diry * 18, 22, 0.85, {
              on2: w => {
                if (!e.dead) nmHop(e, w.x - P.dirx * 8, w.y, '#6a5a4a');
              }
            })
          );
      }, 0.8),
      T('양 떼 흩기', '놀란 양 떼가 세 줄로 지나간다. 줄 사이가 빈다', 2.1, (e, P) => {
        const s = P.x < e.x ? -1 : 1,
          a = s > 0 ? 0 : PI,
          x = P.x - s * 210;
        [-44, 44, 0].forEach((o, n) => {
          const y = P.y - 3 + o,
            t = 1 + n * 0.45;
          nmL(e, x, y, a, 420, 24, t, {col: '#d8d0b8'});
          for (let i = 0; i < 6; i++) bkRunner('nm_sheep', x - s * i * 7, y + (i % 3 - 1) * 5 + 3, a, 440, t + i * 0.09, 0.85, 1);
        });
      })
    ],
    /* ── 3막 늑대 띠를 두른 사내 ── */
    beomnam: [
      T('띠 후리기', '곧게 뻗은 띠가 끝에서 양옆으로 갈라진다', 1.6, (e, P) => {
        nmBack(e, P, 50);
        const a = nmA(e, P),
          L = min(130, max(50, hypot(P.x - e.x, P.y - e.y))),
          x = e.x,
          y = e.y - 4,
          X = x + cos(a) * L,
          Y = y + sin(a) * L;
        nmL(e, x, y, a, L + 7, 14, 0.8, {col: '#b88850'});
        nmAt(e, 0.55, () => {
          for (const s of [-1.1, 1.1]) nmL(e, X, Y, a + s, 66, 14, 0.95, {col: '#b88850'});
        });
        nmAt(e, 0.75, () => sfx('k_snap', x));
      }, 0.5),
      T('엎치락뒤치락', '늑대일 때는 둥글게, 사람일 때는 곧게 덮친다', 2.8, (e, P) => {
        const hop = w => {
          if (!e.dead) nmHop(e, w.x, w.y, '#8a6a4a');
        };
        nmC(e, P.x, P.y, 23, 0.85, {on2: hop});
        nmAt(e, 0.95, () => {
          nmBack(e, P, 40);
          const a = nmA(e, P),
            L = hypot(P.x - e.x, P.y - e.y) + 46;
          nmL(e, e.x, e.y - 3, a, L, 17, 0.8, {on2: w => hop({x: w.x + cos(a) * L, y: w.y + sin(a) * L + 3})});
        });
        nmAt(e, 1.85, () => nmC(e, P.x, P.y, 28, 0.95, {on2: hop, fx: 'slam'}));
      }, 0.5)
    ],
    /* ── 4막 흰 고래 ── */
    tanju: [
      T('물기둥 두 겹', '안쪽이 먼저, 바깥 고리가 다음에 솟는다', 1.7, (e, P) => {
        const x = P.x,
          y = P.y,
          r = rand() * TAU,
          up = (X, Y, sc) => nmProp(e, 'nm_spout', X, Y + 6, {life: 0.45, sc, up: 1, keep: 1});
        nmC(e, x, y, 26, 0.85, {col: '#7fc0ff'});
        nmAt(e, 0.8, () => up(x, y, 1));
        nmAt(e, 0.5, () => {
          for (let i = 0; i < 9; i++) {
            const a = r + (i / 9) * TAU,
              X = x + cos(a) * 52,
              Y = y + sin(a) * 52;
            nmC(e, X, Y, 15, 0.95, {col: '#7fc0ff'});
            nmAt(e, 0.9, () => up(X, Y, 0.7));
          }
        });
      }),
      T('되돌아오는 작살', '흩어진 작살이 고래에게 돌아간다. 그 사이를 비운다', 1.9, (e, P) => {
        nmBack(e, P, 50);
        const r = rand() * TAU;
        for (let i = 0; i < 5; i++) {
          const a = i ? r + (i / 4) * TAU : nmA(e, P),
            d = i ? rnd(34, 72) : 40,
            x = P.x + cos(a) * d,
            y = P.y + sin(a) * d;
          nmC(e, x, y, 10, 0.7, {col: '#b0bcc8'});
          bkFall('nm_harpoon', x, y, 0.7, 1);
          nmAt(e, 0.7, () => nmProp(e, 'nm_harpoon', x, y + 2, {life: 0.95}));
          nmAt(e, 0.9, () => {
            const q = atan2(e.y - 4 - y, e.x - x),
              L = hypot(e.x - x, e.y - 4 - y);
            nmL(e, x, y, q, L, 12, 0.85, {col: '#b0bcc8'});
            bkRunner('nm_harpoon', x, y, q, L, 0.85, 0.25);
          });
        }
      }, 0.7)
    ],
    /* ── 4막 곡마단의 어미 곰 ── */
    gomnaru: [
      T('공 굴리기', '커다란 공이 굴러와 튕기며 꺾인다', 2.6, (e, P) => {
        nmBack(e, P, 50);
        let x = e.x,
          y = e.y - 2;
        const p = nmProp(e, 'nm_ball', x, y + 15);
        for (let i = 0; i < 3; i++)
          nmAt(e, i * 0.8, () => {
            const a = atan2(P.y - 3 - y, P.x - x),
              x0 = x,
              y0 = y;
            nmL(e, x, y, a, 124, 22, 0.85, {col: '#d86a5a'});
            x += cos(a) * 124;
            y += sin(a) * 124;
            const x1 = x,
              y1 = y;
            nmRun(e, 0.62, 0.95, k => {
              p.x = x0 + (x1 - x0) * k;
              p.y = y0 + (y1 - y0) * k + 15 - sin(k * PI) * 9;
            });
          });
      }),
      T('꿀단지', '깨진 꿀이 발을 붙잡고 새끼들이 그리로 달려든다', 2.6, (e, P) => {
        const r = rand() * TAU;
        for (let i = 0; i < 3; i++) {
          const a = r + i * 2.09,
            d = i ? 42 : 0,
            x = P.x + cos(a) * d,
            y = P.y + sin(a) * d;
          nmC(e, x, y, 16, 0.85, {col: '#e8a83a', on2: () => nmZone(e, x, y, 22, 3, {slow: 1, col: '#e8a83a'})});
          G.fx.push({t: 'runner', spr: 'nm_pot', x: e.x, y: e.y - 12, vx: (x - e.x) / 0.85, vy: (y + 6 - e.y + 12) / 0.85, life: 0.85, max: 0.85, sc: 1});
          nmAt(e, 1.15 + i * 0.28, () => {
            const q = atan2(y - 3 - e.y, x - e.x),
              L = hypot(x - e.x, y - e.y) + 24;
            nmL(e, e.x, e.y - 3, q, L, 15, 0.85, {col: '#a8744a'});
            bkRunner('gomsaekki', e.x, e.y + 2, q, L, 0.85, 0.3, 1.2);
          });
        }
      })
    ],
    /* ── 5막 검은 수도사 ── */
    palcheok: [
      T('켜진 차례', '촛불 다섯이 켜진 차례대로 터진다', 2.7, (e, P) => {
        const x = P.x,
          y = P.y,
          r = rand() * TAU,
          s = nmSide();
        for (let i = 0; i < 5; i++)
          nmAt(e, i * 0.22, () => {
            const a = r + (s * i * TAU) / 5,
              X = x + cos(a) * 30,
              Y = y + sin(a) * 30;
            nmC(e, X, Y, 25, 1.25 + i * 0.13, {col: '#ffcf6a'});
            nmProp(e, 'nm_candle', X, Y + 6, {life: 1.25 + i * 0.13, up: 1});
          });
      }),
      T('무너지는 회랑', '양옆의 기둥이 번갈아 쓰러진다', 2.3, (e, P) => {
        const a = atan2(P.diry, P.dirx),
          nx = -sin(a),
          ny = cos(a),
          x = P.x,
          y = P.y - 3,
          s0 = nmSide();
        for (let i = 0; i < 6; i++) {
          const s = i % 2 ? s0 : -s0,
            X = x + cos(a) * (i * 32 - 64) + nx * s * 64,
            Y = y + sin(a) * (i * 32 - 64) + ny * s * 64,
            t = 0.9 + i * 0.24;
          nmL(e, X, Y, atan2(-s * ny, -s * nx), 74, 20, t, {col: '#8a8a9a', fx: 'slam'});
          nmProp(e, 'nm_pillar', X, Y + 6, {life: t});
          nmAt(e, t, () => {
            for (let q = 1; q < 5; q++) particle(X - nx * s * q * 16, Y - ny * s * q * 16, '#9a9aaa', 4, 40, 0.5);
          });
        }
      })
    ],
    /* ── 5막 푸카 ── */
    gildal: [
      T('거친 승마', '말이 되어 둘레를 돌다가 한가운데로 뛰어든다', 2.3, (e, P) => {
        const x = P.x,
          y = P.y,
          s = nmSide(),
          a0 = atan2(e.y - y, e.x - x),
          at = i => a0 + (s * i * TAU) / 10;
        for (let i = 0; i < 10; i++) nmC(e, x + cos(at(i)) * 47, y + sin(at(i)) * 47, 13, 0.8 + i * 0.07, {col: '#8a84a0'});
        nmDash(e, e.x, e.y, x + cos(a0) * 47, y + sin(a0) * 47, 0.45, 0.35);
        nmRun(e, 0.8, 1.5, k => {
          const a = at(k * 10);
          e.vx = -sin(a) * s;
          e.x = x + cos(a) * 47;
          e.y = y + sin(a) * 47;
        });
        nmAt(e, 1.05, () => nmL(e, x + cos(a0) * 58, y - 3 + sin(a0) * 58, a0 + PI, 116, 20, 0.95, {col: '#8a84a0'}));
        nmDash(e, x + cos(a0) * 47, y + sin(a0) * 47, x - cos(a0) * 52, y - sin(a0) * 52, 1.98, 0.2);
      }, 0),
      T('갈지자 뜀박질', '염소가 되어 좌우로 뛰며 다가온다', 2.4, (e, P) => {
        nmForm(e, 'nm_goat');
        nmBack(e, P, 70);
        const a = nmA(e, P),
          d = hypot(P.x - e.x, P.y - e.y),
          x = e.x,
          y = e.y,
          s = nmSide(),
          hop = w => {
            if (e.dead) return;
            e.vx = w.x - e.x;
            nmHop(e, w.x, w.y, '#5a6490');
          };
        for (let i = 0; i < 4; i++) {
          const q = ((i + 1) / 5) * d * 1.1,
            o = (i % 2 ? s : -s) * 24;
          nmC(e, x + cos(a) * q - sin(a) * o, y + sin(a) * q + cos(a) * o, 20, 0.8 + i * 0.3, {col: '#8a84a0', on2: hop});
        }
        nmAt(e, 1.2, () => nmC(e, P.x, P.y, 23, 0.9, {col: '#8a84a0', on2: hop}));
      }, 0)
    ],
    /* ── 6막 램턴 벌레 ── */
    sadu: [
      T('잘린 토막', '토막 셋이 구불구불 기어와 터진다', 1.8, (e, P) => {
        const a0 = nmA(e, P);
        for (const s of [-1, 0, 1]) {
          const a = a0 + s * 0.55,
            ph = rand() * TAU,
            x = e.x,
            y = e.y,
            L = [];
          for (let j = 0; j < 7; j++) {
            const q = 24 + j * 22,
              o = sin(j * 1.15 + ph) * 20;
            L.push([x + cos(a) * q - sin(a) * o, y + sin(a) * q + cos(a) * o]);
            nmC(e, L[j][0], L[j][1], 13, 0.8 + j * 0.14, {col: '#7a8a4a'});
          }
          const p = nmProp(e, 'nm_wormbit', x, y + 6, {life: 1.75});
          nmRun(e, 0.6, 1.66, k => {
            const u = k * 6,
              i = min(5, floor(u)),
              f = u - i;
            p.x = L[i][0] + (L[i + 1][0] - L[i][0]) * f;
            p.y = L[i][1] + (L[i + 1][1] - L[i][1]) * f + 6;
          });
        }
      }),
      T('우물', '우물이 끌어당기고 그 속에서 벌레가 솟는다', 1.9, (e, P) => {
        const a = rand() * TAU,
          x = P.x + cos(a) * 46,
          y = P.y + sin(a) * 38;
        nmProp(e, 'nm_well', x, y + 14);
        nmPull(e, {x, y}, 28, 1.6);
        nmC(e, x, y, 46, 1.65, {
          col: '#7a8a4a',
          fx: 'slam',
          on2: () => {
            if (e.dead) return;
            nmHop(e, x, y, '#5a7a4a');
            nmRing(e, x, y - 6, 8, 55, rand());
          }
        });
      }, 0.8)
    ],
    /* ── 6막 떠도는 망자 ── */
    yeogwi: [
      T('관 속의 종', '종이 울린 자리로 세 방향에서 넋이 몰려든다', 2.2, (e, P) => {
        const x = P.x,
          y = P.y,
          r = rand() * PI;
        nmProp(e, 'nm_bell', x, y - 4);
        sfx('k_clock', x);
        for (let i = 0; i < 3; i++) {
          const a = r + (i * PI) / 3,
            t = 1.05 + i * 0.34;
          nmBar(e, x, y - 3, a, 148, 13, t, {col: '#9adcb8'});
          for (const s of [0, PI]) bkRunner('nm_wick', x - cos(a + s) * 78, y - 3 - sin(a + s) * 78, a + s, 78, t, 0.3);
        }
        nmC(e, x, y, 22, 2.1, {col: '#9adcb8'});
      }),
      T('시체 길의 촛불', '불빛이 앞서간 길로 장례 행렬이 뒤따른다', 2.2, (e, P) => {
        const a = rand() * TAU,
          bend = nmSide() * 44,
          x = P.x,
          y = P.y,
          at = u => {
            const q = (u - 0.5) * 220,
              o = bend * 4 * (u - 0.5) ** 2;
            return [x + cos(a) * q - sin(a) * o, y + sin(a) * q + cos(a) * o];
          };
        const wick = nmProp(e, 'nm_wick', ...at(0), {life: 1.1, up: 1});
        nmRun(e, 0, 0.95, k => {
          [wick.x, wick.y] = at(k);
          if (vrand() < 0.5) particle(wick.x, wick.y - 4, '#8affd0', 1, 10, 0.6);
        });
        for (let j = 0; j < 10; j++) {
          const u = 0.05 + j * 0.1;
          nmAt(e, u * 0.95, () => nmC(e, ...at(u), 15, 1.08 + j * 0.01, {col: '#6aff9a'}));
        }
        const bier = nmProp(e, 'nm_bier', ...at(0), {life: 2.2, flip: cos(a) < 0});
        nmRun(e, 1.05, 2.1, k => {
          [bier.x, bier.y] = at(k);
          bier.y += 12;
        });
      })
    ],
    /* ── 7막 뤼베찰 ── */
    daein: [
      T('순무 인형', '둘러선 순무 인형이 하나씩 시들며 터진다', 2.8, (e, P) => {
        const x = P.x,
          y = P.y,
          r = rand() * TAU,
          s = nmSide();
        for (let i = 0; i < 7; i++) {
          const a = r + (s * i * TAU) / 7,
            X = x + cos(a) * 58,
            Y = y + sin(a) * 54;
          nmProp(e, 'nm_turnip', X, Y + 8, {life: 1.1 + i * 0.2});
          nmAt(e, 0.2 + i * 0.2, () => nmC(e, X, Y, 20, 0.9, {col: '#b8a070'}));
        }
        nmAt(e, 1.8, () => nmC(e, x, y, 33, 0.95, {col: '#b8a070', fx: 'slam'}));
      }),
      T('장난친 이정표', '이정표의 팔이 가리키는 길로 바위가 구른다', 2.4, (e, P) => {
        const r = rand() * TAU;
        for (let i = 0; i < 3; i++)
          nmAt(e, i * 0.6, () => {
            const a = r + i * 2.3,
              x = P.x + cos(a) * 70,
              y = P.y + sin(a) * 58,
              q = atan2(P.y - 3 - y, P.x - x);
            nmProp(e, 'nm_sign', x, y + 4, {life: 1.2, flip: cos(q) < 0});
            nmL(e, x, y, q, 180, 24, 1, {col: '#a89878', fx: 'slam'});
            bkRunner('bk_boulder', x, y + 2, q, 180, 1, 0.4, 2.4);
          });
      })
    ],
    /* ── 7막 타첼부름 ── */
    heukryong: [
      T('굴에서 굴로', '파 놓은 굴 사이를 세 번 가로지른다', 2.8, (e, P) => {
        let a = atan2(e.y - P.y, e.x - P.x),
          x = P.x + cos(a) * 64,
          y = P.y + sin(a) * 56;
        nmHop(e, x, y, '#dfe6ee');
        nmProp(e, 'nm_hole', x, y + 6);
        for (let i = 0; i < 3; i++)
          nmAt(e, i * 0.88, () => {
            const q = atan2(P.y - 3 - y, P.x - x) + rnd(-0.12, 0.12),
              x0 = x,
              y0 = y;
            x += cos(q) * 128;
            y += sin(q) * 116;
            nmProp(e, 'nm_hole', x, y + 6);
            nmL(e, x0, y0 - 3, atan2(y - y0, x - x0), hypot(x - x0, y - y0), 20, 0.88, {col: '#8a7a9a'});
            nmDash(e, x0, y0, x, y, 0.8, 0.16);
          });
      }, 0),
      T('몸을 말아 구르기', '굴러간 자리에 독한 자국이 남는다', 2.6, (e, P) => {
        nmBack(e, P, 60);
        for (const k of [0, 1])
          nmAt(e, k * 1.3, () => {
            const a = nmA(e, P),
              x = e.x,
              y = e.y,
              L = 170;
            nmForm(e, 'nm_curl');
            nmL(e, x, y - 3, a, L, 22, 0.9, {col: '#8a7a9a'});
            nmDash(e, x, y, x + cos(a) * L, y + sin(a) * L, 0.82, 0.3);
            for (let j = 1; j <= 5; j++) nmAt(e, 0.88 + j * 0.05, () => nmZone(e, x + cos(a) * j * 32, y + sin(a) * j * 32, 11, 2, {kind: 'miasma', col: '#7fb07a'}));
          });
      }, 0)
    ],
    /* ── 8막 가브리엘의 사냥개 ── */
    cheongu: [
      T('세 방향의 울음', '짖는 소리가 난 쪽에서 차례로 내달린다', 2.1, (e, P) => {
        const r = rand() * TAU;
        for (let i = 0; i < 3; i++)
          nmAt(e, i * 0.55, () => {
            const a = r + i * 2.09,
              x = P.x - cos(a) * 170,
              y = P.y - 3 - sin(a) * 170;
            nmL(e, x, y, a, 340, 22, 0.9, {col: '#aab4c8'});
            for (const q of [0, 26, 52]) bkRunner('bk_hound', x - cos(a) * q, y - sin(a) * q + 4, a, 380, 0.9, 0.5, 2);
          });
      }),
      T('기러기 떼', 'V자로 훑고 간다. V자 안쪽이 빈다', 2, (e, P) => {
        const a = rand() * TAU,
          x = P.x,
          y = P.y - 3;
        [-1, 0, 1].forEach((k, i) => {
          const X = x + cos(a) * (k * 64 + 13),
            Y = y + sin(a) * (k * 64 + 13);
          for (const s of [-1, 1]) nmL(e, X, Y, a + PI + s * 0.72, 150, 15, 0.95 + i * 0.38, {col: '#c8c2b4'});
        });
        for (let j = -3; j <= 3; j++) {
          const q = abs(j) * 24,
            X = x - cos(a) * (200 + q) - sin(a) * j * 20,
            Y = y - sin(a) * (200 + q) + cos(a) * j * 20;
          bkRunner('nm_goose', X, Y, a, 480, 1.35, 1.1);
        }
        nmAt(e, 0.8, () => sfx('k_flap', x));
      })
    ],
    /* ── 8막 큰소용돌이 ── */
    keunmegi: [
      T('꺾인 돛대', '부러진 돛대가 빙글 돌며 떠내려온다', 2.1, (e, P) => {
        const a = nmA(e, P),
          k0 = floor(rand() * 6),
          s = nmSide();
        for (let i = 0; i < 6; i++) {
          const x = P.x + cos(a) * (i * 26 - 74),
            y = P.y - 3 + sin(a) * (i * 26 - 74),
            q = (k0 + s * i + 60) % 6,
            t = 0.85 + i * 0.22;
          nmBar(e, x, y, (q * PI) / 6, 84, 13, t, {col: '#b0804e'});
          nmAt(e, t - 0.22, () => nmProp(e, 'nm_mast' + q, x, y + 47, {life: 0.26}));
        }
      }),
      T('떠도는 통', '물살이 모두 휩쓴다. 떠 있는 통 곁만 안전하다', 3.9, (e, P) => {
        G.tide = null; // 이 동안은 밀물과 썰물이 쉰다
        const x = P.x,
          y = P.y,
          r = rand() * TAU,
          s = nmSide(),
          B = [0, PI].map(o => ({o, p: nmProp(e, 'nm_barrel', x, y, {up: 1})}));
        nmRun(e, 0, 3.9, k => {
          for (const q of B) {
            const a = r + q.o + s * k * 2.4;
            q.x = x + cos(a) * 52;
            q.y = y + sin(a) * 46;
            q.p.x = q.x;
            q.p.y = q.y + 10 + sin(G.time * 5 + q.o) * 1.5;
          }
        });
        for (const q of B) {
          q.x = x + cos(r + q.o) * 52;
          q.y = y + sin(r + q.o) * 46;
        }
        const safe = () => B.map(o => ({o, r: 25}));
        nmFlood(e, safe(), 1.9, {col: '#3a9ad8'});
        nmAt(e, 2.1, () => nmFlood(e, safe(), 1.7, {col: '#3a9ad8'}));
      }, 0.8)
    ],
    /* ── 9막 빛나는 소년 ── */
    taejagwi: [
      T('숨바꼭질', '빛이 꺼졌다가 가까운 곳에서 세 번 켜진다', 2.8, (e, P) => {
        for (let i = 0; i < 3; i++)
          nmAt(e, i * 0.95, () => {
            const a = rand() * TAU;
            nmHop(e, P.x + cos(a) * 34, P.y + sin(a) * 32, '#fff2b0');
            nmC(e, e.x, e.y, 36, 0.9, {col: '#fff2b0'});
          });
      }, 0),
      T('그림자 자리', '온 방이 환해진다. 그림자 두 곳만 안전하다', 3.3, (e, P) => {
        for (const k of [0, 1])
          nmAt(e, k * 1.7, () => {
            const a = rand() * TAU,
              S = [0, 2.5].map(o => ({x: P.x + cos(a + o) * 50, y: P.y + sin(a + o) * 44, r: 22}));
            nmFlood(e, S, 1.55, {col: '#fff2b0', shade: 1});
          });
      }, 0.8)
    ],
    /* ── 9막 시체 도굴꾼 ── */
    samdugumi: [
      T('파 놓은 구덩이', '가는 길 앞에 구덩이가 한 줄로 파인다', 1.6, (e, P) => {
        const a = atan2(P.diry, P.dirx),
          x = P.x,
          y = P.y;
        for (const k of [0, 1])
          for (let i = -2; i <= 2; i++) {
            const X = x + cos(a) * k * 46 - sin(a) * (i * 31 + k * 15),
              Y = y + sin(a) * k * 46 + cos(a) * (i * 31 + k * 15);
            nmC(e, X, Y, 16, 0.85 + k * 0.5, {
              col: '#8a7a5a',
              clean: 1, // 금 대신 구덩이가 남는다
              on2: () => {
                if (e.dead) return;
                nmZone(e, X, Y, 14, 3.2, {slow: 1, col: '#5a544c'});
                nmProp(e, 'nm_pit', X, Y + 9, {life: 3.2, keep: 1});
              }
            });
          }
      }),
      T('자루 씌우기', '자루가 세 번 덮친다. 갈수록 커진다', 2.7, (e, P) => {
        [[20, 0.8, 0.7], [29, 0.95, 1], [40, 1.15, 1.4]].forEach(([r, t, sc], i) =>
          nmAt(e, i * 0.8, () => {
            const x = P.x,
              y = P.y;
            nmC(e, x, y, r, t, {col: '#a08456', fx: i === 2 ? 'slam' : undefined});
            bkFall('nm_sack', x, y + r * 0.5, t, sc);
          })
        );
      })
    ],
    /* ── 10막 가면 쓴 손님 ── */
    yeongno: [
      T('왈츠', '세 박자로 터진다. 큰 것 하나, 작은 것 둘', 3.4, (e, P) => {
        const r = rand() * TAU;
        for (let i = 0; i < 3; i++)
          nmAt(e, i * 0.96, () => {
            const x = P.x,
              y = P.y,
              a = r + i * 1.1;
            nmC(e, x, y, 23, 0.85, {col: '#c88ad8'});
            [-1, 1].forEach((s, j) => nmC(e, x + cos(a) * s * 38, y + sin(a) * s * 38, 15, 1.17 + j * 0.32, {col: '#c88ad8'}));
            for (const q of [0.85, 1.17, 1.49]) nmAt(e, q - 0.02, () => sfx('k_tick', x));
          });
      }),
      T('접는 부채', '빛줄기가 부채처럼 펴졌다가 도로 접힌다', 2.2, (e, P) => {
        nmBack(e, P, 76);
        const a = nmA(e, P),
          x = e.x,
          y = e.y - 5;
        for (const [o, i] of [[0, 0], [0.42, 1], [-0.42, 1], [0.84, 2], [-0.84, 2]]) {
          nmL(e, x, y, a + o, 175, 11, 0.8 + i * 0.16, {col: '#c88ad8'});
          nmAt(e, 0.75 + (2 - i) * 0.2, () => nmL(e, x, y, a + o, 175, 11, 0.85, {col: '#c88ad8'}));
        }
      }, 0.5)
    ],
    /* ── 10막 성을 삼키는 불 ── */
    hwama: [
      T('번지는 융단', '융단을 따라 불이 번져 온다', 2.1, (e, P) => {
        nmBack(e, P, 60);
        const a = nmA(e, P),
          x = e.x,
          y = e.y - 3;
        for (let i = 0; i < 6; i++) {
          const X = x + cos(a) * (22 + i * 34),
            Y = y + sin(a) * (22 + i * 34);
          nmBar(e, X, Y, a, 34, 34, 0.85 + i * 0.17, {
            col: '#ff6a2a',
            on2: () => {
              if (!e.dead) nmZone(e, X, Y + 3, 14, 1.8, {kind: 'fire', col: '#ff6a2a'});
            }
          });
        }
      }, 0.5),
      T('무너지는 들보', '타는 들보가 엇갈려 떨어진다', 2.2, (e, P) => {
        const A5 = [-0.9, -0.45, 0, 0.45, 0.9],
          k0 = floor(rand() * 5);
        for (let i = 0; i < 5; i++) {
          const q = (k0 + i * 2) % 5,
            x = P.x + (i ? rnd(-54, 54) : 0),
            y = P.y - 3 + (i ? rnd(-46, 46) : 0),
            t = 0.9 + i * 0.26,
            h = (abs(sin(A5[q])) * 144 + 26) * 0.4;
          nmBar(e, x, y, A5[q], 118, 18, t, {col: '#ff6a2a', fx: 'slam'});
          bkFall('nm_beam' + q, x, y + h - 4, t, 1);
          nmAt(e, t, () => nmProp(e, 'nm_beam' + q, x, y + h, {life: 0.4, keep: 1}));
        }
      })
    ]
  });
}
