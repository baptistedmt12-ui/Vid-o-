# Vidéo 014 — Couteau à dents de scie rouillé (restauration)

- **Statut :** 🔍 Relecture (montage v1 envoyé)
- **Format :** 9:16 (1080×1920), 30 i/s
- **Durée :** 71,0 s = **62,5 s de montage** + **8,5 s de rushes non utilisés** à la fin
- **Composition :** pas de Remotion — montage ffmpeg (`outils/montage.py`)
- **Niche :** restauration (voir `niches/restauration/README.md`)

## Ma demande

Faire un montage simple (visuel uniquement, son d'origine, pas de voix / titre / sous-titres) à partir de la vidéo
de restauration (≈ 3 min), en prenant exemple sur le montage de l'utilisateur (couteau « Lucas », 61 s, ajouté dans
`niches/restauration/exemple/`). Règles : 1 min à 1 min 04 ; puis 5 à 10 s de rushes non utilisés à la fin ;
inverser un maximum de plans (surtout au début) ; 1er plan inchangé ; plans ≤ 5 s ; supprimer les plans
répétitifs / peu lisibles / trop longs ; 2-3 miroirs ; volume d'origine ; fin sur l'objet terminé ; qualité max.

## Fichiers reçus

| Fichier | Dossier | Description |
|---------|---------|-------------|
| `rush.mp4` (SaveTik…166) | `rushes/original/` (hors Git) + `rushes/source.mp4` (40 Mo) | 2 min 58, 1080×1920, 30 i/s, HEVC |
| Exemple monté par l'utilisateur | `niches/restauration/exemple/montage-utilisateur-couteau-lucas.mp4` | 61 s (avec voix et sous-titres TikTok, à ignorer) |
| Brut de l'exemple (4 min 27, 496 Mo) | non conservé | |

## Ce qui a été fait

- 2026-11-29 — Montage v1 (`export/014-v1.mp4`, 84 Mo, H.264 CRF 14, AAC 320 kb/s) : 27 plans de 1 à 4,6 s
  (moyenne 2,3 s). Inversions : lame à dents de scie avancée en 2e plan, démontage à la pince reculé, étincelles
  de la bande avant la ponceuse. 3 miroirs (garde dans l'étau, brossage dans le bac, garde à la brosse métallique).
  Supprimés : plans répétitifs (touret, ponçage), flous, emballage de colle, recherches d'outils. Fin : résultat
  final 4,6 s. Puis 4 rushes non utilisés (8,5 s) : touret, brosse sur la garde, bois du manche, assemblage.
  Volume moyen identique à l'original (−39 / −38 dB). Découpe sans perte plan par plan puis un seul encodage.

- 2026-11-29 — **v2** (`export/014-v2.mp4`, 62,5 s + 8,5 s, 84 Mo) — retours : le début montrait le manche déjà
  retiré avant les essais ratés. Nouvel ordre logique avec inversions : essai à la main (raté) → essai dans l'étau
  (raté, miroir) → découpe de la petite pièce métallique → coup de cale, le manche part → retrait de la garde →
  lame nue. Retiré : gros plan zoomé de la lame dans l'eau (trop proche, inutile). v1 supprimée du dépôt.

## À faire / retours

- [ ] Retours de l'utilisateur
