# Vidéo 023 — Gant beige aux lacets turquoise (restauration, priorité au dynamisme)

- **Statut :** 🔍 Relecture (montage v1 envoyé)
- **Format :** 9:16, source 720×1280 30 i/s → rendu 1080×1920
- **Durée :** 67,5 s = **61,0 s de montage** + **6,5 s de rushes non utilisés** à la fin
- **Montage :** ffmpeg (`outils/montage.py`, gère une vitesse par plan)

## Ma demande

« Il y a une vidéo pour toi (3 dans le lien), concentre-toi sur le dynamisme. » Source de 58,7 s seulement, déjà montée
serré → choix de l'utilisateur : **léger ralenti** des plans calmes pour dépasser 1 min.

## Ce qui a été fait

- 2026-12-07 — Montage v1 (`export/023-v1.mp4`, 111 Mo) : passages rapides de la source (coupe de tous les lacets,
  laçage) gardés en bloc à vitesse normale ; plans calmes ralentis ×0,73 (son en atempo, hauteur conservée) ; 9 échanges
  de plans voisins, 2 miroirs sans logo ; fin = gant posé ; 720p → 1080p (lanczos). Bonus 6,5 s à vitesse normale.
- 2026-12-07 — **v2** (`export/023-v2.mp4`, 60,0 s + 3,0 s) — retour : « les 5 premières secondes ne sont pas du tout
  dynamiques ; surtout les 20 premières secondes ». Les 20 premières secondes passent à 100 % à vitesse normale :
  1er plan puis directement la coupe des lacets en rafale, plans de 1,1 à 2,2 s, 13 plans dont 10 inversés, 2 miroirs.
  Le ralenti (×0,65, rafales ×0,9) n'est plus appliqué qu'après 20 s. Présentation lente du gant retirée du montage
  (mise en bonus). Bonus réduit à 3 s : la source (58,7 s) ne permet pas plus. v1 retirée.
