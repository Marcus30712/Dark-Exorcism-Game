// 무기·기술마다: 같은 씨앗으로 새 판을 열고 그 무기만 Lv1·3·5(무기는 진화도)로 3초 돌려, 나간 탄 수·경고 수·준 피해 합을 적는다
function profNumbers(cid){const out={};cid=cid||Object.keys(CHARS)[0];
 for(const id in WD){const d=WD[id];if(!d.upd||(d.type!=='w'&&d.type!=='c')||/^f_/.test(id))continue;const row=[];
  for(const mode of d.type==='w'?[1,3,5,'evo']:[1,3,5]){newGame(cid,null,0,'normal','normal',1234);G.queue.length=0;if(typeof show==='function')show(null);
   const P=G.P;G.enemies.length=0;for(let i=0;i<12;i++)G.enemies.push({x:P.x+40+i*6,y:P.y+(i%3)*8,r:6,hp:1e9,maxHp:1e9,spd:0,dmg:0,id:'dummy',t:0,vx:0,vy:0,hit:0,slow:0});
   const w={id,lv:mode==='evo'?5:mode,evo:mode==='evo',t:0};let err='';RNG=mulberry32(99);// 새 판 준비가 쓴 난수와 상관없이 같은 자리에서 시작
   try{for(let i=0;i<180;i++){G.time+=1/60;d.upd(w,1/60,P);}}catch(e){err=e.message.slice(0,40);}
   const dealt=G.enemies.reduce((s,e)=>s+(1e9-e.hp),0);
   row.push([G.projs.length,(G.warns||[]).length,Math.round(dealt),err]);}
  out[id]=row;}
 return out;}
