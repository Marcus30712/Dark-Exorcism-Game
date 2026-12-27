"""새 기술(v0.69)을 하나씩 진짜 화면에서 돌려 네 장면씩 찍는다. 그림이 없는 물건 · 오류 · 한 장면 그리는 시간도 잰다.
쓰는 법: python3 tests/browser/new_moves.py <그림 폴더> [괴물 이름표,…] [너비x높이]   (늘 어려움. 퇴마사는 서 있고, 자취를 좇는 기술만 걷는다)
한 장에 다섯 마리: 한 줄이 한 마리, 왼쪽 네 칸이 「보통부터」, 오른쪽 네 칸이 「어려움」. 때 = 시작 뒤 0.55초 · 절반 · 4분의 3 · 끝나기 직전"""
import sys, pathlib, io
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/new_moves'); OUT.mkdir(parents=True, exist_ok=True)
ONLY = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] else None
W, H = (int(v) for v in sys.argv[3].split('x')) if len(sys.argv) > 3 else (540, 600)
ROOT = pathlib.Path(__file__).resolve().parents[2]
SETUP = """([id,i])=>{muted=true;fullOn=()=>true;Object.assign(meta.set,{story:false,gore:'off',vfx:'on',shake:false});newGame('professor',null,0,'hard','normal',11);G.queue.length=0;show(null);
 const st=STAGES.findIndex(s=>[s.elite,s.elite2,s.mid,s.boss].includes(id)),s=STAGES[st];G.stage=st;G.weapons.length=0;recompute();Object.assign(G,{midDone:true,anomAt:1e9,shrineN:9,shrine:null,st:40});
 bossTalk=()=>{};obstAt=()=>null;G.enemies.length=0;for(let k=0;k<20;k++){G.enemies.length=0;frame(window.__t+=1000/60)}G.enemies.length=G.warns.length=G.ebul.length=G.ezones.length=G.items.length=0;G.fx.length=0;
 const P=G.P;P.hp=P.maxHp=1e9;P.dirx=1;P.diry=0.2;let e;if(s.elite===id||s.elite2===id){e=spawnEnemy(id);e.elite=true;e.et=e.nT=1e9}else{spawnBoss(id,s.mid===id);e=s.mid===id?G.mid:G.boss;e.ults=[];e.cd=1e9}
 e.x=P.x+(BOSS[id]?-66:-50);e.y=P.y-(BOSS[id]?52:34);e.hp=e.maxHp=1e12;e.dmg=0;G.enemies=[e];window.E0=e;damagePlayer=()=>false;window.WALK={geolgwi:[0,1],samjokgu:[0,1]}[id]?.[i]||0;document.querySelectorAll('#ach,#toast,#task,#fps,.hudbtns,#bossbar,#hud').forEach(q=>q.style.display='none');
 if(e.boss){e.act=id+'_n'+(i+1);BSK[e.act].start(e)}else nmGo(e,NEWM[id][i]);window.MS=[];return [NEWM[id][i].n,NEWM[id][i].sec,EN[id].n]}"""
STEP = """n=>{const e=E0;const bad=[];for(let k=0;k<n;k++){G.P.iframe=0;G.P.hp=G.P.maxHp;if(WALK){const a=E0.nm?E0.nm.t*0.9:0;G.P.x+=Math.cos(a)*0.95;G.P.y+=Math.sin(a)*0.95}e.et=e.nT=1e9;if(e.boss&&!e.act)e.cd=1e9;e.dmg=0;G.enemies=[e];if(modal){G.queue.length=0;show(null)}
 const t=performance.now();frame(window.__t+=1000/60);MS.push(performance.now()-t);for(const p of e.nmP||[])if(!ESPR[p.spr])bad.push(p.spr);for(const p of G.fx)if(p.t==='runner'&&!ESPR[p.spr])bad.push(p.spr)}return bad}"""
bad = 0
with sync_playwright() as p:
    br = p.chromium.launch()
    ctx = br.new_context(locale='ko-KR', viewport={'width': W, 'height': H})
    ctx.add_init_script('window.requestAnimationFrame=()=>0')
    g = ctx.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200]))
    g.goto('file://' + str(ROOT / 'index.html')); g.wait_for_timeout(700); g.evaluate('window.__t=performance.now()')
    ids = g.evaluate("STAGES.flatMap(s=>[s.elite,s.elite2,s.mid,s.boss]).filter(id=>NEWM[id])")
    if ONLY: ids = [i for i in ids if i in ONLY]
    k = 0.5 if W >= 500 else 0.7
    cw, ch = int(W * k), int(H * k)
    for a in range(0, len(ids), 5):
        part = ids[a:a + 5]; sheet = Image.new('RGB', (cw * 8 + 12, (ch + 4) * len(part)), '#777'); d = ImageDraw.Draw(sheet)
        for row, id in enumerate(part):
            for i in (0, 1):
                n, sec, who = g.evaluate(SETUP, [id, i]); at = 0
                for c, t in enumerate((0.55, sec * 0.5, sec * 0.75, sec - 0.12)):
                    f = max(1, int(t * 60) - at); at += f
                    miss = g.evaluate(STEP, f)
                    if miss: bad += 1; print('그림 없음', id, i + 1, sorted(set(miss)))
                    im = Image.open(io.BytesIO(g.screenshot(type='jpeg', quality=90))).resize((cw, ch))
                    sheet.paste(im, ((c + i * 4) * cw + (12 if i else 0), row * (ch + 4)))
                ms = sorted(g.evaluate('MS')); p95 = ms[int(len(ms) * .95)]
                print(f'{id:10} {i + 1} {n:12} {sec}초 · 한 장면 {ms[len(ms) // 2]:.1f}ms · 느린 5% {p95:.1f}ms', flush=True)
        f = OUT / f'{a // 5 + 1}.png'; sheet.save(f); print(f)
    if er: bad += 1; print('오류', er[:5])
    br.close()
print('PASS new_moves' if not bad else f'FAIL new_moves {bad}'); sys.exit(1 if bad else 0)
