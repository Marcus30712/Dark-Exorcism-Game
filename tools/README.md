# 도구

| 도구 | 하는 일 |
|---|---|
| `../build.py` | `src/` → `index.html` (`--check`는 지금 배포물이 소스와 같은지) |
| `i18n_keys.py` · `i18n_keys_code.js` · `i18n_keys_tables.js` | 화면에 나올 수 있는 글 전체를 `docs/i18n/원문.json`으로 뽑음(`@babel/parser`·`@babel/traverse` 7.25.6 필요) |
| `i18n_wrap.js` · `i18n_extract.py` · `i18n_todo.py` | 번역 작업용(영어판 때 씀) |
| `reskin_*.py` · `reskin_lib.py` | 조선퇴마록 내용을 서양판 짝으로 바꾼 기록(한 번 쓴 도구 · 어떤 이름이 무엇의 짝인지 여기 있음) |

## 카드 뉴스

| 명령 | 하는 일 |
|---|---|
| `python3 tools/cards.py` | README 카드 뉴스 `docs/img/card-01~05-<판>.png`(1620×1000) 다섯 장을 실제 게임 화면과 게임 속 그림으로 만들고, README의 그림 주소를 지금 판 번호로 바꾼다. 카드의 숫자는 도구 안의 글에 적혀 있으니 게임이 바뀌면 함께 고친다. 퇴마사가 늘면 2번 카드를 고친다. |
