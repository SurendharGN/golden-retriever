const cacheName='golden-hour-v2'
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(['./','./app.js','./life.js','./retriever.js','./icon.png','./manifest.webmanifest'])).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 const r=e.request
 if(r.method!=='GET'||!r.url.startsWith(self.registration.scope)||r.url.endsWith('version.txt'))return
 e.respondWith((async()=>{
  const c=await caches.open(cacheName)
  try{
   const result=await fetch(r,{cache:'no-cache'})
   if(result.ok)await c.put(r,result.clone()).catch(()=>{})
   if(result.ok)return result
   return await c.match(r)||result
  }catch{return await c.match(r)||Response.error()}
 })())
}
