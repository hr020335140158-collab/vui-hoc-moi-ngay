'use strict';
const app = document.getElementById('app');
const HOM_NAY = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); };
const TEM = ['🦄','🚀','🌈','🐬','🦋','🍓','🎈','🐼','🌻','🦖','⛵','🐳','🎠','🍦','🦁','⭐'];
const KHEN = ['Giỏi quá!', 'Đúng rồi!', 'Tuyệt vời!', 'Con làm hay lắm!'];

/* ---------- Bộ nhớ trên máy ---------- */
const nho = {
  doc() { try { return JSON.parse(localStorage.getItem('vuihoc')) || {}; } catch { return {}; } },
  ghi(doi) { try { localStorage.setItem('vuihoc', JSON.stringify({ ...this.doc(), ...doi })); } catch { /* máy chặn lưu: vẫn học được */ } }
};

/* ---------- Tiện ích ---------- */
function el(the, thuoc = {}, ...con) {
  const e = document.createElement(the);
  for (const [k, v] of Object.entries(thuoc)) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== false) e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...con.filter(c => c !== null && c !== undefined));
  return e;
}
const tron = ds => { const a = [...ds]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cho = ms => new Promise(r => setTimeout(r, ms));
const ngayViet = n => n.split('-').reverse().slice(0, 2).join('/');
function ga(co = 72) {
  const d = el('div', { class: 'ga', 'aria-hidden': 'true' });
  d.innerHTML = `<svg width="${co}" height="${co}" viewBox="0 0 100 100"><path d="M46 16q-6-12 4-14 0 6 6 4 6 4-2 12z" fill="#E9552F"/><circle cx="50" cy="56" r="40" fill="#FFC629"/><circle cx="35" cy="50" r="6" fill="#17324D"/><circle cx="65" cy="50" r="6" fill="#17324D"/><circle cx="37" cy="48" r="2" fill="#fff"/><circle cx="67" cy="48" r="2" fill="#fff"/><path d="M41 60h18L50 73z" fill="#E9552F"/></svg>`;
  return d;
}

/* ---------- Giọng nói ---------- */
const coGiong = 'speechSynthesis' in window;
const timGiong = ma => coGiong ? speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith(ma)) : null;
const giongViet = () => timGiong('vi');
if (coGiong) speechSynthesis.getVoices();
let luotNoi = 0;
async function noi(cau, en) { // en: từ tiếng Anh đọc sau câu tiếng Việt
  if (!coGiong || !cau) return;
  const luot = ++luotNoi;
  speechSynthesis.cancel();
  await cho(60);
  if (luot !== luotNoi) return;
  for (const [chu, ma, vung] of [[cau, 'vi', 'vi-VN'], [en, 'en', 'en-US']]) {
    if (!chu || luot !== luotNoi) continue;
    const u = new SpeechSynthesisUtterance(chu);
    u.lang = vung; u.rate = ma === 'en' ? 0.75 : 0.85; u.pitch = 1.1;
    const v = timGiong(ma); if (v) u.voice = v;
    await Promise.race([new Promise(r => { u.onend = u.onerror = r; speechSynthesis.speak(u); }), cho(1500 + chu.length * 110)]);
  }
}
function imLang() { luotNoi++; if (coGiong) speechSynthesis.cancel(); }
let amThanh;
function ting(dung) {
  try {
    amThanh ||= new AudioContext();
    (dung ? [660, 880] : [260]).forEach((f, i) => {
      const o = amThanh.createOscillator(), g = amThanh.createGain(), t = amThanh.currentTime + i * 0.12;
      o.frequency.value = f; g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      o.connect(g).connect(amThanh.destination); o.start(t); o.stop(t + 0.26);
    });
  } catch { /* không có âm thanh cũng không sao */ }
}

/* ---------- Tải bài ---------- */
const taiJson = async d => { const r = await fetch(d); if (!r.ok) throw new Error(d + ' ' + r.status); return r.json(); };

/* ---------- Trang đầu ---------- */
let danhSach = [];
async function trangDau() {
  phien++; imLang();
  try { danhSach = (await taiJson('bai/index.json')).filter(b => b.ngay <= HOM_NAY()); }
  catch { if (!danhSach.length) return baoLoi(); }
  const { xong = {}, tem = [] } = nho.doc();
  const [moi, ...cu] = danhSach;
  if (!moi) return baoLoi('Chưa có bài nào. Bố mẹ kiểm tra lại giúp con nhé.');
  app.replaceChildren(
    el('div', { class: 'chao' }, ga(76), el('h1', {}, 'Chào con! Mình cùng học nhé')),
    el('button', { class: 'homnay', onclick: () => moBai(moi.ngay) },
      el('span', { class: 'hinh' }, moi.hinh),
      el('span', { class: 'ten' }, moi.tieuDe),
      el('span', { class: 'bam' }, xong[moi.ngay] ? 'Học lại' : 'Bắt đầu')),
    el('h2', { class: 'muc' }, 'Quà của con'),
    tem.length ? el('div', { class: 'tem' }, ...tem.map(t => el('span', {}, t)))
      : el('p', { class: 'trong' }, 'Học xong một bài, con được một món quà.'),
    ...(cu.length ? [el('h2', { class: 'muc' }, 'Bài hôm trước'),
      el('div', { class: 'ds' }, ...cu.slice(0, 14).map(b => el('button', { class: 'o', onclick: () => moBai(b.ngay) },
        el('span', { class: 'hinh' }, b.hinh), b.tieuDe, el('small', {}, ngayViet(b.ngay) + (xong[b.ngay] ? ' · đã học' : '')))))] : []),
    el('div', { class: 'chanTrang' }, el('button', { class: 'phu', onclick: gocBoMe }, 'Góc bố mẹ'))
  );
  scrollTo(0, 0);
}
function baoLoi(cau = 'Chưa tải được bài. Bố mẹ kiểm tra mạng giúp con nhé.') {
  app.replaceChildren(el('div', { class: 'het' }, ga(120), el('p', {}, cau), el('button', { class: 'nut', onclick: trangDau }, 'Thử lại')));
}

/* ---------- Góc bố mẹ ---------- */
async function gocBoMe() {
  const { xong = {} } = nho.doc();
  const khoi = el('div', {});
  app.replaceChildren(
    el('div', { class: 'thanh' }, el('button', { class: 'thoat', 'aria-label': 'Quay lại', onclick: trangDau }, '✕'), el('h1', {}, 'Góc bố mẹ')),
    khoi);
  const ds = await Promise.all(danhSach.slice(0, 7).map(b => taiJson(`bai/${b.ngay}.json`).catch(() => null)));
  for (const b of ds.filter(Boolean)) {
    const kq = xong[b.ngay];
    khoi.append(el('section', { class: 'bome' },
      el('h2', {}, `${ngayViet(b.ngay)}: ${b.tieuDe}`),
      el('p', {}, b.tomTat),
      el('p', {}, !kq ? 'Con chưa học bài này.' : kq.kho.length ? 'Con đã học. Chỗ cần luyện thêm:' : 'Con đã học, làm đúng ngay từ lần đầu.'),
      kq && kq.kho.length ? el('ul', {}, ...kq.kho.map(k => el('li', {}, k))) : null));
  }
  const tt = el('p', {}, giongViet() ? 'Máy có giọng đọc tiếng Việt.'
    : 'Chưa thấy giọng tiếng Việt. Vào Cài đặt của điện thoại, tìm “chuyển văn bản thành giọng nói”, chọn công cụ của Google rồi tải tiếng Việt.');
  khoi.append(el('section', { class: 'bome' }, el('h2', {}, 'Giọng đọc'), tt,
    el('button', { class: 'nut', onclick: () => noi('Chào con! Hôm nay mình cùng học nhé.') }, 'Nghe thử')));
}

/* ---------- Chạy một bài ---------- */
let phien = 0; // đổi số là các việc đang chờ của bài cũ tự dừng
async function moBai(ngay) {
  const p = ++phien;
  let b;
  try { b = await taiJson(`bai/${ngay}.json`); } catch { return baoLoi(); }
  if (p !== phien) return;
  const kho = [];
  for (let i = 0; i < b.bai.length; i++) {
    const saiLan = await motCau(b.bai[i], i, b.bai.length, p);
    if (p !== phien) return;
    if (saiLan > 0) kho.push(b.bai[i].loi);
  }
  ketThuc(ngay, kho);
}

function motCau(c, i, tong, p) {
  return new Promise(xongCau => {
    let sai = 0, daXong = false;
    const con = ga(72);
    const san = el('div', { class: 'san' });
    const loa = el('button', { class: 'loa', 'aria-label': 'Nghe lại', onclick: () => noi(c.doc || c.loi, c.en) });
    loa.innerHTML = '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="#fff"/><path d="M16.5 9a4.5 4.5 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg>';
    app.replaceChildren(
      el('div', { class: 'thanh' },
        el('button', { class: 'thoat', 'aria-label': 'Về trang đầu', onclick: trangDau }, '✕'),
        el('div', { class: 'hat', role: 'img', 'aria-label': `Câu ${i + 1} trên ${tong}` },
          ...Array.from({ length: tong }, (_, k) => el('i', { class: k < i ? 'xong' : k === i ? 'nay' : '' }))),
        con),
      el('div', { class: 'de' }, loa, el('p', {}, c.loi)),
      san);
    scrollTo(0, 0);
    noi(c.doc || c.loi, c.en);
    const dung = async () => {
      if (daXong || p !== phien) return;
      daXong = true; ting(true); con.classList.add('nhay');
      await Promise.all([noi(KHEN[Math.floor(Math.random() * KHEN.length)]), cho(1000)]);
      if (p === phien) xongCau(sai);
    };
    const saiRoi = () => { if (daXong) return sai; sai++; ting(false); noi('Con thử lại nhé!'); return sai; };
    KIEU[c.kieu](c, san, dung, saiRoi, () => daXong);
  });
}

const matThe = t => typeof t === 'string'
  ? [el('span', { class: /\p{Extended_Pictographic}/u.test(t) ? 'hinh' : t.length > 4 ? 'chu dai' : 'chu' }, t)]
  : [t.hinh ? el('span', { class: 'hinh' }, t.hinh) : null, t.chu ? el('span', { class: 'chu' }, t.chu) : null];

const KIEU = {
  // Nghe, nhìn hình rồi đọc theo
  doctheo(c, san, dung) {
    san.append(el('div', { class: 'lon' }, c.hinh ? el('div', { class: 'hinh' }, c.hinh) : null, el('div', { class: 'chu' }, c.chu)),
      el('button', { class: 'nut', onclick: dung }, 'Con đọc rồi'));
  },
  // Nghe câu hỏi, chọn một thẻ đúng
  chon(c, san, dung, saiRoi, xong) {
    if (c.hinh || c.chu) san.append(el('div', { class: 'lon nho' }, c.hinh ? el('div', { class: 'hinh' }, c.hinh) : null, c.chu ? el('div', { class: 'chu' }, c.chu) : null));
    luaChon(c.the, c.dung, san, dung, saiRoi, xong);
  },
  // Chạm từng hình để đếm, rồi chọn số
  dem(c, san, dung, saiRoi, xong) {
    let n = 0;
    san.append(el('div', { class: 'dem' }, ...Array.from({ length: c.so }, () => el('button', {
      'aria-label': 'Đếm', onclick(e) {
        const o = e.currentTarget; if (o.dataset.so || xong()) return;
        o.dataset.so = ++n; o.classList.add('roi'); noi(String(n));
      } }, c.hinh))));
    luaChon(c.the.map(String), c.the.indexOf(c.so), san, dung, saiRoi, xong);
  },
  // Chạm một thẻ bên trái, rồi thẻ hợp với nó bên phải
  ghep(c, san, dung, saiRoi) {
    let dangChon = null, con = c.cap.length;
    const bam = e => {
      const o = e.currentTarget;
      if (dangChon === o) { o.classList.remove('chon'); dangChon = null; return; }
      if (!dangChon || dangChon.dataset.cot === o.dataset.cot) {
        dangChon?.classList.remove('chon'); dangChon = o; o.classList.add('chon'); return;
      }
      const a = dangChon; dangChon = null; a.classList.remove('chon');
      if (a.dataset.k === o.dataset.k) {
        for (const x of [a, o]) { x.classList.add('dung'); x.disabled = true; }
        if (--con === 0) dung(); else ting(true);
      } else {
        saiRoi();
        for (const x of [a, o]) { x.classList.add('sai'); setTimeout(() => x.classList.remove('sai'), 600); }
      }
    };
    const cot = v => el('div', { class: 'cot' }, ...tron(c.cap.map((x, k) => [x[v], k])).map(([t, k]) =>
      el('button', { class: 'the', 'data-k': k, 'data-cot': v, onclick: bam }, ...matThe(t))));
    san.append(el('div', { class: 'cap' }, cot(0), cot(1)));
  },
  // Chạm các thẻ theo đúng thứ tự
  xep(c, san, dung, saiRoi) {
    let vt = 0, saiCho = 0;
    const o = c.thuTu.map(() => el('span', {}));
    const nut = tron(c.thuTu).map(t => el('button', { class: 'the', onclick(e) {
      const b = e.currentTarget;
      if (t === c.thuTu[vt]) {
        o[vt].textContent = t; o[vt].classList.add('co'); b.style.visibility = 'hidden'; vt++; saiCho = 0;
        nut.forEach(x => x.classList.remove('goiy'));
        if (vt === c.thuTu.length) dung(); else ting(true);
      } else {
        saiRoi(); b.classList.add('sai'); setTimeout(() => b.classList.remove('sai'), 600);
        if (++saiCho >= 2) nut.find(x => x.textContent === c.thuTu[vt]).classList.add('goiy');
      }
    } }, ...matThe(t)));
    san.append(el('div', { class: 'khay' }, ...o), el('div', { class: 'luoi' + (nut.length === 3 ? ' ba' : '') }, ...nut));
  },
  // Dùng ngón tay tô theo chữ hoặc số
  to(c, san, dung, saiRoi, xong) {
    const CO = 480; let NET = 58;
    const bang = el('canvas', { class: 'bang', width: CO, height: CO, 'aria-label': 'Tô chữ ' + c.chu });
    const g = bang.getContext('2d');
    let diem = [], cham = new Set(), truoc = null;
    const veMau = () => {
      g.clearRect(0, 0, CO, CO);
      g.fillStyle = '#C3DDEB'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      let co = 420; g.font = `400 ${co}px "Playpen Sans",sans-serif`;
      let m = g.measureText(c.chu);
      const rong = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, cao = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      co *= Math.min(370 / rong, 370 / cao); g.font = `400 ${co}px "Playpen Sans",sans-serif`;
      NET = Math.max(38, co * 0.08); // nét tay theo độ dày nét chữ
      m = g.measureText(c.chu);
      g.fillText(c.chu, CO / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, CO / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
      const px = g.getImageData(0, 0, CO, CO).data; diem = [];
      for (let y = 6; y < CO; y += 12) for (let x = 6; x < CO; x += 12) if (px[(y * CO + x) * 4 + 3] > 128) diem.push([x, y]);
      cham = new Set(); truoc = null;
    };
    const toaDo = e => { const r = bang.getBoundingClientRect(); return [(e.clientX - r.left) * CO / r.width, (e.clientY - r.top) * CO / r.height]; };
    const to = ([x, y]) => {
      const [a, b] = truoc || [x, y];
      g.strokeStyle = '#E9552F'; g.lineWidth = NET; g.lineCap = 'round'; g.beginPath(); g.moveTo(a, b); g.lineTo(x, y); g.stroke();
      const buoc = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / 10));
      for (let s = 0; s <= buoc; s++) {
        const u = a + (x - a) * s / buoc, v = b + (y - b) * s / buoc;
        diem.forEach(([m, n], k) => { if (Math.hypot(m - u, n - v) < NET * 0.62) cham.add(k); });
      }
      truoc = [x, y];
    };
    bang.addEventListener('pointerdown', e => { if (xong()) return; bang.setPointerCapture(e.pointerId); truoc = null; to(toaDo(e)); });
    bang.addEventListener('pointermove', e => { if (truoc && !xong()) to(toaDo(e)); });
    const nhac = () => { truoc = null; if (!xong() && diem.length && cham.size / diem.length >= 0.85) dung(); };
    bang.addEventListener('pointerup', nhac); bang.addEventListener('pointercancel', nhac);
    veMau();
    document.fonts?.load('400 100px "Playpen Sans"', c.chu).then(() => { if (!cham.size) veMau(); }).catch(() => {});
    san.append(bang, el('div', { class: 'hangnut' }, el('button', { class: 'nut nhe', onclick: () => { if (!xong()) veMau(); } }, 'Tô lại')));
  }
};

function luaChon(the, viTriDung, san, dung, saiRoi, xong) {
  const nut = tron(the.map((t, k) => [t, k])).map(([t, k]) => el('button', { class: 'the', 'data-dung': k === viTriDung ? '1' : undefined, onclick(e) {
    if (xong()) return;
    const b = e.currentTarget;
    if (k === viTriDung) { nut.forEach(x => x.classList.remove('goiy')); b.classList.add('dung'); dung(); return; }
    b.classList.add('sai'); setTimeout(() => b.classList.remove('sai'), 600);
    if (saiRoi() >= 2) nut.find(x => x.dataset.dung).classList.add('goiy');
  } }, ...matThe(t)));
  san.append(el('div', { class: 'luoi' + (the.length === 3 ? ' ba' : '') }, ...nut));
}

function ketThuc(ngay, kho) {
  const cu = nho.doc(), lanDau = !cu.xong?.[ngay];
  const tem = cu.tem || [], qua = TEM[tem.length % TEM.length];
  nho.ghi({ xong: { ...cu.xong, [ngay]: { kho } }, tem: lanDau ? [...tem, qua] : tem });
  const loi = lanDau ? 'Con học xong rồi! Đây là quà của con.' : 'Con ôn bài giỏi lắm!';
  app.replaceChildren(el('div', { class: 'het' }, el('div', { class: 'qua' }, lanDau ? qua : '👏'), el('h1', {}, loi),
    el('button', { class: 'nut', onclick: trangDau }, 'Về trang đầu')));
  noi(loi);
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
let ngayMo = HOM_NAY();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return imLang();
  if (HOM_NAY() !== ngayMo) { ngayMo = HOM_NAY(); trangDau(); } // sang ngày mới: lấy bài mới
});
trangDau();
