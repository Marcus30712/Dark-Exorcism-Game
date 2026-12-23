"""1차 엘리트 고유 공격을 진짜 브라우저에서 한 장씩 찍는다 (v0.10). 쓰는 법: python3 tests/browser/elite_kits.py 그림폴더"""
import sys, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parents[2]
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
IDS = ['geolgwi', 'samjokgu', 'heukho', 'tanju', 'palcheok', 'sadu', 'daein', 'cheongu', 'taejagwi', 'yeongno']
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(locale='ko-KR', viewport={"width": 640, "height": 400}); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(root.as_uri() + "/index.html"); pg.wait_for_timeout(500)
    pg.add_style_tag(content=".achv{display:none!important}")
    for st, eid in enumerate(IDS):
        pg.evaluate("""([st,eid])=>{meta.set.story=false;newGame('professor',null,0,'normal','normal',7);G.queue.length=0;show(null);G.stage=st;stageToast();
          G.enemies.length=0;G.weapons.length=0;G.P.hp=G.P.maxHp=1e9;const e=spawnEnemy(eid,G.P.x+80,G.P.y-30);e.elite=true;e.hp=e.maxHp=1e12;e.et=0.05;
          document.querySelector('#toast').innerHTML='';}""", [st, eid])
        pg.wait_for_timeout(1250 if eid == 'palcheok' else 750)
        pg.screenshot(path=str(out / f"elite_{st+1:02d}_{eid}.png"))
        print(eid, pg.evaluate("G.warns.length+G.ebul.length+G.ezones.length"))
    b.close()
print("오류", len(errs), errs[:2]); sys.exit(1 if errs else 0)
