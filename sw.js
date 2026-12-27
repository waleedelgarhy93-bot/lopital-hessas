/* Keeps the whole app on the phone, so it opens without internet.
   Change VERSION with every upload, or phones keep the old copy. */
const VERSION = 'hessas-1.1.0';
const FILES = ['./', 'index.html', 'calendar.html', 'style.css', 'logic.js', 'pdf.js', 'app.js', 'lib/pako.js', 'lib/qrcode.js', 'lib/jsqr.js', 'cairo.ttf', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('hessas-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
