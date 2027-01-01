// Use a new cache version and keep all runtime assets in this list for every release.
const CACHE="little-learning-adventures-v0.1.0",PREFIX="little-learning-adventures-";
const ASSETS=["./","./index.html","./src/styles.css","./src/app.js","./src/engine.js","./src/storage.js","./src/audio.js","./src/visuals.js","./src/drag.js","./src/updates.js","./src/release.js","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png","./icons/apple-touch-icon.png"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(path=>new Request(new URL(path,self.registration.scope),{cache:"reload"}))))));
self.addEventListener("message",event=>{
  if(event.data?.type==="ACTIVATE_UPDATE"&&event.source?.url?.startsWith(self.registration.scope))event.waitUntil(self.skipWaiting());
});
self.addEventListener("activate",event=>event.waitUntil(Promise.all([caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))),self.clients.claim()])));
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET"||!event.request.url.startsWith(self.registration.scope))return;
  event.respondWith(caches.open(CACHE).then(cache=>cache.match(event.request.mode==="navigate"?"./index.html":event.request)).then(hit=>hit||fetch(event.request)));
});
