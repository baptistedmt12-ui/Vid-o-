"""Recale le VRAI texte du script sur les temps Whisper et découpe en petits groupes (2-3 mots) façon sous-titres TikTok.
Usage : python3 scripts/mots_script.py <script.json> <id> <mots_whisper.json> <sortie.json>"""
import json, re, sys, unicodedata, difflib
par = json.load(open(sys.argv[1]))[sys.argv[2]]; W = json.load(open(sys.argv[3]))
norm = lambda s: re.sub(r"[^a-z]", "", unicodedata.normalize("NFD", s.lower().replace("130", "centtrente").replace("5", "cinq").replace("œ", "oe")).encode("ascii", "ignore").decode())
A, tA = "", []
for a, b, w in W:
    n = norm(w)
    for i, c in enumerate(n): A += c; tA.append((a+(b-a)*i/len(n), a+(b-a)*(i+1)/len(n)))
words = []
for t in " ".join(par).replace(" !", "\u00a0!").replace(" ?", "\u00a0?").replace("« ", "").replace(" »", "").replace(" :", ":").split(" "):
    if t: words.append(t)
B, own = "", []
for i, w in enumerate(words):
    for c in norm(w): B += c; own.append(i)
T = [[None, None] for _ in words]
for m in difflib.SequenceMatcher(None, A, B, autojunk=False).get_matching_blocks():
    for k in range(m.size):
        i = own[m.b+k]; a, b = tA[m.a+k]; T[i][0] = a if T[i][0] is None else T[i][0]; T[i][1] = b
assert all(x[0] is not None for x in T), [w for w, x in zip(words, T) if x[0] is None]
SMALL = {"le", "la", "les", "un", "une", "de", "et", "du", "des", "je", "tu", "te", "à", "en", "ne", "ton", "tes", "ma", "cette", "ces", "au", "sur", "mal", "se", "que", "qui", "vers", "ça", "bien", "tout", "si", "d'un", "côté"}
G, cl = [], []
def flush():
    n = len(cl)
    if not n: return
    best = [(0, 0)]+[None]*n                       # découpage optimal de la proposition en groupes équilibrés
    for j in range(1, n+1):
        o = []
        for i in range(max(0, j-4), j):
            t = " ".join(x["w"] for x in cl[i:j]); L = len(t)
            if j-i > 1 and L > 18: continue
            o.append((best[i][0]+(L-13)**2+(60 if j < n and cl[j-1]["w"].lower() in SMALL else 0)+(30 if j-i == 4 else 0), i))
        best[j] = min(o)
    cuts = [n]
    while cuts[-1]: cuts.append(best[cuts[-1]][1])
    cuts.reverse(); G.extend(cl[i:j] for i, j in zip(cuts, cuts[1:])); cl.clear()
for w, (a, b) in zip(words, T):
    cl.append({"w": w.rstrip(":"), "a": round(a, 2), "b": round(b, 2)})
    if re.search(r"[.!?,:]$", w): flush()
flush()
for g in G:
    g[-1]["w"] = re.sub(r"[.,]$", "", g[-1]["w"])
json.dump(G, open(sys.argv[4], "w"), ensure_ascii=False)
for g in G: print(g[0]["a"], " ".join(x["w"] for x in g), end=" | ")
