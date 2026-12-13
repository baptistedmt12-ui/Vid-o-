"""Montage voix off + images (vidéo 029, top 3 voitures jeunes permis < 5000 €)."""
import json, os, subprocess, sys, hashlib, time, re
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageFilter, ImageEnhance, ImageFont

R = sys.argv[1]            # dossier de travail (scratchpad/v29)
OUT = sys.argv[2]          # fichier final
os.chdir(R)
UA = "SportMontageBot/1.0 (https://claude.ai; test@example.com) curl/8"
FONT = "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf"
DUREE = 66.5
pix = {**json.load(open("pix.json")), **json.load(open("pix2.json")), **json.load(open("pix3.json"))}
wik = json.load(open("wiki.json"))
pv = {x["id"]: x for v in pix.values() for x in v if x["src"] == "pixv"}

# (t0, t1, type, clé, index ou début, xf)
PLANS = [
    (0.00, 2.00, "pv", 88481, 1.0, .5),
    (2.00, 3.06, "pv", 133707, 2.0, .5),
    (3.06, 4.84, "pv", 61299, 1.0, .5),
    (4.84, 6.92, "wk", "bmw116", 9, .5),
    (6.92, 9.34, "wk", "bmw", 0, .5),
    (9.34, 12.28, "wk", "bmw116", 7, .5),
    (12.28, 13.76, "wk", "bmw2", 0, .5),
    (13.76, 15.32, "pv", 2029, 2.0, .45),
    (15.32, 18.22, "wk", "bmwint", 0, .5),
    (18.22, 18.86, "pp", "steerp", 5, .5),
    (18.86, 20.20, "pp", "climp", 2, .5),
    (20.20, 21.60, "pp", "seatp", 1, .5),
    (21.60, 24.38, "pv", 241574, 3.0, .15),
    (24.38, 27.46, "pv", 536, 3.0, .45),
    (27.46, 29.12, "wk", "clio", 5, .5),
    (29.12, 31.10, "wk", "clio2", 1, .5),
    (31.10, 33.70, "wk", "cliorear", 4, .5),
    (33.70, 34.98, "wk", "cliorear", 2, .5),
    (34.98, 36.68, "pp", "parkp", 5, .5),
    (36.68, 37.84, "pv", 159710, 1.0, .5),
    (37.84, 38.98, "pv", 177415, 1.0, .5),
    (38.98, 41.46, "pv", 80314, 1.0, .5),
    (41.46, 43.10, "pp", "keyp", 2, .5),
    (43.10, 44.38, "pp", "cruisep", 0, .5),
    (44.38, 46.54, "wk", "clioint", 3, .5),
    (46.54, 48.52, "wk", "p207", 9, .5),
    (48.52, 51.36, "wk", "p207", 8, .5),
    (51.36, 52.70, "wk", "p207rear", 5, .5),
    (52.70, 54.52, "wk", "p207rear", 9, .5),
    (54.52, 55.50, "wk", "p207int", 1, .5),
    (55.50, 57.10, "pv", 22609, 1.0, .5),
    (57.10, 59.32, "pp", "sunroof", 0, .5),
    (59.32, 61.12, "pp", "parkp", 3, .5),
    (61.12, 62.74, "wk", "p207sw", 8, .5),
    (62.74, 64.20, "pp", "partsp", 0, .5),
    (64.20, DUREE, "duo", ("bmw", 0, "p207", 9), 0, .5),
]
W, Y, B = "white", "yellow", None
TEXTES = [
    (0.15, 2.00, "TOP 3 VOITURES", 110, W, 300), (1.12, 2.00, "À MOINS DE 5000 €", 95, Y, 450),
    (2.00, 3.06, "JEUNES PERMIS", 115, W, 330),
    (3.06, 4.84, "LA N°1", 150, Y, 290), (3.66, 4.84, "VA EN ÉNERVER PLUS D'UN", 75, W, 480),
    (4.84, 6.92, "#3", 260, Y, 230), (5.40, 6.92, "BMW SÉRIE 1", 110, W, 540),
    (7.88, 9.34, "À MOINS DE 5000 €", 95, Y, 330),
    (9.34, 12.28, "116i ESSENCE", 105, W, 300), (10.52, 12.28, "115 À 122 CH", 115, Y, 460),
    (12.28, 13.76, "5 PLACES", 115, W, 300), (12.92, 13.76, "3 OU 5 PORTES", 105, Y, 460),
    (13.90, 15.32, "330 L", 200, Y, 270), (13.90, 15.32, "DE COFFRE", 90, W, 520),
    (16.04, 18.22, "FINITION AU-DESSUS", 85, W, 300), (16.04, 18.22, "DU LOT", 110, Y, 440),
    (18.22, 18.86, "VOLANT CUIR", 110, W, 330),
    (18.86, 20.20, "CLIM AUTO", 120, W, 330),
    (20.20, 21.60, "SIÈGES CHAUFFANTS", 90, W, 330),
    (21.88, 24.38, "PROPULSION", 125, Y, 300), (22.52, 24.38, "ROUES ARRIÈRE", 90, W, 470),
    (24.38, 25.98, "JEUNE PERMIS", 115, W, 330), (25.98, 27.46, "BONNE IDÉE ?", 120, Y, 330),
    (27.46, 29.12, "#2", 260, Y, 230), (28.34, 29.12, "RENAULT CLIO 3", 100, W, 540),
    (29.40, 31.10, "TOUT LE MONDE", 100, W, 300), (29.86, 31.10, "L'A EUE", 120, Y, 450),
    (31.10, 33.70, "1.2 ESSENCE", 110, W, 300), (32.68, 33.70, "75 CH", 150, Y, 450),
    (33.70, 34.98, "5 PLACES · 5 PORTES", 80, W, 330),
    (35.12, 36.68, "288 L", 200, Y, 270), (35.12, 36.68, "DE COFFRE", 90, W, 520),
    (36.88, 37.84, "CONSO FAIBLE", 110, W, 330),
    (37.84, 38.98, "ENTRETIEN", 120, W, 300), (37.84, 38.98, "PAS CHER", 110, Y, 460),
    (40.12, 41.46, "ASSURANCE", 120, W, 300), (40.48, 41.46, "RAISONNABLE", 110, Y, 460),
    (42.16, 43.10, "CARTE MAINS LIBRES", 85, W, 330),
    (43.24, 44.38, "RÉGULATEUR", 115, W, 330),
    (44.38, 45.12, "CLIM", 130, W, 330),
    (45.12, 46.54, "SIMPLE · SOLIDE", 95, W, 300), (46.24, 46.54, "EFFICACE", 110, Y, 450),
    (46.54, 48.52, "#1", 260, Y, 230), (47.48, 48.52, "PEUGEOT 207", 110, W, 540),
    (48.52, 51.36, "1.4 ESSENCE", 110, W, 300), (50.26, 51.36, "95 CH", 150, Y, 450),
    (51.36, 52.70, "5 PLACES · 5 PORTES", 80, W, 330),
    (52.86, 54.52, "270 L", 200, Y, 270), (52.86, 54.52, "DE COFFRE", 90, W, 520),
    (54.52, 55.50, "VRAI CONFORT", 110, W, 330),
    (55.50, 57.10, "TENUE DE ROUTE", 100, W, 330),
    (57.92, 59.32, "TOIT PANORAMIQUE", 90, W, 330),
    (60.16, 61.12, "RADARS DE RECUL", 95, W, 330),
    (61.66, 62.74, "LA PLUS COMPLÈTE", 95, Y, 330),
    (62.98, 64.20, "PIÈCES PARTOUT", 100, W, 330),
    (64.20, DUREE, "LA 207", 150, Y, 260), (65.02, DUREE, "DEVANT LA BMW ?", 95, W, 450),
]


def run(cmd):
    subprocess.run(cmd, check=True)


def dl(url, f, ua=UA):
    for _ in range(6):
        if os.path.exists(f) and os.path.getsize(f) > 5000:
            try:
                if f.endswith(".mp4"): return f
                Image.open(f).verify(); return f
            except Exception:
                pass
        subprocess.run(["curl", "-s", "-L", "-A", ua, "-o", f, url]); time.sleep(1.5)
    raise SystemExit(f"échec téléchargement {url}")


def wiki_url(x):
    t = x["thumb"].split("?")[0]
    larg = 1920 if x["w"] >= 1920 else 1280 if x["w"] >= 1280 else None
    if larg is None:
        return t.replace("/400px-", f"/{x['w']}px-") if "/400px-" in t else t
    return re.sub(r"/\d+px-", f"/{larg}px-", t)


def photo_source(kind, key, i):
    if kind == "wk":
        x = wik[key][i]; f = "src/w" + hashlib.md5(x["title"].encode()).hexdigest()[:10] + ".jpg"
        return dl(wiki_url(x), f), x
    x = pix[key][i]; f = f"src/p{x['id']}.jpg"
    return dl(x["url"], f, ua="curl/8"), x


def compose(imgs, f):
    """Photo entière posée sur un fond flou (ou deux photos l'une sous l'autre)."""
    base = Image.open(imgs[0]).convert("RGB")
    s = max(1080 / base.width, 1920 / base.height)
    bg = base.resize((int(base.width * s) + 1, int(base.height * s) + 1)).crop((0, 0, 1080, 1920))
    bg = ImageEnhance.Brightness(bg.filter(ImageFilter.GaussianBlur(40))).enhance(0.55)
    zones = [(620, 1820)] if len(imgs) == 1 else [(640, 1220), (1250, 1830)]
    for p, (y0, y1) in zip(imgs, zones):
        im = Image.open(p).convert("RGB")
        k = min(1080 / im.width, (y1 - y0) / im.height)
        im = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS)
        bg.paste(im, ((1080 - im.width) // 2, (y0 + y1 - im.height) // 2))
    bg.save(f, quality=95)


ZOOM = ("fps=30,scale=-2:2112:flags=lanczos,crop=ih*9/16:ih:max(0\\,min(iw-ih*9/16\\,iw*{xf}-ih*9/32)):0,"
        "scale=w='1080+108*t/{d}':h=-2:eval=frame:flags=bicubic,crop=1080:1920,setsar=1,format=yuv420p")


def plan(i):
    t0, t1, kind, key, arg, xf = PLANS[i]
    d = t1 - t0; seg = f"seg/s{i:02d}.mp4"
    vf = ZOOM.format(xf=xf, d=d)
    if kind == "pv":
        x = pv[key]; f = dl(x["url"], f"src/v{key}.mp4", ua="curl/8")
        run(["ffmpeg", "-v", "error", "-y", "-ss", str(arg), "-i", f, "-t", f"{d:.3f}", "-vf", vf, "-an",
             "-c:v", "libx264", "-preset", "veryfast", "-crf", "14", "-r", "30", seg])
        return
    if kind == "duo":
        a = photo_source("wk", key[0], key[1])[0]; b = photo_source("wk", key[2], key[3])[0]
        compose([a, b], f"seg/c{i:02d}.jpg")
    else:
        compose([photo_source(kind, key, arg)[0]], f"seg/c{i:02d}.jpg")
    run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-framerate", "30", "-i", f"seg/c{i:02d}.jpg", "-t", f"{d:.3f}",
         "-vf", vf, "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "14", "-r", "30", seg])


os.makedirs("src", exist_ok=True); os.makedirs("seg", exist_ok=True); os.makedirs("txt", exist_ok=True)
seuls = [int(a) for a in sys.argv[3:] if a != 'x'] if len(sys.argv) > 3 else range(len(PLANS))
with ThreadPoolExecutor(2) as ex:
    list(ex.map(plan, seuls))

# crédits
cred = set()
for t0, t1, kind, key, arg, xf in PLANS:
    if kind == "wk":
        cred.add(wik[key][arg]["artist"] + " (" + wik[key][arg]["lic"] + ")")
    if kind == "duo":
        for k, j in ((key[0], key[1]), (key[2], key[3])):
            cred.add(wik[k][j]["artist"] + " (" + wik[k][j]["lic"] + ")")
open("credits.txt", "w").write("\n".join(sorted(cred)) + "\n")

# textes (taille réduite si trop large)
fl = []
for j, (a, b, txt, size, col, y) in enumerate(TEXTES):
    while ImageFont.truetype(FONT, size).getlength(txt) > 1000:
        size -= 4
    open(f"txt/t{j:02d}.txt", "w").write(txt)
    bw = max(4, size // 14)
    fl.append(f"drawtext=fontfile={FONT}:textfile=txt/t{j:02d}.txt:fontsize={size}:fontcolor={col}:"
              f"borderw={bw}:bordercolor=black:shadowx=4:shadowy=4:shadowcolor=black@0.6:"
              f"x=(w-text_w)/2:y={y}:alpha='min(1,(t-{a})/0.12)':enable='between(t,{a},{b})'")
open("seg/liste.txt", "w").write("".join(f"file 's{i:02d}.mp4'\n" for i in range(len(PLANS))))
run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "seg/liste.txt", "-i", "voix.mp3",
     "-filter_complex", "[0:v]" + ",".join(fl) + "[v];[1:a]apad,atrim=0:" + str(DUREE) + "[a]",
     "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p",
     "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-t", str(DUREE), OUT])
print("ok", OUT)
