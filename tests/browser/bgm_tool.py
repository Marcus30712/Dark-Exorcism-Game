"""배경음 파일 검사 (v0.40 · 브라우저 없이 · tools/bgm.py가 만든 audio/bgm/ 을 봄)
사용: python3 tests/browser/bgm_tool.py
 1) bgm.json에 title · s01~s10 · b01~b10 · h01~h09 30곡, 파일이 있고 이름의 지문 = 내용 앞 6자리(sha1), 모노 mp3
 2) 길이 = 마디 수 × 마디 길이(45~90초), 마디 수는 여덟 마디의 배수 · 크기는 −18dB 언저리로 고름(가장 큰 곡과 작은 곡 2dB 안)
 3) 가락(TUNES)마다 여덟 마디, 마디의 박이 맞음 · 보스 곡이 그 막 곡보다 빠름(한 박 기준)
 4) 풀린 mp3의 반복 지점이 튀지 않음 · 휴대폰 스피커 흉내(350Hz 아래를 자름)에서도 −25dB보다 큼
 5) 곡 코드가 바뀌었는데 음원을 다시 안 만든 것을 잡음
"""
import sys, json, hashlib, pathlib, subprocess
import numpy as np
from scipy.signal import butter, sosfilt
ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(ROOT / 'tools')); sys.argv = [sys.argv[0]]
import bgm as BG
from songs import SONGS, TUNES
B = ROOT / 'audio' / 'bgm'; fails = []; SR = 44100
def ok(c, m):
    if not c: fails.append(m)
db = lambda y: 20 * np.log10(np.sqrt((y ** 2).mean()) + 1e-12)
M = json.loads((B / 'bgm.json').read_text(encoding='utf-8')); T = M['tracks']
want = ['title'] + [c + f'{i:02d}' for i in range(1, 11) for c in 'sb'] + [f'h{i:02d}' for i in range(1, 10)]
ok(sorted(T) == sorted(want) and sorted(SONGS) == sorted(want), f'30곡 {set(want) ^ set(T)}')
ok(all(T[k]['src'] == BG.src_hash() for k in T), '곡 코드가 바뀌었는데 다시 만들지 않은 곡이 있음(python3 tools/bgm.py)')
hp = butter(4, 350, 'high', fs=SR, output='sos')
for k in want:
    t = T[k]; f = B / t['file']; fn, bpm, beats, bars, _ = SONGS[k]
    ok(t['file'] == f'{k}-{hashlib.sha1(f.read_bytes()).hexdigest()[:6]}.mp3', f'{k}: 이름 지문')
    ok(abs(t['sec'] - bars * beats * 60 / bpm) < 1e-4 and 45 <= t['sec'] <= 90 and bars % 8 == 0, f'{k}: 길이 {t["sec"]}')
    pr = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=channels,codec_name', '-of', 'csv=p=0', str(f)], capture_output=True, text=True).stdout.strip()
    ok(pr == 'mp3,1', f'{k}: 모노 mp3 ({pr})')
    z = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', str(SR), '-f', 'f32le', 'pipe:1'], capture_output=True).stdout, dtype='f4').astype(float)
    Ls = int(round(t['sec'] * SR)); off = int(round(M['delay'] * SR)) if len(z) >= Ls + int(M['delay'] * SR) - 90 else 0
    y = z[off:off + Ls]; jump = abs(y[-1] - y[0]); p = np.percentile(np.abs(np.diff(y)), 99.9)
    ok(jump <= p, f'{k}: 반복 지점 튐 {jump:.4f} > {p:.4f}')
    ok(db(sosfilt(hp, y)) > -25, f'{k}: 휴대폰 스피커에서 작음 {db(sosfilt(hp, y)):.1f}dB')
r = [t['rms'] for t in T.values()]; ok(max(r) - min(r) <= 2, f'곡 크기 차이 {max(r) - min(r):.2f}dB')
for k, (L, A, beats) in TUNES.items():
    ok(len(L) == len(A) == 8 and all(sum(float(q.split(':')[1]) for q in a.split()) == beats for a in A), f'{k}: 마디의 박')
    if k[0] == 's': ok(SONGS['b' + k[1:]][1] > SONGS[k][1], f'{k}: 보스 곡이 더 빨라야 함')
if fails: print('FAIL bgm_tool\n  ' + '\n  '.join(fails)); sys.exit(1)
print('PASS bgm_tool (30곡 · 지문 · 길이 · 크기 · 박 · 이음새 · 휴대폰 스피커)')
