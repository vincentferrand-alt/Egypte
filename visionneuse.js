// Version 28 (Claude, 25/12/2026, demande de Vincent) : visionneuse des documents.
// Zoom à deux doigts, double appui, déplacement, rotation, enregistrement sur le téléphone.
// Utilisation : window.VISIONNEUSE.ouvrir([{img, titre, legende}, …]) et .fermer(). Aucun accès à Firebase ici.
(function(){
  var $ = function(s){ return document.querySelector(s); };
  var view = $('#ph-view'), stage = $('#ph-stage'), big = $('#ph-big'), cap = $('#ph-cap'), msg = $('#ph-info');
  var ZMAX = 8, DOUBLE = 3;
  var liste = [], i = 0, rots = [];          // rots : rotation choisie pour chaque photo (0, 90, 180, 270)
  var s = 1, x = 0, y = 0;                   // zoom et décalage par rapport au centre

  // ---- Affichage ----
  function base(){ // taille de l'image, rotation comprise, quand elle tient juste dans l'écran
    var W = stage.clientWidth, H = stage.clientHeight, w = big.naturalWidth, h = big.naturalHeight;
    if(!w || !h || !W || !H) return null;
    var t = rots[i] % 180 !== 0, k = Math.min(W / (t ? h : w), H / (t ? w : h));
    return {W: W, H: H, iw: w * k, ih: h * k, w: (t ? h : w) * k, h: (t ? w : h) * k};
  }
  function dessiner(glisse){
    var b = base(); if(!b) return;
    s = Math.max(1, Math.min(ZMAX, s));
    // On ne peut pas pousser l'image hors de l'écran
    var mx = Math.max(0, (b.w * s - b.W) / 2), my = Math.max(0, (b.h * s - b.H) / 2);
    x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y));
    big.style.width = b.iw + 'px'; big.style.height = b.ih + 'px';
    big.style.transform = 'translate(-50%,-50%) translate(' + (x + (glisse || 0)) + 'px,' + y + 'px) rotate(' + rots[i] + 'deg) scale(' + s + ')';
    $('#ph-moins').disabled = s <= 1; $('#ph-plus').disabled = s >= ZMAX;
  }
  // Zoome en gardant sous les doigts le point (px, py), mesuré depuis le centre
  function zoomer(ns, px, py){
    ns = Math.max(1, Math.min(ZMAX, ns));
    x = px - (px - x) * ns / s; y = py - (py - y) * ns / s; s = ns; dessiner();
  }
  function raz(){ s = 1; x = 0; y = 0; }
  function montrer(){
    var p = liste[i]; if(!p) return;
    raz(); info('');
    big.style.visibility = 'hidden';
    big.src = p.img; big.alt = p.legende; cap.textContent = p.legende;
    view.querySelectorAll('.ph-nav').forEach(function(b){ b.hidden = liste.length < 2; });
  }
  big.addEventListener('load', function(){ dessiner(); big.style.visibility = ''; });
  function suiv(d){ if(liste.length < 2) return; i = (i + d + liste.length) % liste.length; montrer(); }
  var minuteur = null;
  function info(t){ msg.textContent = t; clearTimeout(minuteur); if(t) minuteur = setTimeout(function(){ msg.textContent = ''; }, 5000); }

  function ouvrir(l){
    if(!l || !l.length) return;
    liste = l; i = 0; rots = l.map(function(){ return 0; }); doigts.clear();
    view.hidden = false; montrer();
    // Pas de plein écran : Android y affiche un message qui recouvre les boutons du bas (version 29).
    // On ajoute une étape dans l'historique pour que le geste retour ferme le document.
    history.pushState({doc: true}, '', location.href);
  }
  function cacher(){ view.hidden = true; liste = []; doigts.clear(); big.removeAttribute('src'); }
  var retourVoulu = false;
  function fermer(){
    if(view.hidden) return;
    cacher();
    if(history.state && history.state.doc){ retourVoulu = true; history.back(); }
  }
  // stopImmediatePropagation : ce retour ne concerne que le document, retour.js (chargé après) ne doit pas le compter
  window.addEventListener('popstate', function(e){
    if(retourVoulu){ retourVoulu = false; e.stopImmediatePropagation(); return; }
    if(!view.hidden){ cacher(); e.stopImmediatePropagation(); }
  });
  if(window.ResizeObserver) new ResizeObserver(function(){ dessiner(); }).observe(stage);
  else window.addEventListener('resize', function(){ dessiner(); });

  // ---- Gestes ----
  // Dès que deux doigts ont touché l'écran, le geste ne peut plus changer de photo, jusqu'au lever du dernier doigt.
  var doigts = new Map(), multi = false, finMulti = 0, dep = null, ref = null, bouge = false, appui = null;
  function centre(e){ var r = stage.getBoundingClientRect(); return {x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2}; }
  function mesure(){ // position moyenne et écart des doigts
    var p = Array.from(doigts.values()).slice(0, 2), a = p[0], b = p[1] || a;
    return {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y)};
  }
  stage.addEventListener('pointerdown', function(e){
    if(e.pointerType === 'mouse' && e.button !== 0) return;
    try { stage.setPointerCapture(e.pointerId); } catch(err){}
    var p = centre(e);
    if(!doigts.size){ multi = false; bouge = false; dep = {x: p.x, y: p.y, t: Date.now()}; }
    doigts.set(e.pointerId, p);
    if(doigts.size > 1){ multi = true; appui = null; dessiner(); }
    ref = mesure();
  });
  stage.addEventListener('pointermove', function(e){
    if(!doigts.has(e.pointerId)) return;
    doigts.set(e.pointerId, centre(e));
    var m = mesure();
    if(Math.hypot(m.x - dep.x, m.y - dep.y) > 10) bouge = true;
    if(doigts.size > 1){
      x += m.x - ref.x; y += m.y - ref.y;
      zoomer(ref.d > 0 ? s * m.d / ref.d : s, m.x, m.y);
    } else if(s > 1){ x += m.x - ref.x; y += m.y - ref.y; dessiner(); }
    else if(!multi && liste.length > 1) dessiner(m.x - dep.x);
    ref = m;
  });
  function lever(e){
    if(!doigts.has(e.pointerId)) return;
    var p = doigts.get(e.pointerId); doigts.delete(e.pointerId);
    if(doigts.size){ ref = mesure(); return; }
    if(s < 1.05) raz();
    dessiner();
    var t = Date.now();
    if(multi){ finMulti = t; appui = null; return; }
    if(e.type === 'pointercancel' || t - finMulti < 400) return;
    var dx = p.x - dep.x, dy = p.y - dep.y;
    if(bouge){ appui = null; if(s === 1 && Math.abs(dx) > 60 && Math.abs(dx) > 1.5 * Math.abs(dy)) suiv(dx < 0 ? 1 : -1); return; }
    // Double appui : zoom à l'endroit touché, ou retour à l'image entière. Un appui simple ne fait rien.
    if(appui && t - appui.t < 350 && Math.hypot(p.x - appui.x, p.y - appui.y) < 40){ appui = null; if(s > 1){ raz(); dessiner(); } else zoomer(DOUBLE, p.x, p.y); }
    else appui = {x: p.x, y: p.y, t: t};
  }
  stage.addEventListener('pointerup', lever);
  stage.addEventListener('pointercancel', lever);
  stage.addEventListener('wheel', function(e){ e.preventDefault(); var p = centre(e); zoomer(s * Math.exp(-e.deltaY / 400), p.x, p.y); }, {passive: false});
  // Tous les gestes sont gérés ici : sans cela, Chrome peut ignorer l'appui sur un bouton juste après un glissement
  ['touchstart', 'touchmove'].forEach(function(n){ stage.addEventListener(n, function(e){ e.preventDefault(); }, {passive: false}); });
  // iPhone : empêche Safari de zoomer toute la page à la place du document
  ['gesturestart', 'gesturechange'].forEach(function(n){ view.addEventListener(n, function(e){ e.preventDefault(); }); });

  // ---- Boutons ----
  function tourner(){ rots[i] = (rots[i] + 90) % 360; raz(); dessiner(); }
  $('#ph-close').addEventListener('click', fermer);
  $('#ph-prev').addEventListener('click', function(){ suiv(-1); });
  $('#ph-next').addEventListener('click', function(){ suiv(1); });
  $('#ph-plus').addEventListener('click', function(){ zoomer(s * 1.6, 0, 0); });
  $('#ph-moins').addEventListener('click', function(){ zoomer(s / 1.6, 0, 0); });
  $('#ph-tourner').addEventListener('click', tourner);
  $('#ph-save').addEventListener('click', enregistrer);
  document.addEventListener('keydown', function(e){
    if(view.hidden) return;
    if(e.key === 'Escape') fermer(); else if(e.key === 'ArrowRight') suiv(1); else if(e.key === 'ArrowLeft') suiv(-1);
    else if(e.key === '+') zoomer(s * 1.6, 0, 0); else if(e.key === '-') zoomer(s / 1.6, 0, 0);
  });

  // ---- Enregistrer sur le téléphone (fonctionne sans réseau) ----
  function fichier(){
    var url = liste[i].img;
    if(rots[i]){ // l'image est enregistrée dans le sens affiché
      var t = rots[i] % 180 !== 0, w = big.naturalWidth, h = big.naturalHeight, c = document.createElement('canvas');
      c.width = t ? h : w; c.height = t ? w : h;
      var g = c.getContext('2d'); g.translate(c.width / 2, c.height / 2); g.rotate(rots[i] * Math.PI / 180); g.drawImage(big, -w / 2, -h / 2);
      url = c.toDataURL('image/jpeg', 0.95);
    }
    var m = /^data:([^;,]+);base64,(.*)$/.exec(url), bin = atob(m[2]), o = new Uint8Array(bin.length);
    for(var n = 0; n < bin.length; n++) o[n] = bin.charCodeAt(n);
    var nom = liste[i].legende.replace(/[^\p{L}\p{N}]+/gu, ' ').trim() || 'document';
    return new File([o], nom + (m[1] === 'image/png' ? '.png' : '.jpg'), {type: m[1]});
  }
  function enregistrer(){
    var f; try { f = fichier(); } catch(e){ info('Enregistrement impossible pour cette image.'); return; }
    // iPhone et iPad : la feuille de partage propose « Enregistrer l'image »
    var ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if(ios && navigator.canShare && navigator.canShare({files: [f]})){
      navigator.share({files: [f]}).catch(function(e){ if(e.name !== 'AbortError') info('Enregistrement impossible : ' + e.message); });
      return;
    }
    var a = document.createElement('a'), u = URL.createObjectURL(f);
    a.href = u; a.download = f.name; view.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(u); }, 60000);
    info('Image envoyée dans les Téléchargements du téléphone.');
  }

  window.VISIONNEUSE = {ouvrir: ouvrir, fermer: fermer};
})();
