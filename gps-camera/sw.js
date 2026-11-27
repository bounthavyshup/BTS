const C='bts-camera-v2',T='bts-tiles-v1',MAXT=1500;
const A=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==T).map(x=>caches.delete(x)))));self.clients.claim()});
async function trim(){const c=await caches.open(T),k=await c.keys();for(let i=0;i<k.length-MAXT;i++)await c.delete(k[i])}
let n=0;
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  const put=(name,r)=>{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(name).then(c=>c.put(e.request,cp))}return r};
  if(u.origin===location.origin){
    // ເປີດເນັດກ່ອນ, ຖ້າອອບລາຍໃຊ້ຂໍ້ມູນທີ່ເກັບໄວ້ (ລວມທັງ projects.json)
    e.respondWith(fetch(e.request).then(r=>put(C,r)).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||caches.match('./index.html'))));
  }else if(/^(server\.arcgisonline\.com|tile\.openstreetmap\.org)$/.test(u.hostname)){
    // tile ແຜນທີ່: ໃຊ້ຂອງທີ່ເກັບໄວ້ກ່ອນ (ອອບລາຍໄດ້)
    e.respondWith(caches.open(T).then(c=>c.match(e.request)).then(m=>m||fetch(e.request).then(r=>{put(T,r);if(++n%50===0)trim();return r})));
  }else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>put(C,r))));
  }
});
