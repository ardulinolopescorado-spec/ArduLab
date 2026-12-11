/* ArduLab: abre offline e pega a versão nova sempre que houver internet (rede primeiro, sem usar a cópia guardada pelo navegador). */
const C='ardulab-v36';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'].map(u=>new Request(u,{cache:'reload'}))).catch(()=>{})))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 /* motor 3D (three.js) do CDN: guarda depois da 1ª vez para o 3D abrir sem internet */
 if(u.origin==='https://cdn.jsdelivr.net'&&(u.pathname.startsWith('/npm/three@')||u.pathname.startsWith('/npm/jspdf@'))){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(x=>{const cp=x.clone();caches.open(C).then(c=>c.put(e.request,cp));return x})));return}
 if(u.origin!==location.origin)return;
 const html=e.request.mode==='navigate'||/\/$|\.html$|sw\.js$|manifest\.json$/.test(u.pathname);
 e.respondWith(fetch(e.request,html?{cache:'no-cache'}:{}).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))))});
