"""분위기 악보: score.json 의 구간(문장 id)마다 분위기 하나를 골라 말렛·하프·피치카토·패드로 음악을 깐다. 편마다 seed 로 조와 음형을 바꾼다.

score.json 예:
  {"sections": [{"from": "l1", "to": "l6", "mood": "open"}, {"from": "l7", "to": "l20", "mood": "space"}, ...],
   "ambience": [{"from": "l1", "to": "l12", "kind": "space"}, {"from": "l13", "to": "l20", "kind": "sea"}]}
분위기: open space wonder earth bright calm tension danger sad hope ending silence
  open(첫 훅, 비브라폰 9화음 + 하프 오름) · space(활로 켠 패드 + 드문 글로켄) · wonder(하프 분산화음 + 비브라폰) · earth(마림바 걷는 8분음 + 피치카토)
  bright(마림바 + 글로켄 + 셰이커 느낌) · calm(칼림바 + 패드) · tension(낮은 패드 + 팀파니 맥박 + 단조 피치카토) · danger(빨라지는 맥박 + 서스펜디드 심벌)
  sad(유리 패드 + 느린 비브라폰) · hope(하프 + 비브라폰 장조 올림) · ending(모두 장조로 모여 길게 울림)
배경: space wind sea city night rain quiet none
구간 경계는 그 문장 시작 0.4초 앞(from)과 그 문장 끝 0.6초 뒤(to). 한 문장이 두 구간에 겹치면 뒤 구간이 이긴다.
"""
import numpy as np
from mgaudio.theory import midi
from .sound import vib, mar, glk, harp, kal, pizz, pad, timp, susp, st, fadeio, windb, spacehum, surf, cityhum, crickets, rain

MOODS = ('open', 'space', 'wonder', 'earth', 'bright', 'calm', 'tension', 'danger', 'sad', 'hope', 'ending', 'silence')
NN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
def note(m): m = int(round(m)); return f"{NN[m % 12]}{m // 12 - 1}"


def resolve(score, T):
    L = {l['id']: l for l in T['lines']}; ids = [l['id'] for l in T['lines']]; out = []
    for s in score.get('sections', []):
        a, b = L.get(s.get('from')), L.get(s.get('to'))
        if not a or not b: continue
        t0 = 0.0 if s.get('from') == ids[0] else a['start'] - .4
        t1 = T['duration'] if s.get('to') == ids[-1] else b['end'] + .6
        out.append((max(0.0, t0), t1, s.get('mood', 'calm')))
    out.sort(); fixed = []
    for i, (a, b, m) in enumerate(out):
        nb = out[i + 1][0] if i + 1 < len(out) else b
        fixed.append((a, min(b, nb) if nb > a else b, m))
    return fixed


def place(TR, t0, t1, mood, rng):
    """한 구간을 채운다. TR: dict(lead, mallet, harp, bass, pad, perc) of mgaudio tracks."""
    d = t1 - t0
    if d < .8 or mood == 'silence': return
    key = 62 + int(rng.integers(-2, 3))            # 편마다 으뜸음이 조금 다르다(D 근처)
    MAJ, MIN = [0, 2, 4, 7, 9, 11], [0, 2, 3, 7, 8, 10]
    sc = MIN if mood in ('tension', 'danger', 'sad') else MAJ
    deg = lambda k, o=0: note(key + 12 * (o + k // len(sc)) + sc[k % len(sc)])
    chord = lambda root, o=0: [deg(root, o), deg(root + 2, o), deg(root + 4, o)]
    prog = [0, 4, 5, 3] if mood not in ('tension', 'danger', 'sad') else [0, 5, 3, 4]
    bar = 2.5
    def each(step, fn, start=0.0):
        t, i = t0 + start, 0
        while t < t1 - .3: fn(t, i); t += step; i += 1
    if mood == 'open':
        TR['pad'].add(pad(chord(0) + [deg(6)], d + .5, .32, 'strings'), t0)
        for k, n in enumerate(range(0, 8)): TR['harp'].add(harp(deg(n, -1), 3, .5), t0 + .1 + k * .09)
        each(bar, lambda t, i: TR['mallet'].add(vib(deg([0, 4, 2, 5][i % 4], 1), 3, .42), t + .2))
    elif mood == 'space':
        each(bar * 2, lambda t, i: TR['pad'].add(pad(chord(prog[i % 4], -1), bar * 2 + 1.2, .34, 'glass'), t))
        each(bar * 1.5, lambda t, i: TR['lead'].add(glk(deg([4, 7, 5, 9, 6][i % 5], 1), 2.4, .26), t + .6) if i % 2 == 0 else None)
    elif mood == 'wonder':
        each(bar * 2, lambda t, i: TR['pad'].add(pad(chord(prog[i % 4]), bar * 2 + 1, .26, 'air'), t))
        each(.3125, lambda t, i: TR['harp'].add(harp(deg([0, 2, 4, 7, 4, 2][i % 6] + prog[(i // 16) % 4], 0), 1.8, .34 + .08 * (i % 4 == 0)), t))
        each(bar, lambda t, i: TR['mallet'].add(vib(deg(prog[i % 4] + 4, 1), 2.6, .36), t + 1.25))
    elif mood == 'earth':
        each(.3125, lambda t, i: TR['mallet'].add(mar(deg([0, 2, 4, 2, 5, 4, 2, 1][i % 8] + prog[(i // 8) % 4], 0), .5, .42 + .1 * (i % 4 == 0)), t))
        each(.625, lambda t, i: TR['bass'].add(pizz(deg(prog[(i // 4) % 4], -2), .5, .55), t))
        each(bar * 2, lambda t, i: TR['lead'].add(glk(deg(prog[i % 4] + 7, 1), 1.6, .22), t + bar))
    elif mood == 'bright':
        each(.25, lambda t, i: TR['mallet'].add(mar(deg([0, 4, 2, 4, 5, 4, 2, 4][i % 8] + prog[(i // 8) % 4], 1), .35, .38 + .12 * (i % 4 == 0)), t))
        each(.5, lambda t, i: TR['bass'].add(pizz(deg(prog[(i // 4) % 4], -2), .4, .6), t))
        each(bar, lambda t, i: TR['lead'].add(glk(deg(prog[i % 4] + 4, 2), 1.2, .3), t + .75))
    elif mood == 'calm':
        each(bar * 2, lambda t, i: TR['pad'].add(pad(chord(prog[i % 4]), bar * 2 + 1, .24, 'warm'), t))
        each(.625, lambda t, i: TR['lead'].add(kal(deg([0, 4, 2, 5, 4, 2][i % 6] + prog[(i // 8) % 4], 1), 1.4, .34), t) if i % 3 != 2 else None)
    elif mood == 'tension':
        TR['pad'].add(pad([deg(0, -1), deg(1, -1), deg(4, -1)], d + .5, .3, 'dark'), t0)
        each(1.25, lambda t, i: TR['perc'].add(timp(.32 + .3 * (t - t0) / d), t + .2))
        each(.625, lambda t, i: TR['bass'].add(pizz(deg([0, 0, 1, 0][i % 4], -2), .4, .5), t))
        each(bar * 2, lambda t, i: TR['mallet'].add(vib(deg([5, 4][i % 2], 0), 3, .28), t + 1.25))
    elif mood == 'danger':
        TR['pad'].add(pad([deg(0, -1), deg(1, -1), deg(3, -1)], d + .5, .34, 'dark'), t0)
        t, i = t0, 0
        while t < t1 - .2: TR['perc'].add(timp(.35 + .45 * (t - t0) / d), t); t += max(.28, .8 - .5 * (t - t0) / d); i += 1
        if d > 2.5: TR['perc'].add(susp(min(3, d - .5), .5), t1 - min(3, d - .5))
    elif mood == 'sad':
        each(bar * 2, lambda t, i: TR['pad'].add(pad(chord(prog[i % 4], -1), bar * 2 + 1.5, .28, 'glass'), t))
        each(bar, lambda t, i: TR['mallet'].add(vib(deg([4, 3, 2, 1][i % 4], 1), 3.4, .32), t + .5))
    elif mood in ('hope', 'ending'):
        each(bar * 2, lambda t, i: TR['pad'].add(pad(chord(prog[i % 4]) + [deg(prog[i % 4] + 6)], bar * 2 + 1.5, .3, 'strings'), t))
        each(.3125, lambda t, i: TR['harp'].add(harp(deg([0, 2, 4, 7, 9, 7, 4, 2][i % 8] + prog[(i // 16) % 4], 0), 2, .3), t))
        each(bar, lambda t, i: TR['mallet'].add(vib(deg(prog[i % 4] + [4, 5, 7, 4][i % 4], 1), 3, .4), t + .3))
        if mood == 'ending': TR['lead'].add(glk(deg(7, 1), 3, .34), max(t0, t1 - 3.2))


def ambience(track, T, score):
    L = {l['id']: l for l in T['lines']}
    for a in score.get('ambience', []):
        x, y = L.get(a.get('from')), L.get(a.get('to'))
        if not x or not y: continue
        t0, t1 = max(0, x['start'] - .5), y['end'] + .8; d = t1 - t0; k = a.get('kind', 'quiet'); sd = int(t0 * 10)
        if d < 1 or k == 'none': continue
        if k == 'space': track.add(st(fadeio(spacehum(d, sd), d) * .05), t0)
        elif k == 'wind': track.add(st(fadeio(windb(d, sd, 160, 700), d) * .1), t0)
        elif k == 'sea': track.add(st(fadeio(surf(d, sd), d) * .09, -.2), t0); track.add(st(fadeio(windb(d, sd + 1), d) * .04), t0)
        elif k == 'city': track.add(st(fadeio(cityhum(d, sd), d) * .07), t0)
        elif k == 'night': track.add(st(fadeio(crickets(d, sd), d) * .018, .25), t0); track.add(st(fadeio(windb(d, sd + 1, 110, 380), d) * .05), t0)
        elif k == 'rain': track.add(st(fadeio(rain(d, sd), d) * .06), t0)
        else: track.add(st(fadeio(windb(d, sd, 160, 600), d) * .05), t0)
