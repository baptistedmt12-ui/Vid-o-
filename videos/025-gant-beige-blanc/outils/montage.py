"""Montage simple (règles de l'utilisateur, niche restauration) directement avec ffmpeg :
- 1er plan inchangé ; plans de 5 s max ; inversions surtout au début ; 2-3 miroirs ;
- son d'origine gardé à son volume ; fin sur l'objet terminé ;
- après le montage (≈ 62 s), 8-10 s de rushes NON utilisés à la fin (pour un 2e montage dans TikTok).
Usage (depuis la racine du dépôt) : python3 videos/025-gant-beige-blanc/outils/montage.py"""
import subprocess, json
D = "videos/025-gant-beige-blanc"
SRC = f"{D}/rushes/original/rush.mp4"
OUT = f"{D}/export/025-v1.mp4"
# (début, fin, miroir, note) — secondes du rush
# Gant Rawlings beige (source 720p, 2 min 53) : 20 premières secondes 100 % rapides (lacets coupés puis arrachés,
# coupes serrées de la source gardées EN BLOC « SÉQUENCE ») ; ensuite plans ≥ 1 s d'un seul tenant ; échanges de
# plans voisins ; miroirs seulement sans logo visible. Before / After (texte), noirs et fondus évités. 720p → 1080p.
PLANS = [
    (0.2, 1.37, False, "1er plan d'origine (le gant jeté), à peine raccourci"),
    (1.37, 5.63, False, "SÉQUENCE rapide : on coupe les lacets"),
    (11.67, 15.87, True, "SÉQUENCE rapide + MIROIR (avancé) : on arrache les lacets à l'outil"),
    (5.63, 10.4, False, "SÉQUENCE rapide (reculé) : derniers lacets coupés"),
    (15.87, 19.53, False, "SÉQUENCE rapide : lacets retirés"),
    (19.53, 21.87, False, "SÉQUENCE : le gant nu, les produits apparaissent"),
    (23.07, 25.67, False, "INVERSÉ (avancé) : brossage de la paume"),
    (21.87, 23.07, False, "INVERSÉ (reculé) : le pot de savon"),
    (28.6, 31.43, True, "MIROIR (avancé) : nettoyage de la paume"),
    (35.37, 37.0, False, "INVERSÉ (avancé) : brossage du dos"),
    (33.2, 35.0, False, "INVERSÉ (reculé) : nettoyage du dos"),
    (38.67, 40.5, False, "INVERSÉ (avancé) : on fait pénétrer le soin"),
    (37.0, 38.67, False, "INVERSÉ (reculé) : le pot de soin"),
    (42.73, 45.07, False, "le soin sur la paume"),
    (46.73, 49.6, False, "brossage autour du logo"),
    (49.6, 52.4, False, "l'intérieur"),
    (76.3, 79.13, False, "AVANCÉ : on prépare le lacet neuf à la machine"),
    (79.13, 81.2, False, "AVANCÉ : on tire le lacet"),
    (54.5, 57.0, False, "INVERSÉ (avancé) : laçage des doigts"),
    (52.4, 54.5, False, "INVERSÉ (reculé) : laçage"),
    (66.43, 68.83, False, "laçage des doigts"),
    (137.97, 139.9, False, "laçage de la paume"),
    (146.0, 148.5, False, "derniers lacets"),
    (150.77, 153.8, False, "lustrage au chiffon"),
    (168.62, 170.45, False, "RÉSULTAT FINAL (sans texte incrusté, avant le fondu)"),
]
# Rushes non utilisés, ajoutés à la fin (≈ 7 s)
BONUS = [
    (81.2, 82.43, False, "bonus : laçage"),
    (89.2, 90.7, False, "bonus : laçage"),
    (116.57, 119.1, False, "bonus : laçage du filet"),
    (121.77, 123.23, False, "bonus : laçage"),
]
_coupes = [float(x) for x in open(f"{D}/outils/coupes-source.txt")]
for a, b, _m, note in (PLANS + BONUS)[1:]:
    if note.startswith("SÉQUENCE"): continue
    assert not [c for c in _coupes if a + 0.02 < c < b - 0.02], ("coupe de la source à l'intérieur d'un plan", a, b)
seq = PLANS + BONUS
for a, b, *_ in seq: assert b - a <= 5.0 + 1e-6, (a, b)
used = sorted((a, b) for a, b, *_ in PLANS)
for a, b, *_ in BONUS: assert all(b <= x or a >= y for x, y in used), ("bonus déjà utilisé", a, b)
import os, tempfile
tmp = tempfile.mkdtemp(prefix="montage025-")
liste = []
for i, (a, b, m, _) in enumerate(seq):
    d = b - a; seg = f"{tmp}/p{i:02d}.mkv"
    vf = ("hflip," if m else "") + "scale=1080:1920:flags=lanczos,fps=30,format=yuv420p"  # source 720p → 1080p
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
