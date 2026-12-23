"""v0.39 보스 말풍선과 화면 가장자리 표지가 위쪽 정보(처치·실링·보스 체력 막대)를 가리지 않는지, 누르는 단추 크기, 공유 정보.
python3 tests/browser/hud_clear.py <그림 폴더> [게임.html]"""
import pathlib, sys
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parents[2]; game = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else root / 'index.html'
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/hud_clear'); out.mkdir(parents=True, exist_ok=True); bad = []
JS = r"""()=>{window.requestAnimationFrame=()=>0;meta.set.story=false;newGame('professor',null,0,'normal','normal',3);G.queue.length=0;show(null);G.enemies.length=0;spawnBoss('gumiho',false);const e=G.boss,o=[];hud();
 const cr=cvs.getBoundingClientRect(),box=id=>{const el=document.querySelector(id);if(!el||el.hidden)return null;const r=el.getBoundingClientRect();return{x:(r.left-cr.left)*DPR,y:(r.top-cr.top)*DPR,w:r.width*DPR,h:r.height*DPR,id};};
 const T=['#bossbar','#stats'].map(box).filter(b=>b&&b.h>0),hit=(a,b)=>a.x<b.x+b.w-1&&a.x+a.w>b.x+1&&a.y<b.y+b.h-1&&a.y+a.h>b.y+1;
 for(const [dx,dy] of [[0,-H*.5],[-W*.4,-H*.45],[W*.4,-H*.45],[W*.9,-H*.8]]){e.x=G.P.x+dx;e.y=G.P.y+dy;G.bossSay={txt:'먼 길이었겠지. 피가 식기 전에 앉으시오.',e,k:'in',t:2,x:e.x,y:e.y,col:'#c9a24a'};render();const q=GUIR.find(q=>q.t==='b');if(!q)o.push('말풍선 없음');else for(const t of T)if(hit(q,t))o.push('말풍선이 '+t.id+' 위에 '+[dx|0,dy|0]);}
 G.bossSay=null;return [o,T.map(t=>t.id)];}"""
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in ((320, 568), (390, 760), (1280, 720)):
        pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=2, is_mobile=w < 500, has_touch=w < 500); pg.goto(game.resolve().as_uri()); pg.wait_for_timeout(500)
        if pg.locator('#langSw').is_visible(): bad.append(f'{w}: 고를 언어가 하나뿐인데 언어 단추가 보임')
        r, ids = pg.evaluate(JS); bad += [f'{w}: {x}' for x in r]
        if '#bossbar' not in ids: bad.append('보스 막대를 못 찾음')
        if w == 390: pg.screenshot(path=str(out / 'hud.png'))
        if w < 500:
            pg.evaluate("()=>{G=null;renderShop();show('shop');}"); m = pg.evaluate("()=>Math.min(...[...document.querySelectorAll('#shopList button')].map(b=>b.getBoundingClientRect().height))")
            if m < 34: bad.append(f'{w}: 수련장 단추 높이 {m}')
            # 창이 열리면 앞선 알림이 뒤에 비치지 않음
            pg.evaluate("()=>{toast('알림','big');openSettings('title');}"); 
            if pg.locator('#toast').is_visible(): bad.append(f'{w}: 창 뒤에 알림이 비침')
        for k in ('og:title', 'og:description', 'og:image'):
            if not pg.locator(f'meta[property="{k}"]').count(): bad.append('공유 정보 없음 ' + k)
        if not pg.locator('meta[name="description"]').count() or pg.evaluate("document.documentElement.lang") != 'ko': bad.append('설명·언어 정보 없음')
        pg.close()
    b.close()
bad = list(dict.fromkeys(bad)); print("FAIL hud_clear | " + " | ".join(bad) if bad else "PASS hud_clear"); sys.exit(1 if bad else 0)
