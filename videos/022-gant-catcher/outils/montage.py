"""Montage simple (règles de l'utilisateur, niche restauration) directement avec ffmpeg :
- 1er plan inchangé ; plans de 5 s max ; inversions surtout au début ; 2-3 miroirs ;
- son d'origine gardé à son volume ; fin sur l'objet terminé ;
- après le montage (≈ 62 s), 8-10 s de rushes NON utilisés à la fin (pour un 2e montage dans TikTok).
Usage (depuis la racine du dépôt) : python3 videos/022-gant-catcher/outils/montage.py"""
import subprocess, json
D = "videos/022-gant-catcher"
SRC = f"{D}/rushes/original/rush.mp4"
OUT = f"{D}/export/022-v1.mp4"
# (début, fin, miroir, note) — secondes du rush
# Gant de receveur (catcher) Wilson A2000 : source courte (≈ 75 s de restauration utilisable, puis Before/After
# avec texte). Plans ≥ 1 s calés sur les coupes de la source ; les passages de laçage que la source monte elle-même en
# coupes rapides (0,5-0,9 s, même cadrage) sont gardés EN BLOC (« SÉQUENCE »), jamais recoupés au milieu.
# Logo « W » symétrique : miroir possible ; jamais de miroir sur le texte « A2000 ». Fin = gant posé, sans texte.
PLANS = [
    (0.2, 1.45, False, "1er plan d'origine, RACCOURCI"),
    (5.03, 6.54, False, "INVERSÉ (avancé) : coupe des lacets"),
    (1.5, 2.87, False, "INVERSÉ (reculé) : coupe des lacets"),
    (7.63, 8.57, False, "INVERSÉ (avancé) : on tire les lacets"),
    (6.6, 7.57, False, "INVERSÉ (reculé) : on tire les lacets"),
    (11.1, 12.7, False, "retrait des lacets"),
    (12.76, 15.2, False, "le gant démonté, le savon"),
    (19.0, 20.74, False, "INVERSÉ (avancé) : la mousse"),
    (15.26, 18.94, False, "INVERSÉ (reculé) : la mousse sur la paume"),
    (20.8, 22.24, False, "brossage"),
    (22.3, 24.24, True, "MIROIR : brossage du dos"),
    (26.96, 29.27, False, "INVERSÉ (avancé) : la nouvelle doublure"),
    (24.3, 26.9, False, "INVERSÉ (reculé) : on essuie"),
    (29.33, 30.7, False, "le pot de soin"),
    (34.1, 35.57, False, "INVERSÉ (avancé) : le soin"),
    (30.76, 34.04, True, "INVERSÉ (reculé) + MIROIR : le soin sur la paume"),
    (35.63, 37.57, False, "le soin sur les doigts"),
    (38.63, 40.0, False, "les nouveaux lacets"),
    (40.06, 42.07, False, "le lacet dans la cire"),
    (43.5, 48.47, False, "SÉQUENCE : laçage (coupes rapides de la source)"),
    (49.3, 52.0, False, "SÉQUENCE : laçage"),
    (57.73, 59.14, True, "INVERSÉ (avancé) + MIROIR : laçage du filet"),
    (56.3, 57.67, False, "INVERSÉ (reculé) : laçage du filet"),
    (59.2, 61.67, False, "SÉQUENCE : laçage"),
    (61.73, 62.94, False, "laçage"),
    (63.0, 64.17, False, "laçage"),
    (64.2, 68.43, False, "SÉQUENCE : laçage de la poche"),
    (68.43, 72.87, False, "SÉQUENCE : derniers lacets"),
    (72.93, 74.4, False, "les finitions"),
    (87.55, 89.0, False, "RÉSULTAT FINAL (sans texte incrusté)"),
]
# Rushes non utilisés, ajoutés à la fin (≈ 9 s)
BONUS = [
    (8.6, 11.04, False, "SÉQUENCE bonus : on tire les lacets"),
    (52.03, 56.24, False, "SÉQUENCE bonus : laçage"),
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
tmp = tempfile.mkdtemp(prefix="montage022-")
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
