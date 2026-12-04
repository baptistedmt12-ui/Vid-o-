# Vidéo 010 — 30 minutes de marche par jour (jour 1 → jour 30)

- **Statut :** 🔍 Relecture
- **Format :** 9:16 (1080×1920), 30 i/s
- **Durée :** 1 min 11
- **Plateforme :** TikTok
- **Composition Remotion :** `Video010` (`src/videos/010-marche-30-jours/`)

## Ma demande

> Voici l'audio, créer une vidéo en motion design style (Cartoon) utilise uniquement Claude,
> pas d'outils extérieur. Fais en sorte d'avoir une animation différente toutes les 1.5 secondes
> de sorte à ce que le rythme soit dynamique.

## Fichiers reçus

| Fichier | Dossier | Description |
|---------|---------|-------------|
| `voix-off-v3-maxime.mp3` | `rushes/` | Voix off (1 min 11, mono 44,1 kHz) |

## Ce qui a été fait

- 2026-12-04 — v1 :
  - Voix transcrite au mot près (Whisper, en local) pour caler chaque animation sur les mots.
  - **54 scènes cartoon** (une nouvelle animation toutes les ~0,8 à 2 s, 1,3 s en moyenne),
    chacune avec sa propre transition (cercle, volet, diagonale, zoom, rotation, stores…) et
    son fond animé (rayons, pois, rayures, damier, étoiles).
  - Tout est dessiné en code (SVG) : bonhomme qui marche, cœur, cerveau, estomac, lune, batterie,
    chrono, jauges, escaliers… Effet « trait qui tremble » de dessin animé.
  - Cartes « JOUR 1 / 3 / 7 / 14 / 21 / 30 », chacune animée différemment, + petit suivi
    des jours discret sur le bord gauche.
  - Bruitages et musique (ukulélé synthétique) **générés par code** : `assets/generer_sons.py`
    → `assets/sfx/`. Aucun son ni visuel extérieur.
  - Fin en boucle : « …commence avec seulement » → chrono « 30 MIN » comme au début.
  - Zones TikTok respectées (rien en haut < 280 px, à droite > 900 px, en bas > 1450 px).
  - Export qualité max : `export/010-v1.mp4` (H.264 CRF 14, AAC 320 kb/s, 39 Mo).

## À faire / retours

- [x] Retour v1 (2026-12-04) : « pas mal », mais **trop d'effets sonores, et peut-être trop forts**.
  On ne change rien sur cette vidéo ; à appliquer dès la prochaine (consigne ajoutée dans `CLAUDE.md`).
- [ ] Données analytiques TikTok à venir (l'utilisateur les enverra)
