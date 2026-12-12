// يحفظ الصفحة والمكتبات عند أول فتح، ليعمل التطبيق دون إنترنت
const C='talib-cache-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  if(new URL(req.url).pathname.endsWith('version.json'))return;
  e.respondWith((async()=>{
    const c=await caches.open(C);
    const home=self.registration.scope+'index.html';
    try{
      const r=await fetch(req);
      if(r&&(r.ok||r.type==='opaque')){
        c.put(req,r.clone());
        if(req.mode==='navigate')c.put(home,r.clone());
      }
      return r;
    }catch(err){
      return (await c.match(req))||(req.mode==='navigate'?await c.match(home):undefined)||Response.error();
    }
  })());
});
