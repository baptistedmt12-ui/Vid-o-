# Vidéo 024 — « Ton pneu éclate à 130, tu fais quoi ? »

- **Statut :** 🎬 En cours (rendu 3D)
- **Format :** 9:16 (1080×1920, 30 i/s)
- **Durée :** 62,4 s
- **Plateforme :** TikTok
- **Composition Remotion :** `Video024`

## Ma demande

« J'aimerais que tu me crées une vidéo exactement dans le même style que celle-là mais pour un autre sujet ou pour un
autre conseil, je te laisse carte blanche, mais tu utilises vraiment le même style au niveau de la voix… Un résultat comme
ça qui va faire entre une minute et une minute cinq. […] L'intonation de la voix est top. Les effets sonores, tu peux les
mettre un peu moins fort car ils sont quand même forts. »

## Ce qui a été fait

- Script original (pneu éclaté sur l'autoroute, 5 gestes) : `script-voix-off.json`.
- Voix off Maxime (ElevenLabs), une seule génération, non retouchée : `assets/voix.mp3`.
- 26 plans 3D animés sous Blender (`scripts/3d-conduite/`), rendus en 720×1280 puis agrandis en 1080×1920.
- Sous-titres mot à mot (`scripts/mots_script.py`), étiquettes et compteurs (`src/videos/024-pneu-eclate/`).
- Bruitages synthétisés (`scripts/3d-conduite/bruitages_pneu.py`), plus discrets que dans l'exemple.

## Sources externes

- Voiture : modèle « Car Concept » (Khronos glTF Sample Assets). Ciel et bitume : Poly Haven (CC0).
