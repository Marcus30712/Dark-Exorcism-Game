// README 「한눈에 보기」의 숫자와 이름이 게임과 같은지 (v0.1 때 숫자가 v0.23까지 남아 있던 것을 막음)
// v0.39 자세한 목록은 docs/game-facts.md로 옮김
const fs=require('fs');const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const RM=fs.readFileSync('README.md','utf8'),RD=fs.readFileSync('docs/game-facts.md','utf8');const WL=Object.values(WD);
const N={'무기':WL.filter(d=>d.type==='w'&&!d.fuse).length,'진화':WL.filter(d=>d.type==='w'&&!d.fuse&&d.evo).length,'합공':FUSE.length,'유물':Object.keys(PD).length,'전직 기술':WL.filter(d=>d.type==='c').length,'별자리의 가호':Object.keys(BLESS).length,'타로 카드':Object.keys(CARDS).length,'불길한 카드':Object.keys(HYUNG).length,'동물 동무':Object.keys(PETS).length};
const line=(RD.match(/- \*\*성장\*\*:.*/)||[''])[0];
for(const k in N){const m=line.match(new RegExp(k+' (\\d+)'));ok(m&&+m[1]===N[k],k+': README '+(m?m[1]:'없음')+' · 게임 '+N[k]);}
ok(RD.includes('**괴물**: '+DOGAM_IDS.length+'종'),'괴물 수 '+DOGAM_IDS.length);
for(const s of STAGES)ok(RD.includes(s.name)&&RD.includes(EN[s.boss].n),'막·보스 이름 '+s.name+'·'+EN[s.boss].n);
for(const c in CHARS)ok(RD.includes(CHARS[c].name)&&CHARS[c].branches.every(b=>RD.includes(b.name)),'퇴마사 '+CHARS[c].name);
for(const k in HELPERS)ok(RD.includes(NPCS[HELPERS[k].npc].n)&&RD.includes(HELPERS[k].ride),'조력자 '+NPCS[HELPERS[k].npc].n+'·'+HELPERS[k].ride);
ok(!/한눈에 보기 \(v/.test(RM),'제목에 판 번호를 적지 않음(낡기 쉬움)');
{const tiers=Object.values(CHARS).flatMap(c=>c.branches.flatMap(b=>b.tiers)).length;ok(RM.includes('전직 '+tiers)&&RM.includes('괴물 '+DOGAM_IDS.length+'종')&&Object.values(CHARS).every(c=>RM.includes(c.name)),'README 표의 숫자');ok(RM.includes('제1막~제'+(TRIAL_END+1)+'막'),'README 체험판 범위');ok(RM.split('\n').length<60,'README가 다시 길어짐 '+RM.split('\n').length);}
{const u=UPG.length,p=Object.keys(PS).length*3,mm=RD.match(/공통 수련 (\d+).*개인 수련 (\d+)/);ok(mm&&+mm[1]===u&&+mm[2]===p,'수련장: 문서 '+(mm?mm[1]+'·'+mm[2]:'없음')+' · 게임 '+u+'·'+p);for(const c in PS)ok(['a','b','c'].every(k=>RD.includes(PS[c][k].n)),'개인 수련 이름 '+c);ok(RM.includes('개인 수련 '+p),'README 표의 개인 수련');}
{const SR=fs.readFileSync('docs/sources.md','utf8');for(const c in CHARS)for(const b of CHARS[c].branches){const t=b.tiers[5];ok(RD.includes(t.name),'안내 문서에 마지막 전직 '+t.name);ok(SR.includes(t.name)&&t.src.every(u=>SR.includes(u)),'출처표에 '+t.name);}} // v0.52
for(const m of RM.matchAll(/\((docs\/[^)]+|[A-Z]+\.?m?d?)\)|src="([^"]+)"/g)){const f=m[1]||m[2];ok(fs.existsSync(f),'없는 파일 '+f);}
if(fails.length){console.log('FAIL readme_facts ('+fails.length+')\n  '+fails.join('\n  '));process.exitCode=1;}else console.log('PASS readme_facts '+JSON.stringify(N));
