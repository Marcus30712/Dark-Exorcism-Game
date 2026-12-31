"""v0.77 곁가지 막의 화면.
  python3 tests/browser/side_rooms.py same <앞 판 html> [방 …]   손대지 않은 방을 같은 씨앗으로 돌린 그림이 앞 판과 한 점까지 같은가(방을 적지 않으면 앞 판에 있던 방 모두)
  python3 tests/browser/side_rooms.py fit <그림 폴더> <글꼴 도우미 폴더> [너비x높이 …]   여덟 크기 × 두 언어 × 방 다섯: 문을 고르는 창 · 위쪽 글 · 보스 막대 · 큰 글씨가 넘치거나 겹치지 않는지, 구석에 서도 빈 데가 보이지 않는지, 그리는 시간
  python3 tests/browser/side_rooms.py shot <그림 폴더> <글꼴 도우미 폴더> <방> [너비x높이] [초,초,…] [en]   로봇이 방을 하는 동안 그 초의 화면을 찍는다
"""
import sys, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]
SAME = """([k,at,sec])=>{fullOn=()=>true;meta.set.scale='big';meta.set.shake=false;resize();newGame('professor',null,0,'normal','normal',9);G.queue.length=0;show(null);G.stage=at;for(let i=0;i<2;i++)grantTier(1,null);G.queue.length=0;show(null);G.P.next=1e12;
  G.skyAt=G.anomAt=G.dkAt=G.traceAt=undefined;G.shrineN=2;G.eliteT=1e9;recompute();G.bossDone=true;G.st=120;HID[k].at=at;hidStart(k,()=>{});const out=[];
  for(let i=0;i<sec*60&&G.hid;i++){G.P.hp=G.P.maxHp;G.P.iframe=9;G.queue.length=0;if(modal)show(null);if(k==='train'){const w=G.hid.bridges.find(b=>!b.past);if(w)G.P.x+=Math.sign(w.gap-G.P.x)*Math.min(1,Math.abs(w.gap-G.P.x));}update(1/60);if(i%240===200){render();const d=buf.getContext('2d').getImageData(0,0,buf.width,buf.height).data;let h=5381;for(let j=0;j<d.length;j++)h=(h*33+d[j])>>>0;out.push(h);}}return [out,G.hid&&+G.hid.t.toFixed(3),G.enemies.length,buf.width,buf.height]}"""

def same(old, only=()):
    bad = 0
    with sync_playwright() as p:
        br = p.chromium.launch()
        for w, h in ((402, 874), (1280, 720)):
            R = []
            for f in (old, ROOT / 'index.html'):
                c = br.new_context(locale='ko-KR', viewport={'width': w, 'height': h}, service_workers='block')
                c.add_init_script("window.requestAnimationFrame=()=>0;{let t=0;performance.now=()=>(t+=.01);let s=7;Math.random=()=>((s=(s*16807)%2147483647)/2147483647)}")
                g = c.new_page(); g.route('**/fonts.g*/**', lambda r: r.abort()); g.goto(pathlib.Path(f).resolve().as_uri()); g.wait_for_timeout(700)
                if not R: rooms = [(k, at) for k, at in g.evaluate('Object.keys(HID).map(k=>[k,HID[k].at])') if not only or k in only]
                R.append({k: g.evaluate(SAME, [k, at, 22]) for k, at in rooms}); c.close()
            for k in R[0]:
                ok = R[0][k] == R[1][k]; bad += not ok
                print(f"{'같음' if ok else '다름'} {w}x{h} {k} 그림 {len(R[0][k][0])}장", '' if ok else (R[0][k], R[1][k]))
        br.close()
    print('PASS side_rooms same' if not bad else f'FAIL side_rooms same {bad}'); return bad

HERO = {'barber': 'professor', 'village': 'hunter', 'train': 'doctor', 'house': 'gravedigger', 'ball': 'photographer', 'chalk': 'professor', 'ship': 'hunter', 'rift': 'doctor', 'reef': 'gravedigger', 'castle': 'professor'}
# 그 막을 막 끝낸 사람처럼: 레벨 · 무기 · 전직
READY = """([k,hero,seed])=>{fullOn=()=>true;meta.set.shake=false;const at=HID[k].at;newGame(hero,null,0,'normal','normal',seed);G.queue.length=0;show(null);G.stage=at;$('#goreNote')&&($('#goreNote').hidden=true);
  const lv=[14,22,30,38,46,52,58,64,70,76][at];G.P.lvl=lv;G.P.next=1e12;for(let i=0;i<Math.min(5,Math.floor(lv/10));i++)grantTier(1,null);const W=Object.keys(WD).filter(w=>WD[w].type==='w'&&!WD[w].fuse&&(!WD[w].cls||WD[w].cls===hero)).slice(0,2+Math.min(3,at));for(const w of W)if(!G.weapons.some(q=>q.id===w))G.weapons.push({id:w,lv:Math.min(5,2+at),t:0});
  G.queue.length=0;show(null);recompute();G.P.hp=G.P.maxHp;G.skyAt=G.anomAt=G.dkAt=G.traceAt=undefined;G.shrineN=2;G.eliteT=1e9;G.bossDone=true;G.st=120;G.bossDps=BOSS_HP[at]/32;G.kills=300+at*380;G.coins=60+at*80;hidStart(k,()=>{});spReset();document.querySelector('#toast').innerHTML='';for(const q of ['#ach','#skill','.ult'])document.querySelectorAll(q).forEach(e=>e.style.visibility='hidden');return HID[k].n}"""
PLAY = """([k,sec])=>{const f={barber:spBarber,village:spVillage,train:spTrain,house:typeof spHouse==='function'?spHouse:null,ball:typeof spBall==='function'?spBall:null,chalk:typeof spChalk==='function'?spChalk:null,ship:typeof spShip==='function'?spShip:null,rift:typeof spRift==='function'?spRift:null,reef:typeof spReef==='function'?spReef:null,castle:typeof spCastle==='function'?spCastle:null}[k]||spRound;while(G.hid&&!G.hid.done&&G.hid.t<sec){G.queue.length=0;if(modal)show(null);f(G.hid,.35,6);update(1/60);}hud();render();return [G.hid&&G.hid.done,G.hid&&+G.hid.t.toFixed(1),Math.round(G.P.hp),Math.round(G.P.maxHp),G.hid&&G.hid.boss?+(G.hid.boss.hp/G.hid.boss.maxHp).toFixed(2):null,G.enemies.length]}"""

def shot(out, fonts, k, size='402x874', secs='3,8,14,20', lang='ko', eng='chromium'):
    sys.path.insert(0, fonts); import realfont
    w, h = map(int, size.split('x')); out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        br = getattr(p, eng).launch(); c = br.new_context(locale='ko-KR' if lang == 'ko' else 'en-US', viewport={'width': w, 'height': h}, device_scale_factor=2 if w < 900 else 1, has_touch=w < 900, is_mobile=w < 900 and eng == 'chromium', service_workers='block'); realfont.real(c)
        c.add_init_script('window.requestAnimationFrame=()=>0'); g = c.new_page(); errs = []; g.on('pageerror', lambda e: errs.append(str(e)[:200])); g.goto((ROOT / 'index.html').as_uri()); g.wait_for_timeout(800)
        for f in ('dodge_bot', 'side_player'): g.add_script_tag(content=(ROOT / f'tests/lib/{f}.js').read_text())
        print(k, g.evaluate(READY, [k, HERO.get(k, 'professor'), 9]))
        for s in secs.split(','):
            r = g.evaluate(PLAY, [k, float(s)]); g.wait_for_timeout(120); g.screenshot(path=str(out / f'{k}_{size}_{lang}_{s}.png')); print(s, r)
        print('오류', errs); br.close()

SIZES = [(402, 874, 1), (360, 640, 1), (320, 568, 1), (402, 778, 1), (844, 390, 1), (667, 375, 1), (820, 1180, 1), (1180, 820, 1), (1280, 720, 0), (1920, 1080, 0)]
# 글의 네모(실제 글자)와 칸의 네모, 화면 밖으로 나간 것 · 서로 겹친 것
FIT = r"""k=>{const W=innerWidth,H=innerHeight,bad=[],R=q=>{const e=document.querySelector(q);if(!e||e.hidden||!e.offsetParent&&getComputedStyle(e).position!=='fixed')return null;const r=document.createRange();r.selectNodeContents(e);
  const L=[...r.getClientRects()].filter(b=>b.width>1&&b.height>1),b=e.getBoundingClientRect();return {q,l:Math.min(b.left,...L.map(x=>x.left)),t:Math.min(b.top,...L.map(x=>x.top)),r:Math.max(b.right,...L.map(x=>x.right)),b:Math.max(b.bottom,...L.map(x=>x.bottom)),n:new Set(L.map(x=>Math.round(x.top/4))).size}},
  A=['#evbar','#bossbar','#hudbtns','#stageName','#clock'].map(R).filter(Boolean);for(const a of A){if(a.l<-1||a.t<-1||a.r>W+1||a.b>H+1)bad.push(`${k} ${a.q}: 화면 밖 ${[a.l,a.t,a.r,a.b].map(Math.round)}`);for(const c of A)if(a.q<c.q&&Math.min(a.r,c.r)-Math.max(a.l,c.l)>2&&Math.min(a.b,c.b)-Math.max(a.t,c.t)>2)bad.push(`${k} ${a.q}와 ${c.q}가 겹침`);}
  const T=document.querySelector('#toast'),e=T&&T.lastElementChild;if(e){const w=document.createTreeWalker(e,4),L=[];while(w.nextNode()){const r=document.createRange();r.selectNodeContents(w.currentNode);L.push(...r.getClientRects())}for(const b of L)if(b.width>1&&(b.left<0||b.right>W+.5||b.top<0||b.bottom>H))bad.push(`${k} 큰 글씨 「${e.textContent.slice(0,20)}」가 화면 밖`);if(sideFight())for(const b of L)for(const c of A)if((c.q==='#evbar'||c.q==='#bossbar')&&b.width>1&&Math.min(b.right,c.r)-Math.max(b.left,c.l)>2&&Math.min(b.bottom,c.b)-Math.max(b.top,c.t)>2)bad.push(`${k} 큰 글씨 「${e.textContent.slice(0,20)}」가 ${c.q}를 가림`)}
  return bad}"""
DOOR = r"""([k,at])=>{fullOn=()=>true;meta.set.story=false;newGame('hunter',null,0,'normal','normal',9);G.queue.length=0;show(null);G.stage=at;G.bossDone=true;hidGate(()=>{});const o=document.querySelector('#overlay'),w=document.querySelector('#pick'),bad=[];
  if(modal!=='pick')return [k+': 문을 고르는 창이 열리지 않음'];if(o.scrollHeight>o.clientHeight+1+(innerHeight<380?62:innerWidth<340?34:0))bad.push(`${k} 문 창: ${o.scrollHeight-o.clientHeight}점 넘침`);
  for(const e of w.querySelectorAll('*'))if(e.children.length===0&&e.textContent.trim()&&e.offsetParent){if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline')bad.push(`${k} 문 창: 「${e.textContent.slice(0,18)}」 옆으로 넘침`);const b=e.getBoundingClientRect();if(b.left<-1||b.right>innerWidth+1)bad.push(`${k} 문 창: 「${e.textContent.slice(0,18)}」 화면 밖`)}return bad}"""
# 문 창은 낮은 휴대폰(667×375)을 눕혔을 때 62점, 아주 작은 휴대폰(320×568)에서 34점까지 내려 볼 수 있다(처음 세 방도 v0.76부터 그랬다)
# 구석마다 서서: 화면에 아무것도 그리지 않은 점(투명하거나 새까만 점)의 몫. 그리는 시간은 같은 화면의 보통 막과 견준다
EDGE = r"""k=>{if(k==='ship'){meta.set.shake=true;Object.assign(G.hid.tl,{s:2,d:1,t:1.5,k:1})}const E=HID[G.hid.k],P=G.P,C=document.querySelector('#game'),x=C.getContext('2d'),out=[];for(const [a,c] of [[0,0],[-1,-1],[1,-1],[-1,1],[1,1]]){P.x=a*E.hw;P.y=c*(G.hid.hh||E.hh);hud();render();const D=x.getImageData(0,0,C.width,C.height).data;let n=0;for(let i=0;i<D.length;i+=4*37)if(D[i+3]<250||D[i]+D[i+1]+D[i+2]===0)n++;out.push(+(n/(D.length/(4*37))).toFixed(3))}
  P.x=P.y=0;const t=performance.now();for(let i=0;i<40;i++){G.time+=1/60;render()}meta.set.shake=false;return [out,+((performance.now()-t)/40).toFixed(2)]}"""
BASE = "()=>{G.hid=null;G.enemies.length=0;for(let i=0;i<40;i++)spawnEnemy(STAGES[G.stage].early[0]);render();const t=performance.now();for(let i=0;i<40;i++){G.time+=1/60;render()}return +((performance.now()-t)/40).toFixed(2)}"

def fit(out, fonts, only=()):
    sys.path.insert(0, fonts); import realfont
    out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True); bad = []; slow = []
    with sync_playwright() as p:
        br = p.chromium.launch()
        for w, h, touch in SIZES:
            if only and f'{w}x{h}' not in only: continue
            for lang in ('ko-KR', 'en-US'):
                c = br.new_context(locale=lang, viewport={'width': w, 'height': h}, has_touch=bool(touch), is_mobile=bool(touch), device_scale_factor=2 if touch else 1, service_workers='block'); realfont.real(c)
                c.add_init_script('window.requestAnimationFrame=()=>0'); g = c.new_page(); g.on('pageerror', lambda e: bad.append(f'{w}x{h} {lang[:2]} 오류 {str(e)[:120]}')); g.goto((ROOT / 'index.html').as_uri()); g.wait_for_timeout(800)
                if (w, h) == (402, 778): g.add_style_tag(content=':root{--sat:62px!important}')
                g.add_style_tag(content='#ach{display:none!important}')
                for k, at in g.evaluate('()=>Object.entries(HID).map(([k,h])=>[k,h.at])'):
                    nm = f'{w}x{h} {lang[:2]}'
                    bad += [f'{nm} {b}' for b in g.evaluate(DOOR, [k, at])]; g.wait_for_timeout(60)
                    if (w, h) in ((402, 874), (844, 390)): g.screenshot(path=str(out / f'door_{k}_{w}_{lang[:2]}.png'))
                    g.evaluate("k=>{G.queue.length=0;show(null);document.querySelector('#toast').innerHTML='';hidStart(k,()=>{});update(1/60);hud();render()}", k); bad += [f'{nm} {b}' for b in g.evaluate(FIT, k + ' 들어감')]
                    g.evaluate("()=>{for(let i=0;i<200;i++){G.queue.length=0;if(modal)show(null);G.P.hp=G.P.maxHp;G.P.iframe=9;update(1/60)}hud();render()}"); bad += [f'{nm} {b}' for b in g.evaluate(FIT, k)]
                    g.evaluate("()=>{if(G.hid.k==='barber'){const h=G.hid,t=h.T[0];document.querySelector('#toast').innerHTML='';h.boss.x=t.x;h.boss.y=t.y;t.s=2;t.t=1;G.P.x=0;G.P.y=150;update(1/60);hud();render()}}"); bad += [f'{nm} {b}' for b in g.evaluate(FIT, k + ' 빠짐')]
                    e, ms = g.evaluate(EDGE, k)
                    if max(e) > .02: bad.append(f'{nm} {k}: 빈 점 {e}')
                    slow.append((ms, nm, k))
                    g.evaluate("()=>{document.querySelector('#toast').innerHTML='';hidEnd(true);hud()}"); bad += [f'{nm} {b}' for b in g.evaluate(FIT, k + ' 이김')]
                    g.evaluate("()=>{G.hid=null;G.queue.length=0;show(null)}")
                base = g.evaluate(BASE); m = max(q for q in slow if q[1] == nm); print(f'{nm}: 그리는 시간 가장 긴 방 {m[2]} {m[0]}ms · 보통 막 {base}ms'); c.close()
                if m[0] > base * 1.6 + 1: bad.append(f'{nm} {m[2]}: 그리는 시간 {m[0]}ms (보통 막 {base}ms)')
        br.close()
    print(('FAIL side_rooms fit (%d)\n  ' % len(bad) + '\n  '.join(bad[:40])) if bad else f'PASS side_rooms fit ({len(slow)}장면)'); return len(bad)

if __name__ == '__main__':
    if len(sys.argv) > 3 and sys.argv[1] == 'fit': sys.exit(1 if fit(sys.argv[2], sys.argv[3], sys.argv[4:]) else 0)
    if len(sys.argv) > 4 and sys.argv[1] == 'shot':
        a = sys.argv[5:]; shot(sys.argv[2], sys.argv[3], sys.argv[4], next((x for x in a if 'x' in x and x[0].isdigit()), '402x874'), next((x for x in a if x[0].isdigit() and 'x' not in x), '3,8,14,20'), 'en' if 'en' in a else 'ko', 'webkit' if 'wk' in a else 'chromium'); sys.exit(0)
    if len(sys.argv) > 2 and sys.argv[1] == 'same': sys.exit(1 if same(sys.argv[2], sys.argv[3:]) else 0)
    print(__doc__)
