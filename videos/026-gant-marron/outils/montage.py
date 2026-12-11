"""Montage simple (règles de l'utilisateur, niche restauration) directement avec ffmpeg :
- 1er plan inchangé ; plans de 5 s max ; inversions surtout au début ; 2-3 miroirs ;
- son d'origine gardé à son volume ; fin sur l'objet terminé ;
- après le montage (≈ 62 s), 8-10 s de rushes NON utilisés à la fin (pour un 2e montage dans TikTok).
Usage (depuis la racine du dépôt) : python3 videos/026-gant-marron/outils/montage.py"""
import subprocess, json
D = "videos/026-gant-marron"
SRC = f"{D}/rushes/original/rush.mp4"
OUT = f"{D}/export/026-v1.mp4"
# (début, fin, miroir, note) — secondes du rush
# Gant de receveur Rawlings marron (source 1080p, 2 min 56) : 20 premières secondes rapides (lacets coupés à la pince,
# coupes serrées de la source gardées EN BLOC « SÉQUENCE ») ; plans ≥ 1 s d'un seul tenant ; échanges de plans voisins ;
# miroirs seulement sans logo. Before / After (texte), flèches incrustées et fondus évités ; fin = gant posé.
PLANS = [
    (0.5, 3.33, False, "1er plan d'origine (l'intro rapide de la source), légèrement raccourci"),
    (3.33, 5.07, False, "on sort le gant du tas"),
    (5.07, 9.07, False, "SÉQUENCE rapide : on coupe les lacets à la pince"),
    (16.37, 19.97, False, "INVERSÉ (avancé) : on tire les vieux lacets"),
    (12.03, 16.37, True, "SÉQUENCE rapide + MIROIR (reculé) : la pince"),
    (21.93, 26.07, False, "SÉQUENCE rapide : derniers lacets retirés"),
    (19.97, 21.93, True, "INVERSÉ (reculé) + MIROIR : l'outil sous les lacets"),
    (28.33, 29.77, False, "les vieux lacets à la poubelle"),
    (38.1, 41.27, False, "INVERSÉ (avancé) : brossage de la paume"),
    (36.63, 38.1, False, "INVERSÉ (reculé) : le pot de savon"),
    (44.3, 45.73, False, "la mousse"),
    (49.0, 52.8, False, "INVERSÉ (avancé) : nettoyage autour de l'étiquette"),
    (45.73, 48.2, False, "INVERSÉ (reculé) : nettoyage des doigts"),
    (54.0, 57.1, False, "le gant sèche"),
    (60.87, 62.53, False, "INVERSÉ (avancé) : brossage du soin"),
    (59.4, 60.87, False, "INVERSÉ (reculé) : le flacon"),
    (68.6, 70.5, False, "on fait pénétrer au chiffon"),
    (76.47, 78.63, False, "le logo nourri"),
    (78.63, 81.0, False, "la teinte de la paume"),
    (90.2, 91.93, False, "la pâte sur la paume"),
    (98.37, 100.5, False, "les lacets neufs"),
    (105.0, 107.5, False, "on prépare le lacet"),
    (112.6, 116.67, False, "SÉQUENCE rapide : laçage"),
    (171.4, 174.6, False, "RÉSULTAT FINAL posé sur la table (sans texte, avant le fondu)"),
]
# Rushes non utilisés, ajoutés à la fin (≈ 7,6 s)
BONUS = [
    (29.77, 31.9, False, "bonus : l'outil"),
    (70.5, 73.0, False, "bonus : le chiffon"),
    (95.0, 98.0, False, "bonus : on assouplit"),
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
tmp = tempfile.mkdtemp(prefix="montage026-")
liste = []
for i, (a, b, m, _) in enumerate(seq):
    d = b - a; seg = f"{tmp}/p{i:02d}.mkv"
    vf = ("hflip," if m else "") + "fps=30,format=yuv420p"  # source déjà en 1080p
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
