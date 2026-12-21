/* Life Game offline cache: the app opens with no internet. Data calls always go to the network. */
const CACHE='life-game-v27';
const FILES=['./','index.html','data.js','manifest.json','icon-192.png','icon-512.png','qr.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.hostname.includes('script.google')||u.hostname.includes('googleusercontent'))return;
 if(u.origin===location.origin){
  // app files: try network first (so updates arrive), fall back to cache when offline
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));
 }else if(u.hostname.includes('fonts.g')){
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(x=>{const cp=x.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return x})));
 }
});
