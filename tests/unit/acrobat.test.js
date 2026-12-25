// v0.40 곡마단 곡예사: 이름·차림·글은 새로, 규칙·수치는 조선판 「기생」 그대로(tests/fixtures/acrobat_rules.json — 동작 코드까지 견준다)
const fsA=require('fs');const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const FX=JSON.parse(fsA.readFileSync('tests/fixtures/acrobat_rules.json','utf8'));
const C=CHARS.acrobat;ok(!!C&&C.name==='곡마단 곡예사'&&C.seal==='A'&&C.start==='hoop','곡마단 곡예사 · 인장 A · 시작 무기 굴렁쇠');
if(C){
 const norm=f=>String(f).replace(/^\s*LOOK\.\w+\(.*\);$/gm,'').replace(/'[^'\n]*[가-힣一-鿿][^'\n]*'/g,"''").replace(/\/\/[^\n]*/g,'').replace(/\s+/g,'');
 const B={};C.base(B);ok(JSON.stringify(B)===JSON.stringify(FX.base),'기본 능력치 '+JSON.stringify(B)+' / '+JSON.stringify(FX.base));
 ok(C.trait==='이동 속도 +10% · 경험치 +10%','특성 '+C.trait);
 ok(C.branches.map(b=>b.name).join()==='무대의 길,칼의 길','갈래 이름 '+C.branches.map(b=>b.name));
 ok(C.branches[0].tiers.slice(0,5).map(t=>t.name).join()==='신입 단원,줄타기 곡예사,공중그네 곡예사,간판 곡예사,곡마단의 별','무대의 길 직함 '+C.branches[0].tiers.map(t=>t.name));
 ok(C.branches[1].tiers.slice(0,5).map(t=>t.name).join()==='칼 던지기 조수,칼 삼키는 이,칼 던지기 명수,불칼 곡예사,칼춤의 대가','칼의 길 직함 '+C.branches[1].tiers.map(t=>t.name));
 // 규칙: 무기·기술 14개의 동작 코드, 단계 수, 진화 짝, 잠김
 let n=0;for(const id in FX.wd){const a=FX.wd[id],w=WD[id];ok(!!w,'없는 무기·기술 '+id);if(!w)continue;n++;
  ok(w.type!=='w'||w.job==='acrobat','무기의 직업 표시 '+id);ok(w.type===a.type&&w.max===a.max&&!!w.lock===a.lock,id+' 종류·단계·잠김');ok((w.evo||null)===a.evo,id+' 진화 짝 '+w.evo+' / '+a.evo);
  ok((w.desc||[]).length===a.desc,id+' 설명 줄 수');{ // v0.58 bassdrum의 옛 전자음 한 줄은 제 소리로 바뀌었다. 그 한 줄만 빼고 견준다
   const old=id==='bassdrum'?"snd(180,0.08,'square',0.04);":'',mine=norm(w.upd);if(old)ok(a.upd.includes(old)&&!mine.includes(old),id+' 옛 전자음');
   ok((old?mine.replace(/sfx\('bassdrum',undefined,!!w\.evo\);/,''):mine)===(old?a.upd.replace(old,''):a.upd),id+' 동작 코드가 조선판과 다름');}}
 ok(n===14,'무기 4 + 기술 10 ('+n+')');ok(WD.hoop&&WD.hoop.evo==='hipflask','굴렁쇠의 진화 짝은 휴대용 술병');
 ok(['hoop','juggle','confetti','bassdrum'].map(k=>WD[k]&&WD[k].name).join()==='굴렁쇠,저글링 칼,색종이,큰북','무기 이름');
 FX.tiers.forEach((br,i)=>br.forEach(([sk,ap],j)=>{const t=C.branches[i].tiers[j];ok(t&&t.skill===sk&&norm(t.apply)===ap,'전직 '+(i+1)+'-'+(j+1)+' 기술·보너스');}));
 ok(C.branches.every(b=>b.tiers.length===6),'전직은 다섯과 마지막 하나(v0.52, final_calling 시험)');
 for(const s in FX.stats)for(const r in FX.stats[s])ok(STATS[s]&&STATS[s][r]===FX.stats[s][r],'유물 능력치 '+s+'.'+r+' = '+(STATS[s]&&STATS[s][r])+' / '+FX.stats[s][r]);
 for(const id in FX.fuse){const a=FX.fuse[id],f=FUSE.find(x=>x.id===id);ok(f&&f.a===a.a&&f.b===a.b&&f.cd===a.cd&&f.job==='acrobat'&&norm(f.fx)===a.fx,'합공 '+id+' 이 조선판과 다름');}
 ok(FUSE.find(x=>x.id==='f_hoopmarch')?.cd===5&&FUSE.find(x=>x.id==='f_knifeconfetti')?.cd===5,'합공 쿨 5 · 5');
 for(const r of ['plume','chalk','circlet'])ok(PD[r]&&PD[r].job==='acrobat'&&PD[r].max===5&&!PD[r].also,'유물 '+r+'(곡예사 전용)');
 ok(ULT.acrobat&&ULT.acrobat.n==='대단원'&&typeof acroUlt==='function','궁극기');
 // 궁극기: 화면 안 괴물은 3초 멈추고 보스는 멈추지 않고 느려지기만 한다. 물결의 피해는 D × 1.5 (조선판 기생과 같은 식)
 {newGame('acrobat',null,0,'normal','normal',5);G.queue.length=0;show(null);const P=G.P;const e=spawnEnemy(STAGES[0].early[0],P.x+30,P.y);e.hp=e.maxHp=1e6;e.frz=0;
  const bs=spawnEnemy(STAGES[0].early[0],P.x-30,P.y);bs.hp=bs.maxHp=1e6;bs.boss=true;bs.frz=0;bs.slow=0;const n0=G.fx.length;acroUlt(P,10);
  ok(e.frz>=3,'궁극기: 괴물이 3초 멈춤 ('+e.frz+')');ok(bs.frz===0&&bs.slow===3,'궁극기: 보스는 멈추지 않고 느려짐 (frz '+bs.frz+', slow '+bs.slow+')');
  const wv=G.fx.slice(n0).find(f=>f.t==='wave');ok(wv&&Math.abs(wv.dmg-15)<1e-9&&Math.abs(wv.maxR-160*P.area)<1e-9,'궁극기 물결 피해 D × 1.5 · 반경 160 × 범위');bs.boss=false;}
 // 숨죽인 객석도 보스를 멈추지 않는다 · 기립 박수는 체력 20%를 되찾는다 (기술을 한 번 직접 쓴다)
 {newGame('acrobat',null,0,'normal','normal',5);G.queue.length=0;show(null);const P=G.P;P.maxHp=1000;P.hp=100;const e=spawnEnemy(STAGES[0].early[0],P.x+30,P.y);e.hp=e.maxHp=1e9;e.frz=0;
  const bs=spawnEnemy(STAGES[0].early[0],P.x-30,P.y);bs.hp=bs.maxHp=1e9;bs.boss=true;bs.frz=0;WD.hush.upd({id:'hush',lv:1,t:0},1/60,P);
  ok(e.frz===1.5,'숨죽인 객석: 괴물이 1.5초 멈춤 ('+e.frz+')');ok(bs.frz===0&&bs.dot>0,'숨죽인 객석: 보스는 멈추지 않고 깎이기만 함 (frz '+bs.frz+', dot '+bs.dot+')');bs.boss=false;
  const h0=P.hp;WD.ovation.upd({id:'ovation',lv:1,t:0},1/60,P);ok(Math.abs((P.hp-h0)-P.maxHp*0.2*P.healM)<1e-6,'기립 박수: 체력 20% 회복 (+'+(P.hp-h0)+' / '+P.maxHp+')');}
 // 차림: 모자·옷색·물건 조합이 곡예사 안에서도, 다른 퇴마사와도 겹치지 않는다
 const seenL=new Set();for(const cid in CHARS){const K=CHARS[cid];for(const Lk of [K.look,...K.branches.flatMap(b=>b.tiers.slice(0,5).map(t=>t.look))]){const k=[Lk.hat,Lk.A,Lk.item].join('|');ok(!seenL.has(k),'차림 겹침 '+cid+' '+k);seenL.add(k);ok(!!HATS[Lk.hat],'없는 모자 '+Lk.hat);ok(!Lk.item||!!ITEMS[Lk.item],'없는 물건 '+Lk.item);}}
 // 글: 한자·조선 낱말 없음
 const texts=[C.name,C.seal,C.trait,C.desc,...C.branches.flatMap(b=>[b.name,...b.tiers.flatMap(t=>[t.name,t.bonus,t.who||''])]),ULT.acrobat.n,ULT.acrobat.g,ULT.acrobat.d,...(STORY.acrobat||['없음']),ENDING.epi.acrobat||'없음',...(JOBTASK.acrobat||['없음'])];
 for(const id of Object.keys(FX.wd)){const w=WD[id];if(w)texts.push(w.name,w.evoName||'',w.evoDesc||'',w.g||'',...(w.desc||[]));}
 for(const id in PD)texts.push(PD[id].name,PD[id].desc);for(const f of FUSE)texts.push(f.n,f.d);
 const BAN=/[\u4e00-\u9fff]|기생|가야금|검무|부채춤|장구|가락|소리꾼|사랑가|진양조|판소리|득음|꽃비|꽃잎|칼바람|검기|신검|검선|산조|화관|노리개|비녀|관기|행수|명창|국창|협기|요괴|엽전|없음/;
 for(const t of texts){const m=String(t).match(BAN);ok(!m,'조선 낱말 「'+(m&&m[0])+'」: '+String(t).slice(0,40));}
 ok(STORY.acrobat&&STORY.acrobat.length===4&&JOBTASK.acrobat&&JOBTASK.acrobat.length===5&&!!ENDING.epi.acrobat,'이야기 4줄 · 과업 이름 5 · 결말 글');
 // 여는 법과 과업
 const tc=TASKS.find(t=>t.rw.unlock==='char:acrobat');ok(tc&&tc.key==='maxStage'&&tc.need===9,'곡예사는 제9막 도달로 열림');
 ok(TASKS.some(t=>t.id==='t_acrobat'&&t.rw.unlock==='w:bassdrum')&&TASKS.some(t=>t.id==='t5_acrobat')&&MAXKEYS.has('tier_acrobat'),'전직 과업');
 ok(!unlocked('char:acrobat'),'새 저장에서는 잠겨 있음');
 // 체험판은 제3막까지라 제9막 도달 조건을 채울 수 없다(따로 막는 코드는 없다)
 ok(TRIAL_END<8,'체험판의 끝('+(TRIAL_END+1)+'막)이 제9막보다 앞');
 // 아이콘
 for(const k of ['hoop','juggle','confetti','bassdrum','plume','chalk','circlet'])ok(!!ICS[k]&&!!ICON[k],'아이콘 '+k);
}
if(fails.length){console.log('FAIL acrobat ('+fails.length+')\n  '+fails.slice(0,30).join('\n  '));process.exitCode=1;}else console.log('PASS acrobat');
