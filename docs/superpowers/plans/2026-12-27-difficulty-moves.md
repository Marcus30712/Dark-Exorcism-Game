# 난이도별 강적의 새 기술 (v0.69) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 강적 마흔마다 새 기술 둘을 만들어 보통에서는 하나, 어려움에서는 둘을 더 쓰게 하고, 안전한 자리의 고장을 고친다.

**Architecture:** 새 기술은 표 `NEWM[괴물][0|1]`에 두고, 기술 하나의 진행은 괴물이 드는 `e.nm`(정한 때의 일 + 장면마다의 일)이 맡는다. 보스 것은 `BSK`에 올려 지금의 `bossAI`가 고르고, 엘리트 것은 지금의 공격 시계(첫째 열)나 새 시계(둘째 열)가 부른다. 난이도는 `G.mods.moves` 하나로 갈린다.

**Tech Stack:** 외부 라이브러리 없는 캔버스 게임, `python3 build.py`, `node tests/harness.js`, Playwright.

**Spec:** docs/superpowers/specs/2026-12-27-difficulty-moves-design.md

## Global Constraints

- 쉬움은 새 기술 0가지. 같은 씨앗의 쉬움 판은 v0.68과 결과가 같아야 한다(안전한 자리를 고친 필살기가 나오는 판은 빼고).
- 예고 피해: 보스 `bdmg()`, 엘리트 `rageDmg()`. 탄은 `ebul` 기본값. 장판: 보스 `bkZoneDmg()`, 엘리트 `4 + G.stage * 2`. 새 무적 · 숨김 없음.
- 예고 시간 0.7초 이상. 예외는 설계서의 셋(따라오는 표시가 멎은 뒤 · 빨라지는 춤 · 발굽 자국)이고 0.45초 아래로 내려가지 않는다.
- 판에 영향이 있는 난수는 `rand()`·`rnd()`, 그림은 `vrand()`·`hash()`.
- 십자 · 별 다섯 꼭짓점 · 사람의 잘린 몸 · 목을 맨 모습 없음.
- `index.html`을 직접 고치지 않는다. 글을 더하면 `src/i18n/en/*.json`에 영어를 같이 넣는다.
- 완전판 코드 원문은 어디에도 적지 않는다.

## Review Focus

- 기술 도중에 괴물이 쓰러지거나, 변신하거나, 필살기가 끼어들거나, 막이 넘어갈 때: 물건 · 끌림 · 바람 · 예약한 공격이 남지 않는다 → Task 2.
- 엘리트가 보스와 함께 나올 때(어려움의 중간 보스): 끌림(`G.pull`)을 서로 덮어쓰거나 지우지 않는다 → Task 2.
- 휴대폰의 좁은 화면(가로 215칸)과 PC의 낮은 화면(세로 216칸): 물건과 안전한 자리가 화면 안에 있다 → Task 3~5.
- 장애물 사이나 숨은 막의 벽 곁에서 쓸 때: 자리를 옮기는 기술이 괴물을 벽 속에 두지 않는다 → Task 2.
- 얼어붙은 엘리트, 두 마리의 같은 엘리트가 함께 있을 때: 시계와 물건이 섞이지 않는다 → Task 2.

---

### Task 1: 안전한 자리의 고장

**Files:** Modify `src/js/07_world_spawn.js`(`resolveWarn`) · `07b_boss_kits.js`(`bkLine`) · `07h_boss_phase3.js`(`p3Safe`) · `07i_boss_phase3b.js`(`fourWings`, `mountainKneel`) · `07n_mid_phase2.js`(`m2Rect`, `burntRoom`). Test: `tests/unit/safe_spot.test.js`

**Interfaces — Produces:** `lineHit(w, x, y, r) → boolean`(줄 경고의 맞는 범위. `w.flat`이면 그려진 네모, 아니면 지금의 둥근 끝) · `bkLine(x, y, a, len, w, t, dmg, col, flat)`.

- [x] 시험을 쓴다: ① 세 필살기를 진짜 판에서 돌려 안전한 자리 한가운데 선 사람이 맞은 수 0 ② 여섯 기술에서 「그려진 띠 밖인데 맞는 칸」 0(몸 5칸을 셈에 넣음) ③ 띠 안에 선 사람은 맞는다 ④ 표시가 없는 줄은 끝에서 `너비/2`까지 맞는 지금 규칙 그대로.
- [x] 돌려서 ①②가 실패하는지 본다(「영원한 잠」 48대, 374칸).
- [x] `lineHit`과 `flat`을 넣는다.
- [x] 다시 돌려 통과. `boss_phase3`·`mid_phase2`·`boss_kits` 시험도 통과.

### Task 2: 틀과 난이도

**Files:** Create `src/js/08e_new_moves.js`. Modify `02_data.js`(`DIFFS`) · `06_run.js`(`mods.moves`) · `07_world_spawn.js`(`spawnBoss`·`bossAI`·`updEnemies`·`resolveWarn`) · `07f_boss_phase2.js`(`phase2Start`) · `13_render.js`(물건) · `13d_zone_looks.js`(`flood`) · `12_vfx_mood.js` · `05i_sfx_cues.js`(`sfxBurst`). Test: `tests/unit/new_moves_rules.test.js`

**Interfaces — Produces:**
- `NEWM[id] = [{n, d, sec, mv, f(e, P)}, {…}]` · `nmHas(e) → 0|1|2`(그 괴물이 이 판에서 쓰는 수)
- `nmStart(e, m)` · `nmStep(e, dt) → 끝났는가` · `nmDrop(e)`(예약 · 물건 · 끌림 · 바람을 거둔다)
- `nmAt(e, t, f)` · `nmRun(e, t0, t1, f(k, dt))`
- `nmC(e, x, y, r, t, o)` 원 · `nmL(e, x, y, a, len, w, t, o)` 네모 줄 · `nmBar(e, cx, cy, a, len, w, t, o)` 가운데를 잡는 줄 · `nmFlood(e, safe, t, o)` · `nmShot(e, x, y, a, sp, o)` · `nmRing(e, x, y, n, sp, off, gap)` · `nmZone(e, x, y, r, life, o)` · `nmProp(e, spr, x, y, o) → p` · `nmPull(e, src, sp, t)` · `nmWind(e, x, y, t)` · `nmHop(e, x, y)` · `nmDash(e, x0, y0, x1, y1, t0, dur)`
- 경고 `{kind: 'flood', x, y, r, safe: [{x, y, r}], t, dmg, col}`

- [x] 시험을 쓴다(가짜 기술 둘을 표에 넣어 틀만 본다): 난이도마다 `nmHas` 0 · 1 · 2, 쉬움의 보스 `e.skills`가 표 그대로, 어려움에 빌린 기술 없음, 원정 등급의 빌린 기술은 그대로, 첫째 엘리트의 차례(옛 → 새1 → 새2)와 3.5초, 둘째 엘리트의 3초 · 4.5초와 미루기, 보스가 새 기술로 시작, 변신 뒤에도 남음, `flood`가 안전한 자리 밖에서만 맞음, 도중에 쓰러짐 · 변신 · 필살기 · 다음 막 뒤 `e.nm`·물건·`G.pull`·`G.wind` 없음, 남의 끌림은 지우지 않음.
- [x] 실패를 본다 → 넣는다 → 통과.
- [x] 싸움 지문(쉬움)이 v0.68과 같은지 견준다.

### Task 3: 피하기 자동 시험과 지금 기술의 기준

**Files:** Create `tests/lib/dodge_bot.js`(`dodge(run, {seeds, react}) → {still, bot}`), `/tmp/cmp/v69/base.js`(기준을 재는 일회용).

**Interfaces — Produces:** `foeCast(id, key, seed, how) → 맞은 수`. `how` = `'still'`(가만히) · `'bot'`(보이는 경고 · 탄 · 장판만 보고 0.25초 늦게 반응, 1초에 62칸).

- [x] 지금 기술(엘리트 공격 · 성난 공격 · 중간 보스와 막 보스의 기술)을 모두 재어 가만히 선 사람과 피하는 사람의 중앙값과 상위 4분의 1을 적는다. 이 값이 Task 4~6의 기준이다.

### Task 4: 엘리트 스물의 새 기술 마흔

**Files:** Create `src/js/08f_new_moves_art.js` · `src/js/08g_new_moves_elites.js`. Test: `tests/unit/new_moves.test.js`(표를 돌며 모든 새 기술을 보는 시험, Task 5 · 6에서 저절로 넓어진다)

- [x] 시험을 쓴다: 설계서의 시험 3 · 4 · 5를 `NEWM`의 모든 줄에 돌린다. 괴물 마흔이 모두 있고 이름 여든이 겹치지 않는다. 물건의 그림이 모두 있다.
- [x] 막 순서로 두 가지씩 만들고, 그때마다 그 괴물만 돌려 통과시킨다.

### Task 5: 중간 보스 열의 새 기술 스물

**Files:** Create `src/js/08h_new_moves_mids.js`. Test: 위와 같음.

### Task 6: 막 보스 열의 새 기술 스물

**Files:** Create `src/js/08i_new_moves_bosses.js`. Test: 위와 같음.

### Task 7: 글 · 도감 · 안내서 · 영어 · 소리

**Files:** Modify `02_data.js`(난이도 설명) · `10_ui.js`(도감 · 안내서 · 원정 카드는 `06_run.js`) · `11_lang_switch.js`(`NEWM`) · `05i_sfx_cues.js` · `src/i18n/en/8_new_moves.json` · `10b_update.js` · `docs/game-facts.md` · `docs/sources.md`.

- [x] 시험: 도감의 두 줄, 안내서의 이름 여덟, 영어 빠짐 없음(`i18n_en`), 난이도 설명이 시작 화면에 들어감(`tidy.py`).

### Task 8: 화면으로 보기

**Files:** Create `tests/browser/new_moves.py`(여든 가지를 하나씩 돌려 세 장면씩 찍고, 그림 없는 물건 · 오류 · 한 장면 그리는 시간을 잰다).

- [x] 찍은 그림을 모두 눈으로 보고 어색한 것을 고친다. 좁은 화면(360×640의 「크게」, 1280×720)에서 물건과 안전한 자리가 화면 안에 있는지 본다.

### Task 9: 세기

- [x] 자동 플레이로 보통 · 어려움에서 엘리트 · 중간 보스 · 막 보스에게 받은 피해를 v0.68과 견준다. 보통이 1.3배를 넘으면 모양을 줄인다(세 번까지, 그래도 넘으면 사용자에게 보고).

### Task 10: 기록 · 검토 · 전체 시험

- [x] LOG · CLAUDE.md · README 카드 · `GAME_VER='v0.69'` · `WHATS_NEW`(두 언어).
- [x] 새 검토자 한 번: 설계 먼저, 그다음 버그. 무거운 지적은 시험을 먼저 만들고 고친다.
- [x] 단위 전부, 브라우저 전부, 사파리 엔진, 다른 창 견주기. 끝나면 팝업으로 푸시를 여쭙는다.
