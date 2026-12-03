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

  // Onglet actif
  var links = document.querySelectorAll('.tabs a');
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ links.forEach(function(a){ a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id); }); } }); }, {rootMargin:'-40% 0px -55% 0px'});
    sections.forEach(function(s){ io.observe(s); });
  }

  // Plein écran
  var fs = document.querySelector('#btn-fs');
  var de = document.documentElement;
  if(!(de.requestFullscreen || de.webkitRequestFullscreen)){ fs.hidden = true; }
  fs.addEventListener('click', function(){
    var on = document.fullscreenElement || document.webkitFullscreenElement;
    try {
      if(on){ (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
      else { var p = (de.requestFullscreen || de.webkitRequestFullscreen).call(de); if(p && p.catch) p.catch(function(){}); }
    } catch(e){}
  });

  // Installation (Android / ordinateur)
  var deferred = null, ib = document.querySelector('#btn-install');
  window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); deferred = e; ib.hidden = false; });
  ib.addEventListener('click', function(){ if(!deferred) return; deferred.prompt(); deferred.userChoice.finally(function(){ deferred = null; ib.hidden = true; }); });
  window.addEventListener('appinstalled', function(){ ib.hidden = true; });

  // Hors connexion
  if('serviceWorker' in navigator){ window.addEventListener('load', function(){ navigator.serviceWorker.register('sw.js').catch(function(){}); }); }
})();
