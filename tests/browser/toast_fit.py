"""v0.37 화면 가운데 큰 글씨가 좁은 휴대폰에서도 잘리지 않는지. python3 tests/browser/toast_fit.py <그림 폴더>"""
import pathlib, sys
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parents[2]; game = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else root / 'index.html'
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/toast_fit'); out.mkdir(parents=True, exist_ok=True); bad = []
JS = r"""()=>{window.requestAnimationFrame=()=>0;meta.set.story=false;newGame('professor',null,0,'normal','normal',3);G.queue.length=0;show(null);const o=[],box=document.querySelector('#toast');
 const chk=n=>{const e=box.lastElementChild,R=document.createRange();R.selectNodeContents(e);const r=[...R.getClientRects()],l=Math.min(...r.map(q=>q.left)),t=Math.max(...r.map(q=>q.right)),h=e.getBoundingClientRect().height;if(l<0||t>innerWidth)o.push(n+' '+Math.round(l)+'~'+Math.round(t));if(h>innerHeight*.24)o.push(n+' 너무 높음 '+Math.round(h));box.innerHTML='';};
 for(const k in SKY)for(const f of SKY[k].fx){box.innerHTML='';skyToast(SKY[k],f);chk('정령 '+f.n);}
 for(const k in ANOM){toastBig(_t('괴이 조사{p}',{p:_t(' · 새로 기록')}),ANOM[k].n+' — 실링 +120 · 경험치');chk('괴이 '+k);}
 for(const k in DKC){toastBig(_t('요정의 짐'),DKC[k].n+' · '+DKC[k].d);chk('짐 '+k);}
 for(const s of STAGES.slice(0,10)){const B=BOSS[s.boss];for(const P of [B,B.p2,B.p3])for(const u of P.ults||[]){toastUlt(EN[s.boss].n,u.n);chk('필살 '+u.n);}for(const id of [s.boss,s.mid]){toast(_t('중간 보스')+' · '+EN[id].n,'big red');chk(EN[id].n);}}
 for(const k in HID){toastBig(HID[k].n,HID[k].lost||_t('문밖으로 밀려났다'),2.2);chk('곁가지 막 '+k);toastBig(HID[k].win,_t('{p} · 체력 회복',{p:hidPrize(k)}),2.2);chk('곁가지 막 이김 '+k);}
 for(const h in HELPERS){toastBig(HELPERS[h].n||h,HELPERS[h].ride,1.5);chk('조력자 '+h);}
 return o;}"""
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h, lc in [(w, h, lc) for lc in ('ko-KR', 'en-US') for w, h in ((320, 568), (390, 760), (1280, 720))]:   # v0.45 두 언어로
        pg = b.new_page(locale=lc, viewport={"width": w, "height": h}, device_scale_factor=2); pg.goto(game.resolve().as_uri()); pg.wait_for_timeout(500)
        r = pg.evaluate(JS)
        if r: bad.append(f"{lc} {w}px {len(r)}개: " + ", ".join(r[:5]))
        if w == 390 and lc == 'ko-KR':
            pg.add_style_tag(content=".achv{display:none!important}"); pg.evaluate("()=>{G.skyGod={k:'usa',x:G.P.x+28,y:G.P.y+4,t:2.5};skyToast(SKY.usa,SKY.usa.fx[1]);render();}"); pg.wait_for_timeout(300); pg.screenshot(path=str(out / "안내.png"), clip={"x": 0, "y": 150, "width": 390, "height": 260})
    b.close()
print("FAIL toast_fit | " + " | ".join(bad) if bad else "PASS toast_fit"); sys.exit(1 if bad else 0)
