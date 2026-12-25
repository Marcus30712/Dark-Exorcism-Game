// v0.15 묘지기: 이름·차림·글은 새로, 규칙·수치는 조선판 「장수」 그대로(tests/fixtures/gravedigger_rules.json — 동작 코드까지 견준다)
const fsH=require('fs');const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const FX=JSON.parse(fsH.readFileSync('tests/fixtures/gravedigger_rules.json','utf8'));
const C=CHARS.gravedigger;ok(!!C&&C.name==='묘지기'&&C.seal==='G'&&C.start==='spade','묘지기 · 봉인 G · 시작 무기 삽');
if(C){
 const norm=f=>String(f).replace(/^\s*LOOK\.\w+\(.*\);$/gm,'')/* v0.31 그림만 더하는 한 줄은 빼고 견준다 */.replace(/'[^'\n]*[가-힣一-鿿][^'\n]*'/g,"''").replace(/\/\/[^\n]*/g,'').replace(/\s+/g,'');
 const B={};C.base(B);ok(JSON.stringify(B)===JSON.stringify(FX.base),'기본 능력치 '+JSON.stringify(B)+' / '+JSON.stringify(FX.base));
 ok(C.branches.map(b=>b.name).join()==='묘지의 길,파수의 길','갈래 이름 '+C.branches.map(b=>b.name));
 ok(C.branches[0].tiers.slice(0,5).map(t=>t.name).join()==='무덤 일꾼,수석 묘지기,묘지 관리인,납골당지기,망자의 벗','묘지의 길 직함 '+C.branches[0].tiers.map(t=>t.name));
 ok(C.branches[1].tiers.slice(0,5).map(t=>t.name).join()==='야경꾼,묘지 파수꾼,도굴꾼 잡이,야경대장,밤의 문지기','파수의 길 직함 '+C.branches[1].tiers.map(t=>t.name));
 let n=0;for(const id in FX.wd){const a=FX.wd[id],w=WD[id];ok(!!w,'없는 무기·기술 '+id);if(!w)continue;n++;
  ok(w.type!=='w'||w.job==='gravedigger','무기의 직업 표시 '+id);ok(w.type===a.type&&w.max===a.max&&!!w.lock===a.lock,id+' 종류·단계·잠김');ok((w.evo||null)===a.evo,id+' 진화 짝 '+w.evo+' / '+a.evo);
  ok((w.desc||[]).length===a.desc,id+' 설명 줄 수');{ // v0.60 옛 전자음 한 줄은 제 소리로 바뀌었다(칠 때마다 나는 둘은 그 자리에서 부름). 그 한 줄만 바꿔 견준다
   const [old,now]={tombstone:["snd(70,0.3,'sawtooth',0.05);",''],hearse:["snd(60,0.6,'sawtooth',0.06);",''],tremor:["snd(60,0.25,'sawtooth',0.05);","sfx('tremor');"],longshot:["snd(1400,0.2,'square',0.04);",''],tripleshot:["snd(1100,0.04,'square',0.02);","sfx('tripleshot');"]}[id]||['',''];
   ok(a.upd.split(old||'\0').length===(old?2:1),id+' 옛 전자음이 견본에 없음');ok(norm(w.upd)===(old?a.upd.replace(old,now):a.upd),id+' 동작 코드가 조선판과 다름');}}
 ok(n===14,'무기 4 + 기술 10 ('+n+')');
 FX.tiers.forEach((br,i)=>br.forEach(([sk,ap],j)=>{const t=C.branches[i].tiers[j];ok(t&&t.skill===sk&&norm(t.apply)===ap,'전직 '+(i+1)+'-'+(j+1)+' 기술·보너스');}));
 ok(C.branches.every(b=>b.tiers.length===6),'전직은 다섯과 마지막 하나(v0.52, final_calling 시험)');
 for(const s in FX.stats)for(const r in FX.stats[s])ok(STATS[s]&&STATS[s][r]===FX.stats[s][r],'유물 능력치 '+s+'.'+r+' = '+(STATS[s]&&STATS[s][r])+' / '+FX.stats[s][r]);
 for(const id in FX.fuse){const a=FX.fuse[id],f=FUSE.find(x=>x.id===id);ok(f&&f.a===a.a&&f.b===a.b&&f.cd===a.cd&&f.job==='gravedigger'&&norm(f.fx)===a.fx,'합공 '+id+' 이 조선판과 다름');}
 for(const r of ['leathercap','gravebell','hearsehorse'])ok(PD[r]&&PD[r].job==='gravedigger'&&PD[r].max===5,'유물 '+r);
 ok(ULT.gravedigger&&typeof graveUlt==='function','궁극기');
 // 궁극기: 영구 마차 세 대(피해 D×2.5, 조선판과 같은 값)
 {newGame('gravedigger',null,0,'normal','normal',5);G.queue.length=0;show(null);const m0=G.movers.length;graveUlt(G.P,10);const ms=G.movers.slice(m0);
  ok(ms.length===3&&ms.every(m=>Math.abs(m.dmg-25)<1e-9&&m.r===20&&Math.abs(m.vx)===190),'궁극기 영구 마차 3대 · 피해 D×2.5 ('+ms.length+')');}
 // 관 뚜껑: 단계 이름 다섯, 앞에 서서 괴물 탄을 막고, 단계 그림이 여섯 가지로 모두 다름
 {ok((WD.cofflid.lvName||[]).length===5&&WD.cofflid.lvName.every(n=>/관 뚜껑$/.test(n)),'관 뚜껑 단계 이름 다섯');
  newGame('gravedigger',null,0,'normal','normal',5);G.queue.length=0;show(null);const P=G.P;P.dirx=1;P.diry=0;G.weapons.length=0;addWeapon('cofflid');const w=G.weapons.find(x=>x.id==='cofflid');WD.cofflid.upd(w,0.016,P);
  const [sx,sy]=w.shields[0];const q={x:sx,y:sy,life:3,r:2};G.ebul.push(q);WD.cofflid.upd(w,0.016,P);ok(q.life===0,'관 뚜껑이 괴물 탄을 막음');
  ok(SHIELD_ROWS.length===6&&new Set(SHIELD_ROWS.map(r=>r.join())).size===6&&SHIELD_ROWS.every(r=>r.every(l=>l.length===r[0].length)),'관 뚜껑 그림 여섯 · 줄 길이 같음');}
 // 차림: 모든 퇴마사의 모자·옷색·물건 조합이 겹치지 않는다
 const seen=new Set();for(const cid in CHARS){const K=CHARS[cid];for(const Lk of [K.look,...K.branches.flatMap(b=>b.tiers.slice(0,5).map(t=>t.look))]){const k=[Lk.hat,Lk.A,Lk.item].join('|');ok(!seen.has(k),'차림 겹침 '+cid+' '+k);seen.add(k);ok(!!HATS[Lk.hat],'없는 모자 '+Lk.hat);ok(!Lk.item||!!ITEMS[Lk.item],'없는 물건 '+Lk.item);}}
 // 글: 한자·조선 낱말 없음
 const texts=[C.name,C.seal,C.trait,C.desc,...C.branches.flatMap(b=>[b.name,...b.tiers.flatMap(t=>[t.name,t.bonus])]),ULT.gravedigger.n,ULT.gravedigger.g,ULT.gravedigger.d,...(STORY.gravedigger||['없음']),ENDING.epi.gravedigger||'없음',...(JOBTASK.gravedigger||['없음'])];
 for(const id of Object.keys(FX.wd)){const w=WD[id];if(w)texts.push(w.name,w.evoName||'',w.evoDesc||'',w.g||'',...(w.desc||[]));}
 for(const id in PD)texts.push(PD[id].name,PD[id].desc);for(const f of FUSE)texts.push(f.n,f.d);
 const BAN=/[\u4e00-\u9fff]|장수|환도|편곤|등패|방패|진천|투구|군령|전마|학익|총통|거북|수군|만궁|화살|편전|유성|만호|절도사|원수|궁성|엽전|요괴|보패|부채|견습|없음/;
 for(const t of texts){const m=String(t).match(BAN);ok(!m,'조선 낱말 「'+(m&&m[0])+'」: '+String(t).slice(0,40));}
 ok(STORY.gravedigger&&STORY.gravedigger.length===4&&JOBTASK.gravedigger&&JOBTASK.gravedigger.length===5&&!!ENDING.epi.gravedigger,'이야기 4줄 · 과업 이름 5 · 결말 글');
 const tc=TASKS.find(t=>t.rw.unlock==='char:gravedigger');ok(tc&&tc.key==='maxStage'&&tc.need===7,'묘지기는 제7막 도달로 열림');
 ok(TASKS.some(t=>t.id==='t_gravedigger'&&t.rw.unlock==='w:oilcan')&&TASKS.some(t=>t.id==='t5_gravedigger')&&MAXKEYS.has('tier_gravedigger'),'전직 과업');
 ok(!unlocked('char:gravedigger'),'새 저장에서는 잠겨 있음');
 for(const k of ['spade','lantern','cofflid','oilcan','leathercap','gravebell','hearsehorse'])ok(!!ICS[k]&&!!ICON[k],'아이콘 '+k);
}
if(fails.length){console.log('FAIL gravedigger ('+fails.length+')\n  '+fails.slice(0,30).join('\n  '));process.exitCode=1;}else console.log('PASS gravedigger');
