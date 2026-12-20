/* Version 22 (Biloute, 20/12/2026) : cache v22, lien Drive e-mail club de plongée. Voir CHANGELOG.md. */
const CACHE = 'egypte2026-v25';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'private.js', 'firebase-config.js', 'perdu.js', 'change.js', 'cherche.js', 'extras.js', 'timeline.js','gate.js','meteo.js','retour.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Réseau d'abord (pour avoir la dernière version), cache si hors connexion
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !(new URL(e.request.url).origin === location.origin || e.request.url.startsWith('https://www.gstatic.com/firebasejs/'))) return;
  e.respondWith(
    fetch(e.request.mode === 'navigate' ? new Request(e.request.url, {cache: 'no-cache', credentials: 'same-origin'}) : new Request(e.request, {cache: 'no-cache'})).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
