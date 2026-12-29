#!/usr/bin/env python3
"""영어 화면 검사(v0.45): 모든 창을 영어로 열어 (1) 한글이 남았는지 (2) 글이 칸·화면 밖으로 넘치는지 (3) 낱말 가운데서 줄이 바뀌는지(v0.59) 잰다.
  python3 tests/browser/lang_en.py <그림 둘 곳> [글꼴 도우미가 있는 곳]"""
import sys, pathlib
from playwright.sync_api import sync_playwright
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
real = None
if len(sys.argv) > 2: sys.path.insert(0, sys.argv[2]); import realfont; real = realfont.real
game = pathlib.Path(__file__).resolve().parents[2] / 'index.html'
RUN = "newGame('%s',null,0,'normal','normal',21);meta.set.story=false;show(null);G.queue.length=0;"
LV = "G.P.lv=52;for(const id of ['pocketwatch','umbrella'])if(WD[id]&&!G.weapons.some(w=>w.id===id)&&G.weapons.length<4)G.weapons.push({id,lv:3,cd:0,t:0});"
CIDS = ('professor', 'doctor', 'hunter', 'gravedigger', 'photographer', 'acrobat')
KO = 'ko' in sys.argv  # v0.48 한국어 화면도 같은 창들로 넘침을 잰다
# v0.57 시작 화면은 퇴마사마다 카드가 다르다: 연 여섯, 잠긴 여섯(여는 방법), 코드 칸을 편 모습. 설정은 탭 넷 + 드문 글(느려짐 · 오류 기록 · 홈 화면 방법 · 저장 코드)
LOCK = "const u=meta.unl;meta.unl=u.filter(k=>!k.startsWith('char:')).concat('char:professor');"
STEPS = [('title', 'renderTitle();show("title")')]
STEPS += [(f'title_{c}', f'renderTitle();show("title");pickFace("{c}")') for c in CIDS]
STEPS += [(f'locked_{c}', f'{LOCK}renderTitle();show("title");pickFace("{c}");meta.unl=u') for c in CIDS[1:]]
STEPS += [('title_code', 'const f=fullOn;fullOn=()=>false;renderTitle();show("title");fullOn=f;document.getElementById("codePane").hidden=false;document.getElementById("codeMsg").textContent=CODE_BAD()'), ('title_upd', 'renderTitle();show("title");document.getElementById("updText").textContent=_t("새 판이 나왔습니다: {ver} (지금 {GAME_VER})",{ver:"v0.99",GAME_VER});document.getElementById("updBar").hidden=false')]
STEPS += [(f'prep_{c}', f"selChar='{c}';openPrep()") for c in CIDS]
STEPS += [(f'help{i}', f"openHelp('title');document.querySelectorAll('#help .tabs button')[{i}]?.click()") for i in range(7)]
STEPS += [(f'codex{i}', f"openCodex('title');document.querySelectorAll('#codex .tabs button')[{i}]?.click()") for i in range(5)]
STEPS += [(f'set_{t}', f"document.getElementById('updBar').hidden=true;show('title');openSettings('title');showSetTab('{t}')") for t in ('base', 'view', 'save', 'app')]
STEPS += [('set_slow', "entOff=true;autoLow=true;openSettings('title');showSetTab('view');entOff=false;autoLow=false"), ('set_code', "openSettings('title');showSetTab('save');document.querySelector('details.savecode').open=true;document.getElementById('saveCodeUndo').hidden=false"),
  ('set_log', "diagNote('x','y');openSettings('title');showSetTab('app');for(const i of ['a2hsBtn','a2hsSteps','a2hsKeep'])document.getElementById(i).hidden=false;diagClear()")]
STEPS += [('hub', 'openHub()'), ('shop', 'renderShop();show("shop")')]
STEPS += [(f'arch{i}', f"openArch('title');document.querySelectorAll('#arch [role=tab]')[{i}].click()") for i in range(3)]
STEPS += [('level', RUN % 'professor' + 'openLevel()'), ('level_doc', RUN % 'doctor' + LV + 'openLevel()'), ('level_hun', RUN % 'hunter' + LV + 'openLevel()'), ('level_gra', RUN % 'gravedigger' + LV + 'openLevel()'), ('level_pho', RUN % 'photographer' + LV + 'openLevel()'), ('level_acr', RUN % 'acrobat' + LV + 'openLevel()')]
STEPS += [(f'adv_{c}', RUN % c + 'G.P.lv=10;openAdv()') for c in CIDS]
STEPS += [('adv2', RUN % 'professor' + 'G.P.lv=20;G.P.tier=1;G.P.branch=0;openAdv()'), ('pet', RUN % 'professor' + 'openPet()'), ('bless', RUN % 'professor' + 'openBless()'), ('chest', RUN % 'professor' + 'openChest(2)'),
  ('tavern', RUN % 'professor' + 'G.coins=300;openTavern()'), ('path', RUN % 'professor' + 'openPath()'), ('seal', RUN % 'professor' + 'openSeal()'), ('endless', RUN % 'professor' + 'G.stage=9;openEndless()'), ('night', RUN % 'professor' + 'openNight(()=>{})'),
  ('temper', RUN % 'professor' + 'openTemper(()=>{})'), ('fairy', RUN % 'professor' + 'openDk()'), ('hidden', RUN % 'professor' + 'G.stage=2;hidGate(()=>{})'), *((f'status_{t}', RUN % 'professor' + LV + f"stTab='{t}';openStatus()") for t in 'wps'), ('pause', RUN % 'professor' + 'openPause()'),
  ('trialend', RUN % 'professor' + 'G.stage=2;openTrialEnd(()=>{})'), ('code', RUN % 'professor' + 'openCode(()=>{})'), ('over', RUN % 'professor' + 'G.P.hp=0;endGame(false)'), ('win', RUN % 'professor' + 'G.stage=9;endGame(true)'), ('ending', RUN % 'professor' + 'openEnding(()=>{})')]
STEPS += [(f'story{i}{k[0]}', RUN % 'professor' + f"G.stage={i};meta.set.story=true;openStory('{k}')") for i in range(10) for k in ('start', 'end')]
# v0.59 낱말 가운데서 줄이 바뀐 글: 글자마다 자리를 재어, 띄어쓰기도 문장 부호도 없는 곳에서 아래로 내려간 것을 모은다
CUT = r"""root=>{const o=new Set(),L=/[가-힣0-9A-Za-z]/,w=document.createTreeWalker(root,4);let n;while(n=w.nextNode()){const s=n.nodeValue,e=n.parentElement;if(!e||!L.test(s)||e.closest('script,style,option,textarea,select')||!e.checkVisibility()||getComputedStyle(e).visibility==='hidden')continue;
  const r=document.createRange();r.selectNodeContents(n);if(r.getClientRects().length<2)continue;let y=null;for(let i=0;i<s.length;i++){r.setStart(n,i);r.setEnd(n,i+1);const b=r.getClientRects()[0];if(!b||!b.width)continue;if(y!==null&&b.top>y+6&&L.test(s[i])&&L.test(s[i-1]))o.add('낱말이 잘림: '+s.slice(Math.max(0,i-8),i).trim()+'/'+s.slice(i,i+8).trim());y=b.top}}return [...o]}"""
CHECK = r"""()=>{const H=/[가-힣「」『』]/,vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};const ko=new Set(),over=new Set();
 const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode()){const p=n.parentElement;if(!p||/SCRIPT|STYLE/.test(p.tagName)||!n.nodeValue.trim())continue;if(!vis(p))continue;const t=n.nodeValue.trim();
  if(H.test(t)&&!/^한국어$|언어 · Language/.test(t))ko.add(t.slice(0,60));
  const r=document.createRange();r.selectNodeContents(n);const b=r.getBoundingClientRect();if(b.right>innerWidth+1||b.left<-1)over.add('화면 밖: '+t.slice(0,50));
  const bt=p.closest('button,.card,.sheet,.hcard,.it,.charcard,.setbox,.oneline,.danger,.vd');if(bt&&vis(bt)){const q=bt.getBoundingClientRect();if(b.right>q.right+1||b.left<q.left-1||(bt.tagName==='BUTTON'&&(b.bottom>q.bottom+2||b.top<q.top-2)))over.add('칸 밖: '+t.slice(0,50));}}
 for(const e of document.querySelectorAll('[title],[aria-label],[placeholder],img[alt]'))if(vis(e))for(const a of['title','aria-label','placeholder','alt']){const v=e.getAttribute(a);if(v&&H.test(v)&&!/언어 · Language/.test(v))ko.add('@'+a+' '+v.slice(0,50))}
 return {ko:[...ko],over:[...over],cut:CUT(document.body),modal}}""".replace('()=>{', '()=>{const CUT=' + CUT + ';', 1)
fails = []; errs = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in ((320, 640), (390, 780), (1280, 800)):
        c = b.new_context(viewport={'width': w, 'height': h}, locale='ko-KR' if KO else 'en-US', service_workers='block'); 
        if real: real(c)
        g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); g.on('dialog', lambda d: d.dismiss())
        g.goto(game.as_uri()); g.wait_for_timeout(600)
        if g.evaluate('LANG') != ('ko' if KO else 'en'): fails.append('영어 기기로 처음 열었는데 영어가 아님')
        g.evaluate("()=>{fullOn=()=>true;meta.set.bgm=0;meta.unl=[...new Set([...meta.unl,...Object.keys(CHARS).map(k=>'char:'+k),...Object.keys(CARDS).map(k=>'card:'+k)])];meta.curseMax=10;meta.hyungWon=[];for(const k of DOGAM_IDS)meta.seen[k]={s:1,k:3};for(let i=0;i<12;i++)meta.anom[i]=1;meta.coins=900;meta.stats.runs=5;meta.stats.wins=1;meta.stage=9}")
        for name, js in STEPS:
            try: g.evaluate('()=>{const a=document.querySelector("#ach");a.innerHTML="";a.style.display="none";' + js + '}')
            except Exception as e: fails.append(f'{name}: {str(e)[:160]}'); continue
            g.wait_for_timeout(1500 if name in ('over', 'win') else 120); r = g.evaluate(CHECK)
            if name in ('over', 'win') and r['modal'] != 'over': fails.append(f'{name}: 결과 화면이 열리지 않음 {r["modal"]}')
            for k in ([] if KO else r['ko']): fails.append(f'{w} {name} 한글: {k}')
            for k in r['over'] + r['cut']: fails.append(f'{w} {name} {k}')
            if w == 390: g.screenshot(path=str(out / f'{name}.png'))
            if w == 1280 and KO: g.screenshot(path=str(out / f'pc_{name}.png'))
        c.close()
    # v0.59 싸움 화면 위의 막 이름: 무기 여섯과 유물 여섯을 든 좁은 자리에서, 막 열 · 둘째 바퀴 · 곁가지 막 일곱(v0.79)
    for w in (320, 360, 375, 390, 412, 430):
        c = b.new_context(viewport={'width': w, 'height': 740}, locale='ko-KR' if KO else 'en-US', service_workers='block', is_mobile=True, has_touch=True)
        if real: real(c)
        g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); g.goto(game.as_uri()); g.wait_for_timeout(500)
        r = g.evaluate("()=>{const CUT=" + CUT + ";window.requestAnimationFrame=()=>0;fullOn=()=>true;" + RUN % 'professor' + """for(const id of ['watch','umbrella','raven','dice','revolver'])addWeapon(id);for(const k of Object.keys(PD).slice(0,6))G.passives[k]=1;recompute();refreshSlots();G.kills=2140;G.coins=86;hud();
          const el=$('#stageName'),bad=[];let n=0;for(const t of [...STAGES.map(actT),...STAGES.map(s=>actT(s)+_t(' · {p}바퀴',{p:2})),...Object.values(HID).map(h=>h.n)]){el.textContent=t;n++;for(const k of CUT($('#hud')))bad.push(k);const q=el.getBoundingClientRect();if(q.left<$('#slots').getBoundingClientRect().right-1||q.right>$('#stats').getBoundingClientRect().left+1)bad.push('막 이름이 옆 칸과 겹침: '+t)}return [n,bad]}""")
        if r[0] != 27: fails.append(f'{w} 막 이름 수 {r[0]}')
        fails += [f'{w} 싸움 화면 {k}' for k in r[1]]; c.close()
    if KO: fails = list(dict.fromkeys(fails)) + ['오류 ' + e for e in dict.fromkeys(errs)]; print(('FAIL' if fails else 'PASS'), 'lang_ko', len(STEPS), '화면 × 3'); print('\n'.join(fails[:150])); sys.exit(bool(fails))
    # 언어 정하기와 바꾸기: 예전 사용자는 한국어 그대로 → 단추로 영어 → 새로 고쳐도 영어 → 처음부터 다시 해도 영어 → 한국어로 되돌리면 원문 그대로
    c = b.new_context(viewport={'width': 390, 'height': 780}, locale='en-US', service_workers='block'); g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); g.on('dialog', lambda d: d.accept())
    g.goto(game.as_uri()); g.evaluate("()=>{localStorage.setItem(SAVE_KEY,JSON.stringify({coins:77,set:{vol:70}}))}"); g.reload(); g.wait_for_timeout(400)
    ko = g.evaluate("()=>[LANG,document.querySelector('#title').innerText,!!document.getElementById('fontEN'),meta.coins]")
    if ko[0] != 'ko' or ko[2] or ko[3] != 77: fails.append(f'예전 사용자(영어 기기)가 한국어 그대로가 아님 {ko[0]} {ko[2:]}')
    g.click('#langSw button[data-l=en]'); g.wait_for_timeout(200)
    en = g.evaluate("()=>[LANG,document.querySelector('#title h1').innerText,document.title,document.documentElement.lang,!!document.getElementById('fontEN')]")
    if en != ['en', 'DARK EXORCISM', 'DARK EXORCISM', 'en', True]: fails.append(f'영어로 바꾼 뒤 {en}')
    g.reload(); g.wait_for_timeout(400)
    if g.evaluate('LANG') != 'en' or g.evaluate('meta.coins') != 77: fails.append('새로 고친 뒤 영어·기록이 남지 않음')
    g.evaluate("()=>document.querySelector('#resetBtn').click()"); g.wait_for_timeout(800)
    if g.evaluate('LANG') != 'en' or g.evaluate('meta.coins') != 0: fails.append('처음부터 다시 뒤 언어가 바뀜')
    g.evaluate("()=>{localStorage.setItem(SAVE_KEY,JSON.stringify({coins:77,set:{vol:70}}))}"); g.reload(); g.wait_for_timeout(400); a = g.evaluate("()=>document.querySelector('#title').innerText")
    g.click('#langSw button[data-l=en]'); g.click('#langSw button[data-l=ko]'); z = g.evaluate("()=>document.querySelector('#title').innerText")
    if a != z: fails.append('한국어로 되돌린 시작 화면이 처음과 다름')
    # 판 도중에 바꾸기
    g.evaluate("()=>{" + RUN % 'professor' + "openPause();switchLang('en')}"); r = g.evaluate(CHECK)
    fails += ['판 도중 바꾸기 한글: ' + k for k in r['ko']]
    c.close()
    b.close()
fails = list(dict.fromkeys(fails)); fails += ['오류 ' + e for e in dict.fromkeys(errs)]
print(('FAIL' if fails else 'PASS'), 'lang_en', len(STEPS), '화면 × 3'); print('\n'.join(fails[:150]))
sys.exit(bool(fails))
