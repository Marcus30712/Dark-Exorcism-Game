#!/usr/bin/env python3
"""레벨업과 전직 창이 한 화면인가(v0.66). 앞 판은 아이폰 사파리 크기에서 무작위로 키운 판의 레벨업 120번 가운데 114번이 한 화면을 넘었다(가장 길 때 1.6장).
  python3 tests/browser/level_adv_fit.py <그림 폴더> [글꼴 도우미 폴더]
 1 전체 길이가 한 장이다(넘어도 되는 작은 화면과 그 값은 CAP). 카메라 자리가 있는 아이폰도 · 2 고를 카드와 단추가 처음 화면에 다 보인다 · 3 카드가 바뀌어도 「카드 섞기 · 물리기 · 봉인」은 제자리다(이어서 눌러도 카드가 눌리지 않게)
 4 글이 칸 밖으로 나가거나 낱말 가운데에서 잘리지 않는다 · 5 실제로 누른 카드가 골라진다. 섞기 · 물리기 · 봉인 · 전직 · 번호와 글쇠
레벨업은 진화 무기 서른둘의 네 모습(짝 있음 · 짝 없음 · 진화 준비 · 진화함), 무작위로 키운 판 열여덟, 첫 레벨업의 넷(모두 새것이라 글이 길다), 사진사의 다섯 장, 타로와 밤의 규칙으로 하나둘로 줄었을 때, 보급 둘, 다 키운 뒤의 진화 성장 · 숙련 · 한계 돌파. 전직은 퇴마사 여섯의 예순여섯 가지. 재는 코드와 기준은 사파리 엔진으로 재는 level_adv_wk.py도 가져다 쓴다"""
import sys, pathlib
from tavern_fit import PC, TOUCH, SLACK
from prep_fit import SAFE
# 넘어도 되는 작은 화면: (너비, 높이)나 아이폰의 이름: {(말, 갈래): 화면 몇 장까지}. 갈래 lv 레벨업 넷까지 · l5 다섯 장(사진사가 타로 「마법사」를 쓸 때만) · a1 첫 전직 · a2 둘째부터 · a6 마지막 전직. 그 밖은 모두 한 장
CAP = {(320, 568): {('ko', 'lv'): 1.115, ('ko', 'l5'): 1.155, ('ko', 'a1'): 1.125, ('ko', 'a6'): 1.065, ('en', 'lv'): 1.24, ('en', 'l5'): 1.28, ('en', 'a1'): 1.345, ('en', 'a2'): 1.035, ('en', 'a6'): 1.225},
 (667, 331): {('ko', 'l5'): 1.205, ('en', 'lv'): 1.1, ('en', 'l5'): 1.27, ('en', 'a1'): 1.1, ('en', 'a6'): 1.1},
 (667, 375): {('ko', 'l5'): 1.065, ('en', 'l5'): 1.12}, (812, 325): {('ko', 'l5'): 1.015, ('en', 'l5'): 1.125}, (360, 640): {('en', 'l5'): 1.055}, (740, 360): {('en', 'l5'): 1.07}, (852, 330): {('en', 'l5'): 1.055},
 '아이폰 14 사파리 눕힘': {('en', 'l5'): 1.165}, '아이폰 15 Pro 사파리 눕힘': {('ko', 'l5'): 1.095, ('en', 'l5'): 1.16}, '아이폰 14 앱 눕힘': {('en', 'l5'): 1.015}, '아이폰 15 Pro 앱 눕힘': {('en', 'l5'): 1.01}}
wide = lambda w, h: w >= 720 and h > 520  # 카드를 나란히 세우는 배치(PC와 태블릿)
READY = """()=>{fullOn=()=>true;meta.set.story=false;meta.unl=[...new Set([...meta.unl,...Object.keys(CHARS).map(k=>'char:'+k),...Object.keys(WD).map(k=>'w:'+k)])];const s=document.createElement('style');s.textContent='#ach{display:none!important}';document.head.append(s);
 const run=(cid,seed)=>{newGame(cid,null,0,'normal','normal',seed);G.queue.length=0;show(null)};
 // 무작위로 키운 판에서 레벨업 창 열기: 퇴마사, 레벨, 씨앗, 더할 선택지
 window.__level=(cid,lv,seed,more)=>{run(cid,seed);const P=G.P,br=CHARS[cid].branches[P.branch=seed%2];for(let t=0;t<Math.min(5,Math.floor(lv/10));t++){P.tier++;br.tiers[t].apply(G.base);addWeapon(br.tiers[t].skill,1)}recompute();
  for(let l=2;l<lv;l++){P.lvl=l;const o=genOptions(),i=Math.floor(rand()*o.length);if(o[i].k!=='heal'&&o[i].k!=='cash')applyOpt(o[i])}P.lvl=lv;P.hp=P.maxHp;if(more)G.mods.choice=more;G.rr=9;G.sk=2;G.bn=2;G.queue.length=0;openLevel()};
 window.__cards=(cid,L,lv)=>{G.P.lvl=lv||12;G.rr=2;G.sk=2;G.bn=2;curOpts=L;banMode=false;renderLevel();show('levelup')};
 window.__evo=it=>{const d=WD[it.wid],W=()=>G.weapons.find(w=>w.id===it.wid),re=()=>{G.weapons=[];G.passives={};addWeapon(it.wid)};run(it.cid,7);re();W().lv=3;const a=decorate({k:'pnew',id:it.pid});re();W().lv=2;const b=decorate({k:'wup',id:it.wid});re();W().lv=d.max-1;G.passives[it.pid]=1;const c=decorate({k:'wup',id:it.wid});re();W().lv=d.max;W().evo=true;G.passives[it.pid]=1;const e=decorate({k:'pup',id:it.pid});__cards(it.cid,[a,b,c,e]);return [a,b,c,e].map(o=>!!o.pair).join()};
 // 다 키운 뒤의 카드(진화 성장 · 숙련, 또는 한계 돌파) 가운데 글이 가장 긴 n장
 window.__grow=(cid,lb,n)=>{run(cid,7);G.weapons=[];const len=k=>WD[k].type==='c'?WD[k].name.length:WD[k].evoName.length,W=Object.keys(WD).filter(k=>WD[k].type==='w'&&!WD[k].fuse&&WD[k].evo&&(!WD[k].job||WD[k].job===cid)),S=CHARS[cid].branches.flatMap(b=>b.tiers.map(t=>t.skill));
  for(const L of [W,S])for(const id of L.sort((a,b)=>len(b)-len(a)).slice(0,4)){addWeapon(id,WD[id].max);const w=G.weapons.find(x=>x.id===id);w.lv=WD[id].max;w.lb=4;if(WD[id].type==='c')w.mas=lb?MAS_MAX:MAS_MAX-1;else{w.evo=true;w.ev2=lb?EV2_MAX:2}}
  const t=o=>o.name.length*2+o.desc.length;__cards(cid,(lb?G.weapons.map(w=>({k:'lb',id:w.id})):growOpts()).map(decorate).sort((a,b)=>t(b)-t(a)).slice(0,n),64)};
 window.__adv=(cid,t,b)=>{run(cid,7);const P=G.P;P.lvl=t===5?FINAL_LV:(t+1)*10;P.tier=t;P.branch=t?b:null;openAdv()}}"""
MEAS = r"""const M=(s,name)=>{const o=document.querySelector('#overlay'),S=document.getElementById(s),H=o.clientHeight,W=o.clientWidth,q=x=>[...S.querySelectorAll(x)],vis=e=>e.checkVisibility({visibilityProperty:true}),R=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(v=>Math.round(v*10)/10)},bad=[],w=document.createTreeWalker(S,4),C=/[\p{L}\p{N}%]/u;let n,small=99;
 while(n=w.nextNode()){const p=n.parentElement;if(!n.nodeValue.trim()||!vis(p))continue;small=Math.min(small,parseFloat(getComputedStyle(p).fontSize));const r=document.createRange();r.selectNodeContents(n);const b=r.getBoundingClientRect(),k=(p.closest('.badge,.card,.adv,.tools button,.lvhead')||S).getBoundingClientRect();
  const v=p.closest('.lvhead')?8:2;  // 제목은 글자 상자가 줄 높이보다 커서 위아래로 조금 나온다(잘리지는 않는다)
  if(b.left<k.left-1||b.right>k.right+1||b.top<k.top-v||b.bottom>k.bottom+v)bad.push(n.nodeValue.trim().slice(0,24)+` 칸 밖 [${[b.left-k.left,k.right-b.right,b.top-k.top,k.bottom-b.bottom].map(v=>v.toFixed(1))}]`);
  if(r.getClientRects().length>1){const t=n.nodeValue;let y=null;for(let i=0;i<t.length;i++){r.setStart(n,i);r.setEnd(n,i+1);const z=r.getClientRects()[0];if(!z||!z.width)continue;if(y!==null&&z.top>y+6&&C.test(t[i])&&C.test(t[i-1]))bad.push('잘린 낱말 '+t.slice(Math.max(0,i-8),i).trim()+'/'+t.slice(i,i+8).trim());y=z.top}}}
 const pick=q(s==='levelup'?'.card':'button').filter(vis),tools=q('.tools button').filter(vis);
 return {name,full:o.scrollHeight/H,pick:pick.map(R),tools:tools.map(R),bad:bad.slice(0,3),wide:o.scrollWidth-W,top:o.scrollTop,box:R(S),small,tap:Math.min(...[...pick,...tools].map(e=>e.getBoundingClientRect()).map(r=>Math.min(r.width,r.height)))}}"""
ALL = "()=>{" + MEAS + """;const O=[],C=Object.keys(CHARS);for(const it of labList()){const p=__evo(it);O.push({...M('levelup','lv '+WD[it.wid].name),want:4,pair:p})}
 C.forEach((c,i)=>[6,24,47].forEach((lv,k)=>{__level(c,lv+i,100+k*13+i,0);O.push({...M('levelup',`lv ${c} ${lv+i}`),want:curOpts.length})}));C.forEach((c,i)=>[900,1772].forEach(sd=>{__level(c,2,sd+i,c==='photographer'?0:1);O.push({...M('levelup',`lv 처음 ${c} ${sd+i}`),want:4})}));
 [2,2,2,3,5,8,14,26,41,58].forEach((lv,k)=>{__level('photographer',lv,1300+k*17,1);O.push({...M('levelup',`l5 photographer ${lv} ${1300+k*17}`),want:5})});
 C.forEach((c,i)=>[-1,-2].forEach(m=>{__level(c,16+i*5,500+i,m);O.push({...M('levelup',`lv 선택지 ${m} ${c}`),want:curOpts.length})}));
 for(const c of C)for(const [n,lb,k] of [['lv 성장',0,4],['lv 돌파',1,4],...(c==='photographer'?[['l5 성장',0,5],['l5 돌파',1,5]]:[])]){__grow(c,lb,k);O.push({...M('levelup',n+' '+c),want:k})}
 __cards('professor',['heal','cash'].map(k=>decorate({k})),88);O.push({...M('levelup','lv 보급'),want:2});for(const c of C)for(let t=0;t<6;t++)for(const b of t?[0,1]:[0]){__adv(c,t,b);O.push({...M('adv',`a${t?t===5?6:2:1} ${c} ${t+1}차 ${b}`),want:t?3:2})}return O}"""
# 넘치는 창에서 끝까지 내렸을 때의 단추와 마지막 카드
STICK = "()=>{const o=document.querySelector('#overlay'),R=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(v=>Math.round(v*10)/10)},T=()=>[...document.querySelectorAll('.tools button')].map(R),a=T();o.scrollTop=9999;return {moved:o.scrollTop,a,b:T(),p:[...document.querySelectorAll('#levelup .card')].map(R).pop()}}"
def stuck(t, r, h):
    p = r['p']; good = r['moved'] > 20 and all(abs(x - y) <= .6 for a, b in zip(r['a'], r['b']) for x, y in zip(a, b)) and not any(p[0] < b[2] and p[2] > b[0] and p[1] < b[3] and p[3] > b[1] for b in r['b']) and p[3] <= h
    return [] if good else [f'{t}: 끝까지 내렸을 때 단추가 움직이거나 마지막 카드를 가림 {r}']
def judge(t, L, w, h, lang, cap, safe=None):
    """한 화면 크기에서 잰 것 전부에서 어긋난 것을 글로 모은다"""
    out, rows = [], {}
    for r in L:
        k = r['name'].split()[0]; c = cap(k); T = r['tools']; P = r['pick']
        if T: rows.setdefault(r['want'] if wide(w, h) else 0, []).append((r['name'], T))
        one = r['full'] <= 1.004
        lap = [(a, b) for a in P for b in T if a[0] < b[2] - 1 and a[2] > b[0] + 1 and a[1] < b[3] + 2 and a[3] > b[1] - 2] if one or w >= 560 else []  # 세운 휴대폰에서 카드가 넘칠 때만 아래에 붙은 단추가 카드 위에 얹힌다
        lap += [(a, b) for i, a in enumerate(P) for b in P[i + 1:] if a[0] < b[2] - 1 and a[2] > b[0] + 1 and a[1] < b[3] - 1 and a[3] > b[1] + 1]  # 고를 카드끼리(v0.75: 눕힌 휴대폰에서 「그만두기」가 옆 카드의 이름을 가렸다)
        see = lambda B: all(b[0] >= -.5 and b[1] >= -.5 and b[2] <= w + .5 and b[3] <= h + .5 for b in B)
        out += [f"{t} {r['name']}: {m}" for bad, m in ((r['full'] > c, f"화면 {r['full']:.3f}장 (기준 {c:.3f})"), (len(P) != r['want'], f"고를 것이 {len(P)}개 (있어야 할 수 {r['want']})"), (one and not see(P), f'고를 것이 처음 화면에 다 보이지 않음 {P}'), (T and (len(T) != 3 or not see(T)), f'단추 셋이 처음 화면에 보이지 않음 {T}'), (k in ('lv', 'l5') and P and abs(min(b[0] for b in P) + max(b[2] for b in P) - r['box'][0] - r['box'][2]) > 4, f"카드가 가운데에 있지 않음 {P} {r['box']}"), (lap, f'단추가 카드를 가리거나 붙음 {lap[:1]}'),
            (r['bad'], f"글 {r['bad']}"), (r['wide'] > 0, f"가로로 {r['wide']} 넘침"), (r['top'] != 0, f"맨 위에서 열리지 않음 {r['top']}"), (r['small'] < 10, f"너무 작은 글 {r['small']}"), (r['tap'] < (32 if h <= 520 else 38), f"누르기 작은 단추 {r['tap']:.1f}"), (r.get('pair', 'true,false,true,false') != 'true,false,true,false', f"진화 짝 표시 {r.get('pair')}")) if bad]
        if safe:
            it, ir, ib, il = safe; A = P + T
            if not (r['box'][0] >= il - .5 and r['box'][2] <= w - ir + .5 and min(x[1] for x in A) >= it - .5 and max((x[3] for x in (A if one else T)), default=0) <= h - ib + 1.5): out.append(f"{t} {r['name']}: 카메라나 아래 막대 자리로 들어감 {r['box']}")
    # 단추 셋. 휴대폰: 무엇이 나와도 꼭 제자리. 넓은 화면: 고를 수가 같은 동안(한 판 안에서는 같다) 어느 둘 사이에서도 누르던 점이 같은 단추 안
    for k, V in rows.items():
        for i in range(3):
            for a, half in ((0, 2), (1, 3)):
                S = sorted((T[i][a], n) for n, T in V if len(T) == 3); room = min(T[i][half] - T[i][a] for _, T in V if len(T) == 3) / 2 - 2 if wide(w, h) else .6
                if S and S[-1][0] - S[0][0] > room: out.append(f"{t} 단추 {i + 1}이 움직임: {S[0][1]} {S[0][0]} → {S[-1][1]} {S[-1][0]} (고를 것 {k or '무엇이든'})")
    return out
def longest(L):
    m = {}
    for r in L: k = r['name'].split()[0]; m[k] = max(m.get(k, 0), r['full'])
    return ' · '.join(f'{k} {x:.3f}' for k, x in m.items() if x > 1.004)
def main():
    from playwright.sync_api import sync_playwright
    out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/level_adv_fit'); out.mkdir(parents=True, exist_ok=True); real = None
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
            g.wait_for_timeout(450); g.evaluate(READY); return c, g
        def sweep(g, lang, name, w, h, safe=None):
            for js in ("()=>__level('photographer',5,195,0)", "()=>__adv('professor',5,0)", "()=>__adv('hunter',0,0)"): g.evaluate(js); g.wait_for_timeout(70); g.evaluate('()=>document.fonts.ready.then(()=>1)')  # 글꼴을 먼저 받아 둔다
            L = g.evaluate(ALL); fails.extend(judge(f'{lang} {name}', L, w, h, lang, lambda k: CAP.get(name if safe else (w, h), {}).get((lang, k), 1) + more, safe)); s = longest(L); s and print(lang, name, s, flush=True)
            if lang == 'ko':
                for n, js in (('레벨업', "()=>__level('photographer',5,195,0)"), ('첫전직', "()=>__adv('professor',0,0)"), ('전직', "()=>__adv('hunter',3,0)"), ('마지막', "()=>__adv('professor',5,0)")): g.evaluate(js); g.wait_for_timeout(80); g.screenshot(path=str(out / f'{name}_{n}.png'))
        for lang, loc in (('ko', 'ko-KR'), ('en', 'en-US')):
            for touch, S in ((False, PC), (True, TOUCH)):
                for w, h in S: c, g = ctx(w, h, touch, loc); sweep(g, lang, f'{w}x{h}', w, h); c.close()
            for n, w, h, safe in SAFE: c, g = ctx(w, h, True, loc, safe); sweep(g, lang, '아이폰 ' + n, w, h, safe); c.close()
        # 실제로 누르기
        for tag, w, h, touch in (('휴대폰', 390, 664, True), ('눕힌 휴대폰', 844, 390, True), ('태블릿', 768, 1024, True), ('PC', 1421, 618, False)):
            c, g = ctx(w, h, touch); hit = lambda s: g.tap(s, timeout=3000) if touch else g.click(s, timeout=3000); mid = lambda s: g.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}", s); put = lambda x, y: (g.touchscreen.tap if touch else g.mouse.click)(x, y)
            g.evaluate("()=>{const a=applyOpt;window.__got=[];applyOpt=o=>{__got.push(o.k+':'+(o.id||''));a(o)}}"); st = lambda: g.evaluate("()=>[modal||'null',__got.length,G.rr,G.sk,G.bn,G.coins,G.banned.size,banMode].join()")
            # 싸움 화면의 진화한 무기 칸(.slot.evo)이 카드의 「진화 짝」 모양을 물려받지 않는다: 테의 색만 다르고 나머지는 옆 칸과 같다
            r = g.evaluate("()=>{__grow('doctor',0,4);G.queue.length=0;show(null);G.weapons.find(w=>WD[w.id].type==='w').evo=false;refreshSlots();const q=s=>{const e=document.querySelector(s),c=getComputedStyle(e),r=e.getBoundingClientRect();return [r.width,r.height,c.display,c.marginTop,c.paddingTop,c.borderTopStyle,c.borderTopWidth,c.fontSize,c.lineHeight,c.gridRowStart].join()};return [q('#slots .slot.evo'),q('#slots .slot:not(.evo):not(.cls)')]}"); ok(r[0] == r[1], f'{tag}: 진화한 무기 칸의 모양이 옆 칸과 다름 {r}')
            try:
                for i in range(3):
                    g.evaluate(f"()=>{{__level('doctor',9,40+{i},0);__got=[]}}"); g.wait_for_timeout(620); want = g.evaluate(f"()=>curOpts[{i}].k+':'+(curOpts[{i}].id||'')"); hit(f'#opt{i}'); g.wait_for_timeout(40); ok(g.evaluate("()=>modal+' '+__got.join()") == 'null ' + want, f"{tag}: {i + 1}번째 카드를 누르니 {g.evaluate('()=>modal+String.fromCharCode(32)+__got.join()')} (누른 것 {want})")
                # 「카드 섞기」를 빠르게 이어 누르기: 카드가 눌리지 않고 섞기만 한다
                for s in range(10):
                    g.evaluate("s=>{__level(Object.keys(CHARS)[s%6],6+s*4,300+s*7,0);__got=[]}", s); g.wait_for_timeout(560); x, y = mid('#rrBtn'); [(put(x, y), g.wait_for_timeout(50)) for _ in range(4)]; ok(st().startswith('levelup,0,5,'), f'{tag}: 섞기를 네 번 이어 누르니 {st()} (그대로 열려 있고 9 → 5번이어야)')
                g.evaluate("()=>{__level('hunter',14,77,0);__got=[];G.rr=9}"); g.wait_for_timeout(560); b = g.inner_text('#luTitle'); hit('#bnBtn'); ok(g.inner_text('#luTitle') == '봉인할 것을 고르세요' and g.get_attribute('#bnBtn', 'aria-pressed') == 'true', f'{tag}: 봉인을 켜도 알림이 없음'); was = g.evaluate("curOpts[1].id"); hit('#opt1'); ok(st().split(',')[0] == 'levelup' and g.evaluate("([id])=>G.banned.has(id)&&!banMode&&G.bn===1&&__got.length===0&&curOpts.length===3&&curOpts[1].id!==id", [was]) and g.inner_text('#luTitle') == b, f'{tag}: 봉인 {was} → {st()}')
                g.evaluate("()=>{G.coins=10}"); hit('#skBtn'); ok(st().startswith('null,0,9,1,1,15'), f'{tag}: 물리기 {st()}')
                ok(g.evaluate("()=>{__level('hunter',14,77,0);G.rr=0;G.sk=0;G.bn=0;renderLevel();return ['rrBtn','skBtn','bnBtn'].every(i=>document.getElementById(i).disabled)}"), f'{tag}: 남은 수가 없는데 단추가 켜져 있음')
                if not touch:
                    for key, want in (('r', 'levelup,0,8,2,2'), ('b', 'levelup,0,8,2,2'), ('2', 'levelup,0,8,2,1'), ('3', 'null,1,8,2,1')):
                        if key == 'r': g.evaluate("()=>{__level('acrobat',14,71,0);__got=[]}"); g.wait_for_timeout(560)
                        g.keyboard.press(key); ok(st().startswith(want), f'{tag}: 글쇠 {key} → {st()} (기준 {want})')
                    g.evaluate("()=>{__level('acrobat',14,71,0);__got=[]}"); g.wait_for_timeout(560); g.keyboard.press('x'); ok(st().startswith('null,0,9,1,2'), f'{tag}: 글쇠 x → {st()}')
                # 전직: 둘째 길을 누르면 둘째 길. 알림판은 정하지 않고, 누른 수련이 붙는다
                g.evaluate("()=>__adv('doctor',0,0)"); g.wait_for_timeout(560); hit('#adv1'); g.wait_for_timeout(40); ok(g.evaluate('[G.P.branch,G.P.tier,modal].join()') == '1,1,petpick', f"{tag}: 첫 전직 {g.evaluate('[G.P.branch,G.P.tier,modal].join()')}")
                g.evaluate("()=>__adv('doctor',2,1)"); g.wait_for_timeout(560); x, y = mid('.advinfo'); put(x, y); g.wait_for_timeout(40); ok(g.evaluate('[G.P.tier,modal,document.querySelector(".advpicks").classList.contains("nudge")].join()') == '2,adv,true', f'{tag}: 알림판을 누르니 전직되거나 고를 곳을 가리키지 않음'); hit('#adv2'); g.wait_for_timeout(40); ok(g.evaluate('[G.P.branch,G.P.tier,modal].join()') == '1,3,', f"{tag}: 전직 {g.evaluate('[G.P.branch,G.P.tier,modal].join()')}")
                if not touch: g.evaluate("()=>__adv('hunter',0,0)"); g.wait_for_timeout(560); g.keyboard.press('2'); ok(g.evaluate('[G.P.branch,G.P.tier].join()') == '1,1', f'{tag}: 글쇠로 첫 전직')
            except Exception as e: fails.append(f'{tag}: 누르다 멈춤 {str(e).splitlines()[0][:160]}')
            c.close()
        # 넘치는 작은 화면에서 끝까지 내려도 단추 셋은 제자리이고, 마지막 카드는 단추에 가리지 않는다
        for w, h in ((667, 331), (320, 568)):
            c, g = ctx(w, h, True, 'en-US'); g.evaluate("()=>__level('gravedigger',29,303,2)"); g.wait_for_timeout(120)
            fails += stuck(f'{w}x{h}', g.evaluate(STICK), h); c.close()
        br.close()
    fails += ['오류 ' + e for e in dict.fromkeys(errs)]
    if fails: print(f'FAIL level_adv_fit ({len(fails)})\n  ' + '\n  '.join(fails[:45] + (['…'] + fails[-18:] if len(fails) > 63 else fails[45:]))); sys.exit(1)
    print(f'PASS level_adv_fit (화면 {len(PC) + len(TOUCH)}가지와 아이폰 {len(SAFE)}가지 × 두 언어 × 레벨업 99가지 · 전직 66가지)')
if __name__ == '__main__': main()
