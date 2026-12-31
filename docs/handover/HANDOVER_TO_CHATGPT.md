# HANDOVER_TO_CHATGPT — Dark-Exorcism-Game

> Claude → ChatGPT 개발환경 이전을 위한 인계 문서입니다. 작성일 2026-12-31.
> 조사 기준 커밋: `87e4945032fc6ebc32ed3c63368e59eb6cf96db3` (`main`, 2026-12-30T05:00:51Z). 이 커밋의 파일과 GitHub 기록, 그리고 이날 실제로 실행한 결과만 적었습니다.
> 확인하지 못한 것은 **미확인**, 실행하지 않은 것은 **NOT RUN**으로 적었습니다.
> **2027-01-01에 고침**: v0.83과 v0.84가 `main`에 올라간 뒤(`b761faf`) 끝난 일과 남은 일, 판 번호와 수를 맞췄습니다. 그 밖의 조사 기록은 위의 기준 커밋 그대로입니다.

## 30초 요약

- **무엇**: 어둠 퇴마록 · DARK EXORCISM — 19세기 고딕 호러 도트 로그라이크 웹 게임(한국어·영어)
- **어디**: https://github.com/Marcus30712/Dark-Exorcism-Game · https://marcus30712.github.io/Dark-Exorcism-Game/
- **지금**: v0.84 (2027-01-01). 열린 PR·이슈 없음. 게임 코드의 기준 커밋 `b761faf`.
- **상태**: PARTIAL — 일부 자료 또는 검증이 미완료
- **이미 끝난 것(다시 만들지 마세요)**: 곁가지 막 셋(빙하의 틈 · 종 없는 암초 · 무너지는 성), 글과 규칙이 다르던 둘, 이름이 거의 같던 둘. 모두 v0.83 · v0.84에 들어 있습니다.
- **가장 급한 것**: 급한 것은 없습니다. 다음 순서는 `NEXT_DEVELOPMENT_PLAN.md`에 있습니다.

## 먼저 읽을 것 (이 순서로)

1. 이 문서
2. `CLAUDE.md`의 처음 20줄쯤(테스트·빌드·번역 규칙)
3. `README.md`와 `docs/game-facts.md`(게임에 무엇이 있는지)
4. `LOG.md`의 맨 위 두 판(v0.84, v0.83)
5. `DEVELOPMENT_STATUS.md`의 이관 목록

## 일을 시작하는 순서

1. `CLAUDE.md` 앞부분과 이 폴더의 `HANDOVER_TO_CHATGPT.md`를 읽는다
2. `bash tests/run_unit.sh`가 통과하는지 먼저 확인한다(오래 걸림. `SHARD=1/2`, `SHARD=2/2`로 나눠 돌릴 수 있음)
3. 고칠 때는 `src/`만 고치고 `python3 build.py`로 `index.html`을 다시 만든다
4. 화면 글을 고치면 `src/i18n/en/`에 영어를 함께 넣고, `tools/i18n_keys.py`로 원문 목록을 다시 뽑는다
5. 판을 올릴 때 `GAME_VER`, `WHATS_NEW`/`WHATS_NEW_EN`, `LOG.md`를 함께 고친다

## 꼭 지킬 것

- `index.html`을 직접 고치지 않는다
- 조선 진혼록 저장소는 이 저장소의 일로 건드리지 않는다
- 코드 속 id(예: `gumiho`)는 조선판 이름 그대로다. 화면 이름과 혼동하지 말 것(짝은 `docs/sources.md`)
- 테스트를 약하게 고치거나 지워서 통과시키지 않는다
- 완전판 코드 원문을 어디에도 적지 않는다

## 자주 쓰는 명령

```bash
bash tests/run_unit.sh                 # 단위 테스트 전부(오래 걸림). build --check 포함
SHARD=1/2 bash tests/run_unit.sh       # 절반만(GitHub가 쓰는 방식). 2/2도 같은 방법
python3 build.py                       # src/ → index.html, sw.js, version.json
python3 build.py --check               # index.html이 src/와 같은지만
python3 tests/browser/shots.py         # 실제 브라우저로 주요 화면 찍기(Playwright 필요)
python3 tests/browser/lang_en.py <폴더> # 영어 화면에서 한글이 남거나 넘치는지
```

## 소유자와 일하는 방법

- 소유자는 프로그래머가 아닙니다. **한국어, 일상적인 말**로 설명하고, 기술 용어는 처음 나올 때 풀어 씁니다.
- 승인 단어는 둘입니다. **「커밋」** = 작업 브랜치에 저장까지. **「푸시」** = GitHub에 올리고 PR을 열어 `main`에 합쳐 사이트에 반영하는 것까지 한 번에. PR은 기록으로 남깁니다.
- 커밋, 푸시, 합치기, 배포, 삭제, 되돌릴 수 없는 일은 **하기 전에 묻습니다.** 승인 한 번은 한 가지 일에만 해당합니다.
- 브랜치 삭제, 커밋 히스토리 다시 쓰기, 강제 푸시는 하지 않습니다.
- 확인하지 않은 것을 「됐다」고 말하지 않습니다. 실행한 테스트와 문서에 적힌 기록을 구분해서 말합니다.

## 아직 확인되지 않은 것

- 조선 진혼록 v22.8에서 파생: 미확인 — 두 저장소의 저작권자 표기(Arthur / Marcus30712)가 같은 사람임을 밝힌 문서가 저장소 안에 없습니다. 같은 사람이라면 본인 저작물을 다른 조건으로 내는 것은 가능하지만, 이 문서는 그렇다고 단정하지 않습니다.
- 브라우저 스크립트: v0.84를 내며 화면과 걸린 것을 더 돌렸습니다(`TEST_REPORT.md`의 「더 실행한 결과」). 거기 없는 것은 NOT RUN
- WebKit(사파리 엔진): v0.84의 새 방 셋과 괴물 도감은 통과. 나머지 화면은 NOT RUN
- 실제 휴대폰(아이폰·안드로이드) 확인: NOT RUN

## 이 저장소 밖의 자료

8개 저장소를 함께 다루는 통합 문서(`MASTER_PROJECT_PLAN.md`, `CHATGPT_PROJECT_GUIDE.md`, `DEVELOPMENT_WORKFLOW.md`, `CROSS_PROJECT_DEPENDENCIES.md`, `GLOBAL_SECURITY_POLICY.md`, `GLOBAL_LICENSE_POLICY.md`, `CHATGPT_HANDOVER_CHECKLIST.md`, `CHATGPT_HANDOVER_SUMMARY.md`)는 소유자가 따로 가지고 있는 **통합 인계 묶음**에 있습니다.
