#!/usr/bin/env python3
"""선술집이 한 화면에 들어오는가(v0.63, 진짜 브라우저): 막을 깨고 나오는 창에서 스크롤을 내려야 살 것과 「길 떠나기」가 보였다.
  python3 tests/browser/tavern_fit.py <그림 폴더> [글꼴 도우미가 있는 곳]
화면 크기 스물일곱 × 두 언어 × 물건 셋(보통 · 설명이 긴 것 · 다 못 사는 것)마다
 1 「길 떠나기」가 처음부터 다 보인다(어느 크기에서도) · 2 전체가 한 화면(CAP에 적은 작은 화면만 그 값까지) · 3 여주인의 얼굴이 보이고, 말풍선(열 마디)이 그림 밖으로 나가지 않는다
 4 가로로 넘치지 않고 글이 칸 밖으로 나가지 않는다 · 5 사고 나도(다시 그려도) 그대로이고, 다른 창에 다녀와도 맨 위에서 열린다
크기 목록과 재는 코드는 사파리 엔진으로 재는 tavern_wk.py도 가져다 쓴다"""
import sys, pathlib
GAME = (pathlib.Path(__file__).resolve().parents[2] / 'index.html').as_uri()
PC = [(1421, 618), (1280, 600), (1280, 720), (1366, 657), (1536, 730), (1920, 1080), (1024, 600), (1100, 500)]
TOUCH = [(768, 1024), (1024, 768), (820, 1180), (430, 932), (412, 915), (390, 844), (390, 664), (375, 667), (360, 780), (360, 640), (320, 568), (600, 960), (932, 430), (844, 390), (852, 330), (812, 325), (740, 360), (667, 375), (667, 331)]
# 한 화면을 넘어도 되는 곳: (너비, 높이) → [보통, 긴 것, 못 사는 것]. 여기 없으면 1.0
CAP = {(390, 664): [1, 1, 1.05], (375, 667): [1, 1, 1.05], (360, 640): [1.03, 1.08, 1.12], (320, 568): [1.32, 1.32, 1.4], (852, 330): [1, 1, 1.12], (812, 325): [1.08, 1.08, 1.2], (667, 331): [1, 1.04, 1.2]}
SLACK = 0.08  # 사이트의 글꼴 없이 재면 글자가 조금 커서 봐준다
OPEN = """(o)=>{fullOn=()=>true;meta.set.story=false;const a=document.querySelector('#ach');a.innerHTML='';a.style.display='none';newGame('professor',null,0,'normal','normal',7);G.queue.length=0;show(null);G.stage=7;G.kills=36896;G.coins=1225;
 for(const id of ['watch','umbrella','raven'])addWeapon(id);for(const k of Object.keys(PD).filter(k=>!PD[k].job).slice(0,3))G.passives[k]=1;recompute();
 for(const id of Object.keys(NPCS))meta.hub.aff[id]=2;G.ks=Object.keys(KS).sort((x,y)=>(KS[y].n+KS[y].d).length-(KS[x].n+KS[x].d).length)[0];
 openTavern();const S={normal:['gukbap','makgeolli','santong','bottari','jeonghwa'],long:['gukbap','makgeolli','bottari','smith','pmerch'],none:['gukbap','makgeolli','smith','pmerch','injang']}[o];
 if(o==='none'){G.weapons.length=0;for(const k in G.passives)delete G.passives[k];}G.tavStock=S;renderTavern();}"""
MEAS = r"""()=>{const ov=document.querySelector('#overlay'),R=s=>document.querySelector(s).getBoundingClientRect(),go=R('#tavGo'),h=R('#tavern .tavhost'),im=document.querySelector('#tavHost'),ir=im.getBoundingClientRect();
 // 그림을 칸에 맞춰 자르는 방식(object-fit: cover)에서 얼굴(168×84 그림의 가로 31~53, 세로 24~43)이 화면의 어디에 오는지
 const cs=getComputedStyle(im),cover=cs.objectFit==='cover',k=cover?Math.max(ir.width/168,ir.height/84):ir.width/168,ky=cover?k:ir.height/84,pos=cs.objectPosition.split(' ').map(parseFloat),ox=cover?(ir.width-168*k)*pos[0]/100:0,oy=cover?(ir.height-84*k)*pos[1]/100:0,face=[ir.left+ox+31*k,ir.top+oy+24*ky,ir.left+ox+53*k,ir.top+oy+43*ky];
 let cut=-99;const say=document.querySelector('#tavSay'),s0=say.textContent;for(const t of TAV_HI){say.textContent=t;const p=say.getBoundingClientRect();cut=Math.max(cut,p.bottom-h.bottom,p.right-h.right,face[2]-p.left);}say.textContent=s0;
 const bad=[],w=document.createTreeWalker(document.querySelector('#tavern'),4);let n;while(n=w.nextNode()){const p=n.parentElement;if(!n.nodeValue.trim()||!p.checkVisibility())continue;const r=document.createRange();r.selectNodeContents(n);const b=r.getBoundingClientRect(),q=(p.closest('button,.it,.tavhost')||document.querySelector('#tavern')).getBoundingClientRect();if(b.right>q.right+1||b.left<q.left-1||b.bottom>q.bottom+2||b.top<q.top-2)bad.push(n.nodeValue.trim().slice(0,30));}
 const it=[...document.querySelectorAll('#tavList .it')].map(e=>e.getBoundingClientRect());
 // 넘칠 때 붙박이 단추 밑의 틈으로 목록이 비치지 않는지(단추 아래쪽 끝부터 화면 끝까지)
 const cx=go.left+go.width/2,peek=getComputedStyle(document.querySelector('.tavgo')).position==='sticky'&&[1,Math.round((ov.clientHeight-go.bottom)/2),ov.clientHeight-go.bottom-2].some(d=>{const e=d>0&&document.elementFromPoint(cx,go.bottom+d);return e&&!!e.closest('#tavList')});
 return {full:ov.scrollHeight/ov.clientHeight,top:ov.scrollTop,go:go.top>=-1&&go.bottom<=ov.clientHeight+1&&go.height>20,first:it[0].bottom<=ov.clientHeight,hostH:Math.round(h.height),face:face[1]>=h.top-1&&face[3]<=h.bottom+1&&face[0]>=h.left-1,cut:Math.round(cut),wide:ov.scrollWidth-ov.clientWidth,peek,bad,rows:it.map(r=>Math.round(r.height)),host:im.checkVisibility()&&h.height>0}}"""
def main():
    from playwright.sync_api import sync_playwright
    out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/tavern_fit'); out.mkdir(parents=True, exist_ok=True); real = None
    if len(sys.argv) > 2: sys.path.insert(0, sys.argv[2]); import realfont; real = realfont.real
    fails, table = [], []
    def ok(c, m):
        if not c: fails.append(m)
    with sync_playwright() as p:
        br = p.chromium.launch()
        for lang in ('ko', 'en'):
            for touch, L in ((0, PC), (1, TOUCH)):
                for w, h in L:
                    c = br.new_context(locale={'ko': 'ko-KR', 'en': 'en-US'}[lang], viewport={'width': w, 'height': h}, is_mobile=bool(touch), has_touch=bool(touch), service_workers='block')
                    if real: real(c)
                    else: c.route('**/fonts.g*/**', lambda r: r.abort())
                    g = c.new_page(); errs = []; g.on('pageerror', lambda e: errs.append(str(e))); g.goto(GAME); g.wait_for_timeout(500); line = []
                    for i, kind in enumerate(('normal', 'long', 'none')):
                        g.evaluate(OPEN, kind); g.wait_for_timeout(260); r = g.evaluate(MEAS); t = f'{lang} {w}×{h} {kind}'; cap = CAP.get((w, h), [1, 1, 1])[i]; line.append(f"{r['full']:.2f}")
                        ok(r['go'], f'{t}: 「길 떠나기」가 처음 화면에 다 보이지 않음'); ok(r['full'] <= cap + 0.004 + (0 if real else SLACK), f"{t}: 화면 {r['full']:.2f}장 (기준 {cap}) 줄 {r['rows']} 그림 {r['hostH']}"); ok(r['first'], f'{t}: 첫 물건이 보이지 않음'); ok(r['top'] == 0, f"{t}: 맨 위에서 열리지 않음 {r['top']}")
                        if r['host']: ok(r['face'], f"{t}: 여주인의 얼굴이 잘림(그림 높이 {r['hostH']})"); ok(r['cut'] <= 0, f"{t}: 말풍선이 그림 밖이나 얼굴 위로 {r['cut']}")
                        ok(r['wide'] <= 0, f"{t}: 가로로 {r['wide']} 넘침"); ok(not r['peek'], f'{t}: 「길 떠나기」 밑의 틈으로 목록이 비침'); ok(not r['bad'], f"{t}: 글이 칸 밖 {r['bad'][:4]}")
                        if kind == 'normal': g.screenshot(path=str(out / f'{w}x{h}_{lang}.png'))
                    # 사고 나서, 그리고 기념품 창에 다녀와서
                    g.evaluate(OPEN, 'normal'); g.wait_for_timeout(200); a = g.evaluate(MEAS); c0 = g.evaluate('G.coins'); g.click('#tav-gukbap'); g.wait_for_timeout(120); z = g.evaluate(MEAS); c1 = g.evaluate('G.coins')
                    ok(c1 < c0 and str(c1) in g.inner_text('#tavCoins') and z['go'] and abs(z['full'] - a['full']) < 0.03, f'{lang} {w}×{h}: 산 뒤 실링 {c0}→{c1} 화면 {a["full"]:.2f}→{z["full"]:.2f}')
                    g.evaluate("()=>{const o=document.querySelector('#overlay');o.scrollTop=o.scrollHeight;document.querySelector('#tav-ks').click()}"); g.wait_for_timeout(120); m = g.evaluate('modal'); g.evaluate("()=>pickFns[pickFns.length-1]()"); g.wait_for_timeout(120); z = g.evaluate(MEAS)
                    ok(m == 'pick' and g.evaluate('modal') == 'tavern' and z['go'], f'{lang} {w}×{h}: 기념품 창({m})에 다녀온 뒤 「길 떠나기」가 보이지 않음')
                    # 막마다 이름의 길이가 다르다: 「길 떠나기」 안의 글과 제목이 칸에 들어가고, 늘 보인다
                    for st in range(9):
                        b = g.evaluate("(st)=>{G.stage=st;openTavern();const a=document.querySelector('#tavGo').getBoundingClientRect(),r=document.createRange();r.selectNodeContents(document.querySelector('#tavNext'));const n=r.getClientRects(),q=r.getBoundingClientRect(),o=document.querySelector('#overlay');return [q.left>=a.left&&q.right<=a.right&&q.bottom<=a.bottom+1,n.length,a.bottom<=o.clientHeight+1]}", st)
                        ok(b[0] and b[1] <= 2 and b[2], f'{lang} {w}×{h} 제{st + 1}막 뒤: 「길 떠나기」 안의 글이 {b[1]}줄 · 칸 안 {b[0]} · 보임 {b[2]}')
                    # 다른 창이 뜨면 선술집은 사라진다(넓은 화면의 배치가 숨김을 이기지 않게)
                    g.evaluate("()=>{G.queue.length=0;openLevel()}"); ok(not g.evaluate("()=>document.querySelector('#tavern').checkVisibility()"), f'{lang} {w}×{h}: 다른 창 뒤에 선술집이 남음')
                    if errs: fails.append(f'{lang} {w}×{h} 오류 {errs[0][:120]}')
                    table.append(f"{lang} {w}×{h} {' · '.join(line)} (그림 {a['hostH'] if a['host'] else 0})"); c.close()
        # v0.64 카메라 자리가 있는 아이폰을 눕힌 때: 그 자리(왼쪽 47~59점)로 글이 들어가지 않고 「길 떠나기」가 보인다
        for n, w, h, side in (('14 사파리', 844, 340, 47), ('15 Pro 사파리', 852, 343, 59), ('15 Pro 앱', 852, 393, 59)):
            c = br.new_context(locale='ko-KR', viewport={'width': w, 'height': h}, is_mobile=True, has_touch=True, service_workers='block')
            if real: real(c)
            else: c.route('**/fonts.g*/**', lambda r: r.abort())
            g = c.new_page(); c.new_cdp_session(g).send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': 0, 'right': side, 'bottom': 21, 'left': side}}); g.goto(GAME); g.wait_for_timeout(500); g.evaluate(OPEN, 'normal'); g.wait_for_timeout(260); r = g.evaluate(MEAS)
            b = g.evaluate("()=>{const r=document.querySelector('#tavern').getBoundingClientRect(),q=document.querySelector('#tavGo').getBoundingClientRect();return [r.left,r.right,q.bottom]}"); ok(b[0] >= side - .5 and b[1] <= w - side + .5 and b[2] <= h - 21 + .5 and r['go'] and not r['bad'] and r['wide'] <= 0, f"눕힌 아이폰 {n}: 카메라 자리로 들어가거나 넘침 {b} {r['bad'][:2]}"); ok(r['full'] <= 1.004 + (0 if real else SLACK), f"눕힌 아이폰 {n}: 화면 {r['full']:.2f}장"); c.close()
        br.close()
    print('\n'.join(table))
    if fails: print(f'FAIL tavern_fit ({len(fails)})\n  ' + '\n  '.join(fails[:60])); sys.exit(1)
    print(f'PASS tavern_fit (화면 {len(PC) + len(TOUCH)}가지 × 두 언어 × 물건 셋)')
if __name__ == '__main__': main()
