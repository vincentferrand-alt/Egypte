// Version 26 (20 decembre 2026, retour de Vincent) : la fenetre
// « Quitter l'application ? » ne s'affiche que si le geste retour est fait
// DEJA a l'accueil. Depuis une rubrique, le retour ramene a l'accueil
// sans fenetre. Bouton Quitter : on remonte tout l'historique de
// l'application pour en sortir vraiment.
(function(){
  var boite = document.querySelector('#quitter');
  var msg = document.querySelector('#quitter-msg');
  var sortieAutorisee = false;
  var gardes = 0; // nombre d'etats garde empiles par ce module
  function hashActuel(){ return location.hash.slice(1) || 'accueil'; }
  var precedent = hashActuel();
  function poserGarde(){ history.pushState({gardeAccueil:true}, '', location.hash || '#accueil'); gardes++; }
  poserGarde();
  window.addEventListener('popstate', function(){
    var avant = precedent, maintenant = hashActuel();
    precedent = maintenant;
    if(sortieAutorisee) return;
    if(avant === 'accueil' && maintenant === 'accueil'){
      // Geste retour fait a l'accueil : on demande confirmation
      boite.hidden = false; msg.textContent = '';
      poserGarde();
    } else if(maintenant === 'accueil'){
      // Retour depuis une rubrique : arrivee a l'accueil, pas de fenetre,
      // on repose simplement la garde pour le prochain geste
      poserGarde();
    }
  });
  window.addEventListener('hashchange', function(){ precedent = hashActuel(); });
  // Les navigations par pushState (clics rubriques) n'emettent pas hashchange :
  // on memorise la page reelle apres chaque clic de lien interne
  document.addEventListener('click', function(e){
    if(e.target.closest && e.target.closest('a[href^="#"]')){
      setTimeout(function(){ precedent = hashActuel(); }, 0);
    }
  });
  document.querySelector('#quitter-rester').addEventListener('click', function(){ boite.hidden = true; });
  boite.addEventListener('click', function(e){ if(e.target === boite) boite.hidden = true; });
  document.querySelector('#quitter-oui').addEventListener('click', function(){
    sortieAutorisee = true; boite.hidden = true;
    // Sortir vraiment : remonter au-dela du premier ecran de l'application
    history.go(-(gardes + 2));
    setTimeout(function(){
      window.close();
      setTimeout(function(){
        msg.textContent = 'Si l\u2019application reste ouverte, utilise le geste accueil de ton telephone pour la quitter.';
        boite.hidden = false; sortieAutorisee = false;
      }, 400);
    }, 400);
  });
})();
