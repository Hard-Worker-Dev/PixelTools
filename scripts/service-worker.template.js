/* Generated from the exact production build. Don't edit dist/sw.js directly. */
const PREFIX="pixeltools-app-";
const REVISION=__PIXELTOOLS_REVISION_JSON__;
const PRECACHE=__PIXELTOOLS_PRECACHE_JSON__;
const CACHE=PREFIX+REVISION;
const ASSETS=new Set(PRECACHE);

// Atomic precache. A failed download keeps the previous installed app active.
// Do not skipWaiting: a running image export must not be disrupted by an upgrade.
self.addEventListener("install", event => {
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    try{
      await Promise.all(PRECACHE.map(async path=>{
        const req=new Request(path,{cache:"reload",credentials:"same-origin"});
        const response=await fetch(req);
        if(!response.ok || new URL(response.url).origin!==self.location.origin)throw new Error("Unavailable offline asset: "+path);
        await cache.put(path,response);
      }));
    }catch(error){
      await caches.delete(CACHE);
      throw error;
    }
  })());
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    await Promise.all((await caches.keys()).filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET")return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;
  let path=url.pathname;
  if(request.mode==="navigate"){
    if(path==="/index.html")path="/";
    else if(path.endsWith("/index.html"))path=path.slice(0,-10);
    else if(!path.endsWith("/")&&ASSETS.has(path+"/"))path+="/";
    // Query-based tool deep links share the cached SPA shell. Unknown routes
    // are never rewritten silently; only known app pages are precached.
    if(!ASSETS.has(path))return;
  }else if(!ASSETS.has(path))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const cached=await cache.match(path);
    // If storage was unexpectedly evicted, try network; never cache user files,
    // blob URLs, arbitrary query parameters, uploads or third-party requests.
    return cached || fetch(request);
  })());
});
