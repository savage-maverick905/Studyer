const N='studyforge-v5',F=['./','index.html','style.css','parser.js','app.js','extras.js','more.js','ui.js','manifest.json','icon-192.png','icon-512.png'];
self.oninstall=e=>{self.skipWaiting();e.waitUntil(caches.open(N).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))))};
self.onactivate=e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==N).map(x=>caches.delete(x)))).then(()=>clients.claim()));
self.onfetch=e=>e.respondWith(fetch(e.request,{cache:'no-cache'}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
