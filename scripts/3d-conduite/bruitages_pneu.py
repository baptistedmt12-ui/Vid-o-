"""Bruitages 100 % synthétisés de la vidéo 024 → une seule piste, volontairement discrète sous la voix."""
import numpy as np, sys
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR = 48000; N = int(62.4*SR); mix = np.zeros((N, 2)); rng = np.random.default_rng(7)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def tt(d): return np.arange(int(d*SR))/SR
def nz(d): return rng.standard_normal(int(d*SR))
def norm(x): return x/(np.abs(x).max()+1e-9)
def fade(x, a=.01, b=.05):
    x = x.copy(); n, m = int(a*SR), int(b*SR); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def put(x, t, db, pan=0.):
    i = int(t*SR); x = x[:max(0, N-i)]; g = 10**(db/20); a, b = pan if isinstance(pan, tuple) else (pan, pan); p = np.linspace(a, b, len(x))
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
# roulement continu selon les plans
for a, b, db in((0, 2.5, -14), (2.5, 4.66, -12), (9.55, 12.3, -15), (19.6, 22.5, -14), (22.5, 27.4, -15), (30.5, 32.35, -13), (36.9, 38.55, -16), (38.55, 42.9, -18), (55.3, 57.66, -13)): put(road(b-a+.05, .75 if a > 30 else 1), a, db)
put(boom(1.4), 2.5, -3); put(hiss(.8), 2.55, -17)
fl = tt(1.9); put(fade(norm(lp(nz(1.9), 500)*(np.sin(2*np.pi*13*fl) > .3)), .02, .2), 2.7, -12)          # lambeaux qui claquent
put(whoosh(.3), 5.3, -13); put(thud(70), 5.58, -6); put(screech(.7), 5.7, -17)
put(screech(2.5, 930), 6.75, -14, (.3, -.3)); put(whoosh(.8, 1500), 7.6, -14)
put(whoosh(.4), 10.5, -11); put(screech(1.3, 1010), 10.8, -17)
put(whoosh(.7), 12.4, -11); put(boom(.9), 13.75, -8); put(norm(bp(nz(.9), 1500, 7000)*np.exp(-tt(.9)*6)), 13.76, -15)
for i in range(9): put(click(3100, .04), 14.75+i*.24, -14)
hd = 1.3; put(horn(hd), 17.45, -13, (-.4, .5)); t = tt(2.3); put(fade(norm(lp(nz(2.3), 700)*np.exp(-((t-.95)/.45)**2)), .1, .3), 17.0, -5, (-.6, .8)); put(whoosh(.6), 17.75, -8)
put(whoosh(.5), 19.5, -13)
put(norm(bp(nz(.25), 200, 900)*np.exp(-tt(.25)*16)), 23.5, -11)
for a in(25.6, 26.4): put(screech(.5, 700), a, -21)
t = tt(1.9); put(fade(norm(lp(np.sign(np.sin(2*np.pi*np.cumsum(115-32*t/1.9)/SR)), 420)), .1, .2), 30.45, -15)      # frein moteur
put(whoosh(.5, 900), 28.3, -16); put(buzz(), 29.5, -17)
put(click(1300, .07), 34.17, -6); t = tt(.3); put(norm(np.sin(2*np.pi*(700-700*t)*t)*np.exp(-t*9)), 34.22, -15)
put(click(1300, .07), 35.92, -6); tictac(36.0, 38.5, .42, -10); tictac(38.55, 43.3, .42, -17)
put(screech(.45, 640), 42.2, -22); put(thud(60), 42.95, -12)
put(whoosh(.5), 43.75, -11); put(norm(bp(nz(.3), 2000, 7000)*np.exp(-tt(.3)*12)), 44.3, -14)
put(thud(120), 45.42, -9)
for i in range(4): put(step(), 45.95+i*.26, -12)
put(fade(norm(lp(nz(2.0), 700)*np.exp(-((tt(2.0)-1.0)/.4)**2)), .1, .3), 46.4, -13, (.2, .8))
for i in range(5): put(step(), 47.8+i*.3, -13)
put(fade(norm(lp(nz(1.8), 700)*np.exp(-((tt(1.8)-.7)/.4)**2)), .1, .3), 47.6, -10, (-.2, .8))
put(click(1100, .08), 50.22, -9)
for a in(50.6, 51.15): t = tt(.32); put(fade(np.sin(2*np.pi*440*t), .02, .04), a, -19)
put(hiss(1.3), 53.0, -19); put(ding(), 54.4, -15)
put(fade(norm(bp(nz(2.2), 2500, 6500)*np.linspace(.1, 1, int(2.2*SR))), .1, .02), 55.45, -20); put(boom(1.2), 57.66, -4)
# étiquettes
for a in(5.3, 10.4, 15.3): put(pop(), a, -13)
for a in(6.66, 12.36, 17.1): put(buzz(), a, -14)
for a in(20.6, 23.1, 28.2, 32.6, 35.75, 40.1, 44.1, 47.62, 50.1, 53.2, 58.4): put(pop(680), a, -13)
# ambiance douce à la fin
t = tt(4.1); put(fade(norm(lp(nz(4.1), 500)), .4, .6), 58.25, -30)
mix = np.tanh(mix*.9)
rms = lambda x: np.sqrt((x**2).mean())
g = 10**(float(sys.argv[2])/20)/rms(mix); mix *= g; pk = np.abs(mix).max(); print("crête", round(20*np.log10(pk), 1), "dB")
wavfile.write(sys.argv[1], SR, (np.clip(mix, -1, 1)*32767).astype(np.int16))
