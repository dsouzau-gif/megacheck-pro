const root=self.registration.scope;
const home=new URL('index.html',root).href;
const files=['index.html','mega.webmanifest','mc-192.png','mc-512.png'].map(p=>new URL(p,root).href);
const cacheName='megacheck-pro-521-offline-v1';
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(files.map(p=>new Request(p,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('megacheck-pro-')&&k!==cacheName)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);u.search='';u.hash='';
 const k=u.href===root?home:u.href;
 if(!files.includes(k))return;
 e.respondWith((async()=>{
 const cache=await caches.open(cacheName);
 try{
 const response=await fetch(e.request,{cache:'no-cache'});
 if(response.ok){const copy=response.clone();try{await cache.put(k,copy)}catch{}return response}
 return (await cache.match(k))||response;
 }catch{return (await cache.match(k))||Response.error()}
 })());
});
