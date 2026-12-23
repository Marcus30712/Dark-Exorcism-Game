// v0.2 그림: 무기·유물 아이콘이 이름에 맞게 새로 그려졌다.
// - 무기 28 · 유물 24(v0.39 사진사 무기 4 · 유물 3 더함. 그 전: v0.13 의사 무기 4 · 유물 3, v0.14 사냥꾼 무기 4 · 유물 4, v0.15 묘지기 무기 4 · 유물 3 더함) 모두 8×8 격자 아이콘이 있고 팔레트 글자만 쓴다
// - 새로 그리기로 한 아이콘은 조선판 짝의 그림(tests/fixtures/joseon_icons.json)과 다르다
// - 서로 똑같은 아이콘이 없다
const fs=require('fs');const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const OLD=JSON.parse(fs.readFileSync('tests/fixtures/joseon_icons.json','utf8'));
const ids=[...Object.keys(WD).filter(k=>WD[k].type==='w'&&!/^f_/.test(k)),...Object.keys(PD)];
ok(ids.length===59,'무기 32 + 유물 27 ('+ids.length+')');
const seen={};
for(const id of ids){const g=IR[id];ok(Array.isArray(g)&&g.length===8&&g.every(r=>r.length===8),id+' 8×8 격자');if(!g)continue;
 ok(g.every(r=>[...r].every(c=>c==='.'||PAL[c])),id+' 팔레트에 없는 글자');
 const k=g.join('/');ok(!seen[k],id+' 가 '+seen[k]+' 와 같은 그림');seen[k]=id;}
// 조선판 그림을 그대로 둬도 뜻이 통하는 것(종 · 로켓 · 플라스크 · 편지 · 나침반 · 책 · 화약통)은 그대로 둔다
const KEEP=new Set(['handbell','congreve','reagent','telegram','compass','tome','powder']);
for(const id of [...ids,'tteok','makgeolli','santong']){if(KEEP.has(id)||!OLD[id])continue;ok(IR[id].join('/')!==OLD[id].join('/'),id+' 아이콘이 조선판 그림 그대로');}
ok(Object.keys(OLD).length>=24,'견줄 옛 그림 수 '+Object.keys(OLD).length);
if(fails.length){console.log('FAIL icons_west ('+fails.length+')\n  '+fails.slice(0,30).join('\n  '));process.exitCode=1;}else console.log('PASS icons_west');
