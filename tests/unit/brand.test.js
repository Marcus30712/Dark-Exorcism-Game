// v0.1 이름: 조선판 이름·저장 칸·캐시 이름이 남지 않고, 제목은 「어둠 퇴마록 / DARK EXORCISM」(한자 없음), 저작권 글이 약속대로다.
const fs=require('fs');const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const files=['sw.js','build.py','manifest.webmanifest','tests/harness.js','tests/run_unit.sh','src/shell.html',...fs.readdirSync('src/js').map(f=>'src/js/'+f)];
for(const f of files){const s=fs.readFileSync(f,'utf8');
 for(const re of [/joseon/i,/JTM1/,/jtm-/,/조선퇴마 수첩/,/Fullcharge13/i,/Arthur/]){const m=s.match(re);ok(!m,f+' 에 「'+(m&&m[0])+'」');}}
ok(SAVE_KEY==='dark-exorcism-v1'&&SAVE_BAK==='dark-exorcism-v1-bak'&&SAVE_BROKEN==='dark-exorcism-v1-broken'&&SAVE_UNDO==='dark-exorcism-v1-undo','저장 칸 이름 '+SAVE_KEY);
ok(DIAG_KEY==='dark-exorcism-diag','오류 기록 칸 '+DIAG_KEY);
ok(SAVE_CODE_HEAD==='DEX1:','저장 코드 머리글 '+SAVE_CODE_HEAD);
ok(GAME_VER==='v0.76','판 번호 '+GAME_VER);
const man=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'));
ok(man.name==='Dark Exorcism'&&man.short_name==='Dark Exorcism','앱 이름 '+man.name+' / '+man.short_name);
const sh=fs.readFileSync('src/shell.html','utf8');
// 링크 미리보기: 적힌 그림이 저장소에 있고, 적힌 크기와 같고, 가로로 긴 카드에 잘리지 않는 비율(1.91:1)이고, 받기 가볍다
{const og=k=>(sh.match(new RegExp('<meta property="og:'+k+'" content="([^"]*)"'))||[])[1]||'',home=og('url'),im=og('image');ok(im.startsWith(home+'docs/app/'),'미리보기 그림 주소 '+im);const f=im.slice(home.length);
 if(!/link-preview/.test(f)||!fs.existsSync(f))ok(false,'새 미리보기 그림이 걸려 있지 않음 '+f);else{const b=fs.readFileSync(f),w=b.readUInt32BE(16),h=b.readUInt32BE(20);ok(w===+og('image:width')&&h===+og('image:height'),'적힌 크기와 다름 '+w+'x'+h);ok(Math.abs(w/h-1200/630)<.01&&w>=1200,'미리보기 비율 '+w+'x'+h);ok(b.length<300000,'너무 무거움 '+b.length);ok(og('image:alt').length>5,'그림 설명');}}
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
