/* ======================= v0.20 선술집 안주인 =======================
   막이 끝날 때마다 선술집 창 맨 위에 안주인 마사가 나와 한마디 한다. 그림은 미리 그린 PNG(168×84, 10a0. v0.71). */
const TAV_HI = [
  '어서 와요. 난롯가 자리 비워 뒀어요. 장화부터 말려요.',
  '또 살아 돌아왔네요. 스튜 한 국자 더 얹어 줄게요.',
  '얼굴이 창백해요. 브랜디 한 모금이면 핏기가 돌 거예요.',
  '밖에서 우는 소리 들었죠? 나도 들었어요. 문은 단단히 걸었어요.',
  '외상은 안 돼요. 밤길 가는 손님은 돌아온다는 약속을 못 하니까요.',
  '오늘은 손님이 당신뿐이에요. 다들 해 지기 전에 집에 갔거든요.',
  '칼은 문 옆에 세워 둬요. 여기서는 숟가락만 들면 돼요.',
  '행상이 놓고 간 물건이 있어요. 눈이 반짝이는 걸 보니 살 모양이네.',
  '초가 다 타기 전에 떠나요. 어둠이 깊어지면 길이 바뀐다니까요.',
  '국자로 하나 때려눕혔어요. 나도 아직 쓸 만하죠?'
];
const TAV_FIX = ['gukbap', 'makgeolli'],
  TAV_PICK = 3; // 늘 있는 둘 + 막마다 바뀌는 셋
/* 이번 막에 내놓을 물건: 지금 쓸모 있는 것 먼저, 모자라면 못 사는 것으로 채움 */
function tavStock() {
  const rest = TAVERN.filter(t => !TAV_FIX.includes(t.id)),
    draw = l => {
      const c = [...l],
        o = [];
      while (c.length) o.push(c.splice((rand() * c.length) | 0, 1)[0].id);
      return o;
    };
  return [...TAV_FIX, ...[...draw(rest.filter(t => !tavWhy(t))), ...draw(rest.filter(t => tavWhy(t)))].slice(0, TAV_PICK)];
}
function showTavHost() {
  const im = $('#tavHost');
  if (im) im.src = 'data:image/png;base64,' + TAV_PNG;
  const say = $('#tavSay');
  if (say) say.textContent = TAV_HI[(vrand() * TAV_HI.length) | 0];
}
