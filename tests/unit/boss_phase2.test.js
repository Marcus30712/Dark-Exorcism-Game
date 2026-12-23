// v0.26·v0.27 보스 2페이즈(열 막): 50%에서 변신 · 기술 교체 · 25% 필살기 교체 · 숫자는 그대로
meta.set.story=false;const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const P2T={
 dokchief:[['caneFlurry','potion'],['wallThrow','roofLeap'],'rampage'],
 gumiho:[['prowl','languor'],['hairLash','bloodPool'],'bloodRing'],
 gangcheol:[['huntHorn','hail'],['thunderSpear','deadRiders'],'stormEye'],
 imugi:[['rearStrike','kelp'],['finSpray','maelstrom'],'seaMaw'],
 eoduk:[['keyhole','impLeap'],['dreamFire','manyEyes'],'wakeless'],
 bulgasari:[['whistle','slam'],['moltenSpill','pistonFist'],'furnaceBurst'],
 jiha:[['trollSwarm','sceptre'],['iceSpikes','rockRoll'],'avalanche'],
 samdu:[['boulderDrop','wreck'],['boltFeather','thunderDive'],'tempest'],
 saja:[['cart','turningHead'],['twinScythe','soulHands'],'lastHarvest'],
 geuseunde:[['wallCrawl','soilBox'],['giantBat','rendingCry'],'endlessNight']};
const ids=STAGES.map(s=>s.boss);ok(ids.every(id=>P2T[id]&&BOSS[id].p2),'막 보스 열 모두 2페이즈');
const fight=(id,o={})=>{newGame('professor',null,0,o.diff||'normal','normal',11);G.queue.length=0;show(null);G.stage=ids.indexOf(id);G.P.hp=G.P.maxHp=1e7;G.P.iframe=1e9;G.enemies.length=0;G.weapons.length=0;if(o.mods)Object.assign(G.mods,o.mods);spawnBoss(id,!!o.mid);const e=o.mid?G.mid:G.boss;e.x=G.P.x+70;e.y=G.P.y-20;return e;};
const tick=(n)=>{for(let i=0;i<n;i++){G.P.iframe=1e9;G.P.hp=G.P.maxHp;G.spawnT=9;update(1/60);if(modal){G.queue.length=0;show(null);}}};
let errs=0;const oe=console.error;console.error=()=>{errs++;};
for(const id in P2T){const D=BOSS[id],[drop,add,ult]=P2T[id],T3=!!D.p3,M1=T3?0.65:0.5,U1=T3?0.8:0.6,U2=T3?0.45:0.25; // v0.28 3단계가 있는 보스는 65% 변신 · 80·45%
 if(!D.p2){ok(false,id+' 2페이즈 없음');continue;}
 ok(D.p2.drop.join()===drop.join()&&D.p2.add.join()===add.join()&&D.p2.ults.map(u=>u.sk).join()===ult,id+' 표');
 ok(drop.every(k=>D.skills.includes(k)),id+' 버리는 기술은 1페이즈 기술');
 ok(D.p2.n&&D.p2.say,id+' 이름과 한마디');
 // 1) 변신
 {const e=fight(id),sc=e.sc,r=e.r,mh=e.maxHp,sp=e.spd,dm=e.dmg;e.ults=[U2];e.hp=e.maxHp*(M1+0.01);e.cd=9;tick(2);ok(!e.p2&&!G.morph,id+' 51%에서는 그대로');
  ebul(e.x,e.y,0,1);warn({x:0,y:0,r:9,t:9,dmg:1});G.ezones.push({x:e.x,y:e.y,r:9,life:9,max:9,dmg:1,col:'#fff'});
  e.hp=e.maxHp*M1;tick(1);ok(!!G.morph,id+' 50%에서 변신 시작');ok(!G.ebul.length&&!G.warns.length&&!G.ezones.length,id+' 탄·예고·장판이 사라짐');
  const t0=G.time,x0=e.x,px=G.P.x;keys.ArrowRight=1;tick(80);ok(G.time===t0&&e.x===x0&&G.P.x===px&&e.hp===e.maxHp*M1,id+' 변신하는 동안 서로 멈춤');keys.ArrowRight=0;let e1='';try{render();}catch(x){e1=x.message;}ok(!e1,id+' 변신 그리기 '+e1);
  tick(14);ok(!G.morph&&e.p2===1,id+' 1.5초 뒤 끝남');
  ok(e.skills.join()===D.skills.filter(k=>!drop.includes(k)).concat(add).join(),id+' 기술 교체 '+e.skills);
  ok(e.sc===sc&&e.r===r&&e.maxHp===mh&&e.spd===sp&&e.dmg===dm,id+' 크기·체력·빠르기·피해 그대로');
  tick(200);ok(!G.morph,id+' 두 번 변신하지 않음');
  e.act=null;e.cd=99;e.hp=e.maxHp*U2;tick(1);ok(e.act===ult,id+' 25%는 2페이즈 필살기 ('+e.act+')');try{render();}catch(x){ok(false,id+' '+x.message);}}
 // 2) 60%는 1페이즈 필살기, 끝나야 변신
 {const e=fight(id);e.cd=99;e.hp=e.maxHp*U1;tick(1);ok(e.act===D.ults[0].sk,id+' 60%는 1페이즈 필살기');e.hp=e.maxHp*0.4;tick(3);ok(!G.morph&&e.ulting,id+' 필살기 도중에는 변신하지 않음');for(let i=0;i<900&&!G.morph;i++)tick(1);ok(!!G.morph,id+' 필살기가 끝나면 변신');}
 // 3) 단숨에 깎여도 변신이 먼저
 {const e=fight(id);e.ults=[U2];e.hp=e.maxHp*(T3?0.4:0.1);tick(1);ok(!!G.morph,id+' 10%로 떨어져도 변신이 먼저');tick(95);ok(e.act===ult,id+' 그다음 필살기');}
 // 4) 중간 보스로는 변신하지 않음, 빌린 기술은 남음
 {const e=fight(id,{mid:1});e.hp=e.maxHp*0.3;tick(5);ok(!G.morph&&!e.p2,id+' 중간 보스는 그대로');}
 {const e=fight(id,{mods:{borrow:1}}),b=e.skills[e.skills.length-1];e.ults=[];e.hp=e.maxHp*M1;tick(100);ok(e.skills.includes(b),id+' 빌린 기술은 남음');}
 // 5) 새 기술: 끝남·피해 숫자·위험 요소
 for(const k of [...add,ult]){const S=BSK[k];if(!S){ok(false,k+' 없음');continue;}
  ok(S.label&&typeof S.mv==='number',k+' 이름·이동 배율');const e=fight(id);e.p2=1;const B=bdmg(),BD=(8+act2S(3.5))*G.mods.eBul,sc=e.sc;let done=false,haz=0,bad='',hidden=0;
  e.act=k;S.start(e);
  try{for(let i=0;i<60*20&&!done;i++){done=!!S.tick(e,1/60);
   for(const w of G.warns)if(!w.friendly&&w.dmg&&Math.abs(w.dmg-B)>1e-6)bad='예고 '+w.dmg;for(const q of G.ebul)if(Math.abs(q.dmg-BD)>1e-6)bad='탄 '+q.dmg;for(const z of G.ezones)if(!z.slow&&Math.abs(z.dmg-(6+G.stage*3))>1e-6)bad='장판 '+z.dmg;
   haz+=G.warns.length+G.ebul.length+G.ezones.length;if(e.inv||e.hidden)hidden=1;
   for(const w of G.warns){w.t-=1/60;if(w.t<=0){w.dead=1;resolveWarn(w);}}G.warns=G.warns.filter(w=>!w.dead);if(G.ebul.length>400)G.ebul.length=0;}}catch(x){ok(false,k+' 오류 '+x.message);}
  ok(done&&haz>0,k+' 끝남 '+done+' 위험 '+haz);ok(!bad,k+' 숫자 '+bad);ok(!hidden,k+' 무적·숨김');ok(e.sc===sc&&isFinite(e.x+e.y),k+' 크기·자리');ok(!G.pull,k+' 끌어당김이 남지 않음');
  ok(!BORROW.includes(k),k+' 빌려 쓰기 목록에 없음');}
 // 6) 쉬움은 예고가 길다
 {const first=(k,diff)=>{const e=fight(id,{diff});e.p2=1;const S=BSK[k];S.start(e);for(let i=0;i<240&&!G.warns.length;i++)S.tick(e,1/60);return G.warns.length?G.warns[0].max:0;};
  for(const k of [...add,ult]){if(!BSK[k])continue;const a=first(k,'normal'),c=first(k,'easy');if(a)ok(Math.abs(c/a-1.3)<1e-6,k+' 쉬움 예고 '+a+' → '+c);}}
 // 7) 그림
 ok(BIG[id].p2.length===2&&BIG[id].p2[0]!==BIG[id].p1[0],id+' 그림 두 벌');
 ok(BIG[id].p2[0].hgt>BIG[id].p1[0].hgt,id+' 2페이즈가 더 큼 '+BIG[id].p1[0].hgt+'→'+BIG[id].p2[0].hgt);
}
// 8) 끝까지 싸움: 변신을 지나 쓰러짐
for(const id in P2T){const e=fight(id);let m=0;for(let i=0;i<60*90&&G.boss;i++){tick(1);if(G.morph)m=1;else e.hp-=e.maxHp/60/40;if(e.hp<=0&&G.boss){e.hp=1;hurt(e,1e12);}if(i%90===0)render();}ok(m===1&&!G.boss,id+' 끝까지 싸움 (변신 '+m+')');}
// 9) 귀부인의 분신은 「2배」에서도 본체와 같은 크기
for(const k of [1,2]){meta.set.ent=k;const e=fight('gumiho');BSK.threeNames.start(e);BSK.threeNames.tick(e,.2);const c=G.enemies.find(q=>q.clone);ok(c&&Math.abs(c.sc*entK(c)-1)<1e-9&&entK(e)===1&&ESPR[c.spr]===BIG.gumiho.p1[0],'분신 크기 '+k+'배');}meta.set.ent=1;
console.error=oe;ok(!errs,'오류 '+errs);
console.log(fails.length?'FAIL boss_phase2 ('+fails.length+')\n  '+[...new Set(fails)].slice(0,30).join('\n  '):'PASS boss_phase2');process.exitCode=fails.length?1:0;
