"""v0.33 보스 말풍선이 좁은 휴대폰에서도 화면 안에 들어오는지, 운디네가 솟는 모습. python3 tests/browser/boss_talk.py <그림 폴더>"""
import pathlib, sys
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parents[2]; out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/boss_talk'); out.mkdir(parents=True, exist_ok=True)
bad = []; errs = []
SET = "([k,st])=>{meta.set.story=false;newGame('professor',null,0,'normal','normal',7);G.queue.length=0;show(null);G.stage=st;G.enemies.length=0;G.weapons.length=0;G.P.hp=G.P.maxHp=1e7;document.querySelector('#toast').innerHTML='';window.requestAnimationFrame=()=>0;}"
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in ((320, 568), (390, 760), (1280, 720)):
        pg = b.new_page(locale='ko-KR', viewport={"width": w, "height": h}, device_scale_factor=2); pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(root.as_uri() + "/index.html"); pg.wait_for_timeout(500); pg.add_style_tag(content=".achv{display:none!important}"); pg.evaluate(SET, ["", 0])
        r = pg.evaluate("""()=>{const bad=[];for(let i=0;i<10;i++){const id=STAGES[i].boss;G.stage=i;G.enemies.length=0;spawnBoss(id,false);const e=G.boss;
          for(const[k,p]of[['in',0],['p2',1],['p3',2],['end',2]])for(const t of bossLines(id,k)){e.p2=p;e.x=G.P.x+(k==='in'?W:30);e.y=G.P.y-30;G.bossSay={txt:t,e,k,t:2,x:e.x,y:e.y,col:'#c9a24a'};render();
            const q=GUIR.find(q=>q.t==='b');if(!q)bad.push('안 그려짐 '+t);else if(q.x<0||q.y<0||q.x+q.w>cvs.width||q.y+q.h>cvs.height)bad.push(t+' '+[q.x,q.w,cvs.width]);}}return bad;}""")
        if r: bad.append(f"{w}px: " + " / ".join(r[:4]) + f" (모두 {len(r)})")
        if w != 390: pg.close(); continue
        for i, k in ((0, 'in'), (8, 'p2'), (9, 'end')):
            pg.evaluate("""([i,k])=>{document.querySelector('#toast').innerHTML='';G.stage=i;G.enemies.length=0;G.fx.length=0;G.skyGod=null;const id=STAGES[i].boss;spawnBoss(id,false);const e=G.boss;e.x=G.P.x+46;e.y=G.P.y-26;e.p2=k==='p2'?1:k==='end'?2:0;bossTalk(e,k);document.querySelector('#toast').innerHTML='';render();hud&&hud();}""".replace("hud&&hud();", ""), [i, k]); pg.wait_for_timeout(100); pg.screenshot(path=str(out / f"say{i}.png"))
        for n, t in enumerate((4.3, 3.8, 3.5, 2.5, .4)):
            pg.evaluate("t=>{G.stage=0;G.bossSay=null;G.boss=null;G.enemies.length=0;G.fx.length=0;G.skyGod={k:'usa',x:G.P.x+30,y:G.P.y+4,t};render();}", t); pg.wait_for_timeout(60); pg.screenshot(path=str(out / f"und{n}.png"), clip={"x": 75, "y": 250, "width": 240, "height": 240})
        pg.close()
    b.close()
if errs: bad.append("오류 " + str(errs[:3]))
print("FAIL boss_talk | " + " | ".join(bad) if bad else "PASS boss_talk (브라우저)"); sys.exit(1 if bad else 0)
