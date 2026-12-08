"""Montage simple (règles de l'utilisateur, niche restauration) directement avec ffmpeg :
- 1er plan inchangé ; plans de 5 s max ; inversions surtout au début ; 2-3 miroirs ;
- son d'origine gardé à son volume ; fin sur l'objet terminé ;
- après le montage (≈ 62 s), 8-10 s de rushes NON utilisés à la fin (pour un 2e montage dans TikTok).
Usage (depuis la racine du dépôt) : python3 videos/024-gant-bleu/outils/montage.py"""
import subprocess, json
D = "videos/024-gant-bleu"
SRC = f"{D}/rushes/original/rush.mp4"
OUT = f"{D}/export/024-v1.mp4"
# (début, fin, miroir, note) — secondes du rush
# Gant bleu Rawlings (source 720p, 2 min 48) : 20 premières secondes 100 % rapides (coupe des lacets montée en
# coupes serrées par la source, gardée EN BLOC « SÉQUENCE », jamais recoupée) ; ensuite plans ≥ 1 s d'un seul
# tenant ; échanges de plans voisins ; miroirs jamais sur « Rawlings » ni le prénom brodé.
# Before / After (texte) et images noires évités ; fin = gant posé. 720p → 1080p (lanczos).
PLANS = [
    (0.0, 1.74, False, "1er plan d'origine"),
    (7.5, 12.4, False, "SÉQUENCE rapide : on coupe les lacets"),
    (1.8, 4.0, False, "INVERSÉ (reculé) : le gant en main"),
    (14.0, 18.9, True, "SÉQUENCE rapide + MIROIR : coupe des lacets de près"),
    (20.0, 24.9, False, "SÉQUENCE rapide : on arrache les lacets"),
    (29.53, 32.24, False, "INVERSÉ (avancé) : le tas de vieux lacets"),
    (25.0, 28.0, False, "SÉQUENCE rapide : derniers lacets retirés"),
    (33.96, 35.37, False, "INVERSÉ (avancé) : le savon"),
    (32.3, 33.9, False, "INVERSÉ (reculé) : le pot"),
    (36.99, 38.3, False, "INVERSÉ (avancé) : la mousse"),
    (35.43, 36.94, False, "INVERSÉ (reculé) : la mousse"),
    (38.36, 39.8, True, "MIROIR : brossage"),
    (41.6, 43.27, False, "INVERSÉ (avancé) : brossage de la paume"),
    (39.86, 41.54, False, "INVERSÉ (reculé) : brossage"),
    (43.33, 45.1, True, "MIROIR : la mousse sur les doigts"),
    (57.23, 59.5, False, "l'étiquette nettoyée"),
    (67.56, 70.0, False, "INVERSÉ (avancé) : le soin à la brosse"),
    (66.1, 67.5, False, "INVERSÉ (reculé) : le spray"),
    (71.86, 74.77, False, "le soin"),
    (81.4, 82.9, False, "INVERSÉ (avancé) : on fait pénétrer"),
    (79.93, 81.34, False, "INVERSÉ (reculé) : on frotte"),
    (94.6, 97.6, False, "laçage à l'outil"),
    (104.73, 107.84, False, "laçage des doigts"),
    (137.97, 139.74, False, "laçage du filet"),
    (142.76, 145.3, False, "derniers lacets"),
    (164.6, 167.7, False, "RÉSULTAT FINAL (sans texte incrusté)"),
]
# Rushes non utilisés, ajoutés à la fin (≈ 8 s)
BONUS = [
    (46.96, 48.37, False, "bonus : mousse"),
    (53.33, 55.27, False, "bonus : le prénom"),
    (60.33, 62.54, False, "bonus : l'étiquette"),
    (107.9, 109.94, False, "bonus : laçage"),
]
_coupes = [float(x) for x in open(f"{D}/outils/coupes-source.txt")]
for a, b, _m, note in (PLANS + BONUS)[1:]:
    if note.startswith("SÉQUENCE"): continue
    assert not [c for c in _coupes if a + 0.02 < c < b - 0.02], ("coupe de la source à l'intérieur d'un plan", a, b)
seq = PLANS + BONUS
for a, b, *_ in seq: assert b - a <= 5.0 + 1e-6, (a, b)
used = sorted((a, b) for a, b, *_ in PLANS)
for a, b, *_ in BONUS: assert all(b <= x or a >= y for x, y in used), ("bonus déjà utilisé", a, b)
import os, tempfile
tmp = tempfile.mkdtemp(prefix="montage024-")
liste = []
for i, (a, b, m, _) in enumerate(seq):
    d = b - a; seg = f"{tmp}/p{i:02d}.mkv"
    vf = ("hflip," if m else "") + "scale=1080:1920:flags=lanczos,fps=30,format=yuv420p"  # source 720p → 1080p
    af = f"afade=t=in:d=0.01,afade=t=out:st={d - 0.012:.3f}:d=0.012"
    # découpe précise, sans perte (x264 qp 0 + PCM) : un plan à la fois pour ménager la mémoire
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a}", "-i", SRC, "-t", f"{d}", "-vf", vf, "-af", af,
                    "-c:v", "libx264", "-qp", "0", "-preset", "ultrafast", "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2", seg], check=True)
    liste.append(f"file '{seg}'")
open(f"{tmp}/liste.txt", "w").write("\n".join(liste) + "\n")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{tmp}/liste.txt",
                "-c:v", "libx264", "-crf", "14", "-preset", "slow", "-pix_fmt", "yuv420p", "-r", "30",
                "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", OUT], check=True)
for x in os.listdir(tmp): os.remove(f"{tmp}/{x}")
os.rmdir(tmp)
tm = sum(b - a for a, b, *_ in PLANS); tb = sum(b - a for a, b, *_ in BONUS)
print(f"montage {tm:.1f} s + bonus {tb:.1f} s = {tm + tb:.1f} s ; {len(PLANS)} plans, plus long {max(b - a for a, b, *_ in PLANS):.1f} s")
