"""Montage simple (règles de l'utilisateur, niche restauration) directement avec ffmpeg :
- 1er plan inchangé ; plans de 5 s max ; inversions surtout au début ; 2-3 miroirs ;
- son d'origine gardé à son volume ; fin sur l'objet terminé ;
- après le montage (≈ 62 s), 8-10 s de rushes NON utilisés à la fin (pour un 2e montage dans TikTok).
Usage (depuis la racine du dépôt) : python3 videos/018-gant-baseball-3/outils/montage.py"""
import subprocess, json
D = "videos/018-gant-baseball-3"
SRC = f"{D}/rushes/original/rush.mp4"
OUT = f"{D}/export/018-v2.mp4"
# (début, fin, miroir, note) — secondes du rush
# Gant de baseball n° 3 (Rawlings) : chaque plan = le meilleur passage de sa séquence ; 6 échanges de plans voisins ;
# progression : lacets coupés → retirés → savon → séchage → soin → nouvelle pièce → relaçage → résultat.
# Logo « R » visible : jamais de miroir sur les plans où il apparaît (1er plan raccourci à la place).
# Plans « Before / After » (texte incrusté) et images noires de la source évités ; fin = gant posé, sans texte.
# v2 : chaque plan tient dans UN SEUL plan de la source (bornes calées sur les coupes de la source,
# `coupes-source.txt`) → plus aucun fragment de moins d'1 s, qui faisait « cut raté ».
PLANS = [
    (0.3, 2.2, False, "1er plan d'origine, RACCOURCI (logo R : pas de miroir)"),
    (6.8, 8.7, False, "INVERSÉ (avancé) : coupe des lacets"),
    (4.33, 5.75, False, "INVERSÉ (reculé) : coupe des lacets"),
    (11.6, 13.4, False, "coupe des lacets de près"),
    (19.43, 20.87, False, "INVERSÉ (avancé) : on tire les lacets"),
    (17.63, 18.87, False, "INVERSÉ (reculé) : on tire les lacets"),
    (23.6, 24.97, False, "les derniers lacets"),
    (25.93, 27.53, False, "le savon"),
    (37.36, 39.67, True, "INVERSÉ (avancé) + MIROIR : la mousse sur le dos"),
    (28.6, 32.17, False, "INVERSÉ (reculé) : la mousse sur la paume"),
    (34.13, 35.77, False, "brossage"),
    (41.63, 43.13, False, "brossage du gant"),
    (45.1, 48.0, False, "séchage sur la grille"),
    (55.33, 57.87, False, "INVERSÉ (avancé) : le soin au pinceau"),
    (50.93, 52.27, False, "INVERSÉ (reculé) : le pot de soin"),
    (60.46, 63.37, False, "le soin"),
    (65.36, 68.3, False, "on fait pénétrer le soin"),
    (77.63, 80.87, False, "INVERSÉ (avancé) : les bobines de nouveaux lacets"),
    (72.3, 75.4, False, "INVERSÉ (reculé) : la nouvelle pièce de cuir"),
    (81.5, 85.0, True, "MIROIR : début du laçage"),
    (100.0, 102.67, False, "INVERSÉ (avancé) : la cire dans la paume"),
    (91.43, 94.97, False, "INVERSÉ (reculé) : le lacet dans la cire"),
    (102.73, 105.73, False, "on tasse la cire"),
    (106.0, 109.5, False, "laçage à l'aiguille"),
    (147.45, 150.8, False, "laçage du filet"),
    (168.35, 170.6, False, "RÉSULTAT FINAL (sans texte incrusté)"),
]
# Rushes non utilisés, ajoutés à la fin (≈ 8,5 s), eux aussi d'un seul tenant
BONUS = [
    (13.46, 14.74, False, "bonus : coupe des lacets"),
    (43.2, 45.03, False, "bonus : brossage"),
    (63.43, 65.3, False, "bonus : le soin"),
    (75.46, 77.57, False, "bonus : pièce de cuir"),
    (112.66, 113.74, False, "bonus : laçage"),
]
_coupes = [float(x) for x in open(f"{D}/outils/coupes-source.txt")]
for a, b, *_ in PLANS + BONUS:
    assert not [c for c in _coupes if a + 0.02 < c < b - 0.02], ("coupe de la source à l'intérieur d'un plan", a, b)
seq = PLANS + BONUS
for a, b, *_ in seq: assert b - a <= 5.0 + 1e-6, (a, b)
used = sorted((a, b) for a, b, *_ in PLANS)
for a, b, *_ in BONUS: assert all(b <= x or a >= y for x, y in used), ("bonus déjà utilisé", a, b)
import os, tempfile
tmp = tempfile.mkdtemp(prefix="montage018-")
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
