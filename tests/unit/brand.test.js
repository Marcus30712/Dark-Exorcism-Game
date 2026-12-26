// v0.1 이름: 조선판 이름·저장 칸·캐시 이름이 남지 않고, 제목은 「어둠 퇴마록 / DARK EXORCISM」(한자 없음), 저작권 글이 약속대로다.
const fs=require('fs');const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const files=['sw.js','build.py','manifest.webmanifest','tests/harness.js','tests/run_unit.sh','src/shell.html',...fs.readdirSync('src/js').map(f=>'src/js/'+f)];
for(const f of files){const s=fs.readFileSync(f,'utf8');
 for(const re of [/joseon/i,/JTM1/,/jtm-/,/조선퇴마 수첩/,/Fullcharge13/i,/Arthur/]){const m=s.match(re);ok(!m,f+' 에 「'+(m&&m[0])+'」');}}
ok(SAVE_KEY==='dark-exorcism-v1'&&SAVE_BAK==='dark-exorcism-v1-bak'&&SAVE_BROKEN==='dark-exorcism-v1-broken'&&SAVE_UNDO==='dark-exorcism-v1-undo','저장 칸 이름 '+SAVE_KEY);
ok(DIAG_KEY==='dark-exorcism-diag','오류 기록 칸 '+DIAG_KEY);
ok(SAVE_CODE_HEAD==='DEX1:','저장 코드 머리글 '+SAVE_CODE_HEAD);
ok(GAME_VER==='v0.65','판 번호 '+GAME_VER);
const man=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'));
ok(man.name==='Dark Exorcism'&&man.short_name==='Dark Exorcism','앱 이름 '+man.name+' / '+man.short_name);
const sh=fs.readFileSync('src/shell.html','utf8');
const title=(sh.match(/<section class="screen" id="title">[\s\S]*?<p class="lede"/)||[''])[0];
ok(/어둠 퇴마록/.test(title.replace(/<[^>]+>/g,''))&&/DARK EXORCISM/.test(title),'시작 화면 제목에 「어둠 퇴마록」과 DARK EXORCISM');
ok(!/[\u4e00-\u9fff]/.test(title),'시작 화면 제목에 한자 없음');
ok(/<title>어둠 퇴마록 · DARK EXORCISM<\/title>/.test(sh),'탭 제목');
const sw=fs.readFileSync('sw.js','utf8');
ok(sw.includes("const CACHE='dark-"+GAME_VER+"';"),'캐시 이름이 dark-'+GAME_VER+'가 아님');
ok(/k\.startsWith\('dark-'\)/.test(sw),'서비스 워커는 제 캐시(dark-)만 지운다 — 같은 주소의 다른 게임 캐시를 건드리지 않음');
const lic=fs.existsSync('LICENSE')?fs.readFileSync('LICENSE','utf8'):'';
ok(lic.split('\n')[0]==='Copyright © 2026 Marcus30712. All rights reserved.','LICENSE 첫 줄: '+lic.split('\n')[0]);
ok(fs.existsSync('NOTICE.md')&&/All rights reserved/.test(fs.readFileSync('NOTICE.md','utf8')),'NOTICE.md');
if(fails.length){console.log('FAIL brand ('+fails.length+')\n  '+fails.slice(0,30).join('\n  '));process.exitCode=1;}else console.log('PASS brand');
