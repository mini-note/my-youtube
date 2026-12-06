"""내레이션 ②: WhisperX로 문장마다 받아써서 대본과 맞는지 보고, 대본 단어마다 시각을 붙여 timing.json 의 words 를 채운다.
out/subtitles.srt (유튜브 자막 파일)도 쓴다.

실행(스튜디오의 [내레이션] 버튼이 narrate.py 다음에 부른다):
    tools/whisperx/.venv/bin/python studio/voice/align.py projects/<이름>
모델 캐시는 tools/whisperx/hf 에 둔다.
"""
import difflib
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

norm = lambda s: re.sub(r'[\s.,!?、，。·~…"\'()\-]+', '', s)
words, bad = [], 0
for ln in T['lines']:
    audio = whisperx.load_audio(os.path.join(vdir, ln['id'] + '.wav'))
    dur = len(audio) / 16000
    heard = ' '.join(s['text'].strip() for s in asr.transcribe(audio, batch_size=4, language='ko')['segments']).strip()
    sim = difflib.SequenceMatcher(None, norm(ln['text']), norm(heard)).ratio()
    ln['heard'], ln['similarity'] = heard, round(sim, 3)
    al = whisperx.align([{'text': ln['text'], 'start': 0.0, 'end': dur}], align_model, meta, audio, 'cpu', return_char_alignments=False)
    ws = al.get('word_segments', [])
    # 시각이 안 붙은 단어는 앞뒤 단어 사이에 끼워 넣는다
    for k, w in enumerate(ws):
        if w.get('start') is None:
            prev_e = ws[k - 1]['end'] if k and ws[k - 1].get('end') is not None else 0.0
            nxt = next((x['start'] for x in ws[k + 1:] if x.get('start') is not None), dur)
            w['start'], w['end'] = prev_e, max(prev_e, nxt)
    for w in ws:
        words.append({'w': w['word'], 's': round(ln['start'] + w['start'], 3), 'e': round(ln['start'] + w['end'], 3), 'line': ln['id']})
    flag = '' if sim >= 0.85 else '   ← 대본과 다르게 들림. 들어 보고 문장을 고치거나 다시 만드세요'
    bad += sim < 0.85
    print(f'{ln["id"]}: 일치 {sim:.0%} | 들린 말: {heard}{flag}', flush=True)

T['words'] = words
json.dump(T, open(tp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


def srt_time(x):
    ms = int(round(x * 1000))
    return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'


with open(os.path.join(proj, 'out', 'subtitles.srt'), 'w', encoding='utf-8') as f:
    for k, ln in enumerate(T['lines'], 1):
        f.write(f'{k}\n{srt_time(ln["start"])} --> {srt_time(ln["end"])}\n{ln["text"]}\n\n')
print(f'단어 {len(words)}개에 시각을 붙였습니다 · out/subtitles.srt' + (f' · 확인할 문장 {bad}개' if bad else ''), flush=True)
