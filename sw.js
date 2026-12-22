/* Life Game offline cache: the app opens with no internet. Data calls always go to the network. */
const CACHE='life-game-v28';
const FILES=['./','index.html','data.js','manifest.json','icon-192.png','icon-512.png','qr.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET')return;
 if(u.origin===location.origin){
  // newest file first; on slow or no internet (4 s) open the saved copy. Error pages are never saved.
  e.respondWith((async()=>{
   const hit=await caches.match(e.request,{ignoreSearch:true});
   const net=fetch(e.request,{cache:'no-cache'}).then(async r=>{if(r.ok){const c=await caches.open(CACHE);await c.put(e.request,r.clone())}return r});
   if(!hit)return net.catch(()=>e.request.mode==='navigate'?caches.match('index.html'):Response.error());
   net.catch(()=>{});
   return Promise.race([net.then(r=>r.ok?r:hit).catch(()=>hit),new Promise(res=>setTimeout(()=>res(hit),4000))]);
  })());
 }else if(u.hostname.includes('fonts.g')){
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(x=>{const cp=x.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return x})));
 }
});
