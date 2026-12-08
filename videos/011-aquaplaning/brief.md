# Vidéo 011 — Aquaplaning : les 3 bons réflexes (2 versions)

- **Statut :** 🔍 Relecture
- **Format :** 9:16 (1080×1920), 30 i/s
- **Durée :** 1 min 17 (77,4 s)
- **Plateforme :** TikTok
- **Compositions Remotion :** `Video011Cartoon` et `Video011Nuit` (`src/videos/011-aquaplaning/`)

## Ma demande

> Voici un nouvel Audio, fait moi la vidéo et tu me fait deux version, une comme d'habitude donc en cartoon
> et une avec le style de l'image que je t'es envoyé

## Fichiers reçus

| Fichier | Dossier | Description |
|---------|---------|-------------|
| `voix-off-v1.mp3` | `rushes/` | Voix off (77,3 s) — aquaplaning, les 3 bons réflexes |
| `reference-style.png` | `assets/` | Capture TikTok de référence pour la version « nuit » (route 3D de nuit, voiture jaune, étiquettes jaunes) |

## Ce qui a été fait

- *2026-12-07* — v1, deux versions sur le **même découpage** (voix transcrite avec Whisper, `transcription.json`) :
  - **66 plans** (0,5 à 1,8 s, 1,17 s en moyenne), chaque plan calé sur le mot qu'il illustre.
  - **Version cartoon** (`export/011-cartoon-v1.mp4`) : comme la vidéo 010 (couleurs franches, contours épais,
    voitures à yeux, transitions iris/volets, titres qui rebondissent). Route vue de dessus ou de profil sous la pluie.
  - **Version nuit** (`export/011-nuit-v1.mp4`) : style de la référence — fond noir, **route d'autoroute en vraie 3D**
    (CSS 3D) avec voiture jaune en volumes, camion, flaques qui brillent, gerbes d'eau, arbres flous, pluie fine ;
    étiquettes jaunes « TOI », « CAMION », « EAU »… ; titre Montserrat Black blanc + mots clés en jaune ;
    transitions zoom-flou / glissement / fondu ; mêmes illustrations que le cartoon, recolorées (jaune, halo).
  - Illustrations dessinées en code : volant, pédales frein/accélérateur, compte-tours, compteur, coupe de pneu
    dont les rainures se remplissent d'eau, pneu qui monte sur un film d'eau, ski, cerveau qui crie, roue bloquée,
    courbes « d'un coup » / « doucement », sablier, éternité, panneau 130 → 110, marteau du juge, pneu neuf/usé,
    piège à mâchoires, calendrier, éclair…
  - Cartes « RÉFLEXE 1/2/3 » + pastille « Réflexe n/3 » en bas à gauche.
  - **Son** (`scripts/sons.py`, tout synthétisé) : une musique par version (cartoon entraînante / nuit sombre et
    pulsée), pluie de fond, éclaboussures, crissement, moteur, tonnerre… Mixage comme la 010 v2 : 3 niveaux sous la
    voix, baissés pendant que la voix parle ; version nuit avec des bruitages plus sobres (clics, souffles, graves).

- *2026-12-07* — v2 (`export/011-cartoon-v2.mp4`, `export/011-nuit-v2.mp4`) : retour « son de pluie désagréable,
  effet bug/freeze sur les écritures » →
  - son de pluie de fond supprimé (la pluie reste à l'image) ;
  - titres stables : le bloc entier apparaît d'un coup (rebond en cartoon, glissé-fondu en nuit) au lieu des lettres
    qui grossissaient une à une et faisaient changer les mots de ligne ;
  - plus de titre « fantôme » : le titre sortant disparaît net à l'arrivée du plan suivant, et le titre ne subit plus
    le zoom-flou de la transition.

- *2026-12-07* — nuit v3 (`export/011-nuit-v3.mp4`) : retour « effets glitch moches et dérangeants » →
  transitions zoom-flou, fondus enchaînés, flash blanc de l'éclair, flou d'entrée du chiffre « Réflexe » et
  petit zoom d'entrée supprimés : enchaînements nets (glissements / coupes). Version cartoon inchangée (v2).

- *2026-12-07* — cartoon v3 + nuit v4 : retour « les écritures clignotent, disparaissent et réapparaissent » →
  à chaque changement de plan le titre disparaissait 2–3 images puis revenait en fondu (clignotement toutes les ~1,2 s).
  Le titre suivant remplace maintenant directement le précédent, sans aucune image vide ni fondu
  (cartoon : léger rebond d'échelle 94 % → 100 % seulement ; nuit : apparition directe).

- *2026-12-08* — nuit v5 : « les textes clignotent toujours » (cartoon v3 validée). Vraie cause : un **défaut de
  capture de Chromium** avec la route 3D (couches CSS 3D géantes : sol 6000×8000 px, route 8000 px) — certaines
  images sortaient cassées (écran noir, titre répété en bandes), au hasard, d'où le clignotement. Corrections :
  sol supprimé, route raccourcie (4000 px), coupes franches sans superposition de plans en nuit, rendu
  `--gl=angle`, et rendu double avec comparaison image par image : chaque image qui diffère entre les deux
  passes est re-rendue jusqu'à obtenir une version propre confirmée, puis encodage H.264 CRF 14.

## À faire / retours

- [x] v1 : son de pluie + effet bug sur les titres → corrigé en v2
- [x] v2 nuit : effets glitch → supprimés en v3
- [x] Textes qui clignotent entre les plans → corrigé (cartoon v3, nuit v4)
- [x] Nuit v4 : images cassées par Chromium (clignotement) → corrigé en v5
- [ ] Retours de l'utilisateur sur nuit v5

## Exports

- `export/011-cartoon-v3.mp4` — 1 min 17, 1080×1920, 30 i/s, H.264 CRF 14, AAC 320 kb/s, 57 Mo.
- `export/011-nuit-v5.mp4` — idem, 30 Mo. (Anciennes versions dans l'historique Git.) (Anciennes versions dans l'historique Git.)
