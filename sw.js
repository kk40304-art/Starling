const CACHE='mandarin-music-learning-v2.3.0', STATIC=/\/(index\.html|course-data\.js|voice-\d+\.js|pictures\.js|scene-assets\.js|music\.js|game\.js|manifest\.webmanifest|icon-(192|512)\.png)$/;
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('mandarin-music-learning-')&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope)||!(r.mode==='navigate'||STATIC.test(u.pathname)))return;
 event.respondWith((async()=>{const c=await caches.open(CACHE);try{let res=await fetch(r,{cache:'no-cache'});if(res.ok)await c.put(r,res.clone());return res}catch(e){let cached=await c.match(r);if(cached)return cached;if(r.mode==='navigate'){cached=await c.match(new URL('index.html',self.registration.scope).href);if(cached)return cached}throw e}})());
});
