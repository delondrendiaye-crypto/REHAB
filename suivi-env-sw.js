const CACHE='rehab-suivi-env-v5-1';
const FILES=['./Suivi_Env_3Poles_V5_Universel.html','./suivi-env.webmanifest','./suivi-env-qr.png','./suivi-env-192.png','./suivi-env-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('rehab-suivi-env-v5-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{let u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||!FILES.some(f=>new URL(f,self.location.href).pathname===u.pathname))return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){let v=r.clone();caches.open(CACHE).then(c=>c.put(e.request,v))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
