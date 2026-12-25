"""곡마단 곡예사(v0.40)를 진짜 브라우저에서 본다: 고르는 화면(잠김/열림), 무기 넷을 든 전투, 궁극기, 전직 창. 쓰는 법: python3 tests/browser/acrobat.py 그림폴더"""
import sys, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parents[2]
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
errs, fails = [], []
def ok(c, m):
    if not c: fails.append(m)
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, vp in [('phone', {"width": 390, "height": 844}), ('pc', {"width": 1280, "height": 720})]:
        ctx = b.new_context(viewport=vp, locale="ko-KR"); ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg = ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(root.as_uri() + "/index.html"); pg.wait_for_timeout(500)
        pg.add_style_tag(content=".achv{display:none!important}")
        # 1) 새 저장: 곡예사 카드는 잠겨 있고, 여는 조건이 적혀 있다
        # v0.57 얼굴 여섯에서 잠긴 얼굴을 누르면 카드에 여는 방법이 나오고, 「출정 준비」가 꺼지고, 고른 퇴마사는 그대로다
        pg.click('#ch-acrobat'); txt = pg.inner_text('#charCard')
        ok('곡마단 곡예사' in txt and '제9막' in txt, name + ': 잠긴 곡마단 곡예사 카드에 여는 방법이 보임 → ' + txt[:120].replace('\n', ' / '))
        ok(pg.is_disabled('#startBtn') and pg.evaluate('selChar') == 'professor', name + ': 잠긴 퇴마사로는 출정 준비를 누를 수 없음')
        pg.evaluate("document.querySelector('#chars').scrollIntoView(false)"); pg.screenshot(path=str(out / f"acrobat_{name}_1_locked.png"))
        # 2) 제9막에 닿으면 열린다(과업 보상)
        pg.evaluate("""()=>{meta.stats.maxStage=9;if(typeof checkTasks==='function')checkTasks();for(const t of TASKS)if(t.id==='c_acrobat'&&!meta.done.includes(t.id)&&typeof claimTask==='function')claimTask(t);
          if(!unlocked('char:acrobat'))meta.unl.push('char:acrobat');if(typeof renderTitle==='function')renderTitle();else if(typeof buildChars==='function')buildChars();}""")
        pg.click('#ch-acrobat'); ok(pg.is_enabled('#startBtn') and pg.evaluate('selChar') == 'acrobat', name + ': 열리면 고를 수 있음')
        pg.wait_for_timeout(200); pg.evaluate("document.querySelector('#chars').scrollIntoView(false)"); pg.screenshot(path=str(out / f"acrobat_{name}_2_open.png"))
        # 3) 전투: 무기 넷 + 유물 셋
        pg.evaluate("""()=>{meta.set.story=false;newGame('acrobat',null,0,'normal','normal',7);G.queue.length=0;show(null);const P=G.P;P.hp=P.maxHp=1e9;
          for(const id of ['juggle','confetti','bassdrum'])addWeapon(id);for(const w of G.weapons)w.lv=3;for(const id of ['plume','chalk','circlet'])G.passives[id]=2;recompute();refreshSlots();
          for(let i=0;i<26;i++){const a=i*0.6,e=spawnEnemy(STAGES[0].early[i%2],P.x+Math.cos(a)*(60+i*3),P.y+Math.sin(a)*(50+i*2));e.hp=e.maxHp=400;}
          document.querySelector('#toast').innerHTML='';}""")
        pg.wait_for_timeout(1600); pg.screenshot(path=str(out / f"acrobat_{name}_3_fight.png"))
        ok(pg.evaluate("G.weapons.some(w=>w.pos&&w.pos.length>=2)&&G.enemies.some(e=>e.hp<e.maxHp)"), name + ': 칼이 돌고 괴물이 맞음')
        ok(pg.evaluate("(()=>{let seen=false;for(let i=0;i<240&&!seen;i++){G.P.hp=1e9;update(1/60);if(modal){G.queue.length=0;show(null);}seen=G.projs.some(p=>p.kind==='note');}return seen})()"), name + ': 굴렁쇠가 굴러감')
        # 3-2) 전직 기술 열 개를 한꺼번에 들고도 오류 없이 돈다
        pg.evaluate("""()=>{for(const id of ['fanfare','hush','slowwaltz','ribbons','ovation','fourknives','confettirain','triplespin','knifethrow','dancingknives'])G.weapons.push({id,lv:3,t:0});
          document.querySelector('#toast').innerHTML='';}""")
        pg.wait_for_timeout(2600); pg.evaluate("document.querySelector('#toast').innerHTML=''"); pg.screenshot(path=str(out / f"acrobat_{name}_3b_skills.png"))
        ok(pg.evaluate("G.zones.some(z=>z.kind==='petal')"), name + ': 색종이가 내림')
        ok(pg.evaluate("(()=>{let s=null;for(let i=0;i<900&&!s;i++){G.P.hp=1e9;update(1/60);if(modal){G.queue.length=0;show(null);}const p=G.projs.find(p=>p.kind==='knife');if(p)s=p.src;}return s})()") == 'knifethrow', name + ': 던진 칼의 출처가 knifethrow(렌즈 그림과 섞이지 않음)')
        # 4) 궁극기
        pg.evaluate("()=>{acroUlt(G.P,10)}"); pg.wait_for_timeout(700); pg.screenshot(path=str(out / f"acrobat_{name}_4_ult.png"))
        # 5) 전직 창
        pg.evaluate("()=>{openAdv()}"); pg.wait_for_timeout(500); pg.screenshot(path=str(out / f"acrobat_{name}_5_adv.png"))
        ok(pg.evaluate("modal") == 'adv', name + ': 전직 창이 열림')
        advtxt = pg.evaluate("document.querySelector('#adv').innerText")
        ok('신입 단원' in advtxt and '칼 던지기 조수' in advtxt, name + ': 전직 창에 신입 단원·칼 던지기 조수 → ' + advtxt[:60].replace('\n', ' / '))
        ctx.close()
    b.close()
print("오류", len(errs), errs[:3]); print("실패", len(fails)); [print("  " + f) for f in fails]
sys.exit(1 if errs or fails else 0)
