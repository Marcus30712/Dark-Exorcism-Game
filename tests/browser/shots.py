#!/usr/bin/env python3
"""화면 캡처: 빌드된 index.html을 실제 브라우저로 열어 주요 화면을 찍고, 콘솔 오류가 없는지 본다.
  python3 tests/browser/shots.py [나갈 폴더]"""
import sys, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'tests/browser/out'); OUT.mkdir(parents=True, exist_ok=True)
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(locale='ko-KR', viewport={'width': 960, 'height': 600})
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'fonts' not in m.text and 'ERR_' not in m.text else None)
    pg.goto((ROOT / 'index.html').as_uri()); pg.wait_for_timeout(600)
    pg.screenshot(path=str(OUT / '01_title.png'))
    pg.evaluate("newGame(Object.keys(CHARS)[0], null, 0, 'normal', 'normal', 7); show(null);")
    pg.wait_for_timeout(300)
    # 30초쯤 빨리 감기(무적)
    pg.evaluate("for(let i=0;i<60*30;i++){G.P.hp=G.P.maxHp; if(typeof modal!=='undefined'&&modal){ if(G.queue) G.queue.length=0; show(null);} update(1/60);}")
    pg.wait_for_timeout(400); pg.screenshot(path=str(OUT / '02_fight.png'))
    pg.evaluate("G.xp=1e6; for(let i=0;i<30;i++) update(1/60);"); pg.wait_for_timeout(500); pg.screenshot(path=str(OUT / '03_levelup.png'))
    # 다른 막의 모습(막 번호만 옮겨 30초 진행)
    for st in (1, 4, 6, 9):
        pg.evaluate("newGame(Object.keys(CHARS)[0], null, 0, 'normal', 'normal', 7); show(null); G.stage=%d; if(typeof groundReset==='function')groundReset();" % st)
        pg.evaluate("for(let i=0;i<60*25;i++){G.P.hp=G.P.maxHp; if(typeof modal!=='undefined'&&modal){ if(G.queue) G.queue.length=0; show(null);} update(1/60);}")
        pg.wait_for_timeout(500); pg.screenshot(path=str(OUT / ('04_stage%02d.png' % (st + 1))))
    pg.evaluate("newGame(Object.keys(CHARS)[0], null, 0, 'normal', 'normal', 7); show(null); openHelp('title'); helpTab='foe'; renderHelp();"); pg.wait_for_timeout(400); pg.screenshot(path=str(OUT / '05_help_foe.png'))
    b.close()
print('오류', len(errs)); [print('  ', e[:200]) for e in errs[:8]]
sys.exit(1 if errs else 0)
