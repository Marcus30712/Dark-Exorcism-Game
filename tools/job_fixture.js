// 조선판 직업의 규칙을 기준값으로 뽑는다(조선판 index.html 위에서 돌린다).
//   JOB=uiwon MAP='{"chim":"scalpel",...}' node tests/harness.js <조선판>/index.html tools/job_fixture.js > tests/fixtures/<새 직업>_rules.json
// 규칙 = 무기·기술의 동작 코드(이름표를 새 이름으로 바꾸고 한글 글귀·공백을 뺀 것), 단계 수, 진화 짝, 전직 보너스, 기본 능력치, 유물 능력치.
const JF_MAP=JSON.parse(process.env.MAP),JF_JOB=process.env.JOB;
const jfNorm=f=>{let s=String(f);for(const a of Object.keys(JF_MAP).sort((x,y)=>y.length-x.length))s=s.replace(new RegExp('(?<![\\w가-힣])'+a+'(?![\\w가-힣])','g'),JF_MAP[a]);
 return s.replace(/'[^'\n]*[가-힣一-鿿][^'\n]*'/g,"''").replace(/\/\/[^\n]*/g,'').replace(/\s+/g,'');};
{const C=CHARS[JF_JOB],out={from:'조선퇴마록 v22.8 '+C.name,job:JF_MAP[JF_JOB],base:{},wd:{},tiers:[],stats:{},fuse:{}};
 C.base(out.base);out.start=JF_MAP[C.start];
 for(const k in JF_MAP){const w=WD[k];if(!w||k.startsWith('f_'))continue;out.wd[JF_MAP[k]]={type:w.type,max:w.max,lock:!!w.lock,evo:w.evo?JF_MAP[w.evo]||w.evo:null,desc:(w.desc||[]).length,upd:jfNorm(w.upd)};}
 out.tiers=C.branches.map(b=>b.tiers.slice(0,5).map(t=>[JF_MAP[t.skill],jfNorm(t.apply)]));
 for(const s in STATS)for(const r in STATS[s])if(JF_MAP[r]&&PD[r]&&PD[r].job===JF_JOB)(out.stats[s]=out.stats[s]||{})[JF_MAP[r]]=STATS[s][r];
 for(const f of FUSE)if(f.job===JF_JOB)out.fuse[JF_MAP[f.id]]={a:JF_MAP[f.a],b:JF_MAP[f.b],cd:f.cd,fx:jfNorm(f.fx)};
 // v0.15 직업 표 밖의 규칙: 인장을 못 새기는 칸(SEAL_OFF)과 각성 종류(awkTypes). 조선판의 연(yeon) 인장은 어둠 퇴마록에서 raven
 out.seal={};out.awk={};
 for(const k in JF_MAP){const w=WD[k];if(!w)continue;
  if(w.type==='c')out.awk[JF_MAP[k]]=awkTypes(k);
  else for(const z of ['','*']){const v=SEAL_OFF[k+z];if(v)out.seal[JF_MAP[k]+z]=v.replace('yeon','raven');}}
 console.log('JOBFIX'+JSON.stringify(out));}
