'use strict';
const CACHE='rehab-hse360-pwa-v12',scope=new URL(self.registration.scope);
const required=['','index.html','manifest.webmanifest','hse360-shield.svg','icon-192.png','icon-512.png','cloud-config.js','cloud-client.js','cloud-ui.js','sync-core.js','sync-app.js'];
const optional=['guide.html','guide-en.html','icon.svg','qr.svg','icon-maskable.png','qr.png','hse360-hors-ligne.html','rappel-hse.ics','HSE360-REHAB.url','setup.sql'];
const canonical=x=>new URL(x,scope).href;
const urls=new Set([...required,...optional].map(canonical));
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 // Do not activate an incomplete new app build; the previous SW stays usable.
 await Promise.all(required.map(async p=>{const u=canonical(p),r=await fetch(u,{cache:'reload'});if(!r.ok||r.redirected)throw Error('Required asset unavailable');await c.put(u,r)}));
 await Promise.allSettled(optional.map(async p=>{const u=canonical(p),r=await fetch(u,{cache:'reload'});if(r.ok&&!r.redirected)await c.put(u,r)}));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const n of await caches.keys())if(n.startsWith('rehab-hse360-pwa-')&&n!==CACHE)await caches.delete(n);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);if(u.origin!==scope.origin)return;
 // Queries such as ?v=5.2 use the same cached static resource. No API or user data is cached.
 u.search='';u.hash='';const key=u.href;if(!urls.has(key))return;
 e.respondWith((async()=>{const c=await caches.open(CACHE);try{const r=await fetch(q,{cache:'no-cache'});if(r.ok&&!r.redirected){try{await c.put(key,r.clone())}catch{}return r}if(r.status<500)return r;const hit=await c.match(key);return hit||r}catch{const hit=await c.match(key)||((q.mode==='navigate')?await c.match(canonical('index.html')):null);return hit||new Response('HSE 360 indisponible hors ligne',{status:503})}})());
});
