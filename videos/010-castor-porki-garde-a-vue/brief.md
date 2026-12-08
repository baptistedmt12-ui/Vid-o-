# Vidéo 010 — Castor et Porki : braquage à l'apéro… et garde à vue

- **Statut :** 🔍 Relecture
- **Format :** 9:16 (1080×1920), 30 i/s
- **Durée visée :** 30 s
- **Plateforme :** TikTok
- **Composition Remotion :** `Video010` (`src/videos/010-castor-porki/Video010.tsx`)

## Ma demande

> Prends ces deux images, et fais-moi une petite vidéo de 30 secondes où l'on voit ces deux hommes, faut vraiment que tu fasses les mêmes, tu prends ces deux petits bonhommes, et tu fais comme si ils avaient braqué un petit truc d'apéro où ils ont volé du vin du saucisson, etc. et qui se retrouve en garde à vue les deux, tu fais une petite histoire, mais le plus important c'est que tu me gardes exactement les mêmes visages et les mêmes bonhommes

## Fichiers reçus

| Fichier | Dossier | Description |
|---------|---------|-------------|
| `couverture-n3-braquage.jpg` | `assets/` | Couverture BD n°3 « Braquage à l'apéro ! » (1199×1312) |
| `couverture-n1-evasion.jpg` | `assets/` | Couverture BD n°1 « La grande évasion » (1199×1312) |

## Ce qui a été fait

- *(2026-12-08)* — v1 :
  - **Visages et personnages = pixels d'origine** : détourage automatique (rembg, modèle isnet) des deux
    couvertures (`duo-braquage.png`, `duo-evasion.png`), rien n'est redessiné ni régénéré.
    Castor et Porki sont séparés par une découpe pour les animer chacun de leur côté pendant la fuite.
  - Histoire en 6 plans : couverture n°3 → vitrine qui explose (caviste) → panoramique sur le butin
    (compteurs bouteilles ×3, saucissons ×2, jambon ×1, calés sur les mots) → gendarmerie + fuite
    (Castor file, Porki traîne avec son jambon) → cellule de garde à vue (grille qui tombe, zoom sur Castor
    qui rigole puis Porki qui boude) → photos d'identité judiciaire + « Scellé n°3 » (zoom sur les olives)
    → teaser couverture n°1 « La grande évasion » / « Prochain épisode… ».
  - Voix off narrateur français (ElevenLabs, voix « Nicolas »), calée au mot près (transcription Scribe).
  - Bruitages et musique générés (ElevenLabs) : verre, sirène, pas, porte de cellule, flashs, tampon, page.
  - Habillage BD (trame, police Bangers), cartouches petits sur le côté, hors zones TikTok.
  - Export : `export/010-v1.mp4` — 30 s, 1080×1920, 30 i/s, H.264 CRF 14, AAC 320 kb/s, 157 Mo (Git LFS), −17 LUFS.

- *(2026-12-08)* — v2 (retour : « on doit les voir bouger, vivants », pas de voix ElevenLabs) :
  - **Animation pantins** : chaque personnage découpé dans les couvertures d'origine (tête, bras, jambon séparés,
    `assets/pantins/`), corps reconstitué sous les pièces mobiles (LaMa). Visages = pixels d'origine.
  - Mouvements : marche (rebond, balancier, respiration), Castor qui rigole (tête), Porki qui grogne / secoue la tête,
    jambon qui balance, Porki qui tape les barreaux du poing, caviste qui panique.
  - Décors = couvertures sans les personnages (`decor-boutique*.jpg`, effacement LaMa), titre caché par un fondu.
  - Histoire : arrivée devant la cave → vitrine qui explose → sortie avec le butin → gendarmerie + fuite
    (Porki traîne) → garde à vue → photos d'identité → teaser « La grande évasion ».
  - **Pas de voix off.** Son = bruitages et musique déjà générés en v1 (aucun nouveau crédit ElevenLabs).
  - Export : `export/010-v2.mp4` — 30 s, 1080×1920, 30 i/s, H.264 CRF 14, AAC 320 kb/s, 127 Mo (Git LFS), −16 LUFS.
    La v1 a été retirée de Git LFS.

## À faire / retours

- [x] Retour v1 : pas assez vivant, pas de voix ElevenLabs
- [ ] Retours sur la v2
