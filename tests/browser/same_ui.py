#!/usr/bin/env python3
"""한 창의 모양을 고칠 때 다른 창까지 바뀌지 않았는가(v0.67). 앞 판과 이번 판을 나란히 열어 창 구십 가지의 요소마다 자리와 모양 값을 견준다(크기 셋 × 두 언어, 3분쯤).
  python3 tests/browser/same_ui.py <고친 창,…> [글꼴 도우미 폴더] [앞 판 index.html]      예: same_ui.py status,over,hub,arch /tmp/cmp
앞 판을 적지 않으면 마지막 커밋의 것을 꺼내 쓴다. 다른 것을 모두 적어 주므로 바꾸려던 것뿐인지 읽어 본다(글을 고친 안내서처럼 일부러 바꾼 것도 나온다). 그래서 통과·실패를 가르지 않는다.
모양 이름이 다른 창과 겹치면 여기서 드러난다: v0.66에서는 진화 짝의 이름이 싸움 화면의 무기 칸과, v0.67에서는 명예록 칸의 이름이 시작 화면의 단추와 겹쳤다"""
import sys, pathlib, subprocess, tempfile
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]; SKIP = [s for s in (sys.argv[1] if len(sys.argv) > 1 else '').split(',') if s and s != '-']; real = None
if len(sys.argv) > 2 and sys.argv[2] != '-': sys.path.insert(0, sys.argv[2]); import realfont; real = realfont.real
if len(sys.argv) > 3: OLD = pathlib.Path(sys.argv[3])
else: OLD = pathlib.Path(tempfile.mkdtemp()) / 'index.html'; OLD.write_bytes(subprocess.run(['git', 'show', 'HEAD:index.html'], cwd=ROOT, capture_output=True, check=True).stdout)
# 창을 여는 차례는 lang_en.py의 것을 그대로 쓴다
src = (ROOT / 'tests/browser/lang_en.py').read_text(encoding='utf8'); ns = {}; exec(src[src.index('RUN = '):src.index('# v0.59 낱말 가운데서')].replace("KO = 'ko' in sys.argv", 'KO = True'), ns); STEPS = ns['STEPS']
INIT = "(()=>{let s=12345;Math.random=()=>((s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff);const D=1766700000000;Date.now=()=>D;window.requestAnimationFrame=()=>0})()"
PREP = "()=>{fullOn=()=>true;meta.set.bgm=0;meta.unl=[...new Set([...meta.unl,...Object.keys(CHARS).map(k=>'char:'+k),...Object.keys(CARDS).map(k=>'card:'+k)])];meta.curseMax=10;meta.hyungWon=[];for(const k of DOGAM_IDS)meta.seen[k]={s:1,k:3};for(let i=0;i<12;i++)meta.anom[i]=1;meta.coins=900;meta.stats.runs=5;meta.stats.wins=1;meta.stage=9;const s=document.createElement('style');s.textContent='*{animation:none!important;transition:none!important}';document.head.append(s)}"
DIG = """skip=>{const P=['display','position','marginTop','marginBottom','marginLeft','marginRight','paddingTop','paddingBottom','paddingLeft','paddingRight','borderTopWidth','borderTopStyle','borderTopColor','borderLeftWidth','borderLeftStyle','fontSize','fontWeight','fontFamily','lineHeight','color','backgroundColor','backgroundImage','gridTemplateColumns','gridRowStart','rowGap','columnGap','textAlign','whiteSpace','alignSelf','justifySelf','opacity','boxShadow','outlineStyle','zIndex','flexGrow'];
 const O=[],w=document.createTreeWalker(document.body,1,{acceptNode:e=>/^(SCRIPT|STYLE)$/.test(e.tagName)||skip.includes(e.id)?2:1});let e;while(e=w.nextNode()){if(!e.checkVisibility())continue;const c=getComputedStyle(e),r=e.getBoundingClientRect();O.push([e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.className&&e.className.baseVal===undefined?'.'+String(e.className).replace(/\\barming\\b/,'').trim().replace(/\\s+/g,'.'):''),[r.left,r.top,r.width,r.height].map(v=>Math.round(v)).join(),P.map(k=>c[k]).join('|'),(e.childElementCount?'':e.textContent.trim().slice(0,40))])}return {O,modal}}"""
def look(br, f, lang, w, h, touch):
    c = br.new_context(locale={'ko': 'ko-KR', 'en': 'en-US'}[lang], viewport={'width': w, 'height': h}, is_mobile=touch, has_touch=touch, service_workers='block')
    if real: real(c)
    else: c.route('**/fonts.g*/**', lambda r: r.abort())
    g = c.new_page(); g.add_init_script(INIT); g.on('dialog', lambda d: d.dismiss()); g.goto(f.as_uri()); g.wait_for_timeout(500); g.evaluate(PREP); R = {}; dig = lambda: g.evaluate('()=>document.fonts.ready.then(()=>1)') and g.evaluate(DIG, SKIP)  # 글꼴이 늦게 오면 글이 1~2점 움직인다. 다 온 뒤에 잰다
    for name, js in STEPS: g.evaluate('()=>{const a=document.querySelector("#ach");a.innerHTML="";a.style.display="none";' + js + '}'); g.wait_for_timeout(1300 if name in ('over', 'win') else 60); R[name] = dig()
    g.evaluate("()=>{newGame('professor',null,0,'normal','normal',21);G.queue.length=0;show(null);for(const id of ['watch','umbrella','raven'])addWeapon(id);G.weapons[1].evo=true;for(const k of Object.keys(PD).slice(0,4))G.passives[k]=1;recompute();refreshSlots();G.kills=2140;hud()}"); g.wait_for_timeout(60); R['싸움'] = dig()
    g.evaluate("()=>{G.duo={[Object.keys(DUO)[0]]:1};G.ult={t:9};refreshSlots();show(null);openPause()}"); g.wait_for_timeout(60); R['멈춤'] = dig(); c.close(); return R
n = bad = 0; seen = set()
with sync_playwright() as p:
    br = p.chromium.launch()
    for lang in ('ko', 'en'):
        for w, h, t in ((390, 664, True), (1421, 618, False), (844, 390, True)):
            A, B = look(br, OLD, lang, w, h, t), look(br, ROOT / 'index.html', lang, w, h, t)
            for k in A:
                a, b = A[k]['O'], B[k]['O']
                if A[k]['modal'] in SKIP: continue
                n += len(a); seen.add(k); D = [(x, y) for x, y in zip(a, b) if x[:3] != y[:3]]
                if len(a) != len(b) or D: bad += 1; print(lang, f'{w}x{h}', k, f'요소 {len(a)} → {len(b)}, 다른 것 {len(D)} |', '; '.join(f"{x[0][:40]} 「{x[3][:20]}」 {x[1]} → {y[0][:30]} 「{y[3][:20]}」 {y[1]}" + (' 모양 ' + ', '.join(f'{u} → {v}' for u, v in zip(x[2].split('|'), y[2].split('|')) if u != v)[:120] if x[2] != y[2] else '') for x, y in D[:2])[:420], flush=True)
    br.close()
print(f'견준 창 {len(seen)}가지 · 요소 {n:,}개 · 달라진 화면 {bad}')
