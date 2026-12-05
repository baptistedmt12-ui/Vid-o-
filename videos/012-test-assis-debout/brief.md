# Vidéo 012 — Le test assis-debout (espérance de vie)

- **Statut :** ✍️ Voix off
- **Format :** 9:16 (1080×1920)
- **Durée visée :** 1 min 08 (durée de la voix off)
- **Plateforme :** TikTok
- **Composition Remotion :** — (pas encore)

## Ma demande

> Assieds-toi par terre, puis relève-toi sans utiliser tes mains. […] Et maintenant, pose ton téléphone.
> Voici un nouveau script, essaye de mettre encore plus d'intonation et encore plus d'émotion. Les 2 derniers
> audios que tu m'as fait, c'était un peu trop le même ton tout le long. C'était un peu ennuyant.

(script complet découpé en passages avec balises : `assets/segments-elevenlabs.json`)

## Fichiers reçus

| Fichier | Dossier | Description |
|---------|---------|-------------|
| Script (texte dans la discussion) | `assets/segments-elevenlabs.json` | 8 passages, émotion + vitesse par passage |

## Ce qui a été fait

- *2026-12-05* — Voix off v1, voix Maxime (`5Qfm4RqcAer0xoyWtoHC`), `eleven_v3`, stabilité 0.0.
  **Nouvelle méthode contre le ton monotone** : script découpé en 8 passages générés séparément (même coût en
  crédits), chacun avec sa propre émotion et sa propre vitesse (0,95 à 1,2), puis recollés avec des pauses dosées
  (0,25 à 0,55 s, la plus longue avant la révélation « cinq fois plus de risques »).
  Accroche excitée + rire → récit curieux/impressionné → règles rapides et joueuses → suspense chuchoté →
  choc → explication puis tristesse → soulagement et motivation → fin joueuse puis ordre (« pose ton téléphone »).
  Fichiers : `rushes/voix-off-v1.wav` (montage), `rushes/voix-off-v1.mp3` (écoute, 320 kb/s),
  passages bruts dans `rushes/segments/`.

## À faire / retours

- [ ] Validation de la voix par l'utilisateur
- [ ] Motion design calé au mot près sur la voix (transcription Whisper)
