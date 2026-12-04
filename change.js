// Convertisseur euro ⇄ livre égyptienne. Taux du jour récupéré quand il y a du réseau, sinon le dernier connu.
(function(){
  var KEY = 'egypte2026-taux';
  var DEFAUT = { taux: 56, date: '', source: 'valeur approximative' };
  var eur = document.querySelector('#cv-eur'), egp = document.querySelector('#cv-egp');
  var info = document.querySelector('#cv-rate'), man = document.querySelector('#cv-man'), quick = document.querySelector('#cv-quick');
  var t = DEFAUT;
  try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if(s && s.taux > 0) t = s; } catch(e){}

  var num = function(v){ v = String(v).replace(/\s/g, '').replace(',', '.'); var n = parseFloat(v); return isFinite(n) ? n : null; };
  var fmt = function(n, d){ return n.toLocaleString('fr-FR', {minimumFractionDigits: 0, maximumFractionDigits: d}); };
  var last = 'eur';

  function showInfo(){
    info.textContent = '1 € = ' + fmt(t.taux, 2) + ' EGP · 100 EGP = ' + fmt(100 / t.taux, 2) + ' € — ' +
      (t.date ? 'taux du ' + t.date + ' (' + t.source + ')' : t.source + ', à vérifier') + '. Au bureau de change, compter un peu moins.';
    man.value = String(t.taux).replace('.', ',');
  }
  function fromEur(){ last = 'eur'; var n = num(eur.value); egp.value = n == null ? '' : fmt(n * t.taux, 2); }
  function fromEgp(){ last = 'egp'; var n = num(egp.value); eur.value = n == null ? '' : fmt(n / t.taux, 2); }
  function refresh(){ showInfo(); if(last === 'eur') fromEur(); else fromEgp(); }
  eur.addEventListener('input', fromEur);
  egp.addEventListener('input', fromEgp);

  // Montants courants en un geste
  [[1,'eur'],[10,'eur'],[50,'eur'],[100,'egp'],[500,'egp'],[1000,'egp']].forEach(function(q){
    var b = document.createElement('button'); b.type = 'button'; b.className = 'chip';
    b.textContent = fmt(q[0], 0) + (q[1] === 'eur' ? ' €' : ' EGP');
    b.addEventListener('click', function(){ if(q[1] === 'eur'){ eur.value = q[0]; fromEur(); } else { egp.value = q[0]; fromEgp(); } });
    quick.appendChild(b);
  });

  document.querySelector('#cv-man-ok').addEventListener('click', function(){
    var n = num(man.value); if(!n || n <= 0) return;
    t = { taux: n, usd: t.usd, date: new Date().toLocaleDateString('fr-FR'), source: 'saisi à la main' };
    try { localStorage.setItem(KEY, JSON.stringify(t)); } catch(e){}
    refresh();
  });

  function charger(){
    if(!navigator.onLine || !window.fetch) return;
    fetch('https://open.er-api.com/v6/latest/EUR').then(function(r){ return r.json(); }).then(function(d){
      var n = d && d.rates && d.rates.EGP; if(!n) return;
      if(t.source === 'saisi à la main' && t.date === new Date().toLocaleDateString('fr-FR')) return; // garde le taux saisi aujourd'hui
      t = { taux: Math.round(n * 100) / 100, usd: d.rates.USD || 1.16, date: new Date((d.time_last_update_unix || Date.now() / 1000) * 1000).toLocaleDateString('fr-FR'), source: 'ExchangeRate-API' };
      try { localStorage.setItem(KEY, JSON.stringify(t)); } catch(e){}
      refresh();
    }).catch(function(){});
  }
  document.querySelector('#change').addEventListener('ov-open', function(){ charger(); setTimeout(function(){ eur.focus(); }, 50); });
  showInfo();
})();
