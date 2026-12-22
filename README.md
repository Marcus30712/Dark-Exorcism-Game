# 어둠 퇴마록 · DARK EXORCISM

**▶ 바로 플레이: https://marcus30712.github.io/Dark-Exorcism-Game/**

<p align="center"><img src="docs/img/card-01-v0.22.png" alt="카드 1: 가스등이 꺼지면 괴물이 몰려온다 — 2막 보스전 화면" width="100%"></p>
<p align="center"><img src="docs/img/card-02-v0.22.png" alt="카드 2: 밤을 건너는 퇴마사 넷 — 교수·의사·사냥꾼·묘지기, 전직 40 · 무기 24" width="49%"> <img src="docs/img/card-03-v0.22.png" alt="카드 3: 런던 골목에서 백작의 성까지 — 막 10 · 괴물 68 · 강적 고유 공격 40" width="49%"></p>
<p align="center"><img src="docs/img/card-04-v0.22.png" alt="카드 4: 고를 때마다 다른 판이 된다 — 별자리의 가호 12 · 타로 카드 11 · 과업 94" width="49%"> <img src="docs/img/card-05-v0.22.png" alt="카드 5: 옛 괴담을 수첩에 적다 — 저작권이 끝난 19세기 문학에서" width="49%"></p>

가스등이 꺼지면 괴물이 몰려옵니다. 19세기 고딕 호러를 무대로 한 **도트 그래픽 로그라이크 웹게임**입니다. 공격은 자동이고, 레벨업 때마다 무기와 유물을 골라 열 개의 막을 버팁니다. 휴대폰·PC 브라우저에서 설치 없이 합니다.

같은 저작자의 《조선퇴마록》과 뼈대(규칙·수치)를 함께 쓰는 자매 게임입니다.

## 한눈에 보기

- **퇴마사**: 교수 · 의사(제3막에 닿으면 열림) · 사냥꾼(제5막에 닿으면 열림) · 묘지기(제7막에 닿으면 열림) — 저마다 갈래 둘 × 전직 다섯
  - 교수: 학회의 길 / 탐정의 길 · 의사: 병원의 길 / 독물의 길 · 사냥꾼: 사냥터의 길 / 현상금의 길 · 묘지기: 묘지의 길 / 파수의 길
- **막**: 안개 낀 런던 골목 → 황무지 오솔길 → 늑대 우는 고갯길 → 안개 낀 부두 → 폐허가 된 수도원 → 역병 도는 마을 → 알프스 빙하 골짜기 → 북해 절벽 → 지하 묘지 → 백작의 성 안뜰 (10막)
- **괴물**: 68종 · 막 보스 10 (하이드 씨, 흡혈 귀부인, 폭풍 사냥꾼, 바다뱀, 악몽, 증기 인간, 산의 왕, 록, 앙쿠, 밤의 백작)
- **성장**: 무기 24(진화 24 · 합공 10) · 유물 21 · 전직 기술 40 · 별자리의 가호 12 · 타로 카드 11 · 불길한 카드 7 · 동물 동무 3
- **조력자**: 체력이 낮아지면 클럽 식구가 탈것을 몰고 와서 돕습니다 — 떠돌이 마술사(유령마차) · 안주인 마사(술통 수레) · 대장장이 휴(증기 수레) · 늙은 점성술사(포장마차) · 천막의 별지기(열기구) · 레프러콘(염소 수레)
- **선술집**: 막이 끝날 때마다 안주인 마사의 선술집에 들러 실링으로 물건을 삽니다. 스튜와 브랜디는 늘 있고, 나머지 셋은 막마다 바뀝니다.
- **언어**: 한국어 (영어는 준비 중)
- **서버 없음**: 진행은 이 기기 브라우저에만 저장됩니다(설정에서 파일로 내보내 옮기기).

## 조작

- PC는 `WASD`·방향키, 휴대폰은 화면을 눌러 끌기. 공격은 자동입니다.
- 일시정지 `ESC`, 상태창 `C`.
- 설정의 「홈 화면에 추가」로 앱처럼 둘 수 있습니다.
- 새 판이 나오면 시작 화면에 「새 판이 나왔습니다 · 지금 받기」가 뜹니다. 설정의 「업데이트 확인」으로 바로 확인할 수도 있습니다. 저장은 그대로 남습니다.

## 고증과 출처

- 퇴마사의 직함(왕립학회 회원, 흠정 교수, 경감, 치안판사 …)과 아이템(회중시계, 전보, 리볼버, 콩그리브 로켓, 셔틀콕 …)은 19세기에 실제로 있던 것에서 골랐습니다.
- 괴물은 저작권이 끝난 19세기 문학(『드라큘라』 『카르밀라』 『지킬 박사와 하이드 씨』 『프랑켄슈타인』, 포의 단편 등)과 유럽 민담을 바탕으로 했습니다. 괴물마다 출처는 게임 안 도감과 [출처표](docs/sources.md)에 있고, 어디까지 직접 확인했는지도 거기 적었습니다.
- 게임 속 행동·기술·설명은 모두 새로 지은 것입니다.

## 개발자용

배포물은 `index.html` 한 장입니다. `src/`를 고친 뒤 다시 만듭니다(`index.html`을 직접 고치지 않습니다).

```sh
python3 build.py              # src/ → index.html (판 번호는 src/js/05_meta_save.js의 GAME_VER)
bash tests/run_unit.sh        # 단위 시험(화면 없이 Node에서)
python3 tests/browser/shots.py   # 실제 브라우저로 화면 캡처 · 콘솔 오류 확인(Playwright)
```

개발 일지는 [`LOG.md`](LOG.md), 설계서와 계획서는 `docs/superpowers/`에 있습니다.

## Copyright

Copyright © 2026 Marcus30712. All rights reserved.

Dark Exorcism (어둠 퇴마록) is a gothic pixel-art roguelike for the browser, set in the nineteenth century. All code, text, pixel art, sound and music in this repository are the exclusive property of the author and may not be copied, modified, or redistributed without prior written permission. See [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md).
