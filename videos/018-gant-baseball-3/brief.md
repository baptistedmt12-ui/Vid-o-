# Vidéo 018 — Gant de baseball n° 3, Rawlings (restauration)

- **Statut :** 🔍 Relecture (montage v1 envoyé)
- **Format :** 9:16 (1080×1920), 30 i/s
- **Durée :** 72 s = **63,8 s de montage** + **8,3 s de rushes non utilisés** à la fin
- **Montage :** ffmpeg (`outils/montage.py`), règles de `niches/restauration/README.md`

## Ma demande

Lien WeTransfer avec 5 vidéos, une seule pour nous (le gant) : « fais-moi un montage comme d'habitude ».

## Fichiers reçus

| Fichier | Dossier | Description |
|---------|---------|-------------|
| `rush.mp4` (SaveTik…797) | `rushes/original/` (hors Git, 243 Mo) + `rushes/source.mp4` (73 Mo) | 2 min 52, 1080×1920, 30 i/s |

## Ce qui a été fait

- 2026-12-02 — Montage v1 (`export/018-v1.mp4`, 211 Mo) : 21 plans de 1,9 à 3,5 s (meilleur passage de chaque
  séquence). 1er plan raccourci (logo « R » : pas de miroir). 6 échanges de plans voisins (12 plans déplacés) :
  coupes de lacets, retrait des lacets, brossage dos / paume, pinceau / pot de soin, bobines / nouvelle pièce,
  cire dans la paume / lacet dans la cire. 2 miroirs (brossage du dos, début du laçage), jamais avec le logo.
  « Before / After » et images noires de la source évités ; fin = gant posé. Bonus 8,3 s.
- 2026-12-02 — **v2** (`export/018-v2.mp4`, 62,5 s + 8,2 s) : retour « au moment de la mousse, des plans de moins
  d'1 s, on dirait des cuts mal faits ». Cause : la source est elle-même découpée toutes les 1-2 s ; mes extraits
  chevauchaient ces coupes et laissaient des bouts de 0,2-0,7 s. Correction : coupes de la source détectées
  (`outils/coupes-source.txt`) et chaque plan calé à l'intérieur d'un seul plan de la source (vérifié par le script).
  Mêmes inversions et miroirs. v1 retirée.
