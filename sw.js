/* BTS GROUP (ໜ້າລວມ) — service worker: ເກັບໜ້າລວມ + ໄອຄອນ ໄວ້ເປີດໄວ.
   ຈັດການສະເພາະໄຟລ໌ຂອງໜ້າລວມເອງ — ແອັບຍ່ອຍ (finance/, warehouse/ ...) ໃຊ້ service worker ຂອງມັນເອງ */
const CACHE = 'bts-portal-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon-32.png', './logo.png'];
const ROOT = new URL('./', self.location).pathname;
const OWN = new Set(SHELL.map(p => new URL(p, self.location).pathname));

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('bts-portal-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !OWN.has(u.pathname)) return;
  if (u.pathname === ROOT || u.pathname === ROOT + 'index.html') {   // ໜ້າລວມ: ລຸ້ນໃໝ່ຈາກເນັດກ່ອນ, ບໍ່ມີເນັດ → ທີ່ເກັບໄວ້
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put('./index.html', c)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
