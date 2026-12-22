// Version 23 (20 decembre 2026, demande de Vincent) : tout le site est
// verrouille derriere la connexion Google famille. Comptes autorises :
// parents (modification) et enfants (lecture seule), comme firestore.rules.
// Limite connue : le code reste public sur GitHub Pages, ce verrou protege
// l'acces normal par le lien, pas la lecture des fichiers sources.
(function(){
  var AUTORISES = ['vincent.ferrand@gmail.com','myriamferrand13@gmail.com','ferrand.aron@gmail.com','ferrandsienna@gmail.com'];
  var msg = document.querySelector('#gate-msg');
  var btn = document.querySelector('#gate-login');
  function verrouiller(texte){ document.body.classList.add('verrouille'); if(texte) msg.textContent = texte; }
  function deverrouiller(){ document.body.classList.remove('verrouille'); }
  // Version 27 : on retient sur l'appareil qu'un compte de la famille est connecte, pour que
  // les fiches d'urgence s'ouvrent hors ligne meme si les scripts Firebase manquent.
  var CLE = 'egypte2026-famille';
  function retenir(oui){ try { if(oui) localStorage.setItem(CLE, '1'); else localStorage.removeItem(CLE); } catch(e){} }
  function connu(){ try { return localStorage.getItem(CLE) === '1'; } catch(e){ return false; } }
  if(typeof firebase === 'undefined' && connu()){ deverrouiller(); return; }
  if(typeof firebase === 'undefined' || !window.FIREBASE_CONFIG){
    verrouiller('Connexion internet necessaire pour la premiere ouverture. Recharge la page une fois en ligne.');
    btn.disabled = true; return;
  }
  try { firebase.initializeApp(window.FIREBASE_CONFIG); } catch(e) { /* deja initialise par private.js */ }
  var auth = firebase.auth();
  auth.onAuthStateChanged(function(u){
    if(!u){ retenir(false); verrouiller('Connecte-toi avec un compte Google de la famille.'); return; }
    var email = (u.email || '').toLowerCase();
    if(AUTORISES.indexOf(email) >= 0){ retenir(true); deverrouiller(); }
    else { retenir(false); verrouiller('Le compte ' + u.email + ' n\u2019est pas autorise. Deconnecte-le puis reconnecte-toi avec un compte de la famille.'); }
  });
  btn.addEventListener('click', function(){
    var p = new firebase.auth.GoogleAuthProvider();
    p.setCustomParameters({prompt:'select_account'});
    msg.textContent = 'Ouverture de la connexion Google\u2026';
    auth.signInWithPopup(p).catch(function(e){
      if(e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment'){ auth.signInWithRedirect(p); }
      else if(e.code !== 'auth/popup-closed-by-user'){ msg.textContent = 'Connexion impossible : ' + e.message; }
      else { msg.textContent = 'Connexion annulee. Reessaie quand tu veux.'; }
    });
  });
})();
