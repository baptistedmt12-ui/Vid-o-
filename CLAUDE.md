# Instructions pour Claude — projet Vid-o-

Ce dépôt est l'espace de production vidéo de l'utilisateur, basé sur Remotion.
Réponds toujours en français.

## Fichiers clés
- `SUIVI.md` : tableau de suivi de toutes les vidéos, méthode de production et DA.
- `videos/` : un dossier par vidéo (voir `videos/README.md`).
- `src/` : code Remotion (compositions déclarées dans `src/Root.tsx`).

## Façon de travailler
- Ne pas commenter chaque étape : travailler à fond, puis envoyer seulement le résultat final (vidéos + liens).
  Ne donner des nouvelles que s'il y a un problème ou une décision à prendre.

## Quand l'utilisateur envoie une vidéo ou une demande
1. Si c'est une nouvelle vidéo : copier `videos/_modele/` vers `videos/NNN-nom-court/`
   (NNN = numéro suivant, nom en minuscules avec tirets).
2. Ranger les fichiers reçus : vidéos/audios bruts dans `rushes/`, images/logos/musiques dans `assets/`.
   Fichier > 100 Mo : ne pas le committer tel quel (voir « Qualité maximale » ci-dessous).
3. Noter la demande dans `brief.md` (section « Ma demande »), puis ce qui a été fait.
4. Faire le travail demandé en suivant la méthode et la DA de `SUIVI.md`.
   Les compositions Remotion d'une vidéo vont dans `src/videos/NNN-nom-court/`.
5. Mettre à jour le tableau de `SUIVI.md` (statut, durée, composition, dates).
6. Committer et pousser.

## Qualité maximale (exigence de l'utilisateur)
L'utilisateur veut **toujours le rendu final dans la meilleure qualité possible** :
- Monter et rendre à partir du **fichier original** reçu (jamais d'une copie recompressée).
  Si l'original dépasse 100 Mo, le garder hors de Git dans `videos/NNN-nom/rushes/original/`
  (ignoré par Git) et committer seulement une copie compressée `rushes/source.mp4` pour l'archive.
  Pendant le travail, pointer la composition sur l'original.
- Rendu final : `npm run render:hq -- <Composition> videos/NNN-nom/export/NNN-vX.mp4`
  (H.264, CRF 14, preset lent, audio AAC 320 kb/s, 1080p minimum, 30 i/s ou la cadence du rush).
- Toujours envoyer le fichier final à l'utilisateur dans la discussion.
  Ne le committer que s'il fait moins de 100 Mo ; sinon, le dire.
- Les rendus intermédiaires (aperçus) peuvent être en qualité réduite, en le précisant.

## Stockage (demande de l'utilisateur)
- Il télécharge chaque vidéo dès qu'elle est envoyée : **à chaque nouveau lien WeTransfer, supprimer les vidéos des
  projets précédents** (rushes, `source.mp4`, fichiers de travail et exports, en local et sur GitHub) pour garder de la place.
  Garder le code, les briefs, les scripts et les petits assets (sons, voix, images).

## Livraison des vidéos (constaté avec l'utilisateur)
- L'utilisateur est sur **iPhone 17 Pro + PC Windows** (pas de Mac).
- **Réception des rushes :** par lien **WeTransfer** (original intact). Les pièces jointes sont limitées à ~30 Mo.
- **Envoi des vidéos finales :** dans la discussion. Sur l'appli iPhone, le bouton de partage n'apparaît
  que pour les fichiers d'environ 100 Mo maximum (vu à 94 Mo, absent à 206 Mo), et l'enregistrement
  depuis l'iPhone ne fonctionne pas de toute façon : il récupère ses vidéos par **lien GitHub** dans Safari.
- Toujours envoyer la version qualité max dans la discussion **et** la mettre sur GitHub :
  - moins de 100 Mo : commit normal ;
  - plus de 100 Mo : via **Git LFS** (`git lfs track "videos/NNN-nom/export/NNN-vX.mp4"`, uniquement le
    fichier final, pas les rushes) — les domaines LFS sont autorisés dans le réseau de l'environnement.
  - Donner le lien direct à ouvrir dans Safari :
    `https://github.com/baptistedmt12-ui/Vid-o-/raw/<branche>/videos/NNN-nom/export/NNN-vX.mp4`
  - Le quota LFS gratuit est limité : supprimer du suivi LFS les anciennes versions remplacées.

## Transcription de la voix
- « Comme d'habitude » = graphiques animés **calés au mot près sur ce qu'il dit** : toujours transcrire.
- Les noms propres qu'il écrit (ville, salle…) servent à l'**orthographe**, pas de contenu à afficher seul.
- Si Hugging Face est bloqué : modèle Whisper small (CTranslate2) publié sur npm en 4 parties
  `@skillninja/shortmovie-telop-model-p0..p3` (télécharger les tarballs, concaténer `model.bin.part*`,
  vérifier `model.sha256`), puis `faster-whisper` avec l'audio passé en tableau numpy (16 kHz mono).

## Habillage TikTok (exigence de l'utilisateur)
- Pas de texte sur les actions (ex. « CROC ! ») : un effet sonore suffit.
- Textes et compteurs **petits et sur le côté**, jamais en gros au milieu : on doit bien voir les mouvements.
- Effet miroir = image inversée gauche/droite uniquement (jamais à l'envers, pas de kaléidoscope), **sur toutes les vidéos** :
  une bascule à chaque coupe, toutes les ~5–6 s, avec la petite transition (whip / zoom / flash) — l'utilisateur adore.
- Sous-titres de la voix off : `scripts/captions.py` + composant `Captions` (bas du texte à 1410 px, 95–875 px de large).
- **Aucun filtre sur l'image entière** (pas d'étalonnage, vignette, assombrissement) : `<Footage clean />`.
- Graphiques : petites étiquettes à gauche **et**, aux moments forts, une **illustration au centre** ~1,5–2 s
  (`CenterPop` dans `src/videos/_shared/center.tsx`, dessin vectoriel ; ex. mamie sur un podium).
- **Remontage poussé pour la rétention** (à faire sur toutes les prochaines vidéos, pas juste raccourcir/garder l'ordre) :
  ouvrir sur le plan le plus fort (la bosse bien visible en gros plan), couper les temps morts (chiffon, changement
  d'outil), accélérer les gestes répétitifs, ralentis sur les moments satisfaisants (tirette qui tire la tôle),
  avant/après à la fin pour la révélation, plans réorganisés selon l'histoire.
- Quand la voix off est déjà dans le rush : montage continu (segments contigus), voix intacte, pas de sous-titres.
- Disque limité : les rendus copient le dossier public ; rendre avec un petit dossier public de liens durs
  (`out/pub-NNN/…`, option `--public-dir`) et supprimer les `hd.mov` intermédiaires une fois le remodelage fait.
- Ne rien placer dans les zones de l'interface TikTok (voir `videos/README.md`) :
  haut ~280 px, droite au-delà de ~900 px, bas à partir de ~1450 px.

## Style « conseil de conduite en 3D » (vidéo 024, d'après un exemple de l'utilisateur)
- 1:00 à 1:05, mannequin de crash-test jaune + voiture rouge en 3D, un plan toutes les 2 s environ, voix Maxime énergique.
- Structure : situation choc → « Tu fais quoi ? » → 3 mauvaises réactions (étiquette blanche, puis rouge « ✕ FAUX »)
  → « Garde bien cette vidéo » → gestes numérotés (étiquettes vertes, compteurs sombres) → « Envoie ça » + question.
- **Bruitages plus discrets que dans l'exemple** (environ −36 LUFS sous une voix à −20 LUFS).
- Outils : `scripts/3d-conduite/lib.py` (décors, voiture, camion, mannequin, habitacle ; `pip install bpy`),
  `plans_pneu.py` (un plan = une fonction), `bruitages_pneu.py`, `scripts/mots_script.py` (sous-titres au mot près).
- Style validé par l'utilisateur (« c'était top ») : le garder tel quel et changer seulement de sujet.
- Autres décors : `montagne()` (col en descente, voie de détresse) et `plans_freins.py` (vidéo 025) ; habillage
  réutilisable `src/videos/_shared/conduite.tsx`. Script : ~1 300 caractères / 230 mots pour 62 s.
- Fichiers 3D à retélécharger dans `$ASSETS` : `CarConcept.glb` (Khronos glTF Sample Assets), `sky.hdr`
  (Poly Haven, kloofendal_48d), `asphalt_diff.jpg` et `asphalt_disp.jpg` (Poly Haven, asphalt_02).
- Rendu Cycles 720×1280, 4 échantillons + débruitage : ~5 s/image, **un seul processus à la fois** (deux = plus lent),
  soit 2 à 3 h pour une minute, en arrière-plan ; le rendu reprend là où il s'est arrêté.

## Rendu
- Aperçu : `npm run dev`
- Rendu : `npx remotion render <Composition> out/<nom>.mp4`
  (dans l'environnement cloud, ajouter `--browser-executable=/opt/pw-browsers/chromium`).

## Voix off de synthèse (quand l'utilisateur la demande)
- **CONTRÔLE OBLIGATOIRE AVANT MONTAGE (exigence de l'utilisateur, vidéo 025)** : un mot mal prononcé lui coûte des crédits.
  Whisper seul ne suffit pas (il devine le bon mot : « appuies » dit « appu-ia » était passé). Toujours faire :
  1. `scripts/phonemes.py` (modèle `Cnam-LMSSC/wav2vec2-french-phonemizer`, Hugging Face) : lire **tous** les sons, un par un ;
  2. `scripts/controle_voix.py` avec `deepdml/faster-whisper-large-v3-turbo-ct2` : phrases isolées comparées au script ;
  3. l'intonation : une question monte, une affirmation descend, « Faux ! » n'est pas plat ;
  4. refaire le contrôle des sons **sur le mixage final** (voix + bruitages) et regarder chaque plan avant d'envoyer.
  - Mots que la voix rate, à éviter dans les scripts : « tu appuies », « se bloquent », « finissent » (verbes en -ent) → tourner autrement.
  - Jamais de bruitage fort sur un mot ; les bruitages baissent de 6 dB sous la voix.
- **Intonation naturelle, liée à l'action** : `scripts/voix_blocs.py` génère par blocs enchaînés, chacun avec son ton :
  situation tendue (stabilité 0,40, style 0,15), erreurs (0,42 / 0,12), gestes calmes et rassurants (0,50 / 0,05), fin (0,48 / 0,08).
  Un mot raté = régénérer seulement son passage. Ces réglages remplacent stabilité 0,35 / style 0,4 (jeu exagéré, mots avalés).
- **Pas de tests ni d'essais envoyés** : à chaque lien WeTransfer, écrire l'histoire, générer directement la voix off
  avec Maxime, vérifier la prononciation (Whisper), monter et envoyer la vidéo finale. Viser une seule génération
  par vidéo (script à la bonne longueur) ; si un mot est mal prononcé, régénérer seulement la phrase concernée.
- **Voix off : ElevenLabs, voix « Maxime »** (`5Qfm4RqcAer0xoyWtoHC`, voix française de la bibliothèque), choisie par
  l'utilisateur, qui a pris l'abonnement Starter (les voix de la bibliothèque marchent donc par l'API).
  Réglages : `eleven_multilingual_v2`, similarité 0,85, speaker boost, stabilité et style selon le bloc (voir ci-dessus),
  `language_code: fr`, sortie `mp3_44100_128` (le 192 kb/s demande l'offre Creator). Jamais le mode v3 « Creative ».
  Clé dans `ELEVENLABS_API_KEY` (jamais dans le dépôt). **Ne jamais retoucher la voix** (ni accélérer, ni ralentir,
  ni couper les silences) : si c'est trop long ou trop court, **ajuster le script** et régénérer.
- **Hooks (rétention TikTok)** : style de `scripts/exemples-hooks.md` — mission banale, détail qui cloche, chute qui
  retourne tout ou promesse de révélation ; concret, un chiffre précis, jamais la réponse. Varier le type de hook
  d'une vidéo à l'autre. Thème : débosselage de voiture.
- **La voix off démarre à 0 s** (exigence de l'utilisateur) : aucun décalage au début, et couper le petit silence
  qu'ElevenLabs met avant le premier mot (seul ce blanc de tête est retiré, le reste de la voix n'est pas touché).
  Si la voix est plus courte que 61 s, allonger le script plutôt que d'ajouter du blanc au début.
- **Voix vivante et dynamique (exigence de l'utilisateur)** : pas une lecture plate pendant une minute. Le script porte
  l'intonation : phrases de longueurs variées, points d'exclamation et vraies questions aux moments forts, paroles
  rapportées entre guillemets (« Il me dit : "Surtout, n'ouvre pas le coffre !" »), mots qui claquent placés en fin de
  phrase, montée de tension vers la chute.
- **Écriture des scripts (exigence de l'utilisateur)** : exactement comme son exemple — **4 blocs** [HOOK] [MISE EN PLACE]
  [TENSION] [RÉSOLUTION], chaque bloc écrit comme une histoire racontée à l'oral : phrases simples qui s'enchaînent
  (« il me dit que… », « je lui demande… », « je dis rien »), pas de points de suspension, pas de deux-points en série,
  pas de petits fragments, pas de balises d'émotion. Exemple validé : `videos/012-bouchon-champagne/script-a-enregistrer.md`.
- **Fluidité « comme un humain qui lit » (exigence forte de l'utilisateur)** : ni phrase par phrase collée avec des blancs,
  ni tout un paragraphe d'une traite. Comme un humain : **chaque phrase commencée et finie d'un seul élan**, puis un
  **petit temps naturel**, plus ou moins long selon le sens (court après une virgule, un peu plus après une révélation),
  et l'intonation qui monte ou descend là où il faut.
  - Générer le texte en continu (un paragraphe ou plus par requête, avec `previous_text` / `next_text`) pour que
    l'intonation enchaîne ; ne jamais coller des phrases générées séparément.
  - **Garder les pauses naturelles de la voix** : ne pas les écraser toutes à la même durée. Seulement raccourcir les
    blancs anormalement longs (> 0,6 s → ~0,45 s) ; accélération ≤ 1,05 et seulement en dernier recours.
  - Donc écrire le script **à la bonne longueur dès le départ** (~215 mots pour 61 s en v3, à mesurer sur un essai).
  - Ponctuation au service de la lecture : virgules pour les respirations, points pour les temps, « … » rares
    (révélations), une ou deux balises d'émotion maximum.
- Voix off : **uniquement Maxime** (décision de l'utilisateur). Les autres pistes (Charlie, voix gratuites, Kokoro,
  clone de sa voix) ont été abandonnées et supprimées.
- Toujours vérifier la prononciation en retranscrivant avec Whisper, puis caler les graphiques sur le minutage des mots.
- Remodelage d'un rush (durée exacte, miroirs) : `scripts/remodel.py`. Aperçus rapides : `node scripts/stills.mjs`.
