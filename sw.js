const V='justanque-v3';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const EXTERNOS=['docs.google.com','nominatim.openstreetmap.org','router.project-osrm.org','photon.komoot.io'];
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(EXTERNOS.includes(u.hostname)||u.hostname.endsWith('tile.openstreetmap.org'))return;
 if(u.origin===location.origin){
  // la página y sus archivos: se abre al instante con la copia guardada y se actualiza en segundo plano
  const clave=u.pathname.endsWith('/')?u.origin+u.pathname:u.origin+u.pathname;
  const red=fetch(r).then(async res=>{if(res&&res.ok){const c=res.clone();const ch=await caches.open(V);if(r.mode==='navigate'){try{const v=await ch.match(clave);if(v){const [a,b]=await Promise.all([v.clone().text(),res.clone().text()]);if(a!==b){await ch.put(clave,c);const cl=await self.clients.matchAll();cl.forEach(x=>x.postMessage('nuevo'));return res}}}catch(e){}}await ch.put(clave,c)}return res});
  e.waitUntil(red.catch(()=>{}));
  e.respondWith(caches.match(clave).then(m=>m||red.catch(()=>caches.match(u.origin+u.pathname.replace(/[^/]*$/,'index.html')).then(x=>x||caches.match(u.origin+u.pathname.replace(/[^/]*$/,''))))));return}
 // librerías externas (mapa): primero la copia guardada
 e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res&&res.ok){const c=res.clone();caches.open(V).then(ch=>ch.put(r,c))}return res})))});
