// v0.7 막 보스 10종 고유 공격 (docs/superpowers/specs/2026-12-22-boss-kits-design.md)
meta.set.story=false;
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const KIT={
 dokchief:[['trample','caneFlurry','potion'],['drinkPotion']],
 gumiho:[['prowl','languor','lockedDoor'],['threeNames']],
 gangcheol:[['huntHorn','skyRide','hail'],['wildHunt']],
 imugi:[['straightPass','rearStrike','humps','kelp'],['tailWave']],
 eoduk:[['pressDown','keyhole','nightGallop','impLeap'],['curtains']],
 bulgasari:[['whistle','sprint','overheat','slam'],['boilerBurst']],
 jiha:[['trollSwarm','sceptre','mountainEcho'],['hallCollapse']],
 samdu:[['boulderDrop','shadowTalon','gust','wreck'],['mate']],
 saja:[['cart','scythe','turningHead','gate'],['judgement']],
 geuseunde:[['nightChildren','batSwarm','mist','wallCrawl','hypnoEye','soilBox'],['wingSweep']]};
const NEW=['trample','caneFlurry','potion','drinkPotion','prowl','languor','lockedDoor','threeNames','huntHorn','skyRide','wildHunt','straightPass','rearStrike','pressDown','keyhole','whistle','sprint','overheat','boilerBurst','trollSwarm','sceptre','mountainEcho','hallCollapse','boulderDrop','mate','cart','scythe','turningHead','nightChildren','batSwarm','mist','wallCrawl','humps','kelp','tailWave','nightGallop','impLeap','curtains','shadowTalon','gust','wreck','hypnoEye','soilBox','wingSweep'];
const ids=STAGES.map(s=>s.boss);
ok(ids.join()===Object.keys(KIT).join(),'막 보스 차례: '+ids.join());
// 1) 표
for(const id of ids){const D=BOSS[id]||{};
 ok((D.skills||[]).join()===KIT[id][0].join(),id+' 기술: '+(D.skills||[]).join());
 ok((D.ults||[]).map(u=>u.sk).join()===KIT[id][1].join(),id+' 필살: '+(D.ults||[]).map(u=>u.sk).join());}
// 2) 고유성
{const use={};for(const id of ids)for(const k of [...(BOSS[id].skills||[]),...(BOSS[id].ults||[]).map(u=>u.sk)])(use[k]=use[k]||[]).push(id);
 for(const k in use)ok(use[k].length<=2,k+' 기술을 막 보스 '+use[k].length+'종이 씀 ('+use[k].join()+')');
 for(const id of ids){const own=(BOSS[id].skills||[]).filter(k=>use[k].length===1).length;ok(own>=3,id+' 만의 기술 '+own+'개 (3개 이상이어야 함)');}}
// 3) 조선판 흔적
{const OLD=['goldRain','nineHeads','tripleDive','ironFeast','eat','heads','clones','hailStorm','foxOrbs','ring','ring2','ledger','coil','pillars','ascend','gazeGrow','blackout','dive','feather','shadowWall','grow','eclipse'];
 for(const id of ids)for(const k of [...(BOSS[id].skills||[]),...(BOSS[id].ults||[]).map(u=>u.sk)])ok(!OLD.includes(k),id+' 가 옛 기술 '+k+' 을 씀');
 for(const k in BSK)ok(!/(?<!영)원한|원혼|혼불|명부 낙인|무덤 문|금화|아홉 머리|세 머리/.test(BSK[k].label||''),'기술 이름 '+k+' = '+BSK[k].label);
 for(const id of ids)for(const u of BOSS[id].ults||[])ok(!/원한|원혼|금화|아홉 머리|세 머리|백 년/.test(u.n),id+' 필살 이름 '+u.n);
 ok(!/금화/.test(EN.dokchief.d),'하이드 씨 설명에 금화 없음');ok(!/쇠를 먹|쇠붙이는 통하지/.test(EN.bulgasari.d),'증기 인간 설명에 쇠 먹기 없음: '+EN.bulgasari.d);}
// 4·5) 돌아감과 숫자
const owner={};for(const id of ids)for(const k of [...KIT[id][0],...KIT[id][1]])if(NEW.includes(k)&&!owner[k])owner[k]=id;
let errs=0;const oe=console.error;console.error=()=>{errs++;};
for(const k of NEW){
 ok(!!BSK[k],'기술 '+k+' 이 있음');if(!BSK[k]||!owner[k])continue;
 ok(typeof BSK[k].label==='string'&&BSK[k].label.length>0&&typeof BSK[k].mv==='number',k+' 이름·이동 배율');
 const id=owner[k];
 newGame('professor',null,0,'normal','normal',11);G.queue.length=0;show(null);G.stage=ids.indexOf(id);G.P.hp=G.P.maxHp=1e7;G.P.iframe=0;G.enemies.length=0;
 spawnBoss(id,false);const e=G.boss;e.x=G.P.x+60;e.y=G.P.y-20;const hp0=e.maxHp,sc0=e.sc,r0=e.r,n0=G.enemies.length;
 ok(Math.abs(hp0-BOSS_HP[G.stage])<1e-6||hp0>=BOSS_HP[G.stage],id+' 체력은 예전 식 그대로 ('+hp0+')');
 let done=false,haz=false,badW=null,badB=null,inv=false;const B=bdmg(),BD=(8+act2S(3.5))*G.mods.eBul;
 G.warns.length=0;G.ebul.length=0;G.ezones.length=0;
 try{e.act=k;BSK[k].start(e);
  for(let i=0;i<60*20&&!done;i++){G.P.iframe=1e9;   // 교수는 맞지 않게 두고 기술만 본다
   done=!!BSK[k].tick(e,1/60);
   if(G.warns.length||G.ebul.length||G.ezones.length||G.enemies.length>n0)haz=true;
   for(const w of G.warns)if(!w.friendly&&w.dmg&&Math.abs(w.dmg-B)>1e-6)badW=w.dmg;
   for(const b of G.ebul)if(Math.abs(b.dmg-BD)>1e-6)badB=b.dmg;
   for(const z of G.ezones)if(!z.slow&&Math.abs(z.dmg-(6+G.stage*3))>1e-6)badW='장판 '+z.dmg;
   if(e.inv||e.hidden)inv=true;
   for(const w of G.warns){w.t-=1/60;if(w.t<=0){w.dead=true;try{resolveWarn(w);}catch(x){errs++;}}}G.warns=G.warns.filter(w=>!w.dead);
   if(G.ebul.length>400)G.ebul.length=0;}
 }catch(x){fails.push(k+' 오류: '+x.message);}
 ok(done,k+' 기술이 20초 안에 끝남');ok(haz,k+' 가 위험 요소를 만듦');
 ok(badW===null,k+' 예고·장판 피해가 기존 값이 아님 ('+badW+', 기준 '+B+')');ok(badB===null,k+' 탄 피해가 기본값이 아님 ('+badB+', 기준 '+BD+')');
 ok(!inv,k+' 가 무적·숨김을 켬');
 ok(Math.abs(e.sc-sc0)<1e-6  ,k+' 뒤 보스 크기가 원래대로 ('+sc0+' → '+e.sc+')');
 ok(isFinite(e.x)&&isFinite(e.y),k+' 뒤 보스 위치가 숫자');
}
console.error=oe;ok(errs===0,'오류 '+errs+'건');
// 6) 빌려 쓰기 목록
for(const k of NEW)ok(!BORROW.includes(k),'BORROW에 새 기술 '+k);
// 안개 장판은 느려짐만
{newGame('professor',null,0,'normal','normal',11);G.queue.length=0;show(null);G.stage=9;spawnBoss('geuseunde',false);G.ezones.length=0;if(BSK.mist){BSK.mist.start(G.boss);for(let i=0;i<120;i++)BSK.mist.tick(G.boss,1/60);ok(G.ezones.length>0&&G.ezones.every(z=>z.slow),'안개 장판은 느려짐만 ('+G.ezones.length+'개)');}}
console.log(fails.length?'FAIL boss_kits ('+fails.length+')\n - '+fails.slice(0,25).join('\n - '):'PASS boss_kits (새 기술 '+NEW.length+'개)');process.exitCode=fails.length?1:0;
