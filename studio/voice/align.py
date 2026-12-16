"""내레이션 ②: WhisperX로 문장마다 받아써서 대본과 맞는지 보고, 대본 단어마다 시각을 붙여 timing.json 의 words 를 채운다.
out/subtitles.srt (유튜브 자막 파일)도 쓴다.

실행(스튜디오의 [내레이션] 버튼이 narrate.py 다음에 부른다):
    tools/whisperx/.venv/bin/python studio/voice/align.py projects/<이름>
모델 캐시는 tools/whisperx/hf 에 둔다.
"""
import json
import os
import re
import sys
import time
import warnings

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
WX = os.path.join(ROOT, 'tools', 'whisperx')
os.environ.setdefault('HF_HOME', os.path.join(WX, 'hf'))
os.environ.setdefault('TORCH_HOME', os.path.join(WX, 'torch'))
warnings.filterwarnings('ignore')

proj = os.path.abspath(sys.argv[1])
tp = os.path.join(proj, 'timing.json')
T = json.load(open(tp, encoding='utf-8'))
vdir = os.path.join(proj, 'out', 'voice')

import logging  # noqa: E402
logging.disable(logging.WARNING)
import whisperx  # noqa: E402

t0 = time.time()
asr = whisperx.load_model(os.environ.get('WHISPER_MODEL', 'large-v3-turbo'), device='cpu', compute_type='int8', language='ko')
align_model, meta = whisperx.load_align_model(language_code='ko', device='cpu')
print(f'모델 준비 {time.time() - t0:.0f}초', flush=True)

# 대본과 받아쓰기 비교(숫자·단위·영문 약자를 한글 읽기로 바꿔 본다): textmatch.py
sys.path.insert(0, HERE)
from textmatch import similarity  # noqa: E402


# 받아쓰기 기억: 같은 음성 파일(같은 대본)은 다시 받아쓰지 않는다 (다시 읽히기 때 바뀐 문장만)
import hashlib  # noqa: E402
CP = os.path.join(vdir, 'asr_cache.json')
try: CACHE = json.load(open(CP, encoding='utf-8'))
except Exception: CACHE = {}
words, bad = [], 0
for ln in T['lines']:
    wav = os.path.join(vdir, ln['id'] + '.wav')
    key = hashlib.sha1(open(wav, 'rb').read()).hexdigest() + ':' + hashlib.sha1(ln['text'].encode()).hexdigest()[:12]
    if key in CACHE:
        heard, rel = CACHE[key]['heard'], CACHE[key]['words']
    else:
        audio = whisperx.load_audio(wav)
        dur = len(audio) / 16000
        heard = ' '.join(s['text'].strip() for s in asr.transcribe(audio, batch_size=4, language='ko')['segments']).strip()
        al = whisperx.align([{'text': ln['text'], 'start': 0.0, 'end': dur}], align_model, meta, audio, 'cpu', return_char_alignments=False)
        ws = al.get('word_segments', [])
        # 시각이 안 붙은 단어는 앞뒤 단어 사이에 끼워 넣는다
        for k, w in enumerate(ws):
            if w.get('start') is None:
                prev_e = ws[k - 1]['end'] if k and ws[k - 1].get('end') is not None else 0.0
                nxt = next((x['start'] for x in ws[k + 1:] if x.get('start') is not None), dur)
                w['start'], w['end'] = prev_e, max(prev_e, nxt)
        rel = [[w['word'], float(w['start']), float(w['end'])] for w in ws]
        CACHE[key] = {'heard': heard, 'words': rel}
    sim = similarity(ln['text'], heard)
    ln['heard'], ln['similarity'] = heard, round(sim, 3)
    for w, a, b in rel:
        words.append({'w': w, 's': round(ln['start'] + a, 3), 'e': round(ln['start'] + b, 3), 'line': ln['id']})
    flag = '' if sim >= 0.85 else '   ← 대본과 다르게 들림. 들어 보고 문장을 고치거나 다시 만드세요'
    bad += sim < 0.85
    print(f'{ln["id"]}: 일치 {sim:.0%} | 들린 말: {heard}{flag}', flush=True)

json.dump(CACHE, open(CP, 'w', encoding='utf-8'), ensure_ascii=False)
T['words'] = words
json.dump(T, open(tp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


def srt_time(x):
    ms = int(round(x * 1000))
    return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'


with open(os.path.join(proj, 'out', 'subtitles.srt'), 'w', encoding='utf-8') as f:
    for k, ln in enumerate(T['lines'], 1):
        f.write(f'{k}\n{srt_time(ln["start"])} --> {srt_time(ln["end"])}\n{ln["text"]}\n\n')
print(f'단어 {len(words)}개에 시각을 붙였습니다 · out/subtitles.srt' + (f' · 확인할 문장 {bad}개' if bad else ''), flush=True)
