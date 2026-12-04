"""Montage simple (règles de l'utilisateur, niche restauration) directement avec ffmpeg :
- 1er plan inchangé ; plans de 5 s max ; inversions surtout au début ; 2-3 miroirs ;
- son d'origine gardé à son volume ; fin sur l'objet terminé ;
- après le montage (≈ 62 s), 8-10 s de rushes NON utilisés à la fin (pour un 2e montage dans TikTok).
Usage (depuis la racine du dépôt) : python3 videos/019-gant-baseball-noir/outils/montage.py"""
import subprocess, json
D = "videos/019-gant-baseball-noir"
SRC = f"{D}/rushes/original/rush.mp4"
OUT = f"{D}/export/019-v1.mp4"
# (début, fin, miroir, note) — secondes du rush
# Gant de baseball noir (Wilson) : chaque plan tient dans UN plan de la source (coupes-source.txt), ≥ 1,2 s ;
# échanges de plans voisins ; logo Wilson : miroir seulement sur des plans sans logo ;
# « Before / After » (texte incrusté) et images noires de la source évités ; fin = gant posé.
PLANS = [
    (0.2, 1.5, False, "1er plan d'origine, RACCOURCI (logo : pas de miroir)"),
    (4.33, 6.3, False, "INVERSÉ (avancé) : coupe des lacets"),
    (2.9, 4.27, False, "INVERSÉ (reculé) : coupe des lacets"),
    (9.33, 10.64, False, "coupe des lacets"),
    (20.83, 23.5, False, "le tas de vieux lacets"),
    (26.96, 28.74, False, "le savon"),
    (31.96, 33.9, True, "INVERSÉ (avancé) + MIROIR : la mousse"),
    (30.33, 31.9, False, "INVERSÉ (reculé) : début de la mousse"),
    (40.46, 43.04, False, "la mousse sur le dos"),
    (45.36, 47.44, False, "la paume nettoyée"),
    (51.5, 53.14, False, "INVERSÉ (avancé) : brossage"),
    (47.5, 49.24, False, "INVERSÉ (reculé) : brossage"),
    (56.86, 59.97, False, "séchage sur la grille"),
    (60.03, 62.5, False, "séchage"),
    (70.0, 73.5, True, "MIROIR : on bourre les doigts"),
    (74.13, 76.57, False, "le spray"),
    (83.36, 85.37, False, "INVERSÉ (avancé) : le pot de soin"),
    (79.23, 80.7, False, "INVERSÉ (reculé) : le soin"),
    (85.43, 86.67, False, "le gant nourri"),
    (89.93, 93.44, False, "les nouveaux lacets verts"),
    (93.5, 97.0, False, "le lacet dans la cire"),
    (112.73, 115.37, False, "INVERSÉ (avancé) : laçage"),
    (108.4, 110.5, False, "INVERSÉ (reculé) : laçage"),
    (115.43, 118.97, False, "laçage de la paume"),
    (145.66, 147.34, False, "laçage du filet"),
    (148.53, 151.5, False, "les derniers lacets"),
    (170.0, 172.9, False, "RÉSULTAT FINAL (sans texte incrusté)"),
]
# Rushes non utilisés, ajoutés à la fin (≈ 8,7 s), d'un seul tenant
BONUS = [
    (35.56, 37.54, False, "bonus : la mousse"),
    (64.76, 66.1, False, "bonus : soin"),
    (97.46, 100.6, False, "bonus : laçage"),
    (110.56, 112.6, False, "bonus : laçage"),
]
_coupes = [float(x) for x in open(f"{D}/outils/coupes-source.txt")]
for a, b, *_ in PLANS + BONUS:
    assert not [c for c in _coupes if a + 0.02 < c < b - 0.02], ("coupe de la source à l'intérieur d'un plan", a, b)
seq = PLANS + BONUS
for a, b, *_ in seq: assert b - a <= 5.0 + 1e-6, (a, b)
used = sorted((a, b) for a, b, *_ in PLANS)
for a, b, *_ in BONUS: assert all(b <= x or a >= y for x, y in used), ("bonus déjà utilisé", a, b)
import os, tempfile
tmp = tempfile.mkdtemp(prefix="montage019-")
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
