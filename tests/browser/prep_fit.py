#!/usr/bin/env python3
"""출정 준비가 한 화면인가(v0.64). 앞 판은 PC에서 화면 두 장 반, 휴대폰에서 세 장 넘게 이어졌고 「출정」이 맨 아래에 있었다.
  python3 tests/browser/prep_fit.py <그림 폴더> [글꼴 도우미 폴더]
 1 어느 칸을 열어도 「출정」과 여섯 칸이 처음 화면에 다 보인다 · 2 전체 길이가 한 장이다(넘어도 되는 작은 화면과 그 값은 CAP). 카메라 자리가 있는 아이폰도(SAFE) · 3 칸을 바꿔도 여섯 칸과 「출정」은 제자리에 있다
 4 글이 칸 밖으로 나가거나 줄여지지 않는다(고른 카드의 이름은 석 장의 모든 짝을 본다) · 5 실제로 눌러 고르면 칸의 값이 바뀌고 그대로 출정에 넘어간다 · 6 자판으로 골라도 초점이 누른 단추에 남는다 · 7 시작 화면의 단추를 두 번 눌러도 이 창의 것까지 눌리지 않는다
재는 코드와 기준은 사파리 엔진으로 재는 prep_wk.py도 가져다 쓴다"""
import sys, pathlib
from tavern_fit import PC, TOUCH, SLACK
KEYS = ('mode', 'diff', 'curse', 'ks', 'pae', 'hyung')
# 넘어도 되는 작은 화면: (너비, 높이): {(말, 상태, 칸): 화면 몇 장까지}. 그 밖은 모두 한 장
CAP = {(360, 640): {('en', 'all', 'pae'): 1.03}, (667, 375): {('ko', 'all', 'pae'): 1.01},
 (667, 331): {('ko', 'all', 'pae'): 1.15, ('en', 'all', 'pae'): 1.1, ('en', 'all', 'hyung'): 1.11},
 (320, 568): {('ko', 'new', 'diff'): 1.09, ('ko', 'new', 'pae'): 1.05, ('ko', 'all', 'diff'): 1.13, ('ko', 'all', 'pae'): 1.24, ('ko', 'all', 'hyung'): 1.04,
  ('en', 'new', 'diff'): 1.17, ('en', 'new', 'curse'): 1.09, ('en', 'new', 'pae'): 1.13, ('en', 'all', 'diff'): 1.19, ('en', 'all', 'curse'): 1.08, ('en', 'all', 'ks'): 1.05, ('en', 'all', 'pae'): 1.31, ('en', 'all', 'hyung'): 1.2}}
# 카메라 자리(안전 여백)가 있는 아이폰: 이름, 너비, 높이, (위, 오른쪽, 아래, 왼쪽). 모두 한 장이고, 글이 그 자리로 들어가지 않는다
SAFE = [('14 사파리 눕힘', 844, 340, (0, 47, 21, 47)), ('15 Pro 사파리 눕힘', 852, 343, (0, 59, 21, 59)), ('15 Pro Max 사파리 눕힘', 932, 380, (0, 59, 21, 59)), ('14 앱 눕힘', 844, 390, (0, 47, 21, 47)), ('15 Pro 앱 눕힘', 852, 393, (0, 59, 21, 59)),
 ('14 앱 세움', 390, 844, (83, 0, 34, 0)), ('15 Pro 앱 세움', 393, 852, (95, 0, 34, 0)), ('16 Pro 앱 세움', 402, 874, (98, 0, 34, 0)), ('13 mini 앱 세움', 375, 812, (86, 0, 34, 0))]  # 세운 앱의 위 = 상태 표시줄 + iOS 26의 흐린 띠 36점(v0.75, ios_app.py)
# 처음 하는 사람(new) · 다 열고 글이 가장 긴 것들을 고른 사람(all)
SET = """k=>{meta.set.story=false;selChar='professor';meta.hub.ks=null;Object.assign(prep,{cards:[],hyung:[],curse:0,diff:'normal',mode:'normal'});
 if(k==='all'){fullOn=()=>true;meta.unl=[...new Set([...meta.unl,...Object.keys(CARDS).map(c=>'card:'+c)])];meta.curseMax=10;meta.stats.clears=1;for(const id in NPCS)meta.hub.aff[id]=3;
  Object.assign(prep,{cards:['samjae','jangwon','munchang'],hyung:['gosin','wonjin','sangmun'],curse:10,diff:'easy',mode:'rush'});meta.hub.ks='handbell'}
 else{meta.curseMax=0;meta.stats.clears=0;meta.hub.aff={}}openPrep()}"""
OPEN = "k=>{const b=document.getElementById('ptab-'+k);if(!b)throw Error('칸이 없음: '+k);b.click()}"
MEAS = r"""()=>{const o=document.querySelector('#overlay'),H=o.clientHeight,q=s=>[...document.querySelectorAll(s)],R=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(v=>Math.round(v*10)/10)};
 const vis=e=>e.checkVisibility({visibilityProperty:true}),tabs=q('#prepTabs button'),pane=q('#prep .ppane').filter(vis),go=R(document.querySelector('#goBtn')),bad=[];
 for(const e of q('#prep button,#prep p,#prep li,#prep h2,#prepTabs small,#prepTabs b').filter(vis))if(e.clientWidth&&(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+2))bad.push((e.id||e.tagName)+' '+e.textContent.trim().slice(0,24)+` ${e.scrollWidth}/${e.clientWidth} ${e.scrollHeight}/${e.clientHeight}`);
 for(const b of q('#prep .pae button').filter(vis)){const r=b.getBoundingClientRect();for(const c of b.children){const s=c.getBoundingClientRect();if(s.right>r.right+.5||s.bottom>r.bottom+.5)bad.push('카드 밖 '+c.textContent.slice(0,20))}}
 const all=[...tabs.map(R),go,R(document.querySelector('#prepBack'))];
 return {full:o.scrollHeight/H,seen:all.every(r=>r[1]>=-.5&&r[3]<=H+.5&&r[0]>=-.5&&r[2]<=o.clientWidth+.5),all,wide:o.scrollWidth-o.clientWidth,panes:pane.map(p=>p.id),bad,top:o.scrollTop,box:R(document.querySelector('#prep'))}}"""
# 넓은 화면의 칸에 적히는 카드 이름: 석 장의 모든 짝
NAMES = r"""()=>{const C=(L,n)=>n?L.flatMap((x,i)=>C(L.slice(i+1),n-1).map(r=>[x,...r])):[[]],bad=[];let n=0,cnt=0;const h0=document.getElementById('ptab-mode').offsetHeight;
 for(const [k,key,T] of [['pae','cards',CARDS],['hyung','hyung',HYUNG]])for(const m of [1,2,3])for(const c of C(Object.keys(T),m)){prep[key]=c;renderPrep();n++;const t=document.getElementById('ptab-'+k),b=t.querySelector('b');if(!prepBoard().find(x=>x.k===k).list)cnt++;
  if(b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+2||Math.abs(t.offsetHeight-h0)>1)bad.push(b.textContent+` ${b.scrollWidth}/${b.clientWidth} ${b.scrollHeight}/${b.clientHeight} ${t.offsetHeight}/${h0}`)}
 return {n,cnt,bad}}"""
def judge(t, r, k, first, cap):
    """한 번 잰 것에서 어긋난 것을 글로 모은다. first = 같은 화면에서 처음 연 칸의 자리"""
    move = [i for i, (a, b) in enumerate(zip(first['all'], r['all'])) if max(abs(x - y) for x, y in zip(a, b)) > .6]
    return [f'{t}: {m}' for bad, m in ((not r['seen'], '여섯 칸이나 「출정」 · 「돌아가기」가 처음 화면에 다 보이지 않음'), (r['full'] > cap, f"화면 {r['full']:.3f}장 (기준 {cap:.3f})"), (move, f'칸을 바꾸니 단추가 움직임 {move}'), (r['wide'] > 0, f"가로로 {r['wide']} 넘침"),
        (len(r['panes']) != 1, f"보이는 쪽이 하나가 아님 {r['panes']}"), (r['bad'], f"글이 칸 밖 {r['bad'][:3]}"), (r['top'] != 0, f"맨 위에서 열리지 않음 {r['top']}")) if bad]
def main():
    from playwright.sync_api import sync_playwright
    out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/prep_fit'); out.mkdir(parents=True, exist_ok=True); real = None
    if len(sys.argv) > 2: sys.path.insert(0, sys.argv[2]); import realfont; real = realfont.real
    game = pathlib.Path(__file__).resolve().parents[2] / 'index.html'; more = .004 + (0 if real else SLACK); fails, errs = [], []
    ok = lambda c, m: c or fails.append(m)
    with sync_playwright() as p:
        br = p.chromium.launch()
        def ctx(w, h, touch, loc='ko-KR'):
            c = br.new_context(locale=loc, viewport={'width': w, 'height': h}, is_mobile=touch, has_touch=touch, service_workers='block')
            if real: real(c)
            g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e)[:160])); g.goto(game.as_uri()); g.wait_for_timeout(450); return c, g
        for lang, loc in (('ko', 'ko-KR'), ('en', 'en-US')):
            for touch, L in ((False, PC), (True, TOUCH)):
                for w, h in L:
                    c, g = ctx(w, h, touch, loc); line = []
                    for st in ('new', 'all'):
                        first = None
                        for k in KEYS:
                            t = f'{lang} {w}×{h} {st} {k}'
                            try: g.evaluate(SET, st) if k == 'mode' else None; g.evaluate(OPEN, k); g.wait_for_timeout(30); r = g.evaluate(MEAS)
                            except Exception as e: fails.append(f'{t}: {str(e).splitlines()[0][:120]}'); continue
                            first = first or r; fails += judge(t, r, k, first, CAP.get((w, h), {}).get((lang, st, k), 1) + more)
                            if r['full'] > 1.004: line.append(f"{st} {k} {r['full']:.3f}")
                            if st == 'all' and k in ('mode', 'pae') and lang == 'ko': g.screenshot(path=str(out / f'{w}x{h}_{k}.png'))
                    if w >= 1000 and h > 520:
                        try: g.evaluate(SET, 'all'); r = g.evaluate(NAMES)
                        except Exception as e: fails.append(f'{lang} {w}×{h} 이름: {str(e).splitlines()[0][:120]}'); c.close(); continue
                        ok(not r['bad'], f"{lang} {w}×{h}: 고른 카드의 이름이 칸에 안 맞음 {len(r['bad'])}/{r['n']} {r['bad'][:3]}")
                        if lang == 'ko': ok(r['cnt'] == 0, f'{w}×{h}: 이름 대신 장수만 적힌 짝 {r["cnt"]}/{r["n"]}')
                    if line: print(lang, f'{w}×{h}', ' · '.join(line), flush=True)
                    c.close()
        for lang, loc in (('ko', 'ko-KR'), ('en', 'en-US')):
            for n, w, h, (it, ir, ib, il) in SAFE:
                c, g = ctx(w, h, True, loc); c.new_cdp_session(g).send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': it, 'right': ir, 'bottom': ib, 'left': il}})
                for st in ('new', 'all'):
                    first = None; g.evaluate(SET, st)
                    for k in KEYS:
                        g.evaluate(OPEN, k); g.wait_for_timeout(30); r = g.evaluate(MEAS); first = first or r; t = f'{lang} 아이폰 {n} {st} {k}'; fails += judge(t, r, k, first, 1 + more); b = r['box']
                        ok(b[0] >= il - .5 and b[2] <= w - ir + .5 and r['all'][0][1] >= it - .5 and r['all'][-1][3] <= h - ib + .5, f"{t}: 카메라나 아래 막대 자리로 들어감 {b} {r['all'][-1]}")
                if lang == 'ko': g.screenshot(path=str(out / f'아이폰 {n}.png'))
                c.close()
        # 실제로 눌러 고르고 떠나기
        for tag, w, h, touch in (('휴대폰', 390, 664, True), ('PC', 1421, 618, False)):
            c, g = ctx(w, h, touch); hit = lambda s: g.tap(s) if touch else g.click(s); val = lambda k: g.inner_text(f'#ptab-{k} b').strip(); at = lambda s: g.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.left,r.top]}", s)
            try:
                g.evaluate(SET, 'all'); g.evaluate("()=>{Object.assign(prep,{cards:[],hyung:[],curse:0,diff:'normal',mode:'normal'});meta.hub.ks=null;prepTab='mode';renderTitle();show('title')}"); hit('#startBtn')
                ok(g.evaluate('modal') == 'prep', f'{tag}: 출정 준비가 열리지 않음')
                hit('#mode-rush'); ok(val('mode') == '퇴마 원정', f"{tag}: 출정 방식 {val('mode')}"); hit('#mode-normal')
                hit('#ptab-diff'); hit('#diff-hard'); ok(val('diff') == '어려움' and g.evaluate('meta.diff') == 'hard', f"{tag}: 난이도 {val('diff')}")
                hit('#ptab-curse'); a = at('#curse-3'); hit('#curse-3'); ok(at('#curse-3') == a, f'{tag}: 불운 단추가 누르는 사이 움직임'); ok(val('curse') == '3' and g.locator('#curseList li.on').count() == 3 and g.locator('#curseList li').count() == 10, f"{tag}: 불운 {val('curse')} · 밝은 줄 {g.locator('#curseList li.on').count()}")
                hit('#ptab-ks'); hit('#ks-mangchi'); ok(val('ks') == '작은 망치', f"{tag}: 기념품 {val('ks')}")
                hit('#ptab-pae'); [hit(f'#pae-{i}') for i in ('gilil', 'cheoneul', 'cheonsal')]; ok(g.evaluate("[...document.querySelectorAll('#paeList button')].filter(b=>b.disabled).length") == 8, f'{tag}: 석 장이면 나머지 여덟이 잠겨야 함'); ok(g.is_disabled('#paeRand'), f'{tag}: 석 장이면 「아무 패나」가 잠겨야 함')
                hit('#paeNone'); ok(g.evaluate('prep.cards.length') == 0 and g.is_disabled('#paeNone'), f'{tag}: 「모두 빼기」'); [hit('#paeRand') for _ in range(3)]; ok(g.evaluate('new Set(prep.cards).size') == 3, f'{tag}: 「아무 패나」 세 번'); hit('#paeNone'); hit('#pae-gilil'); hit('#pae-hongsu'); hit('#pae-gilil'); ok(g.evaluate('prep.cards.join()') == 'hongsu', f'{tag}: 다시 누르면 빠짐')
                ok(('달' in val('pae')) if not touch else val('pae') == '1/3', f"{tag}: 타로 칸 {val('pae')}")
                hit('#ptab-hyung'); hit('#hyung-yangin'); ok('1/3' in g.inner_text('#hyungHead') and '+15%' in g.inner_text('#hyungHead'), f"{tag}: 불길한 카드 {g.inner_text('#hyungHead')}"); hit('#hyungNone'); ok(g.evaluate('prep.hyung.length') == 0, f'{tag}: 불길한 카드 「모두 빼기」'); hit('#hyung-gwimun')
                hit('#prepBack'); ok(g.evaluate('modal') == 'title', f'{tag}: 「돌아가기」'); hit('#startBtn'); ok(g.evaluate("[prepTab,document.querySelector('#overlay').scrollTop].join()") == 'hyung,0', f'{tag}: 다시 열면 마지막에 본 칸, 맨 위')
                hit('#goBtn'); g.wait_for_timeout(200); r = g.evaluate('[G.mode,G.diff,G.curse,G.cards.join(),G.hyung.join(),G.ks].join("|")'); ok(r == 'normal|hard|3|hongsu|gwimun|mangchi', f'{tag}: 출정에 넘어간 것 {r}')
            except Exception as e: fails.append(f'{tag}: 누르다 멈춤 {str(e).splitlines()[0][:140]}')
            c.close()
        # 시작 화면의 「출정 준비」를 두 번 눌러도 그 자리의 카드나 「출정」까지 눌리지 않는다(마지막에 본 칸이 바로 열리므로 가운데에는 카드가 있다)
        for w, h, touch in ((1421, 618, False), (1920, 1080, False), (768, 1024, True), (390, 664, True)):
            c, g = ctx(w, h, touch); g.evaluate(SET, 'all')
            for tab in ('diff', 'curse', 'pae'):
                for x in (.03, .5):
                    g.evaluate("t=>{Object.assign(prep,{cards:[],hyung:[],curse:0,diff:'normal',mode:'normal'});prepTab=t;G=null;renderTitle();show('title')}", tab); g.wait_for_timeout(420); r = g.evaluate("x=>{const r=document.querySelector('#startBtn').getBoundingClientRect();return [r.left+r.width*x,r.top+r.height/2]}", x)
                    if touch: g.touchscreen.tap(*r); g.wait_for_timeout(60); g.touchscreen.tap(*r)
                    else: g.mouse.dblclick(*r, delay=20)
                    g.wait_for_timeout(120); s = g.evaluate("[modal,prep.cards.length,prep.curse,prep.diff,prep.mode].join()"); ok(s == 'prep,0,0,normal,normal', f'{w}×{h} {tab} {x}: 두 번 누르니 {s}')
            g.wait_for_timeout(400); (g.tap if touch else g.click)('#goBtn'); ok(g.evaluate('!!G&&modal!=="prep"'), f'{w}×{h}: 잠깐 뒤에는 「출정」이 눌려야 함'); c.close()
        # 자판: 칸을 고르고 카드를 골라도 초점이 그 단추에 남아 이어서 고를 수 있다
        c, g = ctx(1421, 618, False)
        try:
            g.evaluate(SET, 'all'); g.focus('#ptab-pae'); g.keyboard.press('Enter'); ok(g.evaluate('[prepTab,document.activeElement.id].join()') == 'pae,ptab-pae', '자판: 칸을 누른 뒤 초점 ' + g.evaluate('document.activeElement.id'))
            g.focus('#pae-samjae'); g.keyboard.press('Enter'); ok(g.evaluate("[prep.cards.includes('samjae'),document.activeElement.id].join()") == 'false,pae-samjae', '자판: 카드를 누른 뒤 초점 ' + g.evaluate('document.activeElement.id'))
            r = g.evaluate("()=>{const L=[...document.querySelectorAll('.ppane.off button')];return [L.length,L.filter(b=>(b.focus(),document.activeElement===b)).map(b=>b.id)]}"); ok(r[0] > 20 and not r[1], f'자판: 안 보이는 쪽의 단추에 초점이 감 {r}')  # v0.65 이 게임에서 Tab은 상태창을 여는 글쇠라 초점이 움직이지 않는다. 앞 판은 Tab을 눌러 보아서 늘 통과했다
        except Exception as e: fails.append(f'자판: {str(e).splitlines()[0][:140]}')
        c.close(); br.close()
    fails += ['오류 ' + e for e in dict.fromkeys(errs)]
    if fails: print(f'FAIL prep_fit ({len(fails)})\n  ' + '\n  '.join(fails[:60])); sys.exit(1)
    print(f'PASS prep_fit (화면 {len(PC) + len(TOUCH)}가지 × 두 언어 × 처음 · 다 연 때 × 칸 여섯)')
if __name__ == '__main__': main()
