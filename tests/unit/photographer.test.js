// v0.39 사진사: 이름·차림·글은 새로, 규칙·수치는 조선판 「무당」 그대로(tests/fixtures/photographer_rules.json — 동작 코드까지 견준다)
const fsP=require('fs');const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const FX=JSON.parse(fsP.readFileSync('tests/fixtures/photographer_rules.json','utf8'));
const C=CHARS.photographer;ok(!!C&&C.name==='사진사'&&C.seal==='C'&&C.start==='plate','사진사 · 인장 C · 시작 무기 유리 건판');
if(C){
 const norm=f=>String(f).replace(/^\s*LOOK\.\w+\(.*\);$/gm,'').replace(/'[^'\n]*[가-힣一-鿿][^'\n]*'/g,"''").replace(/\/\/[^\n]*/g,'').replace(/\s+/g,'');
 const B={};C.base(B);ok(JSON.stringify(B)===JSON.stringify(FX.base),'기본 능력치 '+JSON.stringify(B)+' / '+JSON.stringify(FX.base));
 ok(C.trait==='레벨업 선택지 4개 · 범위 +10%','특성 '+C.trait);
 ok(C.branches.map(b=>b.name).join()==='사진관의 길,심령 사진의 길','갈래 이름 '+C.branches.map(b=>b.name));
 ok(C.branches[0].tiers.slice(0,5).map(t=>t.name).join()==='사진관 조수,초상 사진사,사진관 주인,왕실 사진사,빛의 거장','사진관의 길 직함 '+C.branches[0].tiers.map(t=>t.name));
 ok(C.branches[1].tiers.slice(0,5).map(t=>t.name).join()==='떠돌이 사진사,추모 사진사,심령 사진사,유령 사냥 사진사,밤을 찍는 자','심령 사진의 길 직함 '+C.branches[1].tiers.map(t=>t.name));
 // 규칙: 무기·기술 14개의 동작 코드, 단계 수, 진화 짝, 잠김
 let n=0;for(const id in FX.wd){const a=FX.wd[id],w=WD[id];ok(!!w,'없는 무기·기술 '+id);if(!w)continue;n++;
  ok(w.type!=='w'||w.job==='photographer','무기의 직업 표시 '+id);ok(w.type===a.type&&w.max===a.max&&!!w.lock===a.lock,id+' 종류·단계·잠김');ok((w.evo||null)===a.evo,id+' 진화 짝 '+w.evo+' / '+a.evo);
  ok((w.desc||[]).length===a.desc,id+' 설명 줄 수');{ // v0.58 flashpowder의 옛 전자음 한 줄은 제 소리로 바뀌었다. 그 한 줄만 빼고 견준다
   const old=id==='flashpowder'?"snd(700,0.15,'triangle',0.03);":'',mine=norm(w.upd);if(old)ok(a.upd.includes(old)&&!mine.includes(old),id+' 옛 전자음');
   // v0.60 섬광 한 방 · 연속 섬광도
   const [o2,n2]={flashbolt:["snd(90,0.12,'square',0.03);",''],flashburst:["if(vrand()<0.3)snd(80,0.1,'square',0.02);","if(tg)sfx('flashburst',tg.x);"],
    // v0.83 승인받아 바꾼 숫자(2026-12-31): 4단계의 확률 12 → 14%. 글에는 「확률 +」인데 오르는 것이 없었다
    soulplate:['[0.08,0.1,0.12,0.12,0.16]','[0.08,0.1,0.12,0.14,0.16]']}[id]||['',''];if(o2)ok(a.upd.includes(o2),id+' 바꾸기 전의 글이 견본에 없음');
   ok((old?mine.replace(/sfx\('flashpowder',undefined,!!w\.evo\);/,''):mine)===(old?a.upd.replace(old,''):o2?a.upd.replace(o2,n2):a.upd),id+' 동작 코드가 조선판과 다름');}}
 ok(n===14,'무기 4 + 기술 10 ('+n+')');ok(WD.plate&&WD.plate.evo==='tophat','유리 건판의 진화 짝은 실크해트');
 ok(['plate','lens','flashpowder','magiclantern'].map(k=>WD[k]&&WD[k].name).join()==='유리 건판,놋쇠 렌즈,섬광 가루,환등기','무기 이름');
 FX.tiers.forEach((br,i)=>br.forEach(([sk,ap],j)=>{const t=C.branches[i].tiers[j];ok(t&&t.skill===sk&&norm(t.apply)===ap,'전직 '+(i+1)+'-'+(j+1)+' 기술·보너스');}));
 ok(C.branches.every(b=>b.tiers.length===6),'전직은 다섯과 마지막 하나(v0.52, final_calling 시험)');
 for(const s in FX.stats)for(const r in FX.stats[s])ok(STATS[s]&&STATS[s][r]===FX.stats[s][r],'유물 능력치 '+s+'.'+r+' = '+(STATS[s]&&STATS[s][r])+' / '+FX.stats[s][r]);
 for(const id in FX.fuse){const a=FX.fuse[id],f=FUSE.find(x=>x.id===id);ok(f&&f.a===a.a&&f.b===a.b&&f.cd===a.cd&&f.job==='photographer'&&norm(f.fx)===a.fx,'합공 '+id+' 이 조선판과 다름');}
 ok(FUSE.find(x=>x.id==='f_platelens')?.cd===5&&FUSE.find(x=>x.id==='f_lanternflash')?.cd===6,'합공 쿨 5 · 6');
 for(const r of ['darkcloth','cdv','distwater'])ok(PD[r]&&PD[r].job==='photographer'&&PD[r].max===5&&!PD[r].also,'유물 '+r+'(사진사 전용)');
 ok(ULT.photographer&&ULT.photographer.n==='일제 섬광'&&typeof photoUlt==='function','궁극기');
 // 궁극기: 0.12초 간격으로 섬광 열넷, 피해는 D × 1.6 (조선판 무당과 같은 식)
 {newGame('photographer',null,0,'normal','normal',5);G.queue.length=0;show(null);const P=G.P;const e=spawnEnemy(STAGES[0].early[0],P.x+30,P.y);e.hp=e.maxHp=1e6;
  const q0=G.q?G.q.length:0;const ob=bolt;const seen=[];bolt=(x,y,r,d)=>{seen.push([r,d]);};
  const oq=qpush;const ts=[];qpush=o=>{ts.push(o.t);o.f();};photoUlt(P,10);qpush=oq;bolt=ob;
  ok(ts.length===14&&ts.every((t,i)=>Math.abs(t-i*0.12)<1e-9),'궁극기 섬광 열넷 · 0.12초 간격 ('+ts.length+')');
  ok(seen.length===14&&seen.every(([r,d])=>Math.abs(d-16)<1e-9&&Math.abs(r-20*P.area)<1e-9),'궁극기 피해 D × 1.6 · 범위 20 × 범위 ('+JSON.stringify(seen[0])+')');}
 // 차림: 모자·옷색·물건 조합이 사진사 안에서도, 다른 퇴마사와도 겹치지 않는다
 const seenL=new Set();for(const cid in CHARS){const K=CHARS[cid];for(const Lk of [K.look,...K.branches.flatMap(b=>b.tiers.slice(0,5).map(t=>t.look))]){const k=[Lk.hat,Lk.A,Lk.item].join('|');ok(!seenL.has(k),'차림 겹침 '+cid+' '+k);seenL.add(k);ok(!!HATS[Lk.hat],'없는 모자 '+Lk.hat);ok(!Lk.item||!!ITEMS[Lk.item],'없는 물건 '+Lk.item);}}
 // 글: 한자·조선 낱말 없음
 const texts=[C.name,C.seal,C.trait,C.desc,...C.branches.flatMap(b=>[b.name,...b.tiers.flatMap(t=>[t.name,t.bonus,t.who||''])]),ULT.photographer.n,ULT.photographer.g,ULT.photographer.d,...(STORY.photographer||['없음']),ENDING.epi.photographer||'없음',...(JOBTASK.photographer||['없음'])];
 for(const id of Object.keys(FX.wd)){const w=WD[id];if(w)texts.push(w.name,w.evoName||'',w.evoDesc||'',w.g||'',...(w.desc||[]));}
 for(const id in PD)texts.push(PD[id].name,PD[id].desc);for(const f of FUSE)texts.push(f.n,f.d);
 const BAN=/[\u4e00-\u9fff]|무당|부적|신칼|바라|명두|굿|작두|장군신|넋|저승|무명천|신장|칠성|북두|일월|뇌공|우레의 신|만신|당골|신어머니|무조|신내림|오색천|명태|정화수|천지신명|청동 거울|요괴|엽전|없음/;
 for(const t of texts){const m=String(t).match(BAN);ok(!m,'조선 낱말 「'+(m&&m[0])+'」: '+String(t).slice(0,40));}
 ok(STORY.photographer&&STORY.photographer.length===4&&JOBTASK.photographer&&JOBTASK.photographer.length===5&&!!ENDING.epi.photographer,'이야기 4줄 · 과업 이름 5 · 결말 글');
 // 여는 법과 과업
 const tc=TASKS.find(t=>t.rw.unlock==='char:photographer');ok(tc&&tc.key==='shrines'&&tc.need===3,'사진사는 점성술 천막 3번 기도로 열림');
 ok(TASKS.some(t=>t.id==='t_photographer'&&t.rw.unlock==='w:magiclantern')&&TASKS.some(t=>t.id==='t5_photographer')&&MAXKEYS.has('tier_photographer'),'전직 과업');
 ok(!unlocked('char:photographer'),'새 저장에서는 잠겨 있음');
 // 체험판에서 따로 막지 않는다: 완전판이 아니어도 기도 세 번이면 열린다(설계 2026-12-23)
 {const wasFull=fullOn();fullLock();ok(!fullOn(),'체험판으로 바꿈');const d0=meta.done.slice(),u0=meta.unl.slice(),s0=meta.stats.shrines;meta.stats.shrines=2;checkTasks();ok(!unlocked('char:photographer'),'기도 두 번으로는 안 열림');
  meta.stats.shrines=3;checkTasks();ok(unlocked('char:photographer'),'체험판에서 기도 세 번이면 열림');meta.done=d0;meta.unl=u0;meta.stats.shrines=s0;if(wasFull)FULL_LOADED=FULL_HASH;}
 // 아이콘
 for(const k of ['plate','lens','flashpowder','magiclantern','darkcloth','cdv','distwater'])ok(!!ICS[k]&&!!ICON[k],'아이콘 '+k);
}
if(fails.length){console.log('FAIL photographer ('+fails.length+')\n  '+fails.slice(0,30).join('\n  '));process.exitCode=1;}else console.log('PASS photographer');
