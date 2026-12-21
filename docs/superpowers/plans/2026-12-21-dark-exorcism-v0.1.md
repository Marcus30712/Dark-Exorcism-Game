# 어둠 퇴마록 (DARK EXORCISM) v0.1 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**목표:** 조선퇴마록 v22.8을 복사해, 교수 한 명으로 런던 골목 → 황무지 2막을 한국어 · 영어로 플레이하는 「어둠 퇴마록」 v0.1을 만든다.

**방식:** 통째로 복사 → 선비 · 1~2막만 남기고 덜어냄 → 이름 · 그림 · 글을 서양 내용으로 갈아 끼움. 규칙과 수치는 조선판 짝의 것을 그대로 쓴다(밸런스를 새로 잡지 않음). 단계마다 빌드와 단위 시험이 통과하는 상태를 유지한다.

**쓰는 것:** 라이브러리 없는 캔버스 2D 자바스크립트, `python3 build.py`(`src/` → `index.html`), Node 22 시험 틀(`tests/harness.js`), 브라우저 시험은 Playwright(파이썬).

**설계서:** `docs/superpowers/specs/2026-12-21-dark-exorcism-v0.1-design.md`

> **2026-12-21 범위 변경(사용자):** "1막에서 10막까지 계속 진행". 2막으로 줄이지 않고 10막 구조를 유지하며, 교수는 5차 전직까지 둔다. 바뀐 결정과 진행 상황은 `LOG.md`의 「계획에서 바꾼 결정」과 「남은 일」을 따른다.

**원본(읽기 전용):** `/home/claude/marcus30712/joseon-exorcism-game` (`fb6c3d4`)

## 전체에 걸리는 약속

- `index.html`은 직접 고치지 않는다. `src/`를 고치고 `python3 build.py`.
- 판 난수는 `rand()`/`rnd()`, 그림 · 효과는 `vrand()`/`vrnd()`. 피해는 `hurt()`로만.
- 제목: 영어 `DARK EXORCISM`, 한국어 `어둠 퇴마록`. **화면 글 어디에도 한자(U+4E00–U+9FFF)를 쓰지 않는다** — 제목뿐 아니라 인장 글자 · 기술 글자 아이콘도 라틴 글자나 도트 아이콘으로.
- 저장 칸 `dark-exorcism-v1`(+`-bak` `-broken` `-undo`), 오류 기록 칸 `dark-exorcism-diag`, 저장 코드 머리글 `DEX1:`, 캐시 `dark-<판>`, 배경음 저장소 이름 `dex-bgm`. `joseon-` · `JTM1:` · `jtm-` 문자열은 `src/` · `sw.js` · `build.py` · `tests/`에 남지 않는다.
- 저작권 글(영어, 그대로): `Copyright © 2026 Marcus30712. All rights reserved.`
- 판 번호 `GAME_VER = 'v0.1'`.
- 십자가 · 성수 · 기도문을 무기로 쓰지 않는다. 실존 인물 없음. 소설 고유 인물 이름은 「하이드 씨」만.
- 기존 시험을 통과시키려고 약하게 고치지 않는다. 내용이 없어져 뜻이 사라진 시험만 지우고, 지운 까닭을 `tests/REMOVED.md`에 한 줄씩 적는다.
- 커밋 · 푸시는 사용자의 팝업 허락 뒤에만(아래 「커밋」 걸음은 "허락을 묻는 자리"다). 작업 가지 `v0.1`.
- 같은 고장을 세 번 고쳐도 안 되면 멈추고 사용자에게 보고한다.
- 사용자에게 하는 설명 · 질문은 한국어.

## 정해 둔 이름 (모든 과제가 이 표를 쓴다)

| 종류 | 조선판 id → 새 id | 한국어 | English |
|---|---|---|---|
| 퇴마사 | `seonbi` → `professor` | 교수 | Professor |
| 갈래 1 · 1차 | 학문의 길 · 진사 | 학회의 길 · 왕립학회 회원 | Path of the Society · Fellow of the Royal Society |
| 갈래 2 · 1차 | 감찰의 길 · 암행어사 | 탐정의 길 · 사설 탐정 | Path of the Detective · Private Detective |
| 전직 기술 | `cheonja` → `latin` | 라틴어 구절 | Latin Verses |
| 전직 기술 | `mapae` → `warrant` | 수색 영장 | Search Warrant |
| 직업 무기 | `meok` → `ink` | 잉크 탄환 (진화: 만년필 폭풍) | Ink Shot (Fountain Storm) |
| 직업 무기 | `byeoru` → `watch` | 회중시계 (진화: 자정의 종소리) | Pocket Watch (Stroke of Midnight) |
| 공용 무기 | `bangul` → `bell` | 은종 (진화: 조종) | Silver Bell (Death Knell) |
| 공용 무기 | `hwasal` → `xbow` | 석궁 (진화: 은 볼트) | Crossbow (Silver Bolt) |
| 유물 | `seochaek` → `tome` | 낡은 장서 | Old Tome |
| 유물 | `yeonjeok` → `fob` | 은 시곗줄 | Silver Fob Chain |
| 유물 | `jipsin` → `boots` | 가죽 장화 | Leather Boots |
| 유물 | `yundo` → `compass` | 나침반 | Compass |
| 1막 괴물 | `gwihwa` `dokkaebi` `kkeomeok` → `wisp` `imp` `shade` | 윌오더위스프 · 임프 · 그림자 | Will-o'-the-Wisp · Imp · Shade |
| 1막 엘리트 · 중간 · 보스 | `geolgwi` `yagwang` `dokchief` → `ghoul` `jack` `hyde` | 구울 · 스프링힐드 잭 · 하이드 씨 | Ghoul · Spring-heeled Jack · Mr. Hyde |
| 2막 괴물 | `dungap` `baekyeou` → `blackdog` `whitelady` | 검은 개 · 흰 옷의 여인 | Black Dog · White Lady |
| 2막 엘리트 · 중간 · 보스 | `samjokgu` `jangsan` `gumiho` → `barghest` `werewolf` `vampiress` | 바게스트 · 늑대인간 · 흡혈 귀부인 | Barghest · Werewolf · Vampire Countess |
| 막 | `STAGES[0]` `STAGES[1]` | 안개 낀 런던 골목 · 황무지 오솔길 | Foggy London Alley · Moorland Path |
| 낱말 | 요괴 · 엽전 · 주막 · 보패 · 떡 | 괴물 · 실링 은화(짧게 「실링」) · 선술집 · 유물 · 빵 | Monster · Shilling · Tavern · Relic · Bread |

유물 넷의 효과 수치는 조선판 짝 그대로. 조선판 2막의 `late: ['gwihwa']`는 `late: ['wisp']`.

## 검토에서 특히 볼 것 (Review Focus)

1. **조선퇴마록을 하던 브라우저에서 처음 여는 사람** — 조선판 저장 · 설정 · 캐시가 있어도 새 게임이 빈 상태로 시작하고 조선판 값은 그대로 → 과제 4 `save_apart`.
2. **Lv 20 넘게 키우는 사람** — 2차 전직 표가 없어도 오류 없이 레벨업 카드만 계속 나옴 → 과제 5 `prof_lv_over`.
3. **카드가 바닥나는 사람** — 무기 4 · 유물 4 · 기술 1을 다 키운 뒤 레벨업해도 창이 비거나 멈추지 않음 → 과제 3 `cards_run_dry`.
4. **영어로 바꾼 채 2막 끝까지 가는 사람** — 결말 · 보스 이름 · 주막 물건에 한글이 남지 않음 → 과제 7 `en_flow`.
5. **조선판 옛 저장 코드(`JTM1:`)를 붙여 넣는 사람** — 깨지지 않고 "이 게임의 저장 코드가 아닙니다" 안내 → 과제 4 `save_code_foreign`.

---

### 과제 1: 복사와 출발점

**파일:** 원본의 `src/ tests/ tools/ build.py sw.js manifest.webmanifest .github/ .gitignore .prettierrc.json .gdignore index.html docs/app/ docs/i18n/` → 새 저장소. 가져오지 않음: `LOG.md README.md LICENSE* NOTICE.md audio/ docs/specs docs/plans docs/guide docs/img docs/assets docs/*.md .git-blame-ignore-revs`.

**내놓는 것:** 가지 `v0.1`, 조선판과 글자 하나 다르지 않게 도는 게임, 출발점 숫자.

- [ ] 1. `git checkout -b v0.1` 뒤 위 목록을 복사
- [ ] 2. `python3 build.py --check` → 통과
- [ ] 3. `bash tests/run_unit.sh 2>&1 | tee /tmp/base_unit.txt` → `PASS`/`FAIL` 수를 센다. 빠진 폴더(`docs/img` 등) 때문에 실패하는 시험은 이름과 까닭을 적어 둔다(과제 2에서 정리)
- [ ] 4. 출발점 숫자(통과 n · 실패 n · 실패 이름)를 `LOG.md` 첫 절 초안에 적는다
- [ ] 5. 커밋 허락 묻기: `v0.1: 조선퇴마록 v22.8(fb6c3d4)에서 복사` (설계서 · 계획서 포함)

### 과제 2: 시안 그림 (버리는 작업, 시험 없음)

**파일:** `/tmp/dex-mock/`에만 만든다. 저장소는 건드리지 않는다.

- [ ] 1. 원본 `01_sprites.js`의 격자 · 팔레트 방식으로 교수(실크해트 · 프록코트 · 책), 임프, 윌오더위스프, 하이드 씨를 그리고, 젖은 돌길 바닥 색 4개(`gr`)와 가스등 하나를 얹은 480×270 장면 한 장을 PNG로 뽑는다(4배 확대)
- [ ] 2. 사용자에게 그림을 보내고 확인받는다. 고칠 말이 있으면 다시 그려 보낸다
- [ ] 3. 확정된 팔레트 색값 · 부품 격자를 과제 5~6에서 쓰도록 `/tmp/dex-mock/decided.md`에 적는다

### 과제 3: 덜어내기 (아직 조선 이름 그대로, 선비 · 1~2막만)

**파일:** 고침 `src/js/02_data.js 03_systems.js 05_meta_save.js 06_run.js 10_ui.js 11_lang_switch.js src/shell.html build.py tests/run_unit.sh` · 지움 `src/js/04_tier6.js 04b_baekjeong.js 05b_bgm.js 08b_act2.js 08c_apprentice.js src/i18n/zh/ tools/bgm* tools/banner.py tools/cards* tools/assets* tools/readme_img.py` · 새로 `tests/unit/trim_*.test.js tests/REMOVED.md`

**내놓는 것:** `ACT1_END = 1`, `STAGES.length === 2`, `Object.keys(CHARS)` = `['seonbi']`, 켜 둔 장치 목록 `FEATURES`.

- [ ] 1. 실패하는 시험 먼저 — `tests/unit/trim_roster.test.js`:
  - `Object.keys(CHARS).join() === 'seonbi'`
  - `CHARS.seonbi.branches.every(b => b.tiers.length === 1)`
  - `STAGES.length === 2 && ACT1_END === 1`
  - 무기(`type:'w'`) id 집합 = `meok byeoru bangul hwasal`, `PD` id 집합 = `seochaek yeonjeok jipsin yundo`, 기술(`type:'c'`) = `cheonja mapae`
  - `EN`에 남은 id = 1~2막의 11종뿐
  - `typeof TALES === 'undefined' || Object.keys(TALES).length === 0`, 같은 식으로 `BLESS` `PETS` `NPCS` `FUSE` `HYUNG`가 비었거나 없음
- [ ] 2. `tests/unit/trim_flow.test.js`: 씨앗 1 · 2 · 3으로 선비 자동 플레이(원본 `smoke.test.js`의 진행 방식) → 제2막 보스를 잡으면 `G.over && G.win`, 중간에 예외 0, 「북으로」전갈 · 끝없는 밤 · 본부 · 성황당 · 갈림길의 신령 선택지가 한 번도 열리지 않음
- [ ] 3. `tests/unit/cards_run_dry.test.js`: 가진 것을 모두 최대로 만든 뒤 `levelUp` 10번 → 매번 창에 선택지가 1개 이상이거나 창 없이 넘어가고 `G.queue`가 막히지 않음
- [ ] 4. 세 시험이 기대한 까닭(선비 외 직업이 있음 등)으로 실패하는 것을 본다
- [ ] 5. 덜어낸다. 원칙: **데이터 표의 줄은 지운다. 엔진의 분기는 그 표가 비어도 돌면 남긴다. 화면에 조선 글을 낼 수 있는 분기와 위 「지움」 파일은 지운다.** 준비 화면에서 출정 방식 · 정표 · 점괘 · 흉괘 · 액운 줄을 숨기고 난이도 고르기만 남긴다. 주막은 남긴다. 과업은 `c_`(해금) · 전직 · 완주 · 처치 수 계열만 남긴다(개수는 남긴 뒤 센 값으로 시험에 고정). 설정의 배경음 줄을 숨긴다. 언어 전환은 `ko`만 남기고 장치(`applyLang` · `L10N_TABLES`)는 둔다
- [ ] 6. `python3 build.py && bash tests/run_unit.sh` → 새 시험 3개 통과. 나머지 실패는 하나씩 가른다: 엔진 시험이면 원인을 고치고, 없어진 내용의 시험이면 지우고 `tests/REMOVED.md`에 `파일 — 까닭` 한 줄
- [ ] 7. 남긴 · 고친 · 지운 시험 수를 표로 만들어 사용자에게 보고할 준비
- [ ] 8. 커밋 허락 묻기: `v0.1: 선비 · 1~2막만 남기고 덜어냄`

### 과제 4: 이름 · 저장 분리 · 저작권

**파일:** 고침 `src/js/05_meta_save.js src/shell.html sw.js build.py manifest.webmanifest tests/harness.js` · 새로 `LICENSE NOTICE.md tests/unit/save_apart.test.js tests/unit/save_code_foreign.test.js tests/unit/brand.test.js`

**내놓는 것:** `SAVE_KEY === 'dark-exorcism-v1'`, 저장 코드 머리글 `DEX1:`, `GAME_VER === 'v0.1'`.

- [ ] 1. 실패하는 시험 — `save_apart.test.js`: 시험 틀의 저장소에 `joseon-toema-v1` · `-bak` · `joseon-toema-diag` 값을 미리 넣고 게임을 불러 저장까지 한 뒤 → 세 값이 글자 하나 안 바뀜, `meta`는 새 게임 기본값, `dark-exorcism-v1`이 새로 생김
- [ ] 2. `save_code_foreign.test.js`: `JTM1:`로 시작하는 올바른 조선판 코드를 불러오기에 넣음 → 불러오기 실패로 처리되고 `meta` 그대로, 안내 글에 「이 게임의 저장 코드가 아닙니다」
- [ ] 3. `brand.test.js`: `src/` `sw.js` `build.py` `manifest.webmanifest` 글에 `joseon` · `JTM1` · `jtm-` · `조선퇴마록`이 없음. `manifest`의 `name === 'Dark Exorcism'`, `short_name === 'Dark Exorcism'`. `shell.html` 제목 자리에 `어둠 퇴마록`과 `DARK EXORCISM`이 있고 한자가 없음. `LICENSE` 첫 줄이 약속의 저작권 글과 같음
- [ ] 4. 실패 확인 → 구현(상수 바꾸기, `build.py`의 `CACHE_RE`를 `dark-`로, 시험 틀의 `SAVE` 환경 변수 칸 이름도) → 통과 확인
- [ ] 5. `LICENSE`(설계서 7절 글 그대로) · `NOTICE.md`(영어: 모든 권리 보유 / 같은 저작자의 Joseon Exorcism Game v22.8에서 갈라짐 / 글꼴은 Google Fonts, 저장소에 없음 / codixel 참고 표기 / 괴물 출처는 README로)
- [ ] 6. 앱 아이콘은 과제 6의 그림이 나온 뒤 바꾼다(여기서는 그대로)
- [ ] 7. 커밋 허락 묻기: `v0.1: 이름 · 저장 칸 · 저작권 표기`

### 과제 5: 교수 (선비 → 교수)

**파일:** 고침 `src/js/01_sprites.js 02_data.js 03_systems.js 05_meta_save.js 06_run.js 10_ui.js 13_render.js` · 새로 `tests/unit/professor.test.js prof_looks.test.js prof_lv_over.test.js` · 고침 `trim_*.test.js`(id 이름)

**내놓는 것:** 위 「정해 둔 이름」 표의 퇴마사 · 무기 · 유물 · 기술 id 전부. 모자 부품 `tophat` `bowler` `deerstalker`, 물건 부품 `book` `lantern` `lens`.

- [ ] 1. 실패하는 시험 — `professor.test.js`:
  - `CHARS.professor.name === '교수'`, `start === 'ink'`, `seal === 'P'`, 기본 능력치가 원본 선비와 같음(`cd 0.9`, `maxHp 90`)
  - 갈래 이름 · 1차 직함 · 기술 id가 표와 같음, 보너스 수치는 원본과 같음(투사체 +1 / 이동 속도 +15%)
  - 무기 넷의 `name` · `evo` · `evoName`이 표와 같고, 각 `evo`가 `PD`에 있음
  - 원본에서 뽑아 둔 선비 무기 4 · 기술 2의 Lv 1~5 피해 · 개수 표(`tests/fixtures/seonbi_numbers.json`, 과제 3 끝의 빌드에서 뽑음)와 새 무기의 값이 같음 — **규칙이 안 바뀌었다는 증거**
  - 씨앗 7로 60초 자동 플레이한 처치 수 · 레벨이, 이름만 바꾸기 전(과제 4 끝) 같은 씨앗 값과 같음
- [ ] 2. `prof_looks.test.js`: 교수 · 왕립학회 회원 · 사설 탐정 세 모습의 (모자, 옷색, 물건) 조합이 서로 다르고, 쓰인 모자 · 물건 부품이 `HATS` · `ITEMS`에 있음. `HATS` · `ITEMS`에 `gat` `samo` `jeongja` `brush` `mapae`가 없음
- [ ] 3. `prof_lv_over.test.js`: 교수를 Lv 25까지 올림 → Lv 10에서 전직 창 한 번, Lv 20에서 전직 창 없음, 예외 0, 레벨업 카드는 계속 나옴
- [ ] 4. 실패 확인 → 구현: id를 낱말 경계로 바꾸고(`seonbi`→`professor` 등 표대로), 이름 · 설명 · 이야기 줄(`STORY`) · 궁극기 이름(`ULT`)을 새로 쓰고, 부품 격자를 과제 2에서 정한 그림으로 넣는다. 기술 글자 아이콘 `g`는 `L`(라틴어 구절) · `W`(수색 영장). 탄 그림 `'ink'`는 그대로 쓴다
- [ ] 5. 통과 확인 + 전체 단위 시험
- [ ] 6. 커밋 허락 묻기: `v0.1: 교수`

### 과제 6: 막 · 괴물 · 낱말 · 색감

**파일:** 고침 `src/js/01_sprites.js 02_data.js 07_world_spawn.js 08_elites_by_act.js 09_run_extras.js 10_ui.js 12_vfx_mood.js 13_render.js 05_meta_save.js src/shell.html docs/app/*.png` · 새로 `tests/unit/monsters.test.js no_joseon.test.js monster_src.test.js tests/browser/shots.py`

**내놓는 것:** 표의 괴물 id 11종, 막 이름 2, 낱말 5, 결말 글 `ENDING.epi.professor`, 도감 출처 칸 `EN[id].src = {t: '작품 · 민담 이름', u: 'URL', adapted: true}`.

- [ ] 1. 실패하는 시험 — `monsters.test.js`: `STAGES`의 `name` · `early` · `late` · `elite` · `mid` · `boss`가 표와 같음. 괴물 11종의 `name`이 표와 같고 능력치(`hp spd dmg r xp` 등 숫자 칸 전부)가 `tests/fixtures/joseon_en_numbers.json`(원본 짝에서 뽑음)과 같음. 보스 기술 표가 짝과 같은 구조
- [ ] 2. `no_joseon.test.js`: 화면에 나올 수 있는 글 전부 — 대문자 표의 문자열 칸, `docs/i18n/원문.json`을 다시 뽑은 `_t()` 원문, `shell.html`에서 태그를 뺀 글 — 에 ① 한자 0자 ② 금지 낱말 0개: `조선 선비 유생 엽전 주막 보패 요괴 도깨비 한양 저잣거리 대숲 성황당 신령 전우치 막걸리 떡 갓 도포 먹탄 벼루 붓 마패 어사 진사 굿 무당 구미호 장산범 야광귀 걸귀 삼족구 둔갑 여우 닢`(「닢」은 엽전 세는 말). 낱말이 다른 말의 일부로 걸리면(예: 「떡」) 목록이 아니라 글을 고친다
- [ ] 3. `monster_src.test.js`: 괴물 11종 모두 `src.t`가 비어 있지 않고 `src.adapted === true`, `src.u`는 `https://`로 시작하거나 `null`(열어 보지 못한 것은 `null`로 두고 README 출처표에 「확인 못 함」)
- [ ] 4. 실패 확인 → 구현: 괴물 id · 이름 · 도감 설명 · 도트(과제 2 그림 방식), 막 이름 · 바닥 색 `gr` · 장식 `ob`(1막 가스등 `lamp`, 2막 히스 덤불 `heath`) · `STAGE_VFX`(1막 안개, 2막 바람에 눕는 풀), 낱말 바꾸기(화면 글만 — 변수 이름 `coins` 등은 그대로), 인장 → 밀랍 봉인 CSS, 결말 글, 영어 글꼴 `IM Fell English`를 `shell.html` 글꼴 줄에 더하고 간체 글꼴을 뺌, 앱 아이콘 4장을 봉인 P 그림으로
- [ ] 5. 출처 확인: 괴물마다 공개 원문(Project Gutenberg) 또는 백과사전 항목을 실제로 열어 이름 · 묘사를 확인하고 URL과 확인 날짜를 코드 주석과 출처표 초안에 적는다
- [ ] 6. 통과 확인 + 전체 단위 시험 + `trim_flow`가 교수로 완주
- [ ] 7. `tests/browser/shots.py`: 빌드된 `index.html`을 열어 시작 화면 · 준비 화면 · 1막 전투 · 레벨업 창 · 1막 보스전 · 선술집 · 2막 전투 · 결말을 `/tmp/dex-shots/*.png`로 찍고, 브라우저 콘솔 오류 0을 확인. 그림을 사용자에게 보낸다
- [ ] 8. 커밋 허락 묻기: `v0.1: 런던 골목 · 황무지, 괴물 11종, 낱말 · 색감`

### 과제 7: 영어

**파일:** 고침 `src/js/00_boot_i18n.js 11_lang_switch.js src/shell.html build.py tools/i18n_*.py tools/i18n_*.js src/i18n/glossary.json` · 새로 `src/i18n/en/*.json tests/unit/i18n_cover_en.test.js tests/unit/en_flow.test.js` · 지움/고침 `i18n_cover.test.js i18n_josa.test.js i18n_lang.test.js`(zh → en)

**내놓는 것:** `LANG`은 `'ko' | 'en'`, `I18N.en`, 시작 화면 「한국어｜English」.

- [ ] 1. 실패하는 시험 — `i18n_cover_en.test.js`(원본 `i18n_cover`를 영어로): 원문 전부에 영어가 있음, 영어에 한글 · 한자 없음, `{이름}` 자리 · 태그 · 숫자가 원문과 같음, 용어집(표의 English 칸)을 지킴
- [ ] 2. `en_flow.test.js`: `applyLang('en')` 뒤 교수로 2막 끝까지 자동 플레이하며 열리는 모든 창의 글 · HUD 글 · 결말 글을 모음 → 한글 0자. 영어일 때 시작 화면 제목 글은 `DARK EXORCISM`, 한국어일 때는 `어둠 퇴마록`과 `DARK EXORCISM` 둘 다
- [ ] 3. 실패 확인 → 구현: 언어 코드 `zh` → `en` (`document.documentElement.lang = 'en'`, 브라우저 언어가 `ko`로 시작하면 한국어, 아니면 영어), `build.py`가 `src/i18n/en/*.json`을 묶음. 조사 자리(`{이름:을}`)는 영어에서 조사 없이 이름만 나오게(원본이 중국어에서 하던 방식 그대로). **순서: `build.py` → `tools/i18n_keys.py`(원문 뽑기) → 번역 넣기 → `build.py`**
- [ ] 4. 번역: 게임 글답게 짧게. 고유 이름은 표의 English 칸. 숫자 · 기호(`+15%`, `·`)는 그대로
- [ ] 5. 통과 확인 + 전체 단위 시험. `shots.py`에 영어 시작 화면 · 영어 레벨업 창 · 영어 보스전을 더해 찍고, 글이 단추 · 카드 밖으로 넘치는 곳이 있으면 글을 줄이거나 그 자리 글꼴 크기를 맞춘다
- [ ] 6. 커밋 허락 묻기: `v0.1: English`

### 과제 8: 문서와 전체 확인

**파일:** 새로 `README.md LOG.md docs/guide/시작과-조작.md docs/sources.md CLAUDE.md` · 고침 `tools/README.md .github/workflows/test.yml`(이름만)

- [ ] 1. `README.md`(한국어 본문 + 맨 아래 영어 저작권 · 영어 한 문단 소개): 한눈에 보기(퇴마사 1 · 막 2 · 괴물 11 · 무기 4 · 유물 4 — **게임 데이터에서 센 숫자**), 조작, 개발자용 명령, 출처와 저작권. 만들지 않은 기능은 적지 않는다
- [ ] 2. `docs/sources.md`: 괴물 11종의 출처표(이름 · 출처 · URL · 확인 날짜 · 「행동은 각색」)
- [ ] 3. `LOG.md`: v0.1 절 — 요청(원문 인용) → 출발점 숫자 → 한 일 표 → 시험 정리 표(남김 · 고침 · 지움) → 검증(`- VERIFY_LINE`) → 남은 문제(뒤 판으로 미룬 것 목록)
- [ ] 4. `CLAUDE.md`: 시험 명령 `bash tests/run_unit.sh`, 빌드 명령, 「`index.html` 직접 고치지 않기」, 커밋 · 푸시 약속 낱말, 원본 조선판을 짝으로 본다는 것 — 코드에서 안 보이는 것만 짧게
- [ ] 5. 전체 확인을 이 세션에서 돌리고 결과를 읽는다: `python3 build.py --check` · `bash tests/run_unit.sh`(실패 0) · `python3 tests/browser/shots.py`(콘솔 오류 0) · 씨앗 10개 자동 플레이(완주율 · 평균 시간 · 예외 0) · `grep -rn "joseon\|조선" src sw.js build.py manifest.webmanifest`(없음)
- [ ] 6. `LOG.md`의 `VERIFY_LINE`을 실제 결과로 채운다(`grep -n VERIFY_LINE LOG.md`가 비어야 함)
- [ ] 7. 사용자 보고(한국어): 무엇이 되는지, 숫자, 못 해 본 것(실제 휴대폰 터치 · 소리), 휴대폰에서 볼 것 두 가지, 화면 그림
- [ ] 8. 커밋 허락 묻기 → 그 뒤 「푸시」(PR 열고 main에 합침 · GitHub Pages 켜기)는 따로 팝업으로 묻는다. 질문에 시험 결과 숫자를 넣는다

---

## 설계서와 맞춰 본 결과

| 설계서 | 과제 |
|---|---|
| 2 목표(완주 · 서양판 화면 · 2개 언어 · 물려받는 장치) | 3 · 5 · 6 · 7 |
| 2 실패로 보는 것(조선 낱말 · 조선판 저장 · 종교) | 6 `no_joseon` · 4 `save_apart` · 약속 |
| 5.1 이름 | 4 `brand` · 7 `en_flow` |
| 5.3 교수 | 5 |
| 5.4 막 · 괴물 · 출처 | 6 |
| 5.6 낱말 | 6 · 7 용어집 |
| 6 그림 · 색감 · 글꼴 · 소리 · 시안 | 2 · 6 · 3(배경음 숨김) |
| 7 저장 칸 · 저작권 · 판 번호 · LOG | 4 · 8 |
| 8 시험 6가지 | 6 `no_joseon` · 3 `trim_flow` · 7 `i18n_cover_en` · 4 `save_apart` · 5 `prof_looks` · 6 `shots.py` |

설계서에 없던 결정(계획에서 정함): ① 인장 · 기술 글자 아이콘의 한자도 라틴 글자로 ② 코드 속 id도 영어로 바꿈(뒤 판의 바탕을 깨끗하게) ③ 배경음 코드 파일은 지움(설계서는 "꺼 두기"였으나 조선판 곡 주소를 품고 있어 지우고, 뒤 판에서 원본을 보고 다시 가져옴) ④ 영어 글꼴 IM Fell English ⑤ 브라우저 언어가 한국어가 아니면 영어로 시작.
