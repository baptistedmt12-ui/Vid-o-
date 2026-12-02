# Plan de remontage 023 (Kawasaki ZX-10R) : blocs de ~5 s, miroir alterné à chaque bloc ; plans très courts (< 2,5 s).
import json
B = [
 ("n", [(0.0,1.4,1),(1.95,3.2,1),(3.25,4.45,1),(4.5,5.3,1)]),                      # moto sous la mousse + rinçage
 ("f", [(5.4,7.1,1.5),(7.2,8.9,1.5),(14.7,16.5,1.5),(9.0,11.6,2)]),                 # chaîne, moyeu, moteur
 ("n", [(11.7,14.6,2),(30.3,32.9,2),(26.9,30.2,2.2),(16.6,19.1,2)]),                # étrier, disque, fourche, échappement
 ("f", [(19.3,22.1,2),(22.3,24.5,1.6),(24.6,26.7,1.6),(33.0,35.8,2)]),              # réservoir au pinceau, gant
 ("n", [(35.9,39.8,2),(39.95,41.9,1.5),(42.1,44.7,2),(44.9,47.5,2)]),               # gant, pont, séchage
 ("f", [(47.6,49.0,1),(49.2,51.4,1.6),(51.5,54.7,2.2),(54.9,57.2,1.6)]),            # film de protection
 ("n", [(57.4,61.9,2.2),(62.1,63.5,1),(63.6,66.1,1.8),(66.2,68.6,1.8)]),            # film (suite)
 ("f", [(68.7,72.1,2.4),(72.3,76.1,2.6),(76.2,78.9,1.8),(79.0,83.4,2.4)]),          # film « Ninja », pistolet
 ("n", [(83.5,86.5,1.3),(88.4,89.7,1),(90.7,92.8,1)]),                # contact, détails finis
 ("f", [(93.0,95.0,1),(95.2,96.7,1),(99.85,102.25,1.5),(103.6,104.4,1)]),            # détails finis
 ("n", [(0.2,1.0,1),(96.75,99.7,"auto")]),                                         # avant (mousse) / après : la moto entière
]
segs, flips, t = [], [], 0.0
for i,(m,l) in enumerate(B):
    if i: flips.append(round(t,2))
    for a,b,s in l:
        segs.append([a,b,m,s])
        if s!="auto": t += (b-a)/s
print("avant dernier :", round(t,2), "flips :", flips)
json.dump(segs, open(__file__.replace("plan.py","segments.json"),"w"))
