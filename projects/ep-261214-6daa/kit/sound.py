"""'지구와 우주' 시리즈 소리: 말렛·하프·피치카토·패드(VCSL CC0 샘플 + 합성), 배경(우주 울림·바람·파도·도시·풀벌레), 작은 기계 효과음.
mgaudio 가 sys.path 에 있어야 한다. 쓰는 법은 audio.py 참고. 녹음 샘플은 mgaudio 에 딸린 VCSL(CC0)만 쓴다."""
import numpy as np
from mgaudio import samples, pluck, fm, synth
from mgaudio import filters as F
from mgaudio.core import Sound, SR, pink, brown
from mgaudio.theory import hz, midi
R = np.random.default_rng(2026)
st = lambda y, pan=0.0: Sound(np.stack([y * np.cos((pan + 1) * np.pi / 4) * 1.414, y * np.sin((pan + 1) * np.pi / 4) * 1.414]).astype(np.float32))
tt_ = lambda d: np.arange(int(d * SR)) / SR


def _inst(key, note, dur, vel):
    try: return samples.inst(key).play(note, dur=dur, vel=vel)
    except Exception:
        kind = {'vibraphone': 'vibes', 'marimba': 'marimba', 'glock': 'glock', 'kalimba': 'kalimba'}.get(key)
        if kind in ('vibes', 'marimba', 'kalimba'): return fm.mallet(note, dur, vel, kind)
        if kind == 'glock': return fm.bell(note, dur, vel, 'glock')
        return pluck.harp(note, dur, vel)


# ── 악기 ──
def vib(n, d=2.0, v=.6): return _inst('vibraphone', n, d, v)
def mar(n, d=.8, v=.6): return _inst('marimba', n, d, v)
def glk(n, d=1.6, v=.5): return _inst('glock', n, d, v)
def harp(n, d=2.5, v=.6): return _inst('harp', n, d, v)
def kal(n, d=1.2, v=.5): return _inst('kalimba', n, d, v)
def pizz(n, d=.6, v=.6): return pluck.pizz(n, d, v)
def pad(notes, d, v=.4, kind='glass'): return synth.pad(notes, d, v, kind=kind)
def timp(v=.6):
    try: return samples.hit('timpani', vel=v)
    except Exception: t = tt_(1.4); return st(np.sin(2 * np.pi * (62 * t + 10 * .1 * (1 - np.exp(-t / .1)))) * np.exp(-t / .5) * v)
def susp(d=2.0, v=.5):   # 서스펜디드 심벌 크레셴도(뛰어들기 전)
    t = tt_(d); y = F.hpf(R.standard_normal(len(t)), 3000) * (t / d) ** 2.2 * v * .5; return st(y)


# ── 배경 ──
def fadeio(x, d): n = x.shape[-1]; k = int(min(1.1, d / 3) * SR); e = np.ones(n); e[:k] = np.linspace(0, 1, k); e[-k:] = np.linspace(1, 0, k); return x * e
def windb(d, sd, lo=180, hi=900): n = int(d * SR); x = F.bpf(pink(n, seed=sd), lo, hi); t = np.arange(n) / SR; return x / np.abs(x).max() * (.55 + .45 * np.sin(2 * np.pi * .11 * t + sd) * np.sin(2 * np.pi * .041 * t))
def spacehum(d, sd):   # 우주: 아주 낮은 울림 + 높은 공기(소리 없는 우주를 '조용한 울림'으로)
    n = int(d * SR); t = np.arange(n) / SR; x = F.lpf(brown(n, seed=sd), 140); x = x / (np.abs(x).max() + 1e-9) * .7 + .25 * np.sin(2 * np.pi * 55 * t) * (.6 + .4 * np.sin(2 * np.pi * .07 * t)); return x
def surf(d, sd):   # 파도: 잡음 덩어리가 7~9초마다 밀려왔다 빠진다
    n = int(d * SR); t = np.arange(n) / SR; x = F.bpf(pink(n, seed=sd), 250, 3800); e = .25 + .75 * np.clip(np.sin(2 * np.pi * t / (7.5 + sd % 3) + sd), 0, 1) ** 2; return x / np.abs(x).max() * e
def cityhum(d, sd):   # 먼 도시: 낮은 차 소리
    n = int(d * SR); x = F.bpf(pink(n, seed=sd), 80, 700); t = np.arange(n) / SR; return x / np.abs(x).max() * (.7 + .3 * np.sin(2 * np.pi * .05 * t))
def crickets(d, sd): n = int(d * SR); t = np.arange(n) / SR; y = np.zeros(n); [y.__iadd__(g * np.sin(2 * np.pi * f * t) * (np.sin(2 * np.pi * 27 * t + p) > .1) * np.clip(np.sin(2 * np.pi * r * t + p) * 3, 0, 1)) for f, r, g, p in ((4150, .82, .6, 0), (4480, .67, .4, 2), (3900, .9, .25, 4))]; return F.lpf(y, 6500)
def rain(d, sd): n = int(d * SR); x = F.bpf(pink(n, seed=sd), 900, 7000); return x / np.abs(x).max()


# ── 효과음 ──
def nz(d, lo, hi, tau, v=1): t = tt_(d); return F.bpf(R.standard_normal(len(t)), lo, hi) * np.exp(-t / tau) * v
def ping(f, d=1.2, v=.3, pan=0): t = tt_(d); y = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (d * .3 / r ** .6)) for r, a in ((1, 1), (2.76, .5), (5.4, .22))); return st(y * v, pan)
def blip(i=0, v=.22):   # 시선 점선의 점 하나: 점마다 반음씩 오른다
    f = 880 * 2 ** (min(i, 24) / 12); t = tt_(.12); y = np.sin(2 * np.pi * f * t) * np.exp(-t / .03); return st(y * v, -.2 + .02 * (i % 20))
def servo(d=.4, up=True, v=.4):   # 렌즈 모터
    t = tt_(d); f = (520 if up else 760) + (240 if up else -240) * (t / d); ph = np.cumsum(f) / SR; y = (np.sign(np.sin(2 * np.pi * ph)) * .3 + np.sin(2 * np.pi * ph * 2) * .2) * np.clip(t / .03, 0, 1) * np.clip((d - t) / .05, 0, 1); return st(F.lpf(y, 2600) * v, .25)
def click(v=.5): t = tt_(.08); y = nz(.08, 2000, 8000, .004, 1) + .4 * np.sin(2 * np.pi * 1800 * t) * np.exp(-t / .006); return st(y * v)
def lock(v=.5):   # 링이 잠김: 딸깍 + 짧은 종
    def st2(s): a = s.data; return a if a.ndim == 2 else np.stack([a, a])
    y = np.zeros((2, int(1.6 * SR)), np.float32); c = st2(click(.7)); y[:, :c.shape[1]] += c; b = st2(glk('E6', 1.4, .45)); k = int(.04 * SR); m = min(b.shape[1], y.shape[1] - k); y[:, k:k + m] += b[:, :m]; return Sound(y * v)
def pop(v=.5): t = tt_(.16); f = 300 + 900 * np.exp(-t / .02); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .04); return st(y * v)
def boom(v=.8): t = tt_(2.5); y = np.sin(2 * np.pi * (38 * t + 30 * .2 * (1 - np.exp(-t / .2)))) * np.exp(-t / .8) + .5 * F.lpf(R.standard_normal(len(t)), 300) * np.exp(-t / .4); return st(y * v)
def rumble(d=2.0, v=.6): t = tt_(d); y = F.lpf(brown(len(t), seed=4), 120) * np.sin(np.pi * t / d) ** .6; y = y / (np.abs(y).max() + 1e-9); return st(y * v)
def vanish(v=.5):   # 사라짐: 거꾸로 빨려드는 쉬익 + 높은 반짝
    t = tt_(.9); y = F.bpf(R.standard_normal(len(t)), 1500, 7000) * (t / .9) ** 2.5; y[-int(.05 * SR):] *= np.linspace(1, 0, int(.05 * SR)); return st(y * v * .6)
