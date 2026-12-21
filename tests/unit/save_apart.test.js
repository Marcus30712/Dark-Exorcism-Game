// v0.1 저장 분리: 조선퇴마 수첩 저장이 같은 브라우저에 있어도 읽지도 바꾸지도 않는다. 조선판 저장 코드(JTM1:)는 따로 안내한다.
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
// 하네스가 게임을 부르기 전에 넣을 수 없으므로, 여기서 넣고 저장·불러오기를 다시 돌린다
const J={'joseon-toema-v1':JSON.stringify({coins:777,unl:['char:professor','char:mudang'],saveVer:99}),'joseon-toema-v1-bak':'{"coins":776}','joseon-toema-diag':'[{"k":"x"}]'};
for(const k in J)localStorage.setItem(k,J[k]);
const coins0=meta.coins;
saveMeta();
for(const k in J)ok(localStorage.getItem(k)===J[k],k+' 가 바뀜');
ok(meta.coins===coins0&&meta.coins!==777,'조선판 실링을 읽지 않음 ('+meta.coins+')');
ok(typeof localStorage.getItem('dark-exorcism-v1')==='string','제 칸에 저장');
ok(!JSON.parse(localStorage.getItem('dark-exorcism-v1')).unl.includes('char:mudang'),'조선판 해금이 섞이지 않음');
// 조선판 저장 코드를 붙여 넣으면: 불러오지 않고 「다른 게임」이라고 알림
const jtm='JTM1:'+btoa(JSON.stringify({coins:777,saveVer:1}));
ok(saveDecode(jtm)===null,'JTM1 코드는 풀지 않음');
ok(saveLoadFlow(jtm)==='foreign','JTM1 코드 → foreign ('+saveLoadFlow(jtm)+')');
ok(saveLoadFlow('  \n'+jtm+'\n')==='foreign','앞뒤 빈칸이 있어도');
ok(saveLoadFlow('아무 글')==='bad','다른 글은 그대로 bad');
ok(meta.coins===coins0,'실링 그대로');
if(fails.length){console.log('FAIL save_apart ('+fails.length+')\n  '+fails.join('\n  '));process.exitCode=1;}else console.log('PASS save_apart');
