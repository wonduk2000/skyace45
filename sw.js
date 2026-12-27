// 화면과 코드는 항상 새것을 먼저 받고, 그림과 음악은 내용이 바뀔 때만 다시 받는다
const APP='sky-app',ART='sky-art-26ece331a5';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('sky-')&&n!==APP&&n!==ART).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);
  if(q.method!=='GET'||u.origin!==location.origin||q.headers.has('range')||/\.mp4$|version\.json$/.test(u.pathname))return;
  if(u.pathname.includes('/a/')){e.respondWith(caches.open(ART).then(async c=>{const h=await c.match(q);if(h)return h;const r=await fetch(q,{cache:'no-cache'});if(r.status===200)c.put(q,r.clone());return r}));return}
  e.respondWith((async()=>{const c=await caches.open(APP);const key=u.origin+u.pathname;try{const r=await fetch(u.href,{cache:'no-cache'});if(r.status===200)c.put(key,r.clone());return r}catch(x){const h=await c.match(key);if(h)return h;throw x}})())});
