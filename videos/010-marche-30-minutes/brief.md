# Vidéo 010 — 30 minutes de marche par jour

- **Statut :** ✍️ Voix off
- **Format :** 9:16 (1080×1920)
- **Durée visée :** 1 min 11 (durée de la voix off)
- **Plateforme :** TikTok
- **Composition Remotion :** — (pas encore)

## Ma demande

> Créer moi un audio avec eleven Labs pour ce script en y ajoutant les émotions nécessaires :
>
> Trente minutes de marche par jour. C'est tout ce qu'il faut pour transformer ton corps. […] Parce que tout ce que je viens de te dire commence avec seulement…

(script complet, avec les balises d'émotion : `assets/script-elevenlabs.txt`)

## Fichiers reçus

| Fichier | Dossier | Description |
|---------|---------|-------------|
| Script (texte dans la discussion) | `assets/script-elevenlabs.txt` | Script + balises d'émotion ElevenLabs |

## Ce qui a été fait

- *2026-12-04* — Voix off générée avec ElevenLabs : modèle `eleven_v3` (balises d'émotion :
  intrigue, chuchotement, suspense, énergie sur chaque « Jour… », chaleur, ton affirmé sur la fin),
  voix « Brian » (`nPczCjzI2devNBz1zQrb`), langue `fr`, stabilité 0,5.
  Fichier : `rushes/voix-off-v1.mp3` (1 min 34, MP3 44,1 kHz 128 kb/s — maximum de l'offre ElevenLabs actuelle).
  La fin « commence avec seulement… » reboucle sur « Trente minutes de marche par jour » (boucle TikTok).

- *2026-12-04* — **Voix off v2** : voix française « Nicolas - Narrator » (`aQROLel5sQbj1vuIVi6B`),
  script dynamique `assets/script-elevenlabs-v2.txt` (balises énergiques, exclamations, mots clés en
  majuscules), `eleven_v3`, stabilité 0.0 (Creative). Fichier : `rushes/voix-off-v2.mp3` (1 min 36).
  Générée avec le bon compte ElevenLabs (Starter) ; l'ancien compte gratuit a été retiré de l'environnement.
- *2026-12-04* — **Voix off v3** (retour : v2 trop lente, l'accroche durait 11 s) : voix « Maxime - Young and
  Casual » (`5Qfm4RqcAer0xoyWtoHC`), script `assets/script-elevenlabs-v3.txt` sans points de suspension,
  balises [fast-paced], vitesse 1.15, stabilité 0.0. Fichier : `rushes/voix-off-v3-maxime.mp3` (1 min 11,
  aucune pause de plus de 0,25 s).

## À faire / retours

- [ ] Validation de la voix / des émotions par l'utilisateur
- [ ] Motion design calé au mot près sur la voix (transcription Whisper)
- [x] Retour 2026-12-04 : voix v1 (Brian, anglophone) refusée → voix française « Nicolas » + plus de dynamisme.
