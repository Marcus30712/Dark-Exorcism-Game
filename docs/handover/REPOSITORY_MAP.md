# REPOSITORY_MAP — Dark-Exorcism-Game

> Claude → ChatGPT 개발환경 이전을 위한 인계 문서입니다. 작성일 2026-12-31.
> 조사 기준 커밋: `87e4945032fc6ebc32ed3c63368e59eb6cf96db3` (`main`, 2026-12-30T05:00:51Z). 이 커밋의 파일과 GitHub 기록, 그리고 이날 실제로 실행한 결과만 적었습니다.
> 확인하지 못한 것은 **미확인**, 실행하지 않은 것은 **NOT RUN**으로 적었습니다.
> **2027-01-01에 고침**: v0.83과 v0.84가 `main`에 올라간 뒤 더해진 파일을 적었습니다.
> **2027-01-01 최종 확인**: 아래의 표와 `FILE_INVENTORY.csv`를 v0.84(`3c7556d`)의 파일로 다시 만들었습니다(이 폴더의 문서 10개는 이번에 고친 상태로 포함).

전체 파일 608개, 64.8MB (git에 올라 있는 파일 기준). 파일 하나하나의 목록은 같은 폴더의 **`FILE_INVENTORY.csv`**에 있습니다(경로 · 유형 · 크기 · 역할 · 관리 메모).

## v0.83 · v0.84에서 더해진 파일

조사 기준 커밋(v0.82, 573개 · 59.1MB) 뒤로 더해진 것입니다. 아래의 표와 `FILE_INVENTORY.csv`에는 이미 들어 있습니다.

| 파일 | 무엇 |
|---|---|
| `src/js/09n_ice_maiden.js` · `09o_bell_thief.js` · `09p_castle.js` | 새 곁가지 막 셋(빙하의 틈 · 종 없는 암초 · 무너지는 성)의 규칙과 그림 |
| `tests/unit/side_rift.test.js` · `side_reef.test.js` · `side_castle.test.js` | 그 방들의 단위 테스트 |
| `audio/bgm/h08-*.mp3` · `h09-*.mp3` · `h10-*.mp3` | 그 방들의 배경음(`tools/bgm`으로 다시 만듦) |
| `tools/bestiary.py`, `tools/scenes/bestiary/` | 괴물도감 책자를 게임에서 만드는 도구와 그 그림(풍경 11, 표지, 끝쪽) |
| `docs/superpowers/plans/2026-12-31-side-acts-v0.83.md` · `-v0.84.md` | 만든 차례 |
| `docs/img/card-01~06-v0.84.png` | README의 카드뉴스(v0.79의 여섯 장은 지움) |

## 폴더별 요약

| 폴더 | 파일 수 | 크기 |
|---|---:|---:|
| `tests/` | 300 | 1.7MB |
| `src/` | 106 | 3.1MB |
| `docs/` | 84 | 30.7MB |
| `tools/` | 71 | 648KB |
| `audio/` | 32 | 25.2MB |
| `(루트)` | 14 | 3.5MB |
| `.github/` | 1 | 1KB |

## 파일 유형별 수

| 유형 | 파일 수 |
|---|---:|
| 자바스크립트 | 320 |
| 파이썬 | 107 |
| 문서(Markdown) | 68 |
| JSON 데이터 | 38 |
| 소리(MP3) | 31 |
| 그림(PNG) | 26 |
| 텍스트 | 3 |
| PDF | 2 |
| 영상(MP4) | 2 |
| HTML | 2 |
| gdignore | 1 |
| 설정(YAML) | 1 |
| gitignore | 1 |
| nojekyll | 1 |
| 기타 | 1 |
| CSV 데이터 | 1 |
| 앱 매니페스트 | 1 |
| 셸 스크립트 | 1 |
| 자바스크립트(모듈) | 1 |

## 역할별 묶음

| 역할 | 파일 수 | 크기 | 있는 곳 | 관리 메모 |
|---|---:|---:|---|---|
| 단위 테스트 | 187 | 1.1MB | `tests/` | 약하게 고치거나 지우지 않음 |
| 브라우저(Playwright) 확인 스크립트 | 77 | 513KB | `tests/` | CI에서는 돌지 않음 |
| 기획·출처·기록 문서 | 62 | 6.9MB | `docs/` | - |
| 배경음(코드로 합성해 만든 MP3) | 32 | 25.2MB | `audio/` | tools/bgm 으로 다시 만듦 |
| 이야기·시작 화면·홍보 그림 생성 도구 | 32 | 356KB | `tools/` | - |
| 테스트용 저장 파일 등 | 26 | 63KB | `tests/` | - |
| 판의 부가 요소(이야기·사건·곁가지 막) | 17 | 713KB | `src/` | - |
| 맵·적 생성·보스 기술/그림 | 15 | 371KB | `src/` | - |
| 개발 보조 도구 | 15 | 104KB | `tools/` | - |
| 조선판 → 어둠판 변환에 쓴 일회성 도구 | 14 | 124KB | `tools/` | 기록용. 다시 실행하지 않음 |
| 저장·판 번호·체험판·배경음/효과음·수련 | 13 | 310KB | `src/` | GAME_VER는 05_meta_save.js 한 곳 |
| ChatGPT 인계 문서 | 10 | 119KB | `docs/` | - |
| 번역 데이터 | 10 | 336KB | `src/` | 화면 글을 바꾸면 함께 고침 |
| 화면(UI)·업데이트 알림·주막/도감 | 10 | 286KB | `src/` | - |
| 테스트 도구(하네스·실행 스크립트) | 10 | 39KB | `tests/` | - |
| 연출(분위기·흔적·장면·시작 화면 그림) | 9 | 223KB | `src/` | - |
| 퇴마사(직업)·전직 | 8 | 168KB | `src/` | - |
| 엘리트·보스·중간 보스 기술과 그림 | 8 | 160KB | `src/` | - |
| 게임·홍보용 그림/영상/책자 자료 | 6 | 23.4MB | `docs/` | - |
| 그리기(렌더)·동작·타격 연출 | 6 | 218KB | `src/` | - |
| 번역 원문 목록·번역 보조 도구 | 6 | 16KB | `tools/` | - |
| 앱 아이콘·링크 미리보기 그림 | 5 | 154KB | `docs/` | - |
| 시작·번역 준비·도트 그림 도구/스프라이트 | 4 | 65KB | `src/` | - |
| 배경음 합성 도구 | 3 | 48KB | `tools/` | - |
| 한 판의 진행 규칙 | 2 | 60KB | `src/` | - |
| 용도 미확인(문서에 설명 없음) | 1 | 0KB | `.gdignore` | 지우지 않음 |
| GitHub Actions 자동 검사 설정 | 1 | 1KB | `.github/` | 바꾸면 PR 검사 범위가 달라짐 |
| Git 제외 목록 | 1 | 0KB | `.gitignore` | - |
| GitHub Pages가 파일을 그대로 내보내게 하는 표시 | 1 | 0KB | `.nojekyll` | 지우지 않음 |
| 코드 정렬 규칙 | 1 | 0KB | `.prettierrc.json` | - |
| AI 작업 지침(테스트·배포·지킬 것) | 1 | 66KB | `CLAUDE.md` | ChatGPT가 먼저 읽을 문서. 이름은 그대로 두고 내용 유지 |
| 라이선스 원문 | 1 | 0KB | `LICENSE` | 임의로 바꾸지 않음 |
| 작업 기록(판·변경마다) | 1 | 342KB | `LOG.md` | 변경마다 항목 추가 |
| 저작권·출처 고지 | 1 | 2KB | `NOTICE.md` | 임의로 바꾸지 않음 |
| 저장소 소개 | 1 | 6KB | `README.md` | - |
| 빌드 스크립트(src → index.html) | 1 | 6KB | `build.py` | - |
| 번역 원문 목록(생성물) | 1 | 241KB | `docs/` | tools/i18n_keys.py로 다시 뽑음 |
| 배포되는 게임 한 장(빌드 결과) | 1 | 3.1MB | `index.html` | 직접 고치지 않음. src/를 고친 뒤 python3 build.py |
| 홈 화면 앱 정보 | 1 | 1KB | `manifest.webmanifest` | - |
| 게임 데이터 표·보스/중간 보스 그림 | 1 | 52KB | `src/` | - |
| 전투·성장 시스템 | 1 | 39KB | `src/` | - |
| 언어 전환 | 1 | 9KB | `src/` | - |
| 게임 HTML 뼈대(CSS·화면 틀) | 1 | 138KB | `src/` | - |
| 서비스 워커(오프라인·캐시) | 1 | 2KB | `sw.js` | 캐시 이름은 빌드가 맞춤 |
| 완전판 코드의 해시를 바꾸는 도구 | 1 | 1KB | `tools/` | 코드 원문은 저장소에 적지 않음 |
| 새 판 알림용 판 정보 | 1 | 1KB | `version.json` | 빌드가 맞춤 |

## 직접 고치면 안 되거나 도구로 다시 만드는 것

(같은 종류는 대표 파일 하나만 적었습니다.)

| 대표 파일 | 무엇 | 메모 |
|---|---|---|
| `audio/bgm/b01-e5290b.mp3` | 배경음(코드로 합성해 만든 MP3) | tools/bgm 으로 다시 만듦 |
| `index.html` | 배포되는 게임 한 장(빌드 결과) | 직접 고치지 않음. src/를 고친 뒤 python3 build.py |
| `sw.js` | 서비스 워커(오프라인·캐시) | 캐시 이름은 빌드가 맞춤 |
| `version.json` | 새 판 알림용 판 정보 | 빌드가 맞춤 |

## 큰 파일 12개

| 파일 | 크기 | 역할 |
|---|---:|---|
| `docs/assets/bestiary/dark-exorcism-bestiary-en.pdf` | 10.3MB | 게임·홍보용 그림/영상/책자 자료 |
| `docs/assets/bestiary/dark-exorcism-bestiary-ko.pdf` | 9.2MB | 게임·홍보용 그림/영상/책자 자료 |
| `index.html` | 3.1MB | 배포되는 게임 한 장(빌드 결과) |
| `docs/assets/promo/dark-exorcism-ko.mp4` | 1.9MB | 게임·홍보용 그림/영상/책자 자료 |
| `docs/assets/promo/dark-exorcism-en.mp4` | 1.9MB | 게임·홍보용 그림/영상/책자 자료 |
| `docs/img/card-04-v0.84.png` | 1.3MB | 기획·출처·기록 문서 |
| `docs/img/card-01-v0.84.png` | 1.1MB | 기획·출처·기록 문서 |
| `docs/img/card-06-v0.84.png` | 1.1MB | 기획·출처·기록 문서 |
| `docs/img/card-03-v0.84.png` | 1.0MB | 기획·출처·기록 문서 |
| `audio/bgm/h08-ee7e68.mp3` | 1023KB | 배경음(코드로 합성해 만든 MP3) |
| `audio/bgm/h06-12484b.mp3` | 979KB | 배경음(코드로 합성해 만든 MP3) |
| `docs/img/card-02-v0.84.png` | 978KB | 기획·출처·기록 문서 |
