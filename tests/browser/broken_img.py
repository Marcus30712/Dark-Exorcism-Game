"""깨진 그림 찾기(v0.16, v0.21: 그림 데이터 속에 우연히 든 「null」 네 글자는 세지 않음 — 열리지 않는 그림은 naturalWidth로 잡힘): 화면과 창을 하나씩 열어, 주소가 없거나 열리지 않는 그림(아이폰에서 물음표 네모)이 있는지 본다. 쓰는 법: python3 tests/browser/broken_img.py"""
import sys, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parents[2]
CHK = """()=>[...document.querySelectorAll('img')].filter(i=>{const v=i.closest('[hidden]');if(v)return false;const s=i.getAttribute('src');return !s||(!s.startsWith('data:')&&/undefined|null/.test(s))||(i.complete&&i.naturalWidth===0)}).map(i=>String(i.getAttribute('src')).slice(0,24)+' · '+((i.closest('.it,.strow,.hrow,div')||{}).innerText||'').slice(0,24))"""
errs, bad, n = [], [], 0
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(locale='ko-KR', viewport={"width": 390, "height": 844}); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(root.as_uri() + "/index.html"); pg.wait_for_timeout(600)
    def look(where):
        global n
        pg.wait_for_timeout(350); n += pg.evaluate("[...document.querySelectorAll('img')].filter(i=>!i.closest('[hidden]')).length"); bad.extend(where + ': ' + x for x in pg.evaluate(CHK))
    look('시작 화면')
    for i in ['helpBtn', 'hubBtn', 'codexBtn', 'archBtn', 'shopBtn', 'setBtn', 'startBtn']:
        pg.evaluate("i=>document.getElementById(i).click()", i); look(i)
        if i in ('helpBtn', 'codexBtn', 'archBtn'):
            k = pg.evaluate("[...document.querySelectorAll('.screen')].find(x=>!x.hidden).querySelectorAll('button').length")
            for t in range(k - 1):
                pg.evaluate("t=>{const s=[...document.querySelectorAll('.screen')].find(x=>!x.hidden);const b=s.querySelectorAll('button')[t];if(b&&!/돌아/.test(b.innerText))b.click()}", t); look(f'{i} 쪽 {t+1}')
        pg.evaluate("()=>{show('title');renderTitle()}")
    for c in pg.evaluate("Object.keys(CHARS)"):
        pg.evaluate("""c=>{meta.set.story=false;newGame(c,null,0,'normal','normal',7);G.queue.length=0;show(null);for(const k in WD)if(WD[k].type==='w'&&WD[k].job===c&&!G.weapons.some(w=>w.id===k))addWeapon(k);for(const k in PD)if(!PD[k].job||PD[k].job===c)G.passives[k]=1;recompute();refreshSlots();G.coins=900}""", c); look(c + ' 판')
        for f in ['openLevel', 'openAdv', 'openTavern', 'openChest', 'openBless', 'openStatus', 'openPet', 'openPause']:
            pg.evaluate("f=>eval(f+'()')", f); look(c + ' ' + f); pg.evaluate("()=>{G.queue.length=0;show(null)}")
    b.close()
print(f"본 그림 {n}장 · 깨진 그림 {len(bad)} · 오류 {len(errs)}", errs[:2]); [print('  ' + x) for x in dict.fromkeys(bad)]
sys.exit(1 if bad or errs else 0)
