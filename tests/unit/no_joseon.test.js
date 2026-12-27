// v0.1 조선 낱말 새는지: 화면에 나올 수 있는 글 전부(원문 목록 docs/i18n/원문.json — 표·코드의 _t()·화면 틀)에
// 한자와 조선판 낱말이 없다. 원문 목록은 tools/i18n_keys.py가 빌드에서 뽑는다(빌드 뒤 다시 뽑아야 함).
const fs=require('fs');const fails=[];
const SRC=JSON.parse(fs.readFileSync('docs/i18n/원문.json','utf8'));
const HAN=/[\u4e00-\u9fff]/;
const BAN=['조선','복주머니','약수','비나이다','오색','보따리','복채','산짐승','약방울','한 맺힌','사발','흰 여우','살이꽃','갑·을','<b>갑','<b>을','신발을 빼앗','쇠를 먹','쇠붙이를','뒤 판에서','신기전','약탕','서찰','훈민','정음','윷','^도$','^걸$','^모$','삼두구미','드므','무쇠가','흉살','한양','저잣거리','근정전','경복궁','압록','의금부','판의금부사','산해경','팔도','백두','동해 ','요괴','보패','엽전','주막','떡','닢',
 '선비','유생','무당','기생','백정','의원','장수','상인','견습','도깨비','구미호','이무기','그슨대','저승','이승','성황','서낭','신령','신내림','전우치','(?<!수)도사','도술',
 '점괘','흉괘','산통','액운','막걸리','국밥','정화수','보부상','부적','굿판','굿을','마패','어사','먹탄','벼루','붓','서책','갓','짚신','인삼','윤도','호리병',
 '산신','업신','삼신','조왕','칠성','성주신','청룡','백호','주작','현무','풍백','우사','운사','환웅','반달곰','해동청','포졸','포도청','나리','대감','임금','양반',
 '간지','정월','초하루','장승','장독','옹기','대숲','석등','감투','방망이','씨름','뚝딱','길일','흉년','역마','삼재','문창','6차 전직','2부','북으로','촉음'];
const RE=new RegExp(BAN.map(b=>b).join('|'));
let n=0;for(const k in SRC){n++;const base=k.includes('|')?k.slice(0,k.indexOf('|')):k;
 if(HAN.test(base))fails.push('한자: '+base.slice(0,60)+' ['+SRC[k]+']');
 const m=base.match(RE);if(m)fails.push('「'+m[0]+'」: '+base.slice(0,70)+' ['+String(SRC[k]).slice(0,24)+']');}
if(n<1500)fails.push('원문 수가 너무 적음 '+n);
// v0.75 창 맨 위의 영어 꼬리표(「SMITH」 …)는 _t()를 거치지 않아 위의 목록에 없다: 유물상 창에 「BOPAE」(보패)가 v0.1부터 남아 있었다. 빌드에서 대문자 영어로만 된 글을 모두 모아 로마자로 적은 조선 낱말을 찾는다
{const LAB=new Set([...fs.readFileSync(process.argv[2],'utf8').matchAll(/(?<=['"`>])[A-Z][A-Z &·.'’-]{2,40}(?=['"`<$])/g)].map(m=>m[0].trim())),
 ROMA=/\b(bopae|jumak|mudang|dokk?aebi|gumiho|imugi|toema\w*|joseon|hanyang|seonbi|yangban|[gk]isaeng|baekjeong|uiwon|sangin|jangsu|bujeok|hyunggwae|gilgwae|jeoseung|saja|seonghwang|sans[h]?in|sams[h]?in|jangseung|sinseon|eosa|mapae|yeopjeon|makgeolli|gukbap|bottari|chilseong|cheongnyong|baekho|jujak|hyeonmu|hwando|gwishin|gwisin|byeongja|sinsu|madang)\b/i;
for(const t of ['SMITH','CROSSROADS','TREASURE'])if(!LAB.has(t))fails.push('영어 꼬리표를 모으지 못함: '+t);
for(const t of LAB)if(ROMA.test(t))fails.push('로마자로 남은 조선 낱말: '+t);}
if(fails.length){console.log('FAIL no_joseon ('+fails.length+'/'+n+')\n  '+fails.slice(0,400).join('\n  '));process.exitCode=1;}else console.log('PASS no_joseon ('+n+'개 글)');
