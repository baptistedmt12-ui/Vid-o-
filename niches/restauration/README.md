# Niche : restauration d'objets (couteaux, machettes…) — compte TikTok FR

Lancée le 27/11/2026 (remplace la visite immobilière, voir `niches/immobilier/` pour les leçons apprises).

## Principe du script (demande de l'utilisateur)
- Le script ne décrit pas la restauration : il raconte une **histoire** (client, anecdote, mystère) avec du
  **suspense** et un **fil conducteur** du début à la fin ; les images de restauration défilent dessous.
- Hook très fort dès la 1re phrase, relance au milieu, révélation à la fin, question pour les commentaires.

## Script n° 1 — machette rouillée à 7 trous (photo reçue le 27/11)

Un vieux monsieur m'a apporté ce couteau rouillé… et il m'a dit : « Mon grand-père a percé chacun de ces trous à la main. »
J'ai mis trois jours à comprendre pourquoi.
Il l'avait trouvé dans le grenier de son grand-père, roulé dans un journal de 1944.
Son grand-père n'avait jamais parlé de la guerre. Jamais.
Alors je commence. La rouille part par plaques… et je compte les trous le long de la lame. Sept.
Je lui envoie une photo. Il me répond juste : « Il y en a combien ? »
Je lui dis sept. Et là… plus de nouvelles pendant deux jours.
Reste jusqu'au bout, parce que la suite, je l'ai pas vue venir.
Le troisième jour, il revient à l'atelier. Son grand-père était passeur.
Il faisait traverser la montagne à des familles entières… et à chaque famille arrivée de l'autre côté, il perçait un trou dans sa lame.
Sept familles.
Et pendant que je ponce la garde, une gravure apparaît sous la rouille. Pas un nom. Juste une date.
Le jour où son grand-père s'est fait arrêter.
Il a serré le couteau contre lui… et il m'a dit : « Maintenant, je sais pourquoi il n'en parlait jamais. »
Et toi, tu l'aurais gardé… ou tu l'aurais donné à un musée ? Dis-le en commentaire.

## Règles de montage (données par l'utilisateur, 29/11/2026)
- Montage **visuel uniquement** : son d'origine à son volume, pas de voix, titre ni sous-titres.
- Résultat **1 min à 1 min 04**, puis **5 à 10 s de rushes non utilisés** à la fin (pour un 2e montage dans TikTok).
- **1er plan inchangé** (objet rouillé, présentation brève) : c'est ce qui a marché sur TikTok.
- **Inverser un maximum de plans**, surtout au début (après, l'évolution de l'objet impose l'ordre).
- **Plans de 5 s maximum** (ex. brossage de la rouille), dynamique ; supprimer les plans répétitifs, peu lisibles ou trop longs.
- **2-3 plans en miroir** sur la vidéo (jamais sur un texte).
- Fin : on voit **l'objet terminé**. Qualité max.
- Exemple de référence : `exemple/montage-utilisateur-couteau-lucas.mp4`. Outil : `videos/014-couteau-scie-rouille/outils/montage.py`.

## Technique de l'utilisateur (29/11/2026)
1. **Couper d'abord tous les plans** à chaque cut d'origine (changement d'outil, de cadrage : brosse → meuleuse…).
2. Puis **réorganiser** : inverser ceux qui peuvent l'être pour bien mélanger (surtout au début).
3. **Raccourcir** chaque plan à 5 s max, **supprimer** ceux qui ne servent pas.
→ Pour moi : détecter automatiquement tous les cuts (seuil de détection bas + vérification à l'image),
  lister chaque plan (début, fin, contenu), puis construire le montage à partir de cette liste.

## Retours (vidéo 014)
- Les inversions doivent **garder la logique des gestes** : on ne montre pas le résultat d'une étape avant la tentative
  (ex. manche déjà retiré avant les essais ratés pour l'enlever).
- **Éviter les plans trop proches / zoomés** peu lisibles (ex. gros plan de la lame dans l'eau) : montrer seulement
  quand l'objet entre dans le bain et quand il en ressort.

## Retours (vidéo 015)
- **Inverser un maximum de plans**, surtout des **plans voisins** (les plus faciles à échanger) ; inutile de tout
  changer ni d'échanger un plan de 10 s avec un de 50 s.
- Toujours garder la **progression visuelle** (l'objet doit s'améliorer au fil de la vidéo, jamais l'inverse).
- Les étapes faites **à part** (garde, manche en bois) peuvent être intercalées pendant le travail sur la lame.
- **1er plan** : on le garde, mais on le **retravaille** (miroir ou un peu raccourci).

## Stats / retours (30/11/2026)
- Vidéo 015 publiée à 16h : **3 600 vues**, bon temps de visionnage moyen, puis **disqualifiée** du « Pour toi »
  (« contenu de faible qualité » + « contenu non original »), comme les 4 vidéos du compte jusqu'ici.
- Montage et scripts jugés bons par l'utilisateur. Cause probable : vidéos sources déjà très reprises sur TikTok.
- Piste : changer de compte source (vidéos peu reprises), idéalement avec l'accord du créateur.

## Précision (vidéo 016, gant de baseball)
- Raccourcir un plan = **garder le passage le plus intéressant / satisfaisant** de la séquence (≤ 5 s), pas coller
  plein de clips d'1 s. Plans de 3 à 4 s en général.
- Éviter les plans de la source avec **texte incrusté** (ex. « Before / After »).
- Gants de baseball : format qui marchait sur un ancien compte de l'utilisateur.

## Appel à réagir dans les scripts (règle de l'utilisateur, 01/12/2026)
- **Jamais « dites-moi en commentaire »** : dès que les gens l'entendent, ils swipent (visible sur les courbes de rétention).
- Formule retenue en fin de Tension 1 : une phrase de doute intégrée à l'histoire, puis **« Dites-moi votre avis. »**,
  puis on **repart directement** dans l'histoire, sans pause. Ex. :
  « Beaucoup m'auraient dit que c'était une mauvaise idée… et sur le moment, je le pensais aussi. Dites-moi votre avis. »

- **Forme des scripts (retour du 11/12/2026) : garder la forme d'avant.** On raconte uniquement l'anecdote, d'un
  seul fil, sans couper l'histoire. Le narrateur ne parle pas de lui (pas de « j'avoue, j'ai eu une mauvaise
  pensée »). Les points à améliorer s'intègrent dans l'histoire, sans en changer la forme.

## Montage « retravaillé à fond » (demande du 11/12/2026, testé sur la 027 : `videos/027-gant-rose-beige/outils/montage.py`)
- Les vidéos s'arrêtent net après 2-3 h (ex. 026 : 2 600 vues la 2e heure, puis ~10/h) malgré de bonnes stats :
  probable détection de contenu repris. Le son n'est pas en cause (inaudible ou coupé par l'utilisateur).
- Prochaine vidéo : la faire ressembler le moins possible à l'original. Zooms progressifs et zooms rapides,
  faux « autres angles » (plan large / serré / décalé tirés du même plan), légère rotation, changements de vitesse,
  étalonnage différent, miroirs, ordre recomposé. Les règles habituelles restent valables.

## Règle (vidéo 018)
- **Jamais de plan de moins d'1 s** à l'écran (« on dirait un cut raté »). Les sources sont souvent déjà découpées
  toutes les 1-2 s : détecter leurs coupes et caler chaque extrait **à l'intérieur d'un seul plan de la source**.

## Longueur des scripts (retour du 04/12/2026)
- Les scripts d'environ 210-220 mots sont **un peu trop courts** : viser plus long pour les prochains
  (≈ 250-270 mots, la lecture de l'utilisateur est rapide), en gardant le même format et les relances.

## Fin des scripts (constat de l'utilisateur sur les courbes, 04/12/2026)
- **Pas de question / appel à l'action à la fin** : grosse chute de rétention dès qu'elle arrive (les gens sentent
  la fin et swipent). L'appel bref au milieu (« Dites-moi votre avis ») ne gêne pas, on le garde.
- **On ne doit pas sentir la fin arriver** : la vidéo **coupe net** sur la dernière phrase. Une toute dernière
  question courte (« Qu'est-ce que vous auriez fait ? ») est OK **seulement si c'est le dernier mot, pile à la fin**
  (≈ 1 min) : le problème venait d'une question finale arrivée 10 s avant la fin de la vidéo.
- La fin peut **résoudre** l'histoire ou la **laisser en suspens** (les gens commentent d'eux-mêmes), selon l'histoire.
- Scripts trop courts : il manque ~10 s de voix à chaque fois → viser ≈ 260-280 mots.

## Dynamisme (vidéo 023)
- **Les 20 premières secondes doivent être très dynamiques** : vitesse normale, plans courts, les moments les plus
  rapides / satisfaisants d'abord, aucun plan lent de présentation. Un éventuel ralenti seulement après 20 s.
