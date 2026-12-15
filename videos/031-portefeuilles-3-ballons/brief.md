# Vidéo 031 — Mélange de 3 portefeuilles en ballon de football américain

- **Statut :** 🔍 Relecture
- **Format :** 9:16 (1080×1920, 30 i/s)
- **Durée :** 60,7 s
- **Plateforme :** TikTok
- **Niche :** fabrication d'objets

## Ma demande

« Dans le lien, il y a 3 vidéos pour toi […] même style de vidéo avec un ballon de football américain. Sers-toi des
3 vidéos pour me faire un beau mélange et un bon montage pour une seule vidéo de 1 min à 1 min 05. Utilise les plans les
plus dynamiques et accrocheurs. Les moments où on voit le mec qui parle, essaie de ne pas les inclure. Mélange bien les
vidéos pour que ce soit cohérent, sachant que ce n'est pas le même ballon pour chaque vidéo. »
(Le lien contenait 7 vidéos : seules les 3 de Jacob Barben sont pour moi.)

## Fichiers reçus

| Fichier | Dossier | Description |
|---------|---------|-------------|
| A-seahawks-nfl.mp4 | rushes/ | 36,6 s — ballons NFL → portefeuilles Seahawks / NFL (voix anglaise tout du long) |
| B-ohio-state.mp4 | rushes/ | 13,9 s — ballon Ohio State → portefeuille (pas de voix) |
| C-nfl-puce.mp4 | rushes/ | 16,3 s — on ouvre un ballon NFL et on trouve la puce (voix seulement au début, face caméra) |

## Ce qui a été fait

- 15/12/2026 — `outils/montage.py` : 29 plans entremêlés dans l'ordre de fabrication (ballons → couture → vessie et puce
  → trempage → gabarits → presse → découpes → colle → couture → tranche → ponçage → résultat). Accroche : la puce dans la
  main, puis le portefeuille fini avec les billets. Aucun passage face caméra (vérifié sur planche). Les rushes sans
  visage ne font que ~43 s : ralentis fondus ×0,6 à ×0,75 pour atteindre 60,7 s. Son : bruits d'atelier de B et C,
  silence sur les plans de A (voix anglaise). Export `export/031-v1.mp4` (97 Mo, commit normal).
