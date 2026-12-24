// 조선판 6차 기술의 규칙을 기준값으로 뽑는다(조선판 index.html 위에서 돌린다. 조선판은 읽기만 한다).
//   node tests/harness.js <조선퇴마록>/index.html tools/final_fixture.js > tests/fixtures/final_rules.json
// 규칙 = 5단계 기술의 동작 코드(이름을 새 이름으로 바꾸고 색·글·그림 줄·공백을 뺀 것), 단계 수, 각성 종류, 전직 보너스.
// @include tests/lib/final_norm.js
{
  const JF = [['seonbi', 'professor'], ['uiwon', 'doctor'], ['sangin', 'hunter'], ['jangsu', 'gravedigger'], ['mudang', 'photographer'], ['gisaeng', 'acrobat']];
  const out = {from: '조선퇴마록 ' + GAME_VER + ' 6차 전직', tiers: [], skills: {}};
  for (const [a, cid] of JF)
    CHARS[a].branches.forEach((br, i) => {
      const t = br.tiers[5],
        w = WD[t.skill];
      out.tiers.push([cid, i, FF_MAP[t.skill], ffNorm(t.apply)]);
      out.skills[FF_MAP[t.skill]] = {type: w.type, max: w.max, awk: awkTypes(t.skill), upd: ffNorm(w.upd)};
    });
  console.log(JSON.stringify(out, null, 1));
}
