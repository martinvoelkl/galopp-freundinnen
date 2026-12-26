'use strict';
// Service Worker für Galopp-Freundinnen – wird vom Server mit Version und Dateiliste befüllt.
const VERSION = '__VERSION__';
const CACHE = 'galopp-' + VERSION;
const ASSETS = __ASSETS__;
// Klänge und Musik sind groß und ändern sich selten: Sie liegen in einem eigenen Cache und werden bei einem Spiel-Update nicht neu geladen
const SOUNDS = 'gf-klang-__SOUNDS__';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => (k.startsWith('galopp-') && k !== CACHE) || (k.startsWith('gf-klang-') && k !== SOUNDS)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname === '/healthz' || url.pathname === '/sw.js' || url.pathname.startsWith('/eltern')) return; // der Elternbereich läuft immer direkt über den Server
  // Seite und Konfiguration: erst Netz, dann Cache (offline spielbar)
  if (req.mode === 'navigate' || url.pathname === '/version.js') {
    e.respondWith(fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req.mode === 'navigate' ? '/' : req, cp)); } return r; })
      .catch(() => caches.match(req.mode === 'navigate' ? '/' : req)));
    return;
  }
  if (url.pathname.startsWith('/snd/')) {
    e.respondWith(caches.open(SOUNDS).then(c => c.match(req).then(hit => hit || fetch(req, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(req, r.clone()); return r; }))));
    return;
  }
  // Alles andere ist pro Version unveränderlich: erst der Cache DIESER Version, dann Netz (nie Dateien einer älteren Version)
  e.respondWith(caches.open(CACHE).then(c => c.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }))));
});
