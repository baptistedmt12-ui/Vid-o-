"""Montage « retravaillé à fond » (test anti-contenu repris, demande du 11-12/12/2026), niche restauration.
Chaque plan est recadré en mouvement (zooms fluides, faux 2e angle large / serré, légère rotation), accéléré ou non,
miroité ou non, puis toute la vidéo reçoit un étalonnage différent de l'original. Qualité : source 1080p, zoom max ×1,38,
interpolation Lanczos, rendu final CRF 14 preset slow.
Règles habituelles gardées : plans d'au moins 1 s et au plus 5 s, calage sur les coupes de la source (sauf « SÉQUENCE »),
20 premières secondes rapides à vitesse normale, pas de texte incrusté (Before / After), fin sur le gant posé,
5 à 10 s de rushes non utilisés à la fin.
Usage (depuis la racine du dépôt) : python3 videos/028-gant-noir-wilson/outils/montage.py"""
import math, os, subprocess, tempfile
import numpy as np
import cv2

D = "videos/028-gant-noir-wilson"
SRC = f"{D}/rushes/original/rush.mp4"
OUT = f"{D}/export/028-v1.mp4"
W, H, FPS = 1080, 1920, 30


def Z(z0, z1, cx0, cy0, cx1, cy1, rot=0.0):
    """Zoom fluide de z0 à z1, centre (cx, cy) en fraction de l'image, rotation en degrés."""
    return (z0, z1, cx0, cy0, cx1, cy1, rot)


def S(z, cx=0.5, cy=0.5, rot=0.0):
    """Cadrage fixe (faux angle)."""
    return (z, z, cx, cy, cx, cy, rot)


# (début, fin, miroir, vitesse, cadrage, note) — secondes du rush
# Gant noir Wilson A2000 : 2 miroirs seulement, sans texte (ni « A2000 », ni « Wilson », ni gravure de la paume),
# cadrés sous les autocollants de l'établi.
PLANS = [
    (0.0, 1.07, True, 1.0, Z(1.30, 1.36, .42, .66, .42, .64), "1er plan d'origine (gant jeté), MIROIR (W symétrique) + zoom avant"),
    (153.15, 154.05, False, 0.9, Z(1.30, 1.15, .5, .45, .5, .5), "TEASER : le gant fini (avant le texte « After »)"),
    (1.07, 3.03, False, 1.0, S(1.15, .5, .5), "SÉQUENCE rapide : la pince"),
    (3.03, 5.53, False, 1.0, Z(1.15, 1.30, .5, .5, .55, .45), "on coupe les lacets"),
    (7.97, 9.97, False, 1.0, S(1.12, .5, .5), "SÉQUENCE rapide : la pince (large)"),
    (9.97, 11.97, False, 1.0, S(1.35, .5, .55, 1.2), "SÉQUENCE rapide : la pince (faux 2e angle serré)"),
    (5.53, 7.97, False, 1.0, Z(1.30, 1.12, .5, .5, .5, .5), "SÉQUENCE (reculé) : lacets coupés"),
    (15.13, 17.77, False, 1.1, Z(1.12, 1.28, .5, .55, .5, .5), "INVERSÉ (avancé) : on tire les lacets"),
    (11.97, 14.23, False, 1.1, S(1.25, .5, .55, -1.2), "INVERSÉ (reculé) : l'outil rouge"),
    (17.77, 19.5, False, 1.0, Z(1.15, 1.30, .5, .6, .5, .6), "le gant nu, le tas de vieux lacets"),
    (19.5, 21.47, False, 1.15, S(1.22, .5, .55), "le pot de savon"),
    (26.5, 29.0, False, 1.2, Z(1.28, 1.35, .5, .63, .5, .62), "AVANCÉ : la mousse (texte gravé sur la paume : pas de miroir)"),
    (21.47, 24.07, False, 1.2, S(1.18, .5, .5), "INVERSÉ (reculé) : la sangle"),
    (32.87, 35.17, False, 1.25, S(1.12, .5, .5), "brossage de la paume (large)"),
    (35.17, 37.2, False, 1.2, S(1.35, .5, .55), "brossage (faux 2e angle serré)"),
    (30.8, 32.87, False, 1.25, Z(1.25, 1.12, .5, .5, .5, .5, 1.2), "INVERSÉ (reculé) : la mousse"),
    (44.76, 47.76, True, 1.2, Z(1.30, 1.36, .5, .64, .5, .63), "MIROIR (cadré sous les autocollants) : l'intérieur"),
    (55.23, 57.43, False, 1.2, S(1.20, .5, .5), "les coutures"),
    (65.77, 67.47, False, 1.1, S(1.25, .5, .55), "le pot de soin"),
    (68.43, 70.4, False, 1.2, S(1.12, .5, .5), "le soin à la brosse (large)"),
    (70.4, 72.47, False, 1.2, S(1.35, .45, .55, -1.2), "le soin à la brosse (faux 2e angle serré)"),
    (79.3, 81.73, False, 1.2, Z(1.12, 1.28, .5, .5, .5, .5), "le spray"),
    (81.73, 85.1, False, 1.25, S(1.20, .5, .5), "on fait pénétrer"),
    (91.47, 94.0, False, 1.2, Z(1.28, 1.12, .5, .5, .5, .5), "AVANCÉ : on prépare le lacet neuf"),
    (85.2, 86.57, False, 1.0, S(1.22, .5, .5), "RECULÉ : début du laçage"),
    (99.63, 101.53, False, 1.15, Z(1.28, 1.35, .5, .63, .5, .62), "laçage (texte gravé : pas de miroir)"),
    (112.0, 116.57, False, 1.15, S(1.15, .5, .5), "SÉQUENCE : laçage"),
    (126.73, 130.47, False, 1.15, Z(1.12, 1.28, .5, .5, .5, .5), "SÉQUENCE : laçage du filet"),
    (135.63, 139.77, False, 1.15, S(1.22, .5, .5, 1.2), "SÉQUENCE : derniers lacets"),
    (165.35, 166.45, False, 1.0, Z(1.20, 1.10, .5, .5, .5, .5), "RÉSULTAT FINAL posé sur la table (après le texte, avant le fondu)"),
]
# Rushes non utilisés, ajoutés à la fin (≈ 8,5 s), recadrés aussi
BONUS = [
    (38.77, 41.2, False, 1.0, S(1.12), "bonus : brossage"),
    (74.43, 75.93, False, 1.0, S(1.15), "bonus : le soin"),
    (97.07, 99.63, False, 1.0, S(1.12), "bonus : laçage"),
    (58.0, 60.0, False, 1.0, S(1.10), "bonus : le gant retourné"),
]
# Étalonnage global, différent de l'original (plus de contraste, couleurs plus franches, ombres un peu plus froides)
GRADE = ("eq=contrast=1.08:saturation=1.10:gamma=0.98,"
         "colorbalance=rs=-0.02:bs=0.03:rh=0.02:bh=-0.02,"
         "unsharp=5:5:0.35:5:5:0,vignette=angle=PI/6")

seq = PLANS + BONUS
_coupes = [float(x) for x in open(f"{D}/outils/coupes-source.txt")]
for i, (a, b, m, v, c, note) in enumerate(seq):
    d = (b - a) / v
    assert 1.0 <= d <= 5.0 + 1e-6, ("durée à l'écran hors 1-5 s", a, b, d)
    z0, z1, *_r, rot = c
    t = math.radians(abs(rot))
    assert min(z0, z1) >= math.cos(t) + H / W * math.sin(t) + 1e-3, ("zoom trop faible pour la rotation", a)
    assert max(z0, z1) <= 1.4, ("zoom trop fort pour la qualité", a)
    if i and not note.startswith("SÉQUENCE"):
        assert not [x for x in _coupes if a + 0.02 < x < b - 0.02], ("coupe de la source dans un plan", a, b)
used = [(a, b) for a, b, *_ in PLANS]
for a, b, *_ in BONUS:
    assert all(b <= x or a >= y for x, y in used), ("bonus déjà utilisé", a, b)


def ease(p):
    return p * p * (3 - 2 * p)


def matrice(c, p):
    z0, z1, cx0, cy0, cx1, cy1, rot = c
    e = ease(p)
    z = z0 + (z1 - z0) * e
    t = math.radians(abs(rot))
    bw = (W / z * math.cos(t) + H / z * math.sin(t)) / 2  # demi-boîte englobante de la fenêtre dans la source
    bh = (W / z * math.sin(t) + H / z * math.cos(t)) / 2
    fx = min(max((cx0 + (cx1 - cx0) * e) * W, bw), W - bw)
    fy = min(max((cy0 + (cy1 - cy0) * e) * H, bh), H - bh)
    M = cv2.getRotationMatrix2D((fx, fy), rot, z)
    M[0, 2] += W / 2 - fx
    M[1, 2] += H / 2 - fy
    return M


tmp = tempfile.mkdtemp(prefix="montage028-")
# 1) son : chaque plan à sa vitesse (l'utilisateur le coupe souvent, mais on le garde propre)
liste = []
for i, (a, b, m, v, c, _) in enumerate(seq):
    d = (b - a) / v
    seg = f"{tmp}/a{i:02d}.wav"
    af = f"atempo={v},afade=t=in:d=0.01,afade=t=out:st={d - 0.012:.3f}:d=0.012"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a}", "-i", SRC, "-t", f"{b - a}", "-vn", "-af", af,
                    "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2", seg], check=True)
    liste.append(f"file '{seg}'")
open(f"{tmp}/a.txt", "w").write("\n".join(liste) + "\n")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{tmp}/a.txt", "-c", "copy",
                f"{tmp}/son.wav"], check=True)

# 2) image : recadrage image par image (sous-pixel, Lanczos) envoyé directement à l'encodeur final
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}",
                        "-r", f"{FPS}", "-i", "-", "-i", f"{tmp}/son.wav", "-vf", GRADE + ",format=yuv420p",
                        "-c:v", "libx264", "-crf", "14", "-preset", "slow", "-r", f"{FPS}",
                        "-c:a", "aac", "-b:a", "320k", "-shortest", "-movflags", "+faststart", OUT],
                       stdin=subprocess.PIPE)
total = 0
for a, b, m, v, c, _ in seq:
    n_out = round((b - a) / v * FPS)
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", f"{a}", "-i", SRC, "-t", f"{b - a + 0.2}",
                            "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], stdout=subprocess.PIPE)
    idx, frame = -1, None
    for k in range(n_out):
        want = round(k * v)
        while idx < want:
            buf = dec.stdout.read(W * H * 3)
            if len(buf) < W * H * 3:
                break
            frame = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
            idx += 1
        img = frame[:, ::-1] if m else frame
        out = cv2.warpAffine(np.ascontiguousarray(img), matrice(c, k / max(n_out - 1, 1)), (W, H),
                             flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)
        enc.stdin.write(out.tobytes())
    dec.stdout.close(); dec.wait()
    total += n_out
enc.stdin.close(); enc.wait()
for x in os.listdir(tmp): os.remove(f"{tmp}/{x}")
os.rmdir(tmp)
tm = sum((b - a) / v for a, b, _m, v, *_ in PLANS); tb = sum((b - a) / v for a, b, _m, v, *_ in BONUS)
print(f"montage {tm:.1f} s + bonus {tb:.1f} s = {tm + tb:.1f} s ; {len(PLANS)} plans ; {total} images")
