// LineUp service worker: makes the app open fast and work as an installed app.
// Live data (bookings, slots) always comes from the network and is never cached.
const VERSION='app-v5';
const SHELL=['/','/manifest.webmanifest','/icons/icon-192.png','/icons/icon-512.png','/icons/apple-touch-icon.png'];
const CDN='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js';
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll([...SHELL,CDN]).catch(()=>c.addAll(SHELL))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==VERSION).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.hostname.endsWith('supabase.co'))return;           // never cache live data
  if(r.mode==='navigate'){                                                  // app page: newest first, saved copy when offline
    e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(VERSION).then(x=>x.put('/',c));return res}).catch(()=>caches.match('/')));return;
  }
  if(u.origin===location.origin||r.url===CDN){                              // icons and the database library: saved copy first
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(VERSION).then(x=>x.put(r,c))}return res})));
  }
});
