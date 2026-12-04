"""Bruitages cartoon + petite musique, entièrement synthétisés (aucun son extérieur).

Usage : python3 generer_sons.py <dossier_sortie> <durée_musique_s>
Produit : <nom>.wav pour chaque bruitage + musique.wav
"""
import sys
import wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
OUT = Path(sys.argv[1])
MUSIC_LEN = float(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(10)


def t_(d):
    return np.arange(int(SR * d)) / SR


def env(d, a=0.005, decay=8.0):
    t = t_(d)
    e = np.exp(-decay * t)
    na = max(1, int(a * SR))
    e[:na] *= np.linspace(0, 1, na)
    return e


def chirp(f0, f1, d, curve="exp"):
    t = t_(d)
    if curve == "exp":
        f = f0 * (f1 / f0) ** (t / d)
    else:
        f = f0 + (f1 - f0) * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def band(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], btype="band", fs=SR, output="sos"), x)


def low(x, fc, order=2):
    return sosfilt(butter(order, fc, btype="low", fs=SR, output="sos"), x)


def high(x, fc, order=2):
    return sosfilt(butter(order, fc, btype="high", fs=SR, output="sos"), x)


def save(name, x, peak=0.9):
    x = np.asarray(x, dtype=np.float64)
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    fade = min(len(x), int(0.01 * SR))
    x[-fade:] *= np.linspace(1, 0, fade)
    st = np.stack([x, x], 1)
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())


def noise(d):
    return rng.standard_normal(int(SR * d))


# --- Bruitages ----------------------------------------------------------------
save("pop", chirp(900, 220, 0.09) * env(0.09, 0.001, 40) + 0.3 * high(noise(0.09), 3000) * env(0.09, 0.001, 120), 0.7)
save("pop2", chirp(500, 1300, 0.08) * env(0.08, 0.001, 35), 0.6)

# whoosh : bruit filtré dont la bande balaie
def whoosh(d, f0, f1, name, peak):
    n = noise(d)
    seg = 24
    out = np.zeros_like(n)
    L = len(n) // seg
    for i in range(seg):
        fc = f0 * (f1 / f0) ** (i / (seg - 1))
        part = band(n, fc * 0.6, min(fc * 1.6, SR / 2 - 100))[i * L:(i + 1) * L]
        out[i * L:(i + 1) * L] = part
    t = t_(d)
    shape = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5
    save(name, out * shape, peak)

whoosh(0.32, 500, 4000, "whoosh", 0.5)
whoosh(0.26, 3000, 600, "swish", 0.45)
whoosh(0.5, 300, 2500, "whoosh_long", 0.55)

# boing : ressort
t = t_(0.55)
f = 180 + 120 * np.sin(2 * np.pi * 11 * t) * np.exp(-5 * t) + 90 * t
save("boing", np.sin(2 * np.pi * np.cumsum(f) / SR) * env(0.55, 0.002, 5.5), 0.6)

# flûte à coulisse (montée / descente)
for name, f0, f1 in (("slide_up", 380, 1400), ("slide_down", 1300, 330)):
    d = 0.45
    t = t_(d)
    f = f0 * (f1 / f0) ** (t / d) * (1 + 0.025 * np.sin(2 * np.pi * 7 * t))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.15 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    e = np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.08)
    save(name, s * e, 0.45)

# ding (cloche)
t = t_(1.2)
s = sum(a * np.sin(2 * np.pi * 1320 * r * t) * np.exp(-k * t) for a, r, k in ((1, 1, 3), (0.5, 2.76, 6), (0.25, 5.4, 9)))
save("ding", s * env(1.2, 0.001, 0), 0.5)

# tampon / impact
d = 0.3
s = chirp(140, 45, d) * env(d, 0.001, 14) + 0.5 * low(noise(d), 1200) * env(d, 0.001, 40)
save("stamp", s, 0.85)

# tic
save("tick", high(noise(0.03), 2500) * env(0.03, 0.0005, 200), 0.5)

# battement de cœur
hb = np.zeros(int(SR * 0.55))
for st_, amp in ((0, 1), (0.2, 0.75)):
    th = chirp(70, 40, 0.14) * env(0.14, 0.002, 25) * amp
    i = int(st_ * SR)
    hb[i:i + len(th)] += th
save("heart", hb, 0.9)

# bulle
save("bubble", chirp(300, 1100, 0.07) * env(0.07, 0.001, 30), 0.5)

# roulement de tambour + crash
d = 0.9
roll = np.zeros(int(SR * d))
k = 0.0
while k < d - 0.03:
    hit = band(noise(0.04), 800, 6000) * env(0.04, 0.0005, 70)
    i = int(k * SR)
    roll[i:i + len(hit)] += hit * (0.3 + 0.7 * k / d)
    k += 0.035
crash = high(noise(1.0), 3000) * env(1.0, 0.001, 3.5)
save("drumroll", np.concatenate([roll, crash * 1.3]), 0.6)

# ta-da (accord majeur, cuivre doux)
def brass(freq, d):
    t = t_(d)
    saw = sum(np.sin(2 * np.pi * freq * h * t) / h for h in range(1, 8))
    return saw * np.minimum(1, t / 0.02) * np.exp(-1.5 * t)

tada = np.zeros(int(SR * 1.3))
for st_, ch in ((0, (523.25, 659.25, 783.99)), (0.14, (659.25, 783.99, 1046.5))):
    i = int(st_ * SR)
    s = sum(brass(fq, 1.1) for fq in ch)
    tada[i:i + len(s)] += s
save("tada", low(tada, 3500), 0.55)

# klaxon de vélo (honk) pour les « pas de… »
d = 0.22
t = t_(d)
s = np.sign(np.sin(2 * np.pi * 420 * t)) * 0.5 + np.sign(np.sin(2 * np.pi * 530 * t)) * 0.5
save("buzz", low(s, 2000) * np.minimum(1, t / 0.01) * np.minimum(1, (d - t) / 0.03), 0.35)

# bâillement descendant (fatigue)
d = 0.6
t = t_(d)
f = 420 * (180 / 420) ** (t / d)
s = np.sin(2 * np.pi * np.cumsum(f) / SR)
save("yawn", low(np.tanh(3 * s), 1500) * np.sin(np.pi * t / d), 0.4)

# scintillement (étoiles / magie)
sp = np.zeros(int(SR * 0.7))
for i, fq in enumerate((1760, 2093, 2637, 3136, 3520)):
    s = np.sin(2 * np.pi * fq * t_(0.3)) * env(0.3, 0.001, 14)
    j = int(i * 0.07 * SR)
    sp[j:j + len(s)] += s
save("sparkle", sp, 0.4)

# clic de clavier / bulle de commentaire
save("click", band(noise(0.02), 1500, 6000) * env(0.02, 0.0005, 250), 0.5)

# --- Musique (ukulélé synthétique, 112 bpm) -------------------------------------
BPM = 112
beat = 60 / BPM
N = int(SR * MUSIC_LEN)
mus = np.zeros(N)


def pluck(freq, d, bright=0.5):
    """Karplus-Strong."""
    n = int(SR * d)
    p = int(SR / freq)
    buf = rng.uniform(-1, 1, p)
    buf = low(buf, 2000 + 6000 * bright, 1)
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return out


def add(x, start):
    i = int(start * SR)
    if i >= N:
        return
    seg = x[: N - i]
    mus[i:i + len(seg)] += seg


note = lambda m: 440 * 2 ** ((m - 69) / 12)
# I – vi – IV – V en Do
chords = [(60, 64, 67), (57, 60, 64), (53, 57, 60), (55, 59, 62)]
bass = [36, 33, 29, 31]
pattern = [0, 1, 2, 1, 0, 2, 1, 2]  # arpège en croches
cache = {}
bars = int(MUSIC_LEN / (4 * beat)) + 1
for b in range(bars):
    ch = chords[b % 4]
    t0 = b * 4 * beat
    for k, idx in enumerate(pattern):
        m = ch[idx] + (12 if k in (3, 6) else 0)
        if m not in cache:
            cache[m] = pluck(note(m), 0.6, 0.6)
        add(cache[m] * (0.55 if k % 2 else 0.75), t0 + k * beat / 2)
    bm = bass[b % 4]
    for k in (0, 2, 2.5):
        key = ("b", bm)
        if key not in cache:
            tb = t_(0.45)
            cache[key] = low(np.tanh(2 * np.sin(2 * np.pi * note(bm + 12) * tb)), 600) * np.exp(-5 * tb) * np.minimum(1, tb / 0.005)
        add(cache[key] * 0.8, t0 + k * beat)
    # batterie légère
    kick = chirp(110, 45, 0.18) * env(0.18, 0.001, 18)
    hat = high(noise(0.05), 7000) * env(0.05, 0.0005, 90)
    snap = band(noise(0.12), 1200, 5000) * env(0.12, 0.001, 30)
    for k in (0, 2):
        add(kick * 0.9, t0 + k * beat)
    for k in (1, 3):
        add(snap * 0.35, t0 + k * beat)
    for k in range(8):
        add(hat * (0.25 if k % 2 else 0.15), t0 + k * beat / 2)

fade = int(0.4 * SR)
mus[-fade:] *= np.linspace(1, 0, fade)
mus[: int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))
save("musique", mus, 0.8)
print("ok")
