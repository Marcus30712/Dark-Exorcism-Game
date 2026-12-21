// v0.4 남은 조선판 그림을 19세기 고딕풍으로: 물건 아이콘 · 펫 · 인물 차림 · 모자·물건 부품.
const fs=require('fs');const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const OLD=JSON.parse(fs.readFileSync('tests/fixtures/joseon_misc_art.json','utf8'));
// 물건: 실링은 구멍 없는 은화, 돈주머니·나무통·가방은 조선판 그림과 다름
ok(IR.coin[3][3]!=='.'&&IR.coin[4][4]!=='.'&&IR.coin.join('').includes('x')&&!IR.coin.join('').includes('y'),'실링: 구멍 없는 은화');
for(const k of ['coin','pouch','pot','bottari'])ok(IR[k].join('/')!==OLD.IR[k].join('/'),k+' 아이콘이 조선판 그대로');
// 펫: 마스티프 · 검은 고양이 · 올빼미 — 이름·종류·그림(범·곰·새 몸틀을 쓰지 않음)
ok(PETS.tiger.n==='마스티프'&&PETS.tiger.kind==='개','펫 1 '+PETS.tiger.n+'/'+PETS.tiger.kind);
ok(PETS.bear.n==='검은 고양이'&&PETS.bear.kind==='고양이','펫 2 '+PETS.bear.n);
ok(PETS.falcon.n==='올빼미'&&PETS.falcon.kind==='올빼미','펫 3 '+PETS.falcon.n);
for(const t of ['mastiff','blackcat','petowl'])ok(Array.isArray(TPL[t])&&TPL[t].every(r=>r.length===TPL[t][0].length),'몸틀 '+t);
for(const t of ['tiger','bear','bird'])ok(!TPL[t],'조선판 몸틀 '+t+'가 남아 있음');
const petTxt=Object.values(PETS).map(p=>[p.n,p.kind,p.d,...Object.values(p.sk).flat().map(s=>s.n+' '+s.d)].join(' ')).join(' ');
const m=petTxt.match(/범|호랑이|산군|곰|송골매|해동청|포효/);ok(!m,'펫 글에 「'+(m&&m[0])+'」');
// 펫 능력의 수(레벨·개수)는 그대로
ok(Object.values(PETS).every(p=>['a','h','u'].every(g=>p.sk[g].length===2)),'펫 기술 여섯씩 그대로');
// 인물: 마술사는 부채 대신 지팡이, 정령·식구는 조선 모자·물건 부품을 쓰지 않음
ok(JW_LOOK.item==='wand'&&!!ITEMS.wand,'마술사 지팡이');
const GONE_H=['tang','flower','gokkal','helm','crown','gache','hwagwan','jokduri','paraengi'],GONE_I=['fan','gourd'];
for(const h of GONE_H)ok(!HATS[h],'조선 모자 부품 '+h);for(const i of GONE_I)ok(!ITEMS[i],'조선 물건 부품 '+i);
const looks=[JW_LOOK,...Object.values(SKY).map(s=>s.look),...Object.values(NPCS).map(n=>n.look&&n.look()).filter(Boolean)];
for(const L of looks){ok(!!HATS[L.hat],'없는 모자 '+L.hat);ok(!L.item||!!ITEMS[L.item],'없는 물건 '+L.item);}
ok(looks.length>=8,'본 차림 수 '+looks.length);
if(fails.length){console.log('FAIL gothic_art ('+fails.length+')\n  '+fails.slice(0,30).join('\n  '));process.exitCode=1;}else console.log('PASS gothic_art');
