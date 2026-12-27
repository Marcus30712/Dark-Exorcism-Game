"""홍보 영상 10초와 대표 그림을 만든다: docs/assets/promo/dark-exorcism-{ko,en}.mp4 · .png (v0.71)
게임 주소를 붙였을 때 뜨는 미리보기 그림 docs/app/link-preview.png(1920×1008)도 함께 만든다. 그림을 바꾸면 파일 이름도 바꾼다(카카오톡 · X가 옛 그림을 저장해 둔다)
쓰는 법: python3 tools/promo.py frames <pixelcore 저장소> <장면 폴더> [처음 끝]   장면 100장(0.1초마다, 384×216). 한 장에 10초쯤, 둘로 나눠 돌려도 된다
         python3 tools/promo.py film <장면 폴더> <@fontsource 폴더>             제목 · 소리를 얹어 완성(1분쯤)
         python3 tools/promo.py preview <장면 폴더> <@fontsource 폴더>          미리보기 그림만
그림은 tools/scenes/film.js. 소리는 모두 게임의 것이다: 배경음 mp3와 효과음 요리법(tools/promo_sfx.test.js가 게임 파일에서 꺼낸다).
필요한 것: tools/scenes/build.py와 같고 ffmpeg."""
import sys, json, time, base64, shutil, subprocess, tempfile, pathlib
import numpy as np
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / 'docs' / 'assets' / 'promo'; sys.path.insert(0, str(ROOT / 'tools' / 'scenes'))
FPS, SEC, SR = 10, 10, 44100; TMP = []
URL = 'marcus30712.github.io/Dark-Exorcism-Game'
TXT = {'ko': ('어둠 <em>퇴마</em>록', 'DARK EXORCISM', '설치 없이 브라우저에서 · 1~3막 무료'), 'en': ('Dark <em>Exorcism</em>', 'A GOTHIC ROGUELIKE', 'Play in your browser · Acts I–III free')}

def frames(repo, D, a=0, z=FPS * SEC):
    import build
    from playwright.sync_api import sync_playwright
    D.mkdir(parents=True, exist_ok=True); pal = D / 'pal.json'; W, H = 384, 216
    with build.Studio(repo, 8197 + (a > 0)) as s, sync_playwright() as p:
        time.sleep(1.5); b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        def shot(t, view, out):
            g = b.new_page(viewport={'width': W, 'height': H}); g.set_default_timeout(300000); g.goto(f'http://localhost:{s.port}/index.html?s=film&paused=1&nohud=1&mute=1&t=0'); g.wait_for_function('window.__px&&window.__px.ready')
            r = g.evaluate('async([t,v])=>{await __px.time(t);return await __px.capture(v)}', [t, view]); out.write_bytes(base64.b64decode(str(r).split(',')[-1])); g.close()
        if not pal.exists():
            P = {0x0c1222, 0x111a2e, 0x18233a, 0x223048, 0x304056, 0x425264, *build.FIRE}
            for t in (0, 3.8, 7): shot(t, 'prelut', D / 'light.png'); P |= set(build.palette(D / 'light.png', 50))
            pal.write_text(json.dumps(sorted(P)))
        (s.W / 'pal_film.json').write_text(pal.read_text())
        for i in range(a, z):
            f = D / f'{i:03d}.png'
            if not f.exists(): shot(i / FPS, 'final', f); print(i, flush=True)
        b.close()

def plates(fonts, tmp):
    """투명한 제목 판과 주소 판, 대표 그림의 제목 판(1920×1080)"""
    from playwright.sync_api import sync_playwright
    css = ''.join(f'<link rel=stylesheet href="{(fonts / n / "index.css").as_uri()}">' for n in ('song-myung', 'gowun-dodum', 'im-fell-english-sc', 'im-fell-english'))
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page(viewport={'width': 1920, 'height': 1080})
        for L, (t, sub, play) in TXT.items():
            face = '"Song Myung"' if L == 'ko' else '"IM Fell English SC"'
            for kind, top, parts in (('title', 300, 't'), ('url', 300, 'u'), ('poster', 700, 't')):
                h = tmp / 'p.html'; v = lambda k: 'visible' if k in parts else 'hidden'
                h.write_text(f'<!doctype html><meta charset=utf-8>{css}<style>body{{margin:0;text-align:center;color:#efe4c8}}.t{{visibility:{v("t")};padding-top:{top}px;font:{210 if L == "ko" else 200}px/1 {face};letter-spacing:.05em;text-shadow:0 6px 0 #000,0 0 60px #000,0 0 30px #000}}em{{font-style:normal;color:#c2262e}}.s{{visibility:{v("t")};font:52px "IM Fell English SC";letter-spacing:.42em;margin:34px 0 0 .42em;color:#d8a83e;text-shadow:0 3px 0 #000,0 0 20px #000}}'
                             f'.u{{visibility:{v("u")};margin-top:96px;font:56px/1.5 "Gowun Dodum";text-shadow:0 3px 0 #000,0 0 24px #000}}.u b{{display:block;font-weight:400;color:#fff;font-size:60px}}</style><div class=t>{t}</div><p class=s>{sub}</p><div class=u>{play}<b>{URL}</b></div>')
                g.goto(h.as_uri()); g.evaluate('()=>document.fonts.ready'); g.wait_for_timeout(500); g.screenshot(path=str(tmp / f'{kind}_{L}.png'), omit_background=True)
        b.close()

# 언제 어떤 소리가 나는가: [초, 이름표, 씨앗, 큰 것, 크기, 좌우]
CUES = [[.95, 'k_tick', 0, 0, .35, -.3], [1.5, 'k_creak', 0, 0, .35, .5], [2.1, 'v_dokchief', 0, 0, .55, .45], [3.5, 'v_jangsan', 1, 0, .4, .5], [4.55, 'b_steam', 0, 0, .5, -.3], [5.2, 'p_hiss', 0, 0, .22, -.7], [5.8, 'p_hiss', 1, 0, .2, .7], [6.55, 'e_start', 0, 0, .85, 0], [6.6, 'k_rumble', 0, 0, .45, 0]]

def sound(tmp):
    f = tmp / 'sfx.json'; subprocess.run(['node', 'tests/harness.js', 'index.html', 'tools/promo_sfx.test.js'], cwd=ROOT, check=True, env={**__import__('os').environ, 'CUES': json.dumps([c[1:4] for c in CUES]), 'OUT': str(f)}, stdout=subprocess.DEVNULL)
    n = SR * SEC; mix = np.zeros((n, 2)); t = np.arange(n) / SR
    def bgm(k):
        m = next((ROOT / 'audio' / 'bgm').glob(f'{k}-*.mp3')); r = subprocess.run(['ffmpeg', '-v', 'error', '-i', m, '-t', str(SEC), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], check=True, capture_output=True).stdout
        a = np.frombuffer(r, np.float32).reshape(-1, 2)[:n]; return np.pad(a, ((0, n - len(a)), (0, 0)))
    # 골목의 곡은 불이 꺼지며 멎고, 어둠은 조용하다가, 제목과 함께 시작 화면의 곡
    mix += bgm('s01') * .75 * (np.clip(t / .4, 0, 1) * np.clip((4.75 - t) / .35, 0, 1))[:, None]
    q = int(6.5 * SR); mix[q:] += bgm('title')[:n - q] * .85 * (np.clip((t[q:] - 6.5) / .3, 0, 1))[:, None]
    for (at, *_, v, pan), s in zip(CUES, json.loads(f.read_text())):
        a = np.interp(np.arange(0, len(s['b']) * SR / s['r']) * s['r'] / SR, np.arange(len(s['b'])), s['b']); i = int(at * SR); a = a[:n - i]; a = a / (np.abs(a).max() or 1) * v
        mix[i:i + len(a)] += np.stack([a * np.sqrt((1 - pan) / 2), a * np.sqrt((1 + pan) / 2)], 1) * 1.2
    mix *= np.clip((SEC - t) / .7, 0, 1)[:, None]; w = tmp / 'mix.wav'; import wave
    pk = np.abs(mix).max(); mix *= min(1, .89 / pk)
    with wave.open(str(w), 'wb') as o: o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix * 32767).astype('<i2').tobytes())
    return w

def preview(D, fonts, tmp=None):
    """대표 그림의 한국어판을 미리보기 비율(1.91:1)로: 위를 16줄 잘라 뾰족탑을 살리고, 제목은 56줄 올린다"""
    if not tmp: tmp = pathlib.Path(tempfile.mkdtemp()); TMP.append(tmp); plates(fonts, tmp)
    a = np.asarray(Image.open(D / '039.png').convert('RGB').resize((1920, 1080), 0)).astype(np.float32)[16:1024] * (1 - .75 * np.clip((np.arange(1008) - 560) / 280, 0, 1))[:, None, None]
    p = np.asarray(Image.open(tmp / 'poster_ko.png').convert('RGBA')).astype(np.float32)[72:1080]; q = p[..., 3:] / 255; f = ROOT / 'docs' / 'app' / 'link-preview.png'
    Image.fromarray(np.clip(a * (1 - q) + p[..., :3] * q, 0, 255).astype(np.uint8)).quantize(200, dither=0).save(f, optimize=True); print('→', f.relative_to(ROOT), f'{f.stat().st_size // 1024}KB')

def film(D, fonts):
    OUT.mkdir(parents=True, exist_ok=True); tmp = pathlib.Path(tempfile.mkdtemp()); TMP.append(tmp); plates(fonts, tmp); preview(D, fonts, tmp); wav = sound(tmp)
    F = [np.asarray(Image.open(D / f'{i:03d}.png').convert('RGB').resize((1920, 1080), 0)).astype(np.float32) for i in range(FPS * SEC)]
    def over(a, plate, k): q = plate[..., 3:] * (k / 255); return a * (1 - q) + plate[..., :3] * q
    P = lambda k, L: np.asarray(Image.open(tmp / f'{k}_{L}.png').convert('RGBA')).astype(np.float32)
    ramp = lambda t, a, d: float(np.clip((t - a) / d, 0, 1))
    for L in TXT:
        T, U, out = P('title', L), P('url', L), OUT / f'dark-exorcism-{L}.mp4'
        x = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1920x1080', '-r', '30', '-i', '-', '-i', wav, '-c:v', 'libx264', '-crf', '20', '-preset', 'slow', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest', out], stdin=subprocess.PIPE)
        for i in range(30 * SEC):
            t = i / 30; a = F[int(t * FPS)] * (1 - .45 * ramp(t, 6.5, .7)) * ramp(t, -.01, .3)
            if t > 6.5: a = over(a, T, ramp(t, 6.6, .6))
            if t > 7.5: a = over(a, U, ramp(t, 7.6, .5))
            x.stdin.write(np.clip(a * (1 - ramp(t, 9.6, .4)), 0, 255).astype(np.uint8).tobytes())
        x.stdin.close(); assert x.wait() == 0
        # 대표 그림: 괴물이 다 일어선 장면, 아래를 어둡게
        a = F[39] * (1 - .75 * np.clip((np.arange(1080) - 620) / 300, 0, 1))[:, None, None]; Image.fromarray(np.clip(over(a, P('poster', L), 1), 0, 255).astype(np.uint8)).quantize(200, dither=0).save(OUT / f'dark-exorcism-{L}.png', optimize=True)
        print('→', out.relative_to(ROOT), f'{out.stat().st_size // 1024}KB', flush=True)

def clean(f, D, fonts):
    try: f(D, fonts)
    finally: [shutil.rmtree(t, ignore_errors=True) for t in TMP]

if __name__ == '__main__':
    A = sys.argv[1:]
    if len(A) >= 3 and A[0] == 'frames': frames(A[1], pathlib.Path(A[2]), *map(int, A[3:5]))
    elif len(A) == 3 and A[0] in ('film', 'preview'): clean(film if A[0] == 'film' else preview, pathlib.Path(A[1]), pathlib.Path(A[2]))
    else: raise SystemExit(__doc__)
