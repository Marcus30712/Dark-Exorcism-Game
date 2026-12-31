# TEST_REPORT — Dark-Exorcism-Game

> Claude → ChatGPT 개발환경 이전을 위한 인계 문서입니다. 작성일 2026-12-31.
> 조사 기준 커밋: `87e4945032fc6ebc32ed3c63368e59eb6cf96db3` (`main`, 2026-12-30T05:00:51Z). 이 커밋의 파일과 GitHub 기록, 그리고 이날 실제로 실행한 결과만 적었습니다.
> 확인하지 못한 것은 **미확인**, 실행하지 않은 것은 **NOT RUN**으로 적었습니다.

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
| test | main | push | success | 87e4945 | 2026-12-30T05:00:54Z |
| pages build and deployment | main | dynamic | success | 87e4945 | 2026-12-30T05:00:53Z |
| test | v0.82-small-fixes | pull_request | success | ade1deb | 2026-12-30T04:52:07Z |

CI는 `tests/run_unit.sh`를 두 대로 나눠 돌립니다. `tests/browser/`는 CI에서 돌지 않습니다.

## 문서상 기록 (이번에 다시 확인하지 않은 과거 기록)

- LOG.md의 각 판에 「시험」 절이 있습니다(예: v0.82의 자동 플레이 30판 비교, WebKit 확인 등). 이번에는 다시 실행하지 않았습니다.
- `tests/REMOVED.md`에 지운 테스트와 그 까닭이 적혀 있습니다.
