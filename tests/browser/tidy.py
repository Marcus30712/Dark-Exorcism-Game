#!/usr/bin/env python3
"""v0.57 시작 화면 한 장 · 설정 네 묶음: 진짜 브라우저에서 눌러 보고 잰다.
  python3 tests/browser/tidy.py [그림 둘 곳] [글꼴 도우미가 있는 곳]
  1) 시작 화면: 여러 크기 × 두 언어 × 여러 상황에서 「출정 준비」가 첫 화면 안, 알림이 없으면 한 장에 다 들어감, 넘침과 잘린 글 없음, 누르는 것 높이 30 이상 · 이웃과 6 이상
     (작은 휴대폰부터 큰 아이폰·PC까지. 홈 화면 앱은 위아래 안전 여백만큼 좁아진다. 여유가 있는 화면에서는 소개 글과 난이도 설명이 보여야 한다)
     v0.73 옆으로 밀리지 않음 · 줄이는 것(f1~f3)은 글 상자가 정말 넘칠 때만: 상자 밖으로 삐져나온 장식까지 넘침으로 세면 자리가 있는데도 설명이 사라진다(v0.71). 세 난이도 모두
  2) 퇴마사를 바꿔도 카드 높이가 그대로, 잠긴 얼굴을 본 채로 다른 창에 갔다 와도 고른 퇴마사로 돌아옴
  3) 설정: 열여섯을 하나씩 눌러 값이 저장되고, 다시 켜도 눌린 모습이 그대로, 끝까지 내려도 「돌아가기」가 보임, 정지에서 열면 정지로 돌아감"""
import sys, pathlib
from playwright.sync_api import sync_playwright
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/tidy'); out.mkdir(parents=True, exist_ok=True)
real = None
if len(sys.argv) > 2: sys.path.insert(0, sys.argv[2]); import realfont; real = realfont.real
SLACK = 0 if real else 24  # 화면 글꼴을 못 받으면 넓은 대신 글꼴로 재게 되어 몇 줄이 더 접힌다. 정확한 자는 글꼴 도우미가 있을 때
game = (pathlib.Path(__file__).resolve().parents[2] / 'index.html').as_uri()
SIZES = ((360, 640), (390, 664), (390, 844), (1280, 720))
# 소개 글을 넣을지 말지 애매한 높이(아이폰 프로 맥스의 사파리, 갤럭시, 작은 노트북)와 홈 화면 앱(위 · 아래 안전 여백)
MORE = ((430, 740, 0, 0), (428, 746, 0, 0), (440, 763, 0, 0), (360, 740, 0, 0), (412, 765, 0, 0), (1366, 768, 0, 0), (1536, 742, 0, 0), (1280, 800, 0, 0), (1024, 768, 0, 0), (600, 960, 0, 0), (640, 900, 0, 0), (390, 844, 83, 34), (393, 852, 95, 34), (402, 874, 98, 34), (375, 812, 86, 34), (430, 932, 95, 34))  # 위 = 상태 표시줄 + iOS 26의 흐린 띠 36점(v0.75)
# 한국어로 소개 글과 난이도 설명이 함께 보여야 하는 크기(휴대폰 · 노트북 · 태블릿). 1536×742에는 두 줄인 쉬움과 어려움의 설명이 정말로 안 들어간다
DIFF3 = ('easy', 'normal', 'hard')
ROOMY = {(390, 844): DIFF3, (1280, 800): DIFF3, (600, 960): DIFF3, (640, 900): DIFF3, (1366, 768): DIFF3, (1024, 768): DIFF3, (1536, 742): ('normal',)}
CIDS = ('professor', 'doctor', 'hunter', 'gravedigger', 'photographer', 'acrobat')
OPEN = "meta.unl=[...new Set(meta.unl.concat(Object.keys(CHARS).map(c=>'char:'+c)))];meta.coins=123456;meta.best={stage:9,kills:123456,win:true,loop:3};meta.done=TASKS.map(t=>t.id);"
UPD = "document.getElementById('updText').textContent=_t('새 판이 나왔습니다: {ver} (지금 {GAME_VER})',{ver:'v0.99.9',GAME_VER});document.getElementById('updBar').hidden=false;"
CASES = (
    ('새 저장', '', True),
    ('모두 연 사람', OPEN, True),
    ('완전판', OPEN + "fullOn=()=>true;", True),
    ('새 판 알림', UPD, False),  # 알림이 있으면 맨 아래는 조금 내려도 된다. 「출정 준비」는 첫 화면 안
    ('알림과 저장 안내가 함께', OPEN + UPD + "saveRescue='bak';", False),
    ('알림과 긴 저장 안내가 함께', UPD + "saveRescue='none';", False),
)
# 누르는 것끼리의 틈(손가락이 옆 것을 누르지 않게). 나란한 단추 · 언어 · 탭은 한 덩어리로 본다
GAPS = """root=>{const v=e=>{if(!e.offsetParent||(e.checkVisibility&&!e.checkVisibility()))return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'},o=[];
 const T=[...document.querySelectorAll(root+' button,'+root+' input:not([type=file]),'+root+' textarea,'+root+' summary')].filter(v),grp=e=>e.closest('.seg,.langsw,.settabs')||e,nm=e=>e.id||(e.textContent||'').trim().slice(0,10)||e.className;
 for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const a=T[i],b=T[j];if(grp(a)===grp(b)||a.contains(b)||b.contains(a))continue;const p=a.getBoundingClientRect(),q=b.getBoundingClientRect(),dx=Math.max(p.left,q.left)-Math.min(p.right,q.right),dy=Math.max(p.top,q.top)-Math.min(p.bottom,q.bottom);
  if(a.closest('.sethead')||b.closest('.sethead')){if(!(a.closest('.sethead')&&b.closest('.sethead')))continue}if(dx<5.9&&dy<5.9)o.push(nm(a)+' · '+nm(b)+' '+Math.round(Math.max(dx,dy)*10)/10)}return o}"""
SEE = """()=>{const v=e=>{if(!e.offsetParent)return false;const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'};
 const T=document.getElementById('title'),o=document.getElementById('overlay'),E=[...T.querySelectorAll('*')].filter(v),bad=[];
 for(const e of E){const r=e.getBoundingClientRect();if(r.right>innerWidth+.5||r.left<-.5)bad.push('화면 밖 '+(e.id||e.className||e.tagName));}
 for(const e of E)if(e.matches('button,input')&&e.getBoundingClientRect().height<30)bad.push('낮은 단추 '+(e.id||e.textContent.trim())+' '+Math.round(e.getBoundingClientRect().height));
 const X=[...T.querySelectorAll('.cc.on h3,.cc.on p,.cc.on .path,#startBtn,.tile,.updbar,#updText,.tfoot p,.faces,.oneline')].filter(v);if(X.length<11)bad.push('잘린 글을 볼 칸을 못 찾음 '+X.length);
 for(const e of X)if(e.scrollWidth>e.clientWidth+1)bad.push('잘린 글 '+(e.id||e.className||e.tagName)+' '+e.scrollWidth+'>'+e.clientWidth);
 const u=document.getElementById('updText');if(v(u)&&u.getClientRects().length>1||v(u)&&u.offsetHeight>26)bad.push('새 판 알림이 두 줄 '+u.offsetHeight);
 if(o.scrollWidth>o.clientWidth)bad.push('옆으로 밀림 '+(o.scrollWidth-o.clientWidth));
 const f=['f1','f2','f3'].filter(k=>T.classList.contains(k)).pop(),cs=getComputedStyle(o),cp=document.getElementById('codePane');
 if(f){T.classList.remove(f);const need=T.offsetHeight+parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom)-(cp.hidden?0:cp.offsetHeight);T.classList.add(f);if(need<=o.clientHeight)bad.push('자리가 있는데 줄임 '+f+' ('+need+' ≤ '+o.clientHeight+')')}
 const b=document.getElementById('startBtn').getBoundingClientRect();
 return {bad:[...new Set(bad)],lede:v(T.querySelector('.lede')),desc:v(T.querySelector('.diffdesc')),start:Math.round(b.bottom),h:innerHeight,more:o.scrollHeight-o.clientHeight,card:Math.round(document.getElementById('charCard').getBoundingClientRect().height)}}"""
SET = {'setVol': 'vol', 'setBgm': 'bgm', 'setLang': 'lang', 'setStory': 'story', 'setNums': 'nums', 'setJoy': 'joy', 'setScale': 'scale', 'setEnt': 'ent', 'setGore': 'gore', 'setVfx': 'vfx', 'setHit': 'hit',
       'setFxA': 'fxA', 'setShake': 'shake', 'setFlash': 'flash', 'setPerf': 'perf', 'setRefine': 'refine', 'setFps': 'fps'}
fails, errs = [], []
def ok(c, m):
    if not c: fails.append(m)
def page(br, loc, w, h):
    mob = w < 700 or h < 500
    c = br.new_context(locale=loc, viewport={'width': w, 'height': h}, is_mobile=mob, has_touch=mob, service_workers='block')
    if real: real(c)
    else: c.route('**/fonts.g*/**', lambda r: r.abort())
    g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); g.on('dialog', lambda d: d.accept())
    g.goto(game); g.wait_for_timeout(1300 if real else 500); g.add_style_tag(content='#ach{display:none!important}')
    return c, g
with sync_playwright() as p:
    br = p.chromium.launch()
    # 1) 시작 화면
    def title(g, at, one, ks=CIDS):
        H = []; R = None
        for k in ks:
            g.click('#ch-' + k); g.wait_for_timeout(30); R = r = g.evaluate(SEE); H.append(r['card'])
            for b in r['bad']: fails.append(f'{at}: {b}')
            ok(r['start'] <= r['h'] + SLACK, f"{at}: 「출정 준비」가 첫 화면 밖 {r['start']} > {r['h']}")
            if one: ok(r['more'] <= SLACK, f"{at}: 한 장에 안 들어감(+{r['more']})")
        ok(len(set(H)) == 1, f'{at}: 카드 높이가 바뀜 {H}')
        for x in g.evaluate(GAPS, '#title'): fails.append(f'{at}: 너무 붙은 단추 {x}')
        moon = g.evaluate("()=>{titleSkip=false;drawTitleBg();const m=titleMoonAt,k=innerWidth/W,b=document.getElementById('setBtn').getBoundingClientRect(),x=Math.max(b.left,Math.min(m.x*k,b.right)),y=Math.max(b.top,Math.min(m.y*k,b.bottom));return innerWidth<innerHeight?Math.round(m.r*k-Math.hypot(m.x*k-x,m.y*k-y)):-9}")
        ok(moon <= 6, f'{at}: 「설정」 단추가 달을 {moon}점 덮음')
        return R
    def diffs(g, at, loc, w, h):
        D = {}
        for d in DIFF3:
            g.evaluate("d=>{saveRescue='';document.getElementById('updBar').hidden=true;prep.diff=d;renderTitle();show('title')}", d); g.wait_for_timeout(40); r = g.evaluate(SEE)
            for b in r['bad']: fails.append(f'{at} {d}: {b}')
            D[d] = r['desc']
            if loc == 'ko-KR' and d in ROOMY.get((w, h), ()): ok(r['lede'] and r['desc'], f'{at} {d}: 자리가 넉넉한데 소개 글이나 난이도 설명이 없음')
        ok(D['easy'] or not D['hard'], f'{at}: 어려움의 설명은 보이는데 쉬움의 설명은 없음')  # v0.74 쉬움의 글이 더 길면 쉬움만 사라진다
    for loc in ('ko-KR', 'en-US'):
        for w, h in SIZES:
            for name, js, one in CASES:
                c, g = page(br, loc, w, h); at = f'{loc[:2]} {w}×{h} {name}'
                g.evaluate('()=>{' + js + 'renderTitle();show("title")}'); g.wait_for_timeout(80); r = title(g, at, one)
                if h == 844 and one: ok(r['lede'] and r['desc'], f'{at}: 자리가 넉넉한데 소개 글이나 난이도 설명이 없음')
                g.screenshot(path=str(out / f"title_{loc[:2]}_{w}x{h}_{CASES.index((name, js, one))}.png"))
                if not js: diffs(g, at, loc, w, h)
                c.close()
        for w, h, up, dn in MORE:
            c, g = page(br, loc, w, h); at = f'{loc[:2]} {w}×{h}' + (f'(앱 {up}/{dn})' if up else '')
            if up: c.new_cdp_session(g).send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': up, 'bottom': dn}}); g.wait_for_timeout(60)
            if not up: diffs(g, at, loc, w, h)  # 처음 켠 사람의 화면에서
            for name, js, one in CASES:
                g.evaluate('()=>{' + "saveRescue='';document.getElementById('updBar').hidden=true;" + js + 'renderTitle();show("title")}'); g.wait_for_timeout(50); title(g, f'{at} {name}', one, ('professor', 'acrobat'))
            # 알림이 뒤늦게 뜨거나 화면을 돌려도 다시 맞춘다
            g.screenshot(path=str(out / f'title_{loc[:2]}_{w}x{h}_{up}.png')); c.close()
    c, g = page(br, 'ko-KR', 390, 844); g.evaluate("()=>{" + OPEN + "saveRescue='none';renderTitle();show('title')}"); g.set_viewport_size({'width': 390, 'height': 664}); g.wait_for_timeout(200); r = g.evaluate(SEE)
    ok(r['start'] <= r['h'] + SLACK, f"켜 둔 채 화면이 낮아짐(주소창이 나옴): 「출정 준비」가 밖 {r['start']} > {r['h']}"); g.evaluate("()=>{" + UPD + "saveRescue='';renderTitle()}"); g.set_viewport_size({'width': 390, 'height': 844}); g.wait_for_timeout(200)
    ok(g.evaluate(SEE)['lede'], '다시 높아졌는데 소개 글이 돌아오지 않음'); c.close()
    # 2) 잠긴 얼굴을 본 채로 다른 창에
    c, g = page(br, 'ko-KR', 390, 844)
    for way in ('#hubBtn', '#codexBtn', '#archBtn', '#shopBtn', '#setBtn', '#helpBtn'):
        g.evaluate("()=>{renderTitle();show('title')}"); g.click('#ch-hunter'); ok(g.is_disabled('#startBtn'), f'{way}: 잠긴 사냥꾼을 보는 동안 「출정 준비」가 켜져 있음')
        g.click(way); g.wait_for_timeout(120); ok(g.evaluate('modal') != 'title', f'{way}: 창이 열리지 않음')
        g.evaluate("()=>{renderTitle();show('title')}"); ok(g.is_enabled('#startBtn') and '교수' in g.inner_text('#charCard'), f'{way}: 돌아왔을 때 고른 교수가 보이지 않음')
    if g.is_enabled('#startBtn'): g.click('#startBtn')
    g.wait_for_timeout(120); ok(g.evaluate("modal==='prep'&&selChar==='professor'"), '출정 준비가 교수로 열리지 않음'); c.close()
    # 3) 설정. 가로로 눕힌 휴대폰(844×390)에서는 길게 내려가므로 붙은 머리를 여기서 본다
    for loc in ('ko-KR', 'en-US'):
        for w, h in SIZES + ((844, 390),):
            c, g = page(br, loc, w, h); at = f'{loc[:2]} {w}×{h} 설정'
            g.click('#setBtn'); g.wait_for_timeout(120); far = 0
            for t in ('base', 'view', 'save', 'app'):
                g.click('#tab-' + t); g.wait_for_timeout(60)
                r = g.evaluate("""()=>{const o=document.getElementById('overlay'),P=[...document.querySelectorAll('.setpane')].filter(p=>!p.hidden),bad=[];
                  for(const e of document.querySelectorAll('#settings *')){if(!e.offsetParent)continue;const q=e.getBoundingClientRect();if(!q.width)continue;if(q.right>innerWidth+.5||q.left<-.5)bad.push('화면 밖 '+(e.id||e.className||e.tagName));
                    const b=e.closest('.setbox');if(b&&e!==b&&(q.right>b.getBoundingClientRect().right+.5))bad.push('칸 밖 '+(e.id||e.className||e.tagName));
                    if(e.matches('button,summary')&&!e.matches('.sw')&&q.height<30)bad.push('낮은 단추 '+(e.id||e.textContent.trim())+' '+Math.round(q.height));}
                  o.scrollTop=99999;const k=document.getElementById('setBack').getBoundingClientRect(),x=document.elementFromPoint(k.x+k.width/2,k.y+k.height/2),s=o.scrollTop;
                  const up=document.elementFromPoint(innerWidth/2,Math.max(1,k.y/2)),above=up&&up.closest('.setbox'),z=document.getElementById('resetBtn'),zap=z.offsetParent?Math.round(z.getBoundingClientRect().top-k.bottom):999;o.scrollTop=0;
                  return {n:P.length,id:P[0]&&P[0].id,bad:[...new Set(bad)],back:k.y>=0&&!!x&&!!x.closest('#setBack'),above:!!above,scroll:s,zap}}""")
                ok(r['n'] == 1 and r['id'] == 'pane-' + t, f'{at} {t}: 탭 하나만 보여야 함 {r}')
                for b in r['bad']: fails.append(f'{at} {t}: {b}')
                far = max(far, r['scroll']); [fails.append(f'{at} {t}: 너무 붙은 단추 {x}') for x in g.evaluate(GAPS, '#settings')]; ok(r['back'], f'{at} {t}: 끝까지 내리면 「돌아가기」가 가려짐'); ok(not r['above'], f'{at} {t}: 붙은 머리 위로 내용이 비침'); ok(r['zap'] >= 200, f"{at} {t}: 「저장 지우기」가 「돌아가기」와 가까움 {r['zap']}")
                g.screenshot(path=str(out / f'set_{loc[:2]}_{w}x{h}_{t}.png'))
            if h < 500: ok(far > 150, f'{at}: 눕힌 화면에서 내려가 본 거리가 짧아 머리를 보지 못함 {far}')
            c.close()
    c, g = page(br, 'ko-KR', 390, 844); g.click('#setBtn')
    ids = g.evaluate("()=>[...document.querySelectorAll('#settings select,#settings input:not([type=file])')].filter(e=>!e.closest('label[hidden]')).map(e=>e.id)")
    ok(set(ids) == set(SET), f'설정 열여섯이 다름 {sorted(set(ids) ^ set(SET))}')
    val = lambda i: g.evaluate("i=>{const e=document.getElementById(i);return e.type==='checkbox'?e.checked:e.value}", i)
    kept = lambda k: g.evaluate("k=>JSON.parse(localStorage.getItem(SAVE_KEY)).set[k]", k)
    def tab_of(i): g.click('#tab-' + g.evaluate("i=>document.getElementById(i).closest('.setpane').id.slice(5)", i))
    want = {}
    for i in [k for k in SET if k != 'setLang']:
        tab_of(i); kind = g.evaluate("i=>{const e=document.getElementById(i);return e.tagName==='SELECT'?(e._seg.dataset.sw?'sw':'seg'):e.type}", i)
        if kind == 'seg':
            for v in g.evaluate("i=>[...document.getElementById(i).options].map(o=>o.value)", i) * 2:
                g.click(f'#{i} + .seg button[value="{v}"]')
                on = g.evaluate("i=>[...document.getElementById(i)._seg.children].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.value)", i)
                ok(on == [v] and val(i) == v and str(kept(SET[i])) == v, f'{i}: {v}를 눌렀는데 표시 {on} · 값 {val(i)} · 저장 {kept(SET[i])}')
            v = g.evaluate("i=>document.getElementById(i).options[0].value", i); g.click(f'#{i} + .seg button[value="{v}"]')
        elif kind == 'sw':
            a = val(i); g.click(f'#{i} + .sw'); ok(val(i) != a and kept(SET[i]) == val(i) and g.get_attribute(f'#{i} + .sw', 'aria-checked') == str(val(i) == 'on').lower(), f'{i}: 스위치가 안 바뀜')
        elif kind == 'checkbox':
            a = val(i); g.click('#' + i); ok(val(i) is (not a) and kept(SET[i]) is val(i), f'{i}: 스위치가 안 바뀜')
        else:
            g.fill('#' + i, '25'); g.dispatch_event('#' + i, 'input'); ok(kept(SET[i]) == 25 and g.inner_text(f'#{i}N') == '25', f'{i}: 크기 25가 저장되거나 보이지 않음')
        want[i] = val(i)
    g.reload(); g.wait_for_timeout(500); g.click('#setBtn')
    for i, v in want.items(): ok(val(i) == v, f'{i}: 다시 켜니 {v} → {val(i)}')
    odd = g.evaluate("()=>[...document.querySelectorAll('#settings select')].filter(s=>s._seg&&(s._seg.dataset.sw?s._seg.getAttribute('aria-checked')!==String(s.value==='on'):[...s._seg.children].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.value).join()!==s.value)).map(s=>s.id)")
    ok(not odd, f'다시 켠 뒤 눌린 모습이 값과 다름 {odd}')
    g.click('#tab-base'); g.click('#setLang + .seg button[value="en"]'); g.wait_for_timeout(150)
    ok(g.evaluate("LANG==='en'&&modal==='settings'&&setTab==='base'") and g.inner_text('#tab-base') != '기본' and g.inner_text('#setVol >> xpath=../..') != '', '설정에서 영어로 바꾸기')
    ok(g.evaluate("()=>[...document.querySelectorAll('#setGore + .seg button')].every(b=>!/[가-힣]/.test(b.textContent))"), '영어로 바꾼 뒤 단추에 한글이 남음')
    g.click('#setLang + .seg button[value="ko"]'); g.wait_for_timeout(150); ok(g.evaluate("LANG==='ko'"), '설정에서 한국어로 되돌리기')
    g.evaluate("()=>{openSettings('title');showSetTab('save');document.querySelector('details.savecode').open=true}"); g.wait_for_timeout(80)
    for x in g.evaluate(GAPS, '#settings'): fails.append(f'저장 코드 칸을 편 채: 너무 붙은 단추 {x}')
    g.evaluate("()=>show('title')"); g.click('#codeOpen'); g.wait_for_timeout(80)
    for x in g.evaluate(GAPS, '#title'): fails.append(f'완전판 코드 칸을 편 채: 너무 붙은 단추 {x}')
    # 정지에서 연 설정은 정지로
    g.evaluate("()=>{meta.set.story=false;newGame('professor',null,0,'normal','normal',7);G.queue.length=0;show(null);openPause()}"); g.wait_for_timeout(150)
    g.evaluate("()=>openSettings('pause')"); g.wait_for_timeout(100); g.click('#tab-view'); g.click('#setBack'); g.wait_for_timeout(100)
    ok(g.evaluate("modal==='pause'&&!!G"), '정지에서 연 설정이 정지로 돌아가지 않음 ' + str(g.evaluate('modal')))
    g.set_viewport_size({'width': 844, 'height': 390}); g.evaluate("()=>{show(null);openPause();document.getElementById('overlay').scrollTop=9999}"); g.wait_for_timeout(80); g.evaluate("()=>openSettings('pause')"); g.wait_for_timeout(80)
    ok(g.evaluate("document.getElementById('overlay').scrollTop") == 0, '정지 화면을 내린 채 설정을 열면 맨 위가 아님'); c.close()
    br.close()
fails = list(dict.fromkeys(fails)) + ['오류 ' + e for e in dict.fromkeys(errs)]
print(('FAIL' if fails else 'PASS') + f' tidy (시작 화면 {(len(SIZES) + len(MORE)) * 2 * len(CASES)}판 · 설정 {len(SIZES) * 2 + 2}판 × 탭 4 · 설정 {len(SET)}가지)')
print('\n'.join(fails[:80])); sys.exit(bool(fails))
