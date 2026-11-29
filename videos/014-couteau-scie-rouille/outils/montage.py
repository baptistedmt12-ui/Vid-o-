"""Montage simple (règles de l'utilisateur, niche restauration) directement avec ffmpeg :
- 1er plan inchangé ; plans de 5 s max ; inversions surtout au début ; 2-3 miroirs ;
- son d'origine gardé à son volume ; fin sur l'objet terminé ;
- après le montage (≈ 62 s), 8-10 s de rushes NON utilisés à la fin (pour un 2e montage dans TikTok).
Usage (depuis la racine du dépôt) : python3 videos/014-couteau-scie-rouille/outils/montage.py"""
import subprocess, json
D = "videos/014-couteau-scie-rouille"
SRC = f"{D}/rushes/original/rush.mp4"
OUT = f"{D}/export/014-v2.mp4"
# (début, fin, miroir, note) — secondes du rush
PLANS = [
    (0.0, 1.0, False, "1er plan d'origine : couteau rouillé"),
    (3.55, 4.45, False, "INVERSÉ (avancé) : il essaie d'arracher le manche à la main… raté"),
    (5.2, 7.4, True, "MIROIR : il réessaie dans l'étau… toujours raté"),
    (1.0, 2.8, False, "INVERSÉ (reculé) : il coupe la petite pièce métallique"),
    (8.0, 9.6, False, "un coup de cale en bois : le manche part"),
    (10.0, 12.5, False, "on retire les morceaux de garde"),
    (17.0, 19.5, False, "la lame nue à dents de scie, rongée par la rouille"),
    (22.0, 24.2, False, "on gratte la rouille"),
    (28.0, 29.4, False, "on prépare le bain"),
    (32.6, 35.1, False, "la lame dans le bain d'électrolyse"),
    (43.6, 45.6, False, "la lame ressort noire"),
    (46.4, 48.9, True, "MIROIR : brossage dans le bac"),
    (55.2, 57.7, False, "touret"),
    (68.0, 70.0, False, "INVERSÉ : étincelles sur la bande"),
    (61.5, 63.3, False, "INVERSÉ : ponceuse à bande"),
    (71.0, 73.5, False, "ponçage à la main"),
    (76.5, 79.0, False, "la lame commence à briller"),
    (88.8, 91.3, False, "les dents au papier abrasif"),
    (94.0, 96.5, False, "polissage des dents"),
    (101.5, 104.0, True, "MIROIR : la garde à la brosse métallique"),
    (112.5, 115.0, False, "ponçage de la garde"),
    (129.0, 131.5, False, "découpe du bois du manche"),
    (138.5, 141.0, False, "mise en forme du manche"),
    (153.0, 155.0, False, "assemblage"),
    (160.0, 162.0, False, "manche fixé"),
    (165.5, 168.0, False, "affûtage"),
    (170.5, 172.5, False, "les dents"),
    (173.0, 177.6, False, "RÉSULTAT FINAL"),
]
# Rushes non utilisés, ajoutés à la fin (≈ 8,5 s)
BONUS = [
    (58.0, 60.5, False, "bonus : touret"),
    (106.0, 108.5, False, "bonus : brosse métallique sur la garde"),
    (133.0, 135.0, False, "bonus : bois du manche"),
    (157.0, 158.5, False, "bonus : assemblage"),
]
seq = PLANS + BONUS
for a, b, *_ in seq: assert b - a <= 5.0 + 1e-6, (a, b)
used = sorted((a, b) for a, b, *_ in PLANS)
for a, b, *_ in BONUS: assert all(b <= x or a >= y for x, y in used), ("bonus déjà utilisé", a, b)
import os, tempfile
tmp = tempfile.mkdtemp(prefix="montage014-")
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
