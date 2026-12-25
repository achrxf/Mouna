// Keeps the whole app on the phone so it opens without internet. Raise the version when files change.
const CACHE = 'mouna-22';
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(['./', 'index.html', 'css/app.css', 'js/app.js', 'js/i18n.js', 'js/devices.js', 'js/demo.js', 'js/tour.js', 'js/share.js', 'js/lib/secp256k1.js', 'js/lib/qrcode.js', 'js/catalog.js', 'js/plan.js', 'js/bounds.js', 'js/hints.js', 'legal/privacy.html', 'legal/terms.html', 'js/photo.js', 'js/cutout.js', 'js/cutworker.js', 'js/store.js', 'js/edition.js', 'js/site.js', 'js/units.js', 'js/places.js', 'js/local.js', 'js/card.js', 'fonts/readex-latin.woff2', 'fonts/readex-latin-ext.woff2', 'fonts/readex-arabic.woff2', 'manifest.webmanifest', 'icons/icon-192.png', ...['id', 'arl', 'de', 'en', 'es', 'fr', 'it', 'nl', 'pt', 'tr', 'ru', 'ar', 'ary', 'hi', 'zh', 'ja'].map((l) => `lang/${l}.json`)].map((f) => new Request(f, { cache: 'reload' })));
  const pics = (await (await fetch('img/list.json')).json()).map((f) => 'img/' + f).concat('ml/cut.wasm', 'ml/cut.bin');
  await Promise.allSettled(pics.map((p) => c.add(p)));
  self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)));
});
