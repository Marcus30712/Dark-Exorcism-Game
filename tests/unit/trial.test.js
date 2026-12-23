// v0.32 체험판(제1~3막, v0.36)과 완전판(제1~10막): 코드 확인 · 3막에서 멈춤 · 이어 가기 · 원정 · 기록
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
meta.set.story=false;meta.ending={seen:true,epi:Object.keys(CHARS)};
const pTitle=()=>$('#pickTitle').textContent;
// 1. 코드
fullLock();ok(!fullOn(),'처음에는 체험판');
ok(/^[0-9a-f]{14}$/.test(FULL_HASH),'코드는 읽을 수 없는 꼴로만 들어 있음');
for(const w of ['','   ','1234','GASLIGHT','DARKEXORCISM',FULL_HASH,null])ok(!tryCode(w)&&!fullOn(),'틀린 코드가 통과: '+w);
const real=FULL_HASH;FULL_HASH=codeHash('TEST-ab12');
ok(!tryCode('TEST-AB13'),'한 글자 다른 코드');
ok(tryCode('  test ab12 ')&&fullOn(),'대소문자·빈칸·줄표는 가리지 않음');
ok(localStorage.getItem(FULL_KEY)===FULL_HASH,'이 기기에 저장');
ok(!JSON.stringify(meta).includes(FULL_HASH),'저장 코드(진행)에는 섞이지 않음');
FULL_LOADED=undefined;ok(fullOn(),'다시 켜도 완전판');
localStorage.setItem(FULL_KEY,'1');FULL_LOADED=undefined;ok(!fullOn(),'저장 칸에 아무 값이나 넣으면 열리지 않음');
if(process.env.FULL_CODE){FULL_HASH=real;fullLock();ok(tryCode(process.env.FULL_CODE),'진짜 코드');FULL_HASH=codeHash('TEST-ab12');}
ok(TRIAL_END===2,'체험판은 제3막까지 '+TRIAL_END);
// 2. 체험판 본편: 3막을 깨면 멈춘다
function clear(st,mode='normal'){newGame('professor',null,0,'normal',mode,7);G.queue.length=0;show(null);G.stage=st;G.bossDone=true;G.clearT=undefined;G.kills=321;G.coins=77;G.P.lvl=33;if(mode==='rush')rushNext();else openTavern();}
fullLock();
for(let s=0;s<TRIAL_END;s++){clear(s);ok(modal==='tavern',(s+1)+'막 뒤는 선술집 (지금 '+modal+')');}

clear(TRIAL_END);ok(modal==='pick'&&pTitle()==='체험판은 여기까지입니다','3막 뒤 체험판 창 ('+modal+' '+pTitle()+')');
ok(pickFns.length===2,'고를 것 둘');ok(/제4막/.test($('#pickLede').textContent),'이어질 막 안내 '+$('#pickLede').textContent);
// 2-1. 코드를 넣고 이어 간다
pickFns[0]();ok(modal==='code','코드 창');
$('#codeIn2').value='nope';$('#codeGo2').onclick();ok(modal==='code'&&!fullOn()&&$('#codeMsg2').textContent==='코드가 맞지 않습니다. 다시 확인해 주세요.','틀리면 그 창에 남음');
$('#codeBack').onclick();ok(modal==='pick','돌아가기');
pickFns[0]();$('#codeIn2').value='test-ab12';$('#codeGo2').onclick();
ok(fullOn()&&modal==='tavern','맞으면 선술집으로 (지금 '+modal+')');ok(G.stage===TRIAL_END&&G.P.lvl===33&&!G.over,'하던 출정 그대로');
nextStage();ok(G.stage===3&&G.P.lvl===33,'제4막으로');
clear(TRIAL_END);ok(modal==='tavern','완전판은 3막 뒤에도 선술집');
clear(ACT1_END);ok(modal==='pick'&&/밤의 백작을 걷어/.test(pTitle()),'완전판은 10막 뒤 끝없는 밤');
// 2-2. 여기서 마친다
fullLock();clear(TRIAL_END);const c0=meta.coins,cl=meta.stats.clears||0,cm0=meta.curseMax;pickFns[1]();
ok(G.over&&modal==='over','마치면 결과 창');ok(meta.coins>c0+77,'실링을 받음');
ok((meta.stats.clears||0)===cl&&meta.curseMax===cm0,'10막 평정으로 세지 않음');
ok($('#overTitle').textContent==='체험판을 끝까지 버텼다','결과 제목 '+$('#overTitle').textContent);
ok(meta.arch.runs[0].tr===1&&runLine(meta.arch.runs[0]).res==='체험판 완주 · 제3막','기록관 '+runLine(meta.arch.runs[0]).res);
ok(!/실려 왔/.test(npcReact('jumo')||'실려 왔'),'안주인이 쓰러졌다고 하지 않음');
// 3. 원정: 세 번째까지
clear(1,'rush');ok(G.stage===2&&modal==='pick'&&!/체험판/.test(pTitle()),'두 번째 뒤 세 번째');
ok(/3 \/ 3/.test($('#pickEye').textContent),'체험판 원정은 3번 '+$('#pickEye').textContent);
{const src=rushRound.toString();ok(/rushEnd\(\)/.test(src)&&!/ACT1_END/.test(src),'원정 고르기도 rushEnd()를 따름');}
clear(2,'rush');ok(modal==='pick'&&pTitle()==='체험판은 여기까지입니다','세 번째 뒤 체험판 창');
const rb=meta.stats.rushClear||0;pickFns[1]();ok(G.over&&(meta.stats.rushClear||0)===rb,'원정 완주로 세지 않음');
clear(2,'rush');pickFns[0]();$('#codeIn2').value='test-ab12';$('#codeGo2').onclick();ok(G.stage===3&&modal==='pick'&&/네 번째|4번째/.test(pTitle()),'코드를 넣으면 네 번째로 '+pTitle());
// 3-1. 예전 체험판(제5막)에서 마친 기록은 그대로 읽힘
ok(runLine({...meta.arch.runs[0],mode:'normal',tr:1,stage:4}).res==='체험판 완주 · 제5막','옛 기록');
// 4. 시작 화면
fullLock();show('title');renderTitle();ok(!$('#codeBox').hidden&&$('#fullBox').hidden,'체험판 칸');
$('#codeIn').value='zzz';$('#codeGo').onclick();ok($('#codeMsg').textContent==='코드가 맞지 않습니다. 다시 확인해 주세요.','시작 화면에서 틀림');
$('#codeIn').value='TESTAB12';$('#codeGo').onclick();ok($('#codeBox').hidden&&!$('#fullBox').hidden,'완전판 칸');
// 5. 자판: 코드를 치는 동안 게임이 글쇠를 먹지 않음
fullLock();clear(TRIAL_END);armUntil=0;__keydown({key:'2',code:'Digit2',target:{tagName:'INPUT',className:'codein'}});ok(!G.over&&modal==='pick','입력란에서 누른 숫자가 창을 고르지 않음');
console.log(fails.length?'FAIL trial | '+fails.join(' | '):'PASS trial');if(fails.length)process.exitCode=1;
