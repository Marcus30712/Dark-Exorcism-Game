/* v0.69 중간 보스 열의 새 기술 스물. 틀은 08e, 그림은 08f, 출처와 첫 수는 설계서. f(e, P)를 읽는 법은 08g 머리에.
   박자 수는 nmBeats(e, n): 변신한 뒤에는 한 박자 더 이어지고, 그만큼 끝의 셋째 값(more)만큼 길어진다 */
{
  const {cos, sin, PI, atan2, hypot, min, max, floor} = Math,
    T = nmT;
  const beats = (e, n, gap, f, x) => {
    for (let k = 0; k < nmBeats(e, n, x); k++) nmAt(e, k * gap, () => f(k));
  };
  /* 분필 글자의 획: 가로 세로 −0.5~0.5. at = 퇴마사가 서 있게 되는 자리(획 위) */
  const LETTER = {
    A: {at: [0, 0.08], s: [[-0.5, 0.5, 0, -0.5], [0, -0.5, 0.5, 0.5], [-0.28, 0.08, 0.28, 0.08]]},
    N: {at: [0, 0], s: [[-0.45, 0.5, -0.45, -0.5], [-0.45, -0.5, 0.45, 0.5], [0.45, 0.5, 0.45, -0.5]]},
    K: {at: [0.04, -0.2], s: [[-0.4, -0.5, -0.4, 0.5], [0.45, -0.5, -0.4, 0.08], [-0.1, -0.1, 0.48, 0.5]]},
    E: {at: [0, 0], s: [[-0.4, -0.5, -0.4, 0.5], [-0.4, -0.5, 0.45, -0.5], [-0.4, 0, 0.32, 0], [-0.4, 0.5, 0.45, 0.5]]},
    Y: {at: [0, 0], s: [[-0.45, -0.5, 0, 0], [0.45, -0.5, 0, 0], [0, 0, 0, 0.5]]},
    H: {at: [0, 0], s: [[-0.42, -0.5, -0.42, 0.5], [-0.42, 0, 0.42, 0], [0.42, -0.5, 0.42, 0.5]]}
  };
  Object.assign(NEWM, {
    /* ── 1막 스프링힐드 잭 ── */
    yagwang: [
      T('가짜 그림자', '그림자 셋 가운데 끝까지 남는 곳에 내려앉는다', 1.75, (e, P) =>
        beats(e, 1, 1.75, () => {
          const r = rand() * TAU,
            S = [0, 1, 2].map(i => [P.x + (i ? cos(r + i * 2.6) * 50 : 0), P.y + (i ? sin(r + i * 2.6) * 44 : 0)]),
            real = rand() < 0.55 ? 0 : 1 + floor(rand() * 2);
          S.forEach(([x, y], i) => nmProp(e, 'nm_shade', x, y + 10, {life: i === real ? 1.65 : 0.85, al: 0.85, sc: 1.2}));
          nmAt(e, 0.8, () => {
            const [x, y] = S[real];
            nmC(e, x, y, 26, 0.92, {
              col: '#8ab8ff',
              fx: 'slam',
              on2: () => {
                if (!e.dead) nmHop(e, x, y, '#6aa8ff');
              }
            });
          });
        }), 0.6, 1.75),
      T('벗어 던진 외투', '외투가 건너편에 떨어져 양쪽에서 불을 뿜는다', 2.2, (e, P) => {
        nmBack(e, P, 56);
        const a = nmA(e, P),
          x0 = e.x,
          y0 = e.y,
          x = P.x + cos(a) * 66,
          y = P.y + sin(a) * 60,
          c = nmProp(e, 'nm_cloak', x0, y0);
        nmC(e, x, y, 18, 0.8, {col: '#8ab8ff'});
        nmRun(e, 0, 0.8, k => {
          c.x = x0 + (x - x0) * k;
          c.y = y0 + (y + 8 - y0) * k - sin(k * PI) * 44;
        });
        nmAt(e, 1, () =>
          beats(e, 2, 0.6, i => {
            for (const [X, Y] of [[e.x, e.y - 12], [x, y - 8]]) {
              const q = atan2(P.y - 3 - Y, P.x - X) + (i % 2 ? 0.14 : 0);
              for (let j = -2; j <= 2; j++) nmShot(e, X, Y, q + j * 0.28, 80, {col: '#8ad0ff'});
            }
          })
        );
      }, 0.5, 0.6)
    ],
    /* ── 2막 늑대인간 ── */
    jangsan: [
      T('부르는 목소리', '목소리에 발이 끌려간다. 버티며 멀어진다', 1.75, (e, P) =>
        beats(e, 1, 1.95, () => {
          nmBack(e, P, 62);
          sfxBoss(e, 'cry');
          nmPull(e, e, 40, 1.6);
          nmC(e, e.x, e.y, 54, 1.65, {col: '#c8d0e0', fx: 'slam'});
          for (let j = 0; j < 5; j++) nmAt(e, j * 0.3, () => G.fx.push({t: 'ring', x: e.x, y: e.y - 8, r: 6, maxR: 120, col: '#c8d0e0', life: 0.6, max: 0.6}));
        }), 0, 1.95),
      T('엇갈린 무리', '늑대 무리가 X자로 엇갈려 지나간다', 1.45, (e, P) =>
        beats(e, 1, 1.35, () => {
          const r = rand() * TAU,
            x = P.x,
            y = P.y - 3;
          [-0.55, 0.55].forEach((o, i) => {
            const a = r + o,
              X = x - cos(a) * 190,
              Y = y - sin(a) * 190,
              t = 0.9 + i * 0.36;
            nmL(e, X, Y, a, 380, 28, t, {col: '#8a90a8'});
            for (let j = 0; j < 5; j++) {
              const v = (j % 2 ? 6 : -6) * (j ? 1 : 0);
              bkRunner('nm_wolf', X - cos(a) * j * 24 - sin(a) * v, Y - sin(a) * j * 24 + cos(a) * v + 5, a, 420, t, 0.55, 1);
            }
          });
        }), undefined, 1.35)
    ],
    /* ── 3막 저주받은 멧돼지 ── */
    geumdwaeji: [
      T('빗살', '나란한 줄이 빗살처럼 찍힌다. 살 사이에 선다', 1.82, (e, P) => {
        const a = rand() * PI,
          x = P.x,
          y = P.y - 3;
        beats(e, 2, 0.88, k => {
          for (let j = -3; j <= 3; j++) {
            const o = (j + (k % 2) / 2) * 44;
            nmBar(e, x - sin(a) * o, y + cos(a) * o, a, 250, 12, 0.88, {col: '#b8a888'});
          }
        });
      }, undefined, 0.88),
      T('면도칼과 가위', '면도칼이 반 바퀴를 베고 가위가 엇갈려 닫힌다', 2.6, (e, P) => {
        nmBack(e, P, 50);
        const a = nmA(e, P),
          s = nmSide();
        for (let i = 0; i < 8; i++) nmL(e, e.x, e.y - 5, a + s * (i - 3.4) * 0.42, 118, 15, 0.85 + i * 0.1, {col: '#b0b8c4'});
        nmAt(e, 1, () =>
          beats(e, 1, 1.2, k => {
            const q = nmA(e, P) + k * s * 1.1,
              X = P.x + cos(q) * 48,
              Y = P.y - 3 + sin(q) * 48;
            [0.55, 0.25, 0].forEach((o, i) => {
              for (const u of o ? [-o, o] : [0]) nmBar(e, X, Y, q + u, 180, 15, 0.88 + i * 0.32, {col: '#b0b8c4'});
            });
            nmAt(e, 1.5, () => sfx('k_snap', X));
          })
        );
      }, 0.35, 1.2)
    ],
    /* ── 4막 거대 바닷가재 ── */
    geodaeha: [
      T('긴 더듬이', '더듬이 둘이 시곗바늘처럼 바닥을 훑는다', 1.9, (e, P) => {
        nmBack(e, P, 72);
        const a = nmA(e, P),
          x = e.x,
          y = e.y - 8,
          s = nmSide();
        beats(e, 1, 1.4, k => {
          for (const q of [-1, 1]) for (let i = 0; i < 6; i++) nmL(e, x, y, a + q * (i * 0.36 - 0.9 + (k % 2) * 0.18) * s, 175, 10, 0.85 + i * 0.2, {col: '#e8745a'});
        });
      }, 0.15, 1.4),
      T('짝짝이 집게', '큰 집게는 넓게 부수고 작은 집게는 길게 자른다', 1.15, (e, P) => {
        nmBack(e, P, 64);
        const s0 = nmSide();
        beats(e, 1, 1.45, k => {
          const a = nmA(e, P),
            s = k % 2 ? -s0 : s0,
            nx = -sin(a) * s,
            ny = cos(a) * s,
            X = P.x - nx * 26,
            Y = P.y - ny * 26;
          nmC(e, X, Y, 38, 1.05, {col: '#e8745a', fx: 'slam'});
          bkFall('nm_claw', X, Y + 14, 1.05, 2);
          for (const o of [16, 54, 92]) nmL(e, e.x, e.y - 8, atan2(P.y - 3 + ny * o - e.y + 8, P.x + nx * o - e.x), 175, 11, 1.05, {col: '#e8745a'});
          nmAt(e, 1.05, () => {
            nmProp(e, 'nm_claw', X, Y + 14, {life: 0.4, sc: 2, keep: 1});
            sfx('k_snap', e.x);
          });
        });
      }, 0.3, 1.45)
    ],
    /* ── 5막 체인질링 ── */
    yeommae: [
      T('피리 소리', '피리 소리에 발이 좌우로 끌린다. 반대로 걸어 버틴다', 2.3, (e, P) => {
        const s0 = nmSide();
        beats(e, 2, 1.2, k => {
          const s = k % 2 ? -s0 : s0;
          nmWind(e, s * 40, 0, 1);
          nmBar(e, P.x + s * 36, P.y - 3, PI / 2, 230, 34, 1.05, {col: '#b8d86a'});
          for (let j = 0; j < 6; j++) G.fx.push({t: 'runner', spr: 'nm_note', x: P.x - s * vrnd(20, 90), y: P.y + vrnd(-70, 70), vx: s * 70, vy: vrnd(-8, 8), wait: j * 0.12, life: 0.9, max: 0.9, sc: 1});
        });
      }, 0.6, 1.2),
      T('달걀 껍데기', '껍데기 여섯이 차례로 끓어 넘쳐 거품을 튀긴다', 3, (e, P) => {
        const x = P.x,
          y = P.y,
          r = rand() * TAU,
          s = nmSide(),
          n = nmBeats(e, 6, 2);
        for (let i = 0; i < n; i++) {
          const a = r + (s * i * TAU) / n,
            X = x + cos(a) * 58,
            Y = y + sin(a) * 54;
          nmProp(e, 'nm_shell', X, Y + 8, {life: 0.95 + i * 0.25});
          nmAt(e, i * 0.25, () =>
            nmC(e, X, Y, 20, 0.9, {
              col: '#5ac8d8',
              on2: () => {
                if (!e.dead) nmRing(e, X, Y - 4, 9, 62, rand() * TAU, undefined, {col: '#dff0ff'});
              }
            })
          );
        }
      }, undefined, 0.5)
    ],
    /* ── 6막 붉은 죽음 ── */
    yeoksin: [
      T('빈 수의', '수의만 남기고 등 뒤로 간다. 남은 수의가 터진다', 1.6, (e, P) =>
        beats(e, 1, 1.6, () => {
          const a = nmA(e, P),
            x = P.x - cos(a) * 34,
            y = P.y - sin(a) * 30;
          nmProp(e, 'nm_shroud', x, y + 6, {life: 1.2});
          nmHop(e, P.x + cos(a) * 66, P.y + sin(a) * 60, '#c23b2a');
          nmC(e, x, y, 44, 1.2, {
            col: '#ff5a4a',
            fx: 'slam',
            on2: () => {
              if (!e.dead) nmRing(e, x, y - 8, 12, 62, rand() * TAU, undefined, {col: '#efe6d2'});
            }
          });
          nmAt(e, 0.7, () => {
            const q = atan2(P.y - 3 - (e.y - 12), P.x - e.x);
            for (const j of [-1, 0, 1]) nmShot(e, e.x, e.y - 12, q + j * 0.32, 78, {col: '#ff6a5a'});
          });
        }), 0.5, 1.6),
      T('멎은 춤', '시계가 울리면 그 자리에 멈춰 선 이만 산다', 2.45, (e, P) => {
        nmBack(e, P, 64); // 멈춰 선 사람에게 몸이 닿지 않게: 물러나서 거의 서 있다
        beats(e, 2, 1.35, () => {
          sfx('k_clock', e.x);
          G.fx.push({t: 'ring', x: e.x, y: e.y - 10, r: 8, maxR: 140, col: '#e8c264', life: 0.5, max: 0.5});
          nmFlood(e, [{x: P.x, y: P.y, r: 17}], 1, {col: '#e2574a'});
        });
      }, 0.25, 1.35)
    ],
    /* ── 7막 이름 없는 피조물 ── */
    baekdusan: [
      T('개썰매', '개썰매가 크게 휘어 지나간다. 두 대째는 바로 옆을 달린다', 2.2, (e, P) => {
        const s0 = nmSide();
        beats(e, 1, 1.5, k => {
          const s = k % 2 ? -s0 : s0,
            bend = nmSide() * 58,
            side = nmSide() * 54,
            x = P.x,
            y = P.y;
          for (const j of [0, 1]) {
            const at = u => [x + s * (u - 0.5) * 256, y + j * side + bend * 4 * (u - 0.5) ** 2],
              t0 = 0.92 + j * 0.34;
            nmAt(e, j * 0.2, () => {
              for (let i = 0; i < 9; i++) nmC(e, ...at(i / 8), 19, t0 - j * 0.2 + i * 0.07, {col: '#b8c8d8'});
            });
            const p = nmProp(e, 'nm_sled', ...at(0), {life: t0 + 0.75, flip: s < 0});
            nmRun(e, 0, t0 + 0.62, q => {
              const u = max(0, (q * (t0 + 0.62) - t0) / 0.6);
              [p.x, p.y] = at(min(1, u));
              p.y += 12;
              if (u > 0 && vrand() < 0.6) particle(p.x - s * 30, p.y - 2, '#e8f0f8', 1, 30, 0.4);
            });
          }
        });
      }, undefined, 1.5),
      T('통나무 굴리기', '통나무가 엇갈려 굴러온다. 끝의 빈틈으로 지난다', 1.84, (e, P) => {
        const x = P.x,
          s0 = nmSide();
        beats(e, 2, 0.76, k => {
          const X = x + (k % 2 ? -s0 : s0) * 53,
            y = P.y - 150;
          nmL(e, X, y, PI / 2, 300, 110, 1, {col: '#a87c4c'});
          bkRunner('nm_log', X, y + 12, PI / 2, 300, 1, 0.55, 0.92);
        });
      }, undefined, 0.76)
    ],
    /* ── 8막 해를 쫓는 늑대 ── */
    bulgae: [
      T('해 조각', '땅에 박힌 해 조각이 세 갈래 햇살을 뻗는다', 1.7, (e, P) =>
        beats(e, 1, 1.7, () => {
          const r = rand() * TAU;
          for (let i = 0; i < 3; i++) {
            const a = r + i * 2.09,
              d = i ? 48 : 0,
              x = P.x + cos(a) * d,
              y = P.y + sin(a) * d;
            nmC(e, x, y, 14, 0.8, {col: '#ffb03a'});
            bkFall('nm_sunbit', x, y + 4, 0.8, 1);
            nmAt(e, 0.8, () => {
              nmProp(e, 'nm_sunbit', x, y + 5, {life: 0.9, up: 1});
              const q = i ? atan2(P.y - 3 - y, P.x - x) : rand() * TAU;
              for (let j = 0; j < 3; j++) nmL(e, x, y, q + j * 2.094, 84, 12, 0.85, {col: '#ffb03a'});
            });
          }
        }), undefined, 1.7),
      T('삼킨 빛', '온 땅이 탄다. 늑대 곁만 안전하다', 1.5, (e, P) =>
        beats(e, 1, 1.5, k => {
          const a = rand() * TAU,
            d = 80 + (k % 2) * 6;
          nmHop(e, P.x + cos(a) * d, P.y + sin(a) * d * 0.9, '#ffb03a');
          nmFlood(e, [{o: e, r: 42}], 1.35, {col: '#ff8a2a'});
        }), 0.3, 1.5)
    ],
    /* ── 9막 저절로 불붙은 사내 ── */
    jigwi: [
      T('누런 기름', '기름이 번진 길을 따라 불이 달린다', 1.75, (e, P) =>
        beats(e, 1, 1.55, () => {
          nmBack(e, P, 56);
          const x = e.x,
            y = e.y,
            b2 = nmSide() * 15,
            a0 = nmA(e, P),
            side = (cos(a0) * P.diry - sin(a0) * P.dirx > 0 ? 1 : -1) * 0.5; // 두 번째 갈래는 걷던 쪽으로
          for (const a of [a0, a0 + side])
            for (let i = 0; i < 7; i++) {
              const q = 18 + i * 26,
                o = sin(i * 1.05) * b2,
                X = x + cos(a) * q - sin(a) * o,
                Y = y + sin(a) * q + cos(a) * o;
              nmAt(e, i * 0.04, () => nmZone(e, X, Y, 20, 1.1 + i * 0.03, {slow: 1, col: '#c8a83a'}));
              nmAt(e, 0.25, () => nmC(e, X, Y, 19, 0.82 + i * 0.07, {col: '#ff8a2a'}));
            }
        }), 0.4, 1.55),
      T('분필 글자', '커다란 글자가 획을 따라 탄다. 글자의 빈 곳에 선다', 2.9, (e, P) => {
        const K = Object.keys(LETTER);
        let was = -1;
        beats(e, 2, 1.3, () => {
          let i = floor(rand() * K.length);
          if (i === was) i = (i + 1) % K.length;
          was = i;
          const L = LETTER[K[i]],
            x = P.x - L.at[0] * 104,
            y = P.y - 3 - L.at[1] * 112;
          L.s.forEach(([ax, ay, bx, by], j) => {
            const dx = (bx - ax) * 104,
              dy = (by - ay) * 112;
            nmL(e, x + ax * 104, y + ay * 112, atan2(dy, dx), hypot(dx, dy), 15, 0.85 + j * 0.2, {col: '#ff9a4a'});
          });
        });
      }, undefined, 1.3)
    ],
    /* ── 10막 어릿광대 ── */
    jangjamari: [
      T('여덟 원숭이', '둘러선 원숭이가 둘씩 마주 뛰어든다', 2.7, (e, P) => {
        const x = P.x,
          y = P.y - 3,
          r = rand() * PI,
          s = nmSide(),
          n = nmBeats(e, 4, 2),
          at = a => [x + cos(a) * 80, y + sin(a) * 80 + 12],
          A = Array.from({length: 8}, (_, i) => nmProp(e, 'nm_ape', ...at(r + (s * i * PI) / 4), {life: e.nm.sec}));
        for (let k = 0; k < n; k++) {
          const a = r + (s * k * PI) / 4,
            [p, q2] = k < 4 ? [A[k], A[k + 4]] : [A[k], A[k - 4]]; // 다섯째부터는 자리를 바꾼 짝이 되돌아온다
          nmAt(e, k * 0.5, () => nmBar(e, x, y, a, 172, 18, 0.95, {col: '#b8784a'})); // 0.5초마다: 더 잦으면 직각인 두 줄이 겹쳐 십자가 된다
          nmRun(e, k * 0.5 + 0.82, k * 0.5 + 1.08, q => {
            const [ax, ay] = at(a),
              [bx, by] = at(a + PI),
              h = sin(q * PI) * 16;
            Object.assign(p, {x: ax + (bx - ax) * q, y: ay + (by - ay) * q - h});
            Object.assign(q2, {x: bx + (ax - bx) * q, y: by + (ay - by) * q - h});
          });
        }
      }, undefined, 0.9),
      T('흔들리는 샹들리에', '샹들리에가 좌우로 크게 흔들리며 쓸고 간다', 2.54, (e, P) => {
        const s0 = nmSide(),
          C = nmProp(e, 'nm_chand', P.x - s0 * 96, P.y - 130, {up: 1, sc: 1.2});
        beats(e, 2, 0.96, k => {
          const s = k % 2 ? -s0 : s0,
            x = P.x,
            y = P.y,
            at = u => {
              const th = s * (u - 0.5) * 1.9;
              return [x + sin(th) * 118, y - 118 + cos(th) * 118];
            },
            from = [C.x, C.y];
          for (let i = 0; i < 8; i++) nmC(e, ...at(i / 7), 20, 0.86 + i * 0.07, {col: '#ffcf6a'});
          nmRun(e, 0.4, 0.78, q => {
            const [X, Y] = at(0);
            C.x = from[0] + (X - from[0]) * q;
            C.y = from[1] + (Y + 8 - from[1]) * q;
          });
          nmRun(e, 0.84, 1.35, q => {
            const [X, Y] = at(q);
            C.x = X;
            C.y = Y + 8;
          });
        });
      }, undefined, 0.96)
    ]
  });
}
