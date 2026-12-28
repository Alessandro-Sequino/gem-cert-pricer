/* Copia offline dell'app: prima la rete (così gli aggiornamenti arrivano subito),
   poi la copia salvata se manca la connessione. I dati li gestisce Firestore. */
const CACHE = 'gestionale-v16';
const FONTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const FILES = ['./', 'index.html', 'gestionale.css', 'gestionale.js', 'takein.js', 'pagamenti.js', 'revisione.js', 'clienti.js', 'oggi.js', 'messaggi.js', 'cassa.js', 'resoconto.js', 'copie.js', 'foto.js', 'sync.js', 'firebase-config.js', 'manifest.json', 'icon-192.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('gestionale-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const own = url.origin === location.origin;
  if (!own && !FONTS.includes(url.hostname)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(e.request, { ignoreSearch: own });
    if (!own && hit) return hit;
    const net = fetch(e.request, own ? { cache: 'no-cache' } : {}).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    if (!hit) return net;
    // rete lenta: dopo 4 secondi si apre la copia salvata
    net.catch(() => {});
    return Promise.race([net.catch(() => hit), new Promise(ok => setTimeout(() => ok(hit), 4000))]);
  })());
});
