"""Montage simple (règles de l'utilisateur, niche restauration) directement avec ffmpeg :
- 1er plan inchangé ; plans de 5 s max ; inversions surtout au début ; 2-3 miroirs ;
- son d'origine gardé à son volume ; fin sur l'objet terminé ;
- après le montage (≈ 62 s), 8-10 s de rushes NON utilisés à la fin (pour un 2e montage dans TikTok).
Usage (depuis la racine du dépôt) : python3 videos/017-gant-baseball-2/outils/montage.py"""
import subprocess, json
D = "videos/017-gant-baseball-2"
SRC = f"{D}/rushes/original/rush.mp4"
OUT = f"{D}/export/017-v1.mp4"
# (début, fin, miroir, note) — secondes du rush
# Gant de baseball n° 2 : chaque plan = le meilleur passage de sa séquence ; inversions de plans voisins ;
# progression : vieux lacets coupés → retirés → nettoyage → séchage → soin → nouvelle pièce de cuir → relaçage → résultat.
# Le logo « SSK » est visible : pas de miroir sur les plans où il apparaît (1er plan raccourci à la place).
# Plans « Before… / After » de la source (texte incrusté) non utilisés ; fin = gant posé, sans texte.
PLANS = [
    (0.3, 2.6, False, "1er plan d'origine, RACCOURCI (logo SSK : pas de miroir)"),
    (9.5, 12.5, False, "INVERSÉ (avancé) : coupe des lacets de près"),
    (5.0, 8.0, False, "INVERSÉ (reculé) : coupe des lacets"),
    (18.0, 21.0, False, "on tire les vieux lacets"),
    (24.0, 27.0, False, "le gant sans ses lacets"),
    (31.0, 33.5, False, "le savon"),
    (42.0, 45.0, True, "INVERSÉ (avancé) + MIROIR : brossage du dos"),
    (35.0, 38.0, False, "INVERSÉ (reculé) : brossage de la paume"),
    (49.5, 52.5, False, "séchage sur la grille"),
    (62.0, 65.0, False, "INVERSÉ (avancé) : le pot de soin"),
    (56.0, 59.0, False, "INVERSÉ (reculé) : le soin au pinceau"),
    (79.5, 82.5, False, "les bobines de nouveaux lacets"),
    (86.6, 88.7, False, "INVERSÉ (avancé) : le lacet passé dans la cire"),
    (84.0, 86.4, True, "INVERSÉ (reculé) + MIROIR : début du laçage"),
    (95.0, 98.0, False, "découpe de la nouvelle pièce de cuir"),
    (107.5, 111.0, False, "perçage et ponçage de la pièce"),
    (118.0, 121.5, False, "on glisse la pièce dans le gant"),
    (123.0, 126.0, False, "relaçage"),
    (141.0, 144.0, False, "laçage du filet"),
    (147.0, 150.0, False, "laçage de la poche"),
    (153.0, 155.5, False, "les bouts de lacets au briquet"),
    (174.35, 177.35, False, "RÉSULTAT FINAL (sans texte incrusté)"),
]
# Rushes non utilisés, ajoutés à la fin (≈ 7,5 s)
BONUS = [
    (14.9, 17.5, False, "bonus : retrait des lacets"),
    (100.0, 102.4, False, "bonus : découpe du cuir"),
    (135.0, 137.5, False, "bonus : relaçage"),
]
seq = PLANS + BONUS
for a, b, *_ in seq: assert b - a <= 5.0 + 1e-6, (a, b)
used = sorted((a, b) for a, b, *_ in PLANS)
for a, b, *_ in BONUS: assert all(b <= x or a >= y for x, y in used), ("bonus déjà utilisé", a, b)
import os, tempfile
tmp = tempfile.mkdtemp(prefix="montage017-")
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
