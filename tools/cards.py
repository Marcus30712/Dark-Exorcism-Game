"""README 카드 뉴스(docs/img/card-01~05-<판>.png, 1620×1000) 만들기 — 조선퇴마록 tools/cards.py와 같은 형식.

1) 빌드된 index.html을 휴대폰 크기(390×844, 2배)로 열어 실제 게임 화면 세 장(시작 화면 · 2막 보스전 · 레벨업 창)을 찍고
2) 게임의 그림(교수의 전직 모습, 막 보스·중간 보스)을 뽑아 3) 카드 다섯 장을 HTML로 그려 찍는다.
카드의 숫자(막 10 · 괴물 68 · 강적 40 · 별자리 12 · 타로 11)는 글에 적혀 있으니 게임이 바뀌면 함께 고친다. 퇴마사·전직·무기·과업 수는 게임에서 센다(v0.16).
  python3 tools/cards.py      # 1분 남짓. README의 그림 주소도 지금 판 번호로 바꾼다
글꼴은 이 컴퓨터의 Noto Sans CJK KR · Noto Serif CJK KR.
"""
import pathlib, base64, sys, re, tempfile
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; D = pathlib.Path(tempfile.mkdtemp()); IMG = ROOT / 'docs' / 'img'; IMG.mkdir(parents=True, exist_ok=True)
VER = re.search(r"^const GAME_VER = '(v[\w.]+)'", (ROOT / 'src/js/05_meta_save.js').read_text(encoding='utf8'), re.M).group(1)
b64 = lambda p: 'data:image/png;base64,' + base64.b64encode(pathlib.Path(p).read_bytes()).decode()
with sync_playwright() as p:
    br = p.chromium.launch(); errs = []
    ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(ROOT.as_uri() + '/index.html'); pg.wait_for_timeout(1500)
    pg.screenshot(path=str(D / 'shot_title.png'))
    pg.add_style_tag(content='.achv,#toast{display:none!important}')
    # 전투 장면: 2막 보스 「세 개의 이름」
    pg.evaluate("""()=>{meta.set.story=false;newGame('professor',null,0,'normal','normal',7);G.queue.length=0;show(null);G.stage=1;G.P.hp=G.P.maxHp=1e9;
      for(const k of ['umbrella','raven','telegram','revolver'])if(WD[k]&&!G.weapons.find(w=>w.id===k))try{addWeapon(k);}catch(e){}
      for(let i=0;i<60*14;i++){update(1/60);if(modal){show(null);G.queue.length=0;}}
      G.P.xp=0;G.P.next=1e12;G.queue.length=0;show(null);spawnBoss('gumiho',false);const e=G.boss;e.x=G.P.x+50;e.y=G.P.y-90;e.hp=e.maxHp*0.62;e.ults=[];e.act='threeNames';BSK.threeNames.start(e);
      // v0.16 전투 장면이 휑하지 않게: 교수를 둘러싼 2막 괴물들과 떨어진 경험 구슬
      for(let i=0;i<34;i++){const a=i*2.4,r=48+i*4.2,m=spawnEnemy(STAGES[1].early[i%2],G.P.x+Math.cos(a)*r,G.P.y+30+Math.sin(a)*r*1.15);if(m){m.hp=m.maxHp=90;}}
      for(const w of G.weapons){w.lv=5;w.t=0.35;}for(const k of ['tome','greatcoat','compass'])G.passives[k]=2;recompute();refreshSlots();stageToast();document.querySelector('#toast').innerHTML='';}""")
    pg.wait_for_timeout(700); pg.screenshot(path=str(D / 'shot_combat.png'))
    # 레벨업 창
    pg.evaluate("()=>{G.queue.length=0;G.P.next=50;gainXp(60);}"); pg.wait_for_timeout(900)
    print('modal', pg.evaluate("modal")); pg.screenshot(path=str(D / 'shot_levelup.png'))
    # 그림: 교수(전직 모습들)와 괴물
    spr = pg.evaluate("""()=>{const out={};const up=(cv,s)=>{const c=document.createElement('canvas');c.width=cv.width*s;c.height=cv.height*s;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(cv,0,0,c.width,c.height);return c.toDataURL();};
      const C=CHARS.professor;out.prof=up(charSpr(C.look).n||charSpr(C.look),20);
      out.tiers=[];for(const br of C.branches){for(const t of (br.tiers||br.adv||[]).slice(0,5)){try{const s=charSpr(t.look);out.tiers.push({n:t.name,img:up(s.n||s,10)});}catch(e){}}}
      out.mon=[];for(const st of STAGES){for(const id of [st.boss]){out.mon.push({n:EN[id].n,img:up(ESPR[id].n,8)});}}
      out.mid=STAGES.map(st=>({n:EN[st.mid].n,img:up(ESPR[st.mid].n,7)}));
      // v0.16 퇴마사 넷: 기본 차림 줄, 두 갈래의 마지막 전직 줄
      const all=Object.values(CHARS);out.four=[];for(const f of [c=>[c.name,c.look],c=>[c.branches[0].tiers[4].name,c.branches[0].tiers[4].look],c=>[c.branches[1].tiers[4].name,c.branches[1].tiers[4].look]])for(const c of all){const [n,l]=f(c);out.four.push({n,img:up(charSpr(l).n,10)});}
      out.heroes=all.map(c=>up(charSpr(c.look).n,14));
      out.cnt={job:all.length,tier:all.flatMap(c=>c.branches.flatMap(b=>b.tiers)).length,weapon:Object.keys(WD).filter(k=>WD[k].type==='w'&&!WD[k].fuse).length,task:TASKS.length};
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
.heroes{position:absolute;left:455px;bottom:70px;display:flex;gap:10px;align-items:flex-end}.heroes img{height:158px}
.grid.four{width:640px;grid-template-columns:repeat(4,1fr);gap:22px 14px;top:135px}.grid.four div{width:150px;font-size:20px}.grid.four img{max-width:150px}
.list{margin-top:30px;font-size:31px;line-height:1.75;color:#b8b0c4;font-weight:300}.list b{color:#e8dfc8;font-weight:700}
.url{position:absolute;left:90px;bottom:80px;font:700 34px 'DejaVu Sans Mono',monospace;color:#c9a24a}
"""
    def page(no, body):
        return f"<!doctype html><meta charset=utf-8><style>{CSS}</style><div class=stars></div><div class=brand><b>어둠 <em>퇴마</em>록</b><span>DARK EXORCISM</span></div><div class=no>0{no} / 05</div>{body}"
    grid = lambda items, h: "<div class=grid>" + "".join(f"<div><img class=px src='{m['img']}' style='max-height:{h}px'>{m['n']}</div>" for m in items) + "</div>"
    cards = [
      f"<div class=left><div class=kick>자동 전투 · 레벨업 카드 · 19세기 고딕 호러</div><h1>가스등이 꺼지면<br><em>괴물</em>이 몰려온다</h1><div class=sub>설치 없이 휴대폰·PC 브라우저에서<br>안개 낀 런던 골목부터 백작의 성까지</div></div><div class=pill>무료 · 한국어</div><div class=heroes>{''.join(f"<img class=px src='{h}'>" for h in spr['heroes'])}</div><div class=phone><img src='{b64(D/'shot_combat.png')}'></div>",
      f"<div class=left><div class=kick>교수 · 의사 · 사냥꾼 · 묘지기</div><h1>밤을 건너는<br><em>퇴마사 넷</em></h1><div class=sub>저마다 다른 무기와 두 갈래의 길<br>교수로 시작해 3·5·7막에서 새 퇴마사를 엽니다</div></div><div class=boxes><div class=box><b>{spr['cnt']['job']}</b><span>퇴마사</span></div><div class=box><b>{spr['cnt']['tier']}</b><span>전직</span></div><div class=box><b>{spr['cnt']['weapon']}</b><span>무기</span></div></div>" + grid(spr['four'], 190).replace('class=grid', 'class="grid four"'),
      f"<div class=left><div class=kick>열 개의 막 · 문학과 민담의 괴물</div><h1>런던 골목에서<br><em>백작의 성</em>까지</h1><div class=sub>하이드 씨, 흡혈 귀부인, 바다뱀, 앙쿠 …<br>강적 마흔 종이 저마다 다른 공격을 씁니다</div></div><div class=boxes><div class=box><b>10</b><span>막 · 막 보스</span></div><div class=box><b>68</b><span>괴물</span></div><div class=box><b>40</b><span>강적 고유 공격</span></div></div>" + grid(spr['mon'] + spr['mid'][:5], 112),
      f"<div class=left><div class=kick>별자리의 가호 · 타로 카드</div><h1>고를 때마다<br><em>다른 판</em>이 된다</h1><div class=sub>레벨이 오를 때마다 셋 중 하나<br>무기를 키우고, 유물과 맞춰 진화시키세요</div></div><div class=boxes><div class=box><b>12</b><span>별자리의 가호</span></div><div class=box><b>11</b><span>타로 카드</span></div><div class=box><b>{spr['cnt']['task']}</b><span>과업</span></div></div><div class=phone><img src='{b64(D/'shot_levelup.png')}'></div>",
      f"<div class=left><div class=kick>저작권이 끝난 19세기 문학에서</div><h1>옛 괴담을<br><em>수첩</em>에 적다</h1><div class=list><b>『드라큘라』 『카르밀라』 『프랑켄슈타인』</b><br><b>『지킬 박사와 하이드 씨』</b> · 포의 단편 · 유럽 민담<br>괴물마다 출처를 게임 속 도감에 적었습니다<br>홈 화면에 추가하면 앱처럼 · 새 판은 알림으로</div></div><div class=url>marcus30712.github.io/Dark-Exorcism-Game</div><div class=phone><img src='{b64(D/'shot_title.png')}'></div>",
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
