# 어둠 퇴마록 (Dark Exorcism) — 작업 메모

- 시험: `bash tests/run_unit.sh` (전부 통과해야 「통과」). 화면 확인: `python3 tests/browser/shots.py`.
- 빌드: `src/`를 고친 뒤 `python3 build.py`. **`index.html`을 직접 고치지 않는다.** 판 번호는 `src/js/05_meta_save.js`의 `GAME_VER` 한 곳. 빌드가 `sw.js` 캐시 이름과 `version.json`(앱의 업데이트 확인이 읽음)을 맞춘다.
- 화면 글을 고친 뒤에는 `NODE_PATH=<@babel/parser가 깔린 곳>/node_modules python3 tools/i18n_keys.py`로 원문 목록(`docs/i18n/원문.json`)을 다시 뽑아야 `no_joseon` 시험이 새 글을 본다.
- 코드 속 괴물·별자리·타로 이름표(id)는 조선퇴마록 것 그대로다(예: `gumiho` = 흡혈 귀부인). 화면 이름은 표의 `n`·`name`. 짝은 `docs/sources.md`와 `tools/reskin_*.py`에 있다.
- 규칙·수치는 조선퇴마록 v22.8과 같게 유지한다(`professor` 시험이 지킨다). 밸런스를 바꾸려면 먼저 사용자에게 묻는다.
- 예외(v0.7~, 사용자 승인): 강적의 **공격 모양**은 종마다 따로 만든다(막 보스 `src/js/07b_boss_kits.js`, 중간 보스 `07c_mid_kits.js`, 엘리트 `08c_elite_kits.js`, 그림 `07a_boss_art.js`, 초안 `docs/attack-draft.md`). 체력·피해량 숫자는 여전히 그대로.
- 퇴마사는 조선판 직업을 하나씩 옮긴다(의사 `04c_doctor.js` ← 의원, 사냥꾼 `04d_hunter.js` ← 상인, 묘지기 `04e_gravedigger.js` ← 장수, `tools/port_<직업>.py`). 규칙이 같은지는 `tests/fixtures/<직업>_rules.json`과 견준다. 직업 표 밖의 표(`SEAL_OFF`·`AWK_STATIC`·`AWK_NONE`)에도 이름표가 있다(`job_tables` 시험).
- 한자, 조선판 낱말, 십자가·성수 같은 종교 물건, 실존 인물, 1900년 이후 작품의 고유 이름은 넣지 않는다.
- 사용자의 약속 낱말: 「커밋」 = 작업 가지에만, 「푸시」 = 올리고 PR을 열어 main에 합침(사이트 반영). 설명·질문은 한국어.
- 퇴마사 그림은 `src/js/04f_exorcists.js`(26×28칸, 직업별 몸 + 모자 + 든 물건). 차림 표(`look`)의 `hat`·`item`·색을 읽는다. 조력자·클럽 식구는 `01_sprites.js`의 옛 틀. 기술·별자리 아이콘은 `01c_icons.js`.
- 조력자 여섯과 탈것은 `src/js/07e_helpers.js`(도움의 때·세기는 예전 마술사 값 그대로). 바다뱀·악몽·록·밤의 백작의 그림과 기술은 `src/js/07d_boss_four.js`.
- 막 이야기 창의 배경 그림 20장은 `src/js/09c_scene_art.js`(`SCENES['0s']` = 1막 시작, `'0e'` = 1막 끝). 싸움터의 퇴마사는 `PX8`로 80% 크기를 다시 칠한 그림(v0.24).
- 끝없는 밤의 규칙은 `src/js/06b_night_rules.js`의 `NIGHT` 표(고른 것은 `G.night`). 막 길이는 `STAGE_T`가 아니라 `stageLen()`으로 읽는다(조급한 밤). 2~4바퀴 이야기는 `NIGHT_STORY`, 배경은 `SCENES.n1~n3`.
- 보스 2페이즈는 `src/js/07f_boss_phase2.js`(표 `BOSS[id].p2`, 그림 `BIG[id]`, 변신 `G.morph`, 새 기술의 예고 시간은 `p2t()`로 감싼다). 6~10막은 `07g_boss_phase2b.js`. 3단계(체력 70·40%는 `PHASE_AT`, 단계별 초당 피해 상한은 `PHASE_CAP`, v0.30)는 표 `BOSS[id].p3`·그림 `BIG[id].p3`, 1~5막은 `07h_boss_phase3.js`(v0.28), 6~10막은 `07i_boss_phase3b.js`(v0.29). `e.p2`는 변신한 횟수(0·1·2), 지금 표는 `phaseNow(e)`. 막 보스 열은 모두 큰 그림이라 「2배」 설정에서도 1배로 그린다.
- 퇴마사 기술의 새 그림은 `src/js/13b_skill_looks.js`(`LOOK`, 효과 종류 `halo`·`puff`·`stamp`·`scroll`·`pillar`·`stakes`). 새 기술을 넣거나 그림을 고치면 `python3 tests/browser/skill_looks.py`로 눈에 보이는지 잰다.
- 체험판(제1~5막·원정 5번)과 완전판은 `src/js/05c_trial.js`(`fullOn()`·`trialStop()`·`rushEnd()`, v0.32). **완전판 코드 원문은 저장소·LOG·PR·커밋 글 어디에도 적지 않는다.** 바꿀 때는 `node tools/full_code.js <새 코드>` 뒤 빌드. 시험 틀은 완전판으로 돌고 `trial` 시험만 체험판을 본다.
- 막 보스의 말은 `src/js/07k_boss_talk.js`의 `BOSS_SAY`(등장 `in`·변신 `p2`/`p3`·죽음 `end`, 세 마디씩. 변신은 `BOSS[id].p2.say`가 「」로 시작하면 그것까지 셋). 운디네 그림도 같은 파일(`UNDINE`).
- 중간 보스 열의 그림은 `src/js/07j_mid_art.js`(`MA` → `BIG[id].p1`, 막 보스와 같은 `drawBig`이 그린다. v0.34).
