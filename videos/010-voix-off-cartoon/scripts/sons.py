"""Musique et bruitages cartoon de la vidéo 010, entièrement synthétisés (numpy, aucune banque de sons).
Usage : python3 sons.py <dossier_sortie> <durée_s>"""
import sys, wave, numpy as np
ONLY_SFX = len(sys.argv) > 3
SR = 48000
out, DUR = sys.argv[1], float(sys.argv[2])
rng = np.random.default_rng(10)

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

if ONLY_SFX: sys.exit(0)
# --- musique (110 BPM, Do majeur, I–V–vi–IV) ---
BPM = 110; beat = 60 / BPM; N = int(SR * DUR)
L = np.zeros(N); R = np.zeros(N)
def add(x, start, pan=0.0, g=1.0):
    s = int(start * SR); e = min(N, s + len(x))
    if s >= N: return
    L[s:e] += x[:e-s] * g * (1 - max(0, pan)); R[s:e] += x[:e-s] * g * (1 + min(0, pan))
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def marimba(m, d=0.5):
    tt = t(d); f = mtof(m)
    return (np.sin(2*np.pi*f*tt) + 0.25*np.sin(2*np.pi*4*f*tt)*np.exp(-tt*30)) * env(len(tt), 0.002, 0.18)
def bass(m, d):
    tt = t(d); f = mtof(m)
    x = np.sin(2*np.pi*f*tt) + 0.3*np.sin(2*np.pi*2*f*tt)
    return x * np.minimum(1, tt/0.01) * np.exp(-tt*2.2)
def kick():
    tt = t(0.25); return np.sin(2*np.pi*np.cumsum(50+100*np.exp(-tt*30))/SR) * np.exp(-tt*14)
def hat():
    x = rng.standard_normal(int(SR*0.05)); x = x - lp(x, 0.3); return x * env(len(x), 0.0005, 0.012)
def snap():
    x = rng.standard_normal(int(SR*0.12)); x = x - lp(x, 0.08); return x * env(len(x), 0.001, 0.035)
chords = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [60, 64, 69]), (41, [60, 65, 69])]
melody = [72, 76, 79, 76, 74, 71, 74, 79, 72, 76, 81, 79, 77, 76, 74, 72]
bar = 4 * beat; nbars = int(DUR / bar) + 1
for b in range(nbars):
    t0 = b * bar; root, ch = chords[b % 4]
    for q in range(4):
        tq = t0 + q * beat
        add(kick(), tq, 0, 0.55 if q in (0, 2) else 0.0)
        if q in (1, 3): add(snap(), tq, 0.1, 0.22)
        add(hat(), tq + beat / 2, -0.4, 0.12)
        add(bass(root if q != 3 else root + 7, beat * 0.95), tq, 0, 0.35)
    for e in range(8):  # arpège en croches
        add(marimba(ch[(e if e < 4 else 6 - e) % 3] + (12 if e % 4 == 3 else 0), 0.4), t0 + e * beat / 2, 0.35 if e % 2 else -0.35, 0.18)
    if b % 2 == 1:
        for i, m in enumerate(melody[(b // 2 % 2) * 8:(b // 2 % 2) * 8 + 8]):
            add(marimba(m, 0.6), t0 + i * beat / 2, 0, 0.2)
fade = np.minimum(1, np.minimum(np.arange(N) / (SR * 0.5), (N - np.arange(N)) / (SR * 2.0)))
save("musique", np.stack([L * fade, R * fade], 1), stereo=True)
print("ok")
