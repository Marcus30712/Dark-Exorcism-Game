# 시작 화면과 설정 화면 정리 — 계획

**Spec:** `docs/superpowers/specs/2026-12-25-title-settings-tidy-design.md`
**목표:** 시작 화면을 한 장에 담고, 설정을 네 탭으로 나눈다. 판 번호 v0.57.
**방식:** 화면 틀(`shell.html`)의 두 구역을 다시 짜고, 그리는 함수(`renderTitle`·`openSettings`)만 바꾼다. 설정값은 지금의 `<select>`와 체크 칸이 그대로 들고, 나란한 단추는 그 위에 입힌다.
**진행:** 이 채팅에서 차례로. 시험을 먼저 만들고 실패를 본 뒤 구현한다.

## 전역 제약
- 규칙·저장 형식·설정의 뜻과 기본값을 바꾸지 않는다. 지금 있는 단추와 설정의 이름표(id)를 그대로 쓴다.
- 화면 글을 더하면 영어도 같이. `index.html`을 직접 고치지 않는다. 커밋과 푸시는 승인 뒤에만.
- 누르는 것은 높이 30점 이상. 넘침 없음(360×640 · 390×664 · 390×844 · 1280×720, 한국어·영어).

## 파일
| 파일 | 하는 일 |
|---|---|
| 고침 `src/shell.html` | `#title`과 `#settings`의 틀, 모양 규칙 |
| 새로 `src/js/10c_tidy.js` | 고른 퇴마사 카드, 그림 단추의 도트 넷, 설정 탭, 나란한 단추 |
| 고침 `src/js/10_ui.js` | `renderTitle`(얼굴 여섯 + 카드), `openSettings`(탭과 단추를 맞춤) |
| 고침 `src/js/05c_trial.js` | `renderCode`: 한 줄로 접힌 코드 칸 |
| 고침 `src/js/11_lang_switch.js` | 언어를 바꿔도 보던 탭에 머묾 |

## 이름과 약속
```js
let titleView = null               // 카드에 보이는 퇴마사 이름표(잠긴 것도 됨). null이면 selChar
charCard(id) → HTML                // 그림·이름·특성·설명·갈래 둘, 잠겼으면 여는 방법
MENU_ART = {club, book, arch, hall} // 14×14 도트. menuArt(k) → data URL
let setTab = 'base'                // 'base' | 'view' | 'save' | 'app'
showSetTab(k)                      // #setTabs의 aria-selected와 .setpane의 hidden
segDraw(sel)                       // <select>마다: 켬/끔 둘뿐이면 스위치, 아니면 나란한 단추. 누르면 sel.value를 바꾸고 sel.onchange를 부름
segAll()                           // openSettings가 부름
```

## 작업
1. **시작 화면의 틀** — `title_tidy`: 차례(윗줄 → 제목 → 얼굴 → 카드 → 난이도 → 출정 준비 → 그림 단추 → 체험판 줄 → 실링·판 번호), 이름표가 모두 있음, 긴 설명이 없음 · 구현 · 통과.
2. **얼굴과 카드** — `title_tidy`: 얼굴 여섯 · 열린 얼굴을 누르면 `selChar`가 바뀜 · 잠긴 얼굴을 누르면 카드에 과업 글, 「출정 준비」 꺼짐, `selChar`는 그대로 · 다른 창에 갔다 오면 고른 퇴마사로 돌아옴 · 모두 연 사람은 여섯 모두 고를 수 있음.
3. **체험판 줄** — `trial`: 접힌 채 시작, 누르면 펴짐, 틀린 코드면 편 채로 알림, 맞으면 「완전판」 줄.
4. **설정 탭** — `settings_tabs`: 설정 열여섯이 저마다 한 탭에만 · 열 때 「기본」 · 언어를 바꾸면 보던 탭 그대로 · 「저장 지우기」는 저장 탭의 맨 끝 · 「돌아가기」는 탭 밖.
5. **나란한 단추와 스위치** — `settings_tabs`: 누르면 값·저장이 바뀜 · 「진하게」는 묻고, 아니면 눌린 표시도 되돌아감 · 2배가 저절로 꺼진 때의 글이 살아 있음.
6. **모양과 영어** — 새 `tests/browser/tidy.py`: 네 크기 × 두 언어 × 네 상황에서 첫 화면 안, 넘침 0, 설정을 하나씩 눌러 다시 열어도 남음.
7. **기존 시험 맞추기** — `doctor`·`hunter`·`gravedigger`·`photographer`·`acrobat`·`trial`·`lang_en`·`save_file`·`diag_ui`·`bgm_play`·`traces`·`update`·`hud_clear`·`gore_note`·`ent_perf`·`brand`. 보는 것은 줄이지 않는다.
8. **재기와 기록** — 단위 전부, 걸린 브라우저 시험, 카드 그림, LOG·CLAUDE.md·README·`WHATS_NEW`.

## Review Focus
1. 잠긴 얼굴을 본 채로 수련장이나 출정 준비로 들어가 잠긴 퇴마사로 시작됨 → `title_tidy`.
2. 새 판 알림과 저장 안내가 함께 떠서 「출정 준비」가 밀려남 → `tidy.py`: 알림이 있어도 첫 화면 안.
3. 저장 코드를 불러온 뒤 「불러오기 전으로」가 접힌 칸이나 다른 탭에 숨음 → `save_file`.
4. 오류가 났는데 기록이 숨겨져 복사하지 못함 → `diag_ui`: 기록이 있으면 글상자가 보임.
5. 정지에서 연 설정이 시작 화면으로 돌아감 → `settings_tabs`.
