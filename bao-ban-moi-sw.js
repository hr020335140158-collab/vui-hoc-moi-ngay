// Phần chạy nền của bao-ban-moi.js: Chrome Android tự gọi theo lịch của nó, kể cả khi app đóng.
self.addEventListener('periodicsync', e => {
  if (e.tag !== 'ban-moi') return;
  e.waitUntil((async () => {
    const goc = new URL(self.registration.scope).pathname;
    const kho = await caches.open('ban-moi');
    const m = await (await fetch(goc + 'phien-ban.json', { cache: 'no-store' })).json();
    const cu = await kho.match(goc + 'da-xem');
    if (!cu || m.luc <= +(await cu.text())) return;
    await self.registration.showNotification(m.ten + ' có bản mới', { body: m.ghiChu, icon: 'icon-192.png', tag: 'ban-moi' });
    await self.navigator.setAppBadge?.().catch(() => {});
    await kho.put(goc + 'da-xem', new Response(String(m.luc)));
  })());
});
self.addEventListener('notificationclick', e => {
  if (e.notification.tag !== 'ban-moi') return;
  e.notification.close();
  e.waitUntil((async () => {
    const ds = await self.clients.matchAll({ type: 'window' });
    return ds[0] ? ds[0].focus() : self.clients.openWindow(self.registration.scope);
  })());
});
