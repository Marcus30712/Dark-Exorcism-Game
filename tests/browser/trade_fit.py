#!/usr/bin/env python3
"""유물상과 대장장이의 바꾸는 창(v0.75, 진짜 브라우저): 진화 짝이 읽히는가, 한 화면인가, 누른 것이 바뀌는가. 짝이 옳게 적히는지는 단위 시험 swap_mates.
  python3 tests/browser/trade_fit.py <그림 폴더> [글꼴 도우미 폴더] [너비x높이 …]   (크기를 적으면 그것만)
 1 전체 길이가 한 장이다(넘어도 되는 작은 화면과 그 값은 CAP) · 2 글이 칸 밖으로 나가거나 낱말 가운데에서 잘리지 않고, 꼬리표(「진화에 필요」 …)는 한 줄이다
 3 실제로 누르면 그 유물을 내려놓고 고른 것을 찬다. 「그만두기」는 실링을 쓰지 않는다. PC의 번호 글쇠 · 4 창의 제목 뒤로 싸움 화면의 글자가 비치지 않는다(축복 · 상자 · 인장 · 도움말 · 펫 고르기 · 선술집 · 멈춤 같은 싸움 중의 다른 창도)
퇴마사 여섯마다 글이 가장 긴 유물 넷과 무기 넷으로, 짝이 있을 때 · 이미 진화했을 때 · 짝이 없을 때를 다 연다. 재는 코드는 사파리 엔진으로 재는 trade_wk.py도 쓴다"""
import io, sys, pathlib
from tavern_fit import PC, TOUCH, SLACK
from prep_fit import SAFE
from level_adv_fit import MEAS, judge, longest
# 넘어도 되는 작은 화면: (너비, 높이)나 아이폰의 이름: {(말, 창): 화면 몇 장까지}. 창 p1 내려놓을 유물 · p2 대신 찰 유물 · w1 내려놓을 무기 · w2 대신 들 무기. 그 밖은 모두 한 장
CAP = {(320, 568): {('ko', 'p1'): 1.045, ('en', 'p1'): 1.175, ('en', 'w1'): 1.08}, (667, 331): {('ko', 'w1'): 1.075, ('en', 'p1'): 1.03, ('en', 'w1'): 1.14}}
READY = """()=>{fullOn=()=>true;meta.set.story=false;meta.unl=[...new Set([...meta.unl,...Object.keys(CHARS).map(k=>'char:'+k),...Object.keys(WD).map(k=>'w:'+k)])];const s=document.createElement('style');s.textContent='#ach{display:none!important}';document.head.append(s);
 const inP=swapInP,inW=swapInW,len=(k,o)=>(o.desc[0].length>1?o.desc[0]:o.desc).length+o.name.length*2;
 window.__job=cid=>{const ok=d=>!d.job||d.job===cid||(d.also||[]).includes(cid);return {w:Object.keys(WD).filter(k=>WD[k].type==='w'&&!WD[k].fuse&&ok(WD[k])),p:Object.keys(PD).filter(k=>ok(PD[k]))}};
 // 한 판을 차리고 바꾸는 창을 연다. W [무기, 레벨, 진화 Lv, 더할 것] · P [유물, 레벨] · kind 'p' 유물상 'w' 대장장이 · drop이 있으면 그것을 내려놓은 다음 창 · long이면 들어올 셋을 글이 긴 것으로
 window.__trade=(cid,W,P,kind,drop,long)=>{newGame(cid,null,0,'normal','normal',7);G.queue.length=0;show(null);G.weapons=[];G.passives={};
  for(const [id,lv,ev,more] of W){addWeapon(id,lv);const w=G.weapons[G.weapons.length-1];if(ev){w.lv=WD[id].max;w.evo=true;w.ev2=ev}Object.assign(w,more||{})}for(const [id,lv] of P)G.passives[id]=lv;
  G.stage=8;G.coins=9999;G.tavBuy={};G.tavStock=['gukbap','makgeolli','smith','pmerch','bottari'];recompute();
  const pick3=(all,own)=>all.filter(k=>!own(k)).sort((a,b)=>len(b,(WD[b]||PD[b]))-len(a,(WD[a]||PD[a]))).slice(0,3);
  swapInP=long?()=>pick3(__job(cid).p,k=>G.passives[k]>0):inP;swapInW=long?()=>pick3(__job(cid).w,k=>G.weapons.some(w=>w.id===k)):inW;
  openSwap(TAVERN.find(t=>t.id===(kind==='w'?'smith':'pmerch')),()=>{renderTavern();show('tavern')});if(drop!=null)pickFns[drop]()};
 // 사용자가 보내온 판: 사냥꾼, 엽총만 아직 · 덫과 은종과 사냥개는 진화함
 const w=n=>Object.keys(WD).find(k=>WD[k].name===n||WD[k].evo===n);window.__user=(kind,drop)=>__trade('hunter',[[CHARS.hunter.start,2],...['bait','boots','purse'].map((p,i)=>[__job('hunter').w.find(k=>WD[k].evo===p&&k!=='raven'),5,[1,3,4][i]])],[['boots',3],['purse',4],['scale',2],['bait',5]],kind,drop)}"""
ALL = "()=>{" + MEAS + """;const O=[],T=(name,want)=>{const m=M('pick',name),ch=[...document.querySelectorAll('#pick .evo .et')];m.want=want;if(ch.some(e=>e.offsetHeight>26||e.getClientRects().length>1))m.bad.push('꼬리표가 두 줄');if(document.querySelectorAll('#pick .card .evo').length!==want-1)m.bad.push('짝이 적히지 않은 카드');O.push(m)};
 const L=(id,d)=>(Array.isArray(d.desc)?d.desc[0]:d.desc).length+d.name.length*2;
 for(const c of Object.keys(CHARS)){const {w,p}=__job(c),st=CHARS[c].start,by=(a,D)=>a.slice().sort((x,y)=>L(y,D[y])-L(x,D[x])),lp=by(p.filter(k=>w.some(x=>WD[x].evo===k)),PD).slice(0,4),mw=lp.map(k=>by(w.filter(x=>WD[x].evo===k),WD)[0]),lw=by(w.filter(k=>k!==st),WD).slice(0,3),far=by(p.filter(k=>![st,...lw].some(x=>WD[x].evo===k)),PD).slice(0,4);
  const R=lp.map((k,i)=>[k,5-i]),two=w.filter(x=>WD[x].evo==='boots'),big={seals:['a','b'],lb:12,tm:'x'};
  __trade(c,mw.map((k,i)=>[k,3+i%2]),R,'p');T('p1 '+c+' 필요',lp.length+1);__trade(c,mw.map((k,i)=>[k,5,1+i]),R,'p');T('p1 '+c+' 진화함',lp.length+1);__trade(c,[[st,3],...lw.map(k=>[k,2])],far.map(k=>[k,2]),'p');T('p1 '+c+' 짝 없음',far.length+1);
  __trade(c,[[st,1],...two.map(k=>[k,5])],[['boots',1]],'p');T('p1 '+c+' 짝 둘',2);__trade(c,[[st,3],...lw.map(k=>[k,2])],far.map(k=>[k,4]),'p',0,1);T('p2 '+c+' 긴 것',4);__trade(c,mw.map((k,i)=>[k,3]),far.map(k=>[k,2]),'p',1);T('p2 '+c+' 짝 보장',4);
  __trade(c,[[st,3],...lw.map(k=>[k,4])],lw.map(k=>[WD[k].evo,2]),'w');T('w1 '+c+' 짝 있음',4);__trade(c,[[st,3],...lw.map((k,i)=>[k,5,5,big])],far.map(k=>[k,2]),'w');T('w1 '+c+' 진화함',4);__trade(c,[[st,3],...lw.map(k=>[k,2])],far.filter(k=>!lw.some(x=>WD[x].evo===k)).map(k=>[k,2]),'w');T('w1 '+c+' 짝 없음',4);
  __trade(c,[[st,3],...lw.slice(0,1).map(k=>[k,2])],far.map(k=>[k,2]),'w',0,1);T('w2 '+c+' 긴 것',4);__trade(c,[[st,3],...lw.map(k=>[k,2])],R,'w',1);T('w2 '+c+' 짝 보장',4)}return O}"""
# 창의 글을 감추고, 제목이 있는 자리 뒤에 무엇이 얼마나 밝게 비치는지
BACK = {'유물상': "__user('p')", '유물상 다음': "__user('p',2)", '대장장이': "__user('w')", '축복': 'openBless()', '상자': 'openChest(2)', '인장': 'openSeal()', '도움말': "openPause();openHelp('pause')", '수첩': "openCodex('over')", '펫 고르기': 'openPet()', '선술집': 'openTavern()', '멈춤': 'openPause()', '상태창': 'openStatus()', '전직': 'openAdv()'}
HEAD = "()=>[...document.querySelectorAll('.screen:not([hidden]) :is(.eyebrow,h2,.lede,.pknote,.hsum)')].filter(e=>e.checkVisibility()&&e.textContent.trim()).map(e=>{const q=document.createRange();q.selectNodeContents(e);const r=q.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(Math.round)})"
FULLHUD = "()=>{__user('p');const b=CHARS.hunter.branches[0];for(let t=0;t<5;t++)addWeapon(b.tiers[t].skill,3);for(const k of Object.keys(BLESS).slice(0,3))G.bless[k]=1;G.P.lvl=40;G.kills=5522;G.combo=3803;recompute();refreshSlots();show(null)}"
def shine(g, w, h):
    from PIL import Image
    L = g.evaluate(HEAD); g.evaluate("()=>{const s=document.createElement('style');s.id='__off';s.textContent='.screen:not([hidden]){opacity:0!important}';document.head.append(s)}"); g.wait_for_timeout(50)
    im = Image.open(io.BytesIO(g.screenshot())).convert('L'); g.evaluate("()=>document.getElementById('__off').remove()"); top = 0
    for a, b, c, d in L:
        v = sorted(im.crop((max(0, a), max(0, b), min(w, c), min(h, d))).tobytes()); top = max(top, v[int(len(v) * .995) - 1]) if v else top
    return top
def through(g, w, top):
    """v0.82 창의 위쪽 띠에 싸움 화면의 글자(시계 · 막 이름 · 처치)가 비치는 만큼: 글자를 보인 것과 지운 것의 가장 큰 밝기 차이"""
    from PIL import Image, ImageChops
    shot = lambda: Image.open(io.BytesIO(g.screenshot(clip={'x': 0, 'y': 0, 'width': w, 'height': top}))).convert('L')
    a = shot(); g.evaluate("()=>{document.querySelector('#hud').style.opacity=0}"); g.wait_for_timeout(50); b = shot(); g.evaluate("()=>{document.querySelector('#hud').style.opacity=''}"); return ImageChops.difference(a, b).getextrema()[1]
def main():
    from playwright.sync_api import sync_playwright
    out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/trade_fit'); out.mkdir(parents=True, exist_ok=True); real = None
    if len(sys.argv) > 2: sys.path.insert(0, sys.argv[2]); import realfont; real = realfont.real
    game = pathlib.Path(__file__).resolve().parents[2] / 'index.html'; more = .004 + (0 if real else SLACK); fails, errs = [], []
    ok = lambda c, m: c or fails.append(m); only = [tuple(map(int, a.split('x'))) for a in sys.argv[3:]]; use = lambda S: [x for x in S if not only or x in only]
    with sync_playwright() as p:
        br = p.chromium.launch()
        def ctx(w, h, touch, loc='ko-KR', safe=None):
            c = br.new_context(locale=loc, viewport={'width': w, 'height': h}, is_mobile=touch, has_touch=touch, service_workers='block')
            if real: real(c)
            else: c.route('**/fonts.g*/**', lambda r: r.abort())
            g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e)[:160])); g.goto(game.as_uri())
            if safe: c.new_cdp_session(g).send('Emulation.setSafeAreaInsetsOverride', {'insets': dict(zip(('top', 'right', 'bottom', 'left'), safe))})
            g.wait_for_timeout(450); g.evaluate(READY); return c, g
        def sweep(g, lang, name, w, h, safe=None):
            g.evaluate("()=>__user('p')"); g.wait_for_timeout(90); g.evaluate('()=>document.fonts.ready.then(()=>1)')  # 글꼴을 먼저 받아 둔다
            L = g.evaluate(ALL); fails.extend(judge(f'{lang} {name}', L, w, h, lang, lambda k: CAP.get(name if safe else (w, h), {}).get((lang, k), 1) + more, safe)); s = longest(L); s and print(lang, name, s, flush=True)
            for n, js in (('유물1', "()=>__user('p')"), ('유물2', "()=>__user('p',2)"), ('무기1', "()=>__user('w')")): g.evaluate(js); g.wait_for_timeout(620); g.screenshot(path=str(out / f'{name}_{lang}_{n}.png'))
        for lang, loc in (('ko', 'ko-KR'), ('en', 'en-US')):
            for touch, S in ((False, PC), (True, TOUCH)):
                for w, h in use(S): c, g = ctx(w, h, touch, loc); sweep(g, lang, f'{w}x{h}', w, h); c.close()
            for n, w, h, safe in SAFE if not only else (): c, g = ctx(w, h, True, loc, safe); sweep(g, lang, '아이폰 ' + n, w, h, safe); c.close()
        # 실제로 누르기
        for tag, w, h, touch in (('휴대폰', 390, 844, True), ('눕힌 휴대폰', 844, 390, True), ('PC', 1280, 720, False)):
            c, g = ctx(w, h, touch); hit = lambda s: g.tap(s, timeout=3000) if touch else g.click(s, timeout=3000); st = lambda: g.evaluate("()=>[modal,G.coins,Object.entries(G.passives).map(e=>e.join('')).join('+')].join(' ')"); w8 = lambda: g.wait_for_timeout(620)
            try:
                g.evaluate("()=>{__user('p');renderTavern();show('tavern')}"); w8(); hit('#tav-pmerch'); w8(); cost = g.evaluate("tavPrice(TAVERN.find(t=>t.id==='pmerch'))"); ok('유물상' in g.inner_text('#pickTitle'), f'{tag}: 유물상을 누르니 {g.inner_text("#pickTitle")}')
                hit('#pick2'); w8(); ok('저울' in g.inner_text('#pickTitle') and g.locator('#pickCards .card.pair').count() == 1, f"{tag}: 저울을 누르니 「{g.inner_text('#pickTitle')}」, 금색 카드 {g.locator('#pickCards .card.pair').count()}장")
                hit('#pickCards .card.pair'); g.wait_for_timeout(60); want = f"tavern {9999 - cost} boots3+purse4+bait5+"; ok(st().startswith(want) and st().endswith('1') and 'scale' not in st(), f'{tag}: 짝이 맞는 유물을 고르니 {st()} (기준 {want}…1)')
                for n in ('첫 창', '다음 창'):
                    g.evaluate("()=>{__user('p');show('tavern')}"); w8(); a = st(); g.evaluate("()=>__user('p')"); w8()
                    if n == '다음 창': hit('#pick0'); w8()
                    hit('#pickCards .card:last-child'); g.wait_for_timeout(60); ok(st() == a, f'{tag}: {n}에서 그만두니 {st()} (기준 {a})')
                if not touch:
                    g.evaluate("()=>__user('p')"); w8(); g.keyboard.press('3'); w8(); ok('저울' in g.inner_text('#pickTitle') and g.locator('#pickCards kbd').first.is_visible(), f'{tag}: 글쇠 3 → {g.inner_text("#pickTitle")}'); g.keyboard.press('4'); g.wait_for_timeout(60); ok(g.evaluate('modal') == 'tavern', f'{tag}: 글쇠 4(그만두기) → {g.evaluate("modal")}')
            except Exception as e: fails.append(f'{tag}: 누르다 멈춤 {str(e).splitlines()[0][:160]}')
            c.close()
        # 제목 뒤의 싸움 화면
        for w, h, touch, safe in ((390, 844, True, (47, 0, 34, 0)), (360, 640, True, None), (1280, 720, False, None)):
            c, g = ctx(w, h, touch, 'ko-KR', safe); row = []; g.evaluate("()=>{window.requestAnimationFrame=()=>0}")  # 그림이 움직이면 글자만의 차이를 잴 수 없다
            for n, js in BACK.items(): g.evaluate(FULLHUD); g.evaluate('()=>hud()'); g.wait_for_timeout(60); g.evaluate('()=>{' + js + '}'); g.wait_for_timeout(120); v = shine(g, w, h); d = through(g, w, 130 + (safe or [0])[0]); row.append(f'{n} {v}/{d}'); ok(v <= 34, f'{w}x{h} {n}: 제목 뒤로 싸움 화면이 비침 (밝기 {v}, 기준 34)'); ok(d <= 16, f'{w}x{h} {n}: 창의 위쪽에 싸움 화면의 글자가 비침 (차이 {d}, 기준 16)')
            print(f'{w}x{h} 제목 뒤의 밝기/비치는 글자:', ' · '.join(row), flush=True); c.close()
        br.close()
    fails += ['오류 ' + e for e in dict.fromkeys(errs)]
    if fails: print(f'FAIL trade_fit ({len(fails)})\n  ' + '\n  '.join(fails[:60])); sys.exit(1)
    print(f'PASS trade_fit (화면 {len(PC) + len(TOUCH)}가지와 아이폰 {len(SAFE)}가지 × 두 언어 × 바꾸는 창 66가지)')
if __name__ == '__main__': main()
