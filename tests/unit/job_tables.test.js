// v0.15 직업 표 밖의 규칙: 인장을 못 새기는 칸(SEAL_OFF)과 각성 종류(awkTypes)가 조선판과 같다. 옛 이름표가 남아 있으면 안 된다.
// (v0.13 의사·v0.14 사냥꾼을 옮길 때 이 두 표를 빠뜨려, 효과 없는 인장·각성이 선택지에 나올 수 있었다)
const fsJ=require('fs');const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
for(const job of ['doctor','hunter','gravedigger','photographer','acrobat']){const FX=JSON.parse(fsJ.readFileSync('tests/fixtures/'+job+'_rules.json','utf8'));
 for(const id in FX.wd)if(FX.wd[id].type==='w')for(const z of ['','*'])ok((SEAL_OFF[id+z]||'')===(FX.seal[id+z]||''),job+' 인장 표 '+id+z+': '+(SEAL_OFF[id+z]||'없음')+' / 조선판 '+(FX.seal[id+z]||'없음'));
 for(const id in FX.fuse)ok((SEAL_OFF[id]||'')===(FX.seal[id]||''),job+' 합공 인장 표 '+id+': '+(SEAL_OFF[id]||'없음')+' / 조선판 '+(FX.seal[id]||'없음'));
 for(const id in FX.awk)ok(awkTypes(id).join()===FX.awk[id].join(),job+' 각성 종류 '+id+': '+awkTypes(id).join()+' / 조선판 '+FX.awk[id].join());}
for(const k in SEAL_OFF)ok(!!WD[k.replace('*','')],'인장 표에 없는 무기 '+k);
for(const k of [...AWK_NONE,...AWK_STATIC])ok(!!WD[k],'각성 표에 없는 기술 '+k);
if(fails.length){console.log('FAIL job_tables ('+fails.length+')\n  '+fails.slice(0,60).join('\n  '));process.exitCode=1;}else console.log('PASS job_tables');
