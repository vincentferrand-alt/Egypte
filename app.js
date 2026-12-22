(function(){
  // Compte à rebours (départ 25/12/2026 18:20, heure de Paris)
  var dep = new Date('2026-12-25T18:20:00+01:00');
  var cd = document.querySelector('#countdown');
  function tick(){
    var d = Math.ceil((dep - new Date())/86400000);
    if(d > 0){ cd.querySelector('.cd-n').textContent = d; cd.querySelector('.cd-l').textContent = d > 1 ? 'jours avant le départ' : 'jour avant le départ'; }
    else { cd.querySelector('.cd-n').textContent = '✈'; cd.querySelector('.cd-l').textContent = 'Bon voyage !'; }
  }
  tick(); setInterval(tick, 3600000);

  // Cases à cocher mémorisées sur l'appareil
  var KEY = 'egypte2026-checks';
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch(e){}
  var boxes = document.querySelectorAll('input[type=checkbox][data-k]');
  function progress(){
    var todo = document.querySelectorAll('#checks input[data-k]');
    var n = 0; todo.forEach(function(b){ if(b.checked) n++; });
    document.querySelector('#todo-progress').textContent = n + ' sur ' + todo.length + ' fait' + (n > 1 ? 's' : '') + '.';
  }
  boxes.forEach(function(b){
    if(b.dataset.k in saved) b.checked = saved[b.dataset.k];
    b.addEventListener('change', function(){
      saved[b.dataset.k] = b.checked;
      try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch(e){}
      progress();
    });
  });
  progress();

  // Recherche (insensible aux accents et majuscules)
  var norm = function(s){ return s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase(); };
  var q = document.querySelector('#q'), count = document.querySelector('#qcount'), none = document.querySelector('#noresult');
  var items = Array.prototype.slice.call(document.querySelectorAll('main .item'));
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section'));
  items.forEach(function(el){ el._txt = norm(el.textContent); });
  function clearMarks(){ document.querySelectorAll('main mark').forEach(function(m){ m.replaceWith(document.createTextNode(m.textContent)); }); document.querySelector('main').normalize(); }
  function markIn(el, term){
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function(node){
      var t = norm(node.nodeValue), i = t.indexOf(term);
      if(i < 0) return;
      var r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + term.length);
      var m = document.createElement('mark'); r.surroundContents(m);
    });
  }
  function run(){
    clearMarks();
    var term = norm(q.value.trim());
    document.documentElement.classList.toggle('recherche', !!term);
    if(!term){ items.forEach(function(el){ el.classList.remove('hide'); }); sections.forEach(function(s){ s.classList.remove('hide'); s.querySelectorAll('h3').forEach(function(h){h.classList.remove('hide');}); }); count.textContent=''; none.hidden = true; return; }
    var hits = 0;
    items.forEach(function(el){ var ok = el._txt.indexOf(term) >= 0; el.classList.toggle('hide', !ok); if(ok){ hits++; markIn(el, term); } });
    sections.forEach(function(s){
      var any = s.querySelector('.item:not(.hide)');
      s.classList.toggle('hide', !any);
      s.querySelectorAll('.leg').forEach(function(l){ l.classList.toggle('hide', !l.querySelector('.item:not(.hide)')); });
    });
    count.textContent = hits + ' résultat' + (hits > 1 ? 's' : '');
    none.hidden = hits > 0;
  }
  q.addEventListener('input', run);
  document.addEventListener('keydown', function(e){ if(e.key === '/' && document.activeElement !== q){ e.preventDefault(); q.focus(); } if(e.key === 'Escape' && document.activeElement === q){ q.value=''; run(); } });

  // Application installée ? (écran d'accueil Android ou iPhone)
  var installee = (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: minimal-ui)').matches)) || navigator.standalone === true;
  if(installee){
    document.documentElement.classList.add('installee');
    var sApp = document.querySelector('#app'), tApp = document.querySelector('#tile-app');
    if(sApp) sApp.remove(); if(tApp) tApp.remove();
  }

  // Plein écran : seulement dans le navigateur. Dans l'appli installée, le bouton devient « Mettre à jour ».
  var fs = document.querySelector('#btn-fs'), majBtn = document.querySelector('#btn-maj');
  var de = document.documentElement;
  function fsLabel(){ var on = document.fullscreenElement || document.webkitFullscreenElement; fs.querySelector('.lbl').textContent = on ? 'Quitter le plein écran' : 'Plein écran'; fs.setAttribute('aria-label', on ? 'Quitter le plein écran' : 'Plein écran'); }
  // Sur téléphone ou tablette (écran tactile), on garde la barre Android : pas de bouton plein écran, mais « Mettre à jour »
  var tactile = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  if(installee || tactile || !(de.requestFullscreen || de.webkitRequestFullscreen)){ fs.hidden = true; majBtn.hidden = false; }
  document.addEventListener('fullscreenchange', fsLabel); document.addEventListener('webkitfullscreenchange', fsLabel);
  fs.addEventListener('click', function(){
    var on = document.fullscreenElement || document.webkitFullscreenElement;
    try {
      if(on){ (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
      else { var p = (de.requestFullscreen || de.webkitRequestFullscreen).call(de); if(p && p.catch) p.catch(function(){}); }
    } catch(e){}
  });

  // Mise à jour forcée : nouvelle version du service worker, cache vidé, rechargement
  var majMsg = document.querySelector('#maj-msg');
  function maj(){
    if(!navigator.onLine){ majMsg.textContent = 'Pas de réseau : réessaie avec Internet.'; alertMaj('Pas de réseau'); return; }
    majMsg.textContent = 'Recherche de la mise à jour…'; alertMaj('…');
    var fini = function(){ location.reload(); };
    var p = Promise.resolve();
    if('serviceWorker' in navigator){ p = navigator.serviceWorker.getRegistration().then(function(r){ return r ? r.update().catch(function(){}) : null; }); }
    p.then(function(){ return window.caches ? caches.keys().then(function(ks){ return Promise.all(ks.map(function(k){ return caches.delete(k); })); }) : null; })
     .then(fini, fini);
  }
  function alertMaj(t){ majBtn.querySelector('.lbl').textContent = t; }
  majBtn.addEventListener('click', maj);
  document.querySelector('#btn-maj2').addEventListener('click', maj);

  // Fenêtres « Je suis perdu » et convertisseur : s'ouvrent par un lien (#perdu, #change),
  // se ferment avec ✕ ou le bouton retour du téléphone. Pas de vrai plein écran : la barre Android reste.
  var ovs = Array.prototype.slice.call(document.querySelectorAll('.ov'));
  // Rubriques : une seule section affichée à la fois (#accueil par défaut). Les fenêtres (#perdu, #change…) se posent par-dessus.
  var pages = Array.prototype.slice.call(document.querySelectorAll('main > section'));
  var estPage = function(id){ return pages.some(function(p){ return p.id === id; }); };
  var estOv = function(id){ return ovs.some(function(o){ return o.id === id; }); };
  var pageActive = null;
  // Hauteur de l'en-tête, pour que la barre « ← Accueil » reste collée juste dessous
  function hTop(){ var t = document.querySelector('.top'); if(t) document.documentElement.style.setProperty('--top-h', t.offsetHeight + 'px'); }
  hTop(); window.addEventListener('resize', hTop);
  // L'en-tête est masqué (hauteur 0) tant que le site est verrouillé : on remesure quand il apparaît
  if(window.ResizeObserver && document.querySelector('.top')) new ResizeObserver(hTop).observe(document.querySelector('.top'));
  function montrerPage(id){
    if(!estPage(id)) id = 'accueil';
    if(id === pageActive) return;
    pageActive = id;
    pages.forEach(function(p){ p.classList.toggle('actif', p.id === id); });
    document.documentElement.classList.toggle('sur-accueil', id === 'accueil');
    window.scrollTo(0, 0);
  }
  function syncOv(){
    var id = location.hash.slice(1), any = false;
    ovs.forEach(function(o){ var on = o.id === id; if(on && o.hidden){ o.hidden = false; o.dispatchEvent(new Event('ov-open')); var b = o.querySelector('.ov-body'); if(b) b.scrollTop = 0; } else if(!on) o.hidden = true; any = any || on; });
    document.documentElement.classList.toggle('ov-ouvert', any);
    if(!estOv(id)) montrerPage(id || 'accueil'); else if(!pageActive) montrerPage('accueil');
  }
  function retourAccueil(){
    if(history.state && (history.state.ov || history.state.page)) history.back();
    else { history.replaceState(null, '', '#accueil'); syncOv(); }
  }
  ovs.forEach(function(o){ o.querySelector('[data-close]').addEventListener('click', retourAccueil); });
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if(!a) return;
    if(a.hasAttribute('data-retour')){ e.preventDefault(); retourAccueil(); return; }
    var id = a.getAttribute('href').slice(1);
    if(estOv(id) || (estPage(id) && id !== 'accueil')){
      e.preventDefault();
      // Recherche en cours : on l'efface pour afficher la rubrique normalement
      if(q.value){ q.value = ''; run(); }
      if(location.hash !== '#' + id){ history.pushState(estOv(id) ? {ov: id} : {page: id}, '', '#' + id); }
      syncOv();
    }
  });
  window.addEventListener('popstate', syncOv);
  window.addEventListener('hashchange', syncOv);
  document.addEventListener('DOMContentLoaded', function(){
    // Ouvert directement sur une rubrique ou une fenêtre : on garde l'accueil derrière pour que « retour » y ramène
    var id = location.hash.slice(1);
    if(estOv(id) || (estPage(id) && id !== 'accueil')){ history.replaceState(null, '', '#accueil'); history.pushState(estOv(id) ? {ov: id} : {page: id}, '', '#' + id); }
    syncOv();
  });

  // Lecture à voix haute des fiches (🔊 Lire) : voix de la langue affichée
  window.parler = function(texte, lang, fin){
    if(!window.speechSynthesis){ return false; }
    speechSynthesis.cancel();
    var v = speechSynthesis.getVoices(), pref = {fr: /^fr/i, en: /^en/i, ar: /^ar/i}[lang] || /^fr/i;
    var voix = (lang === 'ar' && v.filter(function(x){ return /^ar[-_]EG/i.test(x.lang); })[0]) || v.filter(function(x){ return pref.test(x.lang); })[0];
    var u = new SpeechSynthesisUtterance(texte); u.lang = voix ? voix.lang : ({fr:'fr-FR', en:'en-GB', ar:'ar-EG'}[lang] || 'fr-FR');
    if(voix) u.voice = voix; u.rate = 0.9; if(fin){ u.onend = fin; u.onerror = fin; }
    speechSynthesis.speak(u); return true;
  };
  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-lire]'); if(!b) return;
    if(b.classList.contains('on')){ speechSynthesis.cancel(); b.classList.remove('on'); b.textContent = '🔊 Lire'; return; }
    var f = document.querySelector(b.dataset.lire + ' .fiche'); if(!f) return;
    // Numéros lus chiffre par chiffre, plus compréhensibles
    var t = f.innerText.replace(/\+?\d[\d ]{6,}\d/g, function(n){ return n.replace(/\s/g, '').split('').join(' '); });
    if(!window.parler(t, f.getAttribute('lang') || 'fr', function(){ b.classList.remove('on'); b.textContent = '🔊 Lire'; })){ b.textContent = 'Son indisponible'; return; }
    b.classList.add('on'); b.textContent = '⏹ Stop';
  });
  // On coupe la voix quand on ferme une fiche ou qu'on change de langue
  document.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('[data-close],.ov-tabs [data-lang]') && window.speechSynthesis){ speechSynthesis.cancel(); document.querySelectorAll('[data-lire].on').forEach(function(b){ b.classList.remove('on'); b.textContent = '🔊 Lire'; }); } });

  // Installation (Android / ordinateur)
  var deferred = null, ib = document.querySelector('#btn-install');
  window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); deferred = e; ib.hidden = false; });
  ib.addEventListener('click', function(){ if(!deferred) return; deferred.prompt(); deferred.userChoice.finally(function(){ deferred = null; ib.hidden = true; }); });
  window.addEventListener('appinstalled', function(){ ib.hidden = true; });
  if(installee) ib.hidden = true;

  // Hors connexion
  if('serviceWorker' in navigator){ window.addEventListener('load', function(){ navigator.serviceWorker.register('sw.js').catch(function(){}); }); }
})();
