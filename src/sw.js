// Portal de estudio sin conexión. Generado por build.py: no editar sw.js en la raíz.
const V='riog-__VER__',IMG='riog-img',IMGS=__IMGS__;
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(['./','index.html','manifest.webmanifest'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('riog-')&&x!==V&&x!==IMG).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  // la página: primero la red, para tener siempre la última versión; si no hay, la copia
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(V).then(c=>c.put('index.html',y));}return x;}).catch(()=>caches.match('index.html')));return;}
  if(/\/img\//.test(r.url))e.respondWith(caches.match(r).then(h=>h||fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(IMG).then(c=>c.put(r,y));}return x;})));
  else e.respondWith(caches.match(r).then(h=>h||fetch(r)));});
self.addEventListener('message',e=>{if(e.data!=='guardar-todo')return;const p=e.ports[0];e.waitUntil((async()=>{const c=await caches.open(IMG);let n=0;for(const u of IMGS){try{if(!await c.match(u))await c.add(u);n++;}catch(x){}if(n%10===0)p.postMessage({n,N:IMGS.length});}p.postMessage({n,N:IMGS.length,fin:true});})());});
