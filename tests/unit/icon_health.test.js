// v0.16 그림 점검: 연결된 그림이 실제로 있는지(없으면 아이폰에서 물음표 네모), 어두운 칸에서 보이는지, 부리 가면이 얼굴에 있는지
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
// 1) 선술집 물건·과업 휘장의 아이콘이 모두 있다
for(const it of TAVERN)ok(!!ICON[TAV_ICON[it.id]],'선술집 「'+it.n+'」의 그림 '+TAV_ICON[it.id]+' 이 없음 → 물음표 네모');
for(const k in TASK_IC)if(TASK_IC[k][0]==='icon')ok(!!ICON[TASK_IC[k][1]],'과업 휘장 '+k+'의 그림 '+TASK_IC[k][1]+' 이 없음');
for(const k in WD)if(WD[k].type==='w')ok(!!ICON[k],'무기 그림 없음 '+k);for(const k in PD)ok(!!ICON[k],'유물 그림 없음 '+k);
// 2) 무기 칸(#0a080e쯤)과 창의 그림 칸(#2a2228) 위에서: 칠한 칸의 45% 이상이 바탕보다 뚜렷이 밝다
const lum=h=>{const n=parseInt(h.slice(1),16);return (n>>16)*0.3+((n>>8)&255)*0.59+(n&255)*0.11;};const BG=lum('#2a2228');
const vis=k=>{let n=0,v=0;for(const r of IR[k])for(const c of r)if(c!=='.'){n++;if(lum(PAL[c])>BG+38)v++;}return n?v/n:0;};
for(const k in IR)ok(vis(k)>=0.45,'어두운 칸에서 안 보이는 그림 '+((WD[k]||PD[k]||{}).name||k)+' (보이는 칸 '+Math.round(vis(k)*100)+'%)');
for(const k in IR)ok(IR[k].length===8&&IR[k].every(r=>r.length===8&&[...r].every(c=>c==='.'||PAL[c])),'8×8 격자·팔레트 '+k);
// 3) 관 뚜껑: 어깨가 가장 넓고 머리와 발치로 좁아진다
{const w=IR.cofflid.map(r=>r.replace(/\./g,'').length),m=Math.max(...w),at=w.indexOf(m);ok(at>=1&&at<=3&&w[7]<m-1&&w[0]<m&&w[7]>0,'관 뚜껑 아이콘이 관 모양 ('+w.join()+')');}
// 4) 부리 가면: 부리 모자를 쓴 차림은 얼굴 자리에 살빛 대신 가면과 부리가 있다
{let n=0;for(const cid in CHARS)for(const t of CHARS[cid].branches.flatMap(b=>b.tiers))if(t.look.hat==='beak'){n++;const g=charGrid(t.look);const hx=c=>EX_PAL[c]||PAL[c]||'',M=['#ece2c8','#8a7450','#cdbb92','#9c1f26','#ff8a7a'],sk=EX_SKIN[cid]; // v0.21 새 몸: 얼굴 자리는 x11~15(x10은 두건 그늘)·y7~11
 const face=g.slice(8,12).map(r=>[...r].slice(11,16).map(hx)).flat();ok(!face.includes(sk)&&face.every(c=>M.includes(c)),t.name+': 얼굴이 가면으로 가려짐');ok(g.slice(8,13).some(r=>[...r].slice(16,22).filter(c=>M.includes(hx(c))).length>=4),t.name+': 앞으로 나온 부리');}ok(n===2,'부리 가면 차림 둘 ('+n+')');}
// 5) 별빛 물의 별이 십자가 꼴이 아님(세로 셋·가로 셋이 만나는 모양 금지)
if(IR.starwater)for(let y=1;y<4;y++)for(let x=1;x<7;x++){const f=(a,b)=>'wy'.includes(IR.starwater[b][a])&&IR.starwater[b][a]!=='.';ok(!(f(x,y)&&f(x-1,y)&&f(x+1,y)&&f(x,y-1)&&f(x,y+1)&&IR.starwater[y-1][x-1]==='.'&&IR.starwater[y-1][x+1]==='.'),'별빛 물에 십자가 꼴');}
// 6) 화면 글에 「이(가)」「(으)로」 같은 표기가 남지 않음
{const src=require('fs').readFileSync('index.html','utf8').split('\n').filter(l=>!/^\s*(\/\/|\*|\/\*)/.test(l));for(const l of src){const m=/['`"][^'`"]*(이\(가\)|과\(와\)|을\(를\)|은\(는\)|\(으\)로|\(이\)라)/.exec(l);ok(!m,'조사 표기가 남음: '+l.trim().slice(0,70));}
 const f=FUSE[0];ok(!/[()]/.test(WD[f.id].desc[0].split('합쳐졌다')[0]),'합공 설명의 조사 ('+WD[f.id].desc[0].slice(0,40)+')');}
if(fails.length){console.log('FAIL icon_health ('+fails.length+')\n  '+fails.join('\n  '));process.exitCode=1;}else console.log('PASS icon_health');
