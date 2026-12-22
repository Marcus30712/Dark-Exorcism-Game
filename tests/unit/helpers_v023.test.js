// v0.23 조력자 여섯과 탈것: 도움의 횟수·세기는 그대로, 올 때마다 다른 사람, 대사 10가지, 마술사의 유령마차만 괴물을 밀어냄
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
if(typeof HELPERS==='undefined')ok(false,'HELPERS 없음');else{
 const ids=Object.keys(HELPERS);ok(ids.length===6,'조력자 여섯 ('+ids.length+')');
 const BAN=/[\u4e00-\u9fff]|십자가|성수|하느님|하나님|예수|도깨비|퇴마 ?부적|엽전/;const all=new Set();
 for(const k of ids){const H=HELPERS[k];ok(NPCS[H.npc]&&H.say.length===10,k+' 식구·대사 10 ('+H.say.length+')');for(const s of H.say){ok(s.length<=24,'대사가 김 '+s.length+' '+s);ok(!BAN.test(s),'금지 낱말 '+s);ok(!all.has(s),'겹친 대사 '+s);all.add(s);}
  ok(H.spr.length===2&&H.spr[0].w>=40&&H.spr[0].hgt>=30,k+' 탈것 그림 '+H.spr[0].w+'×'+H.spr[0].hgt);}
 const fresh=(sd=9)=>{newGame('professor',null,0,'normal','normal',sd);G.queue.length=0;show(null);G.P.hp=G.P.maxHp=1e6;G.enemies.length=0;G.weapons.length=0;};
 // 1) 첫 도움은 마술사, 그다음은 앞사람과 다른 사람, 여섯이 골고루
 fresh();const seen=[];for(let i=0;i<60;i++){G.helper=null;summonJW('50');seen.push(G.helper.who);}ok(seen[0]==='magician','첫 도움은 마술사 '+seen[0]);ok(seen.every((w,i)=>!i||w!==seen[i-1]),'잇달아 같은 사람 없음');ok(ids.every(k=>seen.includes(k)),'여섯이 모두 옴');
 // 2) 싸우는 시간 5초·탄과 큰 한 방의 수와 세기가 예전 식 그대로, 들어오고 나가는 동안은 공격 없음, 끝나면 사라짐
 for(const who of ids){fresh();G.helper=null;summonJW('50',who);const h=G.helper;const e=spawnEnemy(STAGES[0].early[0],G.P.x+50,G.P.y);e.hp=e.maxHp=1e9;e.spd=0;
  let shots=0,heavy=0,act=0,total=0,bad='',said=new Set();const s0=shoot,a0=aoe;shoot=(...a)=>{if(a[4]==='jtal'){shots++;if(a[5]!==12+12*G.stage)bad+=' 탄 '+a[5];}return s0(...a);};aoe=(x,y,r,d,...q)=>{if(d===40+40*G.stage&&r===16)heavy++;return a0(x,y,r,d,...q);};
  for(let i=0;i<60*12&&G.helper;i++){const n=shots+heavy;updJW(1/60);total++;if(h.say)said.add(h.say);if(G.helper&&h.t<5&&h.t>0)act++;}
  shoot=s0;aoe=a0;ok(!bad,who+bad);ok(Math.abs(act-300)<=3,who+' 싸우는 시간 '+(act/60).toFixed(2)+'초');ok(shots>=28&&shots<=30,who+' 탄 '+shots);ok(heavy>=4&&heavy<=5,who+' 큰 한 방 '+heavy);ok(!G.helper,who+' 떠남');ok(total/60>=6&&total/60<=8.5,who+' 머무는 시간 '+(total/60).toFixed(1));ok(said.size>=2&&said.size<=3&&[...said].every(s=>HELPERS[who].say.includes(s)),who+' 대사 '+said.size+'개');}
 // 3) 밀어내기: 마술사만, 보스는 밀리지 않음
 const push=(who,opt)=>{let n=0,t=0;for(let q=0;q<120;q++){fresh(q+1); // 씨앗마다 주사위가 다르다
  G.helper=null;summonJW('50',who);const h=G.helper;h.in=0;const e=spawnEnemy(STAGES[0].early[0],h.x+6,h.y,opt||{});e.hp=e.maxHp=1e9;helperRam(h);t++;if(Math.hypot(e.kx,e.ky)>30)n++;}return n/t;};
 {const p=push('magician');ok(p>0.25&&p<0.65,'유령마차가 밀어내는 확률 '+p.toFixed(2));ok(push('jumo')===0,'다른 탈것은 밀지 않음');ok(push('magician',{boss:true,bossKind:'imugi',mid:false,ults:[],def:BOSS.imugi})===0,'보스는 밀리지 않음');}
 // 4) 위급할 때(20%) 회복·방어는 누가 와도 같음
 for(const who of ids){fresh();G.P.maxHp=1000;G.P.hp=100;G.helper=null;summonJW('20',who);ok(Math.abs(G.P.hp-500)<2&&G.jwBuff===10,who+' 회복 40%·방어 10초 ('+G.P.hp+')');}
 // 5) 그리기
 let err='';for(const who of ids){fresh();G.helper=null;summonJW('50',who);for(let i=0;i<130;i++)updJW(1/60);try{G.time=1;BUBQ.length=0;drawJW();if(!BUBQ.length)err+=who+' 말풍선 없음 ';G.time=1.3;drawJW();}catch(x){err+=who+' '+x.message+' ';}}ok(!err,'그리기 '+err);
}
if(fails.length){console.log('FAIL helpers_v023 ('+fails.length+')\n  '+[...new Set(fails)].slice(0,25).join('\n  '));process.exitCode=1;}else console.log('PASS helpers_v023');
