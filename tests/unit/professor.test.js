// v0.1 교수: 이름·차림은 새로, 규칙·수치는 조선판 교수 그대로(tests/fixtures/seonbi_numbers.json).
const fs=require('fs');const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const C=CHARS.professor;ok(!!C&&C.name==='교수'&&C.seal==='P'&&C.start==='inkshot','교수 · 봉인 P · 시작 무기 잉크 탄환');
const B={};C.base(B);ok(B.cd===0.9&&B.maxHp===90,'기본 능력치는 교수와 같음 '+JSON.stringify(B));
ok(C.branches.map(b=>b.name).join()==='학회의 길,탐정의 길','갈래 이름 '+C.branches.map(b=>b.name));
ok(C.branches[0].tiers.slice(0,5).map(t=>t.name).join()==='왕립학회 회원,흠정 교수,학장,왕립학회장,현자','학회의 길 직함');
ok(C.branches[1].tiers.slice(0,5).map(t=>t.name).join()==='사설 탐정,경감,총경,치안판사,경시총감','탐정의 길 직함');
ok(C.branches[0].tiers[0].skill==='latin'&&C.branches[1].tiers[0].skill==='warrant','1차 전직 기술');
// 차림: 모자·옷색·물건 조합이 서로 다르고, 조선 모자·물건 부품을 쓰지 않는다
const looks=[C.look,...C.branches.flatMap(b=>b.tiers.slice(0,5).map(t=>t.look))],seen=new Set();
for(const L of looks){const k=[L.hat,L.A,L.item].join('|');ok(!seen.has(k),'차림 겹침 '+k);seen.add(k);ok(!!HATS[L.hat],'없는 모자 '+L.hat);ok(!L.item||!!ITEMS[L.item],'없는 물건 '+L.item);}
for(const h of ['gat','samo','jeongja'])ok(!HATS[h],'조선 모자 부품 '+h+'가 남아 있음');
for(const i of ['brush','mapae'])ok(!ITEMS[i],'조선 물건 부품 '+i+'가 남아 있음');
// 글: 교수에 딸린 이름·설명에 한자와 조선 낱말이 없다
const texts=[C.name,C.seal,C.trait,C.desc,...C.branches.flatMap(b=>[b.name,...b.tiers.flatMap(t=>[t.name,t.bonus])]),ULT.professor.n,ULT.professor.g,ULT.professor.d,...STORY.professor,ENDING.epi.professor,...JOBTASK.professor];
for(const id in WD){const w=WD[id];texts.push(w.name,w.evoName||'',w.evoDesc||'',w.g||'',...(w.desc||[]));}
for(const id in PD)texts.push(PD[id].name,PD[id].desc);
for(const f of FUSE)texts.push(f.n,f.d);
const BAN=/[\u4e00-\u9fff]|선비|유생|먹탄|벼루|붓|부채|서찰|교지|투호|윷|방패연|제기|방울|각궁|화살|신기전|약탕|인삼|짚신|갓|윤도|서책|호리병|연적|홍패|낙관|천자문|훈민|마패|어사|역졸|오랏줄|탄핵|어명|요괴|엽전|보패/;
for(const t of texts){const m=String(t).match(BAN);ok(!m,'조선 낱말 「'+(m&&m[0])+'」: '+String(t).slice(0,40));}
ok(!/[\u4e00-\u9fff\u3131-\u318e]/.test(LATIN+ALPHA)&&ALPHA.length===26,'떨어지는 글자는 라틴 글자');
// 수치: 무기·기술을 Lv1~5·진화로 한 번씩 돌려 나온 피해 합이 조선판 짝과 같다
const FIX=JSON.parse(fs.readFileSync('tests/fixtures/seonbi_numbers.json','utf8'));
// @include tests/lib/prof_numbers.js
const now=profNumbers();
for(const k in FIX.map){const a=FIX.num[k],b=now[FIX.map[k]];ok(JSON.stringify(a)===JSON.stringify(b),'수치 다름 '+k+'→'+FIX.map[k]+': '+JSON.stringify(a)+' / '+JSON.stringify(b));}
ok(Object.keys(FIX.map).length>=22,'견준 무기·기술 수 '+Object.keys(FIX.map).length);
if(fails.length){console.log('FAIL professor ('+fails.length+')\n  '+fails.slice(0,25).join('\n  '));process.exitCode=1;}else console.log('PASS professor');
