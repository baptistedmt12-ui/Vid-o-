"""Montage simple (règles de l'utilisateur, niche restauration) directement avec ffmpeg :
- 1er plan inchangé ; plans de 5 s max ; inversions surtout au début ; 2-3 miroirs ;
- son d'origine gardé à son volume ; fin sur l'objet terminé ;
- après le montage (≈ 62 s), 8-10 s de rushes NON utilisés à la fin (pour un 2e montage dans TikTok).
Usage (depuis la racine du dépôt) : python3 videos/021-gant-baseball-turquoise/outils/montage.py"""
import subprocess, json
D = "videos/021-gant-baseball-turquoise"
SRC = f"{D}/rushes/original/rush.mp4"
OUT = f"{D}/export/021-v1.mp4"
# (début, fin, miroir, note) — secondes du rush
# Gant turquoise (Rawlings) : chaque plan d'un seul tenant dans la source (coupes-source.txt), ≥ 1 s ;
# échanges de plans voisins ; miroirs seulement sans logo ni texte ; « Before / After » et images noires évités.
PLANS = [
    (0.0, 1.03, True, "1er plan d'origine (gardé entier, micro-coupe de la source à 0,53 s), retravaillé en MIROIR"),
    (3.46, 5.87, False, "INVERSÉ (avancé) : le gant pris sur l'étagère"),
    (2.13, 3.4, False, "INVERSÉ (reculé) : l'étiquette du gant"),
    (5.96, 7.37, False, "on commence"),
    (15.93, 18.94, False, "INVERSÉ (avancé) : coupe des lacets"),
    (14.43, 15.87, False, "INVERSÉ (reculé) : coupe des lacets"),
    (20.3, 22.27, False, "le tas de vieux lacets"),
    (28.2, 30.5, False, "le savon"),
    (34.96, 36.64, False, "INVERSÉ (avancé) : la mousse"),
    (31.0, 34.9, False, "INVERSÉ (reculé) : la mousse sur le dos"),
    (38.63, 40.57, True, "MIROIR : la mousse sur la paume"),
    (42.43, 45.27, False, "INVERSÉ (avancé) : brossage"),
    (40.63, 42.34, False, "INVERSÉ (reculé) : brossage"),
    (48.13, 51.34, False, "brossage des doigts"),
    (55.5, 57.9, False, "nettoyage de l'intérieur"),
    (67.63, 70.77, False, "séchage sur la grille"),
    (73.8, 75.54, False, "le spray"),
    (75.6, 77.3, False, "on fait pénétrer"),
    (79.13, 80.4, False, "INVERSÉ (avancé) : le pot de soin"),
    (77.36, 79.07, False, "INVERSÉ (reculé) : le soin"),
    (85.0, 88.0, False, "la nouvelle pièce de cuir"),
    (88.86, 91.6, False, "les nouveaux lacets"),
    (95.66, 96.74, False, "INVERSÉ (avancé) : laçage"),
    (94.5, 95.6, False, "INVERSÉ (reculé) : laçage"),
    (97.96, 99.57, False, "la cire"),
    (101.1, 103.04, False, "laçage"),
    (106.03, 109.0, False, "laçage à l'outil"),
    (110.2, 113.67, False, "laçage de la paume"),
    (173.7, 176.7, False, "RÉSULTAT FINAL (sans texte incrusté)"),
]
# Rushes non utilisés, ajoutés à la fin (≈ 8,8 s), d'un seul tenant
BONUS = [
    (25.56, 26.8, False, "bonus : le gant"),
    (45.33, 48.07, False, "bonus : brossage"),
    (61.16, 63.17, False, "bonus : nettoyage"),
    (143.16, 145.97, False, "bonus : finitions"),
]
_coupes = [float(x) for x in open(f"{D}/outils/coupes-source.txt")]
for a, b, *_ in (PLANS + BONUS)[1:]:
    assert not [c for c in _coupes if a + 0.02 < c < b - 0.02], ("coupe de la source à l'intérieur d'un plan", a, b)
seq = PLANS + BONUS
for a, b, *_ in seq: assert b - a <= 5.0 + 1e-6, (a, b)
used = sorted((a, b) for a, b, *_ in PLANS)
for a, b, *_ in BONUS: assert all(b <= x or a >= y for x, y in used), ("bonus déjà utilisé", a, b)
import os, tempfile
tmp = tempfile.mkdtemp(prefix="montage021-")
liste = []
for i, (a, b, m, _) in enumerate(seq):
    d = b - a; seg = f"{tmp}/p{i:02d}.mkv"
    vf = ("hflip," if m else "") + "fps=30,format=yuv420p"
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
