# Vidéo 016 — Restauration d'un gant de baseball

- **Statut :** 🔍 Relecture (montage v1 envoyé)
- **Format :** 9:16 (1080×1920), 30 i/s
- **Durée :** 70,7 s = **63,2 s de montage** + **7,5 s de rushes non utilisés** à la fin
- **Montage :** ffmpeg (`outils/montage.py`), règles de `niches/restauration/README.md`

## Ma demande

Montage de la restauration d'un gant de baseball (format qui marchait sur un ancien compte de l'utilisateur).
Mêmes règles : 1er plan gardé, inverser un maximum de plans, plans ≤ 5 s en prenant **le moment le plus intéressant
de chaque séquence** (pas une mosaïque de clips d'1 s). Le lien contenait 4 vidéos : seule celle du gant est pour nous
(les 3 autres, des chaussures, ne sont pas à toucher).

## Fichiers reçus

| Fichier | Dossier | Description |
|---------|---------|-------------|
| `rush.mp4` (SaveTik…869) | `rushes/original/` (hors Git, 227 Mo) + `rushes/source.mp4` | 2 min 40, 1080×1920, 30 i/s |

## Ce qui a été fait

- 2026-12-01 — Montage v1 (`export/016-v1.mp4`, 203 Mo, H.264 CRF 14) : 22 plans de 1,6 à 4 s (chacun = le meilleur
  passage de sa séquence). 1er plan en miroir. Inversions de plans voisins : les deux coupes de lacets, mousse
  paume / dos, pot de soin / pinceau, cire / début du laçage. Progression : vieux lacets coupés → retirés →
  nettoyage → séchage → soin → nouveaux lacets → résultat. 3 miroirs (1er plan, mousse, début du laçage).
  Plans « Before / After » de la source (texte incrusté) **non utilisés** ; fin = gant posé, sans texte.
  Bonus 7,5 s : retrait des lacets, mousse, balle en bois. Gain audio inchangé (moyenne −41,9 dB contre −38,1 dB
  sur la source entière : passages retenus plus calmes).
