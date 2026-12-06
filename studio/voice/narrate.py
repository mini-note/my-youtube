"""내레이션 ①: narration.json 의 문장을 CosyVoice 3로 읽어서 out/voice/ 에 WAV를 만들고 timing.json 을 쓴다.

실행(스튜디오의 [내레이션] 버튼이 부른다):
    tools/cosyvoice/.venv/bin/python studio/voice/narrate.py projects/<이름>

project.json 의 "voice" 로 목소리를 정한다:
    {"name": "보이는 이름", "prompt": "기준 음성 WAV (my-youtube 기준 상대 경로 또는 절대 경로)",
     "promptText": "기준 음성에서 실제로 말한 내용 (있으면 zero-shot, 없으면 cross-lingual)", "speed": 1.0, "seed": 1234}
narration.json:
    {"lead": 0.4, "gap": 0.35, "tail": 2.0, "fitDuration": true,
     "lines": [{"id": "l1", "text": "...", "pause": 0.5, "seed": 7}, ...]}
    pause 는 그 문장 뒤 쉬는 시간(없으면 gap). seed 는 그 문장만 다르게 다시 읽히고 싶을 때(발음이 어색할 때) 바꾼다. fitDuration 이면 project.json 의 길이를 내레이션 끝 + tail 로 맞춘다.

바뀐 문장만 다시 만든다(out/voice/cache.json). 한 번 만든 소리(문장·목소리·seed 조합)는 out/voice/takes/ 에 남겨서,
seed 를 예전 값으로 되돌리면 다시 만들지 않고 그대로 쓴다(자동 제작의 다시 읽히기가 가장 좋은 것을 고를 때 쓴다).
한국어는 CosyVoice 텍스트 전처리(한글을 영어로 취급)를 쓰지 않는다.
"""
import hashlib
import json
import math
import os
import re
import shutil
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
REPO = os.path.join(ROOT, 'tools', 'cosyvoice')
MODEL = os.path.join(REPO, 'pretrained_models', 'Fun-CosyVoice3-0.5B')
PREFIX = 'You are a helpful assistant.<|endofprompt|>'
SR_OUT = 48000


def die(msg):
    print('오류: ' + msg, file=sys.stderr)
    sys.exit(1)


if len(sys.argv) < 2:
    die('usage: narrate.py <project dir>')
proj = os.path.abspath(sys.argv[1])
P = json.load(open(os.path.join(proj, 'project.json'), encoding='utf-8'))
try:
    N = json.load(open(os.path.join(proj, 'narration.json'), encoding='utf-8'))
except FileNotFoundError:
    die('narration.json 이 없습니다.')
V = P.get('voice') or {}
if not V.get('prompt'):
    die('project.json 에 "voice": {"prompt": ...} 가 없습니다.')
prompt = V['prompt'] if os.path.isabs(V['prompt']) else os.path.join(ROOT, V['prompt'])
if not os.path.isfile(prompt):
    die(f'기준 음성이 없습니다: {prompt}')
prompt_text = (V.get('promptText') or '').strip()
speed = float(V.get('speed', 1.0))
seed = int(V.get('seed', 1234))
lines = N.get('lines') or []
if not lines:
    die('narration.json 에 lines 가 비어 있습니다.')
for i, ln in enumerate(lines):
    ln.setdefault('id', f'l{i + 1}')
    if not re.fullmatch(r'[A-Za-z0-9_-]{1,40}', ln['id']):
        die(f'문장 id 는 영문·숫자·_- 만: {ln["id"]}')
    if not str(ln.get('text', '')).strip():
        die(f'{ln["id"]}: text 가 비어 있습니다.')

out = os.path.join(proj, 'out', 'voice')
os.makedirs(out, exist_ok=True)
cache_path = os.path.join(out, 'cache.json')
try:
    cache = json.load(open(cache_path, encoding='utf-8'))
except Exception:
    cache = {}
pst = os.stat(prompt)
voice_sig = [os.path.abspath(prompt), pst.st_size, int(pst.st_mtime), prompt_text, speed]


def line_seed(i, ln):
    return int(ln.get('seed', seed + i))


def key(i, ln):
    return hashlib.sha1(json.dumps([ln['text'], voice_sig, line_seed(i, ln), 'v1'], ensure_ascii=False).encode()).hexdigest()


takes = os.path.join(out, 'takes')
os.makedirs(takes, exist_ok=True)
todo, reused = [], 0
for i, ln in enumerate(lines):
    k, cur = key(i, ln), os.path.join(out, ln['id'] + '.wav')
    take = os.path.join(takes, k + '.wav')
    if cache.get(ln['id']) == k and os.path.isfile(cur):
        if not os.path.isfile(take):
            shutil.copyfile(cur, take)   # 예전에 만든 소리도 보관해 둔다
        continue
    if os.path.isfile(take):             # 전에 만든 적 있는 조합: 그대로 가져온다
        shutil.copyfile(take, cur)
        cache[ln['id']] = k
        reused += 1
        continue
    todo.append((i, ln))
if reused:
    json.dump(cache, open(cache_path, 'w', encoding='utf-8'), indent=1)
print(f'목소리: {V.get("name") or os.path.basename(prompt)} · {"zero-shot" if prompt_text else "cross-lingual"} · 문장 {len(lines)}개 중 새로 만들 것 {len(todo)}개'
      + (f' · 보관해 둔 소리 {reused}개 다시 씀' if reused else ''), flush=True)

import torch  # noqa: E402
import torchaudio  # noqa: E402

if todo:
    sys.path.insert(0, REPO)
    sys.path.insert(0, os.path.join(REPO, 'third_party', 'Matcha-TTS'))
    sys.modules['wetext'] = None   # 쓰지 않는 텍스트 정규화 모델을 받으러 밖에 나가지 않게
    import logging
    logging.disable(logging.INFO)
    from cosyvoice.cli.cosyvoice import AutoModel  # noqa: E402
    from cosyvoice.utils.common import set_all_random_seed  # noqa: E402
    t0 = time.time()
    model = AutoModel(model_dir=MODEL)
    print(f'모델 준비 {time.time() - t0:.0f}초 (CPU)', flush=True)
    for i, ln in todo:
        set_all_random_seed(line_seed(i, ln))
        t1 = time.time()
        if prompt_text:
            gen = model.inference_zero_shot(ln['text'], PREFIX + prompt_text, prompt, stream=False, speed=speed, text_frontend=False)
        else:
            gen = model.inference_cross_lingual(PREFIX + ln['text'], prompt, stream=False, speed=speed, text_frontend=False)
        wav = torch.cat([j['tts_speech'] for j in gen], dim=1)
        torchaudio.save(os.path.join(out, ln['id'] + '.wav'), wav, model.sample_rate)
        shutil.copyfile(os.path.join(out, ln['id'] + '.wav'), os.path.join(takes, key(i, ln) + '.wav'))
        cache[ln['id']] = key(i, ln)
        json.dump(cache, open(cache_path, 'w', encoding='utf-8'), indent=1)
        print(f'{ln["id"]}: {wav.shape[1] / model.sample_rate:.2f}초 ({time.time() - t1:.0f}초 걸림) {ln["text"]}', flush=True)

# 문장들을 시간 순서대로 이어 붙인다 (48 kHz 모노)
lead, gap, tail = float(N.get('lead', 0.4)), float(N.get('gap', 0.35)), float(N.get('tail', 2.0))
clips, timing, cur = [], [], lead
for ln in lines:
    w, sr = torchaudio.load(os.path.join(out, ln['id'] + '.wav'))
    w = torchaudio.functional.resample(w.mean(0, keepdim=True), sr, SR_OUT)
    dur = w.shape[1] / SR_OUT
    clips.append((cur, w))
    timing.append({'id': ln['id'], 'text': ln['text'], 'start': round(cur, 3), 'end': round(cur + dur, 3)})
    cur += dur + float(ln.get('pause', gap))
end = timing[-1]['end']
D = math.ceil((end + tail) * 10) / 10 if N.get('fitDuration', True) else float(P.get('duration', 10))
if D < end:
    print(f'경고: 영상 길이 {D}초가 내레이션 끝 {end:.2f}초보다 짧습니다.', flush=True)
total = torch.zeros(1, int(round(max(D, end) * SR_OUT)))
for start, w in clips:
    a = int(round(start * SR_OUT))
    total[:, a:a + w.shape[1]] += w[:, :total.shape[1] - a]
torchaudio.save(os.path.join(out, 'voice.wav'), total.clamp(-1, 1), SR_OUT)

tp = os.path.join(proj, 'timing.json')
json.dump({'comment': 'studio/voice/narrate.py 와 align.py 가 만든다. 직접 고치지 말 것.',
           'voice': V.get('name') or os.path.basename(prompt), 'duration': D, 'end': round(end, 3),
           'lines': timing, 'words': []}, open(tp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
if N.get('fitDuration', True) and P.get('duration') != D:
    P['duration'] = D
    json.dump(P, open(os.path.join(proj, 'project.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print(f'project.json 길이를 {D}초로 맞췄습니다.', flush=True)
print(f'voice.wav {D}초 · 내레이션 {timing[0]["start"]:.2f}~{end:.2f}초 · 문장 {len(timing)}개', flush=True)
