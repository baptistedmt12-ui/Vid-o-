# Vidéo 027 — Gant rose et beige (restauration) — TEST montage « retravaillé à fond »

- **Statut :** 🔍 Relecture
- **Format :** 9:16, 1080p, 30 i/s
- **Durée :** 61,2 s de montage + 7,5 s de rushes non utilisés à la fin (68,8 s)
- **Plateforme :** TikTok
- **Composition :** — (montage Python/OpenCV + ffmpeg : `outils/montage.py`)

## Ma demande

« Tu me fais vraiment un montage conçu pour captiver l'attention des gens, conçu pour la rétention sur TikTok,
pour la monétisation… un truc bien carré de A à Z avec tout ce qu'il faut pour transformer un maximum la vidéo.
Faut pas que ça en fasse trop visuellement, mais il faut qu'on s'éloigne un maximum de la vidéo d'origine. »
(Test : les vidéos précédentes s'arrêtent net après 2-3 h, probable détection de contenu repris.)
Lien WeTransfer avec 4 vidéos ; seule celle du gant est pour moi (chaussures et déneigement : on n'y touche pas).

## Fichiers reçus

| Fichier | Dossier | Description |
|---------|---------|-------------|
| rush.mp4 | rushes/original/ (hors Git, 252 Mo) | restauration du gant, 2 min 58, 1080p |
| source.mp4 | rushes/ | copie d'archive compressée (720p) |

## Ce qui a été fait

- *12/12* — Montage v1 (`export/027-v1.mp4`, 256 Mo, LFS) :
  - **tous les plans recadrés en mouvement** (zoom ×1,08 à ×1,38, interpolation Lanczos, sous-pixel) : zooms avant
    et arrière fluides, **faux 2e angle** (même action en plan large puis serré), légères rotations (±1,2 à 1,5°) ;
  - **vitesse par plan** : vitesse normale les 20 premières secondes, puis ×1,15 à ×1,25 sur les gestes calmes ;
  - **étalonnage différent** de l'original (contraste, couleurs plus franches, ombres plus froides, légère netteté,
    vignettage léger) ;
  - **teaser du résultat** à 1,7 s (le gant fini, 1,2 s) pour donner envie de rester ; ordre recomposé, inversions ;
  - 3 miroirs, cadrés pour ne montrer **aucun texte** (paquet, autocollants, gravures du gant) ;
  - règles habituelles : plans entre 1 et 5 s à l'écran, calage sur les coupes de la source, pas de Before/After,
    fin sur le gant posé, 7,5 s de rushes non utilisés à la fin (recadrés aussi).

## À faire / retours

- [ ] Comparer la courbe des vues heure par heure avec la 026 (2 600 vues la 2e heure puis ~10/h)
