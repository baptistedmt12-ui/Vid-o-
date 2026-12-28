"""Contrôle approfondi d'une voix off AVANT montage : chaque phrase est réécoutée seule (sans contexte), comparée au script,
avec la certitude de chaque mot, la hauteur de la voix, les mots avalés et les blancs.
Usage : python3 scripts/controle_voix.py <modele_whisper> <audio> <texte.txt>"""
import sys, re, subprocess, unicodedata, difflib, numpy as np
from faster_whisper import WhisperModel
mod, A, T = sys.argv[1:4]; txt = open(T).read(); SR = 16000
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', A, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
m = WhisperModel(mod, device='cpu', compute_type='int8', cpu_threads=2)
kw = dict(language='fr', word_timestamps=True, beam_size=5, condition_on_previous_text=False)
nrm = lambda s: re.findall(r"[a-z0-9]+", ''.join(c for c in unicodedata.normalize('NFD', s.lower().replace('œ', 'oe')) if unicodedata.category(c) != 'Mn'))
W = [w for g in m.transcribe(x, **kw)[0] for w in g.words]
def f0(a, b):
    r = []
    for i in range(int(a*SR), min(int(b*SR), len(x))-800, 160):
        y = x[i:i+800]
        if np.sqrt((y**2).mean()) < .02: continue
        y = y-y.mean(); c = np.correlate(y, y, 'full')[799:]; k = SR//300+np.argmax(c[SR//300:SR//70])
        if c[k]/c[0] > .6: r.append(SR/k)
    return r
seg, cur = [], [W[0]]
for p, w in zip(W, W[1:]):
    if w.start-p.end > .16 and (w.start-cur[0].start) > .5: seg.append(cur); cur = []
    cur.append(w)
seg.append(cur); isole = []
for s in seg:
    a, b = max(0, s[0].start-.12), s[-1].end+.15; y = np.pad(x[int(a*SR):int(b*SR)], 4800)
    ws = [w for g in m.transcribe(y, **kw)[0] for w in g.words]; isole += [w.word for w in ws]; h = f0(a, b)
    bas = [f"{w.word.strip()}={w.probability:.2f}" for w in ws if w.probability < .7]
    print(f"{a:6.2f}-{b:6.2f} F0 {np.median(h) if h else 0:4.0f} Hz fin {np.median(h[-12:]) if h else 0:4.0f} |{''.join(w.word for w in ws)} | {' '.join(bas)}")
a, b = nrm(txt), nrm(' '.join(isole))
print('ÉCARTS avec le script :'); [print('  script', a[i:j], '→ entendu', b[k:l]) for t, i, j, k, l in difflib.SequenceMatcher(None, a, b, False).get_opcodes() if t != 'equal']
