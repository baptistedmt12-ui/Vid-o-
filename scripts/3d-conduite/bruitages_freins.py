"""Bruitages 100 % synthétisés de la vidéo 025 → une seule piste, discrète sous la voix.
Les instants sont écrits sur le minutage de la v1 et convertis par cale() vers celui des plans actuels ; les bruitages
baissent de 6 dB sous la voix pour ne jamais masquer un mot.
Usage : python3 bruitages_freins.py <sortie.wav> -38.5 <voix.mp3>"""
import numpy as np, sys
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR = 48000; N = int(62.4*SR); mix = np.zeros((N, 2)); rng = np.random.default_rng(7)
T0 = dict(p01=0, p02=1.4, p03=4.15, p04=5.7, p05=7.95, p06=9.62, p07=11.05, p08=14.2, p09=17.55, p10=19.72, p11=21.75, p12=23.32, p13=26.35, p14=28.38, p15=30.44, p16=33.0, p17=35.04, p18=37.32, p19=39.06, p20=40.85, p21=43.62, p22=46.14, p23=48.72, p24=50.58, p25=52.28, p26=54.95, p27=57.1, p28=58.64, fin=63.0)
import re, os, subprocess
_s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'plans_freins.py')).read(); T = eval(re.search(r'^T = (dict\(.*?\))', _s, re.M).group(1)); DEC = eval(re.search(r'^DEC = (dict\(.*?\))', _s, re.M).group(1))
def cale(t):
    k = [p for p in T0 if T0[p] <= t+1e-6][-1]; return max(T[k], T[k]+t-T0[k]-DEC.get(k, 0)) if k != 'fin' else T['fin']
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def tt(d): return np.arange(int(d*SR))/SR
def nz(d): return rng.standard_normal(int(d*SR))
def norm(x): return x/(np.abs(x).max()+1e-9)
def fade(x, a=.01, b=.05):
    x = x.copy(); n, m = int(a*SR), int(b*SR); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def put(x, t, db, pan=0.):
    i = int(cale(t)*SR); x = x[:max(0, N-i)]; g = 10**(db/20); a, b = pan if isinstance(pan, tuple) else (pan, pan); p = np.linspace(a, b, len(x))
    mix[i:i+len(x), 0] += x*g*np.cos((p+1)*np.pi/4)*1.414; mix[i:i+len(x), 1] += x*g*np.sin((p+1)*np.pi/4)*1.414
def road(d, rpm=1.): t = tt(d); return fade(norm(lp(nz(d), 420)*.8+bp(nz(d), 500, 1600)*.18+.25*lp(np.sign(np.sin(2*np.pi*62*rpm*t+.4*np.sin(2*np.pi*3*t))), 300)), .06, .08)
def boom(d=1.1): t = tt(d); return norm(np.tanh(3*(nz(d)*np.exp(-t*22)+.9*np.sin(2*np.pi*(48*t+26*(1-np.exp(-t*18))/18*8))*np.exp(-t*6)))+.35*bp(nz(d), 900, 5000)*np.exp(-t*9))
def screech(d, f=880): t = tt(d); w = f*(1+.05*np.sin(2*np.pi*5.3*t)+.03*np.cumsum(nz(d))/np.sqrt(SR)); p = 2*np.pi*np.cumsum(w)/SR; return fade(norm((np.sin(p)+.5*np.sin(2.02*p)+.35*np.sin(3.01*p))*(.6+.4*bp(nz(d), 20, 90))+.35*bp(nz(d), 700, 3000)), .06, .25)
def whoosh(d=.45, hi=2600): t = tt(d); e = np.sin(np.pi*t/d)**2; return norm(bp(nz(d), 250, hi)*e)
def click(f=2100, d=.05): t = tt(d); return norm(np.sin(2*np.pi*f*t)*np.exp(-t*160)+.6*nz(d)*np.exp(-t*420))
def thud(f=85, d=.28): t = tt(d); return norm(np.sin(2*np.pi*f*t*(1-.5*t))*np.exp(-t*17)+.35*lp(nz(d), 900)*np.exp(-t*45))
def pop(f=520): t = tt(.12); return norm(np.sin(2*np.pi*(f*t+900*t*t))*np.exp(-t*34))
def buzz(): t = tt(.34); return fade(norm(lp(np.sign(np.sin(2*np.pi*132*t))+np.sign(np.sin(2*np.pi*139*t)), 900)), .008, .12)
def ding(f=1175): t = tt(.7); return norm((np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.5*t))*np.exp(-t*7))
def horn(d): t = tt(d); return fade(norm(lp(sum(np.sign(np.sin(2*np.pi*f*t)) for f in(233, 294, 349)), 1500)), .04, .3)
def hiss(d): return fade(norm(bp(nz(d), 3500, 9000)), .03, .15)
def step(): t = tt(.12); return norm(bp(nz(.12), 180, 1500)*np.exp(-t*40))
def tictac(a, b, per=.42, db=-9):
    k = 0
    while a < b: put(click(1500 if k % 2 else 1900), a, db); a += per/2; k += 1
def rale(d, f0, f1): t = tt(d); f = np.linspace(f0, f1, len(t)); return fade(norm(lp(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)), 420)), .1, .2)   # moteur
def cran(n, p, t0, db):
    for i in range(n): put(click(1700, .04), t0+i*p, db)
def graviers(d): t = tt(d); return fade(norm(bp(nz(d), 300, 3500)*(.5+.5*np.abs(lp(nz(d), 30)*12).clip(0, 1))), .04, .5)
for a, b, db in((0, 1.4, -14), (4.15, 5.7, -14), (7.95, 11.05, -14), (19.72, 23.32, -13), (23.32, 26.35, -15), (28.38, 30.44, -16), (33.0, 35.04, -17), (37.32, 39.06, -15), (40.85, 43.62, -16), (43.62, 47.5, -15), (54.95, 57.1, -17)): put(road(cale(b)-cale(a)+.05, .8), a, db)
put(thud(75), 1.95, -13); put(norm(bp(nz(.35), 200, 900)*np.exp(-tt(.35)*9)), 2.9, -9); put(thud(52, .4), 3.0, -4)
for a in(3.5, 4.0): put(thud(58, .25), a, -9)
put(click(1300, .07), 7.05, -6); put(rale(.7, 90, 25), 7.1, -13)
for i in range(5): put(thud(110, .15), 8.3+i*.24, -13)
put(boom(.8), 9.98, -9); put(fade(norm(bp(nz(1.1), 1800, 7000)*(.6+.4*np.sin(2*np.pi*23*tt(1.1)))), .02, .2), 9.98, -13)
cran(7, .03, 13.15, -9); put(thud(95), 13.33, -7); put(screech(.8), 13.4, -18)
put(screech(2.4, 930), 14.35, -14, (.3, -.3)); put(whoosh(.8, 1500), 15.2, -14)
put(click(900, .08), 18.92, -7); put(thud(120, .15), 18.93, -11)
put(rale(3.5, 55, 120), 19.75, -17); put(whoosh(.7), 21.6, -12)
put(whoosh(.5), 23.2, -13)
for a in(.62, .98, 1.30, 1.58, 1.84, 2.02): put(thud(80, .2), 26.35+a, -7)
for i in range(3): put(norm(lp(nz(.25), 500)*np.exp(-tt(.25)*12)), 28.55+i*.68, -12)
put(ding(), 30.0, -16)
for a in(31.22, 32.12, 32.3): put(click(900, .08), a, -8); put(thud(130, .14), a, -11)
put(rale(1.0, 80, 118), 31.3, -17); put(rale(2.0, 128, 88), 33.02, -14)
cran(8, .17, 35.7, -12); put(screech(.6, 700), 37.5, -20)
put(click(1300, .07), 39.93, -6); tictac(40.0, 43.6, .42, -12)
put(horn(.75), 41.05, -13); put(horn(1.2), 42.0, -14)
put(whoosh(.6), 44.75, -12); tictac(43.62, 50.5, .42, -17)
put(whoosh(.6), 46.1, -13); put(graviers(1.2), 47.95, -12); put(graviers(2.0), 49.9, -12); put(graviers(2.1), 50.5, -8); put(thud(50, .5), 51.9, -11)
put(norm(bp(nz(.3), 200, 900)*np.exp(-tt(.3)*12)), 52.5, -13); put(buzz(), 53.95, -15)
put(fade(norm(bp(nz(2.6), 2500, 6500)*np.linspace(.15, 1, int(2.6*SR))), .1, .3), 55.1, -18)
put(thud(75), 57.4, -10); put(thud(50, .45), 58.0, -4)
for a in(6.5, 11.9, 18.5): put(pop(), a, -13)
for a in(7.96, 14.2, 19.74): put(buzz(), a, -14)
for a in(2.94, 24.4, 26.8, 31.0, 35.75, 39.8, 44.85, 55.3, 58.75): put(pop(680), a, -13)
put(fade(norm(lp(nz(4.3), 500)), .4, .6), 58.64, -30)
mix = np.tanh(mix*.9)
v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[3], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32); v = np.pad(v, (0, max(0, N-len(v))))[:N]
e = np.sqrt(np.convolve(v**2, np.ones(4800)/4800, 'same')); d = np.convolve((e > .02).astype(float), np.ones(5760)/5760, 'same'); mix *= (10**(-6*d/20))[:, None]
rms = lambda x: np.sqrt((x**2).mean())
g = 10**(float(sys.argv[2])/20)/rms(mix); mix *= g; pk = np.abs(mix).max(); print("crête", round(20*np.log10(pk), 1), "dB")
wavfile.write(sys.argv[1], SR, (np.clip(mix, -1, 1)*32767).astype(np.int16))
