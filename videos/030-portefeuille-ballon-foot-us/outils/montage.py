"""Montage « retravaillé à fond » — 030, nouvelle niche : fabrication d'un objet (portefeuille taillé dans un ballon
de football américain). Même moteur que la 027/028 : recadrage en mouvement (zooms fluides, faux 2e angle large /
serré, légère rotation), vitesse par plan (accéléré sur les gestes lents, ralenti fondu sur les coupes et la presse),
miroir uniquement sur les plans sans logo ni texte, étalonnage différent de l'original.
Règles : plans de 1 à 5 s à l'écran, calage sur les coupes de la source (sauf « SÉQUENCE »), accroche = la lame qui
fend le ballon puis le portefeuille fini, fin sur le portefeuille posé sur la table.
Le rush ne fait que 60 s : tout est utilisé, donc pas de bonus de rushes non utilisés à la fin.
Usage (depuis la racine du dépôt) : python3 videos/030-portefeuille-ballon-foot-us/outils/montage.py"""
import math, os, subprocess, tempfile
import numpy as np
import cv2

D = "videos/030-portefeuille-ballon-foot-us"
SRC = f"{D}/rushes/rush.mp4"
OUT = f"{D}/export/030-v1.mp4"
W, H, FPS = 1080, 1920, 30


def Z(z0, z1, cx0, cy0, cx1, cy1, rot=0.0):
    return (z0, z1, cx0, cy0, cx1, cy1, rot)


def S(z, cx=0.5, cy=0.5, rot=0.0):
    return (z, z, cx, cy, cx, cy, rot)


# (début, fin, miroir, vitesse, cadrage, note) — secondes du rush. Logos (adidas, T, « CFP 26 ») : jamais de miroir.
PLANS = [
    (12.0, 13.13, False, 0.8, Z(1.30, 1.15, .5, .45, .5, .47), "ACCROCHE : la lame fend le ballon (ralenti)"),
    (56.6, 57.6, False, 0.9, Z(1.32, 1.15, .5, .42, .5, .45), "TEASER : le portefeuille fini avec les billets"),
    (0.43, 1.6, False, 1.0, Z(1.15, 1.30, .5, .45, .5, .42), "on attaque le ballon (large → serré)"),
    (1.6, 2.67, False, 1.0, S(1.35, .55, .42, 1.2), "faux 2e angle serré"),
    (2.67, 4.3, False, 1.0, Z(1.30, 1.12, .5, .4, .5, .45), "SÉQUENCE : le ballon ouvert"),
    (4.3, 6.5, False, 1.0, Z(1.12, 1.28, .5, .45, .5, .4), "SÉQUENCE : on sort la vessie"),
    (6.5, 8.13, False, 1.0, S(1.22, .5, .45, -1.2), "SÉQUENCE : on coupe les lacets"),
    (8.13, 10.0, False, 1.0, Z(1.12, 1.30, .5, .45, .5, .42), "SÉQUENCE : les panneaux se séparent"),
    (10.0, 12.0, False, 1.0, S(1.20, .5, .45), "SÉQUENCE : on ouvre la doublure"),
    (13.13, 14.93, False, 0.8, Z(1.15, 1.32, .5, .45, .5, .42), "la lame le long de la couture (ralenti)"),
    (14.93, 17.3, False, 1.0, S(1.15, .5, .45), "SÉQUENCE : les panneaux, on décolle la doublure"),
    (17.3, 18.37, True, 1.0, S(1.25, .5, .5), "SÉQUENCE MIROIR (sans logo) : on découpe la doublure"),
    (18.37, 19.5, True, 1.0, Z(1.30, 1.15, .5, .5, .5, .5), "SÉQUENCE MIROIR (sans logo) : découpe"),
    (19.5, 21.3, True, 1.0, S(1.15, .5, .5, 1.2), "MIROIR (sans logo) : la main aplatit"),
    (21.3, 22.8, False, 1.0, Z(1.12, 1.25, .5, .5, .5, .5), "SÉQUENCE : on détoure le bord (large)"),
    (22.8, 24.47, False, 1.1, S(1.35, .6, .55), "on détoure (faux 2e angle serré)"),
    (24.47, 26.1, False, 1.0, Z(1.12, 1.28, .5, .45, .5, .42), "SÉQUENCE : le gabarit sur le cuir"),
    (26.1, 27.87, True, 1.0, Z(1.15, 1.30, .5, .45, .5, .42), "SÉQUENCE MIROIR (machine, sans texte) : la presse"),
    (27.87, 30.07, False, 0.75, Z(1.12, 1.28, .5, .5, .5, .5), "la presse s'abaisse (ralenti)"),
    (30.07, 31.23, False, 1.0, S(1.22, .5, .45), "les pièces découpées"),
    (31.23, 33.83, False, 1.0, Z(1.12, 1.28, .5, .4, .45, .4), "la colle"),
    (33.83, 37.23, False, 1.1, S(1.20, .5, .45, 1.2), "SÉQUENCE : le rouleau"),
    (37.23, 38.5, False, 1.0, Z(1.30, 1.15, .5, .5, .5, .5), "la bobine de fil rouge"),
    (38.5, 40.5, True, 1.0, S(1.15, .5, .45), "SÉQUENCE MIROIR (sans texte) : le fil passe"),
    (40.5, 42.23, False, 1.0, Z(1.35, 1.20, .5, .45, .5, .45), "SÉQUENCE : couture (faux 2e angle)"),
    (42.23, 44.0, False, 1.0, S(1.15, .5, .4), "on ponce la tranche (large)"),
    (44.0, 45.47, False, 1.0, S(1.35, .45, .38, -1.2), "on ponce (faux 2e angle serré)"),
    (45.47, 47.5, False, 1.0, Z(1.12, 1.28, .5, .4, .5, .4), "la tranche"),
    (47.5, 49.03, False, 1.0, S(1.22, .5, .45), "on lisse sur la planche"),
    (49.03, 50.77, False, 1.0, Z(1.28, 1.12, .5, .4, .5, .42), "la tranche lissée"),
    (50.77, 52.83, False, 1.0, S(1.15, .5, .45), "SÉQUENCE : on lustre"),
    (52.83, 55.67, False, 1.0, Z(1.12, 1.30, .5, .4, .5, .38), "SÉQUENCE : le lustrage au chiffon"),
    (55.67, 56.6, False, 0.9, S(1.20, .5, .4), "SÉQUENCE : la carte rentre"),
    (57.6, 58.5, False, 0.85, Z(1.25, 1.12, .5, .45, .5, .45), "le côté adidas"),
    (58.5, 60.2, False, 0.85, Z(1.12, 1.25, .5, .5, .5, .55), "SÉQUENCE : RÉSULTAT FINAL posé sur la table"),
]
BONUS = []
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
    if i > 1 and not note.startswith("SÉQUENCE"):
        assert not [x for x in _coupes if a + 0.05 < x < b - 0.05], ("coupe de la source dans un plan", a, b)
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


tmp = tempfile.mkdtemp(prefix="montage030-")
# 1) son : chaque plan à sa vitesse (l'utilisateur le coupe souvent, mais on le garde propre)
liste = []
for i, (a, b, m, v, c, _) in enumerate(seq):
    d = (b - a) / v
    seg = f"{tmp}/a{i:02d}.wav"
    af = f"atempo={v},afade=t=in:d=0.01,afade=t=out:st={d - 0.012:.3f}:d=0.012"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a}", "-t", f"{b - a}", "-i", SRC, "-vn", "-af", af,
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
    idx, prev, frame = -1, None, None
    for k in range(n_out):
        pos = k * v
        fr = pos - math.floor(pos) if v < 1 else 0.0
        want = (math.floor(pos) + (1 if fr > 1e-6 else 0)) if v < 1 else round(pos)
        while idx < want:
            buf = dec.stdout.read(W * H * 3)
            if len(buf) < W * H * 3:
                fr = 0.0
                break
            prev, frame = frame, np.frombuffer(buf, np.uint8).reshape(H, W, 3)
            idx += 1
        # ralenti : fondu entre les deux images voisines (plus fluide que des images répétées)
        img = cv2.addWeighted(prev, 1 - fr, frame, fr, 0) if fr > 1e-6 and prev is not None else frame
        img = img[:, ::-1] if m else img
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
