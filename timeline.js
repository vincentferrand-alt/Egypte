/* Timeline du voyage (version 20, ajoutée par Biloute le 20 décembre 2026).
   Voir CHANGELOG.md à la racine du dépôt pour l'historique complet des
   modifications (Claude et Biloute) et comment ajouter une étape.
   Données séparées de l'écran Activités (extras.js) : si le planning change,
   mettre à jour les deux, ou faire lire ETAPES depuis extras.js plus tard. */
(function () {
  var ETAPES = [
    {date:'2026-12-25', jour:'Ven. 25 déc.', titre:'Départ de Marseille', type:'transport', icone:'✈️',
     resume:'Parking P4 dès 15h30, vol TK1368 à 18h20 vers Istanbul.',
     horaires:'Parking P4 couvert dès 15h30 · décollage 18h20 · arrivée Istanbul 23h35',
     lieu:'Aéroport Marseille-Provence, Terminal 1', trajet:'~30 min depuis la maison',
     prix:'Parking déjà réservé et payé', emporter:'Passeports, cartes d\u2019embarquement, valises 2 × 23 kg + cabine 8 kg par personne',
     infos:'Enregistrement en ligne dès le jeudi 24 à 18h20. Sièges ensemble.',
     lien:'https://www.turkishairlines.com', lienLabel:'Turkish Airlines'},
    {date:'2026-12-26', jour:'Sam. 26 déc.', titre:'Arrivée à Sharm el-Sheikh', type:'hotel', icone:'🌴',
     resume:'Escale Istanbul, atterrissage 04h00, transfert hôtel, journée douce.',
     horaires:'Vol TK698 Istanbul 02h10 → Sharm 04h00 · hôtel vers 05h00-05h30 · chambre au plus tard 14h',
     lieu:'Sunrise Diamond Beach Resort', trajet:'~30 min d\u2019aéroport à l\u2019hôtel',
     prix:'Transfert 17 € en espèces au chauffeur (34 € aller-retour)',
     emporter:'Passeports en main, petites coupures en euros',
     infos:'Au contrôle des passeports, demander le tampon gratuit « Sinai Only ». Refuser les guichets visa à 30 USD. Installations de l\u2019hôtel utilisables dès l\u2019arrivée.',
     lien:'https://www.sunrise-resorts.com', lienLabel:'Sunrise Resorts'},
    {date:'2026-12-27', jour:'Dim. 27 déc.', titre:'Récif de l\u2019hôtel et Old Market', type:'mer', icone:'🐠',
     resume:'Snorkeling sur le récif maison, soirée Old Market et mosquée Al-Sahaba illuminée.',
     horaires:'Journée libre · sortie vers 16h30-17h', lieu:'Ras Um Sid, puis Old Market',
     trajet:'Old Market ~15 min en taxi', prix:'Taxi aller-retour ~10-15 €',
     emporter:'Masques et tubas, tenue couvrante pour la mosquée, passeports',
     infos:'Récupération après la nuit de voyage. La mosquée est magnifique illuminée le soir.',
     lien:'https://www.google.com/maps/search/?api=1&query=Al+Sahaba+Mosque+Sharm+el+Sheikh', lienLabel:'Mosquée Al-Sahaba sur Google Maps'},
    {date:'2026-12-28', jour:'Lun. 28 déc.', titre:'Plongée jour 1', type:'mer', icone:'🤿',
     resume:'Vincent : révision + 2 plongées Advanced. Miriam, Aron et Sienna : baptêmes Discover Scuba.',
     horaires:'Transfert club le matin, retour après-midi', lieu:'Red Sea Diving College, Naama Bay',
     trajet:'~20 min, transfert club gratuit', prix:'Révision 40 € · total famille 637 € hors assurance',
     emporter:'Certificats médicaux, carte Niveau 1 et carnet de plongée, maillots, serviettes',
     infos:'Moniteur francophone. Acompte e-learning 85 € non remboursable, inscription en attente. Assurance plongée possible sur place 8 €/personne/jour.',
     lien:'https://redseacollege.com', lienLabel:'Red Sea Diving College'},
    {date:'2026-12-29', jour:'Mar. 29 déc.', titre:'Plongée jour 2 en bateau', type:'mer', icone:'⛵',
     resume:'Vincent termine le PADI Advanced : 3 plongées depuis le bateau, dont la profonde.',
     horaires:'Sortie bateau journée', lieu:'Baie de Naama et sites bateau',
     trajet:'Port ~20 min', prix:'Inclus dans les 637 € (taxes, repas et boissons bateau inclus)',
     emporter:'Crème solaire, coupe-vent pour le bateau, eau',
     infos:'Certification Advanced : plongée jusqu\u2019à 30 m dans le monde entier.',
     lien:'https://redseacollege.com', lienLabel:'Red Sea Diving College'},
    {date:'2026-12-30', jour:'Mer. 30 déc.', titre:'Cathédrale copte et musée Toutankhamon', type:'culture', icone:'⛪',
     resume:'Matinée culturelle douce à Sharm, après-midi hôtel et récif.',
     horaires:'Sortie ~09h30-13h', lieu:'Cathédrale Heavenly, puis King Tut Museum à Naama Bay',
     trajet:'Cathédrale ~15 min, musée ~20 min', prix:'Entrées musée ~10-15 €/personne, taxi ~10-15 €',
     emporter:'Tenue couvrante pour la cathédrale, appareil photo',
     infos:'Fresques spectaculaires du sol au plafond dans la cathédrale. Répliques des trésors de Toutankhamon au musée.',
     lien:'https://www.google.com/maps/search/?api=1&query=Heavenly+Cathedral+Sharm+el+Sheikh', lienLabel:'Cathédrale copte sur Google Maps'},
    {date:'2026-12-31', jour:'Jeu. 31 déc.', titre:'Détente et gala du réveillon', type:'soiree', icone:'🎆',
     resume:'Journée hôtel et récif, soirée gala à l\u2019hôtel.',
     horaires:'Journée libre · gala le soir', lieu:'Sunrise Diamond Beach Resort',
     trajet:'Sur place', prix:'Gala adultes inclus, supplément enfant à vérifier',
     emporter:'Tenue habillée pour le gala', infos:'Pas de grosse excursion la veille du réveillon.',
     lien:'https://www.sunrise-resorts.com', lienLabel:'Sunrise Resorts'},
    {date:'2027-01-01', jour:'Ven. 1er janv.', titre:'Journée libre et Farsha Café', type:'soiree', icone:'🏮',
     resume:'Repos, puis Farsha au coucher du soleil quand les lanternes s\u2019allument.',
     horaires:'Arriver vers 16h, coucher du soleil ~16h50', lieu:'Farsha Café, Ras Um Sid',
     trajet:'~10 min en taxi', prix:'Consommations + taxi ~15 €',
     emporter:'Veste chaude pour le soir', infos:'Moins de 16 ans à l\u2019étage supérieur. Arriver tôt pour une bonne place.',
     lien:'https://www.google.com/maps/search/?api=1&query=Farsha+Cafe+Sharm+el+Sheikh', lienLabel:'Farsha Café sur Google Maps'},
    {date:'2027-01-02', jour:'Sam. 2 janv.', titre:'Ras Mohammed en bateau', type:'mer', icone:'🐢',
     resume:'Snorkeling en petit groupe dans le parc national, sans White Island.',
     horaires:'Départ ~07h30-08h, retour fin d\u2019après-midi', lieu:'Parc national de Ras Mohammed',
     trajet:'Port ~20 min, bateau ~45 min', prix:'~105-125 € pour 4, droits de parc en plus',
     emporter:'Passeports originaux, masques, crème solaire, coupe-vent',
     infos:'Tampon Sinai Only confirmé suffisant par les clubs. Réserver 2-3 jours avant selon le vent.',
     lien:'https://www.google.com/maps/search/?api=1&query=Ras+Mohammed+National+Park', lienLabel:'Ras Mohammed sur Google Maps'},
    {date:'2027-01-03', jour:'Dim. 3 janv.', titre:'Dahab, Blue Hole et canyon coloré', type:'desert', icone:'🐪',
     resume:'Canyon coloré en jeep, dromadaire au bord de l\u2019eau, snorkeling au Blue Hole, Dahab.',
     horaires:'Départ ~08h, retour ~18h', lieu:'Dahab et Blue Hole',
     trajet:'~1h15-1h30 de route', prix:'~100-160 € pour 4 selon formule',
     emporter:'Chaussures fermées pour le canyon, maillots, serviettes, passeports, veste',
     infos:'Snorkeling en surface au bord du récif, gilet pour les enfants. Petite balade à dos de dromadaire incluse.',
     lien:'https://www.google.com/maps/search/?api=1&query=Blue+Hole+Dahab', lienLabel:'Blue Hole sur Google Maps'},
    {date:'2027-01-04', jour:'Lun. 4 janv.', titre:'Quad privé au coucher du soleil', type:'desert', icone:'🏜️',
     resume:'Matinée récif et valises, quad privé dans le désert, thé sous tente bédouine.',
     horaires:'Départ ~15h, retour ~18h', lieu:'Désert du Sinaï derrière Sharm',
     trajet:'Station de quads ~25 min', prix:'~40-70 € famille en privé',
     emporter:'Foulard ou casquette, lunettes, veste chaude',
     infos:'Juste vous quatre avec guide privé. Enfants passagers derrière les parents, casques enfants à confirmer. Réserver 2-3 jours avant.',
     lien:'https://www.google.com/maps/search/?api=1&query=quad+safari+Sharm+el+Sheikh', lienLabel:'Quad à Sharm sur Google Maps'},
    {date:'2027-01-05', jour:'Mar. 5 janv.', titre:'Dernière journée douce', type:'hotel', icone:'🧳',
     resume:'Hôtel, check-out avant 12h, late check-out à négocier, départ 02h du matin.',
     horaires:'Check-out 12h · enregistrement retour le matin · départ hôtel 02h',
     lieu:'Sunrise Diamond Beach Resort', trajet:'Sur place, aéroport ~30 min de nuit',
     prix:'Late check-out à confirmer avec l\u2019hôtel', emporter:'Valises prêtes, passeports, petites coupures',
     infos:'Rien de fatigant. E-mail à l\u2019hôtel prévu fin décembre pour le late check-out.',
     lien:'https://www.sunrise-resorts.com', lienLabel:'Sunrise Resorts'},
    {date:'2027-01-06', jour:'Mer. 6 janv.', titre:'Vol retour vers Marseille', type:'transport', icone:'🛬',
     resume:'TK699 à 04h55, escale Istanbul 7h, TK1367 arrivée Marseille 17h15.',
     horaires:'Départ hôtel 02h · vol 04h55 → Istanbul 08h50 · Istanbul 15h50 → Marseille 17h15',
     lieu:'Sharm → Istanbul → Marseille', trajet:'Vols 2h55 + 3h25, escale 7h',
     prix:'Transfert 17 € en espèces au chauffeur', emporter:'Occupations pour l\u2019escale, rechange en cabine',
     infos:'Parking P4 réservé jusqu\u2019à 18h. Prévoir de quoi occuper la longue escale.',
     lien:'https://www.turkishairlines.com', lienLabel:'Turkish Airlines'}
  ];

  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  var zone = document.getElementById('timeline-etapes');
  if (!zone) return;
  var aujourdhui = new Date(); aujourdhui.setHours(0,0,0,0);
  ETAPES.forEach(function(e, i){
    var d = new Date(e.date + 'T00:00:00');
    var etat = d < aujourdhui ? ' passee' : (d.getTime() === aujourdhui.getTime() ? ' aujourd-hui' : '');
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tl-carte tl-' + e.type + etat;
    btn.innerHTML = '<span class="tl-fond" aria-hidden="true"></span>' +
      '<span class="tl-corps"><span class="tl-jour">' + esc(e.jour) + (etat === ' aujourd-hui' ? ' · aujourd\u2019hui' : '') + '</span>' +
      '<b>' + esc(e.icone) + ' ' + esc(e.titre) + '</b><span class="tl-resume">' + esc(e.resume) + '</span>' +
      '<span class="tl-plus">Voir le détail ›</span></span>';
    btn.addEventListener('click', function(){ ouvrir(e); });
    zone.appendChild(btn);
  });

  var fond = document.getElementById('tl-popup');
  function ouvrir(e){
    document.getElementById('tl-popup-titre').textContent = e.icone + ' ' + e.titre;
    document.getElementById('tl-popup-jour').textContent = e.jour;
    document.getElementById('tl-popup-fond').className = 'tl-popup-fond tl-' + e.type;
    var lignes = [['Horaires', e.horaires], ['Lieu', e.lieu], ['Trajet depuis l\u2019hôtel', e.trajet],
                  ['Prix estimé', e.prix], ['À emporter', e.emporter], ['Infos pratiques', e.infos]];
    document.getElementById('tl-popup-corps').innerHTML = lignes.map(function(l){
      return '<p><b>' + esc(l[0]) + ' :</b> ' + esc(l[1]) + '</p>';
    }).join('');
    var a = document.getElementById('tl-popup-lien');
    a.href = e.lien; a.textContent = '🌐 ' + e.lienLabel;
    fond.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function fermer(){ fond.hidden = true; document.body.style.overflow = ''; }
  document.getElementById('tl-popup-fermer').addEventListener('click', fermer);
  fond.addEventListener('click', function(ev){ if (ev.target === fond) fermer(); });
  document.addEventListener('keydown', function(ev){ if (ev.key === 'Escape' && !fond.hidden) fermer(); });
})();
