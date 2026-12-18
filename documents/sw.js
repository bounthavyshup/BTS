/* BTS ເອກະສານ — service worker: ເກັບໜ້າແອບ + ໄອຄອນ ໄວ້ໃນເຄື່ອງ ເພື່ອເປີດໄວ ແລະ ສະແດງໜ້າແຈ້ງເຕືອນຕອນບໍ່ມີເນັດ */
const CACHE = 'bts-doc-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // ລະບົບເອກະສານ (Google) ໂຫຼດຈາກເນັດສະເໝີ
  if (e.request.mode === 'navigate') {   // ໜ້າແອບ: ເອົາລຸ້ນໃໝ່ຈາກເນັດກ່ອນ, ບໍ່ມີເນັດ → ໃຊ້ທີ່ເກັບໄວ້
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put('./index.html', c)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
