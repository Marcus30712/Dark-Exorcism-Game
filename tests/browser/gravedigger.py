"""묘지기(v0.15)를 진짜 브라우저에서 본다: 고르는 화면(잠김/열림), 무기 넷을 든 전투, 전직 창, 궁극기. 쓰는 법: python3 tests/browser/gravedigger.py 그림폴더"""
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
        pg = b.new_page(locale='ko-KR', viewport=vp); pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(root.as_uri() + "/index.html"); pg.wait_for_timeout(500)
        pg.add_style_tag(content=".achv{display:none!important}")
        # 1) 새 저장: 의사 카드는 잠겨 있고, 여는 조건이 적혀 있다
        # v0.57 얼굴 여섯에서 잠긴 얼굴을 누르면 카드에 여는 방법이 나오고, 「출정 준비」가 꺼지고, 고른 퇴마사는 그대로다
        pg.click('#ch-gravedigger'); txt = pg.inner_text('#charCard')
        ok('묘지기' in txt and '제7막' in txt, name + ': 잠긴 묘지기 카드에 여는 방법이 보임 → ' + txt[:120].replace('\n', ' / '))
        ok(pg.is_disabled('#startBtn') and pg.evaluate('selChar') == 'professor', name + ': 잠긴 퇴마사로는 출정 준비를 누를 수 없음')
        pg.evaluate("document.querySelector('#chars').scrollIntoView()"); pg.screenshot(path=str(out / f"gravedigger_{name}_1_locked.png"))
        # 1-2) v0.15 달: 맨 위에서는 보이고, 내리면 사라진다. 휴대폰에서는 달 자리를 퇴마사 카드가 덮지 않는다
        pg.evaluate("document.querySelector('#overlay').scrollTop=0"); pg.wait_for_timeout(120)
        al = "titleMoonAlpha(document.querySelector('#overlay').scrollTop,document.querySelector('#overlay').clientHeight)"
        ok(pg.evaluate(al) == 1, name + ': 맨 위에서 달이 보임')
        hit = pg.evaluate("()=>{const m=titleMoon(W,H),k=innerWidth/W,t=document.elementFromPoint(m.x*k,m.y*k);return !!(t&&t.closest('.faces,.charcard,button'))}")
        ok(not hit, name + ': 달 자리를 카드나 단추가 덮지 않음')
        if pg.evaluate("()=>{const o=document.querySelector('#overlay');o.scrollTop=9999;return o.scrollTop>o.clientHeight*0.16}"):
            ok(pg.evaluate(al) == 0, name + ': 내리면 달이 사라짐')
        # 2) 제3막에 닿으면 열린다(과업 보상)
        pg.evaluate("""()=>{meta.stats.maxStage=7;if(typeof checkTasks==='function')checkTasks();for(const t of TASKS)if(t.id==='c_gravedigger'&&!meta.done.includes(t.id)&&typeof claimTask==='function')claimTask(t);
          if(!unlocked('char:gravedigger'))meta.unl.push('char:gravedigger');if(typeof renderTitle==='function')renderTitle();else if(typeof buildChars==='function')buildChars();}""")
        pg.click('#ch-gravedigger'); ok(pg.is_enabled('#startBtn') and pg.evaluate('selChar') == 'gravedigger', name + ': 열리면 고를 수 있음')
        pg.wait_for_timeout(200); pg.evaluate("document.querySelector('#chars').scrollIntoView()"); pg.screenshot(path=str(out / f"gravedigger_{name}_2_open.png"))
        # 3) 전투: 무기 넷 + 유물 셋
        pg.evaluate("""()=>{meta.set.story=false;newGame('gravedigger',null,0,'normal','normal',7);G.queue.length=0;show(null);const P=G.P;P.hp=P.maxHp=1e9;
          for(const id of ['lantern','cofflid','oilcan'])addWeapon(id);for(const w of G.weapons)w.lv=3;for(const id of ['leathercap','gravebell','hearsehorse'])G.passives[id]=2;recompute();refreshSlots();
          for(let i=0;i<26;i++){const a=i*0.6,e=spawnEnemy(STAGES[0].early[i%2],P.x+Math.cos(a)*(60+i*3),P.y+Math.sin(a)*(50+i*2));e.hp=e.maxHp=400;}
          document.querySelector('#toast').innerHTML='';}""")
        pg.wait_for_timeout(1600); pg.screenshot(path=str(out / f"gravedigger_{name}_3_fight.png"))
        ok(pg.evaluate("G.weapons.some(w=>w.shields&&w.shields.length)&&G.enemies.some(e=>e.hp<e.maxHp)"), name + ': 관 뚜껑이 서 있고 괴물이 맞음')
        # 4) 궁극기
        pg.evaluate("()=>{G.P.hp=5;graveUlt(G.P,10)}"); pg.wait_for_timeout(120); pg.screenshot(path=str(out / f"gravedigger_{name}_4_ult.png"))
        # 5) 전직 창
        pg.evaluate("()=>{openAdv()}"); pg.wait_for_timeout(500); pg.screenshot(path=str(out / f"gravedigger_{name}_5_adv.png"))
        ok(pg.evaluate("modal") == 'adv', name + ': 전직 창이 열림')
        advtxt = pg.evaluate("document.querySelector('#adv').innerText")
        ok('무덤 일꾼' in advtxt and '야경꾼' in advtxt, name + ': 전직 창에 무덤 일꾼·야경꾼 → ' + advtxt[:60].replace('\n', ' / '))
        pg.close()
    b.close()
print("오류", len(errs), errs[:3]); print("실패", len(fails)); [print("  " + f) for f in fails]
sys.exit(1 if errs or fails else 0)
