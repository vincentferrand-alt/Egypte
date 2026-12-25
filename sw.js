/* Version 28 (Claude, 25/12/2026) : visionneuse.js ajouté aux fichiers gardés. Voir CHANGELOG.md. */
const CACHE = 'egypte2026-v28';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'visionneuse.js', 'private.js', 'firebase-config.js', 'perdu.js', 'change.js', 'cherche.js', 'extras.js', 'timeline.js','gate.js','meteo.js','retour.js'];
// Sans ces scripts, gate.js ne peut pas déverrouiller le site hors connexion (mêmes adresses que dans index.html)
const FIREBASE = ['app', 'auth', 'firestore'].map(n => 'https://www.gstatic.com/firebasejs/10.12.2/firebase-' + n + '-compat.js');
// En cas d'échec du téléchargement, on reprend la copie de l'ancien cache plutôt que de bloquer la mise à jour
const garderFirebase = c => Promise.all(FIREBASE.map(u =>
  fetch(u, {mode: 'no-cors'}).catch(() => caches.match(u)).then(r => r && c.put(u, r)).catch(() => {})));
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES).then(() => garderFirebase(c))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Réseau d'abord (pour avoir la dernière version), cache si hors connexion
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !(new URL(e.request.url).origin === location.origin || e.request.url.startsWith('https://www.gstatic.com/firebasejs/'))) return;
  e.respondWith(
    fetch(e.request.mode === 'navigate' ? new Request(e.request.url, {cache: 'no-cache', credentials: 'same-origin'}) : new Request(e.request, {cache: 'no-cache'})).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
