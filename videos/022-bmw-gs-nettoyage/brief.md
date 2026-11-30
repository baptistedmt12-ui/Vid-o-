# Vidéo 022 — Nettoyage BMW R 1250 GS Adventure

- **Statut :** 🔍 Relecture
- **Format :** 9:16 (1080×1920, 30 i/s)
- **Durée :** 64 s (demande : entre 1:00 et 1:05)
- **Plateforme :** TikTok
- **Composition Remotion :** `Video022`

## Ma demande

« Dans ce lien WeTransfer il y a uniquement deux vidéos sur trois en rapport avec le nettoyage de moto. La vidéo qui fait
1:20 est une vidéo exemple pour t'inspirer pour faire un montage sur l'autre vidéo qui dure 1:49. Le résultat final doit faire
entre 1:00 et 1:05, tu retravailles toute la vidéo et tu changes l'ordre des plans un maximum tout en faisant attention à
l'évolution du nettoyage de la moto, faut que ce soit cohérent. »
Puis : « Occupe-toi uniquement de retravailler le montage, le son tu n'y touches pas et tu ne rajoutes aucune écriture. »
Puis : « Essaye de faire en sorte que chaque plan ne dépasse pas 5 s pour un maximum de dynamisme. »

## Fichiers reçus

| Fichier | Dossier | Description |
|---------|---------|-------------|
| rush BMW GS (1:49, 720×1280) | `rushes/source.mp4` (original hors Git : `rushes/original/rush.mp4`) | nettoyage complet, voix du créateur en portugais/espagnol |
| vidéo exemple (1:20) | non gardée | montage rapide (~1 plan/s), pas de voix ni de texte, long plan final |
| vidéo cireur de chaussures | non utilisée | hors sujet |

## Ce qui a été fait

- *2026-11-30* — v1 : remontage complet (`rushes/plan.py` → `rushes/segments.json`, 51 plans de 0,8 à 1,8 s, aucun > 5 s).
  Ordre : saleté en gros plan (ouverture sur les collecteurs sales) → démontage → protections et pré-lavage → mousse →
  rinçage et roues → détail à la brosse → radiateur → dégraissant de l'échappement → lavage et séchage → détails propres
  → avant/après (collecteurs, roue avant) → révélation finale en léger ralenti (2 plans).
  Gestes répétitifs accélérés (×1,3 à ×2,2), miroir alterné toutes les ~5 s avec transition (whip / zoom / flash).
  Son d'origine du rush conservé tel quel sur chaque plan (pas de bruitage, pas de musique), aucun texte, aucun filtre.

## À faire / retours

- *2026-11-30* — Script de voix off 4 blocs calé sur le montage : `script-voix-off.md` (~245 mots pour 64 s).

- [ ] Retour de l'utilisateur sur la v1 et sur le script
