// v0.51 개인 수련의 효과(판 안에서). 표의 숫자대로 힘을 내는지, 다른 퇴마사·다른 무기로 번지지 않는지, 0단계면 아무 일도 없는지.
{
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};const fin=n=>{console.log(fails.length?`FAIL personal_fx(${n})\n  `+fails.join('\n  '):`PASS personal_fx(${n})`);if(fails.length)process.exitCode=1;fails.length=0;};
meta.set.story=false;const near9=(a,b,t)=>Math.abs(a-b)<=t;
// 개인 수련을 넣고 출정을 시작한 뒤 빈 마당으로(괴물·창·무기 치움)
const go9=(cid,ps,opt={})=>{meta.ps=ps?{[cid]:ps}:{};newGame(cid,null,0,'normal',opt.mode||'normal',9);const q=G.queue.slice();G.queue.length=0;show(null);if(!opt.keepW)G.weapons.length=0;G.enemies.length=0;G.gems.length=0;G.items.length=0;G.P.crit=0;G.P.iframe=9;return q;};
const mon9=(dx,dy,o={})=>{const e=spawnEnemy('dokkaebi',G.P.x+dx,G.P.y+dy,{novr:1});Object.assign(e,{hp:1e9,maxHp:1e9,spd:0,r:5,elite:false,boss:false,vr:null},o);return e;};
const lost9=e=>1e9-e.hp;
// 한 걸음(괴물이 새로 나오거나 창이 뜨지 않게)
const run9=sec=>{for(let i=0;i<Math.round(sec*60);i++){G.spawnT=9;G.eliteT=99;G.st=5;G.P.iframe=9;G.P.xp=0;update(1/60);if(modal){G.queue.length=0;show(null);}}};
// 출처를 정해 때리기
const hit9=(src,e,d,kb=0,fx=0,fy=0,nc)=>{const p=CUR_SRC;CUR_SRC=src;hurt(e,d,kb,fx,fy,nc);CUR_SRC=p;};
const avg9=(src,mk,n=600)=>{const e=mk();let s=0;for(let i=0;i<n;i++){const h=e.hp;hit9(src,e,1000);s+=h-e.hp;}return s/n;};

/* ===== 손에 익은 무기 ===== */
// 교수 번지는 잉크: 22칸 안의 다른 괴물에게만, 한 번만, 나무통은 깨지 않음
for(let l=0;l<=3;l++){go9('professor',{a:l,b:0,c:0});const v=[0,4,7,10][l];const A=mon9(60,0),B=mon9(72,0),C=mon9(60,14),F=mon9(140,0),box=mon9(66,-8,{prop:true});buildGrid();const N=200;for(let i=0;i<N;i++)hit9('inkshot',A,1000);
 const a=lost9(A)/N,b=lost9(B)/N,c=lost9(C)/N;ok(near9(a,1000,15),'교수'+l+' 맞은 괴물은 그대로 '+a.toFixed(0));ok(near9(b,v*10,Math.max(.01,v*.4))&&near9(c,v*10,Math.max(.01,v*.4)),`교수${l} 곁 ${v*10} (${b.toFixed(1)}·${c.toFixed(1)})`);ok(lost9(F)===0,'교수'+l+' 먼 괴물 0');ok(!box.dead,'교수'+l+' 나무통 그대로');}
go9('professor',{a:3,b:0,c:0});{const A=mon9(60,0),B=mon9(70,0);buildGrid();hit9('telegram',A,1000);ok(lost9(B)===0,'교수의 다른 무기는 번지지 않음');hit9('inkshot',A,1000,0,0,0,true);ok(lost9(B)===0,'지속 피해는 번지지 않음');}
// 작은 피해: 4%가 늘 1로 올림되지 않게(기댓값대로)
go9('professor',{a:1,b:0,c:0});{const A=mon9(60,0),B=mon9(70,0);buildGrid();for(let i=0;i<2000;i++)hit9('inkshot',A,10);ok(near9(lost9(B)/2000,.4,.08),'작은 피해도 4% ('+(lost9(B)/2000).toFixed(2)+')');}
// 의사 벌어진 상처: 2초 동안 8·16·24%, 겹치지 않음
for(let l=0;l<=3;l++){go9('doctor',{a:l,b:0,c:0});const v=[0,8,16,24][l];const A=mon9(300,0);hit9('scalpel',A,1000);hit9('scalpel',A,1000);const h=A.hp;run9(2.6);ok(near9(h-A.hp,v*10,v*1.6+.01),`의사${l} 2초 뒤까지 ${v*10} (${h-A.hp})`);const h2=A.hp;run9(1);ok(A.hp===h2,'의사'+l+' 2초 뒤에는 멎음');}
go9('doctor',{a:3,b:0,c:0});{const A=mon9(300,0);hit9('pill',A,1000);const h=A.hp;run9(2.6);ok(A.hp===h,'의사의 다른 무기는 피를 내지 않음');ok(G.rs.dmg.pill>0,'출처 기록');hit9('scalpel',A,1000);const s0=G.rs.dmg.scalpel;run9(2.6);ok(G.rs.dmg.scalpel>s0,'피는 메스의 피해로 기록');}
// 사냥꾼 코앞의 한 방
for(let l=0;l<=3;l++){go9('hunter',{a:l,b:0,c:0});const v=[0,10,20,30][l];ok(near9(avg9('shotgun',()=>mon9(40,0)),1000+v*10,12),'사냥꾼'+l+' 40칸 +'+v+'%');ok(near9(avg9('shotgun',()=>mon9(80,0)),1000,12),'사냥꾼'+l+' 80칸 그대로');ok(near9(avg9('hound',()=>mon9(40,0)),1000,12),'사냥꾼'+l+' 사냥개 그대로');}
// 묘지기 무거운 삽: 피해와 밀어내는 힘
for(let l=0;l<=3;l++){go9('gravedigger',{a:l,b:0,c:0});const v=[0,3,6,9][l];ok(near9(avg9('spade',()=>mon9(40,0)),1000+v*10,8),'묘지기'+l+' +'+v+'%');const e=mon9(40,0);e.kx=e.ky=0;hit9('spade',e,10,40,G.P.x,G.P.y);ok(near9(e.kx,40*(1+.2*l),.001),'묘지기'+l+' 밀기 ×'+(1+.2*l)+' ('+(e.kx/40).toFixed(2)+')');const f=mon9(40,0);f.kx=0;hit9('lantern',f,10,40,G.P.x,G.P.y);ok(near9(f.kx,40,.001),'묘지기'+l+' 사슬 등불 그대로');}
// 사진사 눈부신 건판: 피해와 짧은 느려짐(보스 제외)
for(let l=0;l<=3;l++){go9('photographer',{a:l,b:0,c:0});const v=[0,6,12,18][l];ok(near9(avg9('plate',()=>mon9(40,0)),1000+v*10,10),'사진사'+l+' +'+v+'%');const e=mon9(40,0),b=mon9(40,0,{boss:true});e.slow=b.slow=0;hit9('plate',e,10);hit9('plate',b,10);ok(l?near9(e.slow,.5,.001):e.slow===0,'사진사'+l+' 느려짐 '+e.slow);ok(b.slow===0,'사진사'+l+' 보스는 느려지지 않음');const s=mon9(40,0);s.slow=3;hit9('plate',s,10);ok(s.slow===3,'더 긴 느려짐을 줄이지 않음');}
// 곡예사 구르는 기세: 한 굴렁쇠가 줄지어 선 여덟을 꿰뚫음
for(let l=0;l<=3;l++){go9('acrobat',{a:l,b:0,c:0});const v=[0,6,12,18][l];const S=Array.from({length:8},()=>0);const N=60;for(let t=0;t<N;t++){G.enemies.length=0;G.projs.length=0;const E=[];for(let i=0;i<8;i++)E.push(mon9(40+i*20,0,{r:14}));const p=CUR_SRC;CUR_SRC='hoop';shoot(G.P.x,G.P.y,0,150,'note',1000,99,2,3,{ph:0});CUR_SRC=p;run9(1.6);E.forEach((e,i)=>S[i]+=lost9(e)/N);}
 S.forEach((s,i)=>ok(near9(s,1000*(1+v/100*Math.min(5,i)),45),`곡예사${l} ${i+1}번째 ${(1000*(1+v/100*Math.min(5,i))).toFixed(0)} (${s.toFixed(0)})`));}
go9('acrobat',{a:3,b:0,c:0});{const E=[mon9(40,0,{r:14}),mon9(60,0,{r:14}),mon9(80,0,{r:14})];const p=CUR_SRC;CUR_SRC='knives';shoot(G.P.x,G.P.y,0,150,'note',1000,99,2,3,{ph:0});CUR_SRC=p;run9(1);ok(near9(lost9(E[2]),1000,101),'곡예사의 다른 탄은 그대로 '+lost9(E[2]));}
// 다른 퇴마사에게 번지지 않음: 교수로 나갔는데 의사 것만 산 저장
meta.ps={doctor:{a:3,b:3,c:1}};newGame('professor',null,0,'normal','normal',9);ok(!G.ps,'교수의 판에는 의사의 수련이 없음');
fin('손에 익은 무기');
/* ===== 몸에 밴 솜씨 ===== */
// 교수 예습
for(let l=0;l<=3;l++){let q=go9('professor',{a:0,b:l,c:0});ok(q.filter(x=>x==='lvl').length===l,'예습'+l+' 레벨업 '+q.filter(x=>x==='lvl').length);q=go9('professor',{a:0,b:l,c:0},{mode:'rush'});ok(q.filter(x=>x==='lvl').length===3+l,'원정의 예습'+l+' '+q.filter(x=>x==='lvl').length);}
{const q=go9('doctor',{a:0,b:3,c:0});ok(!q.includes('lvl'),'의사의 솜씨는 레벨업이 아님');}
// 맞기: 방어·감쇠를 치우고
const bare9=(hp,max)=>{const P=G.P;P.armor=0;P.dmgRed=0;P.shieldCd=0;P.maxHp=max;P.hp=hp;P.iframe=0;P.revive=0;G.guardT=0;G.seongT=0;};
// 의사 응급 처치
for(let l=0;l<=3;l++){go9('doctor',{a:0,b:l,c:0});const v=[0,15,20,25][l];bare9(100,100);damagePlayer(75);ok(near9(G.P.hp,25+v,.01),`응급 처치${l} 25 → ${25+v} (${G.P.hp})`);bare9(100,100);damagePlayer(75);ok(near9(G.P.hp,25,.01),'응급 처치'+l+' 같은 막에서는 한 번 ('+G.P.hp+')');
 G.stage++;bare9(100,100);damagePlayer(75);ok(near9(G.P.hp,25+v,.01),'응급 처치'+l+' 다음 막에서 다시 ('+G.P.hp+')');G.stage--;G.loop++;bare9(100,100);damagePlayer(75);ok(near9(G.P.hp,25+v,.01),'응급 처치'+l+' 다음 바퀴의 같은 막에서 다시 ('+G.P.hp+')');}
go9('doctor',{a:0,b:3,c:0});bare9(100,100);damagePlayer(60);ok(near9(G.P.hp,40,.01),'30% 위면 아직');damagePlayer(5);ok(near9(G.P.hp,35,.01),'35%도 아직');damagePlayer(6);ok(near9(G.P.hp,54,.01),'29%면 25 회복 ('+G.P.hp+')');
// 사냥꾼 노려보기: 모든 피해
for(let l=0;l<=3;l++){go9('hunter',{a:0,b:l,c:0});const v=[0,2,4,6][l];ok(near9(avg9('hound',()=>mon9(200,0,{elite:true}),1500),1000+v*10,7),'노려보기'+l+' 엘리트 +'+v+'%');ok(near9(avg9('call',()=>mon9(200,0,{boss:true}),1500),1000+v*10,7),'노려보기'+l+' 보스 +'+v+'%');ok(near9(avg9('hound',()=>mon9(200,0),1500),1000,7),'노려보기'+l+' 보통 괴물 그대로');}
// 묘지기 굳은살
for(let l=0;l<=3;l++){go9('gravedigger',{a:0,b:l,c:0});const v=[0,6,12,18][l];bare9(400,1000);damagePlayer(100);ok(near9(G.P.hp,400-(100-v),1),`굳은살${l} −${v}% (${G.P.hp})`);bare9(600,1000);damagePlayer(100);ok(near9(G.P.hp,500,1),'굳은살'+l+' 절반 위면 그대로 ('+G.P.hp+')');}
// 사진사 찰나의 섬광
for(let l=0;l<=3;l++)for(const who of ['elite','boss','mon']){go9('photographer',{a:0,b:l,c:0});const P=G.P;G.ebul=[50,90,Math.floor(W/2)-6,W].map(d=>({x:P.x+d,y:P.y,vx:0,vy:0,r:3,life:5,dmg:1}));const e=who==='elite'?spawnEnemy('dokkaebi',P.x+60,P.y,{novr:1}):mon9(60,0);if(who==='elite')e.elite=true;if(who==='boss'){e.boss=true;e.mid=true;e.bossKind='dokchief';}
 kill(e);const left=G.ebul.filter(q=>q.life>0).length;const want=who==='mon'?4:[4,3,2,1][l];ok(left===want,`찰나의 섬광${l} ${who} 남은 탄 ${want} (${left})`);}
// 곡예사 앙코르: 성좌의 부름 뒤
for(let l=0;l<=3;l++){go9('acrobat',{a:0,b:l,c:0});const v=[0,3,4,5][l];recompute();const c0=G.P.cd;G.call=100;castCall();ok(near9(G.P.cd,l?c0*.8:c0,1e-9),'앙코르'+l+' 부름 뒤 재사용 '+(G.P.cd/c0).toFixed(2));if(l){run9(v-.1);ok(near9(G.P.cd,c0*.8,1e-9),'앙코르'+l+' '+v+'초 동안');run9(.2);ok(near9(G.P.cd,c0,1e-9),'앙코르'+l+' 끝나면 본디 값');G.ult={t:99};castUlt();ok(near9(G.P.cd,c0*.8,1e-9),'앙코르'+l+' 궁극 오의 뒤');}}
go9('professor',{a:0,b:3,c:0});{recompute();const c0=G.P.cd;G.call=100;castCall();ok(near9(G.P.cd,c0,1e-9),'교수의 솜씨는 앙코르가 아님');}
fin('몸에 밴 솜씨');
/* ===== 비전 ===== */
// 때: 비전이 있으면 20초에 첫 번째, 그 뒤 60초마다. 깨치면 24초마다. 없으면 깨치기 전에는 0번
{const real=castUlt;let at=[];castUlt=function(){at.push(Math.round(G.time*10)/10);};
 const time9=(ps,sec,f)=>{go9('professor',ps);at=[];if(f)f();run9(sec);return at.slice();};
 let r=time9({a:3,b:3,c:1},150);ok(r.length===3&&near9(r[0],20,.1)&&near9(r[1],80,.1)&&near9(r[2],140,.1),'이른 궁극 오의 20·80·140초 ('+r+')');
 r=time9({a:3,b:3,c:0},160);ok(r.length===0,'비전이 없으면 깨치기 전에는 0번 ('+r+')');r=time9(null,160);ok(r.length===0,'개인 수련이 없으면 0번');
 r=time9({a:3,b:3,c:1},50,()=>{G.ult={t:3};});ok(r.length===2&&near9(r[0],3,.1)&&near9(r[1],27,.1),'깨친 뒤에는 24초마다 ('+r+')');
 // 보스를 쓰러뜨린 뒤(선술집 앞·숨은 막)에는 쉬고, 다음 막에서 이어짐
 go9('professor',{a:3,b:3,c:1});at=[];G.bossDone=true;run9(40);ok(at.length===0,'보스를 쓰러뜨린 뒤에는 쉼 ('+at+')');G.bossDone=false;run9(1);ok(at.length===1,'다음 막에서 바로 ('+at+')');
 // 한밤의 사건 안내(막마다 30초)를 필살기 글씨로 덮지 않음: 안내가 떠 있는 4초는 기다렸다가
 {go9('professor',{a:3,b:3,c:1});at=[];G.psUlt.t=30.5;let ev=0;for(let i=0;i<60*40;i++){G.spawnT=9;G.eliteT=99;G.P.iframe=9;G.P.xp=0;update(1/60);if(G.ev&&!ev)ev=G.time;if(modal){G.queue.length=0;show(null);}}ok(ev>0&&at.length===1&&at[0]>=ev+3.9&&at[0]<ev+5,'사건 안내 뒤로 미룸 (사건 '+ev.toFixed(1)+' · 궁극 '+at+')');}
 castUlt=real;}
// 출정 중에 저장이 바뀌어도 그 판은 그대로
go9('professor',{a:1,b:0,c:0});meta.ps={professor:{a:3,b:3,c:1}};run9(1);ok(G.ps.a===1&&G.ps.b===0&&G.ps.c===0,'그 판은 시작할 때 값');
// 크기: 깨치기 전에는 본디, 깨친 뒤에는 큰 것
const ult9=(cid,c,learned,f)=>{go9(cid,{a:0,b:0,c});if(learned)G.ult={t:99};G.warns.length=0;G.movers.length=0;return f();};
for(const [c,learned,big] of [[0,true,0],[1,false,0],[1,true,1]]){const nm=`비전${c}${learned?' 깨침':' 전'}`;
 let n=ult9('professor',c,learned,()=>{castUlt();return G.warns.filter(w=>w.friendly).length;});ok(n===(big?14:9),nm+' 대강의 글자 '+n);
 n=ult9('gravedigger',c,learned,()=>{castUlt();return G.movers.length;});ok(n===(big?5:3),nm+' 마차 '+n);
 {let k=0;const q0=qpush;qpush=function(o){k++;return q0(o);};n=ult9('photographer',c,learned,()=>{mon9(40,0);k=0;castUlt();return k;});qpush=q0;ok(n===(big?20:14),nm+' 섬광 '+n);}
 {const w=ult9('hunter',c,learned,()=>{castUlt();return G.warns.filter(w=>w.friendly).map(w=>w.dmg);});const D=Math.max(...w);ok(w.length===(big?32:16),nm+' 탄 '+w.length);ok(w.filter(d=>near9(d,D/2,.01)).length===(big?16:0),nm+' 절반 세기 '+w.filter(d=>near9(d,D/2,.01)).length);}
 n=ult9('doctor',c,learned,()=>{G.P.maxHp=1000;G.P.hp=100;castUlt();return G.P.hp;});ok(near9(n,big?600:450,.5),nm+' 만병통치 '+n);
 n=ult9('acrobat',c,learned,()=>{const e=mon9(40,0);e.frz=0;castUlt();return e.frz;});ok(near9(n,big?4.5:3,.001),nm+' 멈춤 '+n);
}
fin('비전');
}
