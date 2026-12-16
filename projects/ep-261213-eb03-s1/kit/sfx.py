"""그림 사건(window.EV → events.json) → 효과음. 모든 소리는 합성이거나 mgaudio 에 딸린 VCSL(CC0) 샘플이다.
play(EV, X, HX, DUR): X 는 효과음 트랙(가까운 울림), HX 는 넓은 울림 트랙.
알아듣는 사건 이름(KIT.md §8):
  루페·장치: blink servo(up) click lock pop tick sight(n: 점 수, dur) ring
  장면: whoosh(d) dive(d) cloud vanish appear sparkle chime bell ident strike
  자연: boom rumble(d) wave splash wind(d) thunder heartbeat
  강조: hit(kind: timp|glock|harp) silence(d)
"""
import numpy as np
from mgaudio import sfx
from mgaudio import filters as F
from mgaudio.core import SR
from .sound import *  # noqa: F401,F403
from .sound import R, st, tt_


def play(EV, X, HX, DUR):
    for e in EV:
        try: _one(e, X, HX, DUR)
        except Exception as ex: print(f"효과음 건너뜀: {e} ({ex})")


def _one(e, X, HX, DUR):
    t, y = e['t'], e['type']
    A = lambda s, g=0, d=0., trk=X: trk.add(s, max(0., t + d), gain=g) if 0 <= t + d < DUR - .1 else None
    if y == 'blink': A(click(.35), -16)
    elif y == 'servo': A(servo(e.get('d', .4), e.get('up', True)), -12)
    elif y == 'click': A(click(.6), -10)
    elif y == 'lock' or y == 'ring': A(lock(.6), -9, 0, HX)
    elif y == 'pop': A(pop(.6), -12)
    elif y == 'tick': A(sfx.tick('wood'), -16)
    elif y == 'sight':
        n = int(e.get('n', 12)); dur = float(e.get('dur', .7))
        for i in range(n): A(blip(i), -15, dur * i / n)
    elif y == 'whoosh': A(sfx.whoosh(max(.3, e.get('d', .6)), 'air'), -12)
    elif y == 'dive': A(susp(max(.6, e.get('d', 1.2) * .7), .5), -12, 0, HX); A(sfx.whoosh(max(.5, e.get('d', 1.2)), 'sci'), -14); A(timp(.5), -10, e.get('d', 1.2), HX)
    elif y == 'cloud': A(sfx.whoosh(1.2, 'soft'), -10); A(sfx.whoosh(1.0, 'air'), -16, .3)
    elif y == 'vanish': A(vanish(.8), -8); A(sfx.shimmer_hit('E6'), -16, .85, HX)
    elif y == 'appear': A(sfx.magic(.8), -16, 0, HX)
    elif y == 'sparkle': A(sfx.sparkle(min(2.0, e.get('d', 1.0))), -20, 0, HX)
    elif y == 'chime': A(ping(1568, 1.2, .14, .1), -14, 0, HX); A(ping(2349, 1.0, .08, .2), -16, .06, HX)
    elif y == 'bell': A(glk('A5', 2.4, .5), -8, 0, HX)
    elif y == 'ident': [A(glk(n, 1.8, .45), -10, i * .09, HX) for i, n in enumerate(('D5', 'A5', 'D6'))]; A(timp(.4), -12, 0, HX)
    elif y == 'strike': A(sfx.swish(.3), -10); A(click(.5), -12, .25)
    elif y == 'boom': A(boom(.9), -4, 0, HX)
    elif y == 'rumble': A(rumble(e.get('d', 2.0), .7), -6, 0, HX)
    elif y == 'wave': A(st(surf(2.4, 7) * .6), -10)
    elif y == 'splash': A(sfx.splash(1.0), -10)
    elif y == 'wind': A(st(windb(e.get('d', 2.0), 9, 200, 1400) * .5), -10)
    elif y == 'thunder': A(boom(.7), -6, 0, HX); A(st(F.lpf(R.standard_normal(int(2.5 * SR)), 900) * np.exp(-tt_(2.5) / .7) * .5), -10, .05, HX)
    elif y == 'heartbeat': A(sfx.heartbeat(60), -12)
    elif y == 'hit':
        k = e.get('kind', 'timp')
        if k == 'timp': A(timp(.7), -6, 0, HX)
        elif k == 'glock': A(glk('D6', 2.0, .6), -8, 0, HX)
        elif k == 'harp': [A(harp(n, 2.4, .5), -8, i * .06, HX) for i, n in enumerate(('D4', 'F#4', 'A4', 'D5'))]
