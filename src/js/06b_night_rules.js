/* ======================= v0.25 끝없는 밤 — 밤의 규칙 =======================
   바퀴를 시작할 때 셋 가운데 하나를 고르고, 고른 규칙은 다음 바퀴에도 쌓인다. 바퀴마다 오르는 체력 1.9배·피해 1.3배는 그대로.
   숫자는 fx(applyFx)에, 숫자로 안 되는 것은 G.mods의 표시를 읽는 곳에 있다. */
const NIGHT = {
  redmoon: {n: '붉은 달', g: '●', col: '#a01c2c', d: '엘리트가 두 배로 나온다. 막 끝의 보물상자도 두 배로 채워진다.', fx: {'*M.elite': 2, '+M.chestPlus': 2}},
  fog: {n: '짙은 안개', g: '≈', col: '#6a7488', d: '안개가 껴서 멀리 보이지 않는다. 경험치 +40%.', fx: {'+B.xpGain': 0.4, '=M.fogNight': true}},
  hunger: {n: '굶주린 밤', g: '○', col: '#6a4a2a', d: '빵이 나오지 않는다. 대신 체력이 1초에 2씩 저절로 찬다.', fx: {'=M.noTteok': true, '+B.regen': 2}},
  storm: {n: '폭풍의 밤', g: 'ϟ', col: '#3a6ab0', d: '벼락이 쉼 없이 떨어진다. 괴물도 맞고 나도 맞는다.', fx: {'=M.stormNight': true}},
  masque: {n: '가면무도회', g: '♠', col: '#7a3a8a', d: '다른 막의 괴물이 섞여 나온다. 실링 +50%.', fx: {'=M.masque': true, '*M.coin': 1.5}},
  hollow: {n: '텅 빈 밤', g: '□', col: '#3a3a4a', d: '괴물의 수가 절반이 된다. 대신 한 마리의 체력과 경험치가 두 배다.', fx: {'*M.eCnt': 0.5, '*M.mobHp': 2}},
  hasty: {n: '조급한 밤', g: '»', col: '#b0702e', d: '막이 30초 짧아진다. 레벨업 선택지가 하나 줄어든다. 실링 +30%.', fx: {'=M.hasty': 30, '+M.choice': -1, '*M.coin': 1.3}},
  hunters: {n: '사냥꾼의 밤', g: '♞', col: '#2f6b5a', d: '중간 보스가 막마다 둘 나온다. 상자도 둘이다.', fx: {'=M.twoMids': true}},
  quiet: {n: '고요한 밤', g: '☽', col: '#1a2b4a', d: '조력자가 오지 않는다. 공격력 +25%.', fx: {'=M.noHelp': true, '+B.might': 0.25}}
};
/* 2~4바퀴를 시작할 때 한 번씩 */
const NIGHT_STORY = [
  {
    title: '두 번째 밤',
    t: '새벽이 온 줄 알았다. 그런데 수첩을 덮자 가스등이 다시 꺼졌다. 첫 장에 없던 글씨가 배어 나왔다. 「끝을 읽은 사람은 처음으로 돌아온다.」 골목은 어젯밤 그대로인데, 안개만 조금 달라져 있었다.'
  },
  {
    title: '세 번째 밤',
    t: '이번에는 괴물들이 나를 알아보는 눈치였다. 명부를 다시 펼치자 내 이름 옆에 작은 글씨가 늘어 있었다. 「두 번 지나감.」 그 아래 빈 줄이 아직 많이 남아 있었다. 누군가 미리 줄을 그어 둔 것이다.'
  },
  {
    title: '네 번째 밤',
    t: '이제야 알 것 같다. 백작은 이야기의 끝을 기다린 것이 아니었다. 끝나지 않기를 바란 것이다. 아무도 읽지 않으면 사라지는 것은 그도 마찬가지니까. 나는 수첩의 새 장을 넘기고 등불을 켰다. 그렇다면 끝까지 읽어 주지.'
  }
];
const stageLen = () => STAGE_T - ((G && G.mods && G.mods.hasty) || 0);
function addNight(id) {
  G.night.push(id);
  applyFx(NIGHT[id].fx);
  recompute();
}
/* 밤의 규칙 고르기 창. 남은 것이 없으면 곧바로 이어 간다 */
function openNight(next) {
  const c = Object.keys(NIGHT).filter(k => !G.night.includes(k)),
    l = [];
  while (l.length < 3 && c.length) l.push(c.splice((rand() * c.length) | 0, 1)[0]);
  if (!l.length) {
    next();
    return;
  }
  openPick(
    'ENDLESS NIGHT',
    _t('{p}바퀴째 밤의 규칙', {p: G.loop + 1}),
    _t('이 밤을 다스릴 규칙 하나를 고릅니다. 고른 규칙은 다음 바퀴에도 이어집니다.'),
    l.map(k => {
      const N = NIGHT[k];
      return {
        ic: `<span class="seal" style="background:${N.col}">${N.g}</span>`,
        badge: _t('밤의 규칙'),
        bc: 'hard',
        name: N.n,
        desc: N.d,
        f: () => {
          show(null);
          addNight(k);
          next();
        }
      };
    })
  );
}
/* 폭풍의 밤: 2초 안팎마다 예고 뒤 벼락 한 줄기. 그 자리의 괴물도 맞는다 */
function nightTick(dt) {
  if (!G.mods.stormNight || G.bossDone) return;
  G.stormT = (G.stormT === undefined ? 2 : G.stormT) - dt;
  if (G.stormT > 0) return;
  G.stormT = 1.6 + rand() * 0.9;
  const near1 = rand() < 0.4 ? null : randomEnemy(),
    P = G.P,
    x = near1 ? near1.x : P.x + rnd(-60, 60),
    y = near1 ? near1.y : P.y + rnd(-60, 60);
  warn({
    x,
    y,
    r: 22,
    t: 1.1,
    dmg: bdmg(),
    col: '#8fd3ff',
    fx: 'bolt',
    on2: w => aoe(w.x, w.y, 26, Math.max(60 + 60 * G.stage, playerDps() * 0.8), 40)
  });
}
/* 가면무도회: 셋 가운데 하나꼴로 다른 막의 보통 괴물 */
function nightMob(id) {
  if (!G.mods.masque || rand() >= 0.35) return id;
  const s = STAGES[(rand() * (ACT1_END + 1)) | 0],
    l = s.early.concat(s.late);
  return l[(rand() * l.length) | 0];
}
/* 사냥꾼의 밤: 첫 중간 보스가 쓰러지면 다른 막의 중간 보스가 이어서 나온다 */
function nightSecondMid() {
  if (!G.mods.twoMids || !G.midDone || G.mid || G.mid2 || G.boss) return;
  G.mid2 = true;
  const l = STAGES.slice(0, ACT1_END + 1).map(s => s.mid).filter(m => m !== curStg().mid);
  spawnBoss(l[(rand() * l.length) | 0], true);
}
function drawFogNight(cx, cy) {
  const P = G.P,
    px = P.x - cx,
    py = P.y - cy - 6,
    r = Math.min(W, H) * 0.62,
    g = b.createRadialGradient(px, py, r * 0.42, px, py, r);
  g.addColorStop(0, 'rgba(120,130,150,0)');
  g.addColorStop(0.6, 'rgba(92,100,120,0.55)');
  g.addColorStop(1, 'rgba(70,78,98,0.92)');
  b.fillStyle = g;
  b.fillRect(0, 0, W, H);
}
const nightHud = () => (G.night.length ? `<br><span style="color:#c9a0e0">${_t('밤')} ${G.night.map(k => NIGHT[k].g).join(' ')}</span>` : '');
