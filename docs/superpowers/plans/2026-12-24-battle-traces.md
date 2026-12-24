# 싸움터의 흔적 — 계획

**Spec:** `docs/superpowers/specs/2026-12-24-battle-traces-design.md`
**목표:** 열 막의 배경에 괴물·주민·동물의 시체와 파괴된 건물을 넣는다. 판 번호 v0.54.
**방식:** 그림 도구·장면 표·배치를 새 파일 셋에 나누고, 엔진에는 부르는 줄만 단다. 장면은 이미 있는 땅 조각(`vfxChunk`)에 새긴다.
**진행:** 이 채팅에서 차례로 만든다(보조 작업자 없음). 시험을 먼저 만들고 실패를 본 뒤 구현한다.

## 전역 제약
- 규칙은 읽기만 한다. 배치와 그림은 `hash()`·`G.time`만, 게임 난수 금지. 같은 씨앗 지문이 v0.53과 같아야 한다.
- `obstAt`(길을 막는 자리와 크기)은 고치지 않는다.
- 잘린 몸·속이 드러난 모습·아이의 시체·목을 맨 모습·십자가를 그리지 않는다. 땅의 피는 밝기 40 이하.
- 화면 글을 더하면 영어도 같이. `index.html`을 직접 고치지 않는다. 커밋과 푸시는 승인 뒤에만.

## 파일

| 파일 | 하는 일 |
|---|---|
| 새로 `src/js/12b_trace_tools.js` | `TrG`(두 겹 그림판), 사람·짐승·벽·들보·바퀴 같은 부품 |
| 새로 `src/js/12c_trace_scenes.js` | `TR_SCENE`(막마다의 장면), `TR_RUIN`(폐허 토막), `TR_BIT`(작은 흔적) |
| 새로 `src/js/12d_traces.js` | 배치, 땅에 새기기, 괴물의 시체, 까마귀, 켜고 끄기 |
| 고침 `12_vfx_mood.js` | `vfxChunk`가 `trBake`를, `vfxGround`가 `drawFallen`·`drawCrows`를 부름 |
| 고침 `13_render.js` | `drawObstacles`가 `trRuinAt`을 물어봄 |
| 고침 `07_world_spawn.js` | `kill`·`bossDown`이 `trFall`을 부름 |
| 고침 `06_run.js`·`10_ui.js`·`09e_hidden_acts.js` | 새 판·다음 막·숨은 막에서 `trClear()` |
| 고침 `05_meta_save.js`·`shell.html`·`10_ui.js`, `src/i18n/en/` | 설정 `meta.set.gore`, 체크 칸 `#setGore`, 영어 |
| 새로 `tests/unit/traces.test.js`·`fallen.test.js`, `tests/browser/traces.py` | 아래 시험 |

## 이름과 약속

```js
trOn()                    // 분위기 효과가 「끔」이 아니고 숨은 막이 아닐 때
trGore()                  // trOn()이고 meta.set.gore
class TrG {w, h, bare, u, o}   // u = 바닥에 스민 것, o = 물건. bare(시체와 핏자국 끔)면 pool·spat·drag·사람·짐승을 그리지 않는다
TR_SCENE[막 0~9] = [{id, k: ['man','beast','ruin'], w, h, crow: [[x, y]], f(g)}]
TR_RUIN[막 0~9]  = [{id, w, h, f(g)}]
trSceneAt(si, gx, gy)     // {s, x, y, flip} 또는 null
trRuinAt(si, tx, ty, o)   // {w, h, id, f} 또는 null(옛 그림)
trFall(e)                 // kill·bossDown이 부름 → G.fallen에 {x, y, t, life, e, flip}
TR_LEAVE[몸틀] · TR_LEAVE_ID[괴물]   // [남기는 법, 피 색, 덧붙임]
trClear()                 // G.fallen·G.crows 비우기
```

## 작업
1. **괴물의 시체** — `fallen`: 자리·남는 시간(16/40/막 끝)·한도(90/14)·가까운 것 지우기 · 분신과 나무통은 없음 · 모든 괴물에게 남기는 법이 있음 · 유령과 아이 모습은 피 없음 · 다음 막과 숨은 막에서 비움 · 끄면 없음 · 켜고 끈 판의 지문이 같음.
2. **그림 도구와 장면** — `traces`: 막마다 장면 5가지 이상, 주민·동물·무너진 것이 하나씩은 있음 · 그림판 밖으로 3% 넘게 새지 않음 · 피와 물건의 색이 경고의 붉은색에서 멀고 피는 밝기 40 이하 · 끈 그림에는 피색이 한 칸도 없음 · 십자 모양 얼룩 없음(눈으로).
3. **배치** — `traces`: 같은 자리는 늘 같은 장면 · 장면끼리, 길을 막는 물건과 겹치지 않음 · 이웃 칸과 다른 장면 · `rand`를 한 번도 부르지 않음.
4. **폐허 토막과 까마귀** — `traces`: 막마다 3가지 이상 · 그림 너비 ≤ 부딪히는 너비 + 10 · `obstAt`의 결과가 그대로 · 까마귀는 46칸에서 날고 그 막에는 돌아오지 않음.
5. **설정·영어** — `traces`: 기본 켬, 옛 저장 켬, 끄면 땅 조각을 다시 굽는다 · `i18n_en`.
6. **재기** — `tests/browser/traces.py`, `vfx_read`, `vfx_perf`, `lang_en` ko/en, 단위 시험 전부, 지문.
7. **기록** — LOG, CLAUDE.md, README 카드와 글, `WHATS_NEW`, `docs/sources.md`.

## Review Focus (시험이 놓치기 쉬운 것)
1. 2배 크기 설정에서 시체만 작게 보임 → `fallen`: 시체 배율이 산 괴물과 같음.
2. 막이 바뀌었는데 앞 막의 시체가 남음 → `fallen`: `nextStage` 뒤 비어 있음.
3. 붉은 카펫 같은 제10막 바닥에서 피가 경고처럼 보임 → `traces.py`: 막마다 피와 경고의 밝기 차를 잼.
4. 장면을 처음 그리는 순간 화면이 멈칫함 → `traces.py`: 새 막 첫 60장면에서 흔적이 한 장면에 쓰는 시간.
5. 끄기를 눌러도 이미 구운 땅에 피가 남음 → `traces`: 끄면 조각을 버림.
