# 새 퇴마사 둘 — 사진사(v0.39) · 곡마단 곡예사(v0.40) — 계획

**Spec:** `docs/superpowers/specs/2026-12-23-photographer-acrobat-design.md`
**목표:** 조선퇴마록 「무당」「기생」의 규칙·수치를 그대로 옮겨 사진사와 곡마단 곡예사를 넣는다. 한 판에 한 명씩.
**방식:** 의사·사냥꾼·묘지기와 같다. 옮기는 도구(`tools/port_<직업>.py`)가 조선판 소스에서 직업 덩어리를 꺼내 이름표와 글을 바꿔 `src/js/04?_<직업>.js`를 만든다. 수치는 조선판에서 뽑은 기준값(`tests/fixtures/<직업>_rules.json`)과 견준다.
**기준:** 어둠 퇴마록 v0.38(`06f5aaa`), 조선퇴마록 v22.8(`fb6c3d4`, `/home/claude/marcus30712/joseon-exorcism-game`).

## 전역 제약
- 체력·피해량·쿨다운·전직 보너스는 조선판 v22.8 그대로. 동작 코드(`upd`·`apply`·`fx`)는 이름표만 바꾼다.
- 전직은 다섯까지. 조선판 6차 전직(`04_tier6.js`)은 가져오지 않는다.
- 한자, 조선판 낱말, 종교 물건, 실존 인물, 1900년 이후 작품의 고유 이름을 넣지 않는다.
- `index.html`을 직접 고치지 않는다. `src/`를 고친 뒤 `python3 build.py`. 판 번호는 `GAME_VER` 한 곳.
- 만든 파일(`04g`·`04h`)은 손으로 고치지 않고 도구를 고쳐 다시 만든다.
- 화면 글을 바꾼 뒤 `tools/i18n_keys.py`로 원문 목록을 다시 뽑는다.
- 기존 시험을 약하게 하거나 지우지 않는다. 기존 네 퇴마사의 수치·그림은 건드리지 않는다.

## 이름표 (조선판 → 새 이름)

**사진사** `mudang → photographer` · 인장 `C` · 시작 무기 `plate`

| 종류 | 조선판 → 새 이름표 (화면 이름) |
|---|---|
| 무기 | `bujeok → plate`(유리 건판) · `singal → lens`(놋쇠 렌즈) · `bara → flashpowder`(섬광 가루) · `myeongdu → magiclantern`(환등기, 잠김) |
| 유물 | `osaek → darkcloth`(암막 천) · `myeongtae → cdv`(명함판 사진, 사진사 전용) · `jeonghwasu → distwater`(증류수 병) |
| 공용 유물 | `gat → tophat`(실크해트, 이미 있음) |
| 기술 | `gut → shadowaide` · `jakduchum → dropshutter` · `daedong → groupphoto` · `jinogwi → soulplate` · `gil → longcloth` · `byeorak → flashbolt` · `obang → fivetripods` · `chilseong → plateshatter` · `ilwol → posneg` · `noegong → flashburst` |
| 합공 | `f_obanggeom → f_platelens`(건판 렌즈) · `f_ilwolbara → f_lanternflash`(환등 섬광) |

**곡마단 곡예사** `gisaeng → acrobat` · 인장 `A` · 시작 무기 `hoop`

| 종류 | 조선판 → 새 이름표 (화면 이름) |
|---|---|
| 무기 | `gayageum → hoop`(굴렁쇠) · `geommu → juggle`(저글링 칼) · `buchaechum → confetti`(색종이) · `janggu → bassdrum`(큰북, 잠김) |
| 유물 | `norigae → plume`(깃털 장식) · `binyeo → chalk`(분필 가루) · `hwagwan → circlet`(금박 머리띠) |
| 공용 유물 | `horibyeong → hipflask`(휴대용 술병, 이미 있음) |
| 기술 | `sori → fanfare` · `saranga → hush` · `jinyang → slowwaltz` · `pansori → ribbons` · `deugeum → ovation` · `ssanggeom → fourknives` · `kkotbi → confettirain` · `kalbaram → triplespin` · `geomgi → knifethrow` · `geomseon → dancingknives` |
| 합공 | `f_sanjo → f_hoopmarch`(굴렁쇠 행진) · `f_hwagwanmu → f_knifeconfetti`(칼과 색종이) |

화면 이름·설명·갈래·궁극기 글은 설계안의 표 그대로. `flash`는 이미 쓰는 이름표라 `flashpowder`로 했다.

## 파일

| 파일 | 하는 일 |
|---|---|
| 새로 `tools/port_photographer.py`, `tools/port_acrobat.py` | 이름표 표(`IDS`), 글 바꿈 표(`TEXT`·`CHAR_TEXT`), 차림 11벌(`LOOKS`), 아이콘, 궁극기 함수, 과업. `port_lib`를 쓴다 |
| 새로(도구가 만듦) `src/js/04g_photographer.js`, `src/js/04h_acrobat.js` | 무기·기술·유물·직업 표·궁극기·합공·과업 |
| 새로 `tests/fixtures/photographer_rules.json`, `acrobat_rules.json` | `tools/job_fixture.js`로 조선판에서 뽑은 기준값 |
| 새로 `tests/unit/photographer.test.js`, `photographer_run.test.js`, `acrobat.test.js`, `acrobat_run.test.js` | 아래 시험 |
| 새로 `tests/browser/photographer.py`, `acrobat.py` | 고르는 화면·전투·전직 창·궁극기 캡처 |
| 고침 `src/js/03_systems.js` | 궁극기 분기 두 줄(`photoUlt`, `acroUlt`) |
| 고침 `src/js/04f_exorcists.js` | 몸 그림 두 벌, 피부색, 새 모자·든 물건 |
| 고침 `src/js/05_meta_save.js` | 과업 이름 5개씩, 결말 글, `GAME_VER` |
| 고침 `src/js/06_run.js` | 합공 표에 `...PHOTO_FUSE`, `...ACRO_FUSE`, 출정 이야기 4줄씩 |
| 고침 `src/js/13c_hero_motion.js` | `HM_TAB`에 무기 8개, `HM_ITEM`에 두 직업, 든 물건 그림 |
| 고침 `src/js/13b_skill_looks.js` | 새 기술의 효과 그림(`LOOK`) |
| 고침 `src/js/10_ui.js` | 안내 글에 새 직업 한 줄씩(선택지 4개 안내 포함) |
| 고침 `tests/unit/job_tables.test.js`, `trim_roster.test.js`, `hero_swing.test.js`, `skill_looks.test.js` | 직업 목록에 새 직업 추가(기존 확인은 그대로) |
| 고침 `docs/sources.md`, `LOG.md`, `README.md`, `tools/README.md`, `docs/i18n/원문.json` | 고증 출처, 판 기록, 직업 수 |

---

## 작업 1 — 사진사 규칙 (v0.39)

- [ ] **기준값 뽑기**: `JOB=mudang MAP='{…위 표…}' node tests/harness.js <조선판>/index.html tools/job_fixture.js > tests/fixtures/photographer_rules.json`. 확인: `job`이 `photographer`, 무기 4·기술 10·합공 2가 들어 있다.
- [ ] **실패하는 시험 쓰기** `tests/unit/photographer.test.js` (`doctor.test.js`와 같은 틀)
  1. `CHARS.photographer`가 있고 이름 `사진사`, 인장 `C`, 시작 무기 `plate`.
  2. 기본 능력치가 기준값과 같다(범위 1.1, 운 1).
  3. 무기·기술 14개: 종류·단계 수·잠김·진화 짝·동작 코드(`upd`)가 기준값과 같다. `plate`의 진화 짝은 `tophat`.
  4. 전직 두 갈래 × 5단계의 기술 이름표와 보너스 코드가 기준값과 같다. 6단계는 없다.
  5. 합공 `f_platelens`(쿨 5), `f_lanternflash`(쿨 6)의 짝·쿨·동작이 기준값과 같다.
  6. 유물 셋(`darkcloth`·`cdv`·`distwater`)이 사진사 전용, 5단계, 능력치가 기준값과 같다.
  7. 궁극기: `photoUlt` 한 번에 예고(벼락) 14개가 0.12초 간격으로 줄 서고, 피해는 조선판과 같은 `D × 1.6`.
  8. 글: 이름·특성·설명·갈래·기술·궁극기·이야기·결말 어디에도 한자와 조선판 낱말(부적·신칼·바라·명두·굿·무당 등)이 없다.
  9. 여는 조건: `char:photographer` 과업의 열쇠가 `shrines`, 필요 3. 새 저장에서는 잠겨 있다.
  10. 전직 과업: `t_photographer`가 `w:magiclantern`을 열고, `t5_photographer`가 있고, `MAXKEYS`에 `tier_photographer`.
- [ ] **실패 확인**: `node tests/harness.js index.html tests/unit/photographer.test.js` → `CHARS.photographer` 없음으로 FAIL.
- [ ] **도구와 파일 만들기**: `tools/port_photographer.py` 작성 → 실행해 `04g_photographer.js` 생성. `03_systems.js` 궁극기 분기, `06_run.js` 합공, `05_meta_save.js` 과업 이름·결말, `06_run.js` 이야기 4줄. 도구는 「아직 조선판 글」이 남으면 목록을 찍는다 → 0줄이어야 한다.
- [ ] **통과 확인**: `python3 build.py && node tests/harness.js index.html tests/unit/photographer.test.js` → PASS. `job_tables`·`trim_roster`에 `photographer` 추가 후 PASS.

## 작업 2 — 사진사 그림과 모션

- [ ] **실패하는 시험**: `exorcist_art`·`hero_swing`·`skill_looks`·`art_audit`의 직업 목록에 `photographer`를 넣는다(이 시험들이 이미 하는 확인을 새 직업에도).
  - 차림 11벌(기본 + 전직 10)의 모자·옷색·든 물건 조합이 서로, 그리고 기존 넷과 겹치지 않는다.
  - 무기 넷이 `HM_TAB`에 있고 휘두를 때 `G.hm`이 선다. 모션을 켜고 꺼도 판 결과가 같다.
  - 궁극기와 기술 하나 이상에서 `LOOK` 효과가 `G.fx`에 생긴다.
  - 새 아이콘 7개(무기 4·유물 3)와 몸 그림이 조선판 그림 해시(`joseon_art_hashes.json`)와 같지 않다.
- [ ] **실패 확인** → 그림 넣기: `04f_exorcists.js`에 사진사 몸(긴 외투와 조끼), 모자(챙 좁은 모자·암막 천을 뒤집어쓴 머리 등), 든 물건(삼각대 카메라·건판·환등기). 아이콘은 도구 안의 `PHOTO_IR`. `13c`·`13b` 항목.
- [ ] **통과 확인**: 위 시험 PASS. `python3 tests/browser/photographer.py <폴더>` → 고르는 화면(잠김·열림)·전투·전직 창·궁극기를 휴대폰·PC 크기로 찍고 페이지 오류 0. `python3 tests/browser/skill_looks.py` PASS.

## 작업 3 — 사진사 끝까지 가기와 v0.39 마무리

- [ ] **실패하는 시험** `tests/unit/photographer_run.test.js`(`doctor_run`과 같은 틀): 씨앗 하나로 1막~10막을 끝까지. 5차 전직까지 가고, 사진사 무기를 들고 있고, 오류 0.
- [ ] **체험판 확인**을 `trial.test.js`에 추가: 체험판에서 점성술 천막 기도 3번을 채우면 `char:photographer`가 열린다.
- [ ] 고증 확인(유리 건판·암막 천·명함판 사진·마그네슘 섬광·환등기·심령 사진)을 자료로 찾아 `docs/sources.md`에 적는다. 못 찾은 것은 「확인 못 함」으로 적고 사용자에게 알린다.
- [ ] `GAME_VER`를 v0.39로, `LOG.md`·`README.md`·`tools/README.md`, `i18n_keys.py`.
- [ ] **확인 명령**: `python3 build.py && bash tests/run_unit.sh` → ALL PASS. `python3 tests/browser/shots.py` → 오류 0.
- [ ] 사용자에게 화면 캡처를 보여 주고 「커밋」을 여쭌다. 직접 해 보신 뒤 작업 4로.

## 작업 4~6 — 곡마단 곡예사 (v0.40)

작업 1~3과 같은 순서를 `gisaeng → acrobat`으로 되풀이한다. 다른 점만 적는다.

- **기준값**: `JOB=gisaeng`. 기본 능력치는 체력 95, 이동 속도 +0.1, 경험치 +0.1.
- **`acrobat.test.js`에서 달라지는 확인**
  - 인장 `A`, 시작 무기 `hoop`, `hoop`의 진화 짝은 `hipflask`.
  - 궁극기 `acroUlt`: 화면 안 괴물은 3초 멈추고(`frz ≥ 3`), 보스는 멈추지 않고 느려지기만 한다(`slow = 3`).
  - `hush`(숨죽인 객석)도 보스를 멈추지 않는다.
  - `ovation`(기립 박수)의 회복은 체력의 20%.
  - 여는 조건: 열쇠 `maxStage`, 필요 9. 과업 `t_acrobat`이 `w:bassdrum`을 연다.
  - 글에 조선판 낱말(가야금·검무·부채춤·장구·기생·판소리 등)이 없다.
- **그림**: 곡예사 몸(몸에 붙는 무대옷), 모자(깃털 장식·금박 머리띠·광대 모자), 든 물건(굴렁쇠·칼·북채). 아이콘 7개는 `ACRO_IR`.
- **체험판**: `trial.test.js`에 「체험판에서는 `char:acrobat`이 열리지 않는다(제9막에 닿을 수 없음)」.
- **고증**: 공중그네·줄타기·칼 던지기·칼 삼키기, 그리고 **색종이가 그 시대 무대에서 쓰였는지**. 아니면 이름을 꽃잎 또는 톱밥으로 바꾸고 사용자에게 알린다(이름표 `confetti`는 그대로 둔다).
- **마무리**: `GAME_VER` v0.40, 나머지는 작업 3과 같다.

---

## Review Focus
1. **조선판 낱말·한자가 화면에 샌다**(기술 설명, 진화 글, 합공 글) → `photographer`·`acrobat` 시험의 글 확인 + 기존 `no_joseon`.
2. **수치가 조선판과 달라진다**(글을 바꾸다 동작 코드를 건드림) → 기준값과 동작 코드까지 견주는 시험 3·4·5 + `job_tables`.
3. **새 직업으로 판이 중간에 멈춘다**(기술이 끝나지 않음, 전직 창 오류) → `photographer_run`·`acrobat_run`(1막~10막).
4. **새 이름표가 기존 것과 부딪혀 기존 직업이 망가진다**(`flash`처럼) → 도구가 만들기 전에 `WD`·`PD`·`FUSE`에 같은 이름표가 있으면 멈춘다 + 기존 `doctor`·`hunter`·`gravedigger`·`professor` 시험이 그대로 PASS.
5. **보이기만 해야 할 모션·효과가 판 결과를 바꾼다** → `hero_swing`의 켜고 끄기 비교를 새 직업에도.

## 설계안 → 작업 짝
| 설계안 항목 | 작업 |
|---|---|
| 무기 4·유물 3·갈래 2×5·기술 10·합공 2·궁극기 | 1 (사진사), 4 (곡예사) |
| 수치는 조선판 그대로, 6차 전직 없음 | 1·4의 시험 2~6 |
| 그림(몸·차림 11벌·아이콘·탄), 모션 표, 기술 그림 | 2, 5 |
| 출정 이야기 4줄·결말 글·과업 | 1, 4 |
| 여는 조건, 체험판에서 막지 않음 | 1·3, 4·6 |
| 끝까지 가는 자동 진행 시험 | 3, 6 |
| 고증 확인과 `sources.md` | 3, 6 |
| 한 판에 한 명씩, 해 보신 뒤 다음 | 3의 마지막 줄 |

## 하지 않는 것
쥐잡이(백정), 영어판, 기존 네 퇴마사의 수치·그림, 이 대화에서 시험만 해 본 등불 표 수정(따로 다룬다).
