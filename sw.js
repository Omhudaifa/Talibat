// يحفظ الصفحة والمكتبات عند أول فتح، ليعمل التطبيق دون إنترنت
const C='talib-cache-v3';
// تثبيت الخطوط الزخرفية مع التطبيق (يحتاج اتصالًا مرة واحدة)، لتبقى ظاهرة دون نت
const FONT_CSS='https://fonts.googleapis.com/css2?family=Reem+Kufi:wght@400;500;600;700&family=Amiri:wght@400;700&family=Aref+Ruqaa:wght@400;700&family=Cairo:wght@400;600;700&family=Fustat:wght@400;500;600;700&family=Noto+Naskh+Arabic:wght@400;700&display=swap';
self.addEventListener('install',e=>e.waitUntil((async()=>{
  // تخزين الصفحة الرئيسية عند التثبيت، لتفتح التطبيق دون إنترنت من أول مرة بعد التثبيت
  try{
    const sc=self.registration.scope;
    const pr=await fetch(sc+'index.html',{cache:'no-store'});
    if(pr.ok){const pc=await caches.open(C);await pc.put(sc,pr.clone());await pc.put(sc+'index.html',pr.clone())}
  }catch(err){}
  // ملفات التطبيق المحلية: التفسير والصور والصوت، لتعمل كلها دون إنترنت
  const LOCAL=['mushaf.html','tafsir/muyassar.js','tafsir/saadi.js','audio/adhan-1.m4a','img/home-figure.png','img/home-figure2.png','img/home-placard-dark-preview.png','img/preview-dark.jpg','img/preview.jpg','img/preview2.jpg'];
  try{
    const sc=self.registration.scope,lc=await caches.open(C);
    await Promise.all(LOCAL.map(async f=>{try{const r=await fetch(sc+f,{cache:'no-store'});if(r.ok)await lc.put(sc+f,r.clone())}catch(e){}}));
  }catch(err){}
  try{
    const c=await caches.open(C);
    const css=await fetch(FONT_CSS);
    const txt=await css.clone().text();
    await c.put(FONT_CSS,css.clone());
    const urls=[...new Set([...txt.matchAll(/url\((https:\/\/fonts\.gstatic\.com[^)]+)\)/g)].map(m=>m[1]))];
    await Promise.all(urls.map(async u=>{const r=await fetch(u,{mode:'no-cors'});await c.put(u,r)}));
  }catch(err){}
  self.skipWaiting();
})()));

self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  if(new URL(req.url).pathname.endsWith('version.json'))return;
  /* ملفات التلاوة وصفحات المصحف تُحمَّل عمداً من زر «تحميل» ولها تخزينها الخاص، فلا تُكرَّر هنا */
  const ru=new URL(req.url);
  if(/\.(opus|mp3)$/i.test(ru.pathname)||ru.hostname==='raw.githubusercontent.com')return;
  e.respondWith((async()=>{
    const c=await caches.open(C);
    const home=self.registration.scope+'index.html';
    try{
      const r=await fetch(req,req.mode==='navigate'?{cache:'no-cache'}:undefined);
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
