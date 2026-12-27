"""Montage de la partie HAUTE (split screen) : extraits en 1080x820, bas laissé noir pour le visage.
Usage : python3 montage.py apercu|final sortie.mp4   (à lancer depuis la racine du dépôt)"""
import subprocess, sys
R = "videos/010-avengers-doomsday/rushes/original/"
SRC = {"f": R + "bande-annonce-finale-vf.mp4", "h": R + "bande-annonce-officielle-vo.mp4"}
FPS, H, MOTS_S = 24000 / 1001, 820, 3.4
# (texte dit, pause ajoutée, [(source, début, durée max, centre horizontal 0-1)])
SEG = [
 ("Ce film vient de faire le plus gros démarrage de toute l'histoire du cinéma américain. Et pourtant, c'est aussi le Marvel le moins bien noté par la presse.", .4,
  [("f",95.25,1.35,.62),("h",54.15,.55,.5),("h",88.8,.85,.55),("f",150.0,.45,.5),("h",89.85,1.2,.6),("h",45.6,1.2,.5),("f",116.95,.8,.6),("f",155.9,1.5,.62),("h",46.9,1.0,.5),("f",99.05,.9,.73)]),
 ("Alors prends ton pop-corn, parce que l'histoire est complètement folle.", .4,
  [("h",30.1,3.4,.5),("f",118.5,1.25,.7)]),
 ("On y suit Steve, un ancien héros de guerre qui a tout plaqué pour vivre la vie dont il rêvait. Une petite maison à la campagne, la femme de sa vie, et un enfant.", .4,
  [("f",27.0,1.75,.62),("f",55.35,1.3,.65),("f",59.2,2.0,.45),("f",31.95,1.35,.72),("f",62.85,1.2,.4),("f",39.1,1.3,.42),("f",15.15,1.8,.55)]),
 ("Le problème, c'est que cet enfant ne sait pas qui est vraiment son père. Et Steve n'arrive pas à lui dire la vérité.", .4,
  [("f",72.35,1.0,.25),("f",22.0,1.15,.28),("f",23.27,.92,.62),("f",10.8,2.4,.28),("f",34.85,2.6,.6)]),
 ("Sauf qu'un soir, des inconnus débarquent devant chez lui. Ils connaissent son nom. Et là, Steve comprend une chose terrible : cette vie parfaite, elle a eu des conséquences.", .4,
  [("f",41.7,1.5,.35),("f",43.4,1.9,.45),("f",45.5,1.6,.75),("f",64.9,.95,.5),("f",67.78,.65,.68),("f",75.5,1.7,.6),("f",77.9,2.6,.62)]),
 ("Parce que quelqu'un veut lui faire payer. Un homme en armure, caché derrière un masque de fer, persuadé que ces héros vivent des vies qu'ils ont volées. Et il est venu les reprendre.", .4,
  [("f",83.95,2.7,.5),("h",21.6,2.4,.5),("f",101.6,.5,.6),("h",97.85,.75,.72),("f",136.9,1.3,.55),("f",138.4,2.0,.52),("h",51.4,2.4,.55)]),
 ("Et moi, pendant ce temps, je culpabilise parce que j'ai gardé le stylo de la banque.", .4,
  [("f",124.85,1.35,.38),("f",175.65,1.3,.62),("f",179.55,.6,.42),("f",129.7,.8,.62),("f",172.0,1.6,.5)]),
 ("Mais attends, le plus fou, c'est l'acteur derrière le masque : Robert Downey Junior. Oui, oui, Iron Man. Le héros qui a sauvé tout le monde revient dans la peau du méchant.", .4,
  [("h",93.7,1.4,.62),("f",97.85,.65,.82),("h",96.35,.6,.8),("h",18.5,2.6,.45),("f",136.2,.6,.5),("f",98.6,.38,.45),("f",85.0,1.7,.5),("h",52.0,1.6,.6),("f",139.0,1.4,.52),("f",99.05,.95,.73)]),
 ("Pour l'arrêter, il va falloir réunir des héros venus de trois univers différents. Les Avengers, les Quatre Fantastiques et les X-Men. Des gens qui ne se connaissent pas, et qui ne se font pas du tout confiance.", .4,
  [("h",38.2,2.0,.5),("h",35.25,1.4,.55),("f",119.9,.7,.5),("h",83.25,1.2,.4),("f",141.1,2.0,.5),("f",144.6,.8,.55),("f",146.1,.8,.5),("h",56.4,1.0,.6),("h",60.6,1.1,.55),("h",71.6,1.2,.5),("h",74.2,.9,.5),("f",157.9,2.4,.55)]),
 ("Ce film, c'est Avengers : Doomsday.", .9, [("f",166.9,3.0,"titre")]),
 ("En France, il a fait plus de deux millions et demi d'entrées en une seule semaine. Alors, chef-d'œuvre ou grosse déception ? Mets-moi ta note sur dix en commentaire, mentionne la personne avec qui tu vas le voir, et abonne-toi pour ne pas louper le prochain film.", 1.2,
  [("f",147.6,1.2,.5),("f",151.1,1.6,.55),("f",153.7,1.4,.7),("h",107.2,2.4,.72),("h",112.0,.9,.45),("h",104.2,2.4,.55),("f",108.95,1.2,.4),("f",127.7,.75,.48),("h",64.6,2.0,.5),("h",43.2,1.1,.45),("f",123.7,1.0,.5),("f",167.6,2.2,"titre")]),
]
def tc(t): return f"{int(t//60)}:{t%60:04.1f}"
def plan():
    t, shots = 0, []
    for texte, pause, sh in SEG:
        d = len(texte.replace(" :","").replace(" ?","").split()) / MOTS_S + pause
        tot = sum(s[2] for s in sh); k = d / tot
        if k > 1.0: print(f"! segment {tc(t)} trop court : besoin {d:.1f}s, dispo {tot:.1f}s"); k = 1
        print(f"[{tc(t)}] {texte}")
        for s, a, m, cx in sh:
            n = max(9, round(m * k * FPS)); n = min(n, int(m * FPS)); shots.append((s, a, n, cx, t)); t += n / FPS
    print("durée", round(t, 2), "s,", len(shots), "plans"); return shots
if __name__ == "__main__":
    mode, out = sys.argv[1:3]; shots = plan(); cmd = ["ffmpeg", "-v", "error", "-y"]; fc = []
    for i, (s, a, n, cx, _) in enumerate(shots):
        cmd += ["-ss", f"{a:.3f}", "-t", f"{n/FPS+.3:.3f}", "-i", SRC[s]]
        base = f"[{i}:v]crop=1920:804:0:138"
        if cx == "titre":
            fc.append(f"{base},split[a{i}][b{i}];[a{i}]scale=-2:{H},crop=1080:{H},gblur=30[c{i}];[b{i}]crop=1560:804,scale=1080:-2:flags=lanczos[d{i}];[c{i}][d{i}]overlay=0:(H-h)/2")
        else:
            fc.append(f"{base},scale=-2:{H}:flags=lanczos,crop=1080:{H}:'min(max(iw*{cx}-540,0),iw-1080)':0")
        fc[-1] += f",trim=end_frame={n},setpts=PTS-STARTPTS,setsar=1[v{i}]"
    fc.append("".join(f"[v{i}]" for i in range(len(shots))) + f"concat=n={len(shots)}:v=1,fps=24000/1001,pad=1080:1920:0:0:black" + (",scale=540:-2" if mode == "apercu" else "") + ",format=yuv420p[o]")
    q = ["-crf", "26", "-preset", "veryfast"] if mode == "apercu" else ["-crf", "14", "-preset", "slow"]
    cmd += ["-filter_complex", ";".join(fc), "-map", "[o]", "-c:v", "libx264", *q, "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", out]
    subprocess.run(cmd, check=True)
