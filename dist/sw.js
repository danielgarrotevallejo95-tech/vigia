const cacheName='vigia-v1-'+self.registration.scope;
const base=new URL('./',self.location.href);
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(['./','./icon-192.png','./lectura.html','./manifest.webmanifest'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',ev=>{
 const req=ev.request;
 if(req.method!=='GET'||!req.url.startsWith(base.href))return;
 ev.respondWith((async()=>{
  const c=await caches.open(cacheName);
  try{
   const r=await fetch(req);
   if(r.ok&&!r.redirected)await c.put(req,r.clone()).catch(()=>{});
   return r;
  }catch{
   return await c.match(req)||(req.mode==='navigate'?await c.match('./'):null)||Response.error();
  }
 })());
});self.addEventListener('notificationclick',ev=>{
 ev.notification.close();
 ev.waitUntil(self.clients.openWindow(new URL('./#alertas/favoritas',base).href));
});
