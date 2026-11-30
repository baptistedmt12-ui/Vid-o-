"""Montage simple (règles de l'utilisateur, niche restauration) directement avec ffmpeg :
- 1er plan inchangé ; plans de 5 s max ; inversions surtout au début ; 2-3 miroirs ;
- son d'origine gardé à son volume ; fin sur l'objet terminé ;
- après le montage (≈ 62 s), 8-10 s de rushes NON utilisés à la fin (pour un 2e montage dans TikTok).
Usage (depuis la racine du dépôt) : python3 videos/015-restauration/outils/montage.py"""
import subprocess, json
D = "videos/015-restauration"
SRC = f"{D}/rushes/original/rush.mp4"
OUT = f"{D}/export/015-v1.mp4"
# (début, fin, miroir, note) — secondes du rush
# Ordre retravaillé au maximum, en gardant la progression visible de la lame :
# rouillée → noire après le bain → meulée → brillante → assemblée. La garde et le manche en bois, travaillés
# à part, sont intercalés pendant le meulage / polissage de la lame.
PLANS = [
    (0.0, 0.8, True, "1er plan d'origine, retravaillé en MIROIR"),
    (2.0, 4.5, False, "on gratte la rouille"),
    (15.0, 17.5, False, "INVERSÉ (avancé) : la garde chauffée au chalumeau"),
    (8.0, 10.5, True, "INVERSÉ (reculé) + MIROIR : les plaques de rouille partent"),
    (18.0, 20.5, False, "coups de cale sur la garde"),
    (22.0, 23.5, False, "la garde part"),
    (26.0, 28.5, False, "le bain"),
    (29.0, 31.5, False, "la lame ressort noire"),
    (91.0, 93.5, False, "INVERSÉ (très avancé) : nettoyage de la garde"),
    (33.0, 35.5, False, "brossage de la lame"),
    (46.0, 48.5, False, "INVERSÉ : gerbe d'étincelles"),
    (43.0, 45.5, False, "INVERSÉ : ponceuse à bande"),
    (100.0, 101.5, False, "INVERSÉ (avancé) : le bois du nouveau manche"),
    (49.5, 52.0, False, "mise en forme à la bande"),
    (103.0, 105.5, False, "INVERSÉ (avancé) : perçage du bois"),
    (96.5, 98.5, False, "INVERSÉ (avancé) : la garde au polissage"),
    (56.0, 58.5, True, "MIROIR : étincelles sur la bande"),
    (113.0, 115.0, False, "INVERSÉ (avancé) : mise en forme du manche"),
    (62.0, 64.5, False, "ponçage au papier"),
    (72.5, 74.5, False, "la lame brille"),
    (80.0, 82.5, False, "bain de finition"),
    (84.5, 86.0, False, "la lame ressort"),
    (124.0, 126.5, False, "la colle"),
    (129.0, 131.5, False, "assemblage du manche"),
    (153.0, 155.5, False, "ponçage du manche"),
    (162.0, 164.5, False, "huile sur le bois"),
    (166.0, 167.8, False, "le manche terminé"),
    (168.3, 169.85, False, "RÉSULTAT FINAL"),
]
# Rushes non utilisés, ajoutés à la fin (≈ 9 s)
BONUS = [
    (4.5, 7.0, False, "bonus : grattage de la rouille"),
    (38.0, 40.5, False, "bonus : brossage"),
    (110.0, 112.0, False, "bonus : perçage"),
    (157.0, 159.0, False, "bonus : ponçage du manche"),
]
seq = PLANS + BONUS
for a, b, *_ in seq: assert b - a <= 5.0 + 1e-6, (a, b)
used = sorted((a, b) for a, b, *_ in PLANS)
for a, b, *_ in BONUS: assert all(b <= x or a >= y for x, y in used), ("bonus déjà utilisé", a, b)
import os, tempfile
tmp = tempfile.mkdtemp(prefix="montage015-")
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
