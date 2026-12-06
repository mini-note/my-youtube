"""효과음·음악: out/audio.wav 를 만든다 (mgaudio, 48 kHz 스테레오, -14 LUFS).

스튜디오의 [효과음·음악] 버튼이 mgaudio 전용 venv로 이 파일을 실행한다:
    refs/mg-styles-15/.venv/bin/python projects/<이름>/audio.py
그림(index.html)과 같은 cues.json 을 읽으므로 타이밍을 바꾸면 소리도 따라간다.
쓸 수 있는 레시피·효과음 목록: refs/mg-styles-15/lib/audio/README.md
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
MGAUDIO = os.environ.get('MGAUDIO_PATH') or os.path.abspath(os.path.join(HERE, '..', '..', 'refs', 'mg-styles-15', 'lib', 'audio'))
sys.path.insert(0, MGAUDIO)

import mgaudio as mg  # noqa: E402
from mgaudio import recipes, sfx  # noqa: E402

P = json.load(open(os.path.join(HERE, 'project.json'), encoding='utf-8'))
T = json.load(open(os.path.join(HERE, 'timing.json'), encoding='utf-8'))   # 문장·단어 시각 (그림도 같은 파일을 읽는다)
L = {l['id']: l for l in T['lines']}
WD = {}
for w in T['words']:
    WD.setdefault(w['line'], []).append(w)
C = {'drop': L['l2']['start'], 'outro': T['end']}
DUR = float(P['duration'])
VOICE = os.path.join(HERE, 'out', 'voice', 'voice.wav')   # 스튜디오 내레이션 단계가 만든다 (있을 때만 섞는다)
HAS_VOICE = os.path.exists(VOICE)

# 음악: explainer = 마림바 위주의 밝은 설명 영상 배경. 다른 레시피: synthwave, lofi, ambient, pop, variety, chiptune …
# 내레이션이 있으면 음악을 목소리 아래로 낮춘다
m = recipes.explainer(duration=DUR, drop=C['drop'], outro=C['outro'], **({'music_level': -28} if HAS_VOICE else {}))

# 효과음: 화면에서 일이 일어나는 시각을 그대로 넘긴다 (whoosh는 지나가는 정점, 나머지는 맞는 순간)
S = lambda i: L[i]['start']
m.sfx(sfx.swish(), at=S('l1') - 0.1, gain=-6)                                # 반원이 그려짐
m.sfx(sfx.pop('bubble', pitch=1.0), at=WD['l1'][3]['s'], gain=-4)            # 원이 완성
m.sfx(sfx.whoosh(dur=0.7, kind='air'), at=S('l2') - 0.1, gain=-8)            # 빛줄기
m.sfx(sfx.blip('E6'), at=WD['l2'][2]['s'], gain=-8)                          # 무지갯빛으로 갈라짐
m.sfx(sfx.click('soft'), at=S('l3') + 0.3, gain=-4)                          # 각도 호
for k in range(3):
    m.sfx(sfx.pop('bubble', pitch=1.1 + 0.12 * k), at=S('l3') + 1.5 + k * 0.45, gain=-6)
m.sfx(sfx.whoosh(dur=1.0, kind='air'), at=S('l4') + 0.4, gain=-8)            # 선이 한 바퀴 돎
m.sfx(sfx.whoosh(dur=0.9, kind='air'), at=WD['l5'][1]['s'], gain=-6)         # 땅이 올라옴
m.sfx(sfx.sub_drop(dur=0.8), at=WD['l5'][1]['s'] + 0.6, gain=-14)
m.sfx(sfx.shimmer_hit(), at=WD['l6'][1]['s'], gain=-6)                       # 반원 반짝
m.sfx(sfx.whoosh(dur=1.0, kind='air'), at=WD['l7'][0]['s'] + 0.3, gain=-6)   # 땅이 내려감
m.sfx(sfx.shimmer_hit(), at=WD['l7'][-1]['s'], gain=-5)                      # 원 반짝
m.sfx(sfx.shimmer_hit(), at=C['outro'] + 0.25, gain=-5)                      # 마무리 카드

# 내레이션: 목소리를 앞에, 음악은 목소리가 나올 때 살짝 내려간다
if HAS_VOICE:
    import soundfile as sf
    from mgaudio.core import Sound, SR
    from mgaudio import filters as F
    voice, sr = sf.read(VOICE, dtype='float32', always_2d=False)
    if sr != SR:
        sys.exit(f'voice.wav 가 {sr} Hz 입니다 ({SR} Hz 필요). 내레이션을 다시 만드세요.')
    if voice.ndim == 2:
        voice = voice.mean(axis=1)
    voice = F.eq(voice, [('hp', 75), ('pk', 250, -2, 1.0), ('pk', 3000, 5, 0.9), ('hs', 5000, 4)])   # 기준 녹음(갤럭시)의 명료도 보정 (projects/sky-blue 와 같음)
    m.track('voice', group='voice', level=-16).add(Sound(voice), at=0.0)
    m.group('music').duck(by='voice', mode='env', depth=4.0, attack=0.06, release=0.45)

os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
res = m.export(os.path.join(HERE, 'out', 'audio.wav'))
print(f"audio.wav  {res['duration']:.3f}s  {res['lufs']:.2f} LUFS  TP {res['true_peak']:.2f} dBTP")
for w in res.get('warnings', []):
    if 'duration' in w and '10.000' in w:
        continue   # mgaudio는 10초 데모 기준이라 길이 경고는 무시
    print('경고:', w)
