// Keeps the whole app on the phone so it opens without internet. Raise the version when files change.
const CACHE = 'mouna-3';
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(['./', 'index.html', 'css/app.css', 'js/app.js', 'js/i18n.js', 'js/devices.js', 'js/demo.js', 'js/catalog.js', 'js/plan.js', 'js/store.js', 'fonts/readex-latin.woff2', 'fonts/readex-arabic.woff2', 'manifest.webmanifest', 'icons/icon-192.png', ...['en', 'zh', 'hi', 'es', 'ar', 'fr', 'pt', 'de'].map((l) => `lang/${l}.json`)]);
  const pics = (await (await fetch('img/list.json')).json()).map((f) => 'img/' + f);
  await Promise.allSettled(pics.map((p) => c.add(p)));
  self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)));
});
