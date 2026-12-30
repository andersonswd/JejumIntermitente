/* sw.js - Otimizado */

// Variável que pode ser alterada em produção para forçar atualização de cache
const CACHE_VERSION = 'v01'; 
const CACHE='projeto-italia-' + CACHE_VERSION;

const FILES=['./','./index.html','./manifest.webmanifest','./icon.svg'];

self.addEventListener('install',e=>{
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(FILES)).catch(()=>null)
  )
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(keys.filter(k => k.startsWith('projeto-italia') && k !== CACHE).map(k => caches.delete(k)))
    })
  )
});

// Estratégia Cache First para Static Assets (HTML/CSS/SW/Manifest)
// Garante que o app carregue rápido, mas permite atualização com a nova versão do cache
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return; // Ignora POST etc
  
  e.respondWith(
    caches.match(e.request).then(cached => {
      // Tentar buscar da rede (para pegar novidades) em paralelo com o cache
      const fetchPromise = fetch(e.request).then(res => {
        if (!res.ok) throw new Error('Network response was not ok');
        return res.clone(); // Retorna para o usuário e salva no cache simultaneamente
      }).catch(() => {
        // Se falhar na rede, retorna o conteúdo de emergência (index.html)
        return caches.match('./index.html').then(cachedIndex => cachedIndex || new Response('<h1>Offline</h1>', { status: 503 }));
      });

      return fetchPromise; 
    })
  );
});
