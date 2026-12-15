"""Montage 031 — mélange de 3 vidéos de fabrication de portefeuilles en ballon de foot US (Seahawks/NFL, Ohio State,
ballon NFL avec puce). Même moteur que la 030 (recadrage en mouvement, faux 2e angle, ralentis fondus, miroir seulement
sans logo ni texte, étalonnage commun qui rapproche les 3 sources). Les étapes des 3 ballons sont entremêlées dans
l'ordre de fabrication. Aucun plan où le créateur parle face caméra. Son : bruits d'atelier des vidéos B et C ;
la vidéo A est muette ici (sa voix en anglais court sur tous ses plans).
v2 : tout à vitesse normale (pas de ralenti) ; on garde les passages où il tient le ballon, le cuir ou les
portefeuilles, on écarte ceux où il parle juste face caméra.
Usage (depuis la racine du dépôt) : python3 videos/031-portefeuilles-3-ballons/outils/montage.py"""
import math, os, subprocess, tempfile
import numpy as np
import cv2

D = "videos/031-portefeuilles-3-ballons"
SRCS = {"A": "A-seahawks-nfl", "B": "B-ohio-state", "C": "C-nfl-puce"}
MUET = {"A"}
OUT = f"{D}/export/031-v2.mp4"
W, H, FPS = 1080, 1920, 30


def Z(z0, z1, cx0, cy0, cx1, cy1, rot=0.0):
    return (z0, z1, cx0, cy0, cx1, cy1, rot)


def S(z, cx=0.5, cy=0.5, rot=0.0):
    return (z, z, cx, cy, cx, cy, rot)


# (source, début, fin, miroir, vitesse, cadrage, note)
PLANS = [
    ("C", 4.93, 6.33, False, 1.0, Z(1.30, 1.15, .5, .42, .5, .42), "ACCROCHE : la lame entre dans la couture"),
    ("A", 32.37, 34.0, False, 1.0, Z(1.30, 1.18, .5, .55, .5, .55), "TEASER : les trois portefeuilles finis"),
    ("A", 0.0, 1.47, False, 1.0, Z(1.12, 1.28, .5, .45, .5, .45), "le ballon des Seahawks"),
    ("A", 1.47, 2.73, False, 1.0, S(1.2, .5, .45), "deux ballons NFL"),
    ("B", 0.0, 1.47, False, 1.0, Z(1.12, 1.28, .5, .35, .5, .33), "le ballon Ohio State"),
    ("C", 3.8, 4.93, False, 1.0, S(1.2, .5, .4), "le ballon NFL"),
    ("C", 6.33, 8.53, False, 1.0, S(1.15, .5, .4, 1.2), "on ouvre la couture"),
    ("B", 1.47, 3.23, False, 1.0, Z(1.15, 1.3, .5, .45, .5, .45), "SÉQUENCE : lacets coupés, doublure retirée"),
    ("A", 2.73, 5.4, False, 1.0, Z(1.12, 1.28, .5, .5, .5, .55), "on sépare la doublure du cuir"),
    ("C", 8.53, 9.7, False, 1.0, Z(1.3, 1.15, .5, .45, .5, .45), "on sort la vessie"),
    ("C", 9.7, 10.8, True, 1.0, S(1.2, .5, .45), "MIROIR (sans logo) : la vessie"),
    ("C", 10.8, 12.8, True, 1.0, Z(1.12, 1.28, .5, .5, .5, .45), "MIROIR (sans logo) : on cherche la puce"),
    ("C", 12.8, 14.77, False, 1.0, S(1.35, .5, .45, -1.2), "on découpe autour de la puce (faux 2e angle)"),
    ("C", 14.77, 16.3, False, 1.0, Z(1.15, 1.3, .45, .42, .45, .4), "la puce dans la main"),
    ("A", 5.4, 7.57, True, 1.0, Z(1.15, 1.3, .5, .55, .5, .55), "MIROIR (sans logo) : le cuir trempe"),
    ("B", 3.23, 5.13, False, 1.0, S(1.2, .5, .45), "SÉQUENCE : l'eau rouge, la presse"),
    ("A", 7.57, 9.0, False, 1.0, Z(1.12, 1.28, .5, .4, .5, .4), "le gabarit Seahawks"),
    ("A", 9.0, 10.5, False, 1.0, S(1.2, .5, .45), "le gabarit NFL"),
    ("A", 10.5, 12.0, True, 1.0, Z(1.12, 1.28, .5, .45, .5, .5), "MIROIR (machine) : la presse s'abaisse"),
    ("A", 12.0, 14.53, False, 1.0, S(1.15, .5, .5), "les petites découpes"),
    ("B", 5.13, 6.18, False, 1.0, Z(1.3, 1.15, .5, .5, .5, .5), "on marque le cuir"),
    ("A", 14.53, 17.43, False, 1.0, Z(1.12, 1.28, .5, .55, .5, .6), "la colle"),
    ("A", 17.43, 19.2, True, 1.0, S(1.15, .5, .5), "MIROIR (sans logo) : la couture à la main"),
    ("B", 6.2, 7.5, False, 1.0, S(1.2, .4, .4), "la couture"),
    ("A", 19.2, 20.9, True, 1.0, S(1.35, .5, .5, 1.2), "MIROIR (sans logo) : couture (faux 2e angle serré)"),
    ("B", 7.5, 9.27, False, 1.0, Z(1.15, 1.3, .45, .5, .45, .5), "SÉQUENCE : la tranche"),
    ("B", 9.27, 10.37, False, 1.0, S(1.2, .4, .5), "le ponçage"),
    ("B", 10.37, 11.57, False, 1.0, Z(1.3, 1.15, .5, .5, .5, .5), "la tranche finie"),
    ("A", 21.05, 22.6, False, 1.0, Z(1.15, 1.3, .5, .55, .5, .55), "le porte-clés NFL"),
    ("A", 22.6, 24.0, False, 1.0, S(1.25, .5, .58), "porte-clés et portefeuille"),
    ("A", 24.0, 25.6, False, 1.0, Z(1.3, 1.15, .5, .58, .5, .58), "le portefeuille Seahawks"),
    ("A", 25.6, 28.1, False, 1.0, S(1.2, .5, .58), "le côté NFL, les cartes"),
    ("B", 11.57, 12.77, False, 1.0, S(1.2, .5, .5), "SÉQUENCE : le côté Nike, les billets"),
    ("A", 28.2, 30.2, False, 1.0, Z(1.12, 1.25, .5, .58, .5, .6), "les autres portefeuilles"),
    ("A", 30.2, 32.37, False, 1.0, S(1.2, .5, .6), "Michigan et LSU"),
    ("B", 12.77, 13.9, False, 1.0, Z(1.12, 1.25, .5, .6, .5, .6), "RÉSULTAT FINAL posé sur la table"),
]
GRADE = ("eq=contrast=1.08:saturation=1.10:gamma=0.98,"
         "colorbalance=rs=-0.02:bs=0.03:rh=0.02:bh=-0.02,"
         "unsharp=5:5:0.35:5:5:0,vignette=angle=PI/6")

coupes = {k: [float(x) for x in open(f"{D}/outils/coupes-{v}.txt")] for k, v in SRCS.items()}
for i, (s, a, b, m, v, c, note) in enumerate(PLANS):
    d = (b - a) / v
    assert 1.0 - 1e-6 <= d <= 5.0 + 1e-6, ("durée à l'écran hors 1-5 s", s, a, b, d)
    z0, z1, *_r, rot = c
    t = math.radians(abs(rot))
    assert min(z0, z1) >= math.cos(t) + H / W * math.sin(t) + 1e-3, ("zoom trop faible pour la rotation", s, a)
    assert max(z0, z1) <= 1.4, ("zoom trop fort pour la qualité", s, a)
    if not note.startswith("SÉQUENCE"):
        assert not [x for x in coupes[s] if a + 0.05 < x < b - 0.05], ("coupe de la source dans un plan", s, a, b)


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


tmp = tempfile.mkdtemp(prefix="montage031-")
# 1) son : chaque plan à sa vitesse (l'utilisateur le coupe souvent, mais on le garde propre)
liste = []
for i, (s, a, b, m, v, c, _) in enumerate(PLANS):
    d = (b - a) / v
    seg = f"{tmp}/a{i:02d}.wav"
    if s in MUET:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", f"{d:.4f}",
                        "-c:a", "pcm_s16le", seg], check=True)
    else:
        af = f"atempo={v},afade=t=in:d=0.01,afade=t=out:st={d - 0.012:.3f}:d=0.012"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a}", "-t", f"{b - a}", "-i", f"{D}/rushes/{SRCS[s]}.mp4",
                        "-vn", "-af", af + f",apad=whole_dur={d:.4f}", "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2", seg],
                       check=True)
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
for s, a, b, m, v, c, _ in PLANS:
    n_out = round((b - a) / v * FPS)
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", f"{a}", "-i", f"{D}/rushes/{SRCS[s]}.mp4", "-t", f"{b - a + 0.2}",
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
print(f"montage {sum((b - a) / v for _s, a, b, _m, v, *_ in PLANS):.1f} s ; {len(PLANS)} plans ; {total} images")
