/* Bogey's & Slice service worker — alltid fersk HTML, auto-oppdatering */
var CACHE='bs-v2';
var SHELL=['./icon-192.png','./icon-512.png','./manifest.webmanifest'];

self.addEventListener('install',function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(SHELL).catch(function(){}); }));
});

self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){ if(k!==CACHE) return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener('message',function(e){ if(e.data&&e.data.type==='SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET') return;
  var url=new URL(req.url);
  if(url.origin!==self.location.origin) return;
  // Navigasjon (selve siden): alltid nett først, så endringer kommer uten reinstall. Cache kun som offline-fallback.
  if(req.mode==='navigate'){
    e.respondWith(
      fetch(req).then(function(res){ var cp=res.clone(); caches.open(CACHE).then(function(c){ c.put('./index.html',cp); }); return res; })
                .catch(function(){ return caches.match('./index.html'); })
    );
    return;
  }
  e.respondWith(caches.match(req).then(function(hit){ return hit || fetch(req); }));
});

self.addEventListener('notificationclick',function(e){
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cl){
    for(var i=0;i<cl.length;i++){ if('focus' in cl[i]) return cl[i].focus(); }
    if(self.clients.openWindow) return self.clients.openWindow('./');
  }));
});
