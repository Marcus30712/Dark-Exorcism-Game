"""사냥꾼(v0.14)를 진짜 브라우저에서 본다: 고르는 화면(잠김/열림), 무기 넷을 든 전투, 전직 창, 궁극기. 쓰는 법: python3 tests/browser/hunter.py 그림폴더"""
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
        pg.click('#ch-hunter'); txt = pg.inner_text('#charCard')
        ok('사냥꾼' in txt and '제5막' in txt, name + ': 잠긴 사냥꾼 카드에 여는 방법이 보임 → ' + txt[:120].replace('\n', ' / '))
        ok(pg.is_disabled('#startBtn') and pg.evaluate('selChar') == 'professor', name + ': 잠긴 퇴마사로는 출정 준비를 누를 수 없음')
        pg.evaluate("document.querySelector('#chars').scrollIntoView()"); pg.screenshot(path=str(out / f"hunter_{name}_1_locked.png"))
        # 2) 제3막에 닿으면 열린다(과업 보상)
        pg.evaluate("""()=>{meta.stats.maxStage=5;if(typeof checkTasks==='function')checkTasks();for(const t of TASKS)if(t.id==='c_hunter'&&!meta.done.includes(t.id)&&typeof claimTask==='function')claimTask(t);
          if(!unlocked('char:hunter'))meta.unl.push('char:hunter');if(typeof renderTitle==='function')renderTitle();else if(typeof buildChars==='function')buildChars();}""")
        pg.click('#ch-hunter'); ok(pg.is_enabled('#startBtn') and pg.evaluate('selChar') == 'hunter', name + ': 열리면 고를 수 있음')
        pg.wait_for_timeout(200); pg.evaluate("document.querySelector('#chars').scrollIntoView()"); pg.screenshot(path=str(out / f"hunter_{name}_2_open.png"))
        # 3) 전투: 무기 넷 + 유물 셋
        pg.evaluate("""()=>{meta.set.story=false;newGame('hunter',null,0,'normal','normal',7);G.queue.length=0;show(null);const P=G.P;P.hp=P.maxHp=1e9;
          for(const id of ['hound','trap','gunstock'])addWeapon(id);for(const w of G.weapons)w.lv=3;for(const id of ['huntlog','purse','scale','bait'])G.passives[id]=2;recompute();refreshSlots();
          for(let i=0;i<26;i++){const a=i*0.6,e=spawnEnemy(STAGES[0].early[i%2],P.x+Math.cos(a)*(60+i*3),P.y+Math.sin(a)*(50+i*2));e.hp=e.maxHp=400;}
          document.querySelector('#toast').innerHTML='';}""")
        pg.wait_for_timeout(1200); ok(pg.evaluate("G.projs.length") > 0, name + ': 탄이 나감')   # 산탄은 싸움이 시작된 뒤 0.2~1.85초에만 떠 있다: 그림을 찍기 전에 본다(찍는 데 걸리는 시간만큼 늦게 보면 바쁜 컴퓨터에서 놓침)
        pg.wait_for_timeout(400); pg.screenshot(path=str(out / f"hunter_{name}_3_fight.png"))
        # 4) 궁극기
        pg.evaluate("()=>{G.P.hp=5;hunterUlt(G.P,10)}"); pg.wait_for_timeout(120); pg.screenshot(path=str(out / f"hunter_{name}_4_ult.png"))
        # 5) 전직 창
        pg.evaluate("()=>{openAdv()}"); pg.wait_for_timeout(500); pg.screenshot(path=str(out / f"hunter_{name}_5_adv.png"))
        ok(pg.evaluate("modal") == 'adv', name + ': 전직 창이 열림')
        advtxt = pg.evaluate("document.querySelector('#adv').innerText")
        ok('몰이꾼' in advtxt and '추적자' in advtxt, name + ': 전직 창에 몰이꾼·추적자 → ' + advtxt[:60].replace('\n', ' / '))
        pg.close()
    b.close()
print("오류", len(errs), errs[:3]); print("실패", len(fails)); [print("  " + f) for f in fails]
sys.exit(1 if errs or fails else 0)
