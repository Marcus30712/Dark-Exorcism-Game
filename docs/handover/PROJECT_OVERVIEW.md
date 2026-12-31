# PROJECT_OVERVIEW — Dark-Exorcism-Game

> Claude → ChatGPT 개발환경 이전을 위한 인계 문서입니다. 작성일 2026-12-31.
> 조사 기준 커밋: `87e4945032fc6ebc32ed3c63368e59eb6cf96db3` (`main`, 2026-12-30T05:00:51Z). 이 커밋의 파일과 GitHub 기록, 그리고 이날 실제로 실행한 결과만 적었습니다.
> 확인하지 못한 것은 **미확인**, 실행하지 않은 것은 **NOT RUN**으로 적었습니다.
> **2027-01-01에 고침**: v0.83과 v0.84가 `main`에 올라간 뒤(`b761faf`) 끝난 일과 남은 일, 판 번호와 수를 맞췄습니다. 그 밖의 조사 기록은 위의 기준 커밋 그대로입니다.

## 어둠 퇴마록 · DARK EXORCISM

19세기 고딕 호러를 무대로 한 **도트 그래픽 로그라이크 웹 게임**입니다. 공격은 자동이고, 레벨업 때마다 무기와 유물을 골라 열 개의 막을 버팁니다. 휴대폰·PC 브라우저에서 설치 없이 열립니다. 한국어와 영어를 지원합니다.

- **출발점**: 같은 저작자의 조선퇴마록(지금 이름 「조선 진혼록」) v22.8(`Joseon-Exorcism-Game` 커밋 `fb6c3d4`)을 복사해 시작했습니다(LOG.md 첫 줄, NOTICE.md). 코드 속 괴물·별자리·타로의 이름표(id)는 조선판 것을 그대로 쓰고, 화면에 보이는 이름·그림·글은 새로 만들었습니다.
- **지금 들어 있는 것**(README·`docs/game-facts.md`, `readme_facts` 테스트가 게임과 견줌): 퇴마사 6(교수·의사·사냥꾼·묘지기·사진사·곡마단 곡예사), 전직 72, 무기 32, 유물 27, 합공 14, 과업 138, 10막과 곁가지 막 10, 괴물 78종, 막 보스 10·중간 보스 10·엘리트 20, 난이도 셋.
- **체험판/완전판**: 체험판은 제1~3막, 완전판 코드를 넣으면 제10막까지 열립니다(`src/js/05c_trial.js`).

## 기본 정보

| 항목 | 내용 |
|---|---|
| 분류 | A. 게임 |
| 저장소 | https://github.com/Marcus30712/Dark-Exorcism-Game (공개) |
| 서비스 주소 | https://marcus30712.github.io/Dark-Exorcism-Game/ |
| 현재 판 | v0.84 (2027-01-01, `b761faf`) |
| 기본 브랜치 | `main` |
| 조사 기준 커밋 | `87e4945032fc6ebc32ed3c63368e59eb6cf96db3` |
| 배포 방식 | GitHub Pages가 `main` 브랜치 루트를 그대로 배포(Actions의 `pages build and deployment`가 main에서 성공). `gh-pages` 브랜치는 첫 판(v0.1) 때의 것으로 지금은 쓰이지 않는 것으로 보임(미확인). |
| 라이선스(요약) | All rights reserved (저작권 표기 Marcus30712) |
| 파일 수 / 크기 | 598개 / 64.7MB (v0.84, 이 폴더는 뺌) |
| 브랜치 / PR | 조사 때 브랜치 88개 · PR 86개. 그 뒤 #87~#89가 더 합쳐짐(열림 0) |
| 이전 준비 상태 | **PARTIAL — 일부 자료 또는 검증이 미완료** — 단위 테스트와 CI는 통과하지만 브라우저 테스트 77개 가운데 일부만 이번에 실행했고, 실제 휴대폰 확인과 조선 진혼록과의 권리관계 문서화가 남아 있습니다. |

## 기술 스택

- HTML/CSS/자바스크립트(프레임워크·외부 라이브러리 없음), Canvas 2D
- Python 3(빌드 `build.py`, 그림·배경음·홍보물 생성 도구)
- Node 22(단위 테스트 하네스)
- Playwright + Chromium/WebKit(브라우저 확인, 선택)
- Google Fonts(실행 중에 불러옴, 저장소에 글꼴 없음)
- GitHub Actions(단위 테스트 2대 분할), GitHub Pages

## 이 폴더의 문서

| 문서 | 내용 |
|---|---|
| `PROJECT_OVERVIEW.md` | 무엇인지, 어디에 있는지, 지금 어떤 상태인지 |
| `ARCHITECTURE.md` | 코드가 어떻게 짜여 있는지와 프로젝트 고유의 구조 |
| `REPOSITORY_MAP.md` | 폴더와 파일의 지도, 손대면 안 되는 생성물 |
| `FILE_INVENTORY.csv` | 전체 파일 목록(경로·유형·크기·역할·관리 메모) |
| `DEVELOPMENT_STATUS.md` | 끝난 일, 남은 일(이관 목록), GitHub 상태 |
| `TEST_REPORT.md` | 이번에 실제로 실행한 테스트와 결과 |
| `LICENSE_AND_ASSET_REPORT.md` | 라이선스와 에셋 출처 |
| `KNOWN_ISSUES.md` | 알려진 문제와 한계 |
| `NEXT_DEVELOPMENT_PLAN.md` | 다음에 할 일의 순서 |
| `HANDOVER_TO_CHATGPT.md` | ChatGPT가 가장 먼저 읽을 한 장 |

보안 점검 결과는 공개 저장소에 올리지 않고 소유자가 가진 통합 인계 묶음에만 두었습니다.
