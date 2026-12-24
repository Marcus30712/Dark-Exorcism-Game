// v0.1 덜어내기(v0.13부터 퇴마사를 다시 하나씩 더함 — ROSTER에 적힌 직업만): 다른 직업의 무기·유물·기술·과업·합공과 2부·견습·6차·설화 묶음이 남아 있지 않다.
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const ROSTER=['professor','doctor','hunter','gravedigger','photographer','acrobat'];
const cids=Object.keys(CHARS);ok(cids.join()===ROSTER.join(),'퇴마사는 '+ROSTER.join()+' 뿐: '+cids.join());
for(const c of cids)ok(CHARS[c].branches.length===2&&CHARS[c].branches.every(b=>b.tiers.length===6),c+': 갈래 둘 × 전직 다섯과 마지막 하나');
const skills=new Set(cids.flatMap(c=>CHARS[c].branches.flatMap(b=>b.tiers.map(t=>t.skill))));
for(const id in WD){const d=WD[id];
 if(d.job)ok(cids.includes(d.job),'없는 직업의 무기 '+id+' ('+d.job+')');
 if(d.type==='c')ok(skills.has(id),'주인 없는 전직 기술 '+id);
 if(d.evo)ok(!!PD[d.evo],id+'의 진화 짝 유물 '+d.evo+'가 없음');}
for(const s of skills)ok(WD[s]&&WD[s].type==='c','전직 기술 '+s+'가 무기 표에 없음');
for(const id in PD)if(PD[id].job)ok(cids.includes(PD[id].job),'없는 직업의 유물 '+id);
for(const f of FUSE)ok(WD[f.a]&&WD[f.b],'합공 재료 없음 '+f.a+'+'+f.b);
for(const t of TASKS){const u=t.rw&&t.rw.unlock;if(!u)continue;const [k,v]=u.split(':');
 if(k==='char')ok(!!CHARS[v],'과업 '+t.id+'가 없는 퇴마사를 엶: '+v);
 if(k==='w')ok(!!WD[v],'과업 '+t.id+'가 없는 무기를 엶: '+v);}
ok(STAGES.length===10&&ACT1_END===9&&STAGE_VFX.length===10&&BOSS_HP.length===10,'막은 열 개');
for(const s of STAGES)for(const id of [...s.early,...s.late,s.elite,s.elite2,s.mid,s.boss])ok(!!EN[id],'막에 없는 괴물 '+id);
ok(Object.keys(TALES).length===0,'설화 없음');
for(const n of ['apTick','queueTier6','act2Tick','baekUlt'])ok(eval('typeof '+n)==='undefined',n+'가 남아 있음');
ok(Object.keys(I18N.zh||{}).length===0,'간체 사전 없음');
// v0.18 화면 글에 6차 전직이나 레벨 60 전직이라고 적지 않는다(v0.52부터 여섯째는 레벨 70의 「마지막 전직」)
{const T=require('fs').readFileSync('docs/i18n/원문.json','utf8')+require('fs').readFileSync('src/js/10_ui.js','utf8');for(const bad of ['6차</b>','6차 · 곧','40·50·60에'])ok(!T.includes(bad),'없는 6차 전직 안내가 남음: '+bad);}
if(fails.length){console.log('FAIL trim_roster ('+fails.length+')\n  '+fails.slice(0,30).join('\n  '));process.exitCode=1;}else console.log('PASS trim_roster');
