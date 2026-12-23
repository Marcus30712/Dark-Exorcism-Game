"""v0.35 공격 모션을 실제 화면에서 다섯 장면씩 찍는다. python3 tests/browser/hero_swing.py <그림 폴더>"""
import base64, pathlib, sys
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parents[2]; out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/hero_swing'); out.mkdir(parents=True, exist_ok=True)
L = [('gravedigger', 'spade'), ('gravedigger', 'lantern'), ('gravedigger', 'oilcan'), ('doctor', 'bonesaw'), ('doctor', 'scalpel'), ('doctor', 'pill'), ('hunter', 'shotgun'), ('hunter', 'gunstock'), ('hunter', 'trap'), ('professor', 'umbrella'), ('professor', 'inkshot'), ('professor', 'warrant')]
JS = r"""L=>{meta.set.story=false;window.requestAnimationFrame=()=>0;const bad=[],Z=4,c=document.createElement('canvas');c.width=5*180*2;c.height=L.length/2*176;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
 L.forEach(([h,id],n)=>{newGame(h,null,0,'normal','normal',7);G.queue.length=0;show(null);G.enemies.length=0;G.weapons.length=0;G.fx.length=0;G.stage=0;G.P.x=3000;G.P.y=3000;const e=spawnEnemy('dokkaebi',3070,n%2?2985:3010,{});e.hp=e.maxHp=1e9;e.spd=0;
  const X0=n%2*900,Y0=(n>>1)*176;
  [.12,.3,.45,.62,.85].forEach((p,i)=>{G.time=1;G.P.iframe=0;G.P.face=n%4===3?-1:1;if(G.P.face<0)e.x=2930;G.hm=null;G.hmLast=null;heroMotion(id,...hmOf(id));G.hm.t=G.hm.max*(1-p);render();
   const px=(G.P.x-RCX)*b.canvas.width/W,py=(G.P.y-RCY)*b.canvas.height/H,k=b.canvas.width/W;
   x.drawImage(b.canvas,px-22*k,py-30*k,44*k,44*k,X0+i*180+2,Y0,176,176);});
  // 동작이 화면을 바꾸는지
  G.hm=null;render();const a=b.getImageData(0,0,b.canvas.width,b.canvas.height).data.slice();heroMotion(id,...hmOf(id));G.hm.t=G.hm.max*.55;render();const d=b.getImageData(0,0,b.canvas.width,b.canvas.height).data;let q=0;for(let i=0;i<d.length;i+=4)if(Math.abs(d[i]-a[i])+Math.abs(d[i+1]-a[i+1])+Math.abs(d[i+2]-a[i+2])>40)q++;if(q<30)bad.push(id+' 달라진 점 '+q);
 });return [c.toDataURL(),bad];}"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(locale='ko-KR', viewport={"width": 390, "height": 760}); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(root.as_uri() + "/index.html"); pg.wait_for_timeout(500); url, bad = pg.evaluate(JS, L); (out / "모션.png").write_bytes(base64.b64decode(url.split(',')[1])); b.close()
if errs: bad.append("오류 " + str(errs[:3]))
print("FAIL hero_swing | " + " | ".join(bad) if bad else "PASS hero_swing (브라우저)"); sys.exit(1 if bad else 0)
