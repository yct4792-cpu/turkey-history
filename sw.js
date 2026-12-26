// 离线缓存：本站文件先用缓存打开，同时在后台更新
const C = 'tr-history-v2';
const CORE = ['./','index.html','app.js','map-base.js','data-periods.js','data-places.js','data-rulers-a.js','data-rulers-b.js','data-rulers-c.js','data-events.js','data-events-more.js','data-people.js','data-laws.js','data-world.js','data-stories.js','data-rel.js','data-en.js','data-misc.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(C).then(c => c.match(e.request, {ignoreSearch: true}).then(hit => {
    const net = fetch(e.request).then(r => { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  })));
});
