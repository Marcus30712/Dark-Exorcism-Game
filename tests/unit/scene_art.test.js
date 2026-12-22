// v0.24 막 이야기의 배경 그림 20장(시작 10 · 끝 9 · 결말 1)과 퇴마사 20% 줄이기
const fs=require('fs');meta.set.story=true;const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const KEYS=[...Array(10)].map((_,i)=>i+'s').concat([...Array(10)].map((_,i)=>i+'e'));
if(typeof SCENES==='undefined'||typeof sceneGrid!=='function')ok(false,'SCENES 없음');else{
 const seen=new Map();for(const k of KEYS){ok(!!SCENES[k],'그림 없음 '+k);if(!SCENES[k])continue;const m=sceneGrid(k);ok(m.length===40000&&m.every(Boolean),k+' 빈칸 없음');ok(new Set(m).size>=24,k+' 색 '+new Set(m).size);const s=m.join();ok(!seen.has(s),k+' = '+seen.get(s));seen.set(s,k);
  // 글 종이에 가리지 않는 위쪽(40~130줄)에 밝은 것과 어두운 것이 함께 있어 무엇이 보이는지 알 수 있다
  const lum=c=>{const n=parseInt(c.slice(1),16);return (n>>16)*.3+((n>>8)&255)*.59+(n&255)*.11;};const L=[];for(let y=40;y<130;y+=2)for(let x=45;x<155;x+=2)L.push(lum(m[y*200+x]));L.sort((a,b)=>a-b);ok(L[Math.floor(L.length*.98)]-L[Math.floor(L.length*.05)]>60,k+' 명암 차 '+Math.round(L[Math.floor(L.length*.98)]-L[Math.floor(L.length*.05)]));}
 // 창에 이어짐
 newGame('hunter',null,0,'normal','normal',7);const bg=()=>String($('#story').style.backgroundImage||'');ok(modal==='story'&&$('#story').dataset.sc==='0s','1막 시작 그림 '+$('#story').dataset.sc);$('#storyOk').onclick();
 openStory('end');ok($('#story').dataset.sc==='0e','1막 끝 그림');$('#storyOk').onclick();G.stage=9;openStory('start');ok($('#story').dataset.sc==='9s','10막 시작 그림');ok($('#storyText').textContent.includes('사냥꾼')&&!$('#storyText').textContent.includes('교수'),'백작이 지금 직업을 부름: '+$('#storyText').textContent.slice(-40));$('#storyOk').onclick();
 openScene(endingPages('hunter'),()=>{});ok($('#scene').dataset.sc==='9e','결말 창 그림 '+$('#scene').dataset.sc);show(null);openScene([{eye:'',title:'',t:'가'}],()=>{});ok(!$('#scene').dataset.sc,'다른 장면 창에는 배경이 남지 않음');show(null);
}
// 퇴마사 크기
{let bad='';for(const c in CHARS)for(const L of [CHARS[c].look,...CHARS[c].branches.flatMap(b=>b.tiers.map(t=>t.look))]){const F=heroFrames(L),B=charSpr(L);if(Math.abs(F.stand.hgt/B.hgt-0.8)>0.03)bad+=c+' '+F.stand.hgt+'/'+B.hgt+' ';if(F.walk.length!==4||!F.breathe.n||!F.leanF.n||!F.leanB.f)bad+=c+' 동작 ';}ok(!bad,'싸움터 퇴마사 높이가 80% '+bad.slice(0,120));ok(charSpr(CHARS.professor.look).hgt===28,'창의 큰 그림은 그대로');}
if(fails.length){console.log('FAIL scene_art ('+fails.length+')\n  '+[...new Set(fails)].slice(0,25).join('\n  '));process.exitCode=1;}else console.log('PASS scene_art');
