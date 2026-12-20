const V='pattiyan-v2';
const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','clips/manifest.js'];
self.addEventListener('install',e=>{e.waitUntil((async()=>{
  const c=await caches.open(V);await c.addAll(CORE);
  try{const t=await (await fetch('clips/manifest.js')).text();const f=[...new Set(t.match(/c[0-9a-f]{10}\.mp3/g)||[])];
    for(let i=0;i<f.length;i+=20)await Promise.all(f.slice(i,i+20).map(x=>c.add('clips/'+x).catch(()=>{})));}catch(e){}
  self.skipWaiting();})());});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V)await caches.delete(k);await self.clients.claim();})());});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);const page=e.request.mode==='navigate'||u.pathname.endsWith('index.html')||u.pathname.endsWith('manifest.webmanifest');
  if(page){e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(V).then(c=>c.put(page2(e.request),cp));return r;}).catch(()=>caches.match(page2(e.request))));return;}
  e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp));}return r;})));
});

function page2(r){return r.url.endsWith('manifest.webmanifest')?'manifest.webmanifest':'index.html';}
