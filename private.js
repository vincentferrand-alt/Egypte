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
    box.innerHTML = h;
    box.querySelector('#pv-save').addEventListener('click', save);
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

  var unsub = null;
  auth.onAuthStateChanged(function(u){
    if(unsub){ unsub(); unsub = null; }
    if(!u){ status.textContent = 'Connectez-vous avec un compte Google autorisé pour voir les codes et numéros.'; btnIn.hidden = false; btnOut.hidden = true; box.innerHTML = ''; return; }
    editable = PARENTS.indexOf((u.email || '').toLowerCase()) >= 0;
    status.textContent = 'Connecté : ' + u.email; btnIn.hidden = true; btnOut.hidden = false;
    var first = true;
    unsub = ref.onSnapshot(function(s){
      if(first || !box.contains(document.activeElement)){ render(s.exists ? s.data() : {}); first = false; }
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
