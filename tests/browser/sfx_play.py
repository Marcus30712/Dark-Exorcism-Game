#!/usr/bin/env python3
"""v0.58 효과음을 진짜 소리 장치로: 배경음과 함께 녹음해 크기를 잰다. 저장소를 작은 웹 서버로 연다.
  python3 tests/browser/sfx_play.py [녹음 둘 곳]
  1) 첫 터치 전에는 만들지도 내지도 않음 · 터치 뒤 배경 일꾼(Worker)이 만듦 · 일꾼을 막아도 소리가 남
  2) 처음(18초: 한 발씩이라 길게) / 가운데 / 막판(진화 무기 여섯, 괴물 70, 7초씩) 녹음: 넘침 없음(가장 큰 곳 0.95 이하), 처음에도 막판에도 묻히지 않고 배경음을 덮지도 않음
  3) 눌러 주는 장치가 작은 소리를 키우거나 줄이지 않음 · 효과음 크기 0과 음소거에서 정말 조용함
  4) v0.60 보스 싸움(기술 여섯 · 무기 다섯 · 펫 · 막 보스의 등장과 변신): 만들어 둘 백 가지쯤이 일꾼에게서 다 돌아옴, 넘침 없음, 배경음이 묻히지 않음, 보스와 기술과 경고의 소리가 정말 남
  5) v0.61 창과 단추: 손가락으로 누르면 톡, 카드를 고르면 톡 대신 「고름」, 레벨업 · 상자 소리가 창 위로 나고 배경음을 덮지 않음, 막이 바뀌면 음이 있는 소리가 새 조로 바뀜"""
import sys, pathlib, threading, functools, http.server, socketserver, base64
import numpy as np
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
if out: out.mkdir(parents=True, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(ROOT))); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = f'http://127.0.0.1:{srv.server_address[1]}/index.html'
fails, errs = [], []
def ok(c, m):
    if not c: fails.append(m)
# 사람 귀의 무게 + 휴대폰 스피커(330Hz 아래가 안 나옴)로 0.05초마다 느끼는 크기
def feel(x, sr):
    n = 1 << int(np.ceil(np.log2(len(x) + sr // 10))); F = np.fft.rfftfreq(n, 1 / sr); f2 = F ** 2 + 1e-9
    a = 1.2589 * (12194 ** 2 * f2 ** 2) / ((f2 + 20.6 ** 2) * np.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2)); hp = 1 / np.sqrt(1 + (330 / np.maximum(F, 1)) ** 8)
    y = np.fft.irfft(np.fft.rfft(x, n) * a * hp, n)[:len(x)]; w = int(.05 * sr); return 10 * np.log10(np.convolve(y ** 2, np.ones(w) / w, 'valid')[::w] + 1e-12)
REC = """async sec=>{const mk=n=>{const p=AC.createScriptProcessor(4096,2,1),o=[];p.onaudioprocess=e=>{const L=e.inputBuffer.getChannelData(0),R=e.inputBuffer.getChannelData(1),m=new Float32Array(L.length);for(let i=0;i<m.length;i++)m[i]=Math.abs(L[i])>Math.abs(R[i])?L[i]:R[i];o.push(m)};n.connect(p);p.connect(AC.destination);return [p,o,n]};
 const A=mk(SX.out.post),B=mk(BGM.master);await new Promise(r=>setTimeout(r,sec*1000));const enc=o=>{const n=o.reduce((s,x)=>s+x.length,0),f=new Float32Array(n);let i=0;for(const x of o){f.set(x,i);i+=x.length}const u=new Uint8Array(f.buffer);let s='';for(let k=0;k<u.length;k+=32768)s+=String.fromCharCode.apply(null,u.subarray(k,k+32768));return btoa(s)};
 for(const [p,,n] of [A,B]){n.disconnect(p);p.disconnect()}return [AC.sampleRate,enc(A[1]),enc(B[1])]}"""
SCENE = """([cid,ids,lv,evo,foes,st])=>{meta.set.story=false;meta.set.nums=true;newGame(cid,null,0,'normal','normal',7);G.queue.length=0;show(null);G.stage=st;G.weapons.length=0;for(const id of ids)addWeapon(id);for(const w of G.weapons){w.lv=lv;w.evo=evo}recompute();refreshSlots();G.P.hp=G.P.maxHp=1e9;
 clearInterval(window.K);window.K=setInterval(()=>{if(!G)return;Object.assign(G,{anomAt:1e9,midDone:true,st:30});G.P.next=1e12;G.P.hp=G.P.maxHp;if(modal){G.queue.length=0;show(null)}for(let i=0;G.enemies.length<foes&&i<foes;i++){const a=Math.random()*6.28,r=60+Math.random()*60,e=spawnEnemy(STAGES[st].early[i%2],G.P.x+Math.cos(a)*r,G.P.y+Math.sin(a)*r);if(!e)break;e.hp=e.maxHp=evo?160:30}},120)}"""
with sync_playwright() as p:
    br = p.chromium.launch(args=['--autoplay-policy=user-gesture-required'])
    def page(block=False):
        c = br.new_context(locale='ko-KR', viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, service_workers='block'); c.route('**/fonts.g*/**', lambda r: r.abort())
        if block: c.add_init_script("window.Worker=function(){throw new Error('막힘')}")
        g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); g.goto(URL); g.wait_for_timeout(900); return c, g
    # 막은 브라우저: 한 장면에 하나씩 만들어서라도 난다
    c, g = page(True); g.touchscreen.tap(195, 30); g.wait_for_timeout(400); g.evaluate(SCENE, ['professor', ['inkshot'], 1, False, 12, 0]); g.wait_for_timeout(2500)
    s = g.evaluate("()=>({w:SX.w,n:Object.keys(SX.buf).length,k:SX.last.inkshot>0})"); ok(s['w'] is None and s['n'] >= 6 and s['k'], f'일꾼을 막은 브라우저에서 소리가 없음 {s}'); c.close()
    c, g = page()
    s = g.evaluate("()=>({ac:!!AC,live:SX.live,n:Object.keys(SX.ask).length})"); ok(not s['live'] and s['n'] == 0, f'첫 터치 전인데 소리를 만듦 {s}')
    g.touchscreen.tap(195, 30); g.wait_for_timeout(1500)
    ok(g.evaluate("SX.live&&!!SX.w"), '터치 뒤 배경 일꾼이 서지 않음 ' + str(g.evaluate("[SX.live,String(SX.w),AC&&AC.state]")))
    gain = g.evaluate("""async()=>{const R=[];for(const v of [0.02,1.5]){const C=new OfflineAudioContext(1,24000,48000),o=sfxOut(C),b=C.createBuffer(1,24000,48000),d=b.getChannelData(0);for(let i=0;i<24000;i++)d[i]=Math.sin(i*0.13)*v;const s=C.createBufferSource();s.buffer=b;s.connect(o);s.start();const y=(await C.startRendering()).getChannelData(0);let m=0;for(let i=12000;i<24000;i++)m=Math.max(m,Math.abs(y[i]));R.push(m)}return [R[0]/0.02,R[1]]}""")
    ok(0.93 < gain[0] < 1.07, f'작은 소리가 {gain[0]:.2f}배로 나감'); ok(gain[1] < 0.6, f'아주 큰 소리가 눌리지 않음 {gain[1]:.2f}')
    T = {}
    for name, sc in (('처음', ['professor', ['inkshot'], 1, False, 14, 0]), ('가운데', ['doctor', ['scalpel', 'leech', 'revolver', 'handbell'], 3, False, 32, 3]),
                     ('막판', ['hunter', ['shotgun', 'hound', 'trap', 'gunstock', 'skyrocket', 'revolver'], 5, True, 70, 8])):
        g.evaluate(SCENE, sc); g.wait_for_timeout(3500); sr, a, b = g.evaluate(REC, 18 if name == '처음' else 7); a, b = (np.frombuffer(base64.b64decode(x), '<f4') for x in (a, b)); n = min(len(a), len(b)); a, b = a[:n], b[:n]
        peak = float(np.abs(a + b).max()); fa, fb = feel(a, sr), feel(b, sr); T[name] = (np.percentile(fa, 50), np.percentile(fa, 95), np.percentile(fb, 50), np.percentile(fb, 95), peak, g.evaluate("SX.play.filter(p=>!p.pick).length"), np.percentile(fa[fa > -60], 90) if (fa > -60).any() else -99, np.percentile(fa, 90))
        ok(n > sr * 5, f'{name}: 녹음이 짧음 {n / sr:.1f}초'); ok(peak <= 0.95, f'{name}: 넘침 {peak:.2f}'); ok(np.percentile(fb, 50) > -60, f'{name}: 배경음이 녹음되지 않음')
        if out:
            import wave
            with wave.open(str(out / f'{name}.wav'), 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(int(sr)); f.writeframes((np.clip(a + b, -1, 1) * 32767).astype('<i2').tobytes())
    # 소리가 난 순간의 센 곳(난 자리의 위쪽 10분의 1)은 배경음의 가운데보다 5dB 넘게 크다(여섯 번 재어 6.7~7.9). 막판의 센 곳도 배경음의 센 곳보다 6dB 넘게 크지 않다
    for name, t in T.items(): ok(t[6] > t[2] + 5, f'{name}: 무기 소리가 배경음에 묻힘 (난 순간 {t[6]:.1f} · 배경음 가운데 {t[2]:.1f})')
    # 처음에는 한 발씩이라 맞는 소리가 자리를 채운다: 온 시간의 위쪽 10분의 1이 배경음의 가운데보다 크다(여섯 번 재어 1.6~2.7, 맞는 소리를 없애면 −1.6~−2.5)
    t = T['처음']; ok(t[7] > t[2], f'처음: 맞는 소리가 들리지 않음 ({t[7]:.1f} · 배경음 가운데 {t[2]:.1f})')
    t = T['막판']; ok(t[1] < t[3] + 6 and t[0] < t[2] + 7, f'막판: 효과음이 배경음을 덮음 (센 곳 {t[1]:.1f} · {t[3]:.1f}, 가운데 {t[0]:.1f} · {t[2]:.1f})'); ok(t[5] <= 16, f'한꺼번에 {t[5]}개')
    # v0.60 보스 싸움. 난 소리를 이름으로 적는다. 센 곳의 차이는 곡의 어느 대목이 걸리느냐에 따라 1dB쯤 흔들린다(v0.60 여덟 번 5.6~7.3 · v0.61 여덟 번 5.8~7.6, 효과음은 둘 다 -22.5dB)
    g.evaluate(SCENE, ['gravedigger', ['spade', 'lantern', 'cofflid', 'revolver', 'raven', 'upheave', 'tombstone', 'hearse', 'diggers', 'tremor', 'sinkhole'], 4, False, 30, 2])
    g.evaluate("()=>{pickPet('tiger');G.pet.lv=6;G.ult={t:3};window.__n={};const s0=sfx;if(!window.__sp){window.__sp=1;sfx=(id,x,e,d,r)=>{const o=s0(id,x,e,d,r);if(o){const k=id+(e?'+':'');__n[k]=(__n[k]||0)+1}return o}}SX.wait=0}")
    t0 = g.evaluate("performance.now()"); g.wait_for_function("SX.buf.tremor&&SX.buf['v_'+STAGES[2].boss]&&SX.buf.p_howl&&!SX.q.length&&!SX.got.length&&SX.open===0", timeout=60000); made = (g.evaluate("performance.now()") - t0) / 1000
    k = g.evaluate("()=>[Object.keys(SX.buf).length,Object.values(SX.buf).reduce((s,b)=>s+b.reduce((q,o)=>q+o.a.length*4,0),0)/1e6]"); ok(k[0] >= 45 and k[1] <= 14, f'보스 싸움에 만들어 둔 소리 {k[0]}가지 {k[1]:.1f}MB')
    g.evaluate("()=>{spawnBoss(STAGES[2].boss,false);const e=G.boss;e.hp=e.maxHp=1e12;e.x=G.P.x+60;e.y=G.P.y-50;e.cd=1;setTimeout(()=>{if(G.boss)G.boss.hp=G.boss.maxHp*.69},7000)}"); sr, a, b = g.evaluate(REC, 14); a, b = (np.frombuffer(base64.b64decode(x), '<f4') for x in (a, b)); n = min(len(a), len(b)); a, b = a[:n], b[:n]; peak = float(np.abs(a + b).max()); fa, fb = feel(a, sr), feel(b, sr)
    T['보스'] = (np.percentile(fa, 50), np.percentile(fa, 95), np.percentile(fb, 50), np.percentile(fb, 95), peak, g.evaluate("SX.play.length"), np.percentile(fa[fa > -60], 90), np.percentile(fa, 90)); t = T['보스']; N = g.evaluate("__n")
    ok(peak <= 0.95, f'보스: 넘침 {peak:.2f}'); ok(t[1] < t[3] + 8.5 and t[0] < t[2] + 8, f'보스: 효과음이 배경음을 덮음 (센 곳 {t[1]:.1f} · {t[3]:.1f}, 가운데 {t[0]:.1f} · {t[2]:.1f})')
    ok(N.get('v_gangcheol+', 0) >= 2 and N.get('v_gangcheol', 0) + N.get('v_gangcheol+', 0) >= 3 and N.get('morph') == 1, f'보스의 목소리 · 변신이 없음 {N}'); ok(all(N.get(q) for q in ('upheave', 'tombstone', 'tombstone_land', 'hearse', 'tremor', 'u_gravedigger', 'p_bite', 'hit')) and any(q.startswith('b_') for q in N), f'기술 · 궁극 오의 · 펫 · 경고 가운데 나지 않은 것 {sorted(N)}')
    if out:
        import wave
        with wave.open(str(out / '보스.wav'), 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(int(sr)); f.writeframes((np.clip(a + b, -1, 1) * 32767).astype('<i2').tobytes())
    print(f'보스 싸움: 소리 {k[0]}가지({k[1]:.1f}MB)를 {made:.1f}초에 다 만듦')
    # v0.61 창과 단추
    g.evaluate("()=>{clearInterval(window.K);G.boss=null;G.enemies.length=0;G.ebul.length=0;G.warns=[];G.ezones=[];G.weapons.length=0;addWeapon('inkshot');G.P.next=1e12;G.stage=0;G.st=5;window.K=setInterval(()=>{G.enemies.length=0;G.st=5},50);__n={};SX.wait=0}")
    g.wait_for_function("SX.tone.i_gem===sfxKey('s01')&&SX.buf.w_level&&SX.buf.w_chest&&!SX.q.length&&SX.open===0", timeout=60000)
    g.evaluate("()=>{setTimeout(()=>{G.queue.push('lvl')},300);setTimeout(()=>{show(null);openChest(1)},2600)}"); sr, a, b = g.evaluate(REC, 5); a, b = (np.frombuffer(base64.b64decode(x), '<f4') for x in (a, b)); n = min(len(a), len(b)); fa, fb = feel(a[:n], sr), feel(b[:n], sr); N = g.evaluate("__n")
    T['창'] = (np.percentile(fa, 50), np.percentile(fa, 95), np.percentile(fb, 50), np.percentile(fb, 95), float(np.abs(a[:n] + b[:n]).max()), g.evaluate("SX.play.length"), np.percentile(fa[fa > -60], 90) if (fa > -60).any() else -99, np.percentile(fa, 90)); t = T['창']
    ok(N.get('w_level') == 1 and N.get('w_chest', 0) + N.get('w_evolve', 0) == 1, f'창의 소리가 나지 않음 {N}'); ok(t[2] + 3 < t[6] < t[3] + 9, f"창: 소리가 배경음에 묻히거나 덮음 (난 순간 {t[6]:.1f} · 배경음 {t[2]:.1f}/{t[3]:.1f})"); ok(t[4] <= 0.95, f'창: 넘침 {t[4]:.2f}')
    g.evaluate("()=>{G.queue.length=0;show(null);openLevel();__n={}}"); g.wait_for_timeout(900); bx = g.locator('#opt0').bounding_box(); g.touchscreen.tap(bx['x'] + 40, bx['y'] + 20); g.wait_for_timeout(300); N = g.evaluate("__n"); ok(N.get('w_pick') == 1 and not N.get('w_tap'), f'카드를 손가락으로 고르면 「고름」 하나만 나야 함 {N}')
    g.evaluate("()=>{G.queue.length=0;show(null);openPause();__n={}}"); g.wait_for_timeout(700); bx = g.locator('#pauseHelp').bounding_box(); g.touchscreen.tap(bx['x'] + bx['width'] / 2, bx['y'] + bx['height'] / 2); g.wait_for_timeout(300); N = g.evaluate("[__n,modal]"); ok(N[0].get('w_tap') == 1 and N[1] == 'help', f'단추를 누르면 톡 하나 {N}')
    g.evaluate("()=>{show(null);window.__a=SX.buf.i_gem[0].a;G.stage=1}"); g.wait_for_function("SX.tone.i_gem===sfxKey('s02')&&SX.buf.i_gem.length===1&&SX.buf.i_gem[0].a!==window.__a", timeout=20000)
    for m, on, off in (('효과음 크기 0', 'meta.set.vol=0', 'meta.set.vol=70'), ('음소거', 'muted=true', 'muted=false')):
        g.evaluate(on); g.wait_for_timeout(1400); sr, a, _ = g.evaluate(REC, 1.5); a = np.frombuffer(base64.b64decode(a), '<f4'); ok(np.abs(a).max() < 1e-3, f'{m}인데 소리가 남 {np.abs(a).max():.4f}'); g.evaluate(off); g.wait_for_timeout(300)
    g.evaluate("()=>{clearInterval(window.K);openPause()}"); g.wait_for_timeout(1500); sr, a, _ = g.evaluate(REC, 1); a = np.frombuffer(base64.b64decode(a), '<f4'); ok(np.abs(a).max() < 1e-3, f'정지 창에서 소리가 남 {np.abs(a).max():.4f}')
    c.close(); br.close()
fails += ['오류 ' + e for e in dict.fromkeys(errs)]
print(('FAIL' if fails else 'PASS') + ' sfx_play ' + ' · '.join(f'{k}: 효과음 {v[0]:.0f}/{v[1]:.0f}(난 순간 {v[6]:.0f})dB 배경음 {v[2]:.0f}/{v[3]:.0f}dB 가장 큰 곳 {v[4]:.2f}' for k, v in T.items())); print('\n'.join(fails)); sys.exit(bool(fails))
