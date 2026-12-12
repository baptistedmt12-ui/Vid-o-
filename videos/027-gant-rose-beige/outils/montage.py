"""Montage « retravaillé à fond » (test anti-contenu repris, demande du 11-12/12/2026), niche restauration.
Chaque plan est recadré en mouvement (zooms fluides, faux 2e angle large / serré, légère rotation), accéléré ou non,
miroité ou non, puis toute la vidéo reçoit un étalonnage différent de l'original. Qualité : source 1080p, zoom max ×1,38,
interpolation Lanczos, rendu final CRF 14 preset slow.
Règles habituelles gardées : plans d'au moins 1 s et au plus 5 s, calage sur les coupes de la source (sauf « SÉQUENCE »),
20 premières secondes rapides à vitesse normale, pas de texte incrusté (Before / After), fin sur le gant posé,
5 à 10 s de rushes non utilisés à la fin.
Usage (depuis la racine du dépôt) : python3 videos/027-gant-rose-beige/outils/montage.py"""
import math, os, subprocess, tempfile
import numpy as np
import cv2

D = "videos/027-gant-rose-beige"
SRC = f"{D}/rushes/original/rush.mp4"
OUT = f"{D}/export/027-v1.mp4"
W, H, FPS = 1080, 1920, 30


def Z(z0, z1, cx0, cy0, cx1, cy1, rot=0.0):
    """Zoom fluide de z0 à z1, centre (cx, cy) en fraction de l'image, rotation en degrés."""
    return (z0, z1, cx0, cy0, cx1, cy1, rot)


def S(z, cx=0.5, cy=0.5, rot=0.0):
    """Cadrage fixe (faux angle)."""
    return (z, z, cx, cy, cx, cy, rot)


# (début, fin, miroir, vitesse, cadrage, note) — secondes du rush
PLANS = [
    (0.4, 1.7, True, 1.0, Z(1.25, 1.36, .5, .62, .5, .6), "1er plan d'origine, MIROIR (cadré sans texte) + zoom avant"),
    (155.4, 156.6, False, 1.0, Z(1.35, 1.12, .5, .5, .5, .5), "TEASER : le gant fini (promesse du résultat)"),
    (3.2, 5.4, False, 1.2, S(1.22, .5, .42), "le gant abîmé en main"),
    (8.87, 10.93, False, 1.0, S(1.12, .5, .5), "SÉQUENCE rapide : la pince (plan large)"),
    (10.93, 12.93, False, 1.0, Z(1.30, 1.38, .62, .42, .6, .45), "SÉQUENCE rapide : la pince (faux 2e angle serré)"),
    (13.4, 17.0, False, 1.0, Z(1.15, 1.28, .5, .45, .45, .5, -1.5), "SÉQUENCE rapide : lacets coupés (texte imprimé : pas de miroir)"),
    (7.33, 8.87, False, 1.0, Z(1.30, 1.12, .5, .5, .5, .5), "SÉQUENCE (reculé) : premiers lacets"),
    (17.0, 19.17, False, 1.1, S(1.12, .5, .5), "SÉQUENCE : on tire les lacets (large)"),
    (19.17, 20.9, False, 1.1, S(1.32, .45, .55, 1.5), "SÉQUENCE : on tire les lacets (serré)"),
    (20.9, 24.07, False, 1.1, Z(1.12, 1.25, .5, .5, .55, .5), "SÉQUENCE : derniers lacets"),
    (29.67, 31.63, True, 1.0, Z(1.32, 1.38, .55, .64, .55, .62), "SÉQUENCE + MIROIR (cadré sous le paquet et les autocollants) : les vieux lacets à la poubelle"),
    (33.07, 34.53, False, 1.15, S(1.25, .5, .55), "le pot de savon"),
    (38.97, 40.93, False, 1.2, Z(1.10, 1.25, .5, .5, .45, .45), "AVANCÉ : le savon sur la paume"),
    (34.53, 35.77, False, 1.0, S(1.20, .5, .45, -1.2), "INVERSÉ (reculé) : premier passage"),
    (37.4, 38.97, False, 1.15, Z(1.32, 1.25, .5, .62, .5, .6), "la serviette (texte gravé : pas de miroir)"),
    (45.83, 47.4, False, 1.2, S(1.12, .5, .5), "brossage (large)"),
    (47.4, 48.93, False, 1.2, S(1.35, .55, .45), "brossage (faux 2e angle serré)"),
    (43.37, 45.83, False, 1.25, S(1.20, .5, .55, 1.2), "INVERSÉ (reculé) : la mousse"),
    (53.73, 56.2, False, 1.25, Z(1.12, 1.28, .5, .6, .5, .65), "les lanières nettoyées"),
    (61.87, 63.4, False, 1.2, S(1.20, .5, .5), "le dos"),
    (67.7, 69.4, False, 1.2, Z(1.28, 1.12, .5, .5, .5, .5), "nettoyage du dos"),
    (72.8, 73.93, False, 1.0, S(1.25, .5, .5), "le pot de soin"),
    (75.43, 77.3, False, 1.2, Z(1.10, 1.30, .5, .55, .5, .5), "le soin sur la paume"),
    (79.53, 81.87, False, 1.25, S(1.18, .5, .5, -1.2), "on fait pénétrer"),
    (84.8, 86.3, False, 1.0, Z(1.30, 1.10, .5, .4, .5, .5), "les lacets turquoise neufs"),
    (90.0, 91.8, False, 1.25, S(1.12, .5, .55), "laçage à l'outil (large)"),
    (91.8, 93.6, False, 1.25, S(1.35, .45, .5), "laçage à l'outil (faux 2e angle serré)"),
    (98.8, 101.37, True, 1.25, Z(1.28, 1.36, .5, .64, .5, .62), "MIROIR (cadré sous les autocollants) : l'intérieur"),
    (118.4, 122.17, False, 1.15, S(1.15, .5, .5), "SÉQUENCE : laçage des doigts"),
    (126.1, 129.53, False, 1.15, Z(1.25, 1.32, .5, .62, .47, .62), "SÉQUENCE : laçage (texte gravé : pas de miroir)"),
    (140.93, 144.03, False, 1.15, S(1.25, .5, .5, 1.2), "SÉQUENCE : laçage du filet"),
    (150.4, 153.9, False, 1.15, Z(1.25, 1.10, .5, .5, .5, .5), "SÉQUENCE : derniers lacets"),
    (175.3, 176.9, False, 1.0, Z(1.20, 1.08, .5, .5, .5, .5), "RÉSULTAT FINAL posé sur la table (sans texte)"),
]
# Rushes non utilisés, ajoutés à la fin (≈ 7,5 s), recadrés aussi
BONUS = [
    (57.0, 60.0, False, 1.0, S(1.12), "bonus : nettoyage"),
    (103.7, 106.37, False, 1.0, S(1.15), "bonus : l'intérieur"),
    (64.53, 66.37, False, 1.0, S(1.10), "bonus : le dos"),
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


tmp = tempfile.mkdtemp(prefix="montage027-")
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
