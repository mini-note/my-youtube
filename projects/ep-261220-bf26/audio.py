"""IFVERSE '지구와 우주' 소리: out/audio.wav (mgaudio, 48 kHz 스테레오). 음악·배경·효과음은 합성이거나 mgaudio 에 딸린 VCSL(CC0) 샘플이다. 목소리는 본인 목소리 합성.

실행: refs/mg-styles-15/.venv/bin/python projects/<편>/audio.py
읽는 것: timing.json(문장 시각), score.json(음악 분위기·배경 소리 구간), events.json(그림 사건 → 효과음, kit/sfx.py), out/voice/voice.wav.
무음: 그림이 'silence' 사건({t, d})을 보내면 그 동안 음악·배경을 끈다. 무음 뒤 첫 소리가 그 장면에서 가장 중요한 소리다.
편마다 고칠 것은 score.json 뿐인 것이 보통이다. 특별한 소리가 필요하면 이 파일 끝(# ── 이 편만의 소리)에 더한다.
"""
import json, os, sys, zlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.environ.get('MGAUDIO_PATH') or os.path.abspath(os.path.join(HERE, '..', '..', 'refs', 'mg-styles-15', 'lib', 'audio')))
sys.path.insert(0, HERE)
import mgaudio as mg  # noqa: E402
from mgaudio import filters as F  # noqa: E402
from mgaudio.core import Sound, SR  # noqa: E402
from kit.score import resolve, place, ambience  # noqa: E402
from kit.sfx import play  # noqa: E402

J = lambda f, d=None: json.load(open(os.path.join(HERE, f), encoding='utf-8')) if os.path.exists(os.path.join(HERE, f)) else d
T = J('timing.json'); SC = J('score.json', {}); EV = (J('events.json', {}) or {}).get('ev', [])
DUR = float(T['duration'])
m = mg.Mix(DUR, bpm=96); m.group('music').level = -21.5
TR = dict(lead=m.track('lead', gain=-3, sends={'hall': -8}), mallet=m.track('mallet', gain=-2, sends={'room': -12, 'hall': -12}),
          harp=m.track('harp', gain=-4, sends={'hall': -10}), bass=m.track('bass', gain=-3, sends={'room': -16}),
          pad=m.track('pad', gain=-6, sends={'hall': -9}), perc=m.track('perc', gain=-5, sends={'hall': -12}))
rng = np.random.default_rng(zlib.crc32(os.path.basename(HERE).encode()))      # 편(폴더 이름)마다 조·음형이 달라진다
for a, b, mood in resolve(SC, T): place(TR, a, b, mood, rng)
AM = m.track('amb', group='amb', level=None); ambience(AM, T, SC)
X = m.track('fx', group='sfx', sends={'room': -13}); HX = m.track('fxhall', group='sfx', sends={'hall': -9}); play(EV, X, HX, DUR)

# ── 무음 ──
sil = [(e['t'], e['t'] + e.get('d', 1.5)) for e in EV if e['type'] == 'silence']
if sil:
    for g in ('music', 'amb'):
        pts = [(0, 0)]
        for a, b in sil: pts += [(max(0, a - .7), 0), (a, -70), (b - .02, -70), (b, 0)]
        m.group(g).automate('gain', pts + [(DUR, 0)])

# ── 이 편만의 소리 ──

# ── 내레이션 ──
import soundfile as sf  # noqa: E402
vf = os.path.join(HERE, 'out', 'voice', 'voice.wav')
if os.path.exists(vf):
    v, sr = sf.read(vf, dtype='float32'); v = v if v.ndim == 1 else v.mean(1)
    if sr != SR: v = np.interp(np.arange(int(len(v) * SR / sr)) / SR, np.arange(len(v)) / sr, v).astype('float32')
    v = F.eq(v, [('hp', 75), ('pk', 250, -2, 1.0), ('pk', 3000, 5, .9), ('hs', 5000, 4)])      # 기준 녹음의 2~6 kHz 가 약해서 밝힌다
    m.track('voice', group='voice', level=-16).add(Sound(v), at=0.0)
    m.group('music').duck(by='voice', mode='env', depth=9.5, attack=.09, release=.7); m.group('amb').duck(by='voice', mode='env', depth=6, attack=.1, release=.8); m.group('sfx').duck(by='voice', mode='env', depth=3.0, attack=.03, release=.25)
else: print('out/voice/voice.wav 가 없어 목소리 없이 만듭니다(기반 확인용).')
res = m.export(os.path.join(HERE, 'out', 'audio.wav'), stems_dir=os.environ.get('STEMS') and os.path.join(HERE, 'out', 'stems')); print(f"audio.wav {res['duration']:.2f}s {res['lufs']:.2f} LUFS TP {res['true_peak']:.2f}"); m.report()
