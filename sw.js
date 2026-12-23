// Có mạng: luôn lấy bản mới. Mất mạng: dùng bản đã lưu lần trước.
const KHO = 'vui-hoc-v7';
const CO_BAN = ['./', 'style.css', 'nghe.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'bai/index.json', 'hoc-bu/index.json', 'tieng/ds.json',
  'chuoi/viet.json', 'chuoi/toan.json', 'chuoi/anh.json', 'hinh/soc.svg', 'hinh/tieng-viet.svg', 'hinh/toan.svg', 'hinh/tieng-anh.svg', 'hinh/hom-nay.svg', 'hinh/qua.svg', 'hinh/cha-me.svg', 'hinh/kiem-tra.svg', 'hinh/kiem-tra-thang.svg', 'hinh/tron.svg', 'hinh/vuong.svg', 'hinh/tam-giac.svg', 'hinh/chu-nhat.svg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(KHO).then(c => c.addAll(CO_BAN)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ds => Promise.all(ds.filter(k => k.startsWith('vui-hoc-') && k !== KHO).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith('http')) return;
  const tieng = new URL(r.url).pathname.endsWith('.mp3');
  const cungNha = new URL(r.url).origin === location.origin;
  e.respondWith((async () => {
    const kho = await caches.open(KHO);
    const cu = await kho.match(r);
    if ((!cungNha || tieng) && cu) return cu; // phông chữ và giọng đọc không đổi
    try {
      const moi = await fetch(r, cungNha ? { cache: 'no-cache' } : undefined);
      if (moi.ok) await kho.put(r, moi.clone());
      return moi;
    } catch (loi) {
      if (cu) return cu;
      throw loi;
    }
  })());
});
importScripts('bao-ban-moi-sw.js');
