// v0.14 사냥꾼: 이름·차림·글은 새로, 규칙·수치는 조선판 「상인」 그대로(tests/fixtures/hunter_rules.json — 동작 코드까지 견준다)
const fsH=require('fs');const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const FX=JSON.parse(fsH.readFileSync('tests/fixtures/hunter_rules.json','utf8'));
const C=CHARS.hunter;ok(!!C&&C.name==='사냥꾼'&&C.seal==='H'&&C.start==='shotgun','사냥꾼 · 봉인 H · 시작 무기 엽총');
if(C){
 const norm=f=>String(f).replace(/^\s*LOOK\.\w+\(.*\);$/gm,'')/* v0.31 그림만 더하는 한 줄은 빼고 견준다 */.replace(/'[^'\n]*[가-힣一-鿿][^'\n]*'/g,"''").replace(/\/\/[^\n]*/g,'').replace(/\s+/g,'');
 const B={magnet:0};const B0={magnet:0};C.base(B);ok(B.maxHp===95&&Math.abs(B.magnet-0.2)<1e-9,'기본 능력치 체력 95 · 줍는 범위 +0.2 ('+JSON.stringify(B)+')');
 ok(C.branches.map(b=>b.name).join()==='사냥터의 길,현상금의 길','갈래 이름 '+C.branches.map(b=>b.name));
 ok(C.branches[0].tiers.slice(0,5).map(t=>t.name).join()==='몰이꾼,사냥터지기,수석 사냥터지기,왕실 사냥터 관리인,숲의 주인','사냥터의 길 직함 '+C.branches[0].tiers.map(t=>t.name));
 ok(C.branches[1].tiers.slice(0,5).map(t=>t.name).join()==='추적자,덫사냥꾼,맹수 사냥꾼,괴물 사냥꾼,전설의 사냥꾼','현상금의 길 직함 '+C.branches[1].tiers.map(t=>t.name));
 let n=0;for(const id in FX.wd){const a=FX.wd[id],w=WD[id];ok(!!w,'없는 무기·기술 '+id);if(!w)continue;n++;
  ok(w.type!=='w'||w.job==='hunter','무기의 직업 표시 '+id);ok(w.type===a.type&&w.max===a.max&&!!w.lock===a.lock,id+' 종류·단계·잠김');ok((w.evo||null)===a.evo,id+' 진화 짝 '+w.evo+' / '+a.evo);
  ok((w.desc||[]).length===a.desc,id+' 설명 줄 수');{ // v0.58 gunstock의 옛 전자음 한 줄은 제 소리로 바뀌었다. 그 한 줄만 빼고 견준다
   const old=id==='gunstock'?"snd(90,0.12,'square',0.05);":'',mine=norm(w.upd);if(old)ok(a.upd.includes(old)&&!mine.includes(old),id+' 옛 전자음');
   ok((old?mine.replace(/sfx\('gunstock',undefined,!!w\.evo\);/,''):mine)===(old?a.upd.replace(old,''):a.upd),id+' 동작 코드가 조선판과 다름');}}
 ok(n===14,'무기 4 + 기술 10 ('+n+')');
 FX.tiers.forEach((br,i)=>br.forEach(([sk,ap],j)=>{const t=C.branches[i].tiers[j];ok(t&&t.skill===sk&&norm(t.apply)===ap,'전직 '+(i+1)+'-'+(j+1)+' 기술·보너스');}));
 ok(C.branches.every(b=>b.tiers.length===6),'전직은 다섯과 마지막 하나(v0.52, final_calling 시험)');
 for(const s in FX.stats)for(const r in FX.stats[s])if(!(s==='coinPlus'&&r==='purse'))/* v0.38 돈주머니는 economy 시험이 봄 */ok(STATS[s]&&STATS[s][r]===FX.stats[s][r],'유물 능력치 '+s+'.'+r+' = '+(STATS[s]&&STATS[s][r])+' / '+FX.stats[s][r]);
 ok(STATS.drop.bait===0.15&&PD.bait&&PD.bait.job==='hunter','미끼: 떨어뜨리는 물건 +15% (v0.38 사용자 승인, 조선판 명태는 +25%)');
 for(const id in FX.fuse){const a=FX.fuse[id],f=FUSE.find(x=>x.id===id);ok(f&&f.a===a.a&&f.b===a.b&&f.cd===a.cd&&f.job==='hunter'&&norm(f.fx)===a.fx,'합공 '+id+' 이 조선판과 다름');}
 for(const r of ['huntlog','purse','scale','bait'])ok(PD[r]&&PD[r].job==='hunter'&&PD[r].max===5,'유물 '+r);
 ok(ULT.hunter&&typeof hunterUlt==='function','궁극기');
 // 특성: 실링 +30% (조선판 상인과 같은 식)
 {newGame('professor',null,0,'normal','normal',5);G.queue.length=0;show(null);const c0=G.mods.coin;newGame('hunter',null,0,'normal','normal',5);G.queue.length=0;show(null);
  ok(Math.abs(G.mods.coin-c0*1.3)<1e-9,'실링 +30% ('+G.mods.coin+' / '+c0+')');
  // 궁극기: 경고 장판 16개(피해 D×2.2) + 실링 10+5×막
  const P=G.P,w0=G.warns.length,c1=G.coins;hunterUlt(P,10);ok(G.warns.length-w0===16,'궁극기 탄 16발 ('+(G.warns.length-w0)+')');ok(G.coins-c1===10+5*G.stage,'궁극기 현상금 '+(G.coins-c1));
  const wn=G.warns[G.warns.length-1];ok(Math.abs(wn.dmg-22)<1e-9&&wn.friendly===1&&wn.fx==='gold','궁극기 탄 피해 D×2.2');}
 // 차림: 모든 퇴마사의 모자·옷색·물건 조합이 겹치지 않는다
 const seen=new Set();for(const cid in CHARS){const K=CHARS[cid];for(const Lk of [K.look,...K.branches.flatMap(b=>b.tiers.slice(0,5).map(t=>t.look))]){const k=[Lk.hat,Lk.A,Lk.item].join('|');ok(!seen.has(k),'차림 겹침 '+cid+' '+k);seen.add(k);ok(!!HATS[Lk.hat],'없는 모자 '+Lk.hat);ok(!Lk.item||!!ITEMS[Lk.item],'없는 물건 '+Lk.item);}}
 // 글: 한자·조선 낱말 없음
 const texts=[C.name,C.seal,C.trait,C.desc,...C.branches.flatMap(b=>[b.name,...b.tiers.flatMap(t=>[t.name,t.bonus])]),ULT.hunter.n,ULT.hunter.g,ULT.hunter.d,...(STORY.hunter||['없음']),ENDING.epi.hunter||'없음',...(JOBTASK.hunter||['없음'])];
 for(const id of Object.keys(FX.wd)){const w=WD[id];if(w)texts.push(w.name,w.evoName||'',w.evoDesc||'',w.g||'',...(w.desc||[]));}
 for(const id in PD)texts.push(PD[id].name,PD[id].desc);for(const f of FUSE)texts.push(f.n,f.d);
 const BAN=/[\u4e00-\u9fff]|상인|주판|엽전|됫박|쌀|지게|치부책|전대|명태|흥정|금난|객주|짐꾼|어음|만금|봇짐|물미|통문|보부상|장돌|수레|팔도|행상|시전|행수|대방|접장|반수|요괴|보패|부채|견습|없음/;
 for(const t of texts){const m=String(t).match(BAN);ok(!m,'조선 낱말 「'+(m&&m[0])+'」: '+String(t).slice(0,40));}
 ok(STORY.hunter&&STORY.hunter.length===4&&JOBTASK.hunter&&JOBTASK.hunter.length===5&&!!ENDING.epi.hunter,'이야기 4줄 · 과업 이름 5 · 결말 글');
 const tc=TASKS.find(t=>t.rw.unlock==='char:hunter');ok(tc&&tc.key==='maxStage'&&tc.need===5,'사냥꾼은 제5막 도달로 열림');
 ok(TASKS.some(t=>t.id==='t_hunter'&&t.rw.unlock==='w:gunstock')&&TASKS.some(t=>t.id==='t5_hunter')&&MAXKEYS.has('tier_hunter'),'전직 과업');
 ok(!unlocked('char:hunter'),'새 저장에서는 잠겨 있음');
 for(const k of ['shotgun','hound','trap','gunstock','huntlog','purse','scale','bait'])ok(!!ICS[k]&&!!ICON[k],'아이콘 '+k);
}
if(fails.length){console.log('FAIL hunter ('+fails.length+')\n  '+fails.slice(0,30).join('\n  '));process.exitCode=1;}else console.log('PASS hunter');
