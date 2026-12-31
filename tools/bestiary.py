#!/usr/bin/env python3
"""괴물 도감 책자(PDF, 한국어 · 영어)를 게임에서 만든다(v0.84).
  python3 tools/bestiary.py <@fontsource가 깔린 node_modules> [쪽마다 그림을 볼 폴더]      # 3분쯤
  → docs/assets/bestiary/dark-exorcism-bestiary-ko.pdf · -en.pdf   (Playwright, Pillow, img2pdf, pikepdf. pyoxipng가 있으면 파일이 넷에 하나쯤 작아진다: 점은 그대로)
글꼴: npm i @fontsource/song-myung @fontsource/gowun-dodum @fontsource/im-fell-english @fontsource/eb-garamond (npm --prefix <폴더>)

이름 · 설명 · 성나면 · 출처 · 등급 · 만나는 곳은 지금 빌드된 index.html의 괴물 도감에서 읽고, 괴물의 그림도 도감 카드의 그리기(dgPaint, 10c1)를 그대로 부른다
→ 괴물을 더하거나 글을 고치면 이 도구만 다시 돌리면 된다. 차례는 도감과 같다(막마다 일반 → 엘리트 → 중간 보스 → 막 보스 → 그 막 뒤의 곁가지 보스).
v0.66의 첫 책자(괴물 68, 레포 밖에서 만듦)와 같은 꼴이다. 막의 풍경 열한 장과 표지 · 끝쪽의 그림은 그 책자에서 줄이기 전의 색 그대로 뽑아 둔 것이다(tools/scenes/bestiary).
쪽은 1080×1350점 한 장의 그림이다(540×675pt). 차례와 막 머리의 이름을 누르면 그 쪽으로 간다.
"""
import base64, io, pathlib, re, sys, tempfile
import img2pdf, pikepdf
from PIL import Image
from playwright.sync_api import sync_playwright
try: import oxipng
except ImportError: oxipng = None

ROOT = pathlib.Path(__file__).resolve().parent.parent
ART, OUT = ROOT / 'tools/scenes/bestiary', ROOT / 'docs/assets/bestiary'
VER = re.search(r"^const GAME_VER = '(v[\w.]+)'", (ROOT / 'src/js/05_meta_save.js').read_text(encoding='utf8'), re.M).group(1)
W, H = 1080, 1350
uri = lambda b: 'data:image/png;base64,' + base64.b64encode(b).decode()
art = lambda n: uri((ART / f'{n}.png').read_bytes())
FONTS = ('song-myung', 'gowun-dodum', 'im-fell-english', 'eb-garamond')
TXT = {
  'ko': {'file': 'dark-exorcism-bestiary-ko.pdf', 'title': '어둠 퇴마록 괴물 도감', 'name': '어둠 <em>퇴마</em>록', 'book': '괴물 도감', 'toc': '차례', 'n': '괴물 {n}마리', 'k': '{n}마리', 'rage': '성나면', 'src': '출처: ',
         'end': '괴물 이름과 유래는 저작권이 끝난 19세기 문학과 유럽 민담을 따랐고(괴물마다 출처 표기), 일부는 게임에서 지었습니다. 게임 속 행동은 놀이에 맞게 지어냈습니다.', 'from': '{v} 괴물 도감을 옮겼습니다.'},
  'en': {'file': 'dark-exorcism-bestiary-en.pdf', 'title': 'Dark Exorcism Bestiary', 'name': 'Dark <em>Exorcism</em>', 'book': 'Bestiary', 'toc': 'Contents', 'n': '{n} monsters', 'k': '{n}', 'rage': 'Enraged', 'src': 'Source: ',
         'end': 'The names and origins of the monsters follow nineteenth-century literature in the public domain and the folklore of Europe (sources are given for each); a few were invented for this game. How they behave here was made up for play.', 'from': 'From the {v} bestiary.'}}

CSS = """
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;position:relative;color:#e9e1cf;font-family:'Gowun Dodum',sans-serif;word-break:keep-all;overflow-wrap:break-word;-webkit-font-smoothing:antialiased}
html[lang=en] body{font-family:'EB Garamond',serif}
.d{font-family:'Song Myung',serif;font-weight:400}html[lang=en] .d{font-family:'IM Fell English',serif}
em{font-style:normal;color:#ea4a4f}
.pic{position:absolute;left:0;top:0;width:1080px;display:block;image-rendering:pixelated}
.top{position:absolute;left:58px;right:58px;top:48px;display:flex;justify-content:space-between;align-items:baseline;text-shadow:0 0 16px rgba(5,5,15,.95),0 0 7px rgba(5,5,15,.9),0 3px 4px rgba(5,5,15,.9)}
.top b{font-weight:400;font-size:42px;color:#f1e9d6}.top span{font-size:34px;color:#f2e3b4}
.blk{position:absolute;left:60px;right:56px;bottom:52px}
.who{display:flex;align-items:center;gap:26px}.who img,.li img{image-rendering:pixelated;filter:drop-shadow(0 2px 5px rgba(4,4,12,.7))}
.who img{width:78px;height:78px}.who b{display:block;font-weight:400;font-size:41px;line-height:1.16;color:#f2e3b4;text-shadow:0 2px 6px rgba(4,4,12,.7)}.who small{font-size:31px;line-height:1.25;color:#b9b3c4}
h1{font-weight:400;font-size:116px;line-height:1.12;margin:12px 0 26px;color:#f1e9d6;white-space:nowrap;width:max-content;text-shadow:0 4px 0 rgba(4,4,12,.55)}
html[lang=en] h1{font-size:112px;line-height:1.1;margin:8px 0 24px}
.ds,.rg{text-wrap:pretty}.sr{text-wrap:balance}.ds{font-size:40px;line-height:58px}html[lang=en] .ds{font-size:42px;line-height:54px}
.rg{font-size:36px;line-height:50px;margin-top:14px;color:#f3b48e}.rg i{font-style:normal;color:#f0605a}html[lang=en] .rg{font-size:38px;line-height:46px}
.sr{font-size:29px;line-height:40px;margin-top:16px;color:#8f8ba0}html[lang=en] .sr{font-size:32px;line-height:39px}
.sub{font-size:46px;color:#f2e3b4;line-height:1.2;text-shadow:0 2px 6px rgba(4,4,12,.7)}
.act h1,html[lang=en] .act h1{margin:4px 0 30px}.act h1{font-size:108px}
.cols{display:grid;grid-auto-flow:column;grid-template-columns:1fr 1fr;column-gap:26px}
.li{display:flex;align-items:center;gap:20px;height:50px;font-size:37px;line-height:1.1;white-space:nowrap;color:#e2dac9}.li img{width:39px;height:39px;flex:none}html[lang=en] .li{font-size:39px}
.cov{position:absolute;left:0;right:0;top:948px;text-align:center}.cov h1,html[lang=en] .cov h1{margin:0 auto}.cov h1{font-size:172px;line-height:1.1;text-shadow:0 6px 0 rgba(4,4,12,.6)}html[lang=en] .cov h1{font-size:150px;line-height:1.18}
.cov b{display:block;font-weight:400;font-size:84px;line-height:1.2;color:#f2e3b4;margin-top:12px}.cov p{font-size:35px;color:#a7a1b3;margin-top:22px}html[lang=en] .cov p{font-size:39px;margin-top:16px}
.toc{position:absolute;left:60px;right:60px;top:36px}.toc h2{font-weight:400;font-size:92px;line-height:1.12;color:#f1e9d6}html[lang=en] .toc h2{font-size:86px}
.toc .kd{display:flex;justify-content:space-between;margin:14px 0 20px}.toc .kd div{display:flex;gap:13px;align-items:center}.toc .kd img{width:52px;height:52px;image-rendering:pixelated}.toc .kd b{display:block;font-weight:400;font-size:30px;line-height:1.16;color:#f2e3b4;white-space:nowrap}.toc .kd small{display:block;font-size:25px;line-height:1.16;color:#8f8ba0}html[lang=en] .toc .kd b{font-size:30px}html[lang=en] .toc .kd small{font-size:27px}
.row{display:flex;align-items:center;height:107px;border-bottom:3px solid #262338;gap:30px}.row img{width:228px;height:93px;image-rendering:pixelated}.row div{flex:1}.row small{display:block;font-size:26px;line-height:1.25;color:#c9a24a}.row b{display:block;font-weight:400;font-size:46px;line-height:1.16;color:#ece4d1}html[lang=en] .row small{font-size:29px}html[lang=en] .row b{font-size:48px}.row i{font-style:normal;font-size:44px;color:#cfc7d6}html[lang=en] .row i{font-family:'EB Garamond',serif;font-variant-numeric:lining-nums}
.pic.fade{-webkit-mask-image:linear-gradient(#000 calc(100% - 36px),transparent);mask-image:linear-gradient(#000 calc(100% - 36px),transparent)}
.fin{position:absolute;left:60px;right:60px;top:944px}.fin h1,html[lang=en] .fin h1{margin:0 0 24px}.fin h1{font-size:104px}html[lang=en] .fin h1{font-size:94px}.fin p{font-size:38px;line-height:52px;color:#ddd5c4}html[lang=en] .fin p{font-size:39px;line-height:48px}.fin small{display:block;font-size:30px;color:#8f8ba0;margin-top:22px}html[lang=en] .fin small{font-size:32px;margin-top:16px}
"""

# 게임에서 읽을 것: 막(이름 · 글이 놓이는 바탕 · 괴물의 차례)과 괴물마다의 글
READ = """async bg=>{fullOn=()=>true;for(const k in bg)DOGAM_BG[k][1]=bg[k];for(const id of dgAll())meta.seen[id]={k:1};await dgReady();
  const T=s=>{const d=document.createElement('div');d.innerHTML=s;return d.textContent},
  mon={};for(const id of dgAll()){const e=EN[id];mon[id]={n:T(e.n),d:T(e.d),c:e.c,cat:dgCat(e.c),at:dgWhere(id),rage:ELITE_RAGE[id]?T(ELITE_RAGE[id].d):'',src:T(e.src)}}
  return {acts:STAGES.map((s,i)=>({sub:s.sub,name:s.name,sink:DOGAM_BG[i+1][0],ids:dogamOf(i+1)})),mon,moon:Object.fromEntries(['n','e','m','b','s'].map(c=>[c,dgMoon(c)])),cat:Object.fromEntries(['n','e','m','b','s'].map(c=>[c,dgCat(c)])),sink:DOGAM_BG['10'][0]}}"""
PAINT = """([id,h,top])=>{const c=dgCv(%d,h),x=c.getContext('2d'),q=dgCv(%d,h-top),R=h/6;if(!dgPaint(q,id,true))throw Error('배경을 못 읽음 '+id);x.imageSmoothingEnabled=false;x.drawImage(dgPic(dgKey(id)),0,DG_H-R,DG_W,R,0,0,c.width,h);x.drawImage(q,0,top);
  for(let j=0;j<34;j++){x.fillStyle=`rgba(5,5,15,${(.8*Math.pow(1-j/34,1.4)).toFixed(3)})`;x.fillRect(0,j*6,c.width,6)}return c.toDataURL()}""" % (W, W)
# 위의 서른네 줄은 머리글이 읽히게 어둡게 한다(도트 한 줄씩: 매끈한 그늘은 파일이 다섯에 하나쯤 커진다)
# 괴물 없이 풍경만(막 머리): dgPaint와 같은 자리에 놓고 아래 끝을 바탕으로 스며들게 한다
SCENE = """([k,h])=>{const c=dgCv(%d,h),x=c.getContext('2d'),R=h/6;x.imageSmoothingEnabled=false;x.drawImage(dgPic(String(k)),0,DG_H-R,DG_W,R,0,0,c.width,h);const v=parseInt(DOGAM_BG[k][0].slice(1),16);
  for(let j=0;j<15;j++){x.fillStyle=`rgba(${v>>16},${(v>>8)&255},${v&255},${Math.pow((j+1)/15,1.5).toFixed(3)})`;x.fillRect(0,h-(15-j)*6,c.width,6)}return c.toDataURL()}""" % W
FULL = 149 * 6  # 풍경 한 장의 높이(도트 한 칸이 6점)
HEAD = 78  # 머리글이 놓이는 높이: 괴물은 이 아래에만 선다
CUT = [(2, 50), (98, 51), (66, 27), (98, 39), (52, 33), (50, 67), (98, 17), (6, 37), (6, 51), (100, 59)]  # 차례의 작은 그림: 막의 풍경에서 오려 낸 자리(76×31칸)

def book(br, lang, nm, view):
    T = TXT[lang]; base = pathlib.Path(nm) / '@fontsource'
    game = br.new_context(locale='ko-KR' if lang == 'ko' else 'en-US', viewport={'width': 402, 'height': 874}, service_workers='block'); errs = []
    g = game.new_page(); g.on('pageerror', lambda e: errs.append(str(e)[:200])); g.route('**/fonts.g*/**', lambda r: r.abort()); g.goto((ROOT / 'index.html').as_uri()); g.wait_for_timeout(1200)
    D = g.evaluate(READ, {k: art(f'bg-{k}') for k in [*map(str, range(1, 11)), '4w']}); M, A = D['mon'], D['acts']; total = len(M)
    # 글꼴은 가짜 주소로 건네준다(여러 조각으로 나뉘어 있어 통째로 넣기에는 크다)
    c = br.new_context(viewport={'width': W, 'height': H}); head = {'Access-Control-Allow-Origin': '*'}
    c.route('https://font.local/**', lambda r: r.fulfill(status=200, headers=head, body=(base / r.request.url.split('font.local/')[1]).read_bytes()))
    face = ''.join(re.sub(r'url\(\./', f'url(https://font.local/{f}/', (base / f / 'index.css').read_text()) for f in FONTS)
    p = c.new_page(); p.set_content(f"<!doctype html><html lang={lang}><meta charset=utf-8><style>{face}{CSS}</style><body></body></html>")
    pages, links = [], []  # links: (몇 쪽에서, 네모, 몇 쪽으로)
    def put(body, sink):
        p.evaluate("""async ([b,s])=>{document.body.style.background=s;document.body.innerHTML=b;await document.fonts.ready;await Promise.all([...document.images].map(i=>i.complete||new Promise(f=>i.onload=i.onerror=f)));
          // 설명은 되도록 글월이 끝나는 곳에서, 출처는 가운뎃점에서 줄을 바꾼다(줄 수가 늘지 않을 때만)
          for(const [q,re,to] of [['.ds',/([.!?][”"’)]?) (?=\\S)/g,'$1<br>'],['.sr',/ · /g,'<br>']])for(const d of document.querySelectorAll(q)){const lh=parseFloat(getComputedStyle(d).lineHeight),n=()=>Math.round(d.offsetHeight/lh),t=d.innerHTML,n0=n();if(n0<2)continue;
            const cut=[...t.matchAll(re)],one=cut.map(m=>[t.slice(0,m.index)+m[0].replace(re,to)+t.slice(m.index+m[0].length),Math.abs(m.index*2-t.length)]).sort((a,c)=>a[1]-c[1]).map(a=>a[0]);let ok=false;for(const u of [t.replace(re,to),...one]){if(u===t)continue;d.innerHTML=u;if(n()<=n0){ok=true;break}}if(!ok)d.innerHTML=t}
          for(const h of document.querySelectorAll('h1,.li,.row b')){let z=parseFloat(getComputedStyle(h).fontSize),room=h.matches('h1')?document.body.clientWidth-116:h.clientWidth;while(h.scrollWidth>room&&z>20)h.style.fontSize=(z-=1)+'px'}}""", [body, sink]); p.wait_for_timeout(40)
        over = p.evaluate("()=>{const b=document.querySelector('.blk,.fin,.toc,.cov'),r=b.getBoundingClientRect();return r.bottom>innerHeight-20||r.top<0||[...document.querySelectorAll('h1,.li,.row b,.kd')].some(e=>e.getBoundingClientRect().right>innerWidth-20)}")
        if over: raise SystemExit(f'{lang} {len(pages) + 1}쪽: 글이 쪽을 넘칩니다')
    def snap():
        im = Image.open(io.BytesIO(p.screenshot())).convert('RGB'); b = io.BytesIO(); im.save(b, 'PNG', optimize=not oxipng); pages.append(oxipng.optimize_from_memory(b.getvalue(), level=2) if oxipng else b.getvalue())
        if view: im.save(pathlib.Path(view) / f'{lang}-{len(pages):02d}.png')
    def link(sel, to):
        for r, t in zip(p.evaluate("q=>[...document.querySelectorAll(q)].map(e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]})", sel), to): links.append((len(pages), r, t))
    # 쪽 번호를 먼저 정한다: 표지 1 · 차례 2 · 막 머리와 그 막의 괴물들
    n = 3; first, at = [], {}
    for a in A:
        first.append(n); n += 1
        for i in a['ids']: at[i] = n; n += 1
    put(f"<img class='pic fade' src='{art('cover')}'><div class=cov><h1 class=d>{T['name']}</h1><b class=d>{T['book']}</b><p>{T['n'].format(n=total)}</p></div>", '#0b0714'); snap()
    kinds = ''.join(f"<div><img src='{D['moon'][k]}'><span><b class=d>{D['cat'][k]}</b><small>{T['k'].format(n=sum(m['c'] == k for m in M.values()))}</small></span></div>" for k in 'nembs')
    strip = lambda k: g.evaluate("([k,x0,y0])=>{const c=dgCv(228,93),x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(dgPic(String(k)),x0,y0,76,31,0,0,228,93);return c.toDataURL()}", [k, *CUT[k - 1]])
    put(f"<div class=toc><h2 class=d>{T['toc']}</h2><div class=kd>{kinds}</div>" + ''.join(f"<div class=row><img src='{strip(i + 1)}'><div><small>{a['sub']}</small><b class=d>{a['name']}</b></div><i class=d>{first[i]}</i></div>" for i, a in enumerate(A)) + '</div>', '#0e0d1a'); snap(); link('.row', first)
    for i, a in enumerate(A):
        half = -(-len(a['ids']) // 2); body = f"<div class='blk act'><div class='sub d'>{a['sub']}</div><h1 class=d>{a['name']}</h1><div class=cols style='grid-template-rows:repeat({half},50px)'>{''.join(f'''<div class=li><img src='{D['moon'][M[q]['c']]}'>{M[q]['n']}</div>''' for q in a['ids'])}</div></div>"
        put(body, a['sink']); top = p.evaluate("document.querySelector('.blk').getBoundingClientRect().top"); h = min(FULL, round((top + 40) / 6) * 6)
        put(f"<img class=pic src='{g.evaluate(SCENE, [i + 1, h])}'>" + body, a['sink']); snap(); link('.li', [at[q] for q in a['ids']])
        for q in a['ids']:
            m = M[q]; body = f"<div class=blk><div class=who><img src='{D['moon'][m['c']]}'><div><b class=d>{m['cat']}</b><small>{m['at']}</small></div></div><h1 class=d>{m['n']}</h1><p class=ds>{m['d']}</p>" + (f"<p class=rg><i>{T['rage']}:</i> {m['rage']}</p>" if m['rage'] else '') + f"<p class=sr>{T['src']}{m['src']}</p></div>"
            sink = '#0d0717' if q == 'twins' else a['sink']; put(body, sink); top = p.evaluate("document.querySelector('.blk').getBoundingClientRect().top"); h = min(FULL, round((top + 34) / 6) * 6)
            put(f"<img class=pic src='{g.evaluate(PAINT, [q, h, HEAD])}'><div class='top d'><b>{T['name']}</b><span>{T['book']}</span></div>" + body, sink); snap()
    put(f"<img class='pic fade' src='{art('end')}'><div class=fin><h1 class=d>{T['name']}</h1><p>{T['end']}</p><small>{T['from'].format(v=VER)}</small></div>", '#0e0d20'); snap()
    game.close(); c.close()
    if errs: raise SystemExit(f'오류 {errs[:3]}')
    if len(pages) != n: raise SystemExit(f'쪽 수가 다릅니다 {len(pages)} / {n}')
    # PDF로 묶는다: 그림은 다시 누르지 않고 그대로 넣고, 누르면 가는 자리를 단다
    raw = img2pdf.convert(pages, layout_fun=img2pdf.get_layout_fun((W / 2, H / 2)))
    pdf = pikepdf.open(io.BytesIO(raw)); s = .5
    for frm, (l, t, r, b), to in links:
        pg = pdf.pages[frm - 1]
        if '/Annots' not in pg: pg.Annots = pdf.make_indirect(pikepdf.Array())
        pg.Annots.append(pdf.make_indirect(pikepdf.Dictionary(Type=pikepdf.Name.Annot, Subtype=pikepdf.Name.Link, Rect=[l * s, (H - b) * s, r * s, (H - t) * s], Border=[0, 0, 0], Dest=[pdf.pages[to - 1].obj, pikepdf.Name.Fit])))
    with pdf.open_outline() as o:
        for i, a in enumerate(A): o.root.append(pikepdf.OutlineItem(f"{a['sub']} {a['name']}", first[i] - 1))
    with pdf.open_metadata() as m: m['dc:title'] = T['title']; m['dc:language'] = [lang]
    pdf.docinfo['/Title'] = T['title']; pdf.Root.Lang = lang
    OUT.mkdir(parents=True, exist_ok=True); pdf.save(OUT / T['file'], linearize=True, object_stream_mode=pikepdf.ObjectStreamMode.generate, compress_streams=True)
    print(f"{T['file']}: {len(pages)}쪽 · 괴물 {total} · 링크 {len(links)} · {(OUT / T['file']).stat().st_size / 1e6:.1f}MB")

if __name__ == '__main__':
    if len(sys.argv) < 2: raise SystemExit(__doc__)
    view = sys.argv[2] if len(sys.argv) > 2 else None
    if view: pathlib.Path(view).mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        br = pw.chromium.launch()
        for lang in ('ko', 'en'): book(br, lang, sys.argv[1], view)
        br.close()
