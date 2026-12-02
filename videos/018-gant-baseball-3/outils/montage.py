"""Montage simple (règles de l'utilisateur, niche restauration) directement avec ffmpeg :
- 1er plan inchangé ; plans de 5 s max ; inversions surtout au début ; 2-3 miroirs ;
- son d'origine gardé à son volume ; fin sur l'objet terminé ;
- après le montage (≈ 62 s), 8-10 s de rushes NON utilisés à la fin (pour un 2e montage dans TikTok).
Usage (depuis la racine du dépôt) : python3 videos/018-gant-baseball-3/outils/montage.py"""
import subprocess, json
D = "videos/018-gant-baseball-3"
SRC = f"{D}/rushes/original/rush.mp4"
OUT = f"{D}/export/018-v1.mp4"
# (début, fin, miroir, note) — secondes du rush
# Gant de baseball n° 3 (Rawlings) : chaque plan = le meilleur passage de sa séquence ; 6 échanges de plans voisins ;
# progression : lacets coupés → retirés → savon → séchage → soin → nouvelle pièce → relaçage → résultat.
# Logo « R » visible : jamais de miroir sur les plans où il apparaît (1er plan raccourci à la place).
# Plans « Before / After » (texte incrusté) et images noires de la source évités ; fin = gant posé, sans texte.
PLANS = [
    (0.3, 2.2, False, "1er plan d'origine, RACCOURCI (logo R : pas de miroir)"),
    (9.0, 12.0, False, "INVERSÉ (avancé) : coupe des lacets"),
    (4.5, 7.5, False, "INVERSÉ (reculé) : coupe des lacets"),
    (21.5, 24.5, False, "INVERSÉ (avancé) : les derniers lacets retirés"),
    (17.0, 20.5, False, "INVERSÉ (reculé) : on tire les vieux lacets"),
    (26.0, 28.8, False, "le savon"),
    (37.0, 40.0, True, "INVERSÉ (avancé) + MIROIR : brossage du dos"),
    (30.0, 33.5, False, "INVERSÉ (reculé) : la mousse sur la paume"),
    (45.0, 48.0, False, "séchage sur la grille"),
    (56.0, 59.5, False, "INVERSÉ (avancé) : le soin au pinceau"),
    (51.0, 53.0, False, "INVERSÉ (reculé) : le pot de soin"),
    (65.0, 68.0, False, "on fait pénétrer le soin"),
    (78.0, 80.8, False, "INVERSÉ (avancé) : les bobines de nouveaux lacets"),
    (72.0, 75.5, False, "INVERSÉ (reculé) : la nouvelle pièce de cuir"),
    (81.5, 85.0, True, "MIROIR : début du laçage"),
    (100.5, 103.5, False, "INVERSÉ (avancé) : la cire dans la paume"),
    (92.0, 95.0, False, "INVERSÉ (reculé) : le lacet dans la cire"),
    (107.0, 110.5, False, "laçage à l'aiguille"),
    (114.0, 117.5, False, "laçage des doigts"),
    (139.0, 142.5, False, "laçage du filet"),
    (168.35, 170.6, False, "RÉSULTAT FINAL (sans texte incrusté)"),
]
# Rushes non utilisés, ajoutés à la fin (≈ 8,3 s)
BONUS = [
    (12.5, 15.0, False, "bonus : coupe des lacets"),
    (60.0, 63.0, False, "bonus : le soin"),
    (119.7, 122.5, False, "bonus : relaçage"),
]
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
