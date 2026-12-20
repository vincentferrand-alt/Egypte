// Version 24 (20 decembre 2026, demande de Vincent) : meteo air + mer a
// Charm el-Cheikh via Open-Meteo (gratuit, sans cle). Carte sur l'accueil,
// detail heure par heure 24 h puis par jour (matin / apres-midi / soiree).
// Hors ligne : derniere meteo recue, avec son heure, depuis localStorage.
(function(){
  var LAT = 27.9158, LON = 34.3299, CLE = 'egypte2026-meteo-v24';
  var resume = document.querySelector('#meteo-resume'), maj = document.querySelector('#meteo-maj');
  var actuel = document.querySelector('#meteo-actuel'), heures = document.querySelector('#meteo-heures');
  var jours = document.querySelector('#meteo-jours'), source = document.querySelector('#meteo-source');
  if(!resume) return;
  var ICONES = {0:'☀️',1:'🌤️',2:'⛅',3:'☁️',45:'🌫️',48:'🌫️',51:'🌦️',53:'🌦️',55:'🌦️',61:'🌧️',63:'🌧️',65:'🌧️',80:'🌦️',81:'🌧️',82:'🌧️',95:'⛈️'};
  function icone(c){ return ICONES[c] || '🌤️'; }
  function r(x){ return x == null ? '–' : Math.round(x); }
  function hh(iso){ return iso ? iso.slice(11,16).replace(':',' h ') : '–'; }
  function afficher(d, horsLigne){
    var a = d.air, m = d.mer, c = a.current || {};
    var mer = m && m.current ? m.current.sea_surface_temperature : null;
    var soleil = a.daily && a.daily.sunset ? a.daily.sunset[0] : null;
    resume.textContent = icone(c.weather_code) + ' Charm el-Cheikh : air ' + r(c.temperature_2m) + ' °C · mer ' + r(mer) + ' °C · vent ' + r(c.wind_speed_10m) + ' km/h · coucher de soleil ' + hh(soleil);
    maj.textContent = (horsLigne ? 'Hors ligne — dernière météo reçue le ' : 'Mise à jour le ') + new Date(d.quand).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}) + ' · toucher pour le détail';
    actuel.textContent = 'En ce moment : ' + r(c.temperature_2m) + ' °C dans l\u2019air (ressenti ' + r(c.apparent_temperature) + ' °C), mer à ' + r(mer) + ' °C, vent ' + r(c.wind_speed_10m) + ' km/h. Coucher de soleil aujourd\u2019hui à ' + hh(soleil) + '.';
    // 24 prochaines heures
    var t = a.hourly.time, debut = t.findIndex(function(x){ return x >= c.time; });
    if(debut < 0) debut = 0;
    var h = '';
    for(var i = debut; i < Math.min(debut + 24, t.length); i++){
      h += '<div class="meteo-h"><span>' + t[i].slice(11,13) + ' h</span><b>' + icone(a.hourly.weather_code[i]) + ' ' + r(a.hourly.temperature_2m[i]) + '°</b><small>vent ' + r(a.hourly.wind_speed_10m[i]) + '</small></div>';
    }
    heures.innerHTML = h;
    // Jours : matin 9 h, apres-midi 15 h, soiree 20 h
    var j = '';
    (a.daily.time || []).forEach(function(jour, k){
      function aHeure(H){ var idx = t.indexOf(jour + 'T' + H + ':00'); return idx < 0 ? '–' : icone(a.hourly.weather_code[idx]) + ' ' + r(a.hourly.temperature_2m[idx]) + ' °C'; }
      var nom = new Date(jour + 'T12:00:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
      j += '<div class="meteo-jour"><h4>' + nom + ' · ' + r(a.daily.temperature_2m_min[k]) + '° / ' + r(a.daily.temperature_2m_max[k]) + '° · soleil jusqu\u2019à ' + hh(a.daily.sunset[k]) + '</h4>'
         + 'Matin : ' + aHeure('09') + ' · Après-midi : ' + aHeure('15') + ' · Soirée : ' + aHeure('20') + '</div>';
    });
    jours.innerHTML = j;
    source.textContent = 'Source : Open-Meteo (air et mer). Prévisions indicatives, le vent du nord peut changer la donne pour les sorties en bateau.';
  }
  function charger(){
    var urlAir = 'https://api.open-meteo.com/v1/forecast?latitude=' + LAT + '&longitude=' + LON
      + '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m'
      + '&hourly=temperature_2m,weather_code,wind_speed_10m'
      + '&daily=temperature_2m_max,temperature_2m_min,sunset&timezone=Africa%2FCairo&forecast_days=14';
    var urlMer = 'https://marine-api.open-meteo.com/v1/marine?latitude=' + LAT + '&longitude=' + LON
      + '&current=sea_surface_temperature&timezone=Africa%2FCairo';
    Promise.all([
      fetch(urlAir).then(function(x){ return x.json(); }),
      fetch(urlMer).then(function(x){ return x.json(); }).catch(function(){ return null; })
    ]).then(function(res){
      var d = {air:res[0], mer:res[1], quand:Date.now()};
      try { localStorage.setItem(CLE, JSON.stringify(d)); } catch(e){}
      afficher(d, false);
    }).catch(function(){
      try { var d = JSON.parse(localStorage.getItem(CLE)); if(d){ afficher(d, true); return; } } catch(e){}
      resume.textContent = '🌤️ Météo à Charm el-Cheikh : pas de connexion pour la première mise à jour.';
      actuel.textContent = 'Pas de connexion : la météo apparaîtra dès la première ouverture en ligne.';
    });
  }
  charger();
  setInterval(charger, 30 * 60 * 1000);
})();
