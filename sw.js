/* sw.js - Otimizado */

// Variável que pode ser alterada em produção para forçar atualização de cache
const CACHE_VERSION = 'v5'; // Atualizado: v2 → v3 (adicionado logic.js)
const CACHE = 'projeto-italia-' + CACHE_VERSION;

const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  './css/style.css',
  './js/ui.js',
  './js/storage.js',
  './js/quips.js'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(FILES)).catch(() => null)
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(k => k.startsWith('projeto-italia') && k !== CACHE).map(k => caches.delete(k))
      );
    })
  );
});

// Rede primeiro: pega atualizações quando online e usa o cache quando offline
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok) {
        const copy = res.clone();
        e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)));
      }
      return res;
    }).catch(() => 
      caches.match(e.request).then(hit => hit || (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error()))
    )
  );
});
