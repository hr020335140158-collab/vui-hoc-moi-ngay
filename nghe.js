'use strict';
/* Nghe bé nói và chấm điểm. Dùng bộ nhận giọng nói của trình duyệt (Chrome Android gửi tiếng nói tới Google để nhận chữ);
   app không ghi âm, không lưu tiếng nói. */
const NhanGiong = window.SpeechRecognition || window.webkitSpeechRecognition;
let mayNghe = null;
function thoiNghe() { const m = mayNghe; mayNghe = null; try { m?.abort(); } catch { /* đã tắt */ } }

// Trả { cau: [các cách máy nghe được] } hoặc { loi: 'im' | 'cam' | 'mang' | 'huy' }
function ngheCon(ma) {
  return new Promise(xong => {
    if (!NhanGiong) return xong({ loi: 'cam' });
    thoiNghe();
    const m = mayNghe = new NhanGiong();
    m.lang = ma === 'en' ? 'en-US' : 'vi-VN';
    m.maxAlternatives = 5; m.interimResults = false; m.continuous = false;
    let kq = null;
    const het = setTimeout(() => { try { m.stop(); } catch { /* đã tắt */ } }, 8000);
    const chot = setTimeout(() => ra({ loi: 'im' }), 12000);
    const ra = v => { clearTimeout(het); clearTimeout(chot); if (mayNghe === m) mayNghe = null; xong(v); };
    m.onresult = e => { kq = { cau: [...e.results[0]].map(a => a.transcript) }; };
    m.onerror = e => { kq ||= { loi: { 'not-allowed': 'cam', 'service-not-allowed': 'cam', 'audio-capture': 'cam', 'language-not-supported': 'cam', network: 'mang', aborted: 'huy' }[e.error] || 'im' }; };
    m.onend = () => ra(kq || { loi: 'im' });
    try { m.start(); } catch { ra({ loi: 'im' }); }
  });
}

/* ---------- Chấm điểm 0–10 ---------- */
const SO = { vi: ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười'], en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'] };
const DONG_AM = { b: 'bee', be: 'bee', c: 'see', sea: 'see', son: 'sun', right: 'write', red: 'read', reed: 'read', knows: 'nose', by: 'buy' };
const boDau = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
function tach(cau, ma) {
  if (ma === 'vi') cau = cau.replace(/\+/g, ' cộng ').replace(/(\d)\s*[-−–]\s*(?=\d)/g, '$1 trừ ').replace(/=/g, ' bằng '); // máy nghe hay trả "3+2=5"
  return cau.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean).map(t => {
    t = SO[ma][t] || t; // máy nghe hay trả số: "10" thay cho "ten"
    if (ma === 'en') return DONG_AM[t] || t;
    return t.replace(/^tr/, 'ch').replace(/^s/, 'x').replace(/^gi(?=\p{L})/u, 'd').replace(/^r/, 'd'); // giọng Bắc đọc giống nhau
  });
}
function khoangCach(a, b) {
  let d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const m = [i];
    for (let j = 1; j <= b.length; j++) m[j] = Math.min(d[j] + 1, m[j - 1] + 1, d[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    d = m;
  }
  return d[b.length];
}
function giong(a, b) {
  if (a === b) return 1;
  const x = boDau(a), y = boDau(b);
  if (x === y) return 0.75; // đúng tiếng, lệch dấu
  return 0.65 * (1 - khoangCach(x, y) / Math.max(x.length, y.length));
}
function chamDiem(mau, cacCau, ma) {
  const can = tach(mau, ma);
  if (!can.length) return 0;
  return Math.max(0, ...cacCau.map(c => {
    const co = tach(c, ma);
    if (!co.length) return 0;
    const lien = can.length === 1 ? giong(can[0], co.join('')) : 0; // máy nghe tách một từ thành nhiều mảnh
    return Math.round(10 * Math.max(lien, can.reduce((t, x) => t + Math.max(...co.map(y => giong(x, y))), 0) / can.length));
  }));
}
const soSao = d => d >= 8 ? 3 : d >= 5 ? 2 : 1;
