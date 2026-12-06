# Vidéo 010 — Le créneau en 6 étapes (motion design cartoon)

- **Statut :** 🔍 Relecture
- **Format :** 9:16 (1080×1920), 30 i/s
- **Durée :** 1 min 15 (75,6 s)
- **Plateforme :** TikTok
- **Composition Remotion :** `Video010` (`src/videos/010-voix-off-cartoon/`)

## Ma demande

> Voici l'audio, créer une vidéo en motion design style (Cartoon) utilise uniquement Claude, pas d'outils
> extérieur. Fais en sorte d'avoir une animation différente toutes les 1.5 secondes de sorte à ce que le
> rythme soit dynamique

## Fichiers reçus

| Fichier | Dossier | Description |
|---------|---------|-------------|
| `voix-off-v1.mp3` | `rushes/` | Voix off (MP3 mono 44,1 kHz, 128 kb/s, 75,5 s) — tuto créneau en 6 étapes |

## Ce qui a été fait

- *2026-12-06* — v1 (`export/010-v1.mp4`, rendu `render:hq`) :
  - Voix off transcrite (Whisper, `transcription.json`) : chaque plan démarre sur le mot qu'il illustre.
  - **66 plans animés** différents (0,6 à 1,7 s, 1,15 s en moyenne), chacun avec sa propre transition
    (iris, volet, diagonale, zoom « pop ») et un fond de couleur qui change (rayons, pois, rayures, grille).
  - **Tout est dessiné en code** (SVG/React) : voitures à yeux, volant, levier de vitesse en R, compteur,
    panneau STOP, rétroviseur, sablier, escargot, cible, coffre au trésor, trophée + confettis, balance, ampoule…
  - **Vue de dessus de la rue** : la voiture rouge fait un vrai créneau (trajectoire calculée : arcs de
    braquage + ligne droite à 45°), calé sur chaque étape ; caméra différente à chaque plan (zoom sur les
    50 cm, l'alignement des arrières, l'angle de 45°, l'avant qui dépasse, les roues…).
  - Cartes « ÉTAPE 1 → 6 » avec une entrée différente à chaque fois + pastille « Étape n/6 » en bas à gauche.
  - **Son** : musique cartoon et bruitages (pop, whoosh, boing, ding, klaxon, clignotant…) synthétisés en Python
    (`scripts/sons.py`), aucune banque de sons.
  - Polices : Luckiest Guy (titres) et Fredoka (étiquettes). Rien dans les zones de l'interface TikTok.

- *2026-12-06* — v2 (`export/010-v2.mp4`) : retour « trop de bruitages, tous assez forts, dérangeant » →
  - 3 niveaux de volume, tous sous la voix : **fort** (cartes Étape, STOP, choc du début, cible ; 9 sons),
    **moyen** (validations, déclics ; 23 sons), **doux** (pops, tics, souffles ; 54 sons).
  - Chaque son ramené au même volume perçu avant d'appliquer son niveau (le klaxon et le sifflet étaient trop présents).
  - Bruitages baissés automatiquement pendant que la voix parle (sauf les « forts »).
  - Variantes pour ne pas répéter le même son : 3 pops, 2 tics, 2 boings, 2 souffles, ding grave, bip doux, choc sourd.
  - Souffle de transition seulement quand le plan n'a pas déjà son propre son (beaucoup moins de doublons).
  - Volume global : -15 LUFS en v1 → -17,3 LUFS (la voix domine).

## À faire / retours

- [x] Retours sur la v1 : bruitages trop forts / trop nombreux → corrigé en v2
- [ ] Retours de l'utilisateur sur la v2

## Exports

- `export/010-v1.mp4` — 1 min 15, 1080×1920, 30 i/s, H.264 CRF 14, AAC 320 kb/s, 57 Mo.
- `export/010-v2.mp4` — idem, mixage des bruitages revu, 57 Mo.
