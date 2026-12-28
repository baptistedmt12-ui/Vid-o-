# Vidéo 025 — « Tes freins lâchent en descente, tu fais quoi ? »

- **Statut :** 🎬 En cours (rendu 3D)
- **Format :** 9:16 (1080×1920, 30 i/s)
- **Durée :** 63 s
- **Plateforme :** TikTok
- **Composition Remotion :** `Video025`

## Ma demande

« Refais-moi une nouvelle vidéo sur un autre sujet mais sinon c'était top » (même style que la 024).

## Ce qui a été fait

- Script original (freins qui lâchent dans un col, 5 gestes) : `script-voix-off.json`.
- Voix off Maxime, une seule génération, non retouchée : `assets/voix.mp3`.
- 28 plans 3D (`scripts/3d-conduite/plans_freins.py`), nouveau décor de montagne avec voie de détresse,
  rendus en 720×1280 puis agrandis en 1080×1920.
- Habillage commun `src/videos/_shared/conduite.tsx`, bruitages `scripts/3d-conduite/bruitages_freins.py`.
