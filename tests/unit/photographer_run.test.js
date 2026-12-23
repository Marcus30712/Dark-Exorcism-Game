// v0.39 완주: 사진사로 제1막부터 제10막까지 오류 없이 가고 결말에 이른다(full_run과 같은 방식). 전직 다섯 번과 궁극기도 거친다.
// @include tests/lib/tale_helpers.js
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const seenModal=new Set();let errs=0;const oe=console.error;console.error=(...a)=>{errs++;oe(...a);};
for(const seed of [51]){
 let storyN=0;const sh0=show;show=id=>{if(id==='story')storyN++;return sh0(id);};   // v0.6 막 이야기 팝업 세기
 meta.set.story=true;newGame('photographer',null,0,'normal','normal',seed);show(null);god();
 const bosses=[],mids=[];
 for(let st=0;st<10;st++){
  ok(G.stage===st,'씨앗 '+seed+': '+(st+1)+'막 차례 (지금 '+(G.stage+1)+')');
  let got=false;
  for(let i=0;i<60*400&&!got;i++){god();if(modal){seenModal.add(modal);if(st===9&&modal==='pick'&&/밤의 백작/.test($('#pickTitle').textContent)){got=true;break;}if(!autoPick()){if(modal==='tavern'){$('#tavGo').onclick();}else if(modal==='path'&&typeof pathPick!=='undefined'&&pathPick.length){pathPick[0]();}else break;}continue;}
   __t+=1000/60;frame(__t);
   if(G.mid&&!mids.includes(G.mid.kind)){mids.push(G.mid.kind);}if(G.mid&&G.time>62)kill(G.mid);
   if(G.boss){if(!bosses.includes(G.boss.kind))bosses.push(G.boss.kind);kill(G.boss);}
   if(G.stage>st||G.over)got=true;}
  ok(got,'씨앗 '+seed+': '+(st+1)+'막을 넘지 못함 (modal '+modal+', time '+Math.round(G.time)+')');if(!got)break;}
 show=sh0;ok(storyN===19,'씨앗 '+seed+': 막 이야기 팝업 19번(시작 10 + 끝 9) (본 값 '+storyN+')');
 ok(bosses.length===10,'씨앗 '+seed+': 막 보스 열 ('+bosses.join()+')');ok(mids.length===10,'씨앗 '+seed+': 중간 보스 열 ('+mids.length+')');
 ok(modal==='pick'&&/밤의 백작/.test($('#pickTitle').textContent),'씨앗 '+seed+': 결말 뒤 끝없는 밤 고르기 (modal '+modal+')');
}
ok(G.cid==='photographer'&&G.P.tier>=5,'사진사로 5차 전직까지 (tier '+G.P.tier+')');ok(G.weapons.some(w=>WD[w.id].job==='photographer'),'사진사 무기를 들고 있음');
ok(errs===0,'오류 '+errs+'건');
console.error=oe;
if(fails.length){console.log('FAIL photographer_run ('+fails.length+')\n  '+fails.slice(0,20).join('\n  '));process.exitCode=1;}else console.log('PASS photographer_run (사진사 · 씨앗 1개 × 10막, 본 창: '+[...seenModal].join(',')+')');
