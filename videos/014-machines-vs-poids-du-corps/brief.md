# Vidéo 014 — Pas une seule traction après 6 mois de salle (machines vs poids du corps)

- **Statut :** ✍️ Voix off
- **Format :** 9:16 (1080×1920)
- **Durée visée :** 1 min 26 (durée de la voix off)
- **Plateforme :** TikTok
- **Composition Remotion :** — (pas encore)

## Ma demande

> Tu vas à la salle depuis six mois, mais tu ne peux toujours pas faire une seule traction ? […]
> Tu vas à la salle depuis six mois…
> Voici un nouveau script. Fais-moi l'audio, faut vraiment beaucoup de dynamisme, mais beaucoup d'émotion,
> surtout sur les premières phrases pour accrocher la personne qui se scroll.

(script complet découpé en passages avec balises : `assets/segments-elevenlabs.json`)

## Fichiers reçus

| Fichier | Dossier | Description |
|---------|---------|-------------|
| Script (texte dans la discussion) | `assets/segments-elevenlabs.json` | 11 passages, émotion + vitesse par passage |

## Ce qui a été fait

- *2026-12-08* — Voix off v1 (`scripts/voix-off-elevenlabs.py`), voix Maxime, `eleven_v3`, stabilité 0.0,
  11 passages (2 014 caractères). **Accroche découpée en 4 phrases générées séparément** pour un contraste fort :
  frustration/incrédulité (« SIX MOIS… UNE SEULE traction ?! », 5 s) → rassurant → ferme → excité (~13 s au total).
  Puis moquerie amusée sur les machines → sérieux/chaleureux → défi + rire → ordre énergique et encourageant →
  motivation et puissance sur les gros mouvements → complice sur l'isolation → fin taquine qui reboucle.
  Fichiers : `rushes/voix-off-v1.wav` (1 min 26), `rushes/voix-off-v1.mp3` (320 kb/s).

## À faire / retours

- [x] Retour 2026-12-08 : « trop ennuyant », il faut beaucoup plus de dynamisme → à appliquer pour la
  prochaine vidéo (règles ajoutées dans `CLAUDE.md`), pas de régénération de celle-ci.
- [ ] Motion design calé au mot près sur la voix (transcription Whisper)
