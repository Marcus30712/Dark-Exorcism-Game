// v0.43 앱 아이콘: 네 장의 크기, 매니페스트·화면이 가리키는 파일, 아이콘을 다시 추가할 때의 기록 주의
const fs=require('fs'),fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const size=f=>{const b=fs.readFileSync(f);return b.readUInt32BE(16)+'x'+b.readUInt32BE(20);};
for(const [f,s] of [['icon-180','180x180'],['icon-192','192x192'],['icon-512','512x512'],['icon-maskable-512','512x512']])ok(size('docs/app/'+f+'.png')===s,f+' 크기 '+size('docs/app/'+f+'.png'));
for(const i of JSON.parse(fs.readFileSync('manifest.webmanifest','utf8')).icons)ok(fs.existsSync(i.src.split('?')[0])&&size(i.src.split('?')[0])===i.sizes,'매니페스트 '+i.src);
const shellTx=fs.readFileSync('src/shell.html','utf8');for(const m of shellTx.matchAll(/href="(docs\/app\/[^"]+)"/g))ok(fs.existsSync(m[1].split('?')[0]),'없는 아이콘 '+m[1]);
ok(/id="a2hsKeep"/.test(shellTx)&&/저장 내보내기/.test(shellTx.split('id="a2hsKeep"')[1].slice(0,200)),'아이콘을 지우기 전에 기록을 내보내라는 주의');
if(fails.length){console.log('FAIL app_icon\n  '+fails.join('\n  '));process.exitCode=1;}else console.log('PASS app_icon');
