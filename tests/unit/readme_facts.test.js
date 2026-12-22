// README 「한눈에 보기」의 숫자와 이름이 게임과 같은지 (v0.1 때 숫자가 v0.23까지 남아 있던 것을 막음)
const fs=require('fs');const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const RD=fs.readFileSync('README.md','utf8');const WL=Object.values(WD);
const N={'무기':WL.filter(d=>d.type==='w'&&!d.fuse).length,'진화':WL.filter(d=>d.type==='w'&&!d.fuse&&d.evo).length,'합공':FUSE.length,'유물':Object.keys(PD).length,'전직 기술':WL.filter(d=>d.type==='c').length,'별자리의 가호':Object.keys(BLESS).length,'타로 카드':Object.keys(CARDS).length,'불길한 카드':Object.keys(HYUNG).length,'동물 동무':Object.keys(PETS).length};
const line=(RD.match(/- \*\*성장\*\*:.*/)||[''])[0];
for(const k in N){const m=line.match(new RegExp(k+' (\\d+)'));ok(m&&+m[1]===N[k],k+': README '+(m?m[1]:'없음')+' · 게임 '+N[k]);}
ok(RD.includes('**괴물**: '+DOGAM_IDS.length+'종'),'괴물 수 '+DOGAM_IDS.length);
for(const s of STAGES)ok(RD.includes(s.name)&&RD.includes(EN[s.boss].n),'막·보스 이름 '+s.name+'·'+EN[s.boss].n);
for(const c in CHARS)ok(RD.includes(CHARS[c].name)&&CHARS[c].branches.every(b=>RD.includes(b.name)),'퇴마사 '+CHARS[c].name);
for(const k in HELPERS)ok(RD.includes(NPCS[HELPERS[k].npc].n)&&RD.includes(HELPERS[k].ride),'조력자 '+NPCS[HELPERS[k].npc].n+'·'+HELPERS[k].ride);
ok(!/한눈에 보기 \(v/.test(RD),'제목에 판 번호를 적지 않음(낡기 쉬움)');
for(const m of RD.matchAll(/\((docs\/[^)]+|[A-Z]+\.?m?d?)\)|src="([^"]+)"/g)){const f=m[1]||m[2];ok(fs.existsSync(f),'없는 파일 '+f);}
if(fails.length){console.log('FAIL readme_facts ('+fails.length+')\n  '+fails.join('\n  '));process.exitCode=1;}else console.log('PASS readme_facts '+JSON.stringify(N));
