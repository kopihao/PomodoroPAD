const CACHE_NAME = 'pomodoro-pad-v1.0.1';
const FILES = [
  'index.html',
  'pomodoro-pad.html',
  'manifest.json',
  'icon-192.png',
  'icon-512.png'
];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys().then(keys=>Promise.all(
      keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k))
    )).then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',e=>{
  if(e.request.mode==='navigate'){
    e.respondWith(
      fetch(e.request).then(r=>{
        const clone=r.clone();
        caches.open(CACHE_NAME).then(c=>c.put(e.request,clone));
        return r;
      }).catch(()=>caches.match(e.request).then(r=>r||caches.match('pomodoro-pad.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(cached=>{
      if(cached)return cached;
      return fetch(e.request).then(r=>{
        if(r&&r.status===200){
          const clone=r.clone();
          caches.open(CACHE_NAME).then(c=>c.put(e.request,clone));
        }
        return r;
      }).catch(()=>new Response('',{status:408}));
    })
  );
});
