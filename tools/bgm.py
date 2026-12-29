"""어둠 퇴마록 배경음 만들기 (v0.40)

  python3 tools/bgm.py            # 28곡(시작 화면 title · 막 s01~s10 · 보스 b01~b10 · 곁가지 막 h01~h07)을 audio/bgm/에 만듦
  python3 tools/bgm.py s03 b03    # 몇 곡만
  python3 tools/bgm.py --force    # 곡 코드가 같아도 다시 만들기

가락은 tools/bgm/songs.py, 악기는 tools/bgm/synth.py(numpy·scipy 합성, 씨앗 고정). 모두 새로 지은 것이고 바깥 음원은 쓰지 않는다.
- 반복: 두 마디 뒤부터 bars마디 + 한 마디를 더 연주해 자르고, 끝 다음 한 마디를 앞에 곧은 비율로 겹친다(잔향이 이어짐)
- 크기: RMS −18dB, 휴대폰 스피커에서 가락이 들리게 낮은 소리를 던다(synth.eq)
- 곡 코드가 같으면 다시 만들지 않음 · 파일 이름에 내용 지문 6자리 · audio/bgm/bgm.json이 곡 목록
"""
import sys, io, json, hashlib, pathlib, subprocess, wave
from multiprocessing import Pool
import numpy as np
ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools' / 'bgm'))
from synth import SR, Song, level
from songs import SONGS
OUT = ROOT / 'audio' / 'bgm'
DELAY = 1105 / SR  # mp3(LAME) 앞 지연: 브라우저가 지우지 않으면 반복 시작점을 이만큼 뒤로


def src_hash():
    return hashlib.sha1(b''.join((ROOT / 'tools' / p).read_bytes() for p in ('bgm/synth.py', 'bgm/songs.py', 'bgm.py'))).hexdigest()[:12]


def render(tid):
    fn, bpm, beats, bars, _ = SONGS[tid]
    bar = beats * 60 / bpm
    L = bars * bar
    pre = bar * 2
    S = Song(L + 2 * pre + 3, sum(map(ord, tid)))
    fn(S, 60 / bpm, bars + 2, pre)
    x = S.out()
    a, n, w = int(pre * SR), int(round(L * SR)), int(bar * SR)
    y = x[:, a:a + n].copy()
    k = np.arange(w) / w
    y[:, :w] = y[:, :w] * k + x[:, a + n:a + n + w] * (1 - k)
    return level(y).mean(0) * 1.12, L


def mp3(x):
    b = io.BytesIO()
    with wave.open(b, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
    return subprocess.run(['ffmpeg', '-v', 'error', '-f', 'wav', '-i', 'pipe:0', '-ac', '1', '-b:a', '96k', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-f', 'mp3', 'pipe:1'],
                          input=b.getvalue(), capture_output=True, check=True).stdout


def make(tid):
    y, L = render(tid)
    d = np.abs(np.diff(y))
    return tid, mp3(y), {'sec': round(L, 6), 'bpm': SONGS[tid][1], 'rms': round(float(20 * np.log10(np.sqrt((y ** 2).mean()))), 2), 'peak': round(float(np.abs(y).max()), 3),
                         'seam': round(float(abs(y[0] - y[-1])), 5), 'p999': round(float(np.percentile(d, 99.9)), 5)}


def main():
    src, force = src_hash(), '--force' in sys.argv
    want = [a for a in sys.argv[1:] if not a.startswith('--')] or list(SONGS)
    OUT.mkdir(parents=True, exist_ok=True)
    jf = OUT / 'bgm.json'
    T = json.loads(jf.read_text(encoding='utf-8'))['tracks'] if jf.exists() else {}
    todo = [t for t in want if force or T.get(t, {}).get('src') != src or not (OUT / T[t]['file']).exists()]
    with Pool(2) as p:
        for tid, data, info in p.imap_unordered(make, todo):
            name = f'{tid}-{hashlib.sha1(data).hexdigest()[:6]}.mp3'
            (OUT / name).write_bytes(data)
            old = T.get(tid, {}).get('file')
            if old and old != name and (OUT / old).exists():
                (OUT / old).unlink()  # 지문이 바뀐 옛 파일(이 도구가 만든 것)만 지움
            T[tid] = {'file': name, **info, 'src': src}
            print(f"{tid:5} {info['sec']:5.1f}초 {info['bpm']}박 · 크기 {info['rms']}dB 꼭대기 {info['peak']} · 이음새 {info['seam']} ≤ {info['p999']} · {len(data) // 1024}KB")
    jf.write_text(json.dumps({'note': 'tools/bgm.py가 만듦 — 손으로 고치지 마세요', 'sr': SR, 'delay': round(DELAY, 6), 'tracks': dict(sorted(T.items()))}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f"합계 {sum((OUT / t['file']).stat().st_size for t in T.values()) // 1024}KB · {len(T)}곡")


if __name__ == '__main__':
    main()
