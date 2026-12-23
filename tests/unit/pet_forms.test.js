// v0.38 펫의 모습: 레벨 1·4·6·8에서 바뀐다. 기술·위력은 그대로
meta.set.story=false;const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
ok([1,2,3,4,5,6,7,8,9,10].map(petStage).join()==='0,0,0,1,1,2,2,3,3,3','모습이 바뀌는 레벨');
const all=new Set();for(const k in PETS){const F=PET_FORM[k];ok(F.length===4&&F.every(l=>l.length===2),k+' 네 모습 × 두 장');const h=F.map(l=>l[0].hgt);ok(h[3]>h[0]&&h[3]<=29&&h[0]>=9,k+' 크기 '+h);F.forEach(l=>l.forEach(s=>all.add(s)));
 newGame('professor',null,0,'normal','normal',5);G.queue.length=0;show(null);G.P.lvl=10;pickPet(k);ok(G.pet.lv===1&&petSprite(G.pet)===F[0][0]||petSprite(G.pet)===F[0][1],k+' 처음 모습');
 G.P.lvl=22;petGrow();ok(G.pet.lv===4&&F[1].includes(petSprite(G.pet)),k+' Lv4');G.P.lvl=38;petGrow();ok(G.pet.lv===8&&F[3].includes(petSprite(G.pet)),k+' Lv8');
 let er='';for(const vx of[-5,0,5]){G.pet.vx=vx;for(const w of[0,1]){G.pet.white=w;try{drawPet();}catch(e){er=e.message;}}}ok(!er,k+' 그리기 '+er);}
ok(all.size===24,'그림이 모두 다름');
console.log(fails.length?'FAIL pet_forms | '+fails.join(' | '):'PASS pet_forms');if(fails.length)process.exitCode=1;
