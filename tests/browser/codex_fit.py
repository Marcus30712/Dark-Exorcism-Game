#!/usr/bin/env python3
"""괴물 도감의 카드(v0.76, 진짜 브라우저): 한 화면인가, 줄과 단추가 제자리인가, 글이 온전한가, 괴물이 그림 칸 안에 그려졌는가, 누르면 되는가. v0.75는 휴대폰에서 열한 장을 내려야 했다.
  python3 tests/browser/codex_fit.py <그림 폴더> [글꼴 도우미 폴더] [너비x높이 · 아이폰 · 아이패드 …]   (적으면 그것만)
 1 예순여덟 마리를 하나씩 골라(만났을 때 · 못 만났을 때) 전체 길이가 한 장이다(넘어도 되는 작은 화면과 그 값은 CAP) · 2 탭 · 막 · 괴물 · 앞뒤 단추 · 「돌아가기」가 처음 화면에 다 보이고, 무엇을 골라도 제자리다
 3 글이 제 칸 밖으로 나가거나 낱말 가운데에서 잘리지 않고, 바탕과 또렷이 갈린다. 단추와 칸은 무엇에도 가리지 않는다 · 4 괴물이 그림 칸 안에 온전히, 작지 않게 그려진다(칠한 점을 세어 봄). 만난 것은 제 빛깔로, 못 만난 것은 그림자로 · 5 실제로 누르기: 막 · 괴물 · 앞뒤 · 탭 · 돌아가기, 두 번 누르기, 휴대폰 돌리기
재는 코드와 기준은 사파리 엔진으로 재는 codex_wk.py도 쓴다"""
import re, sys, pathlib
from tavern_fit import PC, TOUCH, SLACK
from prep_fit import SAFE
TOUCH = TOUCH + [(640, 360), (344, 882), (375, 553), (360, 560)]; PC = PC + [(800, 600), (900, 540), (960, 540), (900, 700)]  # 사파리 탭으로 연 아이폰 SE와 창을 줄인 PC까지
# 아이패드의 안전 여백(위 · 오른쪽 · 아래 · 왼쪽). 홈 화면 앱의 위쪽은 흐린 띠 36점까지
PADS = (('아이패드 에어 앱 눕힘', 1180, 820, (60, 0, 20, 0)), ('아이패드 미니 앱 눕힘', 1133, 744, (60, 0, 20, 0)), ('아이패드 9세대 앱 눕힘', 1080, 810, (56, 0, 0, 0)), ('아이패드 프로 앱 눕힘', 1366, 1024, (60, 0, 20, 0)), ('아이패드 에어 사파리 눕힘', 1180, 750, (0, 0, 20, 0)), ('아이패드 에어 앱 세움', 820, 1180, (60, 0, 20, 0)))
# 넘어도 되는 작은 화면: (너비, 높이)나 아이폰의 이름: {말: 화면 몇 장까지}. 그 밖은 모두 한 장
CAP = {(320, 568): {'en': 1.02}}
KINDS = 78  # 도감의 괴물 수(곁가지 보스 v0.77 둘 · v0.78 셋 · v0.79 둘 · v0.83 둘 · v0.84 하나를 더해 68 → 78)
# 그림 칸이 적어도 이만큼은 높아야 괴물이 보인다: 세운 화면 · 넓은 화면 · 눕힌 휴대폰
SIDE = lambda w, h: w >= 560 and (h <= 580 or w < 960 and w > h)  # 눕힌 휴대폰의 놓는 법을 쓰는 크기(shell.html의 v0.76 묶음)
SMALL = lambda w, h: w < 560 and h < 580  # 사파리 탭으로 연 아이폰 SE와 더 옛 휴대폰: 글이 긴 몇 마리는 그림이 납작하다(그래도 옛 도감의 36점보다 크다)
LOW = lambda w, h: 180 if SIDE(w, h) else 170 if w >= 960 else 80 if SMALL(w, h) else 100
READY = """()=>{fullOn=()=>true;meta.set.story=false;meta.set.bgm=0;const s=document.createElement('style');s.textContent='#ach{display:none!important}';document.head.append(s);
 window.__met=k=>{meta.seen={};DOGAM_IDS.forEach((id,i)=>{if(k==='all'||k==='some'&&i%6!==4)meta.seen[id]={s:1,k:[7,128,1284,99999][i%4]}})};window.__open=(k,id)=>{__met(k);openCodex('title');codexTab='dogam';if(id&&typeof dgPick==='function')dgPick(id);renderCodex()}}"""
MEAS = r"""const C_=/[\p{L}\p{N}%]/u,KO_=/[가-힣]/,vis=e=>e.checkVisibility({visibilityProperty:true}),R=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(v=>Math.round(v*10)/10)},rgb=s=>(s.match(/[\d.]+/g)||[]).map(Number),lum=c=>{const f=v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4;return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])},con=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const M=name=>{const o=document.querySelector('#overlay'),S=document.querySelector('#codex'),H=o.clientHeight,W=o.clientWidth,q=x=>[...S.querySelectorAll(x)].filter(vis),bad=[],card=q('.dg-c')[0],cb=card?rgb(getComputedStyle(card).backgroundColor):[0,0,0];let small=99,dim=99,dimAt='';
 const w=document.createTreeWalker(S,4);let n;while(n=w.nextNode()){const p=n.parentElement;if(!n.nodeValue.trim()||!vis(p))continue;if(LANG==='en'&&KO_.test(n.nodeValue))bad.push('한글 '+n.nodeValue.trim().slice(0,30));const r=document.createRange();r.selectNodeContents(n);const b=r.getBoundingClientRect(),c0=p.closest('button,.dg-h,.dg-b,.dg-x,.dg-c,.shead'),c=c0&&c0.offsetWidth?c0:S,k=c.getBoundingClientRect(),v=/^H/.test(p.tagName)?8:3;if(!b.width)continue;small=Math.min(small,parseFloat(getComputedStyle(p).fontSize));
  if(b.left<k.left-1||b.right>k.right+1||b.top<k.top-v||b.bottom>k.bottom+v)bad.push(n.nodeValue.trim().slice(0,24)+` 칸 밖 [${[b.left-k.left,k.right-b.right,b.top-k.top,k.bottom-b.bottom].map(v=>v.toFixed(1))}]`);
  if(p.closest('.dg-x')){let e=p,g=null;while(e&&!e.matches('.dg-c')){const z=rgb(getComputedStyle(e).backgroundColor);if(z.length===3||z[3]>.9){g=z;break}e=e.parentElement}const d=con(rgb(getComputedStyle(p).color),g||cb);if(d<dim){dim=d;dimAt=n.nodeValue.trim().slice(0,16)}}
  if(r.getClientRects().length>1){const t=n.nodeValue;let y=null;for(let i=0;i<t.length;i++){r.setStart(n,i);r.setEnd(n,i+1);const z=r.getClientRects()[0];if(!z||!z.width)continue;if(y!==null&&z.top>y+6&&C_.test(t[i])&&C_.test(t[i-1]))bad.push('잘린 낱말 '+t.slice(Math.max(0,i-8),i).trim()+'/'+t.slice(i,i+8).trim());y=z.top}}}
 if(LANG==='en')for(const e of S.querySelectorAll('[title],[alt],[aria-label]'))for(const a of ['title','alt','aria-label'])if(KO_.test(e.getAttribute(a)||''))bad.push('한글 @'+a+' '+e.getAttribute(a).slice(0,30));
 for(const x of ['.dg-x h4','.dg-x .dg-h b','.dg-x .dg-h em','.dg-x i'])for(const e of q(x))if(e.tagName!=='H4'&&e.getClientRects().length>1)bad.push('두 줄 '+e.textContent.slice(0,20));
 let waste='';const lv=[3,2,1].find(i=>S.classList.contains('f'+i));if(lv){const end=e=>e.getBoundingClientRect().bottom;S.classList.add('all');S.classList.remove('f'+lv);if(o.scrollHeight<=H&&end(S.lastElementChild)<=end(S)+1)waste='f'+lv;S.classList.add('f'+lv);S.classList.remove('all')}
 const hid=[...q('[role=tab],.dg-a button,.dg-t,.dg-p,.dg-n'),document.querySelector('#codexBack')].filter(e=>{const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,t=y<H&&document.elementFromPoint(x,y);return t&&t!==e&&!e.contains(t)}).map(e=>e.getAttribute('aria-label')||e.textContent);const tabs=q('[role=tab]'),size=L=>Math.min(99,...L.map(e=>e.getBoundingClientRect()).map(r=>Math.min(r.width,r.height))),cv=q('.dg-s canvas')[0],host=q('.dg-s')[0];
 return {name,hid,waste,lv:lv||0,full:o.scrollHeight/H,tabs:tabs.map(R),back:R(document.querySelector('#codexBack')),acts:q('.dg-a button').map(R),tiles:q('.dg-t').map(R),go:q('.dg-p,.dg-n').map(R),card:card?R(card):null,stage:host?R(host):null,canvas:cv?[cv.width,cv.height,R(cv)]:null,dpr:devicePixelRatio,bad:bad.slice(0,3),wide:o.scrollWidth-W,top:o.scrollTop,box:R(S),small,dim,dimAt,tap:size([...tabs,document.querySelector('#codexBack')]),cell:size(q('.dg-a button,.dg-t')),arrow:size(q('.dg-p,.dg-n')),name2:q('.dg-x h4').some(e=>e.offsetHeight>parseFloat(getComputedStyle(e).lineHeight)*1.5)}};"""
# 괴물이 정말 그려졌는지: 같은 칸에 만난 모습과 그림자를 따로 그려 다른 점만 모으면 괴물의 자리가 나온다. [왼쪽, 위, 오른쪽, 아래(칸에 견준 몫), 다른 점의 몫]
# 화면에 있는 그림이 제대로 그린 것과 같은가: 풍경이 비거나, 못 만난 괴물을 제 빛깔로 그리면 다르다(다른 점의 몫)
SAME = r"""const Q=()=>{const c=document.querySelector('.dg-s canvas'),d=document.createElement('canvas');d.width=c.width;d.height=c.height;dgPaint(d,dgSel,!!meta.seen[dgSel]);const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data,b=d.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>60)n++;return +(n/(a.length/4)).toFixed(3)};"""
PIX = r"""const P=(id,w,h)=>{const A=document.createElement('canvas'),B=document.createElement('canvas');for(const c of [A,B]){c.width=w;c.height=h}dgPaint(A,id,true);dgPaint(B,id,false);const a=A.getContext('2d').getImageData(0,0,w,h).data,b=B.getContext('2d').getImageData(0,0,w,h).data;let l=w,t=h,r=0,e=0,n=0;for(let i=0,p=0;i<a.length;i+=4,p++)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>40){const x=p%w,y=p/w|0;n++;if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>e)e=y}return [l/w,t/h,(r+1)/w,(e+1)/h,n/w/h].map(v=>+v.toFixed(3))};"""
ALL = "async()=>{" + MEAS + SAME + PIX + r"""document.querySelector('#overlay').classList.remove('arming');const O=[],L=STAGES.flatMap((s,i)=>dogamOf(i+1));if(typeof dgReady==='function')await dgReady();for(const k of ['all','none']){__open(k);document.querySelector('#overlay').classList.remove('arming');L.forEach((id,i)=>{dgPick(id);const m=M(`${k==='all'?'만남':'못 만남'} ${EN[id].n}`);m.id=id;m.k=k;m.c=EN[id].c;m.at=DG_AT[id]||'';if(i%9===(k==='all'?0:4)&&m.canvas){m.same=Q();m.dark=[...document.querySelectorAll('#codex .dg-t img:first-child')].filter(e=>/brightness\(0\)/.test(getComputedStyle(e).filter)).length}O.push(m)})}
 // 그림은 칸이 가장 낮은 것들과 고루 뽑은 것들만(한국어에서는 모두)
 {const A=O.filter(m=>m.k==='all'&&m.canvas),lo=Math.min(...A.map(m=>m.canvas[1]));A.forEach((m,i)=>{if(LANG==='ko'||i%5===0||m.canvas[1]<lo*1.12)m.pix=P(m.id,m.canvas[0],m.canvas[1])})}
 // 다른 탭도 머리와 「돌아가기」가 같은 자리다
 __met('all');for(const t of ['task','anom','tale']){codexTab=t;renderCodex();document.querySelector('#overlay').scrollTop=0;const m=M('탭 '+t);m.tab=1;m.k='all';O.push(m)}codexTab='dogam';renderCodex();return O}"""
def judge(t, L, w, h, cap, safe=None):
    out = []; near = lambda a, b, d=.6: len(a) == len(b) and all(abs(x - y) <= d for p, q in zip(a, b) for x, y in zip(p, q)); see = lambda B: all(b[0] >= -.5 and b[1] >= -.5 and b[2] <= w + .5 and b[3] <= h + .5 for b in B)
    for r in L:
        say = lambda m: out.append(f"{t} {r['name']}: {m}"); base = next(x for x in L if x.get('k') == r.get('k'))  # 만난 것이 다르면 가장 긴 글도 다르다(창을 연 동안에는 바뀌지 않는다)
        if not near(base['tabs'] + [base['back']], r['tabs'] + [r['back']]): say(f"탭이나 「돌아가기」가 움직임 {base['tabs'][:1]} {base['back']} → {r['tabs'][:1]} {r['back']}")
        if not see(r['tabs'] + [r['back']]): say(f"탭이나 「돌아가기」가 처음 화면에 없음 {r['back']}")
        if r['bad'] and not r.get('tab'): say(f"글 {r['bad']}")
        if r['wide'] > 0: say(f"가로로 {r['wide']} 넘침")
        if safe and not (r['box'][0] >= safe[3] - .5 and r['box'][2] <= w - safe[1] + .5 and min(x[1] for x in r['tabs']) >= safe[0] - .5 and r['back'][3] <= h - safe[2] + 1.5): say(f"카메라나 아래 막대 자리로 들어감 {r['box']} {r['back']}")
        if r.get('tab'): continue
        c = r['card']; s = r['stage']; one = r['full'] <= 1.004
        if r['full'] > cap: say(f"화면 {r['full']:.3f}장 (기준 {cap:.3f})")
        if not c or not s or not r['canvas']: say('카드나 그림 칸이 없음'); continue
        if one and not see(r['acts'] + r['tiles'] + r['go'] + [c]): say(f"막 · 괴물 · 카드가 처음 화면에 다 보이지 않음 {c}")
        if not near(base['acts'], r['acts']) or not near([base['card'][:3 if cap > 1.01 else 4]], [c[:3 if cap > 1.01 else 4]]) or not near(base['go'], r['go']) or not near(base['tiles'][:6], r['tiles'][:6]): say(f"고르니 줄이나 단추가 움직임 막 {base['acts'][:1]}→{r['acts'][:1]} 카드 {base['card']}→{c} 앞뒤 {base['go'][:1]}→{r['go'][:1]}")
        if r['lv'] != base['lv']: say(f"고르니 줄인 정도가 달라짐 f{base['lv']} → f{r['lv']}")
        if len(r['tiles']) not in (6, 7, 8, KINDS): say(f"괴물 칸이 {len(r['tiles'])}개")
        if (w >= 960 and h > 580) != (len(r['tiles']) == KINDS and not r['acts'] and not r['go']): say(f"넓은 화면의 놓는 법이 아님(또는 그 거꾸로) 칸 {len(r['tiles'])} 막 {len(r['acts'])} 앞뒤 {len(r['go'])}")
        if s[3] - s[1] < LOW(w, h): say(f"그림 칸이 낮음 {s[3] - s[1]:.0f}점 (기준 {LOW(w, h)})")
        k = r['canvas']; d = max(r['dpr'], round(k[0] / (s[2] - s[0])))
        if abs(k[0] - (s[2] - s[0]) * d) > 2 or abs(k[1] - (s[3] - s[1]) * d) > 2 or not near([k[2]], [s], 1.1): say(f"그림이 칸과 맞지 않아 늘어나거나 비어 보임 {k} {s}")
        if r['small'] < 11: say(f"너무 작은 글 {r['small']}")
        if r['dim'] < 4.5: say(f"바탕과 잘 갈리지 않는 글 {r['dim']:.1f} 「{r['dimAt']}」")
        if r['tap'] < 32 or r['cell'] < 26 or r['arrow'] < 38: say(f"누르기 작음 단추 {r['tap']:.0f} · 칸 {r['cell']:.0f} · 앞뒤 {r['arrow']:.0f}")
        if r['waste']: say(f"쓸데없이 줄임 {r['waste']}")
        if r['hid']: say(f"다른 것에 가려 누를 수 없음 {r['hid'][:3]}")
        if r.get('same', 0) > .005 or 'dark' in r and r['dark'] != (0 if r['k'] == 'all' else KINDS): say(f"그림이 만난 것과 어긋남(풍경이 비었거나, 못 만난 괴물이 보임) 다른 점 {r['same']} · 어두운 칸 {r['dark']}")
        if r['top']: say(f"맨 위에서 열리지 않음 {r['top']}")
        if 'pix' in r:
            l, tp, rt, bt, n = r['pix']; tall = (bt - tp) * (s[3] - s[1]); wide = (rt - l) * (s[2] - s[0])
            if l <= .001 or rt >= .999 or tp <= .001: say(f"괴물이 그림 칸 밖으로 잘림 {r['pix']}")
            if r['c'] != 'n' and not (bt - tp >= .45 or rt - l >= .5): say(f"괴물이 작게 그려짐 {r['pix']}")
            if max(tall, wide) < (42 if SMALL(w, h) else 70) or n < .02: say(f"괴물이 거의 보이지 않음 {r['pix']}")
    return out
def brief(F):  # 같은 화면의 같은 잘못은 한 줄로 묶는다
    G = {}
    for f in F: a, _, m = f.partition(': '); G.setdefault((re.split(r' (?:못 )?만남 | 탭 ', a)[0], re.split(r'[\d\[(「]', m)[0]), []).append(f)
    return [v[0] + (f'  … 이런 것 {len(v)}' if len(v) > 1 else '') for v in G.values()]
SHOTS = (('윌오더위스프', 'all', 'gwihwa'), ('사슬 찬 유령', 'all', 'gaekgwi'), ('바다뱀', 'all', 'imugi'), ('밤의 백작', 'all', 'geuseunde'), ('못 만남', 'some', 'gangcheol'))
def main():
    from playwright.sync_api import sync_playwright
    out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/codex_fit'); out.mkdir(parents=True, exist_ok=True); real = None
    if len(sys.argv) > 2 and sys.argv[2] != '-': sys.path.insert(0, sys.argv[2]); import realfont; real = realfont.real
    game = pathlib.Path(__file__).resolve().parents[2] / 'index.html'; more = .004 + (0 if real else SLACK); fails, errs = [], []; only = sys.argv[3:]; use = lambda S: [x for x in S if not only or f'{x[0]}x{x[1]}' in only]
    ok = lambda c, m: c or fails.append(m)
    with sync_playwright() as p:
        br = p.chromium.launch()
        def ctx(w, h, touch, loc='ko-KR', safe=None):
            c = br.new_context(locale=loc, viewport={'width': w, 'height': h}, device_scale_factor=2 if touch else 1, is_mobile=touch, has_touch=touch, service_workers='block')
            if real: real(c)
            else: c.route('**/fonts.g*/**', lambda r: r.abort())
            g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e)[:160])); g.goto(game.as_uri())
            if safe: c.new_cdp_session(g).send('Emulation.setSafeAreaInsetsOverride', {'insets': dict(zip(('top', 'right', 'bottom', 'left'), safe))})
            g.wait_for_timeout(450); g.evaluate(READY); return c, g
        if not ctx(390, 844, True)[1].evaluate("()=>typeof dgPick==='function'&&typeof dgPaint==='function'"): print('FAIL codex_fit: 도감의 카드(dgPick · dgPaint)가 없음'); sys.exit(1)
        def sweep(g, lang, name, w, h, safe=None):
            g.evaluate("()=>__open('all')"); g.wait_for_timeout(120); g.evaluate('()=>document.fonts.ready.then(()=>1)'); g.wait_for_timeout(60)
            L = g.evaluate(ALL); fails.extend(judge(f'{lang} {name}', L, w, h, CAP.get(name if safe else (w, h), {}).get(lang, 1) + more, safe)); C = [r for r in L if not r.get('tab') and r['stage']]
            if C: print(f"{lang} {name}: 화면 {max(r['full'] for r in C):.3f} · 줄임 f{C[0]['lv']} · 그림 칸 {min(r['stage'][3] - r['stage'][1] for r in C):.0f}~{max(r['stage'][3] - r['stage'][1] for r in C):.0f}점 · 이름 두 줄 {[r['name'][3:] for r in C if r['name2']]}", flush=True)
            for n, k, id_ in SHOTS: g.evaluate("([k,id])=>__open(k,id)", [k, id_]); g.wait_for_timeout(80); g.screenshot(path=str(out / f'{name}_{lang}_{n}.png'))
        for lang, loc in (('ko', 'ko-KR'), ('en', 'en-US')):
            for touch, S in ((False, PC), (True, TOUCH)):
                for w, h in use(S): c, g = ctx(w, h, touch, loc); sweep(g, lang, f'{w}x{h}', w, h); c.close()
            for n, w, h, safe in [('아이폰 ' + n, w, h, s) for n, w, h, s in SAFE] + list(PADS): 
                if not only or n.split()[0] in only: c, g = ctx(w, h, True, loc, safe); sweep(g, lang, n, w, h, safe); c.close()
        # 실제로 누르기
        for tag, w, h, touch in (('휴대폰', 390, 844, True), ('작은 휴대폰', 360, 640, True), ('눕힌 휴대폰', 844, 390, True), ('태블릿', 768, 1024, True), ('PC', 1280, 720, False)):
            if only and f'{w}x{h}' not in only: continue
            c, g = ctx(w, h, touch); hit = lambda s: g.tap(s, timeout=3000) if touch else g.click(s, timeout=3000); put = lambda x, y: (g.touchscreen.tap if touch else g.mouse.click)(x, y); mid = lambda s: g.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}", s)
            st = lambda: g.evaluate("()=>{const v=e=>e.checkVisibility({visibilityProperty:true}),t=[...document.querySelectorAll('#codex .dg-x h4')].filter(v).map(e=>e.textContent).join('|'),k=[...document.querySelectorAll('#codex .dg-t[aria-pressed=true]')].filter(v).map(e=>EN[e.dataset.k].n).join('|'),a=[...document.querySelectorAll('#codex .dg-a [aria-pressed=true]')].map(e=>e.dataset.a).join('|'),r=[...document.querySelectorAll('#codex .dg-r.on')].map(e=>e.dataset.r).join('|');return [modal,t,k,a,r].join()}"); wide = w >= 960
            want = lambda id_, m: ok(st() == g.evaluate("id=>['codex',EN[id].n,EN[id].n,EN[id].st,EN[id].st].join()", id_), f"{tag}: {m} → {st()}")
            try:
                g.evaluate("()=>{__met('all');renderTitle();show('title')}"); g.wait_for_timeout(420); g.evaluate("()=>document.querySelector('#codexBtn').scrollIntoView({block:'center'})"); g.wait_for_timeout(60); x, y = mid('#codexBtn'); put(x, y); g.wait_for_timeout(60); put(x, y); g.wait_for_timeout(400); ok(g.evaluate("()=>[modal,codexTab].join()") == 'codex,task', f"{tag}: 「퇴마 수첩」을 두 번 누르니 {g.evaluate('()=>[modal,codexTab].join()')}")
                hit('#tabDogam'); g.wait_for_timeout(80); L = g.evaluate("()=>STAGES.map((s,i)=>dogamOf(i+1))"); flat = sum(L, []); want(flat[0], '도감을 여니')
                if not wide:
                    hit('#codex .dg-a [data-a="3"]'); want(L[2][0], '제3막을 누르니'); hit(f'#codex .dg-t[data-k="{L[2][5]}"]'); want(L[2][5], '여섯째 칸을 누르니'); x, y = mid('#codex .dg-n'); i = flat.index(L[2][5])
                    for n in range(1, 6): put(x, y); g.wait_for_timeout(40); want(flat[i + n], f'같은 자리에서 다음을 {n}번 누르니')
                    x, y = mid('#codex .dg-p')
                    for n in range(1, 4): put(x, y); g.wait_for_timeout(40); want(flat[i + 5 - n], f'같은 자리에서 앞을 {n}번 누르니')
                    g.evaluate("id=>dgPick(id)", flat[0]); put(x, y); g.wait_for_timeout(40); want(flat[-1], '처음에서 앞을 누르니'); hit('#codex .dg-n'); want(flat[0], '끝에서 다음을 누르니')
                else:
                    for id_ in (L[6][3], L[9][5], L[0][2]): hit(f'#codex .dg-t[data-k="{id_}"]'); want(id_, f'칸을 누르니')
                    g.focus(f'#codex .dg-t[data-k="{L[4][2]}"]'); g.keyboard.press('Enter'); want(L[4][2], '글쇠로 고르니'); ok(g.evaluate("()=>document.activeElement.dataset.k") == L[4][2], f'{tag}: 글쇠로 고른 뒤 짚은 자리를 잃음')
                for t in ('#tabTask', '#tabAnom', '#tabTale'): hit(t); ok(g.locator('#codex .dg').count() == 0, f'{tag}: {t}에 도감이 남음')
                hit('#tabDogam'); g.wait_for_timeout(60); ok(g.evaluate("()=>document.querySelector('#overlay').scrollTop") == 0, f'{tag}: 다른 탭에서 돌아오니 내려가 있음')
                if touch and h > w:  # 창을 연 채 휴대폰을 돌리면 그 크기에 맞게 다시 줄이고 다시 그린다
                    C = "()=>{const s=document.querySelector('.dg-s'),c=s.querySelector('canvas'),o=document.querySelector('#overlay');return [o.scrollHeight<=o.clientHeight+1,Math.abs(c.width/c.height-s.clientWidth/s.clientHeight)<.02,document.querySelector('#codex').className]}"; a = g.evaluate(C); g.set_viewport_size({'width': 844, 'height': 390}); g.wait_for_timeout(200); b = g.evaluate(C); g.set_viewport_size({'width': w, 'height': h}); g.wait_for_timeout(200); d = g.evaluate(C); ok(b[:2] == [True, True] and d == a, f'{tag}: 돌리니 {a} → {b} → {d}')
                hit('#codexBack'); ok(g.evaluate('()=>modal') == 'title', f"{tag}: 「돌아가기」 {g.evaluate('()=>modal')}"); g.wait_for_timeout(420); hit('#codexBtn'); g.wait_for_timeout(400); hit('#tabTask'); g.evaluate("()=>{document.querySelector('#overlay').scrollTop=600}"); g.wait_for_timeout(60); hit('#codexBack'); ok(g.evaluate('()=>modal') == 'title', f'{tag}: 과업을 내려 보다가 「돌아가기」')
            except Exception as e: fails.append(f'{tag}: 누르다 멈춤 {str(e).splitlines()[0][:200]}')
            c.close()
        br.close()
    fails += ['오류 ' + e for e in dict.fromkeys(errs)]
    if fails: print(f'FAIL codex_fit ({len(fails)})\n  ' + '\n  '.join(brief(fails)[:60])); sys.exit(1)
    print(f"PASS codex_fit ({' '.join(only) if only else f'화면 {len(PC) + len(TOUCH)}가지와 아이폰 {len(SAFE)}가지 · 아이패드 {len(PADS)}가지'} × 두 언어 × 괴물 78마리를 만났을 때와 못 만났을 때)")
if __name__ == '__main__': main()
