# 마지막 전직 — 계획

**Spec:** `docs/superpowers/specs/2026-12-24-final-calling-design.md`
**목표:** 5차 전직을 마친 퇴마사가 레벨 70에 19세기의 실존 인물 열두 사람 가운데 하나로 전직한다. 판 번호 v0.52.
**방식:** 규칙·그림·효과를 새 파일 셋에 나누어 두고, 엔진에는 부르는 줄만 단다. 기술의 동작 코드는 조선판 6차 기술과 같고 이름과 그림만 다르다.
**진행:** 이 채팅에서 차례로 만든다(보조 작업자 없음). 시험을 먼저 만들고 실패를 본 뒤 구현한다.

## 전역 제약
- 레벨 69까지의 판은 v0.51과 똑같아야 한다(같은 씨앗 지문 열둘).
- 기술 규칙·숫자는 조선판 짝의 5단계 그대로. 그림 코드는 `hash()`·`vrand()`·`G.time`만 쓴다(게임 난수 금지).
- 실존 인물은 열두 사람만. 소개 글은 설계서의 표에 있는 것만. 한자·조선판 낱말·십자가·성수, 1900년 이후 작품의 이름과 생김새는 쓰지 않는다.
- 화면 글을 더하면 영어도 같이 넣는다. `index.html`을 직접 고치지 않는다.
- 전직이 다섯이라고 못 박은 옛 시험(`acrobat`·`doctor`·`hunter`·`gravedigger`·`photographer`·`exorcist_art`·`trim_roster`)은 설계가 바뀐 만큼만 고치고 LOG에 적는다.
- 커밋과 푸시는 사용자 승인 뒤에만. 완전판 코드 원문은 어디에도 적지 않는다.

## 파일

| 파일 | 하는 일 |
|---|---|
| 새로 `src/js/04i_final_calling.js` | 기술 열둘(`WD`), 여섯째 칸, `FINAL_LV`, `queueFinal()`, `flDense`·`flStrong` |
| 새로 `src/js/04j_final_people.js` | `FL_ART[사람]`, 기술 아이콘(`SKART`) |
| 새로 `src/js/13e_final_looks.js` | `FLK`(기술이 부르는 그림), `FINAL_FX[효과 종류]`, 동료 둘, 장판 재질 `sinkhole`, `drawFinalRing` |
| 고침 `04f_exorcists.js` | `look.fl`이 있으면 `FL_ART`로 그림 |
| 고침 `02_data.js`, `05_meta_save.js`, `07_world_spawn.js`, `09_run_extras.js`, `10_ui.js` | 이름표 「마지막」, 과업 글, 대기열, 전직 창, 안내서 |
| 고침 `13_render.js`, `13b_skill_looks.js`, `13c_hero_motion.js`, `13d_zone_looks.js` | 고리·효과·동작·재질을 부르는 줄 |
| 새로 `src/i18n/en/7_final_calling.json` | 영어 |
| 새로 `tools/final_fixture.js`, `tests/fixtures/final_rules.json` | 조선판 규칙 견본 |
| 새로 `tests/unit/final_calling.test.js` · `final_skills.test.js` · `final_looks.test.js`, `tests/browser/final_calling.py` | 아래 시험 |

## 이름과 약속

```js
FINAL_LV = 70
queueFinal()                 // 5차를 마쳤고 레벨 70 이상이면 'adv'를 한 번만 대기열에. gainXp와 grantTier 끝에서 부른다
look = {b: 퇴마사, n: 6, fl: 사람 이름표, A: 소매 색, sk: 살빛}
FL_ART[fl] = {legs(g, up), body(g, sw, arm, o), held(g, arm)}   // held는 앞팔과 든 물건. 공격 모션 동안에는 부르지 않는다
```

| 조선판 | 이름표 | 기술 | 사람 이름표 |
|---|---|---|---|
| geojung | `stormcage` | 번개 새장 | `faraday` |
| bonggo | `informers` | 밀정 | `vidocq` |
| tangyak | `carbolic` | 석탄산 분무 | `lister` |
| daechim | `arsenicmirror` | 비소 거울 | `orfila` |
| insamgyo | `skycoin` | 공중의 은화 | `oakley` |
| jigehaeng | `posse` | 추격대 | `reeves` |
| uldolmok | `sinkhole` | 꺼지는 땅 | `walker` |
| uibyeong | `vigildogs` | 보비의 밤샘 | `gray` |
| tojeong | `skybelow` | 하늘과 지하 | `nadar` |
| cheongi | `photogun` | 사진 총 | `marey` |
| byeokgye | `tightrope` | 나이아가라 외줄 | `blondin` |
| namgang | `knifetide` | 칼의 물결 | `samee` |

## 작업

### 1. 뼈대 — `final_calling`
- [ ] 5차·레벨 69→70이면 대기열에 `adv` 하나와 `awk` 하나. `takeQueued()`는 전직을 먼저 꺼낸다.
- [ ] 4차로 레벨 70을 넘기고 뒤늦게 5차를 마치면 바로 `adv`가 든다. 4차인 채로는 들지 않는다. 6차 뒤에는 다시 들지 않는다.
- [ ] 전직 창의 맨 위 줄에 70이 있고 「6차」라는 말은 창·알림·상태창 어디에도 없다. 소개 한 줄이 보인다.
- [ ] 고르면 `P.tier`가 6, 새 기술의 단계가 5, 보너스가 견본과 같다. 그 자리에서 각성할 수 있다.
- [ ] 과업이 열둘 늘고 필요 단계 6, 값 300실링. 과업 휘장은 여섯째 차림.
- [ ] 안내서에 열두 사람의 소개와 출처 주소가 모두 있고, 주소는 새 창으로 열린다.
- [ ] 발밑 고리는 6차에서만 한 번 그린다. 끝없는 밤으로 넘어가도 6차가 남는다.
- 확인: `node tests/harness.js index.html tests/unit/final_calling.test.js` → `PASS final_calling`

### 2. 기술 열둘 — `final_skills`
- [ ] 동작 코드가 견본과 같다(색·그림 줄·글은 빼고 견줌). 각성 종류도 같다.
- [ ] 하나씩 10초 돌려 피해가 있고 오류가 없다. 각성과 한계 돌파가 피해를 2% 넘게 바꾼다.
- [ ] 보스는 묶이거나 끌려오거나 밀리지 않는다(번개 새장·밀정·꺼지는 땅·외줄).
- [ ] 석탄산 분무는 회복한다. 공중의 은화는 실링 없이도 30초 안에 터지고 실링을 주우면 더 빠르다.
- [ ] 추격대는 여덟을 넘지 않고, 체력 25% 아래에서 괴물이 붙으면 한 번만 몸을 뺀다. 둘레에 괴물이 없으면 빼지 않는다.
- [ ] 하늘과 지하는 씨앗 30개에서 셋(하늘·지하·둘 다)이 모두 나온다. 사진 총은 괴물 탄을 지운다.
- [ ] 칼의 물결은 엘리트를 더 세게 친다.
- 확인: `node tests/harness.js index.html tests/unit/final_skills.test.js` → `PASS final_skills`

### 3. 사람 그림 — `final_looks`
- [ ] 열두 그림이 26×28칸이고 서로 다르며 걷기 네 장·숨쉬기·기울기가 있다. 80% 그림도 서로 다르다.
- [ ] 공격 모션 동안 든 물건이 사라지고, 소매와 손의 색이 그 사람의 것이다.
- [ ] 기술 열둘의 아이콘이 있고 서로 다르다. 기술마다 동작이 있거나 「동작 없음」 표에 있다.
- 확인: `node tests/harness.js index.html tests/unit/final_looks.test.js` → `PASS final_looks`

### 4. 기술 효과 그림 — `tests/browser/skill_looks.py`, `final_calling.py`
- [ ] 새 기술을 5단계로 재서 열둘이 모두 눈에 보인다(기존 기준 그대로).
- [ ] 전직 창이 390×844와 360×640에서 옆으로 넘치지 않고, 맨 위 줄이 한 줄이다. 한국어·영어 모두.
- [ ] 절약 모드에서도 오류가 없다. 한 장면 시간이 v0.51보다 늘지 않는다(`vfx_perf.py`).

### 5. 영어·문서·세기
- [ ] `i18n_en`·`no_joseon`·`leftover_words` 통과.
- [ ] 자동 플레이로 전직 뒤 그 기술의 피해 비중을 재고 30% 이하인지 본다.
- [ ] LOG, CLAUDE.md, README(전직 72), `docs/game-facts.md`, `WHATS_NEW`.
- [ ] 단위 시험 전부, 브라우저 시험 전부, 같은 씨앗 지문 → 그림을 보내고 푸시를 여쭙는다.

## Review Focus
1. 레벨이 한꺼번에 여러 단계 올라 70을 뛰어넘을 때 전직이 빠지거나 두 번 뜨지 않나 → 작업 1.
2. 끝없는 밤·원정·숨은 막처럼 판의 상태를 바꾸는 곳에서 6차가 5차로 읽히지 않나 → 작업 1.
3. 추격대가 몸을 뺄 때 장애물이나 숨은 막의 벽 속에 끼지 않나 → 작업 2.
4. 대상이 죽은 뒤에 터지는 예약(밀정·비소 거울)이 오류를 내지 않나 → 작업 2.
5. 이미 5차를 여러 번 마친 옛 저장에서 새 과업이 저절로 이루어지거나 오류가 나지 않나 → 작업 1.
