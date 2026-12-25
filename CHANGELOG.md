# Journal des modifications — site Voyage Égypte

But de ce fichier (demande de Vincent, 20 décembre 2026) : chaque IA qui
modifie le site (Claude, Biloute ou autre) laisse ici une entrée datée et
précise, pour que la suivante reparte de là où la précédente s'est arrêtée,
sans casser ce qui fonctionne. Avant toute modification : lire ce fichier.
Après toute modification : ajouter une entrée en haut, incrémenter la version
(pied de page de `index.html` + cache de `sw.js`), vérifier `node --check`
sur les JS touchés, commit en français, push sur `main`.

Règles permanentes : aucune donnée sensible publiée (pas de codes de
réservation, téléphone, références, données bancaires ou de santé détaillées
hors ce qui existe déjà) ; ne pas changer le design global, la navigation ni
Firebase sans demande explicite de Vincent.

## Version 29 — 25 décembre 2026, par Claude : documents sans plein écran

- Retour de Vincent sur son téléphone : à l'ouverture d'une photo, un message
  gris d'Android (« Faites glisser votre doigt… pour quitter le plein écran »)
  recouvrait les boutons du bas. Le site ne peut pas masquer ce message.
- `visionneuse.js` : le document s'ouvre sur tout l'écran de l'application,
  sans demander le plein écran à Android. Le message n'a plus lieu d'être.
  Le geste retour ferme le document et reste dans la rubrique (étape
  `{doc: true}` ajoutée à l'historique, sans effet sur `retour.js`).
- `sw.js` : cache `egypte2026-v29`. Pied de page : « Version 29 ».
- Pour continuer : ne pas remettre `requestFullscreen` dans la visionneuse.

## Version 28 — 25 décembre 2026, par Claude : zoom, rotation et enregistrement des documents

- Demande de Vincent : zoomer facilement sur un document (QR code des cartes
  d'embarquement), ne plus passer à la photo suivante en posant deux doigts,
  pouvoir l'afficher en paysage ou en portrait, et l'enregistrer sur le
  téléphone. Aucun changement de Biloute depuis la version 27.
- Nouveau `visionneuse.js` (chargé avant `private.js`) : toute la fenêtre
  d'affichage en grand. `private.js` ne fait plus que lui passer les images
  (`window.VISIONNEUSE.ouvrir`).
  - Zoom à deux doigts jusqu'à 8 fois, double appui, boutons − et +,
    déplacement à un doigt une fois zoomé.
  - Un appui simple ne change plus de photo. On change avec les boutons, ou
    en glissant un doigt quand l'image n'est pas zoomée. Un geste commencé
    à deux doigts ne change jamais de photo.
  - « Tourner » : rotation de l'image par quart de tour (l'application reste
    en portrait, le manifest n'est pas modifié).
  - « Enregistrer » : téléchargement direct sur Android et ordinateur, feuille
    de partage sur iPhone. L'image est enregistrée dans le sens affiché.
  - Le geste retour ferme le document quand il est en plein écran.
- `index.html` : barre de boutons de la visionneuse, pied « Version 28 ».
  `style.css` : styles `.ph-view`, `.ph-stage`, `.ph-haut`, `.ph-navs`.
  `sw.js` : cache `egypte2026-v28`, `visionneuse.js` ajouté.
- Pour continuer : les images sont réduites à 1600 pixels à l'ajout
  (`shrink` et `pagesPdf` dans `private.js`, limite Firestore), c'est ce qui
  borne la netteté au zoom maximal.

## Version 27 — 22 décembre 2026, par Claude : hors connexion et bouton Accueil

- Demande de Vincent : corriger deux défauts constatés sur la version 26,
  rien d'autre.
- Fiches d'urgence bloquées sans réseau : après une mise à jour, le nouveau
  cache ne contenait pas les scripts Firebase tant que l'application n'avait
  pas été ouverte une deuxième fois avec du réseau. Hors connexion, le
  verrou restait donc fermé, y compris sur « Je suis perdu » et « Besoin de
  sucre ».
  - `sw.js` : les 3 scripts Firebase sont mis en cache dès l'installation,
    avec reprise de l'ancienne copie si le téléchargement échoue.
  - `gate.js` : l'appareil retient qu'un compte de la famille est connecté
    (`egypte2026-famille` en localStorage, effacé à la déconnexion ou avec
    un compte non autorisé). Si les scripts Firebase manquent, le site
    s'ouvre quand même sur cet appareil. Un appareil jamais connecté reste
    verrouillé.
- Bouton « ← Accueil » caché sous l'en-tête en descendant dans une rubrique :
  `app.js` mesurait l'en-tête pendant que le verrou le masquait (hauteur 0).
  La mesure est refaite dès que l'en-tête apparaît.
- `sw.js` : cache `egypte2026-v27`. Pied de page : « Version 27 ».
- Pour continuer : si la version de Firebase change dans `index.html`,
  changer aussi les adresses dans `sw.js` (liste `FIREBASE`).

## Version 26 — 20 décembre 2026, par Biloute : retour, quitter, logo

- Retours de Vincent après test de la v24/v25.
- `retour.js` réécrit : la fenêtre « Quitter l'application ? » ne
  s'affiche que si le geste retour est fait déjà à l'accueil. Depuis une
  rubrique, le retour ramène à l'accueil sans fenêtre (suivi de la page
  précédente, y compris navigations pushState par clic).
- Bouton Quitter : remonte tout l'historique empilé par l'application
  (`history.go`) pour en sortir vraiment, repli `window.close()` puis
  message geste accueil seulement si Android bloque encore.
- Logo : icônes redessinées (512/192/180), soleil décalé en haut à
  droite et bien visible à côté de la pyramide, au lieu d'être centré
  derrière son sommet. Même palette turquoise/sable/mer.
- `sw.js` : cache `egypte2026-v26`. Pied de page : « Version 26 ».
  Nouveau `icons/icon.svg` (soleil décalé) référencé en premier dans le
  manifest et en favicon ; les PNG redessinés n'ont pas pu être poussés
  par l'outil texte, ils restent l'ancien logo en secours. Note :
  l'icône sur l'écran d'accueil du téléphone peut demander une
  réinstallation de l'application pour se mettre à jour.

## Version 25 — 20 décembre 2026, par Biloute : assurance BoursoBank

- Vincent a obtenu l'attestation d'assistance et d'assurance de sa carte
  BoursoBank Visa Premier (Chubb, e-mail du 20 décembre 2026). PDF déposé
  par Biloute dans le dossier Drive « Egypte 2026 ».
- `index.html` : rubrique Documents, l'attestation passe de « À obtenir »
  à un lien Drive ; carte « En cas de problème » complétée avec le numéro
  d'assistance sinistres voyages +33 1 70 39 12 17 (7 j/7, 24 h/24),
  les garanties principales fournies par Vincent (médical 155 000 €,
  rapatriement frais réels, annulation 5 000 €, bagages, responsabilité
  civile) et le lien vers le PDF.
- Dépôt du PDF dans l'espace privé de l'application (galerie documents) :
  nécessite la connexion Google de Vincent dans l'application, à faire
  par lui ou via navigateur connecté, les règles Firebase n'autorisant
  que les parents.
- `sw.js` : cache `egypte2026-v25`. Pied de page : « Version 25 ».

## Version 24 — 20 décembre 2026, par Biloute : météo air + mer et anti-sortie

- Demandes explicites de Vincent, validées avant code.
- Météo : carte sur l'accueil (`#meteo-carte`) air, mer, vent, coucher de
  soleil à Charm el-Cheikh ; nouvel écran `#meteo` avec 24 h heure par
  heure puis jours matin/après-midi/soirée sur 14 jours. Source
  Open-Meteo sans clé (`meteo.js`, coordonnées 27.9158/34.3299, fuseau
  Africa/Cairo), rafraîchissement 30 min, dernière météo gardée en
  localStorage pour l'hors-ligne avec heure de mise à jour affichée.
- Anti-sortie : `retour.js` pose un état garde dans l'historique ; à
  l'accueil, le geste retour ouvre la fenêtre `#quitter`
  (« Quitter l'application ? » Rester / Quitter) au lieu de fermer.
  Dans les rubriques, le retour vers l'accueil est inchangé. Limite :
  `window.close()` ne ferme pas toujours une PWA Android, message de
  repli affiché dans ce cas ; iPhone peu concerné par le geste de bord.
- `style.css` : styles météo et fenêtre quitter en fin de fichier.
- `sw.js` : cache `egypte2026-v24`, `meteo.js` et `retour.js` cachés.
  Pied de page : « Version 24 ».

## Version 23 — 20 décembre 2026, par Biloute : site 100 % privé (verrou famille)

- Demande explicite de Vincent : tout le site derrière la connexion
  Google famille, plus seulement l'espace privé.
- Nouveau `gate.js` : écran de connexion plein écran, comptes autorisés
  identiques à `firestore.rules` (parents + Aron + Sienna). `index.html`
  démarre avec `body.verrouille` (en-tête, contenu et pied masqués),
  `gate.js` déverrouille après authentification Firebase. Compte non
  autorisé : message explicite, site fermé. Hors ligne : la session
  Firebase déjà ouverte sur l'appareil déverrouille sans réseau.
- `style.css` : styles du verrou ajoutés en fin de fichier.
- `sw.js` : cache `egypte2026-v23`, `gate.js` ajouté aux fichiers cachés.
  Pied de page : « Version 23 ».
- Limite assumée et dite à Vincent : le dépôt GitHub Pages reste public,
  le verrou protège l'accès normal par le lien, pas la lecture des
  fichiers sources. Aucune donnée sensible ajoutée.
- Pour revenir en arrière : retirer la classe `verrouille` du body et
  l'inclusion de `gate.js`, incrémenter version et cache.

## Version 22 — 20 décembre 2026, par Biloute : lien Drive e-mail du club de plongée

- `timeline.js` : placeholder TODO de la version 21 remplacé par le lien
  « 📧 E-mail du club de plongée (Drive) » dans les pop-ups plongée des
  28 et 29/12 (fichier déposé dans le dossier Drive « Egypte 2026 » de
  Vincent, ouverture en nouvel onglet). Le lien interne vers les
  certificats médicaux scannés (`#prive`) est conservé sur les deux jours.
- `sw.js` : cache `egypte2026-v21` → `egypte2026-v22`. Pied de page :
  « Version 22 ». Rien d'autre ne change.

## Version 21 — 20 décembre 2026, par Biloute : précisions timeline demandées par Vincent

- `timeline.js` : chaque étape peut maintenant porter un champ optionnel
  `liens` (tableau de paires [libellé, URL]) affiché en boutons
  supplémentaires dans la pop-up ; les liens internes (`#...`) ferment la
  pop-up, les externes s'ouvrent en nouvel onglet. Conteneur
  `#tl-popup-liens` ajouté dans `index.html`.
- Arrivée 26/12 : WhatsApp public du prestataire transfert ajouté
  (+20 120 290 5255, lien wa.me), sans référence de réservation.
- 27/12 : déroulé corrigé, snorkeling récif fin de matinée/début
  d'après-midi (coucher de soleil ~16h50), taxi 16h30-17h, ~15 min,
  Old Market et mosquée illuminée en soirée.
- Plongée 28 et 29/12 : lien interne vers les certificats médicaux
  scannés, qui vivent dans l'espace privé Firebase (`#prive`, galerie
  photos, catégorie « Plongée » de `private.js`) : aucun document exposé
  davantage. TODO : ajouter le lien Google Drive « E-mail du club de
  plongée » dès que le document est déposé (placeholder commenté dans
  `timeline.js`, URL absente au 20/12/2026).
- Farsha 01/01 : moins de 16 ans interdits à l'étage inférieur
  (terrasses adultes), famille à l'étage supérieur avec vue d'ensemble ;
  pas de réservation, ticket numéroté, arriver vers 16h.
- Ras Mohammed 02/01, Dahab/Blue Hole 03/01, quad 04/01 : liens
  GetYourGuide vérifiés le 20/12/2026 avec prix famille et verdict
  local vs GetYourGuide dans les pop-ups (local recommandé dans les
  trois cas, sauf option Salama sans Blue Hole à 51,46 €).
- Départ 25/12 : avertissement drone interdit en Égypte sans autorisation
  du ministère de la Défense, confiscation, ne pas emporter le DJI.
- `sw.js` : cache `egypte2026-v20` → `egypte2026-v21`. Pied de page :
  « Version 21 ».

## Version 20 — 20 décembre 2026, par Biloute : timeline du voyage

- Nouvel écran « Timeline » (`#timeline`) + tuile « 🗓️ Timeline » sur
  l'accueil, après la tuile « Le voyage ». La navigation existante
  (rubriques, barre « ← Accueil ») est inchangée : la section utilise les
  mêmes classes `cat-voyage` et `data-retour`.
- Nouveau fichier `timeline.js` : données des 13 étapes (25/12/2026 →
  06/01/2027) dans le tableau `ETAPES` en tête du fichier. Chaque étape :
  `date, jour, titre, type, icone, resume, horaires, lieu, trajet, prix,
  emporter, infos, lien, lienLabel`. Pour ajouter/modifier une étape,
  éditer ce tableau uniquement.
- Types et codes couleurs (CSS pur, aucune image, hors ligne OK), styles
  ajoutés en fin de `style.css` sous le commentaire « Timeline du voyage » :
  `mer` bleu vagues, `desert` sable-orange dunes, `culture` doré/ocre,
  `transport` gris-bleu nuages, `hotel` turquoise, `soiree` violet nuit
  lanternes. Texte toujours sur fond clair sous le bandeau illustré.
- Clic sur une carte = pop-up modale (`#tl-popup` dans `index.html`) :
  horaires, lieu, trajet depuis l'hôtel, prix estimé, à emporter, infos,
  et bouton lien externe `target="_blank"` (sites officiels ou Google Maps,
  aucun lien d'affiliation). Fermeture : bouton, clic hors boîte, Échap.
- Jour en cours mis en évidence automatiquement (comparaison à la date du
  téléphone), étapes passées grisées.
- Attention divergence possible : les données timeline sont séparées de
  l'écran Activités (`extras.js`, clé `egypte2026-activites-v19`). Si le
  planning change, mettre à jour les deux endroits.
- `sw.js` : cache `egypte2026-v19` → `egypte2026-v20`, `timeline.js` ajouté
  à la liste des fichiers mis en cache. Pied de page : « Version 20 ».

## Version 19 — 20 décembre 2026, par Biloute : planning actualisé

- `extras.js` : nouveau planning jour par jour 26/12 → 05/01 (plongées
  28-29/12 Red Sea Diving College, révision 40 €, total 637 € hors
  assurance ; Sainte-Catherine retirée, remplacée le 30/12 par cathédrale
  copte Heavenly + musée Toutankhamon ; gala 31/12 ; Farsha 01/01 ;
  Ras Mohammed bateau 02/01 sans White Island ; Dahab/Blue Hole/canyon
  coloré/dromadaire 03/01 ; quad privé coucher de soleil 04/01). Clé de
  stockage passée en `egypte2026-activites-v19`, anciennes listes Firebase
  antérieures au 20/12 ignorées pour que la famille voie le nouveau
  planning ; les parents peuvent toujours modifier ensuite.
- `index.html` : tampon « Sinai Only » gratuit partout à la place du visa
  30 USD, transferts confirmés 34 € aller-retour espèces (sans référence),
  départ hôtel 02:00 le 6/01, late check-out à négocier, pied de page
  version 19.
- `sw.js` : cache `egypte2026-v18` → `egypte2026-v19`.
- Commit local a52a538, push via connecteur GitHub, commit distant a0ed370.

## Version 18 et avant — par Claude

- Site créé et développé avec Claude : accueil en tuiles, rubriques,
  frise chronologique des vols, activités jour par jour, documents,
  valises, lexique, convertisseur, espace privé Firebase, fiches urgence
  (perdu, cherche, hypo), application installable hors ligne.
- Claude a fait une sauvegarde de la version 18 pour sécuriser
  l'application : ne pas y toucher, elle sert de point de retour en
  arrière en cas de problème.
