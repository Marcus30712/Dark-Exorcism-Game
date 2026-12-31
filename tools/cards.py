"""README 카드 뉴스(docs/img/card-01~06-<판>.png, 1620×1000) 만들기 — 조선퇴마록 tools/cards.py와 같은 형식.

1) 빌드된 index.html을 휴대폰 크기(390×844, 2배)로 열어 실제 게임 화면 여섯 장(시작 화면 · 2막 보스전 · 레벨업 창 · 곁가지 막의 빙하의 틈 · 종 없는 암초 · 무너지는 성)을 찍고
2) 게임의 그림(퇴마사와 전직 모습, 강적, 곁가지 보스)을 뽑아 3) 카드 여섯 장을 HTML로 그려 찍는다.
카드의 숫자(막 10 · 강적 40 · 별자리 12 · 타로 11)는 글에 적혀 있으니 게임이 바뀌면 함께 고친다. 퇴마사·전직·무기·과업·괴물·곁가지 막의 수는 게임에서 센다(v0.16, v0.78).
  python3 tools/cards.py      # 1분 남짓. README의 그림 주소도 지금 판 번호로 바꾼다. 링크 미리보기 그림은 tools/promo.py가 만든다
  FONTS=<@fontsource가 깔린 node_modules>  를 주면 게임 화면을 사이트와 같은 글꼴로 찍는다(구글 글꼴에 못 닿는 곳에서)
글꼴은 이 컴퓨터의 Noto Sans CJK KR · Noto Serif CJK KR.
"""
import pathlib, base64, sys, re, tempfile, os, json
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; D = pathlib.Path(tempfile.mkdtemp()); IMG = ROOT / 'docs' / 'img'; IMG.mkdir(parents=True, exist_ok=True)
VER = re.search(r"^const GAME_VER = '(v[\w.]+)'", (ROOT / 'src/js/05_meta_save.js').read_text(encoding='utf8'), re.M).group(1)
b64 = lambda p: 'data:image/png;base64,' + base64.b64encode(pathlib.Path(p).read_bytes()).decode()
def real_fonts(ctx):
    base = os.environ.get('FONTS')
    if not base: return
    base = pathlib.Path(base) / '@fontsource'; H = {'Access-Control-Allow-Origin': '*'}
    css = ''.join(re.sub(r'url\(\./files/', f'url(https://fonts.gstatic.com/{k}/', (base / k / 'index.css').read_text()) for k in ('song-myung', 'gowun-dodum', 'silkscreen', 'im-fell-english-sc'))
    ctx.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(status=200, content_type='text/css', headers=H, body=css))
    ctx.route('https://fonts.gstatic.com/**', lambda r: r.fulfill(status=200, headers=H, body=(base / r.request.url.split('/')[-2] / 'files' / r.request.url.split('/')[-1]).read_bytes()))
with sync_playwright() as p:
    br = p.chromium.launch(); errs = []
    ctx = br.new_context(locale='ko-KR', viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    real_fonts(ctx); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(ROOT.as_uri() + '/index.html'); pg.wait_for_timeout(1500)
    pg.screenshot(path=str(D / 'shot_title.png'))
    pg.add_style_tag(content='.achv,#toast{display:none!important}')
    # 전투 장면: 2막 보스 「세 개의 이름」
    pg.evaluate("""()=>{meta.set.story=false;meta.set.scale='big';resize();newGame('professor',null,0,'normal','normal',21);G.queue.length=0;show(null);G.stage=1;G.P.lvl=30;G.kills=2140;G.coins=86;
      for(let i=0;i<2;i++)grantTier(1,null);pickPet('tiger');G.pet.lv=8;for(const k of ['umbrella','raven','watch'])if(!G.weapons.find(w=>w.id===k))addWeapon(k);
      for(const w of G.weapons)w.lv=4;for(const k of Object.keys(PD).filter(k=>!PD[k].job||PD[k].job==='professor').slice(0,4))G.passives[k]=2;recompute();G.P.hp=G.P.maxHp;refreshSlots();
      G.skyAt=undefined;G.anomAt=1e9;G.midDone=true;G.st=80;G.P.next=1e12;stageToast();window.requestAnimationFrame=()=>0;
      const go=n=>{for(let i=0;i<n;i++){G.P.hp=G.P.maxHp*.8;update(1/60);if(modal){G.queue.length=0;show(null);}G.queue.length=0;}};go(60*12);
      spawnBoss('gumiho',false);const e=G.boss;e.x=G.P.x+44;e.y=G.P.y-86;e.hp=e.maxHp*.86;e.ults=[];go(50);e.x=G.P.x+44;e.y=G.P.y-86;e.cd=9;e.act=null;G.ebul.length=0;G.warns.length=0;
      for(let i=0;i<30;i++){const a=i*2.4,r=44+i*3.6,m=spawnEnemy(STAGES[1].early[i%2],G.P.x+Math.cos(a)*r,G.P.y+26+Math.sin(a)*r*1.2);if(m)m.hp=m.maxHp=90;}
      G.bossSay=null;G.time=Math.ceil(G.time);G.P.iframe=0;G.P.face=1;G.shrine=null;heroMotion('umbrella','thrust','umbrella');G.hm.t=G.hm.max*.52;document.querySelector('#toast').innerHTML='';hud();render();}""")
    pg.wait_for_timeout(700); pg.screenshot(path=str(D / 'shot_combat.png'))
    # 레벨업 창
    pg.evaluate("()=>{G.queue.length=0;G.P.next=50;gainXp(60);G.queue.length=0;openLevel();}"); pg.wait_for_timeout(1200)
    print('modal', pg.evaluate("modal")); pg.screenshot(path=str(D / 'shot_levelup.png'))
    # v0.84 곁가지 막 셋(마지막에 생긴 7 · 8 · 10막 뒤의 방): 로봇으로 조금 하고(tests/browser/side_rooms.py의 준비와 걸음을 빌린다), 보스와 나를 잘 보이는 자리에 세운다
    sys.path.insert(0, str(ROOT / 'tests/browser')); import side_rooms as SR
    for f in ('dodge_bot', 'side_player'): pg.add_script_tag(content=(ROOT / f'tests/lib/{f}.js').read_text(encoding='utf8'))
    POSE = """const h=G.hid,P=G.P,e=h.boss,calm=()=>{G.projs.length=G.zones.length=G.warns.length=G.ezones.length=G.fx.length=G.gems.length=0;G.enemies=G.enemies.filter(q=>q.side);G.weapons.length=0;G.helper=null;G.hm=null;P.iframe=0;e.flash=0;document.querySelector('#toast').innerHTML='';document.querySelector('#overlay').hidden=true},
      go=(n,f)=>{for(let i=0;i<n;i++){P.iframe=9;P.hp=P.maxHp;G.queue.length=0;h.sp=9;e.cd=9;if(f&&f())break;update(1/60);if(modal)show(null)}};"""
    ROOMS = {
      # 고드름 기둥을 사이에 두고, 처녀가 가지를 타고 미끄러져 오기 바로 앞
      'rift': ('doctor', 2.5, """h.dp=9;calm();h.I=[];h.F=[];h.S=[{x:-14,y:60,t0:G.time-2,t:8},{x:66,y:26,t0:G.time-3,t:7},{x:-72,y:138,t0:G.time-4,t:6}];h.fr=.45;h.calm=9;P.x=8;P.y=98;P.face=-1;Object.assign(e,{x:-44,y:20,turn:3,stun:0,sl:null,pose:0,hp:e.maxHp*.68});
        for(let i=0;i<42;i++){P.x=8;P.y=98;P.iframe=9;h.dp=9;h.sp=9;h.fr=.45;e.cd=i?9:0;G.queue.length=0;update(1/60)}G.weapons.length=0;for(const [x,y] of [[-80,72],[78,150]])hidMob(x,y);"""),
      # 울린 종에 안개가 걷히고, 매달린 뱃사람들과 도끼를 치켜든 해적
      'reef': ('gravedigger', 2.2, """calm();h.C=[];h.T=[];h.W=[];h.X=[];h.B.cd=0;h.B.rope=64;Object.assign(e,{x:56,y:26,turn:3,stun:0,at:0,pose:0,hp:e.maxHp*.74,cd:9});for(let i=0;i<4;i++)reefCrew(h,Math.cos(i*1.9+.4)*34,Math.sin(i*1.9+.4)*34);
        for(let i=0;i<80;i++){P.x=14;P.y=74;P.iframe=9;h.sp=9;h.B.t=9;h.B.cd=2;h.B.rope=64;e.x=54;e.y=24;e.cd=9;G.queue.length=0;update(1/60)}reefCrew(h,-70,110);reefCrew(h,84,140);h.B.cd=0;reefToll(h,0);
        for(let i=0;i<30;i++){P.x=14;P.y=74;P.iframe=9;h.sp=9;h.B.t=9;h.B.rope=64;e.x=54;e.y=24;e.cd=9;G.queue.length=0;update(1/60)}e.pose=1;e.at=.5;e.rope=1;G.warns.length=0;P.face=1;"""),
      # 꺼지는 바닥과 거인의 갑옷을 등지고 달린다. 거대한 칼이 앞을 가른다
      'castle': ('professor', 7.5, """G.weapons.length=0;for(let i=0;i<900&&!(e.pose===3&&G.warns.some(w=>w.kind==='line'&&w.t<.5));i++){P.iframe=9;P.hp=P.maxHp;G.queue.length=0;spCastle(h,.35,6);update(1/60);if(modal)show(null)}G.projs.length=G.zones.length=G.fx.length=G.gems.length=0;G.helper=null;G.hm=null;e.hp=e.maxHp*.6;h.fy=Math.min(h.fy,P.y+64);e.y=h.fy+14;document.querySelector('#toast').innerHTML='';document.querySelector('#overlay').hidden=true;
        for(let i=0;i<8;i++){P.iframe=9;G.queue.length=0;update(1/60)}joy=null;""")}
    for k, (cid, sec, pose) in ROOMS.items():
        pg.evaluate(SR.READY, [k, cid, 9]); pg.evaluate(SR.PLAY, [k, sec]); pg.evaluate('()=>{' + POSE + pose + 'P.iframe=0;hud();render()}'); pg.wait_for_timeout(300); pg.screenshot(path=str(D / f'shot_{k}.png'))
    # 그림: 교수(전직 모습들)와 괴물
    spr = pg.evaluate("""()=>{const out={};const up=(cv,s)=>{const c=document.createElement('canvas');c.width=cv.width*s;c.height=cv.height*s;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(cv,0,0,c.width,c.height);return c.toDataURL();};
      const C=CHARS.professor;out.prof=up(charSpr(C.look).n||charSpr(C.look),20);
      out.tiers=[];for(const br of C.branches){for(const t of (br.tiers||br.adv||[]).slice(0,5)){try{const s=charSpr(t.look);out.tiers.push({n:t.name,img:up(s.n||s,10)});}catch(e){}}}
      out.mon=[];for(const st of STAGES){for(const id of [st.boss]){out.mon.push({n:EN[id].n,img:up(ESPR[id].n,8)});}}
      out.elite=STAGES.flatMap(st=>[st.elite,st.elite2]).map(k=>({n:EN[k].n,img:up(ESPR[k].n,8)}));
      out.mid=STAGES.map(st=>({n:EN[st.mid].n,img:up(ESPR[st.mid].n,8)}));
      // v0.52 기본 차림 줄과, 두 갈래의 마지막 전직(여섯째 칸) 줄
      const all=Object.values(CHARS);out.four=[];for(const f of [c=>[c.name,c.look],c=>[c.branches[0].tiers[5].name,c.branches[0].tiers[5].look],c=>[c.branches[1].tiers[5].name,c.branches[1].tiers[5].look]])for(const c of all){const [n,l]=f(c);out.four.push({n,img:up(charSpr(l).n,10)});}
      out.heroes=all.map(c=>up(charSpr(c.look).n,14));
      out.cnt={job:all.length,tier:all.flatMap(c=>c.branches.flatMap(b=>b.tiers)).length,weapon:Object.keys(WD).filter(k=>WD[k].type==='w'&&!WD[k].fuse).length,task:TASKS.length,hid:Object.keys(HID).length,ev:Object.keys(EVT).length};
      // 곁가지 보스(방이 열리는 차례로)와 도감의 괴물 수
      out.side=Object.values(HID).filter(E=>E.boss).sort((a,c)=>a.at-c.at).map(E=>{const s=dgSpr(E.boss);return {n:EN[E.boss].n,img:up(s.n||s,5)}});out.cnt.mon=dgAll().length;
      out.pets=['tiger','bear','falcon'].map(k=>PET_FORM[k].map(l=>up(l[0].n,6)));
      out.keys=Object.keys(C.branches[0]);return out;}""")
    print('tiers', len(spr['tiers']), spr['keys'], 'err', errs[:2])
    ctx.close()
    CSS = """
*{box-sizing:border-box;margin:0;padding:0}
body{width:1620px;height:1000px;overflow:hidden;font-family:'Noto Sans CJK KR',sans-serif;color:#e8dfc8;position:relative;
 background:radial-gradient(1200px 700px at 78% 55%,#2a1c3a 0%,#15132a 55%,#0b0d1a 100%)}
.stars{position:absolute;inset:0;background-image:radial-gradient(1.5px 1.5px at 10% 20%,#8a94b8 50%,transparent 51%),radial-gradient(1.5px 1.5px at 30% 70%,#8e7135 50%,transparent 51%),radial-gradient(1.5px 1.5px at 55% 12%,#8a94b8 50%,transparent 51%),radial-gradient(1.5px 1.5px at 72% 88%,#6a6a90 50%,transparent 51%),radial-gradient(1.5px 1.5px at 92% 30%,#8e7135 50%,transparent 51%),radial-gradient(1.5px 1.5px at 44% 44%,#6a6a90 50%,transparent 51%)}
.brand{position:absolute;left:90px;top:50px}
.brand b{display:block;font:700 40px 'Noto Serif CJK KR','Noto Sans CJK KR',serif;color:#e8dfc8;letter-spacing:.02em}.brand b em{font-style:normal;color:#b3262e}
.brand span{display:block;font:500 15px Georgia,'DejaVu Serif',serif;color:#c9a24a;letter-spacing:.42em;margin-top:2px}
.no{position:absolute;right:90px;top:62px;font:500 30px 'DejaVu Sans Mono',monospace;color:#7a7488;letter-spacing:.06em}
.left{position:absolute;left:90px;top:190px;width:800px}
.kick{font-weight:700;font-size:32px;color:#c9a24a;letter-spacing:.02em}
h1{font:900 104px/1.14 'Noto Sans CJK KR',sans-serif;margin-top:26px;letter-spacing:-.02em}h1 em{font-style:normal;color:#c8323a}
.sub{font-size:36px;line-height:1.5;color:#b8b0c4;margin-top:34px;font-weight:300}
.pill{position:absolute;left:90px;bottom:72px;background:#9c1f26;color:#fff;font-weight:800;font-size:36px;padding:20px 36px;border-radius:60px}
.phone{position:absolute;right:100px;top:120px;width:400px;height:866px;border:10px solid #3a3050;border-radius:44px;overflow:hidden;background:#000;box-shadow:0 20px 60px rgba(0,0,0,.6)}
.phone img{width:100%;height:100%;object-fit:cover;object-position:top}
.px{image-rendering:pixelated}
.boxes{position:absolute;left:90px;bottom:120px;display:flex;gap:18px}
.box{width:270px;height:150px;border:2px solid #3a3050;border-radius:22px;background:rgba(30,24,48,.7);padding:22px 28px}
.box b{display:block;font:900 60px/1 'Noto Sans CJK KR';color:#c9a24a}.box span{font-weight:700;font-size:25px}
.grid{position:absolute;right:70px;top:150px;width:660px;display:grid;grid-template-columns:repeat(5,1fr);gap:26px 10px;justify-items:center;align-items:end}
.grid div{text-align:center;font-size:17px;color:#9a92aa;width:124px}.grid img{display:block;margin:0 auto 8px;max-width:118px}
.heroes{position:absolute;left:448px;bottom:74px;display:flex;gap:4px;align-items:flex-end}.heroes img{height:112px}
.grid.four{width:760px;right:40px;grid-template-columns:repeat(6,1fr);gap:26px 6px;top:150px}.grid.four div{width:122px;font-size:16.5px;word-break:keep-all;align-self:start}.grid.four img{max-width:120px}
.list{margin-top:30px;font-size:31px;line-height:1.75;color:#b8b0c4;font-weight:300}.list b{color:#e8dfc8;font-weight:700}
.grid.all{top:128px;right:50px;width:740px;grid-template-columns:repeat(8,1fr);gap:16px 2px}.grid.all img{max-height:104px!important;max-width:88px;margin-bottom:6px}.grid.all div{font-size:12.5px;width:92px;white-space:nowrap;letter-spacing:-.04em}.boxes.nar .box{width:226px}.boxes.low{bottom:56px}
.pets{position:absolute;left:96px;bottom:226px;display:flex;gap:54px}.pets p{display:flex;gap:16px;align-items:flex-end}.pets img{height:auto;zoom:.56}
.tri{position:absolute;right:60px;top:170px;display:flex;gap:20px}.tri div{width:282px;text-align:center;font-weight:700;font-size:26px;color:#c9a24a}.tri img{display:block;width:282px;height:610px;object-fit:cover;object-position:top;border:7px solid #3a3050;border-radius:30px;margin-bottom:18px;box-shadow:0 20px 50px rgba(0,0,0,.6)}.boxes.tiny .box{width:176px;height:112px;padding:14px 20px}.boxes.tiny .box b{font-size:46px}.boxes.tiny .box span{font-size:21px}.boxes.tiny{bottom:50px;gap:14px}.left.nar{width:590px;top:164px}.left.nar h1{font-size:80px;margin-top:16px}.left.nar .sub{font-size:28px;margin-top:20px}
.sides{position:absolute;left:82px;bottom:186px;width:568px;display:flex;flex-wrap:wrap;gap:10px 0;justify-content:space-between;align-items:flex-start}.sides div{width:112px;text-align:center;font-size:14px;line-height:1.25;color:#b8b0c4;word-break:keep-all;letter-spacing:-.04em}.sides img{display:block;margin:0 auto 5px;width:104px;height:84px;object-fit:contain;object-position:bottom}
.url{position:absolute;left:90px;bottom:80px;font:700 34px 'DejaVu Sans Mono',monospace;color:#c9a24a}
"""
    def page(no, body):
        return f"<!doctype html><meta charset=utf-8><style>{CSS}</style><div class=stars></div><div class=brand><b>어둠 <em>퇴마</em>록</b><span>DARK EXORCISM</span></div><div class=no>0{no} / 06</div>{body}"
    grid = lambda items, h: "<div class=grid>" + "".join(f"<div><img class=px src='{m['img']}' style='max-height:{h}px'>{m['n']}</div>" for m in items) + "</div>"
    BGM = len(json.loads((ROOT / 'audio/bgm/bgm.json').read_text(encoding='utf8'))['tracks'])
    cards = [
      f"<div class=left><div class=kick>자동 전투 · 레벨업 카드 · 19세기 고딕 호러</div><h1>가스등이 꺼지면<br><em>괴물</em>이 몰려온다</h1><div class=sub>설치 없이 휴대폰·PC 브라우저에서<br>안개 낀 런던 골목부터 백작의 성까지</div></div><div class=pill>1~3막 무료 체험</div><div class=heroes>{''.join(f"<img class=px src='{h}'>" for h in spr['heroes'])}</div><div class=phone><img src='{b64(D/'shot_combat.png')}'></div>",
      f"<div class=left><div class=kick>교수 · 의사 · 사냥꾼 · 묘지기 · 사진사 · 곡예사</div><h1>밤을 건너는<br><em>퇴마사 여섯</em></h1><div class=sub>저마다 다른 무기와 두 갈래의 길<br>그 끝에서 19세기의 실존 인물을 만납니다</div></div><div class='boxes low'><div class=box><b>{spr['cnt']['job']}</b><span>퇴마사</span></div><div class=box><b>{spr['cnt']['tier']}</b><span>전직</span></div><div class=box><b>{spr['cnt']['weapon']}</b><span>무기</span></div></div>" + grid(spr['four'], 190).replace('class=grid', 'class="grid four"'),
      f"<div class=left><div class=kick>열 개의 막 · 문학과 민담의 괴물</div><h1>런던 골목에서<br><em>백작의 성</em>까지</h1><div class=sub>하이드 씨, 흡혈 귀부인, 바다뱀, 앙쿠 …<br>엘리트부터 보스까지 새로 그린 강적 마흔<br>보스는 싸우다 모습과 기술이 바뀝니다</div></div><div class='boxes nar'><div class=box><b>10</b><span>막 · 막 보스</span></div><div class=box><b>{spr['cnt']['mon']}</b><span>괴물</span></div><div class=box><b>40</b><span>이름난 강적</span></div></div>" + grid(spr['mon'] + spr['mid'] + spr['elite'], 112).replace('class=grid', 'class="grid all"'),
      f"<div class='left nar'><div class=kick>한밤의 사건 · 곁가지 막</div><h1>문 너머의<br><em>곁가지 막</em></h1><div class=sub>막이 끝날 때마다 열리는 1분짜리 방 열 개<br>방마다 그 방만의 보스가 기다립니다</div></div><div class=sides>{''.join(f"<div><img class=px src='{m['img']}'>{m['n']}</div>" for m in spr['side'])}</div><div class='boxes tiny'><div class=box><b>{spr['cnt']['hid']}</b><span>곁가지 막</span></div><div class=box><b>{spr['cnt']['ev']}</b><span>한밤의 사건</span></div><div class=box><b>{BGM}</b><span>배경음</span></div></div><div class=tri>{''.join(f"<div><img src='{b64(D / f'shot_{k}.png')}'>{n}</div>" for k, n in (('rift', '빙하의 틈'), ('reef', '종 없는 암초'), ('castle', '무너지는 성')))}</div>",
      f"<div class=left><div class=kick>별자리의 가호 · 타로 카드</div><h1>고를 때마다<br><em>다른 판</em>이 된다</h1><div class=sub>레벨이 오를 때마다 셋 중 하나<br>무기를 진화시키고, 펫과 함께 자라세요</div></div><div class=pets>{''.join('<p>' + ''.join(f"<img class=px src='{i}'>" for i in row) + '</p>' for row in spr['pets'][:2])}</div><div class='boxes low'><div class=box><b>12</b><span>별자리의 가호</span></div><div class=box><b>11</b><span>타로 카드</span></div><div class=box><b>{spr['cnt']['task']}</b><span>과업</span></div></div><div class=phone><img src='{b64(D/'shot_levelup.png')}'></div>",
      f"<div class=left><div class=kick>저작권이 끝난 19세기 문학에서</div><h1>옛 괴담을<br><em>수첩</em>에 적다</h1><div class=list><b>『드라큘라』 『카르밀라』 『프랑켄슈타인』</b><br><b>『지킬 박사와 하이드 씨』 「신호수」 「오를라」</b><br>고골과 안데르센의 이야기, 유령선 전설과 민담까지<br>괴물마다 출처를 게임 속 도감에 적었습니다<br>홈 화면에 추가하면 앱처럼 · 새 판은 알림으로</div></div><div class=url>marcus30712.github.io/Dark-Exorcism-Game</div><div class=phone><img src='{b64(D/'shot_title.png')}'></div>",
    ]
    c2 = br.new_context(viewport={'width': 1620, 'height': 1000}); pg = c2.new_page()
    for i, body in enumerate(cards, 1):
        pg.set_content(page(i, body)); pg.wait_for_timeout(300); pg.screenshot(path=str(IMG / f'card-0{i}-{VER}.png'))
    br.close()
for f in IMG.glob('card-0*-v*.png'):
    if not f.name.endswith(f'-{VER}.png'): f.unlink()   # 옛 판의 카드는 지운다
rd = ROOT / 'README.md'; t = rd.read_text(encoding='utf8'); t2 = re.sub(r'(docs/img/card-0\d)-v[\w.]+\.png', lambda m: f'{m.group(1)}-{VER}.png', t)
if t2 != t: rd.write_text(t2, encoding='utf8')
print('cards', VER, '오류', errs[:2]); sys.exit(1 if errs else 0)
