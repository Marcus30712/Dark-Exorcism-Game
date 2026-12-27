// v0.28·v0.29 보스 3단계(열 막): 70%·40%에서 변신(v0.30), 필살기 85·60·25%, 3단계 기술 = 2단계 새 기술 + 3단계 새 기술, 숫자는 그대로
meta.set.story=false;const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const P3T={
 dokchief:[['doctorScream','fourLegRush'],'tornApart'],
 gumiho:[['beastPounce','tailSweep'],'redHunt'],
 gangcheol:[['headCharge','thunderClap'],'skyFall'],
 imugi:[['toothJaw','gazeSweep'],'abyssSwallow'],
 eoduk:[['curtainFall','eyeRain'],'eternalSleep'],
 bulgasari:[['sixLegs','railRush'],'runawayTrain'],
 jiha:[['mountainFist','caveBreath'],'mountainKneel'],
 samdu:[['boneWhirl','boltEye'],'fourWings'],
 saja:[['boneCart','fourArms'],'soulMarch'],
 geuseunde:[['batTide','shadowHand'],'foreverNight']};
const ids=STAGES.map(s=>s.boss);ok(ids.every(id=>P3T[id]&&BOSS[id].p3),'막 보스 열 모두 3단계');
const fight=(id,o={})=>{newGame('professor',null,0,o.diff||'normal','normal',11);G.queue.length=0;show(null);G.stage=ids.indexOf(id);G.P.hp=G.P.maxHp=1e7;G.P.iframe=1e9;G.enemies.length=0;G.weapons.length=0;if(o.mods)Object.assign(G.mods,o.mods);spawnBoss(id,!!o.mid);const e=o.mid?G.mid:G.boss;e.x=G.P.x+70;e.y=G.P.y-20;return e;};
const tick=(n)=>{for(let i=0;i<n;i++){G.P.iframe=1e9;G.P.hp=G.P.maxHp;G.spawnT=9;update(1/60);if(modal){G.queue.length=0;show(null);}}};
let errs=0;const oe=console.error;console.error=()=>{errs++;};
for(const id in P3T){const D=BOSS[id],[add,ult]=P3T[id];
 if(!D.p3){ok(false,id+' 3단계 없음');continue;}
 ok(D.p3.add.join()===add.join()&&D.p3.ults.map(u=>u.sk).join()===ult&&D.p3.n&&D.p3.say&&D.p3.n!==D.p2.n,id+' 표');
 {const e=fight(id);ok(e.ults.join()==='0.85,0.6,0.25',id+' 필살 시점 '+e.ults);ok(fight(id,{mods:{extraUlt:true}}).ults.join()==='0.95,0.85,0.6,0.25',id+' 필살 한 번 더');}
 // 1) 차례대로: 85 필살 → 70 변신 → 60 필살 → 40 변신 → 25 필살
 {const e=fight(id),keep=[e.sc,e.r,e.maxHp,e.spd,e.dmg].join(),seen=[];let a0=null,m0=0;const S=(h)=>{e.hp=e.maxHp*h;for(let i=0;i<1500;i++){tick(1);if(G.morph&&!m0)seen.push('변신');m0=!!G.morph;if(e.ulting&&e.act!==a0)seen.push(e.act);a0=e.ulting?e.act:null;if(!G.morph&&!e.ulting&&i>5)break;}};
  for(const h of [0.86,0.85,0.71,0.7,0.61,0.6,0.41,0.4,0.26,0.25])S(h);
  ok(seen.join()===[D.ults[0].sk,'변신',D.p2.ults[0].sk,'변신',ult].join(),id+' 차례 '+seen);
  ok([e.sc,e.r,e.maxHp,e.spd,e.dmg].join()===keep,id+' 크기·체력·빠르기·피해 그대로');ok(e.p2===2,id+' 3단계');
  ok(e.skills.join()===[id+'_n1'].concat(D.p2.add,add).join(),id+' 3단계 기술 '+e.skills);} // v0.69 보통의 새 기술 하나는 끝까지 남는다
 // 2) 변신 직후 새 기술부터
 for(const [h,L] of [[0.7,D.p2.add],[0.4,add]]){const e=fight(id);e.ults=[];if(h<0.5){e.hp=e.maxHp*0.7;tick(95);e.act=null;}e.hp=e.maxHp*h;tick(95);e.act=null;for(let i=0;i<200&&!e.act;i++)tick(1);ok(L.includes(e.act),id+' '+h+' 변신 뒤 첫 기술 '+e.act);}
 // 3) 단숨에 10%: 두 번 변신하고, 밀린 필살기는 쌓이지 않음
 {const e=fight(id);e.hp=e.maxHp*0.1;let m=0,u=[],on=0,a0=null;for(let i=0;i<60*25;i++){e.hp=e.maxHp*0.1;tick(1);if(G.morph&&!on)m++;on=!!G.morph;if(e.ulting&&a0!==e.act)u.push(e.act);a0=e.ulting?e.act:null;}ok(m===2&&u.join()===ult,id+' 단숨에: 변신 '+m+' 필살 '+u);}
 // 4) 빌린 기술은 남고, 중간 보스는 그대로
 {const e=fight(id,{mods:{borrow:1}}),b0=e.skills[e.skills.length-2];e.ults=[];e.hp=e.maxHp*0.2;tick(200);ok(BORROW.includes(b0)&&e.p2===2&&e.skills.includes(b0)&&e.skills.includes(id+'_n1')&&e.skills.length===6,id+' 빌린 기술 '+e.skills);}
 {const e=fight(id,{mid:1});e.hp=e.maxHp*0.2;tick(5);ok(!G.morph&&!e.p2,id+' 중간 보스');}
 // 5) 새 기술
 for(const k of [...add,ult]){const S=BSK[k];if(!S){ok(false,k+' 없음');continue;}
  const e=fight(id);e.p2=2;const B=bdmg(),BD=(8+act2S(3.5))*G.mods.eBul,sc=e.sc;let done=false,haz=0,bad='',hidden=0,mx=0;e.act=k;S.start(e);
  try{for(let i=0;i<60*20&&!done;i++){done=!!S.tick(e,1/60);
   for(const w of G.warns)if(!w.friendly&&w.dmg&&Math.abs(w.dmg-B)>1e-6)bad='예고 '+w.dmg;for(const q of G.ebul)if(Math.abs(q.dmg-BD)>1e-6)bad='탄 '+q.dmg;for(const z of G.ezones)if(!z.slow&&Math.abs(z.dmg-(6+G.stage*3))>1e-6)bad='장판 '+z.dmg;
   haz+=G.warns.length+G.ebul.length+G.ezones.length;mx=Math.max(mx,G.warns.length);if(e.inv||e.hidden)hidden=1;
   for(const w of G.warns){w.t-=1/60;if(w.t<=0){w.dead=1;resolveWarn(w);}}G.warns=G.warns.filter(w=>!w.dead);if(G.ebul.length>400)G.ebul.length=0;}}catch(x){ok(false,k+' 오류 '+x.message);}
  ok(done&&haz>0,k+' 끝남 '+done+' 위험 '+haz);ok(!bad,k+' 숫자 '+bad);ok(!hidden,k+' 무적·숨김');ok(e.sc===sc&&isFinite(e.x+e.y)&&!e.hop,k+' 크기·자리');ok(!G.pull,k+' 끌어당김');ok(mx<=60,k+' 예고 수 '+mx);ok(!BORROW.includes(k),k+' 빌려 쓰기 목록');}
 {const first=(k,diff)=>{const e=fight(id,{diff});e.p2=2;const S=BSK[k];S.start(e);for(let i=0;i<240&&!G.warns.length;i++)S.tick(e,1/60);return G.warns.length?G.warns[0].max:0;};
  for(const k of [...add,ult]){if(!BSK[k])continue;const a=first(k,'normal'),c=first(k,'easy');if(a)ok(Math.abs(c/a-1.3)<1e-6,k+' 쉬움 예고 '+a+' → '+c);}}
 // 6) 그림
 ok(BIG[id].p3&&BIG[id].p3.length===2&&BIG[id].p3[0].hgt>BIG[id].p2[0].hgt,id+' 3단계 그림이 더 큼');
 {const e=fight(id);for(const q of [0,1,2]){e.p2=q;let x='';try{render();}catch(z){x=z.message;}ok(!x,id+' 그리기 '+q+' '+x);}}
}
// 6-2) v0.30 아무리 세게 때려도 단계마다 최소 시간이 있다: 1초에 6·4·3%까지
for(const id in P3T){const e=fight(id),T=[0,0,0];for(let i=0;i<60*90&&G.boss;i++){if(!G.morph){T[e.p2||0]+=1/60;for(let j=0;j<3;j++)hurt(e,1e12);}tick(1);}
 ok(T[0]>=3.9&&T[0]<=6.5&&T[1]>=6.9&&T[1]<=9&&T[2]>=12.9&&T[2]<=15,id+' 단계마다 최소 시간 '+T.map(x=>x.toFixed(1)));}
{const e=fight('dokchief',{mid:1});for(let i=0;i<60*20&&G.mid;i++){for(let j=0;j<3;j++)hurt(e,1e12);tick(1);if(!G.mid){ok(i>=60*8.9&&i<=60*11,'중간 보스의 상한 10%는 그대로 '+(i/60).toFixed(1));break;}}}
// 7) 끝까지 싸움
for(const id in P3T){const e=fight(id);let m=0,on=0;for(let i=0;i<60*120&&G.boss;i++){tick(1);if(G.morph&&!on)m++;on=!!G.morph;if(!on)e.hp-=e.maxHp/60/50;if(e.hp<=0&&G.boss){e.hp=1;hurt(e,1e12);}if(i%90===0)render();}ok(m===2&&!G.boss,id+' 끝까지 싸움 (변신 '+m+')');}
// 8) 도움말의 숫자가 규칙과 같음
{helpTab='foe';renderHelp();const src=$('#helpBody').innerHTML;ok(PHASE_AT.every(x=>src.includes(Math.round(x*100)+'%'))&&/85%·60%·25%/.test(src)&&/6%\(2단계 4%, 3단계 3%\)/.test(src),'도움말 숫자');ok(STAGES.every(q=>src.includes(BOSS[q.boss].p3.ults[0].n)),'도움말에 3단계 필살기');}
console.error=oe;ok(!errs,'오류 '+errs);
console.log(fails.length?'FAIL boss_phase3 ('+fails.length+')\n  '+[...new Set(fails)].slice(0,30).join('\n  '):'PASS boss_phase3');process.exitCode=fails.length?1:0;
