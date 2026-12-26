const base=new URL('./',self.location.href);
const cacheName='vigia-v2-'+self.registration.scope;
const baseName=['./','./icon-192.png','./lectura.html','./manifest.webmanifest','./actualizacion.json','./casos.json','./novedades.json','./avisos.json'];
const esenciales=new Set(baseName.map(p=>new URL(p,base).href));
const limite=128;
function clave(req){
 const u=new URL(req.url);
 if(u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return null;
 const path=u.pathname.slice(base.pathname.length);
 // Solo recursos publicados por Vigía. No cachear consultas arbitrarias.
 if(!/^(?:$|index\.html|lectura\.html|(?:icon-192|icon-512)\.png|(?:actualizacion|casos|novedades|avisos)\.json|manifest\.webmanifest|casos\/(?:VG-\d+|(?:INC|REG)-\d{8}-[a-z0-9-]+)\/(?:index\.html)?|marcas\/[a-z0-9-]+\.(?:png|svg|ico|jpg|gif))$/.test(path))return null;
 if(path==='index.html')return base.href;
 if(path.endsWith('/index.html'))u.pathname=u.pathname.slice(0,-10);
 u.search='';u.hash='';return u.href;
}
async function recortar(c){
 const ks=await c.keys(),extras=ks.filter(k=>!esenciales.has(k.url));
 const exceso=Math.max(0,ks.length-limite);
 await Promise.all(extras.slice(0,exceso).map(k=>c.delete(k)));
}
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(['./','./icon-192.png','./lectura.html','./manifest.webmanifest'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k!==cacheName&&/^vigia-v\d+-/.test(k)&&k.endsWith(self.registration.scope))await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',ev=>{
 const req=ev.request;if(req.method!=='GET')return;
 const key=clave(req);if(!key)return;
 ev.respondWith((async()=>{
  const c=await caches.open(cacheName);
  try{
   const r=await fetch(req);
   if(r.ok&&!r.redirected&&Number(r.headers.get('content-length')||0)<=64*1024*1024)await c.put(key,r.clone()).then(()=>recortar(c)).catch(()=>{});
   return r;
  }catch{
   return await c.match(key)||(req.mode==='navigate'?await c.match('./'):null)||Response.error();
  }
 })());
});
self.addEventListener('notificationclick',ev=>{
 ev.notification.close();ev.waitUntil(self.clients.openWindow(new URL('./#alertas/favoritas',base).href));
});
