/* Guarda solo los recursos estáticos. Las citas requieren conexión. */
var CACHE = 'clinica-v2-1';
var ASSETS = [
  './index.html', './admin.html',
  './css/styles.css', './js/shared.js', './js/client.js', './js/admin.js',
  './js/vendor/qrcode.min.js', './js/vendor/xlsx.full.min.js', './js/vendor/html2canvas.min.js',
  './manifest.webmanifest', './manifest-panel.webmanifest',
  './icon-192.png', './icon-512.png'
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  var path = new URL(e.request.url).pathname;
  if (path !== '/' && !ASSETS.some(function(a) { return '/' + a.slice(2) === path; })) return;
  e.respondWith(
    fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () { return caches.match(e.request); })
  );
});
