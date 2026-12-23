// v0.9 중간 보스 10종 고유 공격 + 남은 보스 그림
meta.set.story=false;
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const KIT={
 yagwang:[['highLeap','blueFlame','clawPass'],'roofToRoof'],
 jangsan:[['howl','encircle'],'theHunt'],
 geumdwaeji:[['bristles','sevenPiglets'],'layWaste'],
 geodaeha:[['scissor','backDart'],'scissor3'],
 yeommae:[['wail','swapPlaces'],'swap3'],
 yeoksin:[['sevenRooms','ebonyClock'],'midnight'],
 baekdusan:[['glacierRun','grasp','torch'],'glacierRun3'],
 bulgae:[['sunBite','fireTrail'],'moonChaser'],
 jigwi:[['soot','fromWithin'],'roomBurns'],
 jangjamari:[['chainRing','chandelier'],'lastJest']};
const ids=STAGES.map(s=>s.mid);ok(ids.join()===Object.keys(KIT).join(),'중간 보스 차례: '+ids.join());
const NEW=[];for(const id of ids)for(const k of [...KIT[id][0],KIT[id][1]])if(k!=='fireTrail')NEW.push(k);
for(const id of ids){const D=BOSS[id]||{};ok((D.skills||[]).join()===KIT[id][0].join(),id+' 기술: '+(D.skills||[]).join());
 ok((D.ults||[]).map(u=>u.sk).join()===KIT[id][1],id+' 필살: '+JSON.stringify(D.ults||D.ult));}
{const use={};for(const id of [...ids,...STAGES.map(s=>s.boss)])for(const k of [...(BOSS[id].skills||[]),...(BOSS[id].ults||[]).map(u=>u.sk)])(use[k]=use[k]||[]).push(id);
 for(const id of ids){const own=[...KIT[id][0],KIT[id][1]].filter(k=>use[k].length===1).length;ok(own>=3,id+' 만의 기술 '+own+'개');}
 for(const id of ids)for(const k of BOSS[id].skills)ok(!['ring','ring2','charge','summon','foxOrbs','fog','slam','hail','tailFan','pillars','blink','gate','charm','dash3','plague','maskSpin','shoeSteal'].includes(k),id+' 가 옛 공용 기술 '+k+' 을 씀');}
for(const k in BSK)ok(!/(?<!영)원한|원혼|혼불|홀림|담장 넘기/.test(BSK[k].label||''),'기술 이름 '+k+' = '+BSK[k].label);
let errs=0;const oe=console.error;console.error=()=>{errs++;};
for(const id of ids)for(const k of [...KIT[id][0],KIT[id][1]]){if(!NEW.includes(k))continue;
 ok(!!BSK[k],'기술 '+k+' 이 있음');if(!BSK[k])continue;
 newGame('professor',null,0,'normal','normal',11);G.queue.length=0;show(null);G.stage=ids.indexOf(id);G.P.hp=G.P.maxHp=1e7;G.enemies.length=0;
 spawnBoss(id,true);const e=G.mid;e.x=G.P.x+60;e.y=G.P.y-20;const sc0=e.sc,spr0=e.spr,n0=G.enemies.length,px0=G.P.x,py0=G.P.y;
 let done=false,haz=false,badW=null,badB=null,inv=false,jump=0;const B=bdmg(),BD=(8+act2S(3.5))*G.mods.eBul;
 G.warns.length=0;G.ebul.length=0;G.ezones.length=0;
 try{e.act=k;BSK[k].start(e);
  for(let i=0;i<60*20&&!done;i++){G.P.iframe=1e9;const qx=G.P.x,qy=G.P.y;
   done=!!BSK[k].tick(e,1/60);
   if(Math.hypot(G.P.x-qx,G.P.y-qy)>1)jump++;
   if(G.warns.length||G.ebul.length||G.ezones.length||G.enemies.length>n0)haz=true;
   for(const w of G.warns)if(!w.friendly&&w.dmg&&Math.abs(w.dmg-B)>1e-6)badW=w.dmg;
   for(const b of G.ebul)if(Math.abs(b.dmg-BD)>1e-6)badB=b.dmg;
   for(const z of G.ezones)if(!z.slow&&Math.abs(z.dmg-(6+G.stage*3))>1e-6)badW='장판 '+z.dmg;
   if(e.inv||e.hidden)inv=true;
   for(const w of G.warns){w.t-=1/60;if(w.t<=0){w.dead=true;try{resolveWarn(w);}catch(x){errs++;}}}G.warns=G.warns.filter(w=>!w.dead);
   if(G.ebul.length>400)G.ebul.length=0;}
 }catch(x){fails.push(k+' 오류: '+x.message);}
 ok(done,k+' 가 20초 안에 끝남');ok(haz,k+' 가 위험 요소를 만듦');
 ok(badW===null,k+' 예고·장판 피해가 기존 값이 아님 ('+badW+')');ok(badB===null,k+' 탄 피해가 기본값이 아님 ('+badB+')');ok(!inv,k+' 가 무적·숨김을 켬');
 ok(Math.abs(e.sc-sc0)<1e-6&&e.spr===spr0,k+' 뒤 크기·모습이 원래대로');ok(isFinite(e.x)&&isFinite(e.y),k+' 뒤 위치가 숫자');
 if(!['swapPlaces','swap3'].includes(k))ok(jump===0,k+' 가 교수를 옮김 ('+jump+'번)');   // 자리를 바꾸는 것은 체인질링뿐
}
console.error=oe;ok(errs===0,'오류 '+errs+'건');
for(const k of NEW)ok(!BORROW.includes(k),'BORROW에 새 기술 '+k);
// 남은 보스 그림
for(const k of ['bk_potion','bk_cane','bk_troll','bk_egg','bk_crate','bk_chandelier','bk_piglet'])ok(ESPR[k]&&ESPR[k].n,'그림 '+k);
const fight=(st,id)=>{newGame('professor',null,0,'normal','normal',5);G.queue.length=0;show(null);G.stage=st;G.enemies.length=0;spawnBoss(id,false);const e=G.boss;e.x=G.P.x+60;e.y=G.P.y-20;G.fx.length=0;return e;};
const runners=s=>G.fx.filter(f=>f.t==='runner'&&f.spr===s);
{const e=fight(0,'dokchief');BSK.potion.start(e);BSK.potion.tick(e,1/60);ok(runners('bk_potion').length===1,'약병 그림');}
{const e=fight(6,'jiha');const n=G.enemies.length;BSK.trollSwarm.start(e);const t=G.enemies.slice(n);ok(t.length===10&&t.every(x=>x.spr==='bk_troll'),'트롤 떼가 트롤 그림 ('+t.map(x=>x.spr)[0]+')');}
{const e=fight(7,'samdu');ok((G.bkProps||[]).some(p=>p.spr==='bk_egg'&&p.own===e),'록의 싸움터에 알');}
{const e=fight(9,'geuseunde');ok((G.bkProps||[]).filter(p=>p.spr==='bk_crate'&&p.own===e).length>=5,'백작의 안뜰에 흙 상자');}
{const e=fight(0,'dokchief');ok(!(G.bkProps||[]).length,'다른 보스에는 장식 없음');}
ok(runnersCartScale()>=3,'수레 그림 3배');
function runnersCartScale(){const e=fight(8,'saja');BSK.cart.start(e);BSK.cart.tick(e,1/60);const f=runners('bk_cart')[0];return f?f.sc:0;}
console.log(fails.length?'FAIL mid_kits ('+fails.length+')\n - '+fails.slice(0,25).join('\n - '):'PASS mid_kits (새 기술 '+NEW.length+'개)');process.exitCode=fails.length?1:0;
