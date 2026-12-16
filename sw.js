const CACHE_NAME = 'memorama-unadm-v4';
const ARCHIVOS_CACHE = [
  './',
  './index.html',
  './styles.css',
  './script.js',
  './manifest.json',
  './img/favicon.ico',
  './img/Logo-ricodi.jpg',
  './img/fondo.jpg',
  './img/donde.jpg',
  './img/fin.jpg',
  './img/Ricardo.jpg',
  './img/Santiago.jpg',
  './img/Anabel.jpg',
  './img/Claudia.jpg',
  './img/Raul.jpg',
  './img/Roberto.jpg',
  './img/Mayra.jpg',
  './img/Mario.jpg',
  './img/Moises.jpg',
  './img/Alicia.jpg',
  './img/Erik.jpg',
  './img/Francisco.jpg'
];

self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(ARCHIVOS_CACHE);
    })
  );
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.filter(function(k) { return k !== CACHE_NAME; }).map(function(k) { return caches.delete(k); })
      );
    })
  );
});

self.addEventListener('fetch', function(event) {
  event.respondWith(
    caches.match(event.request).then(function(respuesta) {
      return respuesta || fetch(event.request);
    })
  );
});
