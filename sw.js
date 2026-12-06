/* Service worker do Leitor de Estudo - cache offline + lembrete */
var CACHE = 'leitor-v1';
var ASSETS = ['./', 'index.html', 'manifest.webmanifest', 'icon-512.png'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(ASSETS); }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.map(function(k){ if(k!==CACHE) return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener('fetch', function(e){
  if(e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(function(r){
      return r || fetch(e.request).then(function(res){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
        return res;
      }).catch(function(){ return caches.match('index.html'); });
    })
  );
});

/* Lembrete diário onde o navegador suporta Periodic Background Sync (ex.: Android/Chrome) */
self.addEventListener('periodicsync', function(e){
  if(e.tag === 'estudo'){
    e.waitUntil(self.registration.showNotification('Hora de estudar 📚', {
      body: 'Mantenha sua sequência de leitura!',
      icon: 'icon-512.png',
      badge: 'icon-512.png'
    }));
  }
});
