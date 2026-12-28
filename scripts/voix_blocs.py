"""Voix off Maxime par blocs enchaînés (previous_text / next_text / previous_request_ids) : ton naturel, et si un mot
est raté on ne régénère que son bloc.
Usage : ELEVENLABS_API_KEY=... python3 scripts/voix_blocs.py <script.json> <dossier> [blocs à refaire, ex. 0,2]
script.json : liste de blocs {"texte": …, "stabilite": …, "style": …}. La clé n'est jamais écrite dans le dépôt.
Un bloc déjà présent n'est jamais regénéré sans être demandé (économie de crédits)."""
import json, os, sys, urllib.request, urllib.error
B = json.load(open(sys.argv[1])); D = sys.argv[2]; os.makedirs(D, exist_ok=True)
refaire = {int(i) for i in sys.argv[3].split(',')} if len(sys.argv) > 3 else set()
idf = f'{D}/ids.json'; ids = json.load(open(idf)) if os.path.exists(idf) else {}; total = 0
for i, b in enumerate(B):
    out = f'{D}/bloc{i}.mp3'
    if os.path.exists(out) and i not in refaire: continue
    body = {"text": b["texte"], "model_id": "eleven_multilingual_v2", "language_code": "fr",
            "voice_settings": {"stability": b.get("stabilite", .45), "similarity_boost": .85, "style": b.get("style", .1), "use_speaker_boost": True}}
    prec = [ids[str(j)] for j in range(max(0, i-3), i) if str(j) in ids]
    if prec: body["previous_request_ids"] = prec
    elif i: body["previous_text"] = B[i-1]["texte"]
    if i+1 < len(B): body["next_text"] = B[i+1]["texte"]
    rq = urllib.request.Request("https://api.elevenlabs.io/v1/text-to-speech/5Qfm4RqcAer0xoyWtoHC?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), headers={"xi-api-key": os.environ["ELEVENLABS_API_KEY"], "Content-Type": "application/json"})
    try: r = urllib.request.urlopen(rq)
    except urllib.error.HTTPError as e: sys.exit(f'bloc {i} : {e.code} {e.read()[:300]}')
    open(out, 'wb').write(r.read()); ids[str(i)] = r.headers.get('request-id'); json.dump(ids, open(idf, 'w')); total += len(b["texte"]); print(out, len(b["texte"]))
print('caractères utilisés :', total)
