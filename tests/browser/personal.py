"""v0.51 개인 수련 화면을 휴대폰에서 손으로 하듯 눌러 본다. python3 tests/browser/personal.py <그림 폴더>"""
import pathlib, sys
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parents[2]; out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/personal'); out.mkdir(parents=True, exist_ok=True)
bad = []
def ok(c, m):
    if not c: bad.append(m)
OVER = """()=>{const o=[];if(document.documentElement.scrollWidth>innerWidth)o.push('화면이 가로로 넘침');
 for(const e of document.querySelectorAll('#shop .settabs button,#psWho button,#psWho b,#psWho i,#shopList .it,#shopList b,#shopList p,#shopList button,#shopList .psk')){if(!e.offsetParent)continue;const r=e.getBoundingClientRect();
  if(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline')o.push(e.tagName+' '+e.textContent.slice(0,24)+' '+e.scrollWidth+'>'+e.clientWidth);if(r.right>innerWidth+1)o.push('오른쪽 밖 '+e.textContent.slice(0,24));
  const p=e.parentElement.getBoundingClientRect();if(e.closest('#psWho')&&r.right>e.closest('button').getBoundingClientRect().right+1)o.push('칸 밖 '+e.textContent.slice(0,24));}return o;}"""
def text(pg, s): return pg.locator(s).inner_text()
with sync_playwright() as p:
    br = p.chromium.launch()
    for lang, W, H, mob in (('ko', 390, 844, True), ('ko', 360, 740, True), ('ko', 1280, 800, False), ('en', 390, 844, True), ('en', 360, 740, True), ('en', 1280, 800, False)):
        ctx = br.new_context(locale='ko-KR' if lang == 'ko' else 'en-GB', viewport={"width": W, "height": H}, device_scale_factor=2 if mob else 1, has_touch=mob, is_mobile=mob); ctx.route('**/fonts.g*/**', lambda r: r.abort()); pg = ctx.new_page()
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); nm = f"{lang}{W}"
        pg.goto(root.as_uri() + "/index.html"); pg.wait_for_timeout(700)
        pg.evaluate("(l)=>{meta.set.lang=l;applyLang&&applyLang(l);meta.coins=0;meta.ps={};meta.unl=['char:professor','char:doctor','char:photographer'];selChar='doctor';renderTitle();show('title');}", lang)
        press = (lambda s: pg.tap(s)) if mob else (lambda s: pg.click(s))
        if not pg.locator("#tabShopP").count(): ok(False, "개인 수련 탭이 없음"); ctx.close(); break
        press("#shopBtn"); ok(pg.locator("#shopList .it").count() == 6, nm + " 공통 수련 여섯 줄"); ok(not pg.locator("#psWho").is_visible(), nm + " 공통 탭에는 퇴마사 칸이 없음")
        press("#tabShopP"); ok(pg.locator("#shopList .it").count() == 3 and pg.locator("#psWho button").count() == 6, nm + " 개인 수련 카드 셋, 퇴마사 여섯")
        ok(pg.get_attribute("#psw-doctor", "aria-pressed") == "true", nm + " 시작 화면에서 고른 퇴마사가 골라져 있음")
        ok(pg.locator("#psb-a").is_disabled(), nm + " 실링 0이면 단추가 잠김")
        # 100실링으로 하나 사기
        pg.evaluate("()=>{meta.coins=100;renderShop();}"); press("#psw-professor"); press("#psb-a"); ok(pg.evaluate("()=>meta.coins===0&&psLv('professor','a')===1"), nm + " 눌러서 1단계"); ok("1/7" in text(pg, "#psw-professor"), nm + " 1/7 " + text(pg, "#psw-professor")); ok("7%" in text(pg, "#shopList .it:first-child"), nm + " 다음 단계 글")
        # 끝까지
        pg.evaluate("()=>{meta.coins=5000;renderShop();}"); t0 = text(pg, "#psb-c")
        for s in ("a", "a", "b", "b", "b"): press("#psb-" + s)
        ok(pg.locator("#psb-c").is_enabled() and "500" in text(pg, "#psb-c") and t0 != text(pg, "#psb-c"), nm + " 비전이 열림 " + text(pg, "#psb-c")); press("#psb-c"); ok("7/7" in text(pg, "#psw-professor") and pg.evaluate("()=>meta.coins===5000-1600"), nm + " 모두 마침"); ok(pg.evaluate("()=>[...document.querySelectorAll('#shopList .it button')].every(b=>b.disabled)"), nm + " 다 사면 단추가 모두 잠김")
        pg.screenshot(path=str(out / f"{nm}-교수.png"))
        # 퇴마사 여섯 모두 넘침 없음(가장 긴 글이 나오는 2단계로), 한 화면에 들어오는지
        for lv in (0, 2):
            for cid in pg.evaluate("()=>Object.keys(CHARS)"):
                pg.evaluate("([c,l])=>{meta.ps={[c]:{a:l,b:l,c:0}};meta.coins=9999;renderShop();}", [cid, lv]); press("#psw-" + cid); o = pg.evaluate(OVER); ok(not o, f"{nm} {cid}{lv} 넘침 {o[:3]}")
                if W == 390:
                    y = pg.locator("#shopBack").bounding_box(); ok(y and y["y"] + y["height"] <= H, f"{nm} {cid}{lv} 돌아가기가 화면 안 {y and round(y['y'] + y['height'])}/{H}")
                if lv == 2: pg.screenshot(path=str(out / f"{nm}-{cid}.png"))
        ok(pg.evaluate("()=>{meta.ps={};meta.coins=9999;renderShop();return [...document.querySelectorAll('#shopList .it button')].every(b=>b.disabled);}") , nm + " 잠긴 곡예사는 살 수 없음")
        ok(pg.evaluate("()=>/[가-힣]/.test(document.querySelector('#shop').innerText)") == (lang == 'ko'), nm + " 언어")
        # 공통 수련으로 돌아가기
        press("#tabShopC"); ok(pg.locator("#shopList .it").count() == 6 and not pg.locator("#psWho").is_visible(), nm + " 공통 수련으로")
        # 출정해서 상태창 보기
        pg.evaluate("()=>{meta.set.story=false;meta.ps={photographer:{a:3,b:3,c:1}};newGame('photographer',null,0,'normal','normal',7);G.queue.length=0;show(null);stTab='w';renderStatus();show('status');}"); pg.wait_for_timeout(200)
        ok(pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"), nm + " 상태창 넘침"); pg.evaluate("()=>{const e=document.querySelector('#stBody .pst-line');if(e)e.scrollIntoView({block:'center'});}"); pg.wait_for_timeout(150); pg.screenshot(path=str(out / f"{nm}-상태창.png")); ok(pg.locator("#stBody .pst-line").count() == 3, nm + " 상태창에 세 줄 " + str(pg.locator("#stBody .pst-line").count()))
        ok(not errs, nm + " 오류 " + str(errs[:3])); ctx.close()
    br.close()
print("FAIL personal | " + "\n  ".join(bad) if bad else "PASS personal"); sys.exit(1 if bad else 0)
