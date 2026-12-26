"""v0.52 마지막 전직을 진짜 브라우저에서: 레벨 70이 되면 전직 창이 저절로 뜨고, 글이 넘치지 않고, 눌러 고르면 이름·차림·기술이 바뀌고, 이어서 각성 창이 뜬다.
python3 tests/browser/final_calling.py [그림 폴더]"""
import pathlib, sys
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parents[2]
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
if out:
    out.mkdir(parents=True, exist_ok=True)
bad = []


def ok(c, m):
    if not c:
        bad.append(m)


# 창 안에서 옆으로 넘치거나 잘린 글
OVER = """(root)=>{const o=[];if(document.documentElement.scrollWidth>innerWidth)o.push('화면이 가로로 넘침');
 for(const e of document.querySelectorAll(root+' *')){if(!e.offsetParent||e.tagName==='IMG'||e.tagName==='CANVAS')continue;const r=e.getBoundingClientRect();if(r.width&&r.right>innerWidth+1)o.push('오른쪽 밖 '+e.tagName+' '+e.textContent.slice(0,24));
  if(!e.matches('.pgo')&&getComputedStyle(e).display!=='inline'&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflowX!=='auto')o.push('칸 밖 '+e.tagName+' '+e.textContent.slice(0,24)+' '+e.scrollWidth+'>'+e.clientWidth);}return o;}"""
# .pgo(화면 아래에 붙는 단추 줄)의 바탕은 일부러 양옆 여백까지 칠한다
START = """([cid,b])=>{meta.set.story=false;newGame(cid,null,0,'normal','normal',7);G.queue.length=0;show(null);const P=G.P;P.branch=b;P.tier=5;P.lvl=69;P.hp=P.maxHp=1e6;
 for(const t of CHARS[cid].branches[b].tiers.slice(0,5))addWeapon(t.skill,5);recompute();P.next=xpNeed(69);P.xp=P.next;gainXp(0);}"""
with sync_playwright() as p:
    br = p.chromium.launch()
    for lang, W, H, mob in (('ko', 390, 844, True), ('en', 390, 844, True), ('ko', 360, 640, True), ('en', 360, 640, True), ('ko', 1280, 800, False)):
        ctx = br.new_context(locale='ko-KR' if lang == 'ko' else 'en-GB', viewport={'width': W, 'height': H}, device_scale_factor=2 if mob else 1, has_touch=mob, is_mobile=mob)
        ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg = ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        nm = f'{lang}{W}'
        pg.goto(root.as_uri() + '/index.html')
        pg.wait_for_timeout(600)
        pg.evaluate('(l)=>{meta.set.lang=l;applyLang&&applyLang(l);}', lang)
        pg.add_style_tag(content='#ach{display:none!important}')  # 5차까지 건너뛰어 한꺼번에 뜨는 과업 알림이 그림을 가리지 않게
        press = (lambda s: pg.tap(s)) if mob else (lambda s: pg.click(s))
        for cid in pg.evaluate('()=>Object.keys(CHARS)'):
            for b in (0, 1):
                pg.evaluate(START, [cid, b])
                try:
                    pg.wait_for_function("()=>modal==='adv'", timeout=8000)
                except Exception:
                    ok(False, f'{nm} {cid}{b}: 전직 창이 뜨지 않음')
                    continue
                pg.wait_for_timeout(120)
                info = pg.evaluate("""([cid,b])=>{const T=CHARS[cid].branches[b].tiers[5],e=document.querySelector('#advEye'),cs=getComputedStyle(e),lh=parseFloat(cs.lineHeight)||parseFloat(cs.fontSize)*1.4,t=document.querySelector('#advCards').innerText;
                 return {eye:e.innerText,one:e.getBoundingClientRect().height<lh*1.7,name:T.name,sk:WD[T.skill].name,has:t.includes(T.name)&&t.includes(WD[T.skill].name)&&t.includes(T.who),n:document.querySelectorAll('.advpick').length,img:document.querySelector('.advinfo .top img').naturalWidth>0,ko:/[가-힣]/.test(document.querySelector('#adv').innerText)};}""", [cid, b])
                ok('70' in info['eye'] and info['one'], f"{nm} {cid}{b}: 맨 위 줄 한 줄 「{info['eye']}」")
                ok(info['has'] and info['n'] == 3 and info['img'], f"{nm} {info['name']}: 창에 이름·기술·소개·수련 셋·그림 {info}")
                ok(info['ko'] == (lang == 'ko'), f"{nm} {info['name']}: 언어")
                o = pg.evaluate(OVER, '#adv')
                ok(not o, f"{nm} {info['name']}: 넘침 {o[:3]}")
                if out and W == 390:
                    pg.screenshot(path=str(out / f'{nm}-{cid}{b}.png'))
                # 눌러서 고르기 → 이름과 기술, 이어서 각성 창
                pg.wait_for_timeout(500)
                pg.locator('.advpick').first.scroll_into_view_if_needed()
                press('.advpick')
                pg.wait_for_timeout(60)
                r = pg.evaluate("""([cid,b])=>{const T=CHARS[cid].branches[b].tiers[5],w=G.weapons.find(x=>x.id===T.skill);return {tier:G.P.tier,lv:w&&w.lv,cls:className()===T.name};}""", [cid, b])
                ok(r['tier'] == 6 and r['lv'] == 5 and r['cls'], f"{nm} {info['name']}: 고르면 바뀜 {r}")
                try:
                    pg.wait_for_function("()=>modal==='pick'", timeout=8000)
                    ok('70' in pg.inner_text('#pick'), f"{nm} {info['name']}: 이어서 각성 창(레벨 70)")
                except Exception:
                    ok(False, f"{nm} {info['name']}: 각성 창이 이어지지 않음 ({pg.evaluate('()=>modal')})")
                pg.evaluate("()=>{G.queue.length=0;show(null);}")
        # 상태창과 안내서
        pg.evaluate("()=>{openStatus();}")
        pg.wait_for_timeout(100)
        o = pg.evaluate(OVER, '#status')
        ok(not o, f'{nm} 상태창 넘침 {o[:3]}')
        if out:
            pg.screenshot(path=str(out / f'{nm}-상태창.png'))
        pg.evaluate("()=>{show(null);openHelp('title');helpTab='class';renderHelp();}")
        pg.wait_for_timeout(100)
        o = pg.evaluate(OVER, '#helpBody')
        ok(not o, f'{nm} 안내서 넘침 {o[:3]}')
        n = pg.locator('#helpBody .who a[target="_blank"]').count()
        ok(n == 13, f'{nm} 안내서의 출처 {n}개(열두 사람, 패러데이는 둘)')
        if out:
            pg.evaluate("()=>{const e=[...document.querySelectorAll('#helpBody li')].find(l=>l.innerHTML.includes('rigb.org'));e.scrollIntoView({block:'center'});}")
            pg.screenshot(path=str(out / f'{nm}-안내서.png'))
        ok(not errs, f'{nm} 오류 {errs[:3]}')
        ctx.close()
    br.close()
print('FAIL final_calling | ' + '\n  '.join(bad[:40]) if bad else 'PASS final_calling')
sys.exit(1 if bad else 0)
