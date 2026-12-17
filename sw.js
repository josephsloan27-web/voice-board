const C='voiceboard-v26',FILES=['./','index.html','manifest.json','favicon.ico','icon.svg','icon-120.png','icon-152.png','icon-167.png','icon-180.png','icon-192.png','icon-256.png','icon-384.png','icon-512.png','icon-maskable-192.png','icon-maskable-512.png','font-400.woff2','font-700.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
const put=(req,res)=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(C).then(c=>c.put(req,cp))}return res};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(n=>put(r,n)).catch(()=>caches.match(r).then(x=>x||caches.match('index.html'))));return}
 e.respondWith(caches.match(r).then(x=>x||fetch(r).then(n=>put(r,n))))});
