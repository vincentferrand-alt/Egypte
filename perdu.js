// Fiches « Je suis perdu » : le texte est ici, les données personnelles viennent de l'espace privé (Firestore, champ "fiche").
// Une copie est gardée sur l'appareil pour que la fiche s'affiche même sans réseau.
(function(){
  var KEY = 'egypte2026-fiche';
    var who = document.querySelector('#perdu-qui'), langs = document.querySelector('#perdu-langues');
  var card = document.querySelector('#perdu-carte'), msg = document.querySelector('#perdu-msg'), ov = document.querySelector('#perdu');
  var state = { fiche: null, enfant: null, moi: '', lang: 'ar' };
  try { var st = JSON.parse(localStorage.getItem(KEY) || 'null'); if(st){ state.fiche = st.fiche; state.enfant = st.enfant; state.moi = st.moi || ''; } } catch(e){}

  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  var tel = function(t){ return '<span class="tel" dir="ltr">' + esc(t) + '</span>'; };

  var T = {
    fr: { dir:'ltr', dp:' :', titre: function(f){ return f ? 'Je suis perdue' : 'Je suis perdu'; },
      intro: function(e){ return 'Je m\'appelle <b>' + esc(e.prenom) + ' ' + esc(e.nom) + '</b>. J\'ai <b>' + esc(e.age) + ' ans</b>. Je suis en vacances avec mes parents. S\'il vous plaît, appelez-les :'; },
      papa: 'Papa', maman: 'Maman', hotel: 'Notre hôtel', telHotel: 'Téléphone de l\'hôtel', chambre: 'Chambre',
      diabete: 'Je suis diabétique. Si je me sens mal, appelez tout de suite un médecin et mes parents.',
      urgences: 'Ambulance : 123 · Police touristique : 126', merci: 'Merci beaucoup !' },
    en: { dir:'ltr', dp:':', titre: function(){ return 'I am lost'; },
      intro: function(e){ return 'My name is <b>' + esc(e.prenom) + ' ' + esc(e.nom) + '</b>. I am <b>' + esc(e.age) + ' years old</b>. I am on holiday with my parents. Please call them:'; },
      papa: 'Dad', maman: 'Mum', hotel: 'Our hotel', telHotel: 'Hotel phone', chambre: 'Room',
      diabete: 'I have diabetes. If I feel unwell, please call a doctor and my parents right away.',
      urgences: 'Ambulance: 123 · Tourist police: 126', merci: 'Thank you very much!' },
    ar: { dir:'rtl', dp:':', titre: function(f){ return f ? 'أنا تايهة' : 'أنا تايه'; },
      intro: function(e){ return 'اسمي <b>' + esc(e.prenom_ar || e.prenom) + ' ' + esc(e.nom_ar || e.nom) + '</b>. عندي <b>' + esc(e.age) + ' ' + (Number(e.age) > 10 ? 'سنة' : 'سنين') + '</b>. أنا هنا في أجازة مع بابا وماما. من فضلك كلّمهم:'; },
      papa: 'بابا', maman: 'ماما', hotel: 'الفندق بتاعنا', telHotel: 'تليفون الفندق', chambre: 'رقم الأوضة',
      diabete: 'أنا عندي سكر. لو تعبت، من فضلك كلّم دكتور وكلّم بابا وماما على طول.',
      urgences: 'الإسعاف: 123 · شرطة السياحة: 126', merci: 'شكرًا جدًا!' }
  };

  function save(){ try { localStorage.setItem(KEY, JSON.stringify({fiche: state.fiche, enfant: state.enfant, moi: state.moi})); } catch(e){} }
  // L'enfant connecté sur ce téléphone (Aron ou Sienna), retenu même sans réseau
  function sonId(){ var f = state.fiche, r = null; if(!f || !f.enfants || !state.moi) return null;
    Object.keys(f.enfants).forEach(function(id){ if((f.enfants[id].email || '').toLowerCase() === state.moi) r = id; }); return r; }

  function render(){
    var f = state.fiche;
    langs.querySelectorAll('[data-lang]').forEach(function(b){ var on = b.dataset.lang === state.lang; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    if(!f || !f.enfants){ who.innerHTML = ''; card.innerHTML = '';
      msg.textContent = state.moi ? 'Connecté, mais les informations de la fiche (téléphones, hôtel) n\'ont pas encore été enregistrées. Un parent doit les coller dans Espace privé > Importer des données (JSON).' : 'La fiche apparaît après une première connexion dans l\'Espace privé, sur ce téléphone.'; return; }
    msg.textContent = '';
    var ids = Object.keys(f.enfants), mien = sonId();
    if(mien) state.enfant = mien;
    if(!state.enfant || !f.enfants[state.enfant]) state.enfant = ids[0];
    // Sur le téléphone d'un enfant, pas de choix du prénom : sa fiche s'affiche directement
    who.innerHTML = mien ? '' : ids.map(function(id){ var e = f.enfants[id];
      return '<button type="button" class="chip' + (id === state.enfant ? ' on' : '') + '" data-enfant="' + id + '" aria-pressed="' + (id === state.enfant) + '">' + esc(e.prenom) + '</button>'; }).join('');
    var e = f.enfants[state.enfant], t = T[state.lang], p = f.papa || {}, m = f.maman || {}, h = f.hotel || {};
    var ar = state.lang === 'ar', fille = e.genre === 'f';
    var nomP = function(x){ return x.prenom ? ' (' + esc(ar && x.prenom_ar ? x.prenom_ar : x.prenom) + ')' : ''; };
    var adresse = ar && h.adresse_ar ? h.adresse_ar : h.adresse;
    card.innerHTML = '<div class="fiche" dir="' + t.dir + '" lang="' + state.lang + '">' +
      '<h3 class="fiche-titre">' + t.titre(fille) + '</h3>' +
      '<p>' + t.intro(e) + '</p>' +
      '<ul class="fiche-tels">' +
        (p.tel ? '<li><b>' + t.papa + nomP(p) + '</b> ' + tel(p.tel) + '</li>' : '') +
        (m.tel ? '<li><b>' + t.maman + nomP(m) + '</b> ' + tel(m.tel) + '</li>' : '') +
      '</ul>' +
      (e.diabete ? '<p class="fiche-sante">' + t.diabete + '</p>' : '') +
      '<p><b>' + t.hotel + t.dp + '</b> ' + esc(h.nom) + (adresse ? '<br>' + esc(adresse) : '') + '</p>' +
      (h.tel ? '<p><b>' + t.telHotel + t.dp + '</b> ' + tel(h.tel) + '</p>' : '') +
      (h.chambre ? '<p><b>' + t.chambre + t.dp + '</b> ' + tel(h.chambre) + '</p>' : '') +
      '<p class="fiche-urg">' + t.urgences + '</p>' +
      '<p class="fiche-merci">' + t.merci + '</p></div>';
  }

  who.addEventListener('click', function(e){ var b = e.target.closest('[data-enfant]'); if(!b) return; state.enfant = b.dataset.enfant; save(); render(); });
  langs.addEventListener('click', function(e){ var b = e.target.closest('[data-lang]'); if(!b) return; state.lang = b.dataset.lang; render(); ov.querySelector('.ov-body').scrollTop = 0; });
  // À chaque ouverture : arabe par défaut, c'est la langue des adultes à qui la fiche sera montrée
  ov.addEventListener('ov-open', function(){ state.lang = 'ar'; render(); });

  // Données reçues de l'espace privé
  window.addEventListener('prive-data', function(ev){
    var d = ev.detail || {};
    state.moi = (d.email || '').toLowerCase();
    if(d.data && d.data.fiche) state.fiche = d.data.fiche;
    save(); render();
  });
  render();
})();
