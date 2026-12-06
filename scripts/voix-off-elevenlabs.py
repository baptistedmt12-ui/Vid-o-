#!/usr/bin/env python3
"""Voix off ElevenLabs en plusieurs passages (une émotion et une vitesse par passage).

Usage : python3 scripts/voix-off-elevenlabs.py videos/NNN-nom [vX] [voice_id]

Lit   videos/NNN-nom/assets/segments-elevenlabs.json
      [{"speed": 1.15, "pause_after": 0.3, "text": "[excited] ..."}, ...]
Écrit videos/NNN-nom/rushes/segments/segNN.mp3   (passages bruts, générés UNE fois chacun)
      videos/NNN-nom/rushes/voix-off-vX.wav       (montage, sans perte)
      videos/NNN-nom/rushes/voix-off-vX.mp3       (écoute, 320 kb/s)

Un passage déjà généré n'est pas regénéré (économie de crédits) : supprimer
son segNN.mp3 pour le refaire. La clé est ajoutée par le proxy (secret réseau).
"""
import json
import os
import subprocess
import sys
import tempfile

MAXIME = "5Qfm4RqcAer0xoyWtoHC"


def main():
    d = sys.argv[1].rstrip("/")
    version = sys.argv[2] if len(sys.argv) > 2 else "v1"
    voice = sys.argv[3] if len(sys.argv) > 3 else MAXIME
    segs = json.load(open(f"{d}/assets/segments-elevenlabs.json"))
    os.makedirs(f"{d}/rushes/segments", exist_ok=True)
    tmp = tempfile.mkdtemp()

    for i, s in enumerate(segs, 1):
        out = f"{d}/rushes/segments/seg{i:02d}.mp3"
        if os.path.exists(out) and os.path.getsize(out) > 1000:
            print(f"passage {i} : déjà généré")
            continue
        body = {
            "text": s["text"],
            "model_id": "eleven_v3",
            "language_code": "fr",
            "voice_settings": {"stability": 0.0, "similarity_boost": 0.75, "style": 0.0,
                               "use_speaker_boost": True, "speed": s.get("speed", 1.15)},
        }
        req = f"{tmp}/req{i}.json"
        json.dump(body, open(req, "w"))
        code = subprocess.run(
            ["curl", "-s", "-o", out, "-w", "%{http_code}", "-H", "xi-api-key: proxy-injected",
             "-H", "Content-Type: application/json", "-X", "POST",
             f"https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128",
             "--data", f"@{req}"], capture_output=True, text=True).stdout
        if code != "200":
            msg = open(out).read()
            os.remove(out)
            sys.exit(f"passage {i} : erreur {code} {msg}")
        print(f"passage {i} : généré")

    lst = f"{tmp}/list.txt"
    with open(lst, "w") as f:
        for i, s in enumerate(segs, 1):
            o = f"{tmp}/t{i:02d}.wav"
            af = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,"
                  "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse")
            if s.get("pause_after"):
                af += f",apad=pad_dur={s['pause_after']}"
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f"{d}/rushes/segments/seg{i:02d}.mp3",
                            "-af", af, "-ar", "44100", "-ac", "1", o], check=True)
            f.write(f"file '{o}'\n")
    wav = f"{d}/rushes/voix-off-{version}.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst,
                    "-c:a", "pcm_s16le", wav], check=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", wav, "-c:a", "libmp3lame", "-b:a", "320k",
                    wav[:-4] + ".mp3"], check=True)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                "-of", "csv=p=0", wav], capture_output=True, text=True).stdout)
    print(f"{wav} : {dur:.1f} s")


if __name__ == "__main__":
    main()
