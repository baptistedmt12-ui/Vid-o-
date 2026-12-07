"""Musique et bruitages de la vidéo 011 (version cartoon + version nuit), entièrement synthétisés (numpy, aucune banque de sons).
Usage : python3 sons.py <dossier_sortie> <durée_s>"""
import sys, wave, numpy as np
ONLY_SFX = len(sys.argv) > 3
SR = 48000
out, DUR = sys.argv[1], float(sys.argv[2])
rng = np.random.default_rng(11)

def save(name, x, stereo=False):
    x = np.asarray(x, np.float64)
    peak = np.max(np.abs(x)) or 1
    x = x / peak * 0.89
    if not stereo: x = np.stack([x, x], 1)
    with wave.open(f"{out}/{name}.wav", "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())

def t(d): return np.arange(int(SR * d)) / SR
def env(n, a=0.005, r=0.2):
    tt = np.arange(n) / SR
    return np.minimum(1, tt / max(a, 1e-4)) * np.exp(-tt / r)
def sweep(f0, f1, d, curve=1.0):
    tt = t(d); f = f0 + (f1 - f0) * (tt / d) ** curve
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def lp(x, k):  # passe-bas simple (moyenne mobile exponentielle)
    y = np.zeros_like(x); a = k; acc = 0.0
    for i, v in enumerate(x): acc += a * (v - acc); y[i] = acc
    return y

# --- bruitages ---
d = 0.12; save("pop", sweep(900, 300, d, 0.5) * env(int(SR*d), 0.001, 0.03))
d = 0.55
n = rng.standard_normal(int(SR*d)); tt = t(d)
w = np.zeros_like(n); acc = 0; 
for i in range(len(n)):
    k = 0.02 + 0.35 * np.sin(np.pi * i / len(n)) ** 2
    acc += k * (n[i] - acc); w[i] = acc
save("whoosh", w * np.sin(np.pi * tt / d) ** 2)
d = 0.6; tt = t(d)
boing = np.sin(2*np.pi*np.cumsum(220 + 120*np.sin(2*np.pi*14*tt)*np.exp(-tt*4))/SR) * env(len(tt), 0.002, 0.25)
save("boing", boing)
d = 1.2; tt = t(d)
ding = sum(a*np.sin(2*np.pi*f*tt)*np.exp(-tt*k) for f,a,k in [(1318,1,3),(2637,.4,5),(3951,.15,7),(1975,.3,4)])
save("ding", ding * np.minimum(1, tt/0.002))
d = 0.35; tt = t(d)
thud = (np.sin(2*np.pi*np.cumsum(120*np.exp(-tt*9)+45)/SR) + 0.3*lp(rng.standard_normal(len(tt)), 0.1)) * env(len(tt), 0.001, 0.09)
save("impact", thud)
d = 0.7; save("slide", sweep(400, 1600, d, 1.6) * np.sin(np.pi*t(d)/d)**0.5 * (1+0.05*np.sin(2*np.pi*7*t(d))))
d = 0.45; tt = t(d)
honk = sum(np.sign(np.sin(2*np.pi*f*tt))*0.5 for f in (370, 466)); honk = lp(honk, 0.15)
save("honk", honk * np.minimum(1, tt/0.01) * np.minimum(1, (d-tt)/0.03))
d = 0.08; save("tick", lp(rng.standard_normal(int(SR*d)), 0.6) * env(int(SR*d), 0.0005, 0.012))
d = 1.0; tt = t(d)
spark = np.zeros_like(tt)
for k in range(9):
    s0 = int(SR * k * 0.07); f = 2000 + 300 * k
    seg = np.sin(2*np.pi*f*tt[:len(tt)-s0]) * np.exp(-tt[:len(tt)-s0]*12)
    spark[s0:] += seg * 0.5
save("sparkle", spark)
d = 0.5; tt = t(d)
save("blink", (np.sign(np.sin(2*np.pi*1000*tt))*0.3) * ((tt % 0.25) < 0.04))

# --- variantes (pour ne pas entendre toujours le même son) ---
d = 0.10; save("pop2", sweep(1300, 500, d, 0.5) * env(int(SR*d), 0.001, 0.025))
d = 0.14; save("pop3", sweep(600, 180, d, 0.6) * env(int(SR*d), 0.001, 0.04))
d = 0.3; tt = t(d)
n = rng.standard_normal(int(SR*d)); w2 = np.zeros_like(n); acc = 0
for i in range(len(n)):
    k = 0.05 + 0.5 * (i / len(n)) ** 2
    acc += k * (n[i] - acc); w2[i] = acc
save("whoosh2", w2 * np.sin(np.pi * tt / d) ** 3)
d = 0.4; tt = t(d)
save("swish", sweep(300, 900, d, 0.7) * np.sin(np.pi * tt / d) ** 2 * 0.4 + 0.3 * w2[:len(tt)] if len(w2) >= len(tt) else sweep(300, 900, d))
d = 1.0; tt = t(d)
save("ding2", sum(a*np.sin(2*np.pi*f*tt)*np.exp(-tt*k) for f,a,k in [(1047,1,3.5),(2093,.35,6),(1568,.3,4.5)]) * np.minimum(1, tt/0.002))
d = 0.5; tt = t(d)
save("boing2", np.sin(2*np.pi*np.cumsum(330 + 160*np.sin(2*np.pi*18*tt)*np.exp(-tt*6))/SR) * env(len(tt), 0.002, 0.18))
d = 0.07; save("tick2", lp(rng.standard_normal(int(SR*d)), 0.35) * env(int(SR*d), 0.0005, 0.01))
d = 0.3; tt = t(d)
save("thump", np.sin(2*np.pi*np.cumsum(90*np.exp(-tt*7)+40)/SR) * env(len(tt), 0.001, 0.07))
d = 0.22; tt = t(d)
beep = lp(sum(np.sign(np.sin(2*np.pi*f*tt))*0.5 for f in (440, 554)), 0.08)
save("beep", beep * np.minimum(1, tt/0.01) * np.minimum(1, (d-tt)/0.03))


# --- sons de pluie / route (vidéo 011) ---
def bandnoise(d, k1, k2):
    n = rng.standard_normal(int(SR*d)); a = lp(n, k1); return a - lp(a, k2)
d = 6.0; tt = t(d)
rain = bandnoise(d, 0.6, 0.05) * 0.5
drops = np.zeros(len(tt))
for _ in range(900):
    i = rng.integers(0, len(tt) - 800); drops[i:i+800] += rng.standard_normal(800) * np.exp(-np.arange(800)/60) * rng.uniform(0.1, 0.6)
x = rain + lp(drops, 0.5) * 0.6
fade = int(SR*0.5); x[:fade] *= np.linspace(0, 1, fade); x[-fade:] *= np.linspace(1, 0, fade)
save("pluie", x)
d = 0.7; tt = t(d)
save("splash", bandnoise(d, 0.5, 0.03) * env(len(tt), 0.005, 0.18) + 0.3*np.sin(2*np.pi*np.cumsum(500*np.exp(-tt*6)+100)/SR)*env(len(tt), 0.002, 0.08))
d = 0.9; tt = t(d)
scr = sum(np.sin(2*np.pi*np.cumsum(f*(1+0.02*np.sin(2*np.pi*23*tt)))/SR) for f in (1900, 2350, 3100)) + 0.4*bandnoise(d, 0.7, 0.2)
save("crissement", scr * np.minimum(1, tt/0.04) * np.minimum(1, (d-tt)/0.2))
d = 1.0; tt = t(d)
f = 70 + 160 * np.sin(np.pi * np.minimum(1, tt/0.7) / 2) ** 2
rev = sum(np.sign(np.sin(2*np.pi*np.cumsum(f*h)/SR))/h for h in (1, 2, 3))
save("moteur", lp(rev, 0.08) * np.minimum(1, tt/0.05) * np.minimum(1, (d-tt)/0.25))
d = 2.0; tt = t(d)
save("tonnerre", lp(bandnoise(d, 0.08, 0.005), 0.2) * (np.exp(-tt*2) + 0.5*np.exp(-np.maximum(0, tt-0.3)*3)*(tt > 0.3)))
d = 1.0; tt = t(d)
save("montee", bandnoise(d, 0.5, 0.02) * (tt/d)**2 + 0.3*sweep(200, 800, d, 2) * (tt/d)**2)
d = 0.5; tt = t(d)
save("grave", np.sin(2*np.pi*np.cumsum(60*np.exp(-tt*3)+30)/SR) * env(len(tt), 0.002, 0.15) + 0.2*bandnoise(d, 0.2, 0.05)*env(len(tt), 0.001, 0.03))
d = 0.25; tt = t(d)
save("clic", (np.sin(2*np.pi*2400*tt) + 0.5*np.sin(2*np.pi*3600*tt)) * env(len(tt), 0.0005, 0.02))
d = 0.45; tt = t(d)
w3 = bandnoise(d, 0.25, 0.04) * np.sin(np.pi * tt / d) ** 2
save("souffle", w3)
if ONLY_SFX: sys.exit(0)

# --- musiques ---
BPM_STYLE = {"cartoon": 116, "nuit": 96}
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def render(style):
    BPM = BPM_STYLE[style]; beat = 60 / BPM; N = int(SR * DUR)
    L = np.zeros(N); R = np.zeros(N)
    def add(x, start, pan=0.0, g=1.0):
        s0 = int(start * SR); e = min(N, s0 + len(x))
        if s0 >= N or s0 < 0: return
        L[s0:e] += x[:e-s0] * g * (1 - max(0, pan)); R[s0:e] += x[:e-s0] * g * (1 + min(0, pan))
    def pluck(m, d=0.4, bright=30):
        tt = t(d); f = mtof(m)
        return (np.sin(2*np.pi*f*tt) + 0.25*np.sin(2*np.pi*4*f*tt)*np.exp(-tt*bright)) * env(len(tt), 0.002, 0.16)
    def kick():
        tt = t(0.3); return np.sin(2*np.pi*np.cumsum(45+110*np.exp(-tt*28))/SR) * np.exp(-tt*10)
    def hat(k=0.012):
        x = rng.standard_normal(int(SR*0.06)); x = x - lp(x, 0.3); return x * env(len(x), 0.0005, k)
    def snap():
        x = rng.standard_normal(int(SR*0.15)); x = x - lp(x, 0.08); return x * env(len(x), 0.001, 0.04)
    bar = 4 * beat; nbars = int(DUR / bar) + 1
    if style == "cartoon":
        chords = [(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [55, 60, 64]), (43, [55, 59, 62])]  # la m – Fa – Do – Sol
        for b in range(nbars):
            t0 = b * bar; root, ch = chords[b % 4]
            for q in range(4):
                tq = t0 + q * beat
                if q in (0, 2): add(kick(), tq, 0, 0.5)
                if q in (1, 3): add(snap(), tq, 0.1, 0.2)
                add(hat(), tq + beat / 2, -0.4, 0.1)
                tt = t(beat * 0.45); add(np.sin(2*np.pi*mtof(root)*tt)*np.exp(-tt*5), tq, 0, 0.35)
                tt = t(beat * 0.3); add(np.sin(2*np.pi*mtof(root+12)*tt)*np.exp(-tt*9), tq + beat/2, 0, 0.18)
            for e in range(8):
                add(pluck(ch[[0, 1, 2, 1, 0, 2, 1, 2][e]] + 12, 0.35), t0 + e * beat / 2, 0.35 if e % 2 else -0.35, 0.16)
            if b % 4 in (1, 3):
                mel = [76, 74, 72, 74, 76, 79, 76, 72] if b % 4 == 1 else [72, 74, 76, 77, 76, 74, 72, 71]
                for i, m in enumerate(mel): add(pluck(m, 0.5, 20), t0 + i * beat / 2, 0, 0.17)
    else:
        chords = [(33, [57, 60, 64]), (29, [53, 57, 60]), (36, [55, 60, 64]), (31, [55, 59, 62])]  # la m – Fa – Do – Sol, sombre
        for b in range(nbars):
            t0 = b * bar; root, ch = chords[b % 4]
            tt = t(bar)
            pad = sum(np.sin(2*np.pi*mtof(m)*tt*(1+d)) for m in ch for d in (-0.003, 0.003)) / 6
            add(pad * np.minimum(1, tt/0.6) * np.minimum(1, (bar-tt)/0.6), t0, 0, 0.16)
            for e in range(16):
                ts = t0 + e * beat / 4
                tt = t(beat/4); sub = np.sin(2*np.pi*mtof(root)*tt) * np.exp(-tt*6) * (1 if e % 4 == 0 else 0.55)
                add(sub, ts, 0, 0.42)
                if b >= 1: add(hat(0.008), ts, 0.3 if e % 2 else -0.3, 0.05 if e % 2 else 0.09)
            for q in range(4):
                if b >= 2 and q in (0, 2): add(kick(), t0 + q * beat, 0, 0.45)
                if b >= 2 and q in (1, 3): add(snap(), t0 + q * beat, 0, 0.14)
            for e in range(8):
                if e in (0, 3, 6): add(pluck(ch[e % 3] + 12, 0.6, 60) * 0.7, t0 + e * beat / 2, 0.4 - 0.1 * e, 0.12)
    fade = np.minimum(1, np.minimum(np.arange(N) / (SR * 0.5), (N - np.arange(N)) / (SR * 2.0)))
    save("musique-" + style, np.stack([L * fade, R * fade], 1), stereo=True)
render("cartoon"); render("nuit")
print("ok")
