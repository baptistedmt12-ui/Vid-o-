"""Montage gant beige aux lacets turquoise (source 58,7 s, déjà montée serré, 720p).
Pour atteindre ≥ 60 s : plans calmes légèrement ralentis (×0,73), passages rapides de la source (coupe des lacets,
laçage, coupes de 0,4-0,7 s) gardés EN BLOC à vitesse normale pour le dynamisme. Échanges de plans voisins,
miroirs sans logo. Source 720p → 1080p (lanczos). Son ralenti avec atempo (hauteur conservée).
Usage (depuis la racine du dépôt) : python3 videos/023-gant-dynamique/outils/montage.py"""
import subprocess, os, tempfile
D = "videos/023-gant-dynamique"
SRC = f"{D}/rushes/original/rush.mp4"
OUT = f"{D}/export/023-v2.mp4"
L = 0.65  # vitesse des plans calmes, seulement APRÈS les 20 premières secondes
R = 0.9   # passages rapides après 20 s (à peine ralentis)
# v2 : les 20 premières secondes sont 100 % à vitesse normale, plans courts, passages les plus rapides d'abord.
# (début, fin, miroir, vitesse, note) — secondes de la source
PLANS = [
    (0.5, 2.0, False, 1.0, "1er plan d'origine"),
    (8.07, 12.17, False, 1.0, "INVERSÉ (avancé) : SÉQUENCE rapide, on coupe tous les lacets"),
    (5.96, 7.17, False, 1.0, "INVERSÉ (reculé) : coupe des lacets"),
    (14.2, 16.4, False, 1.0, "INVERSÉ (avancé) : on gratte"),
    (12.23, 13.5, False, 1.0, "INVERSÉ (reculé) : le produit"),
    (16.43, 17.54, True, 1.0, "MIROIR : on gratte"),
    (18.96, 20.2, False, 1.0, "INVERSÉ (avancé) : le pot"),
    (17.6, 18.9, False, 1.0, "INVERSÉ (reculé) : on essuie"),
    (23.63, 25.0, True, 1.0, "INVERSÉ (avancé) + MIROIR : on fait pénétrer"),
    (20.96, 22.5, False, 1.0, "INVERSÉ (reculé) : on frotte"),
    (22.5, 23.54, False, 1.0, "on frotte"),
    (27.76, 29.87, False, 1.0, "INVERSÉ (avancé) : SÉQUENCE rapide, premiers lacets"),
    (25.7, 27.7, False, 1.0, "INVERSÉ (reculé) : les lacets turquoise"),
    # après 20 s : un peu plus posé
    (31.93, 32.87, False, L, "INVERSÉ (avancé) : la doublure"),
    (29.93, 31.87, False, L, "INVERSÉ (reculé) : la colle"),
    (32.93, 34.7, False, L, "la doublure collée"),
    (34.76, 39.37, True, R, "SÉQUENCE rapide + MIROIR : laçage des doigts"),
    (40.46, 41.97, False, L, "INVERSÉ (avancé) : laçage"),
    (39.43, 40.4, False, L, "INVERSÉ (reculé) : laçage"),
    (42.03, 43.8, False, L, "laçage du filet"),
    (43.86, 45.77, False, R, "SÉQUENCE rapide : laçage"),
    (48.06, 50.3, False, R, "INVERSÉ (avancé) : SÉQUENCE rapide, laçage"),
    (45.83, 48.0, False, L, "INVERSÉ (reculé) : laçage du pouce"),
    (50.4, 52.97, False, L, "laçage"),
    (53.0, 55.3, False, L, "derniers lacets"),
    (55.33, 58.3, False, 0.8, "RÉSULTAT FINAL"),
]
# Seul passage non utilisé (la source est trop courte pour 5 s de bonus)
BONUS = [
    (2.06, 5.07, False, 1.0, "bonus : présentation du gant"),
]
tmp = tempfile.mkdtemp(prefix="montage023-"); liste = []
for i, (a, b, m, v, _) in enumerate(PLANS + BONUS):
    d = (b - a) / v
    assert d <= 5.2 and d >= 0.95, (a, b, d)
    vf = ("hflip," if m else "") + f"setpts=PTS/{v},scale=1080:1920:flags=lanczos,fps=30,format=yuv420p"
    af = (f"atempo={v}," if v != 1.0 else "") + f"afade=t=in:d=0.01,afade=t=out:st={d - 0.012:.3f}:d=0.012"
    seg = f"{tmp}/p{i:02d}.mkv"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a}", "-t", f"{b - a}", "-i", SRC, "-vf", vf, "-af", af,
                    "-t", f"{d}", "-c:v", "libx264", "-qp", "0", "-preset", "ultrafast", "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2", seg], check=True)
    liste.append(f"file '{seg}'")
open(f"{tmp}/liste.txt", "w").write("\n".join(liste) + "\n")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{tmp}/liste.txt",
                "-c:v", "libx264", "-crf", "14", "-preset", "slow", "-pix_fmt", "yuv420p", "-r", "30",
                "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", OUT], check=True)
for x in os.listdir(tmp): os.remove(f"{tmp}/{x}")
os.rmdir(tmp)
tm = sum((b - a) / v for a, b, _, v, _ in PLANS); tb = sum((b - a) / v for a, b, _, v, _ in BONUS)
print(f"montage {tm:.1f} s + bonus {tb:.1f} s = {tm + tb:.1f} s ; {len(PLANS)} plans")
