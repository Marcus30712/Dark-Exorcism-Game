# TEST_REPORT — Dark-Exorcism-Game

> Claude → ChatGPT 개발환경 이전을 위한 인계 문서입니다. 작성일 2026-12-31.
> 조사 기준 커밋: `87e4945032fc6ebc32ed3c63368e59eb6cf96db3` (`main`, 2026-12-30T05:00:51Z). 이 커밋의 파일과 GitHub 기록, 그리고 이날 실제로 실행한 결과만 적었습니다.
> 확인하지 못한 것은 **미확인**, 실행하지 않은 것은 **NOT RUN**으로 적었습니다.
> **2027-01-01에 고침**: v0.84를 내며 더 실행한 결과를 「더 실행한 결과」 절로 덧붙였습니다. 다른 절은 조사 때의 기록 그대로입니다.
> **2027-01-01 최종 확인**: 확인 때의 `main`(`3c7556d`)을 새로 받아 다시 확인했습니다. 맨 아래 「최종 확인」 절과 CI 표의 맨 위 두 줄을 더했습니다.

- **PASS**: 실제 실행 후 통과 · **FAIL**: 실제 실행 후 실패 · **BLOCKED**: 환경이나 의존성 문제로 실행 불가 · **NOT RUN**: 아직 실행하지 않음
- 아래 「이번 실행」 표는 모두 **2026-12-31에 실제로 실행한 결과**입니다. 저장소 문서(LOG.md 등)에 적힌 과거의 테스트 기록은 「문서상 기록」 절에 따로 두었습니다.

## 실행 환경

Ubuntu 24.04.5 (리눅스 클라우드 작업 공간, CPU 2코어 · 메모리 7GB) · Node v22.24.0 · Python 3.13.18 · npm 10.9.9 · Playwright 1.63.0 + Chromium(Chrome for Testing 159) · WebKit 없음 · 실제 휴대폰 없음

대상: 커밋 `87e4945032fc6ebc32ed3c63368e59eb6cf96db3` (조사용 사본, 수정 없음)

## 이번 실행

| 종류 | 테스트 | 실행 명령 | 결과 | 내용 |
|---|---|---|---|---|
| 빌드 | index.html이 src/와 같은지 | `python3 build.py --check` | **PASS** | 단위 테스트 실행의 첫 단계로 포함 |
| 단위 | 단위 테스트 전체(198개 실행 단위) | `bash tests/run_unit.sh` | **PASS** | 「ALL PASS」, PASS 198줄, 1,293초(약 22분 — 다른 테스트와 함께 돌려 느림) |
| 브라우저 | 체험판/완전판 | `python3 tests/browser/trial.py` | **PASS** |  |
| 브라우저 | 저장 파일 내보내기·가져오기 | `python3 tests/browser/save_file.py` | **PASS** | 첫 실행은 조사자가 인자를 잘못 줘 오류 → 인자 없이 다시 실행해 통과 |
| 브라우저 | 새 판 알림 | `python3 tests/browser/update.py` | **PASS** |  |
| 브라우저 | 주요 화면 캡처와 콘솔 오류 | `python3 tests/browser/shots.py` | **FAIL** | 화면 8장은 찍힘. 콘솔 오류 2건: `Fetch API cannot load file:///…/audio/bgm/bgm.json. URL scheme "file" is not supported`. 스크립트가 게임을 file:// 로 열어 배경음 목록을 못 읽는 것. 같은 게임을 http 로 열면 콘솔 오류 0건임을 확인 → 게임 결함이 아니라 확인 스크립트와 배경음 불러오기 방식이 맞지 않는 것으로 판단. 해결하지 않음(이관) |
| 브라우저 | 나머지 브라우저 스크립트 73개 | `python3 tests/browser/<이름>.py` | **NOT RUN** | 시간 제약. CI에서도 돌지 않는 것들. 화면을 고칠 때 관련 스크립트를 골라 실행 |
| 브라우저 | WebKit(사파리 엔진) 확인 | - | **BLOCKED** | 이 환경에 Playwright WebKit이 설치돼 있지 않음. 설치 뒤 `*_wk.py`/`wk.py` 실행 |
| 기기 | 실제 휴대폰(아이폰·안드로이드) 확인 | - | **NOT RUN** | 이 환경에 실제 기기가 없음. 소유자가 직접 확인 |

합계: PASS 5 · FAIL 1 · NOT RUN 2 · BLOCKED 1

## 실패와 오류

- 주요 화면 캡처와 콘솔 오류: 화면 8장은 찍힘. 콘솔 오류 2건: `Fetch API cannot load file:///…/audio/bgm/bgm.json. URL scheme "file" is not supported`. 스크립트가 게임을 file:// 로 열어 배경음 목록을 못 읽는 것. 같은 게임을 http 로 열면 콘솔 오류 0건임을 확인 → 게임 결함이 아니라 확인 스크립트와 배경음 불러오기 방식이 맞지 않는 것으로 판단. 해결하지 않음(이관)

## 실행하지 못한 것과 후속 실행 방법

- 나머지 브라우저 스크립트 73개 (NOT RUN): 시간 제약. CI에서도 돌지 않는 것들. 화면을 고칠 때 관련 스크립트를 골라 실행 → `python3 tests/browser/<이름>.py`
- WebKit(사파리 엔진) 확인 (BLOCKED): 이 환경에 Playwright WebKit이 설치돼 있지 않음. 설치 뒤 `*_wk.py`/`wk.py` 실행
- 실제 휴대폰(아이폰·안드로이드) 확인 (NOT RUN): 이 환경에 실제 기기가 없음. 소유자가 직접 확인

## CI(GitHub Actions) 최종 결과

| 작업 | 브랜치 | 계기 | 결과 | 커밋 | 시각(UTC) |
|---|---|---|---|---|---|
| test | main | push | success | 3c7556d | 2026-12-31T20:09:06Z |
| pages build and deployment | main | dynamic | success | 3c7556d | 2026-12-31T20:09:05Z |
| test | main | push | success | 87e4945 | 2026-12-30T05:00:54Z |
| pages build and deployment | main | dynamic | success | 87e4945 | 2026-12-30T05:00:53Z |
| test | v0.82-small-fixes | pull_request | success | ade1deb | 2026-12-30T04:52:07Z |

CI는 `tests/run_unit.sh`를 두 대로 나눠 돌립니다. `tests/browser/`는 CI에서 돌지 않습니다.

## 더 실행한 결과 (2027-01-01, v0.84)

v0.83 · v0.84를 만든 작업 창에서 마지막 빌드(`index.html`이 `b761faf`와 같음)로 실제로 돌린 결과입니다. 환경: 리눅스 클라우드 작업 공간, CPU 2코어, Playwright Chromium과 WebKit.

| 종류 | 테스트 | 결과 | 내용 |
|---|---|---|---|
| 단위 | 단위 테스트 전체(197개 실행 단위) | **PASS** | 두 몫으로 나눠 「ALL PASS」 두 번 |
| 자동 플레이 | 여섯 퇴마사로 제1막~제10막(방을 지나침) | **PASS** | v0.79부터 결과가 글자 하나까지 같음(6/6). `tools/run_bot.js`로 열 방을 이어서 한 열두 판은 모두 열 방을 이김 |
| 브라우저 | `side_rooms.py fit` · `same`, `side_play.py`(열 방) | **PASS** | 화면 200장면의 넘침, 문에서 상까지 1배속, 손대지 않은 아홉 방은 v0.83과 그림까지 같음 |
| 브라우저 | `codex_fit.py`, `level_adv_fit.py`, `evo_cards.py`, `toast_fit.py`, `warn_looks.py` | **PASS** | 괴물 도감 78마리 × 모든 크기, 레벨업과 전직 창, 큰 글씨, 경고 그림 |
| 브라우저 | `lang_en.py`(영어, 한국어), `lang_flip.py`, `update.py`, `bgm_tool.py` | **PASS** | 두 언어의 97 화면, 판 도중의 언어, 업데이트 알림, 배경음 31곡 |
| WebKit | `side_play.py … wk`(새 방 셋), `codex_wk.py` | **PASS** | 아이폰 사파리와 같은 엔진 |
| 브라우저 | `sfx_play.py` | **흔들림** | 네 번에 두 번 실패(「막판」 효과음이 기준을 0.1~0.2dB 넘음). v0.82도 네 번에 한 번 실패했고 평균이 같음 → `KNOWN_ISSUES.md` 9번 |
| CI | PR #88 | **PASS** | 합치기 전 두 번 |
| CI | 합친 뒤의 `main`(`b761faf`) | **FAIL** | `final_skills` 하나. 게임이 아니라 테스트의 문제: 방 한가운데에 괴물을 세우는데, 「무너지는 성」의 길은 판마다 달라 그 자리에 구멍이 놓이면(400번에 23번) 괴물이 떨어짐 → #89에서 빈 바닥에 세우게 고침(400번에 0번) |
| 기기 | 실제 휴대폰 | **NOT RUN** | 소유자가 직접 확인 |

## 최종 확인 (2027-01-01, 인계 마감)

인계 문서를 처음 쓴 작업 창이 확인 때의 `main`(`3c7556d` — v0.84와 `final_skills` 테스트 고침)을 새로 받아, 2027-01-01(한국 시간)에 실제로 다시 돌린 결과입니다. v0.84를 만든 작업 창의 기록(`TEST_REPORT.md`의 「더 실행한 결과」)과는 따로 한 확인입니다. 환경: 리눅스 클라우드 작업 공간(CPU 2코어), Node v22.24.0, Python 3.13.18, Playwright Chromium 159, WebKit 없음.

| 종류 | 테스트 | 실행 명령 | 결과 | 내용 |
|---|---|---|---|---|
| 빌드 | index.html이 src/와 같은지 | `python3 build.py --check` | **PASS** | 「PASS build --check v0.84 9b1fdd469989」 |
| 단위 | 단위 테스트 전체(실행 명령 197개) | `bash tests/run_unit.sh` | **PASS** | 197개 모두 종료 코드 0. PASS 200줄 · FAIL 0줄(빌드 확인까지 PASS 201줄). 작업 공간이 도중에 다시 시작돼, `LIST=1`로 뽑은 같은 명령 목록을 같은 차례로 하나씩 돌려 끊긴 자리에서 이었습니다. 새 방의 `side_rift` · `side_reef` · `side_castle`, 고친 `final_skills`, README를 게임과 견주는 `readme_facts`가 들어 있습니다 |
| 브라우저 | 체험판/완전판 | `python3 tests/browser/trial.py` | **PASS** | 「PASS trial」 |
| 브라우저 | 저장 파일 내보내기·가져오기 | `python3 tests/browser/save_file.py` | **PASS** | 내보내기 → 가져오기 왕복 · 엉뚱한 파일 · 아이폰 사파리 안내 · 휴대폰·PC 넘침 0 |
| 브라우저 | 새 판 알림 | `python3 tests/browser/update.py` | **PASS** | 「PASS update (브라우저)」 |
| 브라우저 | 주요 화면 캡처와 콘솔 오류 | `python3 tests/browser/shots.py` | **FAIL** | 화면 8장은 찍혔습니다. 콘솔 오류 2건은 v0.82 조사 때와 같은 것입니다: 게임을 file:// 로 열어 배경음 목록(`audio/bgm/bgm.json`)을 읽지 못함. 게임이 아니라 스크립트가 여는 방식의 문제입니다(`KNOWN_ISSUES.md` 2번) |
| 브라우저(보조) | 웹 주소로 열었을 때의 콘솔 오류 | - | **PASS** | 저장소 밖의 점검용 스크립트로 `http://127.0.0.1`에서 열어 시작 화면과 20초 싸움을 봄: 판 번호 v0.84, 콘솔·페이지 오류 0, 실패한 요청 0 |
| 브라우저(보조) | 새 곁가지 막 셋을 실제 브라우저에서 열기 | - | **PASS** | 「빙하의 틈」 · 「종 없는 암초」 · 「무너지는 성」에 들어가 10초씩 돌림: 오류 0, 화면 캡처를 눈으로 확인. 방을 끝까지 하는 확인(`side_play.py`)은 v0.84 작업 창의 기록입니다 |
| CI | `main`(`3c7556d`) | - | **PASS** | GitHub Actions `test` 성공(2026-12-31T20:09:06Z 시작). 앞 커밋 `b761faf`의 실패는 #89로 고쳐졌습니다 |
| 배포 | 사이트의 판 번호 | - | **PASS** | 사이트의 `version.json`이 v0.84(2027-01-01 확인). `pages build and deployment` 성공 |
| 브라우저 | 나머지 브라우저 스크립트 73개 | `python3 tests/browser/<이름>.py` | **NOT RUN** | 이 창에서는 돌리지 않았습니다. v0.84 작업 창이 돌린 것은 `TEST_REPORT.md`의 「더 실행한 결과」에 있습니다 |
| 브라우저 | WebKit(사파리 엔진) | - | **BLOCKED** | 이 환경에 WebKit이 없습니다. v0.84 작업 창은 새 방 셋과 괴물 도감을 통과로 기록했습니다 |
| 기기 | 실제 휴대폰(아이폰·안드로이드) | - | **NOT RUN** | 소유자가 직접 확인 |

합계: PASS 9 · FAIL 1 · NOT RUN 2 · BLOCKED 1

실패 1건(`shots.py`)은 v0.82 조사 때와 같은 원인이고 게임의 결함이 아닙니다. 실행 기록 원본은 통합 인계 묶음의 `test-logs/final_dark_*` · `final_browser_dark_*`에 있습니다.

## 문서상 기록 (이번에 다시 확인하지 않은 과거 기록)

- LOG.md의 각 판에 「시험」 절이 있습니다(예: v0.82의 자동 플레이 30판 비교, WebKit 확인 등). 이번에는 다시 실행하지 않았습니다.
- `tests/REMOVED.md`에 지운 테스트와 그 까닭이 적혀 있습니다.
