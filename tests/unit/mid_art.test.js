// v0.34 중간 보스 열 종의 새 그림: 큰 그림 두 장, 서로 다름, 맞는 범위·체력·빠르기는 그대로
meta.set.story=false;const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const R0={yagwang:28,jangsan:40.5,geumdwaeji:33,geodaeha:35.5,yeommae:38,yeoksin:40.5,baekdusan:43,bulgae:45.5,jigwi:48,jangjamari:50.5};
const seen=new Map();
STAGES.slice(0,10).forEach((s,i)=>{const id=s.mid,S=BIG[id];ok(R0[id]!==undefined,'모르는 중간 보스 '+id);
 if(!S||!S.p1){ok(false,id+' 새 그림 없음');return;}
 ok(S.p1.length===2&&B4_KIND.has(id),id+' 두 장 · 큰 그림으로 그림');ok(ESPR[id]===S.p1[0],id+' 도감도 같은 그림');
 const[a,b2]=S.p1;ok(a.hgt>=36&&a.hgt<=72&&a.w>=36&&a.w<=70,id+' 크기 '+a.w+'×'+a.hgt);
 newGame('professor',null,0,'normal','normal',11);G.queue.length=0;show(null);G.stage=i;G.enemies.length=0;spawnBoss(id,true);const e=G.mid;
 ok(e.r===11&&Math.abs(e.spd-R0[id])<1e-6,id+' 맞는 범위·빠르기 그대로 r'+e.r+' 빠르기 '+e.spd);
 e.x=G.P.x+30;e.y=G.P.y;let er='';for(const act of [null,...e.skills]){e.act=act;for(const vx of [-1,1]){e.vx=vx;try{drawB4(e);}catch(x){er=act+' '+x.message;}}}ok(!er,id+' 그리기 '+er);});
ok(entK({boss:true,kind:'yagwang'})===1,'「2배」 설정에서도 1배');
console.log(fails.length?'FAIL mid_art | '+fails.slice(0,14).join(' | '):'PASS mid_art');if(fails.length)process.exitCode=1;
