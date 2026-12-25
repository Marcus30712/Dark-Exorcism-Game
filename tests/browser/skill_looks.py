"""v0.31 퇴마사 기술이 눈에 보이는지 진짜 브라우저에서 픽셀로 잰다.
기술 하나만 들고 같은 자리의 괴물 열여섯과 9초를 보낸 화면을 「기술이 없는 화면」과 견준다(번쩍임·피해 숫자·피격 표시는 뺀다).
쓰는 법: python3 tests/browser/skill_looks.py [그림폴더]   모든 기술을 재고, 가장 잘 보이는 순간에도 바뀐 점이 적으면 실패"""
import sys, os, base64
from playwright.sync_api import sync_playwright
OUT = sys.argv[1] if len(sys.argv) > 1 else None
GAME = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'index.html'))
MIN = 90  # 바뀐 점의 수(가장 잘 보이는 순간). v0.30의 거머리 단지는 57, 관 뚜껑은 53이었다
JS = r"""
()=>{ // 시험대: 화면 밖 자동 진행을 끄고 손으로 돌린다
 window.requestAnimationFrame=()=>0; meta.set.story=false; meta.set.nums=false; meta.set.shake=false;
 let sd=1; window.__vr=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;}; window.__vs=()=>{sd=12345;};
 const cv=b.canvas;
 window.__run=(hero,ws,o={})=>{
  newGame(hero,null,0,'normal','normal',7);G.queue.length=0;show(null);G.stage=o.st||0;G.enemies.length=0;G.P.hp=G.P.maxHp=1e6;G.weapons.length=0;
  if(o.tier){G.P.branch=o.br||0;G.P.tier=o.tier;} // v0.52 마지막 전직의 기술은 그 차림으로(견주는 화면도 같은 차림)
  for(const w of ws){addWeapon(w.id);const W0=G.weapons[G.weapons.length-1];W0.lv=w.lv||1;W0.evo=!!w.evo;}
  recompute();G.P.hp=G.P.maxHp*(o.hp||1);
  const D=[];const id=STAGES[0].early[0];
  for(let i=0;i<16;i++){const a=i*2.4,r=26+i*6.2;const e=spawnEnemy(id,G.P.x+Math.cos(a)*r,G.P.y+Math.sin(a)*r,{novr:1});e.hp=e.maxHp=1e9;D.push([e,e.x,e.y]);}
  const fr=[];const hp0=new Map(D.map(([e])=>[e,e.hp]));let dmg=0;const kinds={};
  const N=(o.sec||9)*60;let best=null;
  for(let k=0;k<N;k++){
   G.spawnT=9;G.eliteT=99;G.st=5;G.P.iframe=1e9;if(o.move){G.P.moving=1;}
   if(o.ult&&k===30){castUlt();}
   if(o.hurt&&k%90===60){G.P.iframe=0;G.P.hp=G.P.maxHp*(o.hp||1);damagePlayer(5);}
   update(1/60);if(modal){G.queue.length=0;show(null);}
   for(const q of D){const e=q[0];e.x=q[1];e.y=q[2];e.kx=e.ky=0;e.flash=0;}
   let d=0;for(const [e] of D){d+=hp0.get(e)-e.hp;hp0.set(e,e.hp);}dmg+=d;
   for(const f of G.fx)kinds[f.t]=(kinds[f.t]||0)+1;for(const n of ['projs','zones','warns','minions','pets','pools','traps','turrets'])if(G[n]&&G[n].length)kinds['#'+n]=(kinds['#'+n]||0)+G[n].length;
   if(k%3===0){__vs();G.P.iframe=0;G.P.hitT=0;G.flash=null;for(const n of ['gems','drops','items','picks'])if(Array.isArray(G[n]))G[n].length=0;G.enemies=G.enemies.filter(e=>!e.prop);render();fr.push([d,b.getImageData(0,0,cv.width,cv.height).data.slice()]);}
   else if(fr.length)fr[fr.length-1][0]+=0;
   if(d>0)fr.length&&(fr[fr.length-1][2]=1);
  }
  return {fr,dmg,kinds};
 };
 window.__base={};
 window.__cmp=(hero,ws,o)=>{
  const key=hero+(o.hp||1)+(o.hurt||0)+(o.sec||9)+(o.st||0)+(o.tier||0)+(o.br||0);const B=__base[key]||(__base[key]=__run(hero,[],{...o,ult:0}).fr);
  const r=__run(hero,ws,o);const w=cv.width,h=cv.height;let mx=0,mi=0,vis=0,sum=0,hitN=0,hitBlind=0;const px=[];
  r.fr.forEach(([d,a,hit],i)=>{const c=B[i][1];let n=0;for(let p=0;p<a.length;p+=4){const q=Math.abs(a[p]-c[p])+Math.abs(a[p+1]-c[p+1])+Math.abs(a[p+2]-c[p+2]);if(q>45)n++;}px.push(n);if(i>4&&n>mx){mx=n;mi=i;}if(n>=12)vis++;sum+=n;});
  r.fr.forEach(([d,a,hit],i)=>{if(!hit)return;hitN++;let m=0;for(let j=Math.max(0,i-3);j<=Math.min(px.length-1,i+2);j++)m=Math.max(m,px[j]);if(m<12)hitBlind++;});
  const C=document.createElement('canvas');C.width=w;C.height=h;C.getContext('2d').putImageData(new ImageData(r.fr[mi][1],w,h),0,0);
  const order=px.map((n,i)=>[n,i]).filter(q=>q[0]>=12).sort((p,q)=>p[0]-q[0]);const md=order.length?order[order.length>>1]:[0,0];
  return {mx,vis:vis/r.fr.length,avg:sum/r.fr.length,md:md[0],dmg:r.dmg,hitN,hitBlind,kinds:r.kinds,img:C.toDataURL()};
 };
 const L=[];
 const J={professor:0,doctor:0,hunter:0,gravedigger:0};
 for(const k in WD){const d=WD[k];const hero=d.job||Object.keys(CHARS).find(c=>CHARS[c].branches.some(B=>B.tiers.some(t=>t.skill===k)))||(k.startsWith('f_')?'professor':Object.keys(CHARS).find(c=>CHARS[c].start===k)||'professor');
  const nm=d.name;
  if(d.type==='w'){L.push([hero,k,nm,1,0]);if(!k.startsWith('f_')){L.push([hero,k,nm,d.max||5,0]);if(d.evo||d.evoName)L.push([hero,k,d.evoName||nm+'+',d.max||5,1]);}}
  else{const fb=CHARS[hero].branches.findIndex(B=>B.tiers[5]&&B.tiers[5].skill===k);L.push([hero,k,nm,fb<0?1:5,0,fb]);}}
 for(const q of L)if(q.length<6)q.push(-1);
 for(const h in CHARS)L.push([h,'ULT',ULT[h].n,0,0,-1]);
 return L.map(q=>q.concat([(WD[q[1]]?(q[4]?WD[q[1]].evoDesc:Array.isArray(WD[q[1]].desc)?WD[q[1]].desc[q[5]<0?Math.max(0,q[3]-1):0]:WD[q[1]].desc):ULT[q[0]].d)]));
}"""
bad = []
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(locale='ko-KR', viewport={'width': 390, 'height': 560})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(GAME)
    pg.wait_for_timeout(600)
    L = pg.evaluate(JS)
    n = 0
    for h in ('professor', 'doctor'):  # 기술이 없는 두 판은 똑같아야 한다. 다르면 아래의 점 수를 믿을 수 없다
        r = pg.evaluate("h=>__cmp(h,[],{})", h)
        if r['mx'] >= 12: bad.append(f"기술 없이 견준 {h}의 화면이 {r['mx']}점 다름")
    for h, k, name, lv, ev, fb, ds in L:
        if lv > 1 and not ev and fb < 0:
            continue  # 1레벨과 진화만(마지막 전직의 기술은 늘 5단계)
        r = pg.evaluate("([h,k,lv,ev,fb])=>k==='ULT'?__cmp(h,[],{ult:1,sec:6}):__cmp(h,[{id:k,lv,evo:ev}],fb<0?{}:{tier:6,br:fb})", [h, k, lv, ev, fb])
        n += 1
        # v0.54까지 교수에게만 790점을 빼 주었다. 첫 판만 땅을 굽는 중이고 다음 판은 구워 둔 땅을 쓰던 차이였다(이제 새 판마다 새로 구워 0이다)
        blind = r['hitBlind'] / r['hitN'] if r['hitN'] else 0
        if r['mx'] < MIN or blind > 0.2:
            bad.append(f"{name}{'(진화)' if ev else ''} 최대 {r['mx']} · 안 보인 타격 {r['hitBlind']}/{r['hitN']}")
        if OUT:
            open(os.path.join(OUT, f'look-{h}-{k}-{lv}-{ev}.png'), 'wb').write(base64.b64decode(r['img'].split(',')[1]))
    b.close()
print('\n'.join(bad))
print(f"{'FAIL' if bad or errs else 'PASS'} skill_looks (기술 {n}가지, 안 보임 {len(bad)}, 오류 {errs})")
sys.exit(1 if bad or errs else 0)
