// Version 24 (20 decembre 2026, demande de Vincent) : a l'accueil, le geste
// retour du telephone demande confirmation avant de quitter l'application.
// Dans les rubriques, le retour ramene a l'accueil comme avant.
(function(){
  var boite = document.querySelector('#quitter');
  var msg = document.querySelector('#quitter-msg');
  var sortieAutorisee = false;
  function surAccueil(){ var h = location.hash.slice(1); return !h || h === 'accueil'; }
  // Etat garde : consomme par le geste retour a l'accueil
  history.pushState({gardeAccueil:true}, '', location.hash || '#accueil');
  window.addEventListener('popstate', function(){
    if(sortieAutorisee) return;
    if(surAccueil()){
      boite.hidden = false; msg.textContent = '';
      history.pushState({gardeAccueil:true}, '', '#accueil');
    }
  });
  document.querySelector('#quitter-rester').addEventListener('click', function(){ boite.hidden = true; });
  boite.addEventListener('click', function(e){ if(e.target === boite) boite.hidden = true; });
  document.querySelector('#quitter-oui').addEventListener('click', function(){
    sortieAutorisee = true; boite.hidden = true;
    window.close();
    setTimeout(function(){
      msg.textContent = 'Si l\u2019application reste ouverte, utilise le geste accueil de ton telephone pour la quitter.';
      boite.hidden = false;
    }, 400);
  });
})();
