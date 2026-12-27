/* v0.69 막 보스 열의 새 기술 스물. 틀은 08e, 그림은 08f, 출처와 첫 수는 설계서. f(e, P)를 읽는 법은 08g, 박자(beats)는 08h 머리에 */
{
  const {cos, sin, PI, atan2, hypot, min, floor, round} = Math,
    T = nmT;
  const beats = (e, n, gap, f, x) => {
    for (let k = 0; k < nmBeats(e, n, x); k++) nmAt(e, k * gap, () => f(k));
  };
  Object.assign(NEWM, {
    /* ── 1막 하이드 씨 ── */
    dokchief: [
      T('깨진 거울', '둘러선 거울 조각이 한가운데로 모여든다', 2.45, (e, P) =>
        beats(e, 2, 1.45, () => {
          const x = P.x,
            y = P.y - 3,
            r = rand() * TAU;
          for (let i = 0; i < 10; i++) {
            const a = r + (i * TAU) / 10,
              X = x + cos(a) * 92,
              Y = y + sin(a) * 92;
            nmProp(e, 'nm_shard', X, Y + 9, {life: 0.85, up: 1});
            nmAt(e, 0.8, () => nmShot(e, X, Y, a + PI, 84, {spr: 'nm_shard', life: 2.4}));
          }
          nmAt(e, 0.75, () => sfx('k_snap', x));
        }), undefined, 1.45),
      T('뒷문', '문 셋 가운데 빛이 새는 문에서 뛰쳐나온다', 2.45, (e, P) => {
        const r = rand() * TAU,
          D = [0, 1, 2].map(i => {
            const x = P.x + cos(r + i * 2.09) * 84,
              y = P.y + sin(r + i * 2.09) * 70;
            return {x, y, p: nmProp(e, 'nm_door', x, y + 6)};
          });
        let was = -1;
        nmAt(e, 0.25, () =>
          beats(e, 2, 1.05, () => {
            let i = floor(rand() * 3);
            if (i === was) i = (i + 1) % 3;
            was = i;
            const {x, y, p} = D[i],
              a = atan2(P.y - y, P.x - x);
            p.spr = 'nm_dooron';
            p.up = 1;
            nmHop(e, x, y, '#ffe28a');
            sfx('k_creak', x);
            nmL(e, x, y - 3, a, 180, 24, 0.85, {col: '#c89868'});
            nmDash(e, x, y, x + cos(a) * 176, y + sin(a) * 176, 0.8, 0.2);
            nmAt(e, 0.98, () => {
              p.spr = 'nm_door';
              p.up = 0;
            });
          })
        );
      }, 0, 1.05)
    ],
    /* ── 2막 흡혈 귀부인 ── */
    gumiho: [
      T('낡은 초상화', '초상화 셋이 눈을 뜬 차례대로 노려본다', 2.32, (e, P) => {
        const r = rand() * TAU,
          Q = [0, 1, 2].map(i => {
            const x = P.x + cos(r + i * 2.09) * 86,
              y = P.y + sin(r + i * 2.09) * 72;
            return {x, y, p: nmProp(e, 'nm_portrait', x, y + 16)};
          });
        nmAt(e, 0.3, () =>
          beats(
            e,
            3,
            0.46,
            k => {
              const {x, y, p} = Q[k % 3],
                lead = k % 2 ? 24 : 0, // 한 번은 선 자리, 한 번은 가는 앞을 본다
                a = atan2(P.y - 3 + P.diry * lead - y, P.x + P.dirx * lead - x);
              p.spr = 'nm_portraiton';
              nmL(e, x, y, a, 200, 14, 0.88, {col: '#ff3a4a'});
              nmAt(e, 0.92, () => {
                p.spr = 'nm_portrait';
              });
            },
            3
          )
        );
      }, undefined, 1.38),
      T('두 개의 바늘', '바늘 한 쌍이 양옆에 꽂힌다. 그 사이에 머문다', 3.3, (e, P) => {
        const r = rand() * PI;
        nmBack(e, P, 60); // 머무는 사람에게 몸이 닿지 않게: 물러나서 거의 서 있다
        beats(e, 4, 0.8, k => {
          const x = P.x,
            y = P.y - 3,
            a = r + k * 2.2;
          for (const s of [-1, 1]) {
            const X = x - sin(a) * 22 * s,
              Y = y + cos(a) * 22 * s;
            nmBar(e, X, Y, a, 150, 17, 0.85, {col: '#c890a8'});
            bkFall('nm_needle', X, Y + 10, 0.85, 1);
            nmAt(e, 0.85, () => nmProp(e, 'nm_needle', X, Y + 10, {life: 0.35, keep: 1}));
          }
        });
      }, 0.25, 0.8)
    ],
    /* ── 3막 폭풍 사냥꾼 ── */
    gangcheol: [
      T('사냥감의 표시', '따라오던 표시가 멎으면 벼락이 친다. 그때 벗어난다', 3.28, (e, P) =>
        beats(e, 3, 0.82, () => {
          nmC(e, P.x, P.y, 26, 1.58, {col: '#8fe8ff', fx: 'bolt', follow: 1});
          const w = G.warns[G.warns.length - 1];
          nmRun(e, 0, 0.86, () => {
            w.x = P.x;
            w.y = P.y;
          });
          nmAt(e, 0.88, () => {
            G.fx.push({t: 'ring', x: w.x, y: w.y, r: 44, maxR: 26, col: '#ffffff', life: 0.25, max: 0.25});
            sfx('k_tick', w.x);
          });
        }), undefined, 0.82),
      T('사냥터 몰이', '세 쪽에서 좁혀 온다. 트인 쪽으로 나간다', 3.3, (e, P) => {
        const a = rand() * TAU,
          c = cos(a),
          s = sin(a),
          x = P.x,
          y = P.y - 3,
          at = (u, v) => [x + c * u - s * v, y + s * u + c * v]; // u: 트인 쪽으로, v: 옆으로
        [98, 72, 46, 20].forEach((d, i) =>
          nmAt(e, i * 0.58, () => {
            const t = 0.95;
            for (const q of [-1, 1]) {
              nmL(e, ...at(-d - 12, q * d), a, d + 78, 24, t, {col: '#9aa4b8'});
              bkRunner('bk_hound', ...at(-d - 12, q * d + 3), a, d + 78, t, 0.35, 2);
            }
            nmL(e, ...at(-d, -d), a + PI / 2, d * 2, 24, t, {col: '#9aa4b8'});
          })
        );
        nmAt(e, 2.32, () => nmL(e, ...at(-34, 0), a, 94, 44, 0.95, {col: '#9aa4b8', fx: 'slam'}));
        if (e.p2) for (const k of [0, 1]) nmAt(e, 2.6 + k * 0.7, () => nmC(e, P.x, P.y, 24, 0.95, {col: '#8fe8ff', fx: 'bolt'})); // 변신한 뒤에는 빠져나온 자리에도 벼락
      }, undefined, 1)
    ],
    /* ── 4막 바다뱀 ── */
    imugi: [
      T('똬리', '몸으로 둘레를 감아 조인다. 머리와 꼬리 사이로 나간다', 3, (e, P) => {
        const x = P.x,
          y = P.y,
          r = rand() * TAU,
          s = nmSide(),
          ring = (R, j) => {
            const n = round((TAU * R) / 27),
              gap = r + s * j * 0.5,
              half = 30 / R; // 빈틈의 반 너비(라디안)
            for (let i = 0; i < n; i++) {
              const a = gap + ((i + 0.5) / n) * TAU,
                off = min(a - gap, gap + TAU - a);
              if (off < half) continue;
              const X = x + cos(a) * R,
                Y = y + sin(a) * R;
              nmC(e, X, Y, 16, 0.95 + i * 0.006, {col: '#3a9ad8'});
              if (i % 2) bkRise('bk_hump', X, Y + 6, 0.95);
            }
            nmProp(e, 'nm_serpent', x + cos(gap + half + 0.1) * R, y + sin(gap + half + 0.1) * R + 8, {life: 0.95, sc: 0.8});
          };
        [82, 58, 34].forEach((R, j) => nmAt(e, j * 0.66, () => ring(R, j)));
        nmAt(e, 1.98, () => nmC(e, x, y, 30, 1, {col: '#3a9ad8', fx: 'slam'}));
        if (e.p2) [56, 80].forEach((R, j) => nmAt(e, 2.75 + j * 0.65, () => ring(R, j + 3))); // 변신한 뒤에는 빠져나간 사람 쪽으로 다시 푼다
      }, undefined, 1.4),
      T('안개 속의 머리', '안개가 깔리고, 물결이 이는 곳마다 머리가 솟는다', 2.92, (e, P) => {
        const r = rand() * TAU,
          F = Array.from({length: 7}, (_, i) => nmProp(e, 'nm_fog', P.x + cos(r + i * 0.9) * (20 + i * 11), P.y + 16 + sin(r + i * 0.9) * (16 + i * 8), {al: 0.34, up: 1, life: e.nm.sec}));
        nmRun(e, 0, e.nm.sec, (_, dt) => F.forEach((p, i) => (p.x += (i % 2 ? 9 : -7) * dt)));
        nmAt(e, 0.35, () =>
          beats(e, 3, 0.58, k => {
            const a = r + k * 2.3,
              d = k % 2 ? 40 : 0,
              x = P.x + cos(a) * d,
              y = P.y + sin(a) * d;
            nmC(e, x, y, 25, 1, {
              col: '#3a9ad8',
              on2: () => {
                if (e.dead) return;
                nmProp(e, 'nm_serpent', x, y + 8, {life: 0.6, keep: 1, flip: P.x < x});
                const q = atan2(P.y - 3 - (y - 14), P.x - x);
                for (let j = -2; j < 2; j++) nmShot(e, x, y - 14, q + (j + 0.5) * 0.42, 68, {col: '#8fd8ff'}); // 마주 선 사람은 가운데 틈에 있다
              }
            });
          })
        );
      }, undefined, 0.58)
    ],
    /* ── 5막 악몽 ── */
    eoduk: [
      T('뒤집히는 침대', '방의 절반이 먼저, 남은 절반이 다음에 덮친다', 1.9, (e, P) => {
        const bed = (x, y, a, q) => {
          const X = x - sin(a) * q * 74,
            Y = y + cos(a) * q * 74;
          nmBar(e, X, Y, a, 240, 148, 0.95, {col: '#b08ae0'});
          bkFall('nm_bed', X, Y + 30, 0.95, 1.6);
        };
        let a, s, x, y;
        for (let k = 0; k < nmBeats(e, 2, 2); k++)
          nmAt(e, floor(k / 2) * 2 + (k % 2) * 0.93, () => {
            if (k % 2 === 0) [a, s, x, y] = [rand() * PI, nmSide(), P.x, P.y - 3];
            bed(x, y, a, k % 2 ? -s : s);
          });
      }, undefined, 2),
      T('보이지 않는 발굽', '말은 보이지 않고 발굽 자국만 다가온다', 2.6, (e, P) => {
        const r = rand() * TAU;
        beats(e, 2, 0.9, k => {
          const a = r + k * 2.2,
            c = cos(a),
            s = sin(a),
            x = P.x - c * 118,
            y = P.y - s * 118;
          for (let i = 0; i < 11; i++)
            nmAt(e, i * 0.09, () => {
              const v = i % 2 ? 5 : -5,
                X = x + c * i * 21 - s * v,
                Y = y + s * i * 21 + c * v;
              nmC(e, X, Y, 14, 0.68, {col: '#b08ae0'});
              nmProp(e, 'nm_hoof', X, Y + 6, {life: 0.72});
            });
          nmAt(e, 0.3, () => sfx('k_rumble', x));
        });
      }, undefined, 0.9)
    ],
    /* ── 6막 증기 인간 ── */
    bulgasari: [
      T('달아오른 석탄', '바둑판으로 깔린 석탄이 번갈아 탄다', 2.08, (e, P) => {
        const x = P.x,
          y = P.y,
          L = [];
        for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) L.push([x + i * 42, y + j * 42, (i + j) & 1]);
        for (const [X, Y] of L) nmProp(e, 'nm_coal', X, Y + 6, {life: e.nm.sec});
        beats(e, 2, 0.92, k => {
          for (const [X, Y, odd] of L) if (odd === k % 2) nmC(e, X, Y, 20, 0.92, {col: '#ff8a2a'});
        });
      }, undefined, 0.92),
      T('톱니바퀴', '맞물린 톱니바퀴 둘이 돈다. 이 사이를 따라 돈다', 2.28, (e, P) => {
        const x = P.x,
          y = P.y - 3,
          r = rand() * TAU,
          s = nmSide(),
          W2 = [-1, 1].map(q => [q, x + q * 54]);
        for (const [, X] of W2) nmProp(e, 'nm_gear', X, y + 20, {life: e.nm.sec});
        beats(
          e,
          3,
          0.66,
          j => {
            for (const [q, X] of W2) for (let i = 0; i < 7; i++) nmL(e, X, y, (q > 0 ? r : PI - r) + q * s * j * 0.26 + (i * TAU) / 7, 64, 12, 0.8, {col: '#b8843c'});
            nmAt(e, 0.76, () => sfx('k_grind', x));
          },
          2
        );
      }, undefined, 1.32)
    ],
    /* ── 7막 산의 왕 ── */
    jiha: [
      T('뒤엎은 잔칫상', '긴 상이 엎어지고 그릇이 양옆으로 튄다', 1.75, (e, P) =>
        beats(e, 1, 1.55, () => {
          const x = P.x,
            y = P.y - 3;
          nmBar(e, x, y, 0, 152, 34, 1, {col: '#b8906a', fx: 'slam'});
          bkFall('nm_table', x, y + 20, 1, 1);
          nmAt(e, 1, () => {
            nmProp(e, 'nm_table', x, y + 20, {life: 0.5, keep: 1});
            for (const s of [-1, 1]) nmRing(e, x + s * 70, y, 9, 66, rand() * TAU, undefined, {spr: 'nm_dish', life: 2.6});
          });
        }), undefined, 1.55),
      T('빨라지는 춤', '안과 밖이 번갈아 터지며 점점 빨라진다', 3.1, (e, P) => {
        const x = P.x,
          y = P.y,
          r = rand() * TAU,
          L = e.p2 ? [1, 0.9, 0.8, 0.7, 0.6, 0.5] : [1, 0.9, 0.75, 0.6];
        let at = 0;
        L.forEach((t, k) => {
          nmAt(e, at, () => {
            if (k % 2) for (let i = 0; i < 12; i++) nmC(e, x + cos(r + (i * TAU) / 12) * 55, y + sin(r + (i * TAU) / 12) * 55, 18, t, {col: '#c8a070'});
            else nmC(e, x, y, 33, t, {col: '#c8a070', fx: 'slam'});
            nmAt(e, t, () => sfx('k_tick', x));
          });
          at += t - 0.05;
        });
      }, undefined, 1.2)
    ],
    /* ── 8막 록 ── */
    samdu: [
      T('채 온 코끼리', '코끼리가 떨어지고 땅 울림이 고리로 퍼진다', 1.8, (e, P) =>
        beats(e, 1, 1.7, () => {
          const x = P.x,
            y = P.y;
          nmC(e, x, y, 38, 1.15, {col: '#a8a4b0', fx: 'slam'});
          bkFall('nm_elephant', x, y + 20, 1.15, 1.1);
          nmAt(e, 1.15, () => nmProp(e, 'nm_elephant', x, y + 20, {life: 0.6, sc: 1.1, keep: 1}));
          for (const q of [0, 0.35])
            nmAt(e, 1.15 + q, () => {
              const a = rand() * TAU;
              nmRing(e, x, y - 4, 12, 72, a, a, {col: '#d8d0c0'});
            });
        }), undefined, 1.7),
      T('깨지는 알', '커다란 알이 굴러와 깨지고 새끼들이 튀어나온다', 1.85, (e, P) =>
        beats(e, 1, 1.65, () => {
          nmBack(e, P, 60);
          const a = nmA(e, P),
            x = e.x,
            y = e.y - 3,
            L = min(120, hypot(P.x - x, P.y - y)) + 8,
            X = x + cos(a) * L,
            Y = y + sin(a) * L,
            p = nmProp(e, 'bk_egg', x, y + 14, {sc: 2.4, life: 1});
          nmL(e, x, y, a, L, 26, 0.92, {col: '#d8c8a0'});
          nmRun(e, 0.52, 0.95, q => {
            p.x = x + (X - x) * q;
            p.y = y + (Y - y) * q + 14 - sin(q * PI * 3) * 3;
          });
          nmAt(e, 0.95, () => {
            particle(X, Y, '#efe6cc', 14, 70, 0.5);
            sfx('k_snap', X);
            const b2 = atan2(P.y - 3 - Y, P.x - X);
            for (let i = 0; i < 3; i++) {
              const q = b2 + (i * TAU) / 3;
              nmL(e, X, Y, q, 105, 16, 0.8, {col: '#d8c8a0'});
              for (const d of [0, 14]) bkRunner('nm_chick', X - cos(q) * d, Y - sin(q) * d + 5, q, 125, 0.8, 0.4, 1);
            }
          });
        }), undefined, 1.65)
    ],
    /* ── 9막 앙쿠 ── */
    saja: [
      T('쏟아지는 돌', '수레의 돌이 잇달아 쏟아져 구른다', 1.9, (e, P) => {
        nmBack(e, P, 70);
        const a = nmA(e, P),
          x = e.x - cos(a) * 4,
          y = e.y - 4;
        nmProp(e, 'bk_cart', x - cos(a) * 26, y - sin(a) * 14 + 14, {sc: 2.6});
        beats(e, 2, 0.8, k => {
          for (let i = 0; i < 6; i++) {
            const q = a + (i - 2.5 + ((k + 1) % 2) / 2) * 0.33;
            nmL(e, x, y, q, 195, 15, 0.86, {col: '#a89878'});
            bkRunner('bk_boulder', x, y + 3, q, 195, 0.86 + (i % 3) * 0.03, 0.45, 1.8);
          }
        });
      }, 0.2, 0.8),
      T('밀밭 베기', '한 줄씩 베며 다가온다. 이미 벤 줄로 건너간다', 2.2, (e, P) => {
        const v = rand() < 0.5, // 세운 줄 · 눕힌 줄
          s0 = nmSide(),
          x = P.x,
          y = P.y - 3;
        beats(e, 1, 1.8, k => {
          const s = k % 2 ? -s0 : s0;
          for (let j = 0; j < 5; j++) {
            const o = s * (j - 2) * 35,
              t = 0.92 + j * 0.31;
            if (v) {
              nmBar(e, x + o, y, PI / 2, 230, 34, t, {col: '#c8b070'});
              bkRunner('bk_scythe', x + o, y - 115 + 20, PI / 2, 230, t, 0.35, 1);
            } else {
              nmBar(e, x, y + o, 0, 330, 34, t, {col: '#c8b070'});
              bkRunner('bk_scythe', x - 165, y + o + 18, 0, 330, t, 0.35, 1);
            }
          }
        });
      }, undefined, 1.8)
    ],
    /* ── 10막 밤의 백작 ── */
    geuseunde: [
      T('푸른 불꽃', '켜진 차례대로 이어지며 타오른다. 선 사이에 선다', 1.85, (e, P) =>
        beats(e, 1, 1.65, k => {
          const v = k % 2 === 1, // 두 번째는 세워서
            s = nmSide(),
            L = Array.from({length: 6}, (_, i) => {
              const u = (i - 2.5) * 44,
                o = (i % 2 ? s : -s) * 48;
              return v ? [P.x + o, P.y + u * 0.9] : [P.x + u, P.y + o];
            });
          L.forEach(([x, y], i) => nmAt(e, i * 0.1, () => nmProp(e, 'nm_flame', x, y + 8, {life: 1.7 - i * 0.03, up: 1, sc: 1.2})));
          for (let i = 0; i < 5; i++)
            nmAt(e, 0.32 + i * 0.12, () => {
              const [x, y] = L[i],
                [X, Y] = L[i + 1];
              nmL(e, x, y - 3, atan2(Y - y, X - x), hypot(X - x, Y - y), 15, 0.9, {col: '#5ab4ff'});
            });
        }), undefined, 1.65),
      T('쥐 떼', '다섯 길 가운데 셋을 메우고 온다. 빈 길로 비킨다', 1.85, (e, P) => {
        const s0 = nmSide();
        beats(e, 1, 1.45, k => {
          const s = k % 2 ? -s0 : s0,
            a = s > 0 ? 0 : PI,
            x = P.x - s * 210,
            y0 = P.y - 3,
            free = rand() < 0.5 ? [-1, 2] : [1, -2];
          for (let j = -2; j <= 2; j++) {
            if (free.includes(j)) continue;
            const y = y0 + j * 36;
            nmL(e, x, y, a, 420, 31, 1.08, {col: '#a08890'});
            for (let i = 0; i < 13; i++) bkRunner('nm_rat', x - s * vrnd(0, 30), y + vrnd(-12, 12) + 5, a, 450, 1.08 + (i - 6) * 0.05, 1, 1);
          }
        });
      }, undefined, 1.45)
    ]
  });
}
nmBosses();
