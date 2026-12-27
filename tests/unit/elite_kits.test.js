// v0.10 엘리트 고유 공격: 1차 엘리트 열 종이 저마다 다른 공격을 쓰고, 2차 엘리트의 성난 행동에서 조선판 흔적을 지운다
meta.set.story=false;
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const ids=STAGES.map(s=>s.elite);
ok(typeof ELITE1==='object','ELITE1 표');
const mkE=(id,diff='normal')=>{newGame('professor',[],0,diff,'normal',3);G.queue.length=0;show(null);G.stage=STAGES.findIndex(s=>s.elite===id||s.elite2===id);G.enemies.length=0;
 const e=spawnEnemy(id,G.P.x+80,G.P.y-10);e.elite=true;e.hp=e.maxHp=e.maxHp*10;G.warns.length=0;G.ebul.length=0;G.ezones.length=0;G.P.hp=G.P.maxHp=1e9;return e;};
const settle=()=>{for(let i=0;i<120;i++){for(const w of G.warns){w.t-=1/60;if(w.t<=0&&!w.dead){w.dead=true;resolveWarn(w);}}G.warns=G.warns.filter(w=>!w.dead);}};
const sigs={};
if(typeof ELITE1==='object')for(const id of ids){
 ok(typeof ELITE1[id]==='function',id+' 고유 공격');if(typeof ELITE1[id]!=='function')continue;
 const e=mkE(id);const RD=bdmg()*0.8,BD=(8+act2S(3.5))*G.mods.eBul;let sig=[];
 try{for(let c=0;c<3;c++){G.warns.length=0;G.ebul.length=0;G.ezones.length=0;G.P.iframe=1e9;ELITE1[id](e,G.P);
   const cw=G.warns.filter(w=>w.kind!=='line').length,lw=G.warns.filter(w=>w.kind==='line').length;
   ok(G.warns.every(w=>w.own===id&&Math.abs(w.dmg-RD)<1e-6&&w.t>=0.7),id+': 예고는 그 엘리트 몫·기존 피해·0.7초 이상');
   settle();
   ok(G.ebul.every(b=>b.own===id&&Math.abs(b.dmg-BD)<1e-6),id+': 탄은 그 엘리트 몫·기본 피해');
   ok(G.ezones.every(z=>z.slow||Math.abs(z.dmg-(4+G.stage*2))<1e-6),id+': 장판 피해는 기존 값');
   ok(cw+lw+G.ebul.length+G.ezones.length>0,id+': '+(c+1)+'번째 공격이 위험 요소를 만듦');
   sig.push(cw+'c'+lw+'l'+G.ebul.length+'b'+G.ezones.length+'z');
   ok(isFinite(e.x)&&isFinite(e.y)&&!e.inv&&!e.hidden,id+': 위치가 숫자·무적 없음');}
 }catch(x){fails.push(id+' 오류: '+x.message);}
 sigs[id]=sig.join(' ');ok(sig.join(' ')!=='0c0l8b0z 0c0l8b0z 0c0l8b0z',id+': 예전 공통 공격(탄 8발)과 다름');}
ok(new Set(Object.values(sigs)).size>=8,'공격 모양이 서로 다른 엘리트 8종 이상 ('+new Set(Object.values(sigs)).size+'): '+JSON.stringify(sigs));
// 실제 판에서 3.5초마다 쓴다(새 기술이 없는 쉬움에서. 보통과 어려움에서 번갈아 쓰는 것은 new_moves_rules가 본다, v0.69)
{const e=mkE('geolgwi','easy');let n=0;const f0=ELITE1&&ELITE1.geolgwi;if(f0){ELITE1.geolgwi=(a,b)=>{n++;return f0(a,b);};e.et=2;
 for(let i=0;i<60*12;i++){G.P.iframe=9;e.hp=e.maxHp;e.x=G.P.x+80;if(modal)show(null);G.queue.length=0;update(1/60);}ELITE1.geolgwi=f0;ok(n===3,'12초에 세 번(2초 뒤 첫 공격, 그 뒤 3.5초마다) ('+n+')');}}
// 조선판 흔적
for(const id in ELITE_RAGE)ok(!/흑룡|불칼|원한|남은 머리|대통/.test(ELITE_RAGE[id].d),'성난 행동 설명 '+id+': '+ELITE_RAGE[id].d);
for(const id in EN)ok(!/원한/.test(EN[id].d||''),'도감 설명 '+id+': '+EN[id].d);
// 푸카: 세 모습
{const e=mkE('gildal');const s=[];for(let c=0;c<3;c++){G.warns.length=0;ELITE_RAGE.gildal.f(e,G.P);s.push(G.warns.filter(w=>w.kind==='line').length+'l'+G.warns.filter(w=>w.kind!=='line').length+'c');}
 ok(new Set(s).size===3,'푸카의 성난 행동이 세 모습으로 바뀜 ('+s.join(' ')+')');}
// 타첼부름: 독 숨이 독 안개를 남긴다
{const e=mkE('heukryong');ELITE_RAGE.heukryong.f(e,G.P);ok(G.warns.length===1&&G.warns[0].kind==='line','독 숨은 한 줄');settle();ok(G.ezones.length>=3&&G.ezones.every(z=>Math.abs(z.dmg-(4+G.stage*2))<1e-6),'독 안개가 남음 ('+G.ezones.length+')');}
console.log(fails.length?'FAIL elite_kits ('+fails.length+')\n - '+fails.slice(0,25).join('\n - '):'PASS elite_kits');process.exitCode=fails.length?1:0;
