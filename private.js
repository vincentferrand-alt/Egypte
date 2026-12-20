// Espace privé : visible uniquement après connexion Google avec un compte autorisé.
// Les données sont dans Firestore (document voyage/prive), protégées par les règles de sécurité.
(function(){
  var cfg = window.FIREBASE_CONFIG;
  var box = document.querySelector('#prive-contenu');
  var status = document.querySelector('#prive-statut');
  var btnIn = document.querySelector('#btn-login');
  var btnOut = document.querySelector('#btn-logout');
  if(typeof firebase === 'undefined'){ status.textContent = "Connexion internet nécessaire pour ouvrir l'espace privé la première fois."; btnIn.hidden = true; return; }
  if(!cfg || !cfg.apiKey){ status.textContent = "L'espace privé n'est pas encore configuré."; btnIn.hidden = true; return; }

  firebase.initializeApp(cfg);
  var auth = firebase.auth(), db = firebase.firestore();
  try { db.enablePersistence({synchronizeTabs:true}).catch(function(){}); } catch(e){}
  var ref = db.collection('voyage').doc('prive');
  // Enregistrement d'un document par les autres modules (ex. activités), réservé aux parents par les règles
  window.EGYPTE_SAVE = function(id, obj){ return db.collection('voyage').doc(id).set(obj); };

  var PARENTS = ['vincent.ferrand@gmail.com', 'myriamferrand13@gmail.com'];
  var editable = false;
  var FIELDS = [
    ['Réservations', [['vol_code','Code de réservation Turkish Airlines'],['vol_billets','Numéros de billets'],['vol_sieges','Sièges'],['hotel_conf','N° de confirmation de l\'hôtel'],['hotel_lien','Lien de gestion de la réservation hôtel']]],
    ['Contacts', [['hotel_tel','Téléphone de l\'hôtel'],['hotel_mail','E-mail de l\'hôtel'],['transfert','Transfert aéroport (contact, heure)'],['assurance','Assurance : contrat et numéro d\'assistance'],['urgence','Contacts d\'urgence en France']]],
    ['Papiers', [['passeports','Passeports (n° et date d\'expiration)'],['notes','Notes libres']]]
  ];
  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };

  function render(data){
    var h = '';
    FIELDS.forEach(function(g){
      h += '<h3>' + g[0] + '</h3><div class="grid2">';
      g[1].forEach(function(f){
        var v = data[f[0]] || '';
        h += '<div class="item info pv"><label for="pv-' + f[0] + '"><b>' + f[1] + '</b></label>' +
             '<textarea id="pv-' + f[0] + '" data-f="' + f[0] + '" rows="' + (v.split('\n').length > 2 ? 4 : 2) + '"' + (editable ? '' : ' readonly') + '>' + esc(v) + '</textarea></div>';
      });
      h += '</div>';
    });
    if(!editable){ box.innerHTML = h + '<p class="sub">Lecture seule.</p>'; return; }
    h += '<div class="pv-actions"><button class="btn" id="pv-save" type="button">Enregistrer</button><span id="pv-msg" class="sub" aria-live="polite"></span></div>';
    h += '<details class="pv-import"><summary>Importer des données (JSON)</summary><textarea id="pv-json" rows="5" placeholder=\'{"vol_code":"…"}\'></textarea><button class="btn ghost" id="pv-import" type="button">Importer</button></details>';
    h += ficheForm(data.fiche);
    box.innerHTML = h;
    box.querySelector('#pv-save').addEventListener('click', save);
    box.querySelector('#fi-save').addEventListener('click', function(){ saveFiche(data.fiche); });
    box.querySelector('#pv-import').addEventListener('click', function(){
      var msg = box.querySelector('#pv-msg');
      try { var obj = JSON.parse(box.querySelector('#pv-json').value); }
      catch(e){ msg.textContent = 'Le texte collé n\'est pas un JSON valide.'; return; }
      ref.set(obj, {merge:true}).then(function(){ msg.textContent = 'Données importées.'; box.querySelector('#pv-json').value=''; }).catch(err);
    });
  }
  function save(){
    var d = {}; box.querySelectorAll('textarea[data-f]').forEach(function(t){ d[t.dataset.f] = t.value; });
    d.maj = new Date().toISOString();
    var msg = box.querySelector('#pv-msg'); msg.textContent = 'Enregistrement…';
    ref.set(d, {merge:true}).then(function(){ msg.textContent = 'Enregistré.'; }).catch(err);
  }
  function err(e){
    var msg = box.querySelector('#pv-msg') || status;
    msg.textContent = e && e.code === 'permission-denied' ? 'Ce compte n\'est pas autorisé.' : 'Erreur : ' + (e && e.message || e);
  }


  // ---- Fiches « Je suis perdu » / « Je cherche » : formulaire simple pour les parents ----
  var DEF = { papa: {prenom:'Vincent', prenom_ar:'فانسان', tel:''}, maman: {prenom:'Myriam', prenom_ar:'مريم', tel:''},
    hotel: {nom:'Sunrise Diamond Beach Resort', adresse:'1 Ritz Carlton Road, Off El Fanar St., Om El Sid, Sharm El Sheikh, Egypt', adresse_ar:'صن رايز دايموند بيتش ريزورت، ١ طريق ريتز كارلتون، شارع الفنار، أم السيد، شرم الشيخ', tel:'', chambre:''},
    enfants: { aron: {prenom:'Aron', prenom_ar:'آرون', nom:'', nom_ar:'', age:14, genre:'m', diabete:false, email:'ferrand.aron@gmail.com'},
               sienna: {prenom:'Sienna', prenom_ar:'سيينا', nom:'', nom_ar:'', age:10, genre:'f', diabete:false, email:'ferrandsienna@gmail.com'} } };
  function fusion(a, b){ var o = JSON.parse(JSON.stringify(a)); if(b) Object.keys(b).forEach(function(k){ o[k] = (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && o[k] && typeof o[k] === 'object') ? fusion(o[k], b[k]) : b[k]; }); return o; }
  function ficheForm(cur){
    var f = fusion(DEF, cur), champ = function(path, label, val, type){
      return '<label class="fi"><span>' + label + '</span><input data-fi="' + path + '" type="' + (type || 'text') + '" value="' + esc(val) + '"' + (type === 'tel' ? ' inputmode="tel"' : '') + '></label>'; };
    var h = '<details class="pv-import fi-box"' + (cur ? '' : ' open') + '><summary>Fiches « Je suis perdu » et « Je cherche » : téléphones, hôtel, chambre</summary>';
    h += '<div class="fi-grid">' + champ('papa.prenom','Prénom du papa',f.papa.prenom) + champ('papa.tel','Téléphone du papa',f.papa.tel,'tel') +
      champ('maman.prenom','Prénom de la maman',f.maman.prenom) + champ('maman.tel','Téléphone de la maman',f.maman.tel,'tel') +
      champ('hotel.nom','Hôtel',f.hotel.nom) + champ('hotel.tel','Téléphone de l\'hôtel',f.hotel.tel,'tel') +
      champ('hotel.adresse','Adresse de l\'hôtel',f.hotel.adresse) + champ('hotel.chambre','Numéro de chambre',f.hotel.chambre) + '</div>';
    Object.keys(f.enfants).forEach(function(id){ var e = f.enfants[id];
      h += '<div class="fi-grid fi-enf"><b>' + esc(e.prenom || id) + '</b>' + champ('enfants.' + id + '.prenom','Prénom',e.prenom) + champ('enfants.' + id + '.nom','Nom de famille',e.nom) +
        champ('enfants.' + id + '.age','Âge',e.age,'number') +
        '<label class="fi fi-chk"><input data-fi="enfants.' + id + '.diabete" type="checkbox"' + (e.diabete ? ' checked' : '') + '> <span>Diabétique</span></label></div>'; });
    h += '<div class="pv-actions"><button class="btn" id="fi-save" type="button">Enregistrer les fiches</button><span id="fi-msg" class="sub" aria-live="polite"></span></div></details>';
    return h;
  }
  function saveFiche(cur){
    var f = fusion(DEF, cur), msg = box.querySelector('#fi-msg');
    box.querySelectorAll('[data-fi]').forEach(function(i){
      var k = i.dataset.fi.split('.'), o = f; for(var n = 0; n < k.length - 1; n++) o = o[k[n]];
      var last = k[k.length - 1];
      o[last] = i.type === 'checkbox' ? i.checked : i.type === 'number' ? (parseInt(i.value, 10) || '') : i.value.trim();
    });
    msg.textContent = 'Enregistrement…';
    ref.set({fiche: f}, {merge: true}).then(function(){ msg.textContent = 'Fiches enregistrées.'; }).catch(err);
  }

  // ---- Dépenses (documents voyage/dep-*) ----
  var depBox = document.querySelector('#prive-dep'), depListe = document.querySelector('#dep-liste'), depTot = document.querySelector('#dep-tot'), depAdd = document.querySelector('#dep-add');
  var deps = {};
  function tauxEur(dev){ var t = {}; try { t = JSON.parse(localStorage.getItem('egypte2026-taux') || '{}') || {}; } catch(e){}
    if(dev === 'EUR') return 1; if(dev === 'USD') return 1 / (t.usd || 1.16); return 1 / (t.taux || 56); }
  var eur = function(n){ return n.toLocaleString('fr-FR', {style:'currency', currency:'EUR'}); };
  function renderDeps(){
    var ids = Object.keys(deps).sort(function(a, b){ return b < a ? -1 : 1; }), tot = 0, par = {};
    ids.forEach(function(id){ var d = deps[id], v = (Number(d.montant) || 0) * tauxEur(d.devise); tot += v; par[d.qui || '?'] = (par[d.qui || '?'] || 0) + v; });
    depTot.innerHTML = '<b>Total : ' + eur(tot) + '</b>' + Object.keys(par).map(function(q){ return ' <span class="sub">· ' + esc(q) + ' ' + eur(par[q]) + '</span>'; }).join('');
    depListe.innerHTML = ids.length ? '<ul class="dep-l">' + ids.map(function(id){ var d = deps[id];
      return '<li><span>' + esc(d.libelle) + '<small> · ' + esc(d.qui || '') + ' · ' + new Date(d.date).toLocaleDateString('fr-FR', {day:'numeric', month:'short'}) + '</small></span><span class="dep-m">' +
        Number(d.montant).toLocaleString('fr-FR') + ' ' + esc(d.devise) + (d.devise !== 'EUR' ? '<small> ≈ ' + eur(d.montant * tauxEur(d.devise)) + '</small>' : '') + '</span>' +
        (editable ? '<button class="del" type="button" data-dep="' + id + '" aria-label="Supprimer">✕</button>' : '') + '</li>'; }).join('') + '</ul>' : '<p class="sub">Aucune dépense.</p>';
  }
  depListe.addEventListener('click', function(e){ var b = e.target.closest('[data-dep]'); if(!b) return;
    if(b.dataset.confirm !== '1'){ b.dataset.confirm = '1'; b.textContent = 'Sûr ?'; setTimeout(function(){ b.dataset.confirm = ''; b.textContent = '✕'; }, 4000); return; }
    db.collection('voyage').doc(b.dataset.dep).delete(); });
  depAdd.addEventListener('submit', function(e){ e.preventDefault();
    var m = parseFloat(String(document.querySelector('#dep-mt').value).replace(/\s/g, '').replace(',', '.')), msg = document.querySelector('#dep-msg');
    if(!(m > 0)){ msg.textContent = 'Montant invalide.'; return; }
    var u = auth.currentUser, qui = u && u.email === PARENTS[1] ? 'Myriam' : 'Vincent';
    db.collection('voyage').doc('dep-' + Date.now()).set({libelle: document.querySelector('#dep-lib').value.trim(), montant: m, devise: document.querySelector('#dep-dev').value, qui: qui, date: new Date().toISOString()})
      .then(function(){ msg.textContent = 'Ajouté.'; depAdd.reset(); }).catch(function(e){ msg.textContent = 'Erreur : ' + e.message; });
  });

  // ---- Galerie de photos (une photo par document voyage/photo-*, image réduite en JPEG) ----
  var phBox = document.querySelector('#prive-photos'), phGrid = document.querySelector('#ph-grid');
  var phAdd = document.querySelector('#ph-add'), phMsg = document.querySelector('#ph-msg');
  var view = document.querySelector('#ph-view'), big = document.querySelector('#ph-big'), cap = document.querySelector('#ph-cap');
  var photos = {}, unsubPh = null;
  // Un « document » = une ou plusieurs photos (ex. recto + verso) partageant le même champ groupe.
  var vue = {ids: [], i: 0};
  function groupes(){
    var g = {};
    Object.keys(photos).forEach(function(id){ var k = photos[id].groupe || id; (g[k] = g[k] || []).push(id); });
    Object.keys(g).forEach(function(k){ g[k].sort(function(a, b){ return (photos[a].ordre || 0) - (photos[b].ordre || 0) || (a < b ? -1 : 1); }); });
    return g;
  }
  function montrer(){ var id = vue.ids[vue.i], p = photos[id]; if(!p) return;
    big.src = p.img; big.alt = p.titre + (p.face ? ' ' + p.face : '');
    cap.textContent = p.titre + (vue.ids.length > 1 ? ' · ' + (p.face || ('Photo ' + (vue.i + 1))) + ' (' + (vue.i + 1) + '/' + vue.ids.length + ')' : '');
    view.querySelectorAll('.ph-nav').forEach(function(b){ b.hidden = vue.ids.length < 2; }); }
  function showBig(ids){ vue = {ids: ids, i: 0}; montrer(); view.hidden = false;
    try { if(view.requestFullscreen) view.requestFullscreen().catch(function(){}); } catch(e){} }
  function closeBig(){ view.hidden = true; big.src = ''; try { if(document.fullscreenElement) document.exitFullscreen(); } catch(e){} }
  function suiv(d){ if(vue.ids.length < 2) return; vue.i = (vue.i + d + vue.ids.length) % vue.ids.length; montrer(); }
  document.querySelector('#ph-close').addEventListener('click', closeBig);
  document.querySelector('#ph-prev').addEventListener('click', function(){ suiv(-1); });
  document.querySelector('#ph-next').addEventListener('click', function(){ suiv(1); });
  big.addEventListener('click', function(){ suiv(1); });
  var tx = null;
  view.addEventListener('touchstart', function(e){ tx = e.touches[0].clientX; }, {passive: true});
  view.addEventListener('touchend', function(e){ if(tx == null) return; var dx = e.changedTouches[0].clientX - tx; if(Math.abs(dx) > 50) suiv(dx < 0 ? 1 : -1); tx = null; });
  document.addEventListener('keydown', function(e){ if(view.hidden) return; if(e.key === 'Escape') closeBig(); if(e.key === 'ArrowRight') suiv(1); if(e.key === 'ArrowLeft') suiv(-1); });
  var CATS = [['passeport','Passeports'],['cni','Cartes d\'identité'],['avion','Documents d\'avion'],['sienna','Sienna : santé et diabète'],['plongee','Plongée'],['activite','Activités'],['divers','Captures diverses']];
  function card(k, ids){ var p = photos[ids[0]], n = ids.length;
    return '<div class="ph item"><button class="open" type="button" data-grp="' + esc(k) + '" aria-label="Agrandir ' + esc(p.titre) + '"><img src="' + p.img + '" alt="">' +
      (n > 1 ? '<span class="ph-n">' + n + ' photos</span>' : '') + '</button>' +
      '<div class="cap"><span>' + esc(p.titre) + '</span>' + (editable ? '<button class="del" type="button" data-del="' + esc(k) + '">Supprimer</button>' : '') + '</div></div>'; }
  var grp = {};
  function renderPhotos(){
    var known = CATS.map(function(c){ return c[0]; });
    grp = groupes();
    phGrid.innerHTML = CATS.map(function(c){
      var ks = Object.keys(grp).filter(function(k){ var cat = photos[grp[k][0]].cat; return c[0] === 'divers' ? (cat === 'divers' || known.indexOf(cat) < 0) : cat === c[0]; })
        .sort(function(a,b){ return (photos[grp[a][0]].titre||'').localeCompare(photos[grp[b][0]].titre||'', 'fr'); });
      return '<section class="ph-bloc" aria-label="' + c[1] + '"><h4>' + c[1] + '<span>' + ks.length + ' document' + (ks.length > 1 ? 's' : '') + '</span></h4>' +
        (ks.length ? '<div class="ph-grid">' + ks.map(function(k){ return card(k, grp[k]); }).join('') + '</div>' : '<p class="sub">Aucune photo.</p>') + '</section>';
    }).join('');
  }
  phGrid.addEventListener('click', function(e){
    var o = e.target.closest('[data-grp]'); if(o){ if(grp[o.dataset.grp]) showBig(grp[o.dataset.grp]); return; }
    var d = e.target.closest('[data-del]'); if(!d) return;
    if(d.dataset.confirm !== '1'){ d.dataset.confirm = '1'; d.textContent = 'Confirmer ?'; setTimeout(function(){ d.dataset.confirm=''; d.textContent='Supprimer'; }, 4000); return; }
    (grp[d.dataset.del] || []).forEach(function(id){ db.collection('voyage').doc(id).delete().catch(function(e){ phMsg.textContent = 'Erreur : ' + e.message; }); });
  });
  // Réduit une image (canvas) en JPEG de moins de ~900 Ko (limite d'un document Firestore)
  function compresser(c){
    var q = 0.8, url = c.toDataURL('image/jpeg', q);
    while(url.length > 900000 && q > 0.3){ q -= 0.1; url = c.toDataURL('image/jpeg', q); }
    return url.length > 900000 ? null : url;
  }
  function blanc(c){ var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); return x; }
  function shrink(file, cb){
    var fr = new FileReader();
    fr.onload = function(){ var im = new Image(); im.onload = function(){
      var max = 1600, w = im.width, h = im.height, k = Math.min(1, max / Math.max(w, h));
      var c = document.createElement('canvas'); c.width = Math.round(w*k); c.height = Math.round(h*k);
      blanc(c).drawImage(im, 0, 0, c.width, c.height);
      cb(compresser(c));
    }; im.onerror = function(){ cb(null); }; im.src = fr.result; };
    fr.readAsDataURL(file);
  }
  // PDF : chaque page devient une image (pdf.js chargé seulement au besoin)
  var pdfjsPret = null;
  function chargerPdfjs(){
    if(pdfjsPret) return pdfjsPret;
    pdfjsPret = new Promise(function(ok, ko){
      if(window.pdfjsLib) return ok(window.pdfjsLib);
      var sc = document.createElement('script'); sc.src = 'vendor/pdfjs/pdf.min.js';
      sc.onload = function(){ window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.js'; ok(window.pdfjsLib); };
      sc.onerror = function(){ pdfjsPret = null; ko(new Error('Lecteur PDF indisponible (connexion internet nécessaire).')); };
      document.head.appendChild(sc);
    });
    return pdfjsPret;
  }
  function pagesPdf(file, maxPages){
    return chargerPdfjs().then(function(lib){ return file.arrayBuffer().then(function(buf){ return lib.getDocument({data: buf}).promise; }); })
      .then(function(pdf){
        var n = Math.min(pdf.numPages, maxPages), out = [], chaine = Promise.resolve();
        for(var i = 1; i <= n; i++){ (function(i){ chaine = chaine.then(function(){ return pdf.getPage(i).then(function(pg){
          var v0 = pg.getViewport({scale: 1}), k = 1600 / Math.max(v0.width, v0.height), v = pg.getViewport({scale: k});
          var c = document.createElement('canvas'); c.width = Math.round(v.width); c.height = Math.round(v.height);
          return pg.render({canvasContext: blanc(c), viewport: v}).promise.then(function(){ out.push(compresser(c)); });
        }); }); })(i); }
        return chaine.then(function(){ return {pages: out, total: pdf.numPages}; });
      });
  }
  function imageVersUrl(f){ return new Promise(function(ok){ shrink(f, ok); }); }
  var MAXP = 10;
  document.querySelector('#ph-file').addEventListener('change', function(e){
    var files = Array.prototype.slice.call(e.target.files || []); e.target.value = ''; if(!files.length) return;
    var t = document.querySelector('#ph-titre').value.trim() || files[0].name.replace(/\.[^.]+$/, '');
    var cat = document.querySelector('#ph-cat').value, base = Date.now(), groupe = 'g' + base, coupe = false;
    phMsg.textContent = 'Préparation…';
    // Chaque fichier donne une ou plusieurs images, dans l'ordre choisi
    var etapes = files.map(function(f){
      var pdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
      return pdf ? pagesPdf(f, MAXP).then(function(r){ if(r.total > MAXP) coupe = true; return r.pages; })
                 : imageVersUrl(f).then(function(u){ return [u]; });
    });
    Promise.all(etapes).then(function(listes){
      var urls = [].concat.apply([], listes);
      if(urls.some(function(u){ return !u; })) throw new Error('Une page ou une image est illisible ou trop lourde.');
      if(urls.length > MAXP){ urls = urls.slice(0, MAXP); coupe = true; }
      var faces = urls.length === 2 && files.length === 2 ? ['Recto', 'Verso'] : urls.map(function(u, i){ return 'Page ' + (i + 1); });
      phMsg.textContent = 'Envoi de ' + urls.length + ' image' + (urls.length > 1 ? 's' : '') + '…';
      return Promise.all(urls.map(function(u, i){
        var doc = {titre: t, cat: cat, img: u, ajout: new Date().toISOString(), groupe: groupe, ordre: i};
        if(urls.length > 1) doc.face = faces[i];
        return db.collection('voyage').doc('photo-' + base + '-' + i).set(doc);
      })).then(function(){
        phMsg.textContent = (urls.length > 1 ? urls.length + ' pages ajoutées dans « ' + t + ' ».' : 'Document ajouté.') + (coupe ? ' Seules les ' + MAXP + ' premières pages ont été gardées.' : '');
        document.querySelector('#ph-titre').value = '';
      });
    }).catch(function(e){ phMsg.textContent = e && e.code === 'permission-denied' ? 'Seuls les parents peuvent ajouter des documents.' : 'Erreur : ' + (e && e.message || e); });
  });
  function startPhotos(){
    phBox.hidden = false; phAdd.hidden = !editable; depBox.hidden = !editable; depAdd.hidden = !editable;
    unsubPh = db.collection('voyage').onSnapshot(function(qs){
      photos = {}; deps = {}; qs.forEach(function(d){ if(d.id.indexOf('photo-') === 0) photos[d.id] = d.data(); else if(d.id.indexOf('dep-') === 0) deps[d.id] = d.data(); else if(d.id === 'activites') window.dispatchEvent(new CustomEvent('prive-activites', {detail: d.data()})); }); renderPhotos(); renderDeps();
    }, function(){ phBox.hidden = true; depBox.hidden = true; });
  }
  function stopPhotos(){ if(unsubPh){ unsubPh(); unsubPh = null; } phBox.hidden = true; phGrid.innerHTML = ''; photos = {}; depBox.hidden = true; deps = {}; }

  var unsub = null;
  auth.onAuthStateChanged(function(u){
    if(unsub){ unsub(); unsub = null; }
    stopPhotos();
    if(!u){ status.textContent = 'Connectez-vous avec un compte Google autorisé pour voir les codes et numéros.'; btnIn.hidden = false; btnOut.hidden = true; box.innerHTML = ''; return; }
    editable = PARENTS.indexOf((u.email || '').toLowerCase()) >= 0;
    status.textContent = 'Connecté : ' + u.email; btnIn.hidden = true; btnOut.hidden = false;
    startPhotos();
    var first = true;
    unsub = ref.onSnapshot(function(s){
      var data = s.exists ? s.data() : {};
      try { window.dispatchEvent(new CustomEvent('prive-data', {detail: {data: data, email: u.email}})); } catch(e){}
      if(first || !box.contains(document.activeElement)){ render(data); first = false; }
    }, function(e){ box.innerHTML = ''; status.textContent = e.code === 'permission-denied' ? 'Le compte ' + u.email + ' n\'est pas autorisé.' : 'Erreur : ' + e.message; });
  });
  btnIn.addEventListener('click', function(){
    var p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({prompt:'select_account'});
    auth.signInWithPopup(p).catch(function(e){
      if(e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment'){ auth.signInWithRedirect(p); }
      else if(e.code !== 'auth/popup-closed-by-user'){ status.textContent = 'Connexion impossible : ' + e.message; }
    });
  });
  btnOut.addEventListener('click', function(){ auth.signOut(); });
})();
