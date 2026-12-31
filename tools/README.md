# 도구

| 도구 | 하는 일 |
|---|---|
| `../build.py` | `src/` → `index.html` (`--check`는 지금 배포물이 소스와 같은지) |
| `i18n_keys.py` · `i18n_keys_code.js` · `i18n_keys_tables.js` | 화면에 나올 수 있는 글 전체를 `docs/i18n/원문.json`으로 뽑음(`@babel/parser`·`@babel/traverse` 7.25.6 필요) |
| `i18n_wrap.js` · `i18n_extract.py` · `i18n_todo.py` | 조선판에서 온 번역 작업용(영어판은 쓰지 않음) |
| `reskin_*.py` · `reskin_lib.py` | 조선퇴마록 내용을 서양판 짝으로 바꾼 기록(한 번 쓴 도구 · 어떤 이름이 무엇의 짝인지 여기 있음) |

## 막 이야기의 그림 (v0.70)

| 명령 | 하는 일 |
|---|---|
| `python3 tools/scenes/build.py <pixelcore 저장소> [이름표 …]` | 이야기 창의 배경 그림 23장을 다시 그려 `src/js/09c1_scene_data.js`를 만든다(이름표를 적으면 그 그림만). 장면은 `scenes/scenes.js`의 표에서 찾고, 필요한 것은 도구 머리말에 있다 |
| `python3 tools/scenes/build_ui.py <pixelcore 저장소>` | 시작 화면(PC · 휴대폰)과 선술집의 그림을 다시 그려 `src/js/12h_title_data.js`와 `10a0_tavern_data.js`를 만든다. 구름과 안개의 띠도 여기서 만든다. 1분쯤 |
| `python3 tools/promo.py frames … · film …` | 홍보 영상 10초(한국어 · 영어)와 대표 그림을 `docs/assets/promo/`에 만든다. 장면은 `scenes/film.js`, 소리는 게임의 배경음과 효과음(`promo_sfx.test.js`가 꺼낸다). 장면 100장에 25분쯤, 묶는 데 1분쯤 |
| `python3 tests/browser/scene_pics.py <그림 폴더> <글꼴 도우미 폴더> [wk]` | 23장이 진짜 화면에 뜨는지, 글 종이가 덜 덮는지 여섯 크기 × 두 언어로 재고 표로 모은다. 끝에 `wk`를 붙이면 사파리 엔진 |

## 카드 뉴스

| 명령 | 하는 일 |
|---|---|
| `python3 tools/bestiary.py <node_modules> [그림 폴더]` | 괴물 도감 책자 `docs/assets/bestiary/*.pdf`(한국어 · 영어, 91쪽씩)를 게임의 도감에서 만든다. 이름 · 설명 · 출처 · 그림을 고치거나 괴물을 더하면 다시 돌린다. 막의 풍경과 표지 · 끝쪽 그림은 `scenes/bestiary/`. 5분쯤 |
| `python3 tools/cards.py` | README 카드 뉴스 `docs/img/card-01~06-<판>.png`(1620×1000) 여섯 장을 실제 게임 화면과 게임 속 그림으로 만들고, README의 그림 주소를 지금 판 번호로 바꾼다. 카드의 숫자는 도구 안의 글에 적혀 있으니 게임이 바뀌면 함께 고친다. 퇴마사가 늘면 2번 카드를 고친다. |

## 조선판 직업 옮기기 (v0.13~)

| 명령 | 하는 일 |
|---|---|
| `WHO=mid,good DIFF=hard SEED=21,121 UPG=3 node tests/harness.js index.html tools/run_bot.js` | 한 판(제1~10막)을 통째로 해 보는 로봇(v0.72): 막마다 체력이 가장 낮았을 때, 아슬아슬한 순간, 쓰러진 막을 잰다. 난이도의 맵기를 앞 판과 견줄 때 쓴다(한 판에 30초쯤. `RUN=professor,21,hard,mid`면 그 판만) |
| `N=10 node tests/harness.js index.html tools/foe_strength.js` | 강적 마흔의 세기를 같은 장면에서 잰다(v0.69): 단둘이 싸워 받은 피해를 잘 피하는 사람 · 보통 사람 · 보지 않고 걷는 사람으로 나누어 센다. 두 판을 견줄 때는 앞 판의 `index.html`로도 돌린다. 고르기(`KIND`·`IDS`·`DIFFS`·`HOWS`)는 파일 머리에 |
| `python3 tools/port_doctor.py <조선판 저장소>` | 조선판 소스(`/home/claude/marcus30712/joseon-exorcism-game/src/js`)에서 「의원」의 무기·기술·유물·전직·합공을 뽑아 이름표와 글을 바꾸고 `src/js/04c_doctor.js`를 다시 만든다. 공용 조각은 `tools/port_lib.py` |
| `JOB=uiwon MAP='{...}' node tests/harness.js <조선판>/index.html tools/job_fixture.js` | 조선판 빌드에서 그 직업의 규칙(동작 코드·수치)을 뽑는다 → `JOBFIX` 뒤의 JSON을 `tests/fixtures/<직업>_rules.json`에 저장 |
| `python3 tools/port_hunter.py <조선판 저장소>` | 조선판 「상인」에서 사냥꾼을 뽑아 `src/js/04d_hunter.js`를 다시 만든다. 새 이름·글은 도구 안의 표(`W`·`S`)에 있다 |
| `python3 tools/port_gravedigger.py <조선판 저장소>` | 조선판 「장수」에서 묘지기를 뽑아 `src/js/04e_gravedigger.js`를 다시 만든다 |
| `python3 tools/port_photographer.py <조선판 저장소>` | 조선판 「무당」에서 사진사를 뽑아 `src/js/04g_photographer.js`를 다시 만든다(v0.39). 인장 표·합공·이야기는 공용 파일에 손으로 넣는다(도구 머리말 참고) |
| `python3 tests/browser/photographer.py <그림폴더>` | 사진사의 고르는 화면·전투·전직 기술·궁극기·전직 창을 휴대폰·PC 크기로 찍고 확인 |
| `python3 tools/port_acrobat.py <조선판 저장소>` | 조선판 「기생」에서 곡마단 곡예사를 뽑아 `src/js/04h_acrobat.js`를 다시 만든다(v0.40) |
| `python3 tests/browser/acrobat.py <그림폴더>` | 곡예사의 고르는 화면·전투·전직 기술·궁극기·전직 창을 휴대폰·PC 크기로 찍고 확인 |
| `python3 tests/browser/broken_img.py` | 화면과 창을 하나씩 열어 깨진 그림(아이폰의 물음표 네모)을 찾는다 |
| `python3 tests/browser/gravedigger.py <그림폴더>` | 묘지기의 고르는 화면·전투·궁극기·전직 창과 시작 화면의 달을 찍고 확인 |
| `python3 tests/browser/hunter.py <그림폴더>` | 사냥꾼의 고르는 화면·전투·궁극기·전직 창을 찍고 확인 |
| `python3 tests/browser/doctor.py <그림폴더>` | 의사의 고르는 화면(잠김·열림)·전투·궁극기·전직 창을 휴대폰·PC 크기로 찍고 확인 |

