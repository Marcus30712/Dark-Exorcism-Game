"""v0.34 중간 보스 열 종을 진짜 싸움 화면에서 찍는다. python3 tests/browser/mid_art.py <그림 폴더>"""
import pathlib, sys
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parents[2]; out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/mid_art'); out.mkdir(parents=True, exist_ok=True)
errs = []; bad = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(locale='ko-KR', viewport={"width": 390, "height": 760}, device_scale_factor=2); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(root.as_uri() + "/index.html"); pg.wait_for_timeout(500); pg.add_style_tag(content=".achv,#toast{display:none!important}")
    for i in range(10):
        r = pg.evaluate("""i=>{meta.set.story=false;window.requestAnimationFrame=()=>0;newGame('professor',null,0,'normal','normal',7+i);G.queue.length=0;show(null);G.stage=i;G.enemies.length=0;G.P.hp=G.P.maxHp=1e7;spawnBoss(STAGES[i].mid,true);const e=G.mid;e.hp=e.maxHp=1e9;
          e.x=G.P.x+60;e.y=G.P.y-20;let acts=new Set();for(let k=0;k<1500;k++){G.P.iframe=0;G.P.hp=G.P.maxHp;G.spawnT=9;update(1/60);if(modal){G.queue.length=0;show(null);}if(e.act)acts.add(e.act);if(k%5===0)render();if(k>900&&e.act&&!e.hidden&&Math.hypot(e.x-G.P.x,e.y-G.P.y)<110&&(G.warns.length||G.ebul.length>2))break;}
          G.P.iframe=0;render();return [EN[e.kind].n,acts.size,e.dead];}""", i)
        if r[1] < 1 or r[2]: bad.append(str(r))
        pg.screenshot(path=str(out / f"mid{i}.png"), clip={"x": 45, "y": 200, "width": 300, "height": 300})
    pg.evaluate("()=>{G=null;for(const k in EN){meta.seen=meta.seen||{};}openCodex&&openCodex('title');}"); b.close()
if errs: bad.append("오류 " + str(errs[:3]))
print("FAIL mid_art | " + " | ".join(bad) if bad else "PASS mid_art (브라우저)"); sys.exit(1 if bad else 0)
