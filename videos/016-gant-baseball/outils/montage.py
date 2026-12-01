"""Montage simple (règles de l'utilisateur, niche restauration) directement avec ffmpeg :
- 1er plan inchangé ; plans de 5 s max ; inversions surtout au début ; 2-3 miroirs ;
- son d'origine gardé à son volume ; fin sur l'objet terminé ;
- après le montage (≈ 62 s), 8-10 s de rushes NON utilisés à la fin (pour un 2e montage dans TikTok).
Usage (depuis la racine du dépôt) : python3 videos/016-gant-baseball/outils/montage.py"""
import subprocess, json
D = "videos/016-gant-baseball"
SRC = f"{D}/rushes/original/rush.mp4"
OUT = f"{D}/export/016-v1.mp4"
# (début, fin, miroir, note) — secondes du rush
# Gant de baseball : chaque plan = le meilleur passage (3-4 s) de sa séquence ; inversions de plans voisins,
# progression gardée : vieux lacets → retirés → nettoyage → séchage → soin → nouveaux lacets → résultat.
# (Les plans « Before / After » de la source ont du texte incrusté : non utilisés.)
PLANS = [
    (0.0, 1.6, True, "1er plan d'origine, retravaillé en MIROIR"),
    (8.0, 11.0, False, "INVERSÉ (avancé) : il coupe les vieux lacets au cutter"),
    (3.5, 6.0, False, "INVERSÉ (reculé) : on coupe les lacets"),
    (16.0, 19.5, False, "on tire les lacets"),
    (24.0, 26.5, False, "le tas de vieux lacets"),
    (31.5, 33.8, False, "le nettoyant"),
    (44.5, 48.5, False, "INVERSÉ (avancé) : brossage de la paume à la mousse"),
    (34.5, 37.5, True, "INVERSÉ (reculé) + MIROIR : la mousse sur le dos du gant"),
    (50.0, 54.0, False, "nettoyage de la sangle HOPE"),
    (58.0, 60.5, False, "on essuie l'intérieur"),
    (68.0, 71.0, False, "le gant sèche sur la grille"),
    (82.2, 84.0, False, "INVERSÉ (avancé) : le pot de soin"),
    (75.5, 78.5, False, "INVERSÉ (reculé) : le soin au pinceau"),
    (84.5, 87.5, False, "on fait pénétrer le soin"),
    (88.2, 89.8, False, "les nouveaux lacets"),
    (94.0, 97.0, False, "INVERSÉ (avancé) : le lacet dans la cire"),
    (90.6, 93.6, True, "INVERSÉ (reculé) + MIROIR : on commence le laçage"),
    (109.0, 112.0, False, "laçage de la paume"),
    (119.0, 122.0, False, "laçage du filet"),
    (125.5, 128.5, False, "laçage de la poche"),
    (131.5, 135.0, False, "on coupe le surplus de lacet"),
    (156.6, 160.0, False, "RÉSULTAT FINAL (sans texte incrusté)"),
]
# Rushes non utilisés, ajoutés à la fin (≈ 7,5 s)
BONUS = [
    (12.0, 14.5, False, "bonus : retrait des lacets"),
    (40.0, 43.0, False, "bonus : la mousse"),
    (101.0, 103.0, False, "bonus : la balle en bois"),
]
seq = PLANS + BONUS
for a, b, *_ in seq: assert b - a <= 5.0 + 1e-6, (a, b)
used = sorted((a, b) for a, b, *_ in PLANS)
for a, b, *_ in BONUS: assert all(b <= x or a >= y for x, y in used), ("bonus déjà utilisé", a, b)
import os, tempfile
tmp = tempfile.mkdtemp(prefix="montage016-")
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
