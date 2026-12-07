const V='justanque-v1';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const guardar=(req,res)=>{if(res&&res.ok){const c=res.clone();caches.open(V).then(ch=>ch.put(req,c))}return res};
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.hostname.endsWith('tile.openstreetmap.org')||u.hostname==='nominatim.openstreetmap.org'||u.hostname==='router.project-osrm.org'||u.hostname==='photon.komoot.io')return;
 // la planilla y la página: primero la red, y si no hay internet, la última copia
 if(u.hostname==='docs.google.com'||r.mode==='navigate'||u.origin===location.origin){
  e.respondWith(fetch(r).then(res=>guardar(r,res)).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));return}
 // librerías externas (mapa): primero la copia guardada
 e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>guardar(r,res))))});
