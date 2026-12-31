// v0.1 괴물 출처: 도감에 실리는 괴물 68종 모두 이름·설명이 있고, 출처(src 칸 또는 설명 속 「출처:」)가 있으며, 한자와 조선판 낱말이 없다.
// (조선판 yokai_src 시험의 짝. 출처 대조표는 docs/sources.md)
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const BAN=/[\u4e00-\u9fff]|한국민족문화대백과|한국민속대백과|산해경|도깨비|귀신|요괴|조선|한양|범이 |곰나루|백두|근정전|드므|대통|죽통|부적으로|여제|삼국유사/;
let n=0;for(const id of DOGAM_IDS){const e=EN[id];n++;
 ok(e&&e.n&&e.d,id+' 이름·설명');if(!e)continue;
 const all=e.n+' '+e.d+' '+(e.src||'');const m=all.match(BAN);ok(!m,id+' 「'+(m&&m[0])+'」: '+all.slice(0,50));
 ok(!!e.src||/출처: /.test(e.d),id+'('+e.n+') 출처 없음');}
ok(n===78,'도감 78종 ('+n+')'); // v0.77 곁가지 보스 둘, v0.78 셋, v0.79 둘, v0.83 둘, v0.84 하나
const names=DOGAM_IDS.map(id=>EN[id].n);ok(new Set(names).size===names.length,'이름 겹침 '+names.filter((x,i)=>names.indexOf(x)!==i));
for(const s of STAGES)ok(!/한양|대숲|범 나오는|나루|산사|백두|동해|저승|근정전/.test(s.name),'막 이름 '+s.name);
if(fails.length){console.log('FAIL monster_src ('+fails.length+')\n  '+fails.slice(0,25).join('\n  '));process.exitCode=1;}else console.log('PASS monster_src ('+n+'종)');
