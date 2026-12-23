// v0.5 그림 검수: 우리 소스의 도트 격자와 그리기 코드가 조선퇴마록과 같지 않다(tests/fixtures/joseon_art_hashes.json = 조선판의 지문).
// 지문은 tools/art_hashes.js로 뽑았다. 시험은 소스를 글자로 읽어(파서 없이) 격자를 찾고, 정한 그리기 함수의 지문을 견준다.
const fs=require('fs'),crypto=require('crypto');const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const J=JSON.parse(fs.readFileSync('tests/fixtures/joseon_art_hashes.json','utf8'));const JG=new Set(J.grids);const hh=s=>crypto.createHash('sha1').update(s).digest('hex').slice(0,12);
// 1) 격자: ['....', '....', …] 꼴의 글자 격자 가운데 조선판과 같은 것
const DEAD={   // 화면에 닿지 않는 길에만 쓰이는 옛 그림 — 그 코드를 걷어 낼 때 함께 지운다(LOG v0.5 「남은 문제」)
 SHIELD_FACE:'없는 무기(등패)의 방패 그림',jukpae:'같음',ugpi:'같음',
 scroll:'설화 출정 소품(설화 없음)',cave:'같음',flower:'같음',well:'같음',grain:'같음',
 SPR_PT:'없는 직업의 소환수',SPR_BS:'같음',SPR_UB:'같음',NAVY:'같음'};
let n=0;const same=[];
for(const f of fs.readdirSync('src/js')){const s=fs.readFileSync('src/js/'+f,'utf8');
 for(const m of s.matchAll(/\[\s*((?:'[.\w]{4,}'\s*,\s*){3,}'[.\w]{4,}')\s*,?\s*\]/g)){const rows=[...m[1].matchAll(/'([.\w]+)'/g)].map(x=>x[1]);
  if(!rows.every(r=>r.length===rows[0].length)||!rows.join('').includes('.'))continue;n++;
  if(JG.has(hh(rows.join('/')))){const line=s.slice(0,m.index).split('\n').length;const name=(s.slice(Math.max(0,m.index-60),m.index).match(/(\w+)\s*[:=]\s*(?:variants\(\s*)?(?:mk\(\s*)?$/)||[])[1]||'?';if(!DEAD[name])same.push(f+':'+line+' '+name);}}}
ok(n>120,'찾은 격자 수 '+n);ok(same.length===0,'조선판과 같은 격자 '+same.length+'개: '+same.slice(0,30).join(', '));
// 2) 그리기 코드: 그림을 그리는 함수·갈래 가운데 아래 것은 조선판과 달라야 한다(엔진 도구 — 체력 막대·숫자·확대 같은 것 — 은 대상이 아님)
const MUST=['vfxLampBody','vfxGroundTiles','drawTitleBg','case pine','case reef','case stele','case letter','case rocket','shrineStatic','case needle','case bead','drawCart','case ball','case bomb','drawShip'];
// v0.22 바다뱀·악몽·밤의 백작은 조선판 그리기 코드가 이름만 바뀌지 않고 남아 있었는데 이 목록에 없어서 놓쳤다. 이제는 그 함수가 아예 없어야 한다
for(const gone of ['drawImugi','drawEoduk','drawGeuseunde'])ok(!new RegExp('function '+gone+'\\(').test(fs.readdirSync('src/js').map(f=>fs.readFileSync('src/js/'+f,'utf8')).join('\n')),gone+' 이 남아 있음');
// v0.31 잉크·사냥개·거머리·알약·뼈톱은 13b_skill_looks.js에서 새로 그린다. 옛 갈래가 남아 있으면 안 된다
{const R13=fs.readFileSync('src/js/13_render.js','utf8');for(const k of ['ink','coin','cup','pill','blade']){ok(!R13.includes("case '"+k+"': {")&&typeof LOOK.shot[k]==='function',k+' 옛 그림이 남음');}}
const src=fs.readdirSync('src/js').map(f=>fs.readFileSync('src/js/'+f,'utf8')).join('\n');
function body(name){let i;if(name.startsWith('case ')){i=src.indexOf("case '"+name.slice(5)+"':");if(i<0)return null;let j=i+6,stop=src.length;const re=/\n\s*(case '|default:)/g;re.lastIndex=i+5;
   // 같은 switch의 다음 갈래까지(갈래가 함께 묶인 경우 다음 줄부터)
   let m;while((m=re.exec(src))){const seg=src.slice(i,m.index);if(/fillRect|fillStyle/.test(seg)){stop=m.index;break;}}return src.slice(i,stop).replace(/\s+/g,' ');}
 i=src.indexOf('function '+name+'(');if(i<0)return null;let d=0,k=src.indexOf('{',i);for(let p=k;p<src.length;p++){if(src[p]==='{')d++;else if(src[p]==='}'){d--;if(!d)return src.slice(i,p+1).replace(/\s+/g,' ');}}return null;}
for(const name of MUST){const b=body(name);ok(!!b,name+' 를 찾지 못함');if(b&&J.fns[name])ok(hh(b)!==J.fns[name],name+' 그리기 코드가 조선판과 같음');}
if(fails.length){console.log('FAIL art_audit ('+fails.length+')\n  '+fails.slice(0,20).join('\n  ').slice(0,1800));process.exitCode=1;}else console.log('PASS art_audit (격자 '+n+'개 · 그리기 코드 '+MUST.length+'개)');
