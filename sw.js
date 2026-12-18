const C='voiceboard-v36',FILES=['./','index.html','manifest.json','favicon.ico','icon.svg','icon-120.png','icon-152.png','icon-167.png','icon-180.png','icon-192.png','icon-256.png','icon-384.png','icon-512.png','icon-maskable-192.png','icon-maskable-512.png','font-400.woff2','font-700.woff2','privacy.html','accessibility.html','terms.html','licenses.html'];
/* SmileTalk offline helper. Only keeps this app's own files. Nothing is sent anywhere. */
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const same=u=>new URL(u).origin===self.location.origin;
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!same(r.url))return;
 if(r.mode==='navigate'){e.respondWith(fetch(r,{cache:'no-cache'}).then(n=>{if(n.ok&&n.type==='basic'){const cp=n.clone();caches.open(C).then(c=>c.put('index.html',cp))}return n}).catch(()=>caches.match('index.html')));return}
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(x=>x||fetch(r).then(n=>{if(n.ok&&n.type==='basic'&&FILES.some(f=>r.url.endsWith('/'+f))){const cp=n.clone();caches.open(C).then(c=>c.put(r,cp))}return n})))});
