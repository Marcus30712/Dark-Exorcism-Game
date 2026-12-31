// v0.20 과업 카드 시간 · 직업 기술 그림 · 별자리 그림 · 보물상자 색 · 선술집 안주인과 물건 다섯
const fs=require('fs');const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const css=fs.readFileSync('src/shell.html','utf8'),ui=fs.readFileSync('src/js/10_ui.js','utf8');
ok(/\.achv\{[^}]*animation:achv 2\.5s/.test(css),'과업 카드 움직임 2.5초');ok(/setTimeout\(\(\) => d\.remove\(\), 2500\)/.test(ui),'과업 카드가 2.5초 뒤 사라짐');
const CSK=Object.keys(WD).filter(k=>WD[k].type==='c');
if(typeof SKART==='undefined')ok(false,'SKART 없음');else{
 const seen=new Map();
 for(const id of CSK){ok(!!SKART[id],WD[id].name+' 그림 없음');if(!SKART[id])continue;const g=skGrid(id);ok(g.w===24&&g.h===24,id+' 24×24');
  const s=g.a.join(),col=new Set(g.m.filter(Boolean)),n=g.m.filter(Boolean).length;ok(col.size>=3,WD[id].name+' 색이 셋 이상 ('+col.size+')');ok(n>=60,WD[id].name+' 그림이 너무 작음 '+n+'칸');
  ok(!seen.has(s),WD[id].name+' = '+seen.get(s)+' 같은 그림');seen.set(s,WD[id].name);}
 for(const id of CSK)ok(/<img/.test(iconHTML(id))&&!/class="seal"/.test(iconHTML(id)),WD[id].name+' 창 아이콘이 그림');
 const bg=new Set();for(const k of Object.keys(CALL)){const g=starGrid(k);ok(g.w===32,k+' 32×32');const s=g.a.join();ok(!bg.has(s),k+' 별자리 그림이 겹침');bg.add(s);
  if(k!=='none')ok(STARS[k].pts.length>=4&&STARS[k].ln.length>=3,k+' 별 넷·이음 셋 이상');}
 for(const k in BLESS)ok(/<img/.test(iconHTML(k)),BLESS[k].n+' 축복 아이콘이 그림');
}
{newGame('professor',null,0,'normal','normal',5);G.queue.length=0;show(null);const id=CSK.find(k=>WD[k].job==='professor')||CSK[0];G.weapons.push({id,lv:1,evo:false,t:1,on:false,pos:[]});ok(!/class="si" style="background:[^"]*">[A-Z]</.test(buildHTML()),'무기 칸에 글자만 있는 기술이 없음');
 const e=embInfo(id);ok(!!e.full&&!e.g,'싸움터 표지도 그림');ok(!!embInfo('call').full,'성좌의 부름 표지도 그림');}
// 보물상자: 갈색 나무(#b0702e·#4a3a30)가 아니라 보랏빛·은빛
ok(typeof CHEST_ROWS!=='undefined'&&/v/.test(CHEST_ROWS.join(''))&&!/[on]/.test(CHEST_ROWS.join('')),'보물상자 색');
// 선술집
newGame('professor',null,0,'normal','normal',9);G.queue.length=0;show(null);const sets=new Set();
for(let i=0;i<40;i++){G.stage=i%8;openTavern();const s=G.tavStock;ok(Array.isArray(s)&&s.length===5&&new Set(s).size===5,'물건 다섯 ('+s+')');if(!s)break;ok(s[0]==='gukbap'&&s[1]==='makgeolli','스튜·브랜디는 늘 있음');sets.add(s.slice(2).sort().join());
 const free=TAVERN.filter(t=>!['gukbap','makgeolli'].includes(t.id)&&!tavWhy(t)).length;const dead=s.slice(2).filter(x=>tavWhy(TAVERN.find(t=>t.id===x))).length;ok(dead===Math.max(0,3-free),'쓸모 있는 물건 먼저 ('+s+')');}
$('#overlay').scrollTop=300;openTavern();ok($('#overlay').scrollTop===0,'선술집은 맨 위에서 열림');
ok(sets.size>=5,'막마다 바뀜 ('+sets.size+'가지)');
ok(typeof TAV_HI!=='undefined'&&TAV_HI.length>=8,'안주인 인사말 여덟 이상');ok(/id="tavHost"/.test(css)&&/id="tavSay"/.test(css),'안주인 그림·말풍선 자리');
if(fails.length){console.log('FAIL ui_v020 ('+fails.length+')\n  '+[...new Set(fails)].slice(0,25).join('\n  '));process.exitCode=1;}else console.log('PASS ui_v020');
