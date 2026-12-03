// Fiche « Je cherche mon enfant » pour les parents (FR, EN, arabe égyptien).
// Prénoms, âges et téléphones viennent de l'espace privé (champ "fiche"), comme pour « Je suis perdu ».
(function(){
  var PARENTS = ['vincent.ferrand@gmail.com', 'myriamferrand13@gmail.com'];
  var btn = document.querySelector('#sos-parent'), tab = document.querySelector('#tab-cherche');
  var who = document.querySelector('#cherche-qui'), langs = document.querySelector('#cherche-langues');
  var card = document.querySelector('#cherche-carte'), msg = document.querySelector('#cherche-msg'), ov = document.querySelector('#cherche');
  var state = { fiche: null, moi: '', qui: 'tous', lang: 'ar' };
  try { var st = JSON.parse(localStorage.getItem('egypte2026-fiche') || 'null'); if(st){ state.fiche = st.fiche; state.moi = st.moi || ''; } } catch(e){}

  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  var tel = function(t){ return '<span class="tel" dir="ltr">' + esc(t) + '</span>'; };

  // Signalement physique, par enfant et par langue
  var DESC = {
    aron: { fr: 'porte des lunettes, a les cheveux un peu frisés et est d\'origine européenne.',
            en: 'wears glasses, has slightly curly hair, looks European.',
            ar: 'لابس نضارة، وشعره مجعّد شوية، وشكله أوروبي.' },
    sienna: { fr: 'a les cheveux très longs et est d\'origine européenne.',
              en: 'has very long hair, looks European.',
              ar: 'شعرها طويل جدًا، وشكلها أوروبية.' }
  };
  var T = {
    fr: { dir:'ltr', dp:' :',
      titre: function(g){ return g === 'tous' ? 'Je cherche mes enfants' : g === 'f' ? 'Je cherche ma fille' : 'Je cherche mon fils'; },
      enfant: function(e, d){ var f = e.genre === 'f'; return '<b>' + esc(e.prenom) + '</b>, ' + esc(e.age) + ' ans. ' + (f ? 'Elle ' : 'Il ') + (d || ''); },
      appel: function(g){ var o = g === 'tous' ? 'les' : g === 'f' ? 'la' : 'le'; return 'Si vous ' + o + ' voyez, gardez-' + o + ' avec vous et appelez-moi tout de suite :'; },
      papa: 'Papa', maman: 'Maman', hotel: 'Notre hôtel',
      diabete: 'Attention : elle est diabétique.', police: 'Police touristique : 126', merci: 'Merci beaucoup !' },
    en: { dir:'ltr', dp:':',
      titre: function(g){ return g === 'tous' ? 'I am looking for my children' : g === 'f' ? 'I am looking for my daughter' : 'I am looking for my son'; },
      enfant: function(e, d){ var f = e.genre === 'f'; return '<b>' + esc(e.prenom) + '</b>, ' + esc(e.age) + ' years old. ' + (f ? 'She ' : 'He ') + (d || ''); },
      appel: function(g){ var o = g === 'tous' ? 'them' : g === 'f' ? 'her' : 'him'; return 'If you see ' + o + ', please keep ' + o + ' with you and call me right away:'; },
      papa: 'Father', maman: 'Mother', hotel: 'Our hotel',
      diabete: 'Important: she has diabetes.', police: 'Tourist police: 126', merci: 'Thank you very much!' },
    ar: { dir:'rtl', dp:':',
      titre: function(g){ return g === 'tous' ? 'بدوّر على ولادي' : g === 'f' ? 'بدوّر على بنتي' : 'بدوّر على ابني'; },
      enfant: function(e, d){ var f = e.genre === 'f'; return (f ? 'اسمها ' : 'اسمه ') + '<b>' + esc(e.prenom_ar || e.prenom) + '</b>، ' + (f ? 'عندها ' : 'عنده ') + esc(e.age) + ' ' + (Number(e.age) > 10 ? 'سنة' : 'سنين') + '. ' + (d || ''); },
      appel: function(g){ return g === 'tous' ? 'لو شفتهم، من فضلك خلّيهم معاك وكلّمني على طول:' : g === 'f' ? 'لو شفتها، من فضلك خلّيها معاك وكلّمني على طول:' : 'لو شفته، من فضلك خلّيه معاك وكلّمني على طول:'; },
      papa: 'الأب', maman: 'الأم', hotel: 'الفندق بتاعنا',
      diabete: 'مهم: هي عندها سكر.', police: 'شرطة السياحة: 126', merci: 'شكرًا جدًا!' }
  };

  var estParent = function(){ return PARENTS.indexOf(state.moi) >= 0; };
  function show(){ var on = estParent(); btn.hidden = !on; if(tab) tab.hidden = !on; }

  function render(){
    show();
    langs.querySelectorAll('[data-lang]').forEach(function(b){ var on = b.dataset.lang === state.lang; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    var f = state.fiche;
    if(!f || !f.enfants){ who.innerHTML = ''; card.innerHTML = ''; msg.textContent = state.moi ? 'Connecté, mais les informations de la fiche (téléphones, hôtel) n\'ont pas encore été enregistrées. Un parent doit les coller dans Espace privé > Importer des données (JSON).' : 'La fiche apparaît après une première connexion dans l\'Espace privé, sur ce téléphone.'; return; }
    msg.textContent = '';
    var ids = Object.keys(f.enfants);
    if(state.qui !== 'tous' && !f.enfants[state.qui]) state.qui = 'tous';
    who.innerHTML = ids.concat(['tous']).map(function(id){
      var l = id === 'tous' ? 'Les deux' : esc(f.enfants[id].prenom);
      return '<button type="button" class="chip' + (id === state.qui ? ' on' : '') + '" data-qui="' + id + '" aria-pressed="' + (id === state.qui) + '">' + l + '</button>'; }).join('');
    var t = T[state.lang], ar = state.lang === 'ar', p = f.papa || {}, m = f.maman || {}, h = f.hotel || {};
    var liste = state.qui === 'tous' ? ids : [state.qui];
    var g = state.qui === 'tous' ? 'tous' : (f.enfants[state.qui].genre === 'f' ? 'f' : 'm');
    var nomP = function(x){ return x.prenom ? ' (' + esc(ar && x.prenom_ar ? x.prenom_ar : x.prenom) + ')' : ''; };
    var diab = liste.some(function(id){ return f.enfants[id].diabete; });
    card.innerHTML = '<div class="fiche" dir="' + t.dir + '" lang="' + state.lang + '">' +
      '<h3 class="fiche-titre">' + t.titre(g) + '</h3>' +
      liste.map(function(id){ var e = f.enfants[id], d = DESC[id] && DESC[id][state.lang]; return '<p class="fiche-enfant">' + t.enfant(e, d) + '</p>'; }).join('') +
      (diab ? '<p class="fiche-sante">' + t.diabete + '</p>' : '') +
      '<p>' + t.appel(g) + '</p>' +
      '<ul class="fiche-tels">' +
        (p.tel ? '<li><b>' + t.papa + nomP(p) + '</b> ' + tel(p.tel) + '</li>' : '') +
        (m.tel ? '<li><b>' + t.maman + nomP(m) + '</b> ' + tel(m.tel) + '</li>' : '') +
      '</ul>' +
      (h.nom ? '<p><b>' + t.hotel + t.dp + '</b> ' + esc(h.nom) + '</p>' : '') +
      '<p class="fiche-urg">' + t.police + '</p>' +
      '<p class="fiche-merci">' + t.merci + '</p></div>';
  }

  who.addEventListener('click', function(e){ var b = e.target.closest('[data-qui]'); if(!b) return; state.qui = b.dataset.qui; render(); });
  langs.addEventListener('click', function(e){ var b = e.target.closest('[data-lang]'); if(!b) return; state.lang = b.dataset.lang; render(); ov.querySelector('.ov-body').scrollTop = 0; });
  ov.addEventListener('ov-open', function(){ state.lang = 'ar'; render(); });
  window.addEventListener('prive-data', function(ev){
    var d = ev.detail || {}; state.moi = (d.email || '').toLowerCase();
    if(d.data && d.data.fiche) state.fiche = d.data.fiche;
    render();
  });
  render();
})();
