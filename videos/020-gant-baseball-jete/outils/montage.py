"""Montage simple (règles de l'utilisateur, niche restauration) directement avec ffmpeg :
- 1er plan inchangé ; plans de 5 s max ; inversions surtout au début ; 2-3 miroirs ;
- son d'origine gardé à son volume ; fin sur l'objet terminé ;
- après le montage (≈ 62 s), 8-10 s de rushes NON utilisés à la fin (pour un 2e montage dans TikTok).
Usage (depuis la racine du dépôt) : python3 videos/020-gant-baseball-jete/outils/montage.py"""
import subprocess, json
D = "videos/020-gant-baseball-jete"
SRC = f"{D}/rushes/original/rush.mp4"
OUT = f"{D}/export/020-v1.mp4"
# (début, fin, miroir, note) — secondes du rush
# Gant noir aux lacets verts : ouverture sur le gant JETÉ sur la table (demande de l'utilisateur) ;
# chaque plan d'un seul tenant dans la source (coupes-source.txt), ≥ 1 s ; échanges de plans voisins ;
# miroirs seulement sans texte ni logo ; « Before / After » et images noires évités ; fin = gant posé.
PLANS = [
    (1.3, 2.54, False, "OUVERTURE : il jette le gant sur la table"),
    (11.5, 12.57, False, "coupe des lacets"),
    (18.86, 20.24, False, "INVERSÉ (avancé) : les lacets retirés"),
    (17.8, 18.8, False, "INVERSÉ (reculé) : on tire les lacets"),
    (21.46, 22.9, False, "le savon"),
    (25.66, 28.34, True, "INVERSÉ (avancé) + MIROIR : la mousse"),
    (22.99, 25.6, False, "INVERSÉ (reculé) : début de la mousse"),
    (28.4, 30.44, False, "la mousse sur la paume"),
    (32.53, 34.57, False, "INVERSÉ (avancé) : brossage"),
    (30.63, 32.47, False, "INVERSÉ (reculé) : brossage"),
    (34.63, 36.94, False, "la mousse sur le dos"),
    (36.99, 38.57, False, "le filet"),
    (41.16, 45.5, True, "MIROIR : on essuie le filet"),
    (50.03, 53.44, False, "séchage sur la grille"),
    (53.5, 55.64, False, "la colle"),
    (58.46, 59.8, False, "INVERSÉ (avancé) : préparation"),
    (56.93, 58.4, False, "INVERSÉ (reculé) : préparation"),
    (61.53, 63.84, False, "l'aiguille"),
    (65.43, 67.1, False, "réparation des doigts"),
    (69.56, 72.37, False, "le pot de soin"),
    (74.66, 76.77, False, "INVERSÉ (avancé) : le soin"),
    (72.43, 74.6, False, "INVERSÉ (reculé) : le soin"),
    (78.5, 79.7, False, "les nouveaux lacets verts"),
    (83.63, 85.0, False, "début du laçage"),
    (90.13, 93.6, False, "laçage à l'outil"),
    (96.36, 98.74, False, "INVERSÉ (avancé) : laçage de la paume"),
    (94.5, 96.3, False, "INVERSÉ (reculé) : la cire"),
    (101.73, 103.47, False, "laçage du filet"),
    (113.66, 115.1, False, "laçage"),
    (120.5, 122.2, False, "les derniers lacets"),
    (144.0, 146.9, False, "RÉSULTAT FINAL (sans texte incrusté)"),
]
# Rushes non utilisés, ajoutés à la fin (≈ 8,4 s), d'un seul tenant
BONUS = [
    (38.63, 41.1, False, "bonus : le filet"),
    (59.86, 61.47, False, "bonus : préparation"),
    (85.99, 87.77, False, "bonus : laçage"),
    (63.9, 65.37, False, "bonus : réparation"),
    (110.66, 111.7, False, "bonus : laçage"),
]
_coupes = [float(x) for x in open(f"{D}/outils/coupes-source.txt")]
for a, b, *_ in PLANS + BONUS:
    assert not [c for c in _coupes if a + 0.02 < c < b - 0.02], ("coupe de la source à l'intérieur d'un plan", a, b)
seq = PLANS + BONUS
for a, b, *_ in seq: assert b - a <= 5.0 + 1e-6, (a, b)
used = sorted((a, b) for a, b, *_ in PLANS)
for a, b, *_ in BONUS: assert all(b <= x or a >= y for x, y in used), ("bonus déjà utilisé", a, b)
import os, tempfile
tmp = tempfile.mkdtemp(prefix="montage020-")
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
