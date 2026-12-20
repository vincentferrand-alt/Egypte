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
    ['2026-12-01', '2026-12-15', 'Cette semaine', 'Nuit du 5 au 6 janvier et arrivée anticipée à régler avec l\'hôtel. Assurance et transferts aéroport.'],
    ['2026-12-05', '2026-12-15', 'Diabétologue', 'Ordonnance, certificat médical en anglais, matériel en double pour Sienna.'],
    ['2026-12-10', '2026-12-15', 'Photos d\'identité', '2 par personne, pour les visas.'],
    ['2026-12-16', '2026-12-22', 'Argent', 'Retirer 120 USD pour les visas et des petites coupures pour les pourboires. Prévenir la banque.'],
    ['2026-12-22', '2026-12-24', 'Valises', 'Peser les valises (23 kg max), insuline et matériel en cabine, batteries externes en cabine.'],
    ['2026-12-24', '2026-12-24', 'Enregistrement en ligne ce soir à 18:20', 'Dans l\'appli Turkish Airlines. Cartes d\'embarquement sur le téléphone, et imprimées en secours.'],
    ['2026-12-25', '2026-12-25', 'Départ aujourd\'hui', 'Partir de la maison vers 15:15, être à l\'aéroport à 16:00, terminal 1. Passeports et 120 USD en espèces pour les visas.'],
    ['2026-12-26', '2026-12-26', 'Arrivée à 04:00', 'Acheter les visas au guichet avant les passeports : 30 USD par personne.'],
    ['2026-12-30', '2026-12-31', 'Réveillon', 'Dîner de gala obligatoire le 31 au soir.'],
    ['2027-01-03', '2027-01-04', 'Préparer le retour', 'Confirmer le transfert du 6 janvier à 01:45 et la nuit du 5 au 6 avec l\'hôtel.'],
    ['2027-01-05', '2027-01-05', 'Dernier jour', 'Enregistrement en ligne à 04:55. Chambre à libérer à midi. Départ de l\'hôtel cette nuit à 01:45.'],
    ['2027-01-06', '2027-01-06', 'Retour', 'Vol à 04:55, correspondance de 7 h à Istanbul, arrivée à Marseille à 17:15.']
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
    ['2026-12-26', 'Arrivée et repos', 'Arrivée vers 5h, sieste, piscine. Pas d\'activité ce jour-là.', ''],
    ['2026-12-27', 'Plage et récif de l\'hôtel', 'Premier masque-tuba depuis la plage.', 'Crème solaire, t-shirt anti-UV, chaussures d\'eau, sucre pour Sienna.'],
    ['2026-12-28', 'Ras Mohammed en bateau', 'Parc national, la plus belle sortie snorkeling. Journée entière, départ vers 8h, retour vers 16h.', 'Serviettes, coupe-vent, pochette froide pour l\'insuline, copies des passeports, petits billets pour l\'équipage.'],
    ['2026-12-29', 'Journée à l\'hôtel', 'Récupérer après la grosse sortie en mer.', ''],
    ['2026-12-30', 'Désert au coucher du soleil', 'Quad ou buggy, puis dîner bédouin. Le quad seul est souvent réservé aux 16 ans et plus : Aron et Sienna en passager ou en buggy avec un parent.', 'Foulard et lunettes contre le sable, pull (il fait frais le soir).'],
    ['2026-12-31', 'Réveillon', 'Repos dans la journée. Dîner de gala obligatoire à l\'hôtel le soir.', ''],
    ['2027-01-01', 'Journée libre', 'Piscine, plage, jeux.', ''],
    ['2027-01-02', 'Soirée à Naama Bay ou au Vieux Marché', 'Balade, boutiques, souvenirs. Négocier les prix.', 'Petites coupures en livres.'],
    ['2027-01-03', 'Bateau vers Tiran ou White Island', 'Snorkeling. Pour ceux qui ne veulent pas nager : bateau à fond de verre ou semi-sous-marin.', ''],
    ['2027-01-04', 'Journée libre', 'Dernières courses. Confirmer le transfert du 6 janvier à 01:45.', ''],
    ['2027-01-05', 'Départ de la chambre à midi', 'Enregistrement en ligne du retour à 04:55. Nuit du 5 au 6 à régler avec l\'hôtel.', '']
  ].map(function(a, i){ return {id: 'a' + i, date: a[0], titre: a[1], texte: a[2], emporter: a[3]}; });
  var AKEY = 'egypte2026-activites', acts = ACT_DEF, actListe = document.querySelector('#act-liste'), actTools = document.querySelector('#act-tools'), actMsg = document.querySelector('#act-msg');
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
  window.addEventListener('prive-activites', function(ev){ var d = ev.detail || {}; if(d.liste && !editId){ acts = d.liste; try { localStorage.setItem(AKEY, JSON.stringify(acts)); } catch(e){} renderActs(); rappels(); } });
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
