// v0.3 괴물 그림: 도감의 괴물 68종 모두 조선퇴마록에서 같은 자리에 있던 요괴의 그림(tests/fixtures/joseon_monster_art.json)과 다르고,
// 조선판의 어느 요괴 그림과도 같지 않다. 괴물끼리도 그림이 겹치지 않는다(같은 종류라 함께 쓰기로 한 짝만 빼고).
const fs=require('fs');const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const OLD=JSON.parse(fs.readFileSync('tests/fixtures/joseon_monster_art.json','utf8'));const oldSet=new Set(Object.values(OLD));
const sig=id=>{const e=EN[id];return (e.frames?e.frames[0]:TPL[e.t]).join('/');};
const SHARE=[['dungap','honjwi'],['hwangchung','sikinchung']];   // 쥐 두 종 · 무덤 벌레와 어미는 색만 다름
const seen={};let n=0;
for(const id of DOGAM_IDS){if(EN[id].c==='s')continue; // v0.77 곁가지 보스는 조선판에 짝이 없고 큰 그림(BIG)으로 그린다: side_codex 시험이 본다
 n++;const s=sig(id);
 ok(s!==OLD[id],EN[id].n+'('+id+'): 조선판 짝과 같은 그림');
 ok(!oldSet.has(s),EN[id].n+'('+id+'): 조선판에 있던 그림');
 if(seen[s]&&!SHARE.some(p=>p.includes(id)&&p.includes(seen[s])))fails.push(EN[id].n+' 와 '+EN[seen[s]].n+' 의 그림이 같음');seen[s]=seen[s]||id;
 const e=EN[id];const g=e.frames?e.frames:[TPL[e.t]];
 for(const f of g){const w=f[0].length;ok(f.every(r=>r.length===w),id+' 줄 길이가 들쭉날쭉');}
 if(e.frames&&e.frames.length>1)ok(e.frames.length===3&&e.frames.every(f=>f.length===e.frames[0].length&&f[0].length===e.frames[0][0].length),id+' 세 장면의 크기가 같아야 함');}
ok(n===68,'68종 ('+n+')');
for(const id of ['jwclone','jwshade'])ok(sig(id)!==OLD[id],id+' 조선판 그림');
if(fails.length){console.log('FAIL monster_art ('+fails.length+')\n  '+fails.slice(0,12).join('\n  ')+(fails.length>12?'\n  …':''));process.exitCode=1;}else console.log('PASS monster_art ('+n+'종)');
