// Only the public study shell is available offline. Never cache account requests.
const version='__BUILD__';
const prefix='dbb-study-v1-';
const cacheName=prefix+version;
const urls=['practice.html','practice.js','style.css','catalog.js','wordmeta.js','manifest.webmanifest','icon-192.png','icon-512.png'].map(x=>new URL(x,self.registration.scope).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await Promise.all(urls.map(async url=>{
    const response=await fetch(url,{cache:'no-store',credentials:'omit'});
    if(!response.ok||response.redirected||(version.length===40&&response.headers.get('X-Dunbao-Version')!==version))throw Error('Mixed offline version');
    await cache.put(url,response);
  }));
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const request=event.request;
  const url=new URL(request.url);
  url.hash='';
  if(request.method!=='GET'||!urls.includes(url.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    // Keep documents, code and question IDs on the same installed release.
    const saved=await cache.match(url.href);
    if(saved)return saved;
    return fetch(request);
  })());
});
