#!/usr/bin/env python3
"""펫 고르기와 수련장이 한 화면인가(v0.65). 앞 판의 펫 고르기는 PC에서 한 장 반, 휴대폰에서 두 장이 넘어 셋을 견주려면 오르내려야 했고, 수련장은 PC에서도 한 장 반이었다.
  python3 tests/browser/pet_shop_fit.py <그림 폴더> [글꼴 도우미 폴더]
 1 전체 길이가 한 장이다(넘어도 되는 작은 화면과 그 값은 CAP). 카메라 자리가 있는 아이폰도 · 2 눌러야 할 단추(짐승 셋과 정하는 단추, 탭 둘과 「돌아가기」)가 처음 화면에 다 보인다 · 3 짐승이나 탭, 퇴마사를 바꿔도 그 단추들은 제자리다
 4 글이 칸 밖으로 나가지 않는다 · 5 휴대폰에서는 짐승을 눌러 살펴보고 아래 단추로 정한다(설명을 눌러도 정해지지 않는다). 넓은 화면에서는 카드를 누르면 바로 정해진다 · 6 실제로 눌러 사고 길을 바꾸고, 껐다 켜도 그대로다
 7 창을 여닫는 단추를 두 번 눌러도 바뀐 화면의 것까지 눌리지 않는다(실링이 저절로 쓰이지 않게)
재는 코드와 기준은 사파리 엔진으로 재는 pet_shop_wk.py도 가져다 쓴다"""
import sys, pathlib
from tavern_fit import PC, TOUCH, SLACK
from prep_fit import SAFE
WHO = ('professor', 'doctor', 'hunter', 'gravedigger', 'photographer', 'acrobat')
VIEW = [('petpick', i) for i in range(3)] + [('shop', 'new'), ('shop', 'mid'), ('shop', 'max')] + [('shop', c + n) for c in WHO for n in ('0', '2', '3')]
# 넘어도 되는 작은 화면: (너비, 높이): {(말, 'pet' · 'c' · 'p'): 화면 몇 장까지}. 그 밖은 모두 한 장
CAP = {(320, 568): {('ko', 'pet'): 1.09, ('ko', 'c'): 1.16, ('ko', 'p'): 1.12, ('en', 'pet'): 1.13, ('en', 'c'): 1.35, ('en', 'p'): 1.24}, (667, 331): {('en', 'pet'): 1.13, ('en', 'c'): 1.06}}
two = lambda w, h: w < 720 or h <= 520  # 살펴보고 정하는 배치(휴대폰과 낮은 화면)
kind = lambda v: 'pet' if v[0] == 'petpick' else 'c' if v[1] in ('new', 'mid', 'max') else 'p'
# 펫: 창을 열고 i번째를 살펴본다 · 수련장 공통: 처음 / 하다 만 것 / 다 한 것 · 개인: 퇴마사와 앞의 둘의 단계(2단계가 글이 가장 길다)
SET = """([s,v])=>{fullOn=()=>true;meta.set.story=false;const a=document.querySelector('#ach');a.innerHTML='';a.style.display='none';
 if(s==='petpick'){if(v===0||modal!==s){newGame('professor',null,0,'normal','normal',7);G.queue.length=0;show(null);openPet()}document.querySelectorAll('#petTabs button')[v].click();return}
 G=null;meta.unl=[...new Set([...meta.unl,...Object.keys(CHARS).map(k=>'char:'+k)])];const own=!['new','mid','max'].includes(v),n=+v.slice(-1);
 meta.coins=v==='new'?0:123456;meta.up={};meta.upB={};if(v==='mid')UPG.forEach((u,i)=>{meta.up[u.id]=Math.min(2,u.max-1);meta.upB[u.id]=!!(i%2)});if(v==='max')UPG.forEach(u=>{meta.up[u.id]=u.max;meta.upB[u.id]=true});
 if(own){psSel=v.slice(0,-1);meta.ps={[psSel]:{a:n,b:n,c:n===3?1:0}}}shopTab=own?'p':'c';renderShop();if(modal!=='shop')show('shop')}"""
MEAS = r"""s=>{const o=document.querySelector('#overlay'),S=document.getElementById(s),H=o.clientHeight,W=o.clientWidth,q=x=>[...S.querySelectorAll(x)],vis=e=>e.checkVisibility({visibilityProperty:true}),R=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(v=>Math.round(v*10)/10)};
 const must=q(s==='shop'?'#tabShopC,#tabShopP,#shopBack':'#petTabs button,#petGo,#petCards button').filter(vis),bad=[],w=document.createTreeWalker(S,4);let n,small=99;
 while(n=w.nextNode()){const p=n.parentElement;if(!n.nodeValue.trim()||!vis(p))continue;small=Math.min(small,parseFloat(getComputedStyle(p).fontSize));const r=document.createRange();r.selectNodeContents(n);const b=r.getBoundingClientRect(),c=p.closest('button,.it,.petcard,.shead')||S,k=c.getBoundingClientRect();
  if(b.left<k.left-1||b.right>k.right+1||b.top<k.top-2||b.bottom>k.bottom+2)bad.push(n.nodeValue.trim().slice(0,24)+` [${[b.left-k.left,k.right-b.right,b.top-k.top,k.bottom-b.bottom].map(v=>v.toFixed(1))}]`);
  // 낱말 가운데에서 줄이 바뀌는 곳(「7%」와 「를」 사이도)
  if(r.getClientRects().length>1){const t=n.nodeValue,C=/[\p{L}\p{N}%]/u;let y=null;for(let i=0;i<t.length;i++){r.setStart(n,i);r.setEnd(n,i+1);const z=r.getClientRects()[0];if(!z||!z.width)continue;if(y!==null&&z.top>y+6&&C.test(t[i])&&C.test(t[i-1]))bad.push('잘린 낱말 '+t.slice(Math.max(0,i-8),i).trim()+'/'+t.slice(i,i+8).trim());y=z.top}}}
 const all=must.map(R),tap=q('button').filter(vis).map(e=>e.getBoundingClientRect()).map(r=>Math.min(r.width,r.height));
 return {full:o.scrollHeight/H,seen:all.length>0&&all.every(r=>r[1]>=-.5&&r[3]<=H+.5&&r[0]>=-.5&&r[2]<=W+.5),all,ids:must.map(e=>e.id),wide:o.scrollWidth-W,bad,top:o.scrollTop,box:R(S),small,tap:Math.min(...tap),cards:q('.petcard').filter(vis).length,rows:q('#shopList .it').filter(vis).length}}"""
def judge(t, r, v, w, h, first, cap):
    """한 번 잰 것에서 어긋난 것을 글로 모은다. first = 같은 창에서 처음 잰 단추들의 자리"""
    pet = v[0] == 'petpick'; want = (['ptb0', 'ptb1', 'ptb2', 'petGo'] if two(w, h) else ['pet0', 'pet1', 'pet2']) if pet else ['tabShopC', 'tabShopP', 'shopBack']
    move = [r['ids'][i] for i, (a, b) in enumerate(zip(first['all'], r['all'])) if max(abs(x - y) for x, y in zip(a, b)) > .6]
    n = (r['cards'], 1 if two(w, h) else 3) if pet else (r['rows'], 6 if kind(v) == 'c' else 3)
    return [f'{t}: {m}' for bad, m in ((sorted(r['ids']) != sorted(want), f"보이는 단추 {r['ids']} (있어야 할 것 {want})"), (not r['seen'], f"단추가 처음 화면에 다 보이지 않음 {r['all']}"), (r['full'] > cap, f"화면 {r['full']:.3f}장 (기준 {cap:.3f})"), (move, f'바꾸니 단추가 움직임 {move}'),
        (r['wide'] > 0, f"가로로 {r['wide']} 넘침"), (r['bad'], f"글이 칸 밖 {r['bad'][:3]}"), (r['top'] != 0, f"맨 위에서 열리지 않음 {r['top']}"), (n[0] != n[1], f'보이는 카드나 줄이 {n[0]}개 (기준 {n[1]})'), (r['small'] < 10, f"너무 작은 글 {r['small']}"), (r['tap'] < 32, f"누르기 작은 단추 {r['tap']}")) if bad]
def main():
    from playwright.sync_api import sync_playwright
    out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/pet_shop_fit'); out.mkdir(parents=True, exist_ok=True); real = None
    if len(sys.argv) > 2: sys.path.insert(0, sys.argv[2]); import realfont; real = realfont.real
    game = pathlib.Path(__file__).resolve().parents[2] / 'index.html'; more = .004 + (0 if real else SLACK); fails, errs = [], []
    ok = lambda c, m: c or fails.append(m)
    with sync_playwright() as p:
        br = p.chromium.launch()
        def ctx(w, h, touch, loc='ko-KR', safe=None):
            c = br.new_context(locale=loc, viewport={'width': w, 'height': h}, is_mobile=touch, has_touch=touch, service_workers='block')
            if real: real(c)
            else: c.route('**/fonts.g*/**', lambda r: r.abort())
            g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e)[:160])); g.goto(game.as_uri())
            if safe: c.new_cdp_session(g).send('Emulation.setSafeAreaInsetsOverride', {'insets': dict(zip(('top', 'right', 'bottom', 'left'), safe))})
            g.wait_for_timeout(450); return c, g
        def sweep(g, lang, name, w, h, safe=None):
            first, line = {}, {}
            for v in (VIEW[0], ('shop', 'mid'), ('shop', 'doctor2')): g.evaluate(SET, list(v)); g.wait_for_timeout(60); g.evaluate('()=>document.fonts.ready.then(()=>1)')  # 글꼴을 먼저 받아 둔다(늦게 바뀌면 자리가 움직인 것처럼 잰다)
            for v in VIEW:
                t = f'{lang} {name} {v[0]} {v[1]}'
                try: g.evaluate(SET, list(v)); g.wait_for_timeout(20); r = g.evaluate(MEAS, v[0])
                except Exception as e: fails.append(f'{t}: {str(e).splitlines()[0][:120]}'); continue
                k = kind(v); fails.extend(judge(t, r, v, w, h, first.setdefault(v[0], r), (1 if safe else CAP.get((w, h), {}).get((lang, k), 1)) + more)); line[k] = max(line.get(k, 0), r['full'])
                if safe:
                    it, ir, ib, il = safe; b = r['box']; ok(b[0] >= il - .5 and b[2] <= w - ir + .5 and min(x[1] for x in r['all']) >= it - .5 and max(x[3] for x in r['all']) <= h - ib + .5, f"{t}: 카메라나 아래 막대 자리로 들어감 {b} {r['all']}")
                if lang == 'ko' and v in (VIEW[0], ('shop', 'mid'), ('shop', 'professor2')): g.screenshot(path=str(out / f'{name}_{k}.png'))
            if max(line.values(), default=0) > 1.004: print(lang, name, ' · '.join(f'{k} {x:.3f}' for k, x in line.items() if x > 1.004), flush=True)
        for lang, loc in (('ko', 'ko-KR'), ('en', 'en-US')):
            for touch, L in ((False, PC), (True, TOUCH)):
                for w, h in L: c, g = ctx(w, h, touch, loc); sweep(g, lang, f'{w}x{h}', w, h); c.close()
            for n, w, h, safe in SAFE: c, g = ctx(w, h, True, loc, safe); sweep(g, lang, '아이폰 ' + n, w, h, safe); c.close()
        # 펫: 실제로 눌러 고르기
        START = "()=>{meta.set.story=false;const a=document.querySelector('#ach');a.style.display='none';newGame('professor',null,0,'normal','normal',7);G.queue.length=0;show(null);openPet();window.__p=0;if(!window.__w){window.__w=pickPet;pickPet=(...x)=>(window.__p++,window.__w(...x))}}"
        now = lambda g: g.evaluate("()=>[modal,G.pet&&G.pet.type,window.__p].join()"); shown = lambda g: g.evaluate("()=>[...document.querySelectorAll('.petcard')].filter(e=>e.checkVisibility()).map(e=>e.innerText.replace(/\\s+/g,' ')).join('|')")
        for tag, w, h, touch in (('휴대폰', 390, 664, True), ('눕힌 휴대폰', 844, 390, True), ('PC', 1421, 618, False), ('태블릿', 768, 1024, True)):
            c, g = ctx(w, h, touch); hit = lambda s: g.tap(s, timeout=3000) if touch else g.click(s, timeout=3000)
            try:
                for i, (pet, name) in enumerate((('tiger', '마스티프'), ('bear', '검은 고양이'), ('falcon', '올빼미'))):
                    g.evaluate(START); g.wait_for_timeout(650)
                    if two(w, h):
                        hit(f'#ptb{i}'); ok(now(g) == 'petpick,,0', f'{tag} {pet}: 살펴보기만 했는데 {now(g)}'); s = shown(g); ok(g.evaluate("([p,s])=>PETS[p].sk.a.concat(PETS[p].sk.h,PETS[p].sk.u).every(k=>s.includes(`LV${k.lv} ${k.n}`)&&s.includes(k.d))&&s.includes(PETS[p].d)", [pet, s]) and '|' not in s, f'{tag} {pet}: 살펴본 짐승의 설명이 아니거나 빠진 것이 있음 {s[:80]}')
                        ok(g.evaluate("()=>[...document.querySelectorAll('#petTabs button')].map(b=>b.getAttribute('aria-selected')).join()") == ','.join(str(i == j).lower() for j in range(3)), f'{tag} {pet}: 고른 칸 표시'); b = g.locator('.petcard:not(.off)').bounding_box(); (g.touchscreen.tap if touch else g.mouse.click)(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2); ok(now(g) == 'petpick,,0', f'{tag} {pet}: 설명을 눌렀는데 {now(g)}')
                        ok(g.inner_text('#petGo') == name + '와 함께 간다', f"{tag} {pet}: 단추의 글 {g.inner_text('#petGo')}"); hit('#petGo')
                    else: ok(all(n in shown(g) for n in ('마스티프', '검은 고양이', '올빼미')) and shown(g).count('LV') == 18, f'{tag}: 셋의 기술 열여덟이 다 보여야 함 {shown(g).count("LV")}'); b = g.locator('.petcard').nth(i).bounding_box(); (g.touchscreen.tap if touch else g.mouse.click)(b['x'] + b['width'] / 2, b['y'] + b['height'] * (.2 + .3 * i))
                    g.wait_for_timeout(60); ok(now(g) == f',{pet},1', f'{tag} {pet}: 정한 뒤 {now(g)}')
                # 열리자마자 누른 것은 받지 않는다(전직 카드를 누르던 손)
                g.evaluate(START); b = g.locator('#petGo' if two(w, h) else '.petcard >> nth=1').bounding_box(); (g.touchscreen.tap if touch else g.mouse.click)(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2); g.wait_for_timeout(60); ok(now(g) == 'petpick,,0', f'{tag}: 열리자마자 누르니 {now(g)}')
                if not touch: g.wait_for_timeout(600); g.keyboard.press('2'); ok(now(g) == ',bear,1', f'{tag}: 번호 자판 2 → {now(g)}')
            except Exception as e: fails.append(f'{tag} 펫: 누르다 멈춤 {str(e).splitlines()[0][:140]}')
            c.close()
        # 수련장: 실제로 눌러 사고 길 바꾸기
        for tag, w, h, touch in (('휴대폰', 390, 664, True), ('눕힌 휴대폰', 844, 390, True), ('PC', 1421, 618, False)):
            c, g = ctx(w, h, touch); hit = lambda s: g.tap(s, timeout=3000) if touch else g.click(s, timeout=3000); on = lambda s: g.get_attribute(s, 'aria-pressed') == 'true'; look = lambda s: g.evaluate("s=>{const c=getComputedStyle(document.querySelector(s));return c.backgroundColor+c.boxShadow}", s)
            try:
                g.evaluate("()=>{meta.up={hp:1};meta.upB={};meta.coins=500;meta.ps={};shopTab='c';renderTitle();show('title')}"); hit('#shopBtn'); g.wait_for_timeout(450); ok(g.evaluate('modal') == 'shop' and '500' in g.inner_text('#shopCoins'), f'{tag}: 수련장이 열리지 않음')
                txt = g.inner_text('#shopList'); ok(g.evaluate("t=>UPG.every(u=>[u.name,u.desc,u.b.name,u.b.desc].every(x=>t.includes(x)))", txt), f'{tag}: 두 길의 이름과 효과가 다 보여야 함')
                ok(on('#upa-hp') and not on('#upb-hp') and look('#upa-hp') != look('#upb-hp'), f'{tag}: 처음의 길'); hit('#upb-hp'); ok(on('#upb-hp') and not on('#upa-hp') and g.evaluate('[meta.upB.hp,meta.up.hp,meta.coins].join()') == 'true,1,500', f"{tag}: 길 바꾸기 {g.evaluate('[meta.upB.hp,meta.up.hp,meta.coins].join()')}")
                hit('#buy-hp'); ok(g.evaluate('[meta.up.hp,meta.coins].join()') == '2,380' and '380' in g.inner_text('#shopCoins') and '180' in g.inner_text('#buy-hp') and '●●○○○' in g.inner_text('#shopList'), f"{tag}: 사기 {g.evaluate('[meta.up.hp,meta.coins].join()')} {g.inner_text('#buy-hp')}"); ok(g.is_disabled('#buy-revive'), f'{tag}: 380실링으로 440실링짜리가 눌림')
                hit('#tabShopP'); ok(g.is_visible('#psWho') and g.locator('#shopList .it').count() == 3 and g.is_visible('#shopLedeP') and not g.is_visible('#shopLedeC'), f'{tag}: 개인 수련 탭'); hit('#psb-a'); ok(g.evaluate("[psLv(psSel,'a'),meta.coins].join()") == '1,280', f"{tag}: 개인 수련 사기 {g.evaluate('meta.coins')}")
                hit('#tabShopC'); ok(not g.is_visible('#psWho') and g.locator('#shopList .it').count() == 6, f'{tag}: 공통 수련으로'); g.reload(); g.wait_for_timeout(450); ok(g.evaluate('[meta.up.hp,meta.upB.hp,meta.coins].join()') == '2,true,280', f"{tag}: 껐다 켜니 {g.evaluate('[meta.up.hp,meta.upB.hp,meta.coins].join()')}")
            except Exception as e: fails.append(f'{tag} 수련장: 누르다 멈춤 {str(e).splitlines()[0][:140]}')
            c.close()
        # 두 번 누르기: 「수련장」을 두 번 눌러도 길이 바뀌거나 사지지 않고, 「돌아가기」를 두 번 눌러도 시작 화면의 것이 눌리지 않는다
        for w, h, touch in ((1421, 618, False), (1920, 1080, False), (768, 1024, True), (390, 664, True), (390, 844, True), (360, 640, True), (844, 390, True)):
            c, g = ctx(w, h, touch); twice = lambda x, y: (g.touchscreen.tap(x, y), g.wait_for_timeout(60), g.touchscreen.tap(x, y)) if touch else g.mouse.dblclick(x, y, delay=20); at = lambda s, f: g.evaluate("([s,f])=>{const e=document.querySelector(s);e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return [r.left+r.width*f,r.top+r.height/2]}", [s, f]); st = lambda: g.evaluate("()=>[modal,JSON.stringify(meta.up),JSON.stringify(meta.upB),JSON.stringify(meta.ps),meta.coins,selChar,meta.diff,shopTab].join(' ')")
            for tab in ('c', 'p'):
                for f in (.1, .5, .9):
                    g.evaluate("t=>{meta.up={};meta.upB={};meta.ps={};meta.coins=9999;shopTab=t;G=null;renderTitle();show('title')}", tab); g.wait_for_timeout(420); a = st().replace('title', 'shop', 1); twice(*at('#shopBtn', f)); g.wait_for_timeout(120); b = st(); ok(a == b, f'{w}×{h} {tab} {f}: 「수련장」을 두 번 누르니 {b} (그대로면 {a})')
                    if g.evaluate('modal') != 'shop': continue
                    g.wait_for_timeout(400); a = st().replace('shop', 'title', 1); twice(*at('#shopBack', f)); g.wait_for_timeout(150); b = st(); ok(a == b, f'{w}×{h} {tab} {f}: 「돌아가기」를 두 번 누르니 {b} (그대로면 {a})')
            c.close()
        br.close()
    fails += ['오류 ' + e for e in dict.fromkeys(errs)]
    if fails: print(f'FAIL pet_shop_fit ({len(fails)})\n  ' + '\n  '.join(fails[:45] + (['…'] + fails[-15:] if len(fails) > 60 else fails[45:]))); sys.exit(1)
    print(f'PASS pet_shop_fit (화면 {len(PC) + len(TOUCH)}가지와 아이폰 {len(SAFE)}가지 × 두 언어 × 짐승 셋 · 공통 수련 셋 · 퇴마사 여섯의 개인 수련 셋)')
if __name__ == '__main__': main()
