// v2.4.5.1: network-first for online updates, offline cache fallback.
const CACHE='family-cfo-v4-0-0-stable';
const FILES=['./','./index.html','./style.css?v=4009','./app.js?v=4009','./js/ledger.js?v=4009','./js/forecast.js?v=4009','./js/migration.js?v=4009','./js/analytics.js?v=4009','./js/analysis-ui.js?v=4009','./js/profile.js?v=4009','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)));
 
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('family-cfo-')&&key!==CACHE).map(key=>caches.delete(key)))));
 
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||new URL(request.url).origin!==location.origin)return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const response=await fetch(request,{cache:'no-store'});
   if(response.ok)await cache.put(request,response.clone());
   return response;
  }catch(error){
   const cached=await cache.match(request,{ignoreSearch:false});
   if(cached)return cached;
   if(request.mode==='navigate'){const fallback=await cache.match('./index.html');if(fallback)return fallback;}
   throw error;
  }
 })());
});
