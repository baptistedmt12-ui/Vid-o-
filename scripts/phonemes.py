"""Écoute « au son » : transcrit les phonèmes réellement prononcés (modèle français Cnam-LMSSC/wav2vec2-french-phonemizer),
sans deviner les mots. Usage : python3 scripts/phonemes.py <dossier_modele> <audio>…"""
import sys, json, subprocess, numpy as np, torch
from transformers import Wav2Vec2ForCTC
D = sys.argv[1]; m = Wav2Vec2ForCTC.from_pretrained(D).eval(); V = {v: k for k, v in json.load(open(D+'/vocab.json')).items()}; pad = m.config.pad_token_id
for A in sys.argv[2:]:
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', A, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
    x = (x-x.mean())/x.std(); print('==', A)
    with torch.no_grad(): P = m(torch.tensor(x)[None]).logits[0].softmax(-1)
    c, i = P.max(-1); last = -1; mot, t0, faible = '', 0, ''; lig = []
    for k, (a, p) in enumerate(zip(i.tolist(), c.tolist())):
        if a != last and a != pad:
            s = V.get(a, '')
            if s == '|' or s == ' ':
                if mot: lig.append(f'{t0:.2f}:{mot}{faible}'); mot = faible = ''
            elif not s.startswith('<') and not s.startswith('['):
                if not mot: t0 = k*.02
                mot += s
                if p < .6: faible += f'({s}?{p:.2f})'
        last = a
    if mot: lig.append(f'{t0:.2f}:{mot}{faible}')
    print(' '.join(lig))
