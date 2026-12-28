"""v0.77 곁가지 막의 화면.
  python3 tests/browser/side_rooms.py same <앞 판 html>   처음 세 방(열차 · 무도회 · 저택)을 같은 씨앗으로 돌린 그림이 앞 판과 한 점까지 같은가
"""
import sys, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]
SAME = """([k,at,sec])=>{fullOn=()=>true;meta.set.scale='big';meta.set.shake=false;resize();newGame('professor',null,0,'normal','normal',9);G.queue.length=0;show(null);G.stage=at;for(let i=0;i<2;i++)grantTier(1,null);G.queue.length=0;show(null);G.P.next=1e12;
  G.skyAt=G.anomAt=G.dkAt=G.traceAt=undefined;G.shrineN=2;G.eliteT=1e9;recompute();G.bossDone=true;G.st=120;HID[k].at=at;hidStart(k,()=>{});const out=[];
  for(let i=0;i<sec*60&&G.hid;i++){G.P.hp=G.P.maxHp;G.P.iframe=9;G.queue.length=0;if(modal)show(null);if(k==='train'){const w=G.hid.bridges.find(b=>!b.past);if(w)G.P.x+=Math.sign(w.gap-G.P.x)*Math.min(1,Math.abs(w.gap-G.P.x));}update(1/60);if(i%240===200){render();const d=buf.getContext('2d').getImageData(0,0,buf.width,buf.height).data;let h=5381;for(let j=0;j<d.length;j++)h=(h*33+d[j])>>>0;out.push(h);}}return [out,G.hid&&+G.hid.t.toFixed(3),G.enemies.length,buf.width,buf.height]}"""

def same(old):
    bad = 0
    with sync_playwright() as p:
        br = p.chromium.launch()
        for w, h in ((402, 874), (1280, 720)):
            R = []
            for f in (old, ROOT / 'index.html'):
                c = br.new_context(locale='ko-KR', viewport={'width': w, 'height': h}, service_workers='block')
                c.add_init_script("window.requestAnimationFrame=()=>0;{let t=0;performance.now=()=>(t+=.01);let s=7;Math.random=()=>((s=(s*16807)%2147483647)/2147483647)}")
                g = c.new_page(); g.route('**/fonts.g*/**', lambda r: r.abort()); g.goto(pathlib.Path(f).resolve().as_uri()); g.wait_for_timeout(700)
                R.append({k: g.evaluate(SAME, [k, at, sec]) for k, at, sec in (('train', 2, 22), ('ball', 5, 22), ('house', 8, 22))}); c.close()
            for k in R[0]:
                ok = R[0][k] == R[1][k]; bad += not ok
                print(f"{'같음' if ok else '다름'} {w}x{h} {k} 그림 {len(R[0][k][0])}장", '' if ok else (R[0][k], R[1][k]))
        br.close()
    print('PASS side_rooms same' if not bad else f'FAIL side_rooms same {bad}'); return bad

if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == 'same': sys.exit(1 if same(sys.argv[2]) else 0)
    print(__doc__)
