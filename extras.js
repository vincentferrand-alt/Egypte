// Rappels de l'accueil, carte « Besoin de sucre », lexique parlé, pourboires.
(function(){
  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  var PARENTS = ['vincent.ferrand@gmail.com', 'myriamferrand13@gmail.com'];
  var fiche = null, moi = '';
  try { var st = JSON.parse(localStorage.getItem('egypte2026-fiche') || 'null'); if(st){ fiche = st.fiche; moi = st.moi || ''; } } catch(e){}
  function taux(){ try { var t = JSON.parse(localStorage.getItem('egypte2026-taux') || 'null'); if(t && t.taux > 0) return t.taux; } catch(e){} return 56; }

  // ---------- Rappels : ce qu'il faut faire aujourd'hui ou bientôt ----------
  // [début, fin (incluse), titre, détail] en heure de Paris
  var R = [
    ['2026-12-20', '2026-12-21', 'Plongée : inscription', 'Remplir le formulaire d\'inscription Red Sea Diving College, puis payer l\'acompte e-learning de 85 € (non remboursable). Total plongée famille : 637 € hors assurance.'],
    ['2026-12-22', '2026-12-23', 'E-mail à l\'hôtel', 'Arrivée anticipée le 26 décembre et late check-out le 5 janvier jusqu\'au départ de nuit.'],
    ['2026-12-22', '2026-12-24', 'Valises et documents', 'Passeports des 4, certificats médicaux, carte de niveau et carnet de plongée de Vincent, petites coupures en euros, carte bancaire pour l\'assurance rapatriement. Peser les valises (23 kg max).'],
    ['2026-12-24', '2026-12-24', 'Enregistrement en ligne ce soir vers 18:20', 'Turkish Airlines, sièges déjà ensemble. Cartes d\'embarquement sur le téléphone, et imprimées en secours.'],
    ['2026-12-25', '2026-12-25', 'Départ aujourd\'hui', 'Parking P4 réservé à Marseille-Provence dès 15:30. Vol TK1368 à 18:20, terminal 1.'],
    ['2026-12-26', '2026-12-26', 'Arrivée à 04:00', 'Demander le tampon gratuit « Sinai Only » au contrôle des passeports. Transfert privé confirmé, pancarte au nom de Vincent, 17 € en espèces.'],
    ['2026-12-28', '2026-12-29', 'Plongée', 'Lundi : révision de Vincent + 2 plongées Advanced, baptêmes de Miriam, Aron et Sienna. Mardi : 3 dernières plongées Advanced en bateau.'],
    ['2026-12-30', '2026-12-31', 'Réveillon', 'Dîner de gala le 31 au soir à l\'hôtel.'],
    ['2027-01-03', '2027-01-04', 'Préparer le retour', 'Valises le 4, quad privé au coucher du soleil. Confirmer le late check-out du 5.'],
    ['2027-01-05', '2027-01-05', 'Dernier jour', 'Enregistrement en ligne du retour. Chambre jusqu\'à midi sauf late check-out. Départ de l\'hôtel cette nuit à 02:00.'],
    ['2027-01-06', '2027-01-06', 'Retour', 'Vol à 04:55, correspondance de 7 h à Istanbul, arrivée à Marseille à 17:15, voiture au parking P4.']
  ];
  var jour = function(d){ return d.toLocaleDateString('sv-SE', {timeZone: 'Europe/Paris'}); };
  // Les 2 prochaines choses : rappels en cours ou à venir, et activités prévues (modifiables)
  function rappels(){
    var box = document.querySelector('#rappels'); if(!box) return;
    var auj = jour(new Date());
    var evts = R.map(function(r){ return {debut: r[0], fin: r[1], titre: r[2], detail: r[3]}; });
    if(typeof acts !== 'undefined' && acts) acts.forEach(function(a){ evts.push({debut: a.date, fin: a.date, titre: a.titre, detail: a.emporter ? 'À emporter : ' + a.emporter : a.texte, act: true}); });
    var deux = evts.filter(function(e){ return e.fin >= auj; })
      .sort(function(x, y){ var dx = x.debut < auj ? auj : x.debut, dy = y.debut < auj ? auj : y.debut; return dx < dy ? -1 : dx > dy ? 1 : (x.act ? 1 : -1); }).slice(0, 2);
    box.innerHTML = '<p class="rappels-t">📅 Les 2 prochaines choses</p>' + (deux.length ? deux.map(function(e){
      var quand = e.debut <= auj ? (e.fin === e.debut ? 'Aujourd\'hui' : 'En ce moment') : new Date(e.debut + 'T12:00:00').toLocaleDateString('fr-FR', {weekday:'short', day:'numeric', month:'short'});
      return '<a class="rappel' + (e.debut <= auj ? '' : ' bientot') + '" href="' + (e.act ? '#activites' : '#todo') + '"><span class="k">' + quand + '</span><b>' + esc(e.titre) + '</b><span>' + esc(e.detail) + '</span></a>'; }).join('') : '<p class="sub">Bon retour !</p>');
  }
  rappels(); setInterval(rappels, 3600000);

  // ---------- Carte « Besoin de sucre » ----------
  var H = {
    fr: { dir:'ltr', titre: 'J\'ai besoin de sucre', texte: 'Je suis diabétique et je fais une hypoglycémie (manque de sucre).', faire: 'Donnez-moi vite du sucre : jus de fruit, soda normal (pas light) ou morceaux de sucre.', grave: 'Si je ne réponds pas : appelez l\'ambulance (123) et mes parents.', papa: 'Papa', maman: 'Maman' },
    en: { dir:'ltr', titre: 'I need sugar', texte: 'I have diabetes and my blood sugar is too low.', faire: 'Please give me sugar quickly: fruit juice, regular soda (not diet) or sugar cubes.', grave: 'If I do not respond: call an ambulance (123) and my parents.', papa: 'Dad', maman: 'Mum' },
    ar: { dir:'rtl', titre: 'محتاجة سكر', texte: 'أنا عندي سكر، والسكر عندي واطي دلوقتي.', faire: 'من فضلك اديني سكر بسرعة: عصير، أو حاجة ساقعة عادية (مش دايت)، أو مكعبات سكر.', grave: 'لو مش بردّ عليك: اطلب الإسعاف ١٢٣ وكلّم بابا وماما.', papa: 'بابا', maman: 'ماما' }
  };
  var hLang = 'ar', hCarte = document.querySelector('#hypo-carte'), hTabs = document.querySelector('#hypo-langues');
  function hypo(){
    var t = H[hLang], p = (fiche && fiche.papa) || {}, m = (fiche && fiche.maman) || {};
    hTabs.querySelectorAll('[data-lang]').forEach(function(b){ var on = b.dataset.lang === hLang; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    var tel = function(x){ return '<span class="tel" dir="ltr">' + esc(x) + '</span>'; };
    hCarte.innerHTML = '<div class="fiche fiche-hypo" dir="' + t.dir + '" lang="' + hLang + '"><h3 class="fiche-titre">🍬 ' + t.titre + '</h3>' +
      '<p>' + t.texte + '</p><p class="fiche-sante">' + t.faire + '</p><p>' + t.grave + '</p>' +
      ((p.tel || m.tel) ? '<ul class="fiche-tels">' + (p.tel ? '<li><b>' + t.papa + '</b> ' + tel(p.tel) + '</li>' : '') + (m.tel ? '<li><b>' + t.maman + '</b> ' + tel(m.tel) + '</li>' : '') + '</ul>' : '') + '</div>';
  }
  hTabs.addEventListener('click', function(e){ var b = e.target.closest('[data-lang]'); if(!b) return; hLang = b.dataset.lang; hypo(); });
  document.querySelector('#hypo').addEventListener('ov-open', function(){ hLang = 'ar'; hypo(); });
  // Bouton sur l'accueil : pour les parents et pour l'enfant diabétique
  function boutonHypo(){
    var b = document.querySelector('#sos-hypo'); if(!b) return;
    var diab = false;
    if(fiche && fiche.enfants) Object.keys(fiche.enfants).forEach(function(id){ var e = fiche.enfants[id]; if(e.diabete && (PARENTS.indexOf(moi) >= 0 || (e.email || '').toLowerCase() === moi)) diab = true; });
    b.hidden = !diab;
  }
  window.addEventListener('prive-data', function(ev){ var d = ev.detail || {}; moi = (d.email || '').toLowerCase(); if(d.data && d.data.fiche) fiche = d.data.fiche; boutonHypo(); hypo(); });
  boutonHypo(); hypo();

  // ---------- Activités jour par jour (modifiables par les parents, document voyage/activites) ----------
  var ACT_DEF = [
    ['2026-12-26', 'Arrivée et repos', 'Arrivée à l\'hôtel vers 5h, transfert privé confirmé. Early check-in si accordé, sinon petit-déjeuner, piscine et plage dès l\'arrivée, chambre au plus tard à 14h. Récif de l\'hôtel en fin de matinée si en forme.', 'Sucre pour Sienna, maillots accessibles dans le bagage cabine.'],
    ['2026-12-27', 'Récif de l\'hôtel et Old Market', 'Snorkeling sur le récif maison (Ras Um Sid). En fin de journée, Old Market et mosquée Al-Sahaba illuminée (taxi environ 15 min).', 'Crème solaire, t-shirt anti-UV, chaussures d\'eau, tenue couvrante pour la mosquée, passeports originaux.'],
    ['2026-12-28', 'Plongée jour 1 : baptêmes et Advanced', 'Red Sea Diving College, transfert club gratuit (environ 20 min). Vincent : 1 plongée de révision des compétences (40 €) puis 2 plongées PADI Advanced depuis la plage. Miriam, Aron et Sienna : baptême Discover Scuba en 2 plongées au même endroit, moniteurs différents, moniteur francophone.', 'Certificats médicaux des 4, carte de niveau et carnet de Vincent, serviettes, sucre pour Sienna.'],
    ['2026-12-29', 'Plongée jour 2 : Advanced en bateau', 'Vincent termine le PADI Advanced depuis le bateau (3 plongées, dont profonde et orientation). Famille : journée hôtel et récif, ou snorkeling bateau si envie. Total plongée famille : 637 € hors assurance, assurance sur place 8 € par personne et par jour.', 'Coupe-vent pour le bateau, pochette froide, sucre pour Sienna.'],
    ['2026-12-30', 'Matinée culturelle à Charm', 'Cathédrale copte Heavenly (fresques du sol au plafond) puis musée Toutankhamon à Naama Bay, taxis de 15 à 20 min. Après-midi hôtel et récif. Sainte-Catherine retirée du programme : trop longue journée.', 'Tenue couvrante pour la cathédrale, petites coupures en euros.'],
    ['2026-12-31', 'Réveillon à l\'hôtel', 'Journée détente, récif et piscine. Dîner de gala du réveillon le soir.', 'Tenue habillée.'],
    ['2027-01-01', 'Journée libre et Farsha au coucher du soleil', 'Repos. Farsha Café en fin de journée : arriver vers 16h pour une bonne place, les lanternes s\'allument vers 16h30-17h. Taxi environ 10 min, moins de 16 ans à l\'étage supérieur.', 'Veste chaude pour le soir.'],
    ['2027-01-02', 'Ras Mohammed en bateau', 'Snorkeling en petit groupe dans le parc national, sans White Island. Port à environ 20 min, bateau environ 45 min. À réserver sur place 2 à 3 jours avant selon le vent. Tampon Sinai Only suffisant.', 'Passeports originaux, serviettes, coupe-vent, sucre pour Sienna, petites coupures pour les droits de parc.'],
    ['2027-01-03', 'Dahab, Blue Hole et canyon coloré', 'Journée complète : canyon coloré en jeep, petite balade à dos de dromadaire le long du rivage au Blue Hole, snorkeling en surface, déjeuner bédouin, temps libre à Dahab. Route environ 1h15 à 1h30, la plus longue journée du séjour.', 'Passeports originaux, chaussures fermées pour le canyon, maillots, serviettes, sucre pour Sienna.'],
    ['2027-01-04', 'Valises et quad privé au coucher du soleil', 'Matinée récif et piscine, valises. Fin d\'après-midi : quad privé dans le désert, juste la famille avec guide privé, thé sous tente bédouine. Aron et Sienna en passagers derrière les parents. Station à environ 25 min.', 'Foulard et lunettes contre le sable, veste chaude, casques enfants à demander à la réservation.'],
    ['2027-01-05', 'Journée douce et départ de nuit', 'Dernier jour tranquille à l\'hôtel. Chambre jusqu\'à midi, late check-out à négocier. Enregistrement en ligne du retour. Transfert confirmé à 02:00 dans la nuit, 17 € en espèces au chauffeur.', 'Passeports et cartes d\'embarquement accessibles.']
  ].map(function(a, i){ return {id: 'a' + i, date: a[0], titre: a[1], texte: a[2], emporter: a[3]}; });
  var AKEY = 'egypte2026-activites-v19', acts = ACT_DEF, actListe = document.querySelector('#act-liste'), actTools = document.querySelector('#act-tools'), actMsg = document.querySelector('#act-msg');
  try { var sa = JSON.parse(localStorage.getItem(AKEY) || 'null'); if(sa && sa.length) acts = sa; } catch(e){}
  var editId = null;
  var estParent = function(){ return PARENTS.indexOf(moi) >= 0 && typeof window.EGYPTE_SAVE === 'function'; };
  function fmtJour(d){ return new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', {weekday:'short', day:'numeric', month:'short'}); }
  function formAct(a){
    return '<form class="item day act-form" data-form="' + a.id + '">' +
      '<label>Date<input type="date" name="date" value="' + esc(a.date) + '" min="2026-12-25" max="2027-01-06" required></label>' +
      '<label>Activité<input type="text" name="titre" value="' + esc(a.titre) + '" required></label>' +
      '<label>Détails<textarea name="texte" rows="3">' + esc(a.texte) + '</textarea></label>' +
      '<label>À emporter<input type="text" name="emporter" value="' + esc(a.emporter) + '"></label>' +
      '<div class="row"><button class="btn" type="submit">Enregistrer</button><button class="btn ghost" type="button" data-annuler>Annuler</button>' +
      (a.id.indexOf('new') === 0 ? '' : '<button class="btn danger" type="button" data-suppr="' + a.id + '">Supprimer</button>') + '</div></form>';
  }
  function renderActs(){
    actTools.hidden = !estParent();
    var liste = acts.slice().sort(function(a, b){ return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    if(editId && editId.indexOf('new') === 0) liste.unshift({id: editId, date: '2026-12-27', titre: '', texte: '', emporter: ''});
    actListe.innerHTML = liste.map(function(a){
      if(a.id === editId) return formAct(a);
      return '<article class="item day"><span class="k">' + fmtJour(a.date) + '</span><b>' + esc(a.titre) + '</b>' + (a.texte ? '<p>' + esc(a.texte) + '</p>' : '') +
        (a.emporter ? '<p class="emp">À emporter : ' + esc(a.emporter) + '</p>' : '') +
        (estParent() ? '<button class="edit" type="button" data-edit="' + a.id + '" aria-label="Modifier ' + esc(a.titre) + '">✏️</button>' : '') + '</article>';
    }).join('');
  }
  function enregistrer(liste){
    actMsg.textContent = 'Enregistrement…';
    window.EGYPTE_SAVE('activites', {liste: liste, maj: new Date().toISOString()})
      .then(function(){ actMsg.textContent = 'Enregistré.'; }).catch(function(e){ actMsg.textContent = e.code === 'permission-denied' ? 'Seuls les parents peuvent modifier.' : 'Erreur : ' + e.message; });
    acts = liste; editId = null; try { localStorage.setItem(AKEY, JSON.stringify(acts)); } catch(e){} renderActs(); rappels();
  }
  document.querySelector('#act-add').addEventListener('click', function(){ editId = 'new' + Date.now(); renderActs(); var i = actListe.querySelector('[name=titre]'); if(i) i.focus(); });
  actListe.addEventListener('click', function(e){
    var b = e.target.closest('[data-edit]'); if(b){ editId = b.dataset.edit; renderActs(); return; }
    if(e.target.closest('[data-annuler]')){ editId = null; renderActs(); return; }
    var d = e.target.closest('[data-suppr]'); if(d){
      if(d.dataset.confirm !== '1'){ d.dataset.confirm = '1'; d.textContent = 'Confirmer la suppression'; return; }
      enregistrer(acts.filter(function(a){ return a.id !== d.dataset.suppr; })); }
  });
  actListe.addEventListener('submit', function(e){
    e.preventDefault(); var f = e.target, id = f.dataset.form;
    var a = {id: id.indexOf('new') === 0 ? 'a' + Date.now() : id, date: f.date.value, titre: f.titre.value.trim(), texte: f.texte.value.trim(), emporter: f.emporter.value.trim()};
    enregistrer(acts.filter(function(x){ return x.id !== id; }).concat([a]));
  });
  window.addEventListener('prive-activites', function(ev){ var d = ev.detail || {}; if(d.liste && !editId && !(d.maj && d.maj < '2026-12-20')){ acts = d.liste; try { localStorage.setItem(AKEY, JSON.stringify(acts)); } catch(e){} renderActs(); rappels(); } });
  window.addEventListener('prive-data', function(){ setTimeout(renderActs, 0); });
  renderActs(); rappels();

  // ---------- Lexique parlé ----------
  var LX = [
    ['Politesse', [
      ['Bonjour (le matin)', 'صباح الخير', 'sabah el-kheir'], ['Bonsoir', 'مسا الخير', 'masa el-kheir'], ['Salut', 'أهلاً', 'ahlan'],
      ['Merci', 'شكرًا', 'choukran'], ['Merci beaucoup', 'شكرًا جزيلاً', 'choukran gazilan'], ['De rien', 'العفو', 'el-afw'],
      ['S\'il vous plaît (à un homme)', 'لو سمحت', 'law samaht'], ['S\'il vous plaît (à une femme)', 'لو سمحتي', 'law samahti'],
      ['Pardon', 'آسف', 'assef'], ['Au revoir', 'مع السلامة', 'maa salama']]],
    ['Répondre', [
      ['Oui', 'أيوه', 'aywa'], ['Non', 'لأ', 'la'], ['Non merci', 'لأ شكرًا', 'la, choukran'], ['D\'accord', 'ماشي', 'machi'],
      ['Je ne comprends pas', 'مش فاهم', 'mich fahem'], ['Doucement', 'شوية شوية', 'chwaya chwaya'], ['Je suis français', 'أنا فرنساوي', 'ana faransawi']]],
    ['Au quotidien', [
      ['Combien ?', 'بكام؟', 'bikam ?'], ['C\'est trop cher', 'ده غالي أوي', 'da ghali awi'], ['De l\'eau', 'مية', 'mayya'],
      ['L\'addition', 'الحساب', 'el-hessab'], ['Où sont les toilettes ?', 'فين الحمام؟', 'fein el-hammam ?'], ['C\'est bon (délicieux)', 'حلو أوي', 'helw awi']]],
    ['Urgence', [
      ['Aidez-moi', 'ساعدني', 'saedni'], ['J\'ai besoin d\'un médecin', 'محتاج دكتور', 'mehtag doktor'], ['Appelez la police', 'اطلب البوليس', 'otlob el-bolis'],
      ['Je suis perdu', 'أنا تايه', 'ana tayeh'], ['Du sucre, vite', 'سكر بسرعة', 'sokkar bsor\'a']]],
    ['Nombres', [
      ['1', 'واحد', 'wahed'], ['2', 'اتنين', 'etnein'], ['3', 'تلاتة', 'talata'], ['4', 'أربعة', 'arbaa'], ['5', 'خمسة', 'khamsa'],
      ['10', 'عشرة', 'achara'], ['20', 'عشرين', 'echrin'], ['50', 'خمسين', 'khamsin'], ['100', 'مية', 'meyya'], ['200', 'ميتين', 'meteyn']]]
  ];
  var lx = document.querySelector('#lx-liste'), info = document.querySelector('#lx-voix');
  lx.innerHTML = LX.map(function(g){ return '<h3>' + g[0] + '</h3><div class="lx-grid">' + g[1].map(function(m){
    return '<button type="button" class="item lx" data-ar="' + esc(m[1]) + '"><span class="lx-fr">' + esc(m[0]) + '</span><span class="lx-ar" lang="ar" dir="rtl">' + esc(m[1]) + '</span><span class="lx-ph">' + esc(m[2]) + ' 🔊</span></button>'; }).join('') + '</div>'; }).join('');
  var voix = null;
  function choisir(){ if(!window.speechSynthesis) return; var v = speechSynthesis.getVoices();
    voix = v.filter(function(x){ return /^ar[-_]EG/i.test(x.lang); })[0] || v.filter(function(x){ return /^ar/i.test(x.lang); })[0] || null;
    info.textContent = !window.speechSynthesis ? 'Le son n\'est pas disponible sur cet appareil.' : (v.length && !voix ? 'Pas de voix arabe sur ce téléphone : Paramètres > Synthèse vocale > ajouter l\'arabe.' : ''); }
  if(window.speechSynthesis){ choisir(); speechSynthesis.onvoiceschanged = choisir; } else { info.textContent = 'Le son n\'est pas disponible sur cet appareil.'; }
  lx.addEventListener('click', function(e){ var b = e.target.closest('[data-ar]'); if(!b || !window.speechSynthesis) return;
    speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(b.dataset.ar); u.lang = voix ? voix.lang : 'ar-EG'; if(voix) u.voice = voix; u.rate = 0.85; speechSynthesis.speak(u); });

  // ---------- Pourboires ----------
  var PB = [
    ['Porteur de valises', 30, 50, 'par valise'], ['Femme de chambre', 100, 200, 'par jour, à laisser chaque matin'],
    ['Serveur ou barman', 50, 100, 'de temps en temps (all inclusive)'], ['Restaurant hors hôtel', 0, 0, '10 % de l\'addition'],
    ['Chauffeur de transfert', 100, 200, 'par trajet'], ['Guide d\'excursion', 300, 500, 'pour la famille, par journée'],
    ['Équipage du bateau', 200, 300, 'pour la famille'], ['Toilettes publiques', 10, 20, 'par personne']
  ];
  function pourboires(){
    var t = taux(), e = function(n){ return (n / t).toLocaleString('fr-FR', {maximumFractionDigits: 1}); };
    document.querySelector('#pb-liste').innerHTML = PB.map(function(p){
      var m = p[1] ? p[1] + ' à ' + p[2] + ' EGP' : '';
      return '<article class="item info"><h3>' + p[0] + '</h3><p><b class="pb-m">' + (m || p[3]) + '</b>' + (m ? ' ' + p[3] + '<br><span class="pb-e">soit ' + e(p[1]) + ' à ' + e(p[2]) + ' €</span>' : '') + '</p></article>'; }).join('');
  }
  pourboires();
  document.querySelector('#change').addEventListener('ov-open', function(){ setTimeout(pourboires, 3000); });
})();
