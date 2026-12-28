// v0.11 홈 화면 앱의 업데이트 확인: 새 판이 나오면 시작 화면에 알리고, 누르면 새 판으로 바꾼다
const fsU=require('fs');const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
(async()=>{
 ok(typeof verNewer==='function','verNewer');
 if(typeof verNewer==='function'){
  ok(verNewer('v0.10','v0.9')===true,'v0.10 > v0.9');ok(verNewer('v0.9','v0.10')===false,'v0.9 < v0.10');ok(verNewer('v0.10','v0.10')===false,'같은 판');
  ok(verNewer('v0.10.1','v0.10')===true,'v0.10.1 > v0.10');ok(verNewer('v1.0','v0.99')===true,'v1.0 > v0.99');ok(verNewer('','v0.1')===false&&verNewer(undefined,'v0.1')===false,'빈 값은 새 판 아님');}
 // 빌드가 판 번호 파일을 만든다
 let vj=null;try{vj=JSON.parse(fsU.readFileSync('version.json','utf8'));}catch(e){}
 ok(vj&&vj.ver===GAME_VER,'version.json 의 판 번호가 게임과 같음 ('+(vj&&vj.ver)+' / '+GAME_VER+')');
 ok(/version\.json/.test(fsU.readFileSync('sw.js','utf8')),'sw.js 가 version.json 을 저장본으로 답하지 않게 따로 다룸');
 ok(/version\.json/.test(fsU.readFileSync('build.py','utf8')),'build.py 가 version.json 을 맞춤');
 ok(typeof checkUpdate==='function'&&typeof applyUpdate==='function','checkUpdate · applyUpdate');
 if(typeof checkUpdate==='function'){
  const bar=$('#updBar');let asked=[];const f0=globalThis.fetch;const toasts=[];const t0=toast;toast=(t)=>{toasts.push(String(t));};
  const serve=ver=>{globalThis.fetch=(u,o)=>{asked.push([String(u),o&&o.cache]);return Promise.resolve({ok:true,json:()=>Promise.resolve({ver})});};};
  show('title');
  serve(GAME_VER);bar.hidden=true;await checkUpdate();ok(bar.hidden===true,'같은 판이면 알림 없음');
  ok(asked.length===1&&/version\.json\?/.test(asked[0][0])&&asked[0][1]==='no-store','저장본을 거치지 않고 물어봄 ('+JSON.stringify(asked[0])+')');
  await checkUpdate(true);ok(toasts.some(t=>/최신/.test(t)),'직접 확인하면 「최신 판」이라고 알려 줌 ('+toasts.join('|')+')');
  serve('v99.0');await checkUpdate();ok(bar.hidden===false,'새 판이 있으면 시작 화면에 알림');ok(/v99\.0/.test($('#updText').textContent),'알림에 새 판 번호 ('+$('#updText').textContent+')');
  // v0.41 팝업: 바뀐 점·기록 안내·두 단추. 「나중에」면 이번에는 다시 뜨지 않고 작은 띠만 남음
  {const pop=$('#updPop');ok(!!pop&&pop.hidden===false,'새 판이면 팝업');ok(/v99\.0/.test($('#updPopVer').textContent),'팝업에 새 판 번호');
   meta.coins=340;pop.hidden=true;UPD.later=null;globalThis.fetch=()=>Promise.resolve({ok:true,json:()=>Promise.resolve({ver:'v99.0',note:['새 막 <b>하나</b>','둘',3,'넷','다섯']})});await checkUpdate();
   ok(pop.hidden===false&&/340/.test($('#updRec').textContent)&&/과업 \d+/.test($('#updRec').textContent),'내 기록 숫자 ('+$('#updRec').textContent+')');
   ok(updNotes({note:['새 막 <b>하나</b>','둘',3,'넷','다섯']}).join('|')==='새 막 <b>하나</b>|둘|넷','바뀐 점은 글만, 셋까지');ok(updNotes({}).length===0&&updNotes({note:'x'}).length===0,'바뀐 점이 없어도 됨');
   $('#updLater').onclick();ok(pop.hidden===true&&bar.hidden===false,'「나중에」 → 팝업 닫힘, 띠는 남음');await checkUpdate();ok(pop.hidden===true,'같은 새 판은 다시 띄우지 않음');
   await checkUpdate(true);ok(pop.hidden===true,'설정에서 확인할 때는 글로만 알림');
   serve('v99.1');await checkUpdate();ok(pop.hidden===false,'더 새로운 판이 나오면 다시 알림');pop.hidden=true;
   // 다시 열린 뒤의 확인 말
   const T=toasts;T.length=0;localStorage.setItem('dark-exorcism-upd',GAME_VER);updWelcome();ok(T.some(t=>t.includes(GAME_VER)&&/기록은 그대로/.test(t)),'새 판으로 열리면 기록이 그대로라고 알려 줌 ('+T.join('|')+')');ok(localStorage.getItem('dark-exorcism-upd')===null,'한 번만');
   T.length=0;localStorage.setItem('dark-exorcism-upd','v98.0');UPD.later=null;updWelcome();ok(T.some(t=>/잠시 뒤/.test(t))&&UPD.later==='v98.0','아직 옛 판이 열리면 그렇게 알리고 팝업을 되풀이하지 않음');}
  ok(JSON.stringify(JSON.parse(fsU.readFileSync('version.json','utf8')).note)===JSON.stringify(WHATS_NEW)&&WHATS_NEW.length>0&&WHATS_NEW.length<4,'version.json 에 바뀐 점이 실림');
  {const en=JSON.parse(fsU.readFileSync('version.json','utf8')).note_en;ok(JSON.stringify(en)===JSON.stringify(WHATS_NEW_EN)&&en.length===WHATS_NEW.length,'영어로 바뀐 점도 게임 속 글과 똑같이 실림(글 속의 작은따옴표에서 잘리지 않음): '+JSON.stringify(en).slice(0,160));}
  serve('v0.0');bar.hidden=true;await checkUpdate();ok(bar.hidden===true,'더 낮은 판 번호는 무시');
  globalThis.fetch=()=>Promise.reject(new Error('offline'));bar.hidden=true;toasts.length=0;await checkUpdate();ok(bar.hidden===true&&toasts.length===0,'인터넷이 없으면 조용히 넘어감');
  await checkUpdate(true);ok(toasts.some(t=>/확인하지 못/.test(t)),'직접 확인했는데 인터넷이 없으면 그렇게 알려 줌');
  // 판을 하는 중에는 물어보지 않는다
  serve('v99.0');asked=[];newGame('professor',null,0,'normal','normal',3);if(modal)show(null);bar.hidden=true;await checkUpdate();ok(asked.length===0&&bar.hidden===true,'출정 중에는 확인하지 않음');
  // 파일로 직접 연 경우(file://)에는 물어볼 곳이 없다 → 조용히 건너뜀
  {globalThis.location={protocol:'file:'};show('title');asked=[];toasts.length=0;await checkUpdate();ok(asked.length===0,'파일로 열었을 때는 확인하지 않음 ('+asked.length+')');
   await checkUpdate(true);ok(asked.length===0&&toasts.some(t=>/확인하지 못/.test(t)),'직접 눌러도 물어보지 않고 알려 줌');delete globalThis.location;}
  // 받기
  let reloaded=0;const got=[];globalThis.fetch=(u,o)=>{got.push([String(u),o&&o.cache]);return Promise.resolve({ok:true});};
  await applyUpdate(()=>{reloaded++;});ok(reloaded===1,'「지금 받기」를 누르면 새로 고침 ('+reloaded+')');ok(got.some(g=>/index\.html/.test(g[0])&&g[1]==='reload'),'새 index.html 을 저장본 없이 다시 받음');
  globalThis.fetch=()=>Promise.reject(new Error('x'));reloaded=0;await applyUpdate(()=>{reloaded++;});ok(reloaded===1,'받기에 실패해도 새로 고침은 함');
  globalThis.fetch=f0;toast=t0;}
 ok(!!$('#updCheckBtn'),'설정에 「업데이트 확인」 단추');
 console.log(fails.length?'FAIL update_check ('+fails.length+')\n - '+fails.join('\n - '):'PASS update_check');process.exitCode=fails.length?1:0;
})();
