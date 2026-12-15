/* Service worker do Leitor de Estudo - v2
   HTML em network-first (pega atualizacoes), resto em cache-first (offline). */
var CACHE = 'leitor-v2';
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
  var req = e.request;
  if(req.method !== 'GET') return;

  var ehHTML = req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') !== -1;

  if(ehHTML){
    // Network-first: sempre tenta a versao mais nova; cai no cache se offline.
    e.respondWith(
      fetch(req).then(function(res){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put(req, copy); });
        return res;
      }).catch(function(){
        return caches.match(req).then(function(r){ return r || caches.match('index.html'); });
      })
    );
    return;
  }

  // Cache-first para demais recursos (icone, manifest).
  e.respondWith(
    caches.match(req).then(function(r){
      return r || fetch(req).then(function(res){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put(req, copy); });
        return res;
      });
    })
  );
});

/* Lembrete diario onde o navegador suporta Periodic Background Sync (ex.: Android/Chrome) */
self.addEventListener('periodicsync', function(e){
  if(e.tag === 'estudo'){
    e.waitUntil(self.registration.showNotification('Hora de estudar 📚', {
      body: 'Mantenha sua sequência de leitura!',
      icon: 'icon-512.png',
      badge: 'icon-512.png'
    }));
  }
});
