// v0.22 보스 넷: 새 그림(조선판의 원·동그라미 그리기가 아님)과 흙 상자의 회복·부수기, 돌풍, 휘장의 빈틈
meta.set.story=false;const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
if(typeof B4==='undefined')ok(false,'B4 없음');else{
 for(const [id,w,h] of [['imugi',34,34],['eoduk',46,40],['samdu',70,40],['geuseunde',44,50]]){const s=B4[id];ok(s&&s.length>=2&&s.every(q=>q.w>=w&&q.hgt>=h),id+' 그림 크기·장수 '+(s&&s[0].w+'×'+s[0].hgt));ok(ESPR[id]===s[0],id+' 도감·카드도 같은 그림');ok(s[0].n.toDataURL===undefined||s[0]!==s[1],id+' 움직이는 그림');}
 const fight=(st,id)=>{newGame('professor',null,0,'normal','normal',5);G.queue.length=0;show(null);G.stage=st;G.enemies.length=0;G.P.hp=G.P.maxHp=1e9;spawnBoss(id,false);const e=G.boss;e.x=G.P.x+60;e.y=G.P.y-20;e.ults=[];return e;};
 let err='';for(const [st,id] of [[3,'imugi'],[4,'eoduk'],[7,'samdu'],[9,'geuseunde']]){const e=fight(st,id);try{for(const f of [0,1]){e.flash=f;e.vx=f?1:-1;drawB4(e);}if(id==='eoduk'){e.act='impLeap';drawB4(e);e.act=null;}}catch(x){err+=id+' '+x.message+' ';}}ok(!err,'그리기 오류 '+err);
 // 흙 상자: 그대로 두면 회복, 부수면 회복 없음
 const run=(e,k,sec,each)=>{e.act=k;BSK[k].start(e);let d=false;for(let i=0;i<60*sec&&!d;i++){d=!!BSK[k].tick(e,1/60);if(each)each(i);}return d;};
 {let e=fight(9,'geuseunde');e.hp=e.maxHp*0.5;const h0=e.hp;ok(run(e,'soilBox',12),'흙 상자 끝남');const g=(e.hp-h0)/e.maxHp;ok(g>0.03&&g<=0.0601,'두 상자를 두면 체력 6%까지 회복 ('+(g*100).toFixed(1)+'%)');ok(!G.enemies.some(q=>q.box&&!q.dead),'상자가 사라짐');
  e=fight(9,'geuseunde');e.hp=e.maxHp*0.5;const h1=e.hp;run(e,'soilBox',12,i=>{if(i===30)for(const q of G.enemies)if(q.box)q.dead=true;});ok(e.hp===h1,'부수면 회복 없음');
  e=fight(9,'geuseunde');BSK.soilBox.start(e);ok(G.enemies.filter(q=>q.box).length===2&&G.enemies.filter(q=>q.box).every(q=>q.hp>0&&!q.prop&&q.spd===0),'상자 둘, 무기가 노릴 수 있고 움직이지 않음');BSK.wingSweep.start(e);ok(!G.enemies.some(q=>q.box&&!q.dead),'필살기에 끊기면 상자도 사라짐');}
 // 돌풍: 바람이 불고 끝나면 그침
 {const e=fight(7,'samdu');BSK.gust.start(e);for(let i=0;i<60;i++)BSK.gust.tick(e,1/60);ok(G.wind&&G.wind.t>0&&G.wind.t<=3,'바람 '+JSON.stringify(G.wind));}
 // 휘장: 좁혀 오는 동안 가운데는 늘 비어 있다
 {const e=fight(4,'eoduk');const x0=G.P.x;let bad=0,n=0;BSK.curtains.start(e);let d=false;for(let i=0;i<60*20&&!d;i++){d=!!BSK.curtains.tick(e,1/60);for(const w of G.warns){if(w.kind==='line'&&!w._s){w._s=1;n++;if(Math.abs(w.x-x0)-w.w/2<14)bad++;}w.t-=1/60;}G.warns=G.warns.filter(w=>w.t>0);}ok(n>=8&&bad===0,'휘장 '+n+'줄, 가운데를 덮은 줄 '+bad);}
 // 열쇠 구멍으로 줄어든 채 끊겨도 원래 크기로
 for(const k of ['nightGallop','impLeap','curtains']){const e=fight(4,'eoduk'),s0=e.sc;BSK.keyhole.start(e);BSK[k].start(e);ok(e.sc===s0,k+' 로 넘어가면 원래 크기');}
 ok(!/머리 셋|커진다/.test(EN.samdu.src+EN.eoduk.src+EN.eoduk.d),'설명에서 옛 모습이 빠짐');
}
if(fails.length){console.log('FAIL boss_four ('+fails.length+')\n  '+fails.join('\n  '));process.exitCode=1;}else console.log('PASS boss_four');
