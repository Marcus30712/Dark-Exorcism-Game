// v0.13 의사: 이름·차림·글은 새로, 규칙·수치는 조선판 「의원」 그대로(tests/fixtures/doctor_rules.json — 동작 코드까지 견준다)
const fsD=require('fs');const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const FX=JSON.parse(fsD.readFileSync('tests/fixtures/doctor_rules.json','utf8'));
const C=CHARS.doctor;ok(!!C&&C.name==='의사'&&C.seal==='D'&&C.start==='scalpel','의사 · 봉인 D · 시작 무기 메스');
if(C){
 const norm=f=>String(f).replace(/^\s*LOOK\.\w+\(.*\);$/gm,'')/* v0.31 그림만 더하는 한 줄은 빼고 견준다 */.replace(/'[^'\n]*[가-힣一-鿿][^'\n]*'/g,"''").replace(/\/\/[^\n]*/g,'').replace(/\s+/g,'');
 const B={};C.base(B);ok(JSON.stringify(B)===JSON.stringify(FX.base),'기본 능력치 '+JSON.stringify(B)+' / '+JSON.stringify(FX.base));
 ok(C.branches.map(b=>b.name).join()==='병원의 길,독물의 길','갈래 이름 '+C.branches.map(b=>b.name));
 ok(C.branches[0].tiers.slice(0,5).map(t=>t.name).join()==='수련의,개업의,외과 과장,병원장,왕실 주치의','병원의 길 직함 '+C.branches[0].tiers.map(t=>t.name));
 ok(C.branches[1].tiers.slice(0,5).map(t=>t.name).join()==='약제사,독물학자,검시관,법의학 교수,독물 감정관','독물의 길 직함 '+C.branches[1].tiers.map(t=>t.name));
 // 규칙: 무기·기술 14개의 동작 코드, 단계 수, 진화 짝, 잠김
 let n=0;for(const id in FX.wd){const a=FX.wd[id],w=WD[id];ok(!!w,'없는 무기·기술 '+id);if(!w)continue;n++;
  ok(w.type!=='w'||w.job==='doctor','무기의 직업 표시 '+id);ok(w.type===a.type&&w.max===a.max&&!!w.lock===a.lock,id+' 종류·단계·잠김');ok((w.evo||null)===a.evo,id+' 진화 짝 '+w.evo+' / '+a.evo);
  ok((w.desc||[]).length===a.desc,id+' 설명 줄 수');ok(norm(w.upd)===a.upd,id+' 동작 코드가 조선판과 다름');}
 ok(n===14,'무기 4 + 기술 10 ('+n+')');
 FX.tiers.forEach((br,i)=>br.forEach(([sk,ap],j)=>{const t=C.branches[i].tiers[j];ok(t&&t.skill===sk&&norm(t.apply)===ap,'전직 '+(i+1)+'-'+(j+1)+' 기술·보너스');}));
 ok(C.branches.every(b=>b.tiers.length===6),'전직은 다섯과 마지막 하나(v0.52, final_calling 시험)');
 for(const s in FX.stats)for(const r in FX.stats[s])ok(STATS[s]&&STATS[s][r]===FX.stats[s][r],'유물 능력치 '+s+'.'+r+' = '+(STATS[s]&&STATS[s][r])+' / '+FX.stats[s][r]);
 for(const id in FX.fuse){const a=FX.fuse[id],f=FUSE.find(x=>x.id===id);ok(f&&f.a===a.a&&f.b===a.b&&f.cd===a.cd&&f.job==='doctor'&&norm(f.fx)===a.fx,'합공 '+id+' 이 조선판과 다름');}
 for(const r of ['quinine','codoil','ether'])ok(PD[r]&&PD[r].job==='doctor'&&PD[r].max===5,'유물 '+r);
 ok(ULT.doctor&&typeof doctorUlt==='function','궁극기');
 // 궁극기: 체력 35% 회복 + 화면 안 괴물 중독·느려짐 (조선판 의원과 같은 식)
 {newGame('doctor',null,0,'normal','normal',5);G.queue.length=0;show(null);const P=G.P;P.hp=1;const e=spawnEnemy(STAGES[0].early[0],P.x+30,P.y);e.hp=e.maxHp=1e6;
  doctorUlt(P,10);ok(Math.abs(P.hp-(1+P.maxHp*0.35))<1e-6,'궁극기 회복 35% ('+P.hp+' / '+P.maxHp+')');ok(e.hp<1e6&&e.dot===1.5&&e.dotT===4&&e.slow===3,'궁극기 독 ('+(1e6-e.hp)+','+e.dot+','+e.dotT+','+e.slow+')');}
 // 차림: 모자·옷색·물건 조합이 의사 안에서도, 다른 퇴마사와도 겹치지 않는다
 const seen=new Set();for(const cid in CHARS){const K=CHARS[cid];for(const Lk of [K.look,...K.branches.flatMap(b=>b.tiers.slice(0,5).map(t=>t.look))]){const k=[Lk.hat,Lk.A,Lk.item].join('|');ok(!seen.has(k),'차림 겹침 '+cid+' '+k);seen.add(k);ok(!!HATS[Lk.hat],'없는 모자 '+Lk.hat);ok(!Lk.item||!!ITEMS[Lk.item],'없는 물건 '+Lk.item);}}
 // 글: 한자·조선 낱말 없음
 const texts=[C.name,C.seal,C.trait,C.desc,...C.branches.flatMap(b=>[b.name,...b.tiers.flatMap(t=>[t.name,t.bonus])]),ULT.doctor.n,ULT.doctor.g,ULT.doctor.d,...(STORY.doctor||['없음']),ENDING.epi.doctor||'없음',...(JOBTASK.doctor||['없음'])];
 for(const id of Object.keys(FX.wd)){const w=WD[id];texts.push(w.name,w.evoName||'',w.evoDesc||'',w.g||'',...(w.desc||[]));}
 for(const id in PD)texts.push(PD[id].name,PD[id].desc);for(const f of FUSE)texts.push(f.n,f.d);
 const BAN=/[\u4e00-\u9fff]|의원|은침|부항|작두|환약|청심환|감초|녹용|사향|구급방|쑥뜸|동의보감|회생|비상|칠독|만독|고독|천독|내의|어의|혜민서|요괴|엽전|보패|없음/;
 for(const t of texts){const m=String(t).match(BAN);ok(!m,'조선 낱말 「'+(m&&m[0])+'」: '+String(t).slice(0,40));}
 ok(STORY.doctor&&STORY.doctor.length===4&&JOBTASK.doctor&&JOBTASK.doctor.length===5&&!!ENDING.epi.doctor,'이야기 4줄 · 과업 이름 5 · 결말 글');
 // v0.17 부리 가면은 19세기 영국 차림이 아니므로, 옛 가면을 물려받았다는 설명이 전직 창과 도움말에 보인다
 {const bk=C.branches[1].tiers.filter(t=>t.look.hat==='beak');ok(bk.length===2&&bk.every(t=>/17세기/.test(t.who||'')&&/물려받/.test(t.who)&&!BAN.test(t.who)),'부리 가면 차림 둘에 물려받은 옛 가면이라는 설명');
  ok(C.branches.flatMap(b=>b.tiers.slice(0,5)).filter(t=>t.who).length===2,'다섯까지의 설명은 부리 가면에만');
  const src=fsD.readFileSync('index.html','utf8');ok(!src.includes('한국민족문화대백과사전'+"')}</a>"),'도움말에 조선판 백과사전 링크가 남지 않음');}
 // 여는 법과 과업
 const tc=TASKS.find(t=>t.rw.unlock==='char:doctor');ok(tc&&tc.key==='maxStage'&&tc.need===3,'의사는 제3막 도달로 열림');
 ok(TASKS.some(t=>t.id==='t_doctor'&&t.rw.unlock==='w:pill')&&TASKS.some(t=>t.id==='t5_doctor')&&MAXKEYS.has('tier_doctor'),'전직 과업');
 ok(!unlocked('char:doctor'),'새 저장에서는 잠겨 있음');
 // 아이콘
 for(const k of ['scalpel','leech','bonesaw','pill','quinine','codoil','ether'])ok(!!ICS[k]&&!!ICON[k],'아이콘 '+k);
 // 소생술: 쓰러질 때 한 번 체력 60%로
 {newGame('doctor',null,0,'normal','normal',5);G.queue.length=0;show(null);const P=G.P;G.weapons.push({id:'revival',lv:1,t:0});P.hp=1;P.iframe=0;damagePlayer(9999);
  ok(!G.over&&Math.abs(P.hp-P.maxHp*0.6)<1e-6,'소생술로 되살아남 (hp '+P.hp+', over '+G.over+')');}
}
if(fails.length){console.log('FAIL doctor ('+fails.length+')\n  '+fails.slice(0,30).join('\n  '));process.exitCode=1;}else console.log('PASS doctor');
