// Báo bản mới cho app cài trên điện thoại (dùng chung mọi app; máy đăng tự chép vào, xem gan-bao-ban-moi.mjs).
// Đang mở app: thanh "Có bản mới" + nút Cập nhật. Vừa lên bản mới: báo một lần. App đóng: thông báo điện thoại (Chrome Android, đã bật).
(() => {
  const the = document.currentScript, dang = +the.dataset.luc;
  const goc = new URL('./', the.src).pathname, khoa = 'ban-moi:' + goc; // nhiều app chung một tên miền
  const nho = (k, v) => { try { return v === undefined ? localStorage.getItem(khoa + k) : localStorage.setItem(khoa + k, v); } catch { return null; } };
  const caiRoi = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const gio = l => new Date(l).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }).replace('-', '/');
  let thanh, deSau = 0;

  function hien(chu, nut, tuTat) {
    thanh?.remove();
    thanh = document.createElement('div');
    thanh.id = 'thanh-ban-moi';
    thanh.setAttribute('role', 'status');
    thanh.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483647;max-width:520px;margin:auto;padding:12px 14px;border-radius:14px;background:#0f3d3a;color:#fff;font:16px/1.4 system-ui,sans-serif;box-shadow:0 6px 24px #0006;display:flex;flex-wrap:wrap;gap:8px;align-items:center';
    const p = document.createElement('span');
    p.textContent = chu; p.style.cssText = 'flex:1 1 200px';
    thanh.append(p);
    nut.forEach(([ten, lam], i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = ten;
      b.style.cssText = 'min-height:44px;padding:0 16px;border-radius:10px;cursor:pointer;font:600 16px system-ui,sans-serif;' + (i ? 'background:transparent;color:#fff;border:1px solid #fff8' : 'background:#fff;color:#0f3d3a;border:0');
      b.onclick = () => { thanh.remove(); thanh = null; lam?.(); };
      thanh.append(b);
    });
    document.body.append(thanh);
    if (tuTat) { const t = thanh; setTimeout(() => { if (thanh === t) { t.remove(); thanh = null; } }, tuTat); }
  }

  async function daXem(luc) { // cho phần chạy nền biết bản đã xem, khỏi báo lại
    try { await (await caches.open('ban-moi')).put(goc + 'da-xem', new Response(String(luc))); } catch {}
  }
  async function kiem() {
    if (document.hidden || !navigator.onLine) return;
    try {
      const m = await (await fetch(goc + 'phien-ban.json', { cache: 'no-store' })).json();
      if (m.luc > dang && m.luc !== deSau) hien(`Có bản mới (${gio(m.luc)}). ${m.ghiChu}`, [['Cập nhật', () => location.reload()], ['Để sau', () => { deSau = m.luc; }]]);
    } catch {}
  }
  async function datNen() {
    try {
      const sw = await navigator.serviceWorker.ready;
      if (sw.periodicSync) await sw.periodicSync.register('ban-moi', { minInterval: 6 * 3600e3 });
    } catch {}
  }
  function moiBat() {
    if (!caiRoi || !('Notification' in window) || !('serviceWorker' in navigator)) return;
    if (Notification.permission === 'granted') return datNen();
    if (Notification.permission !== 'default' || nho(':khong-bat') || !('PeriodicSyncManager' in window)) return;
    setTimeout(() => { if (!thanh) hien('Bật thông báo trên điện thoại khi app có bản mới?', [
      ['Bật', async () => { if (await Notification.requestPermission() === 'granted') datNen(); }],
      ['Không', () => nho(':khong-bat', '1')]]); }, 10000);
  }

  const truoc = +nho('');
  if (truoc && truoc < dang) hien(`Đã cập nhật bản mới (${gio(dang)}). ${the.dataset.ghiChu}`, [['Đã rõ']], 10000);
  if (truoc < dang) nho('', dang);
  daXem(dang);
  navigator.clearAppBadge?.().catch(() => {});
  moiBat();
  kiem();
  setInterval(kiem, 5 * 60e3);
  document.addEventListener('visibilitychange', kiem);
})();
