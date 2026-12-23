"""조력자와 탈것(v0.23)을 진짜 브라우저에서 본다: 체력이 떨어지면 스스로 오고, 들어옴·싸움·떠남을 거친다. 쓰는 법: python3 tests/browser/helpers.py 그림폴더"""
import sys, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parents[2]; out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/helpers'); out.mkdir(parents=True, exist_ok=True)
errs, fails = [], []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(locale='ko-KR', viewport={"width": 390, "height": 600}); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(root.as_uri() + "/index.html"); pg.wait_for_timeout(500); pg.add_style_tag(content=".achv{display:none!important}")
    for n, ent in enumerate([1, 1, 2]):
        pg.evaluate("""([n,ent])=>{meta.set.ent=ent;resize();meta.set.story=false;newGame('professor',null,0,'normal','normal',20+n);G.queue.length=0;show(null);if(n)G.helpN=1,G.helpLast='magician';G.P.maxHp=1000;G.P.hp=450;G.P.iframe=99;G.P.regen=0;
          for(let j=0;j<16;j++){const e=spawnEnemy(STAGES[0].early[j%2],G.P.x+90*Math.cos(j),G.P.y+80*Math.sin(j*1.7));e.hp=e.maxHp=1e5;}window.__log=[];const u=updHelper;if(!window.__u){window.__u=u;updHelper=dt=>{window.__u(dt);const h=G.helper;__log.push(h?(h.in>0?'in':h.out>0?'out':'act')+'|'+h.who+'|'+h.say+'|'+Math.round(h.x-G.P.x):'none');};}}""", [n, ent])
        for i, w in enumerate([500, 1300, 2000, 2600]):
            pg.wait_for_timeout(w); pg.evaluate("G.P.iframe=99"); pg.screenshot(path=str(out / f'helper_{n}_{i}.png'))
        pg.wait_for_timeout(2500); L = pg.evaluate("__log"); ph = [x.split('|')[0] for x in L]; who = {x.split('|')[1] for x in L if '|' in x}; say = list(dict.fromkeys(x.split('|')[2] for x in L if '|' in x))
        seq = [a for i, a in enumerate(ph) if not i or a != ph[i-1]]
        if 'in,act,out,none' not in ','.join(seq): fails.append(f'{n} 순서 {seq}')
        if n == 0 and who != {'magician'}: fails.append(f'첫 도움 {who}')
        if n and 'magician' in who: fails.append(f'{n} 같은 사람 {who}')
        if len(say) < 2: fails.append(f'{n} 대사 {say}')
        print(n, who, seq, say)
    b.close()
print('오류', len(errs), errs[:2], '실패', fails); sys.exit(1 if errs or fails else 0)
