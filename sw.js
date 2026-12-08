/* Zaghloul service worker — version 2.0.0. Bump VERSION on every release: the app then shows “update available”. */
const VERSION='2.0.0',CACHE='zaghloul-'+VERSION,FONTS='zaghloul-fonts';
const CORE=["./", "index.html", "app.css", "manifest.json", "privacy.html", "install.html", "pages.css", "icon-180.png", "icon-192.png", "icon-512.png", "countries.js", "core.js", "data.js", "i18n.js", "lock.js", "app-main.js", "app-chat.js", "tests.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(u=>new Request(u.endsWith('.js')?u+'?v='+VERSION:u,{cache:'reload'})))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('zaghloul-')&&x!==CACHE&&x!==FONTS).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin.includes('fonts.g')){e.respondWith(caches.open(FONTS).then(async c=>{const m=await c.match(r);const f=fetch(r).then(res=>{c.put(r,res.clone());return res}).catch(()=>m);return m||f}));return}
  if(u.origin!==location.origin)return;
  if(r.mode==='navigate'){e.respondWith(caches.match('index.html').then(m=>m||fetch(r)).catch(()=>fetch(r)));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok&&!u.pathname.includes('splash-')){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(w=>w.length?w[0].focus():self.clients.openWindow('./')))});
