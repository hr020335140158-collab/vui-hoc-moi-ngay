'use strict';
const app = document.getElementById('app');
const HOM_NAY = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); };
const TEM = ['🦄','🚀','🌈','🐬','🦋','🍓','🎈','🐼','🌻','🦖','⛵','🐳','🎠','🍦','🦁','⭐'];
const KHEN = ['Giỏi quá!', 'Đúng rồi!', 'Tuyệt vời!', 'Con làm hay lắm!'];
// Câu cố định của app; cong-cu/thu-tieng.mjs đọc mảng này để thu giọng
const CAU = { thu: 'Chưa đúng rồi. Con thử lại nhé!', chao: 'Chào con! Hôm nay mình cùng học nhé.', qua: 'Con học xong rồi! Đây là quà của con.', on: 'Con ôn bài giỏi lắm!', noiTo: 'Con nói to lên nhé!', coGang: 'Con cố gắng lắm rồi! Mình học tiếp nhé.', tiep: 'Mình học tiếp nhé!' };
const MON = { viet: ['Tiếng Việt', '📚'], anh: ['Tiếng Anh', '🔤'] };
const monCua = ma => /^ta-|-anh$/.test(ma) ? 'anh' : 'viet';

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
const duongBai = ma => /^\d/.test(ma) ? `bai/${ma}.json` : `hoc-bu/${ma}.json`;
const ngayViet = n => n.slice(0, 10).split('-').reverse().slice(0, 2).join('/');
function ga(co = 72) {
  const d = el('div', { class: 'ga', 'aria-hidden': 'true' });
  d.innerHTML = `<svg width="${co}" height="${co}" viewBox="0 0 100 100"><path d="M46 16q-6-12 4-14 0 6 6 4 6 4-2 12z" fill="#E9552F"/><circle cx="50" cy="56" r="40" fill="#FFC629"/><circle cx="35" cy="50" r="6" fill="#17324D"/><circle cx="65" cy="50" r="6" fill="#17324D"/><circle cx="37" cy="48" r="2" fill="#fff"/><circle cx="67" cy="48" r="2" fill="#fff"/><path d="M41 60h18L50 73z" fill="#E9552F"/></svg>`;
  return d;
}

/* ---------- Giọng nói ---------- */
const coGiong = 'speechSynthesis' in window;
const timGiong = ma => coGiong ? speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith(ma)) : null;
if (coGiong) speechSynthesis.getVoices();
/* Mỗi câu có một file thu sẵn tieng/<mã>.mp3. Chưa có file thì mới nhờ giọng đọc của máy. */
function maTieng(ma, chu) {
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(ma + '|' + chu.normalize('NFC'))) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  return h.toString(16).padStart(8, '0');
}
const khoTieng = new Map();
const coThu = fetch('tieng/ds.json').then(r => r.ok ? r.json() : []).then(d => new Set(d)).catch(() => new Set());
function taiTieng(ma, chu) {
  const k = maTieng(ma, chu);
  if (!khoTieng.has(k)) khoTieng.set(k, coThu.then(ds => ds.has(k) ? fetch(`tieng/${k}.mp3`) : null).then(r => r?.ok ? r.blob() : null).then(b => b && URL.createObjectURL(b)).catch(() => { khoTieng.delete(k); return null; }));
  return khoTieng.get(k);
}
const loa = new Audio();
let luotNoi = 0, dungCho = null;
const ketThucCua = (gan, ms) => new Promise(r => { dungCho = r; gan(r); setTimeout(r, ms); });
async function doc(ma, chu, luot) {
  const f = await taiTieng(ma, chu);
  if (luot !== luotNoi) return;
  if (f) {
    try {
      loa.src = f;
      await loa.play();
      await ketThucCua(r => { loa.onended = loa.onerror = r; }, 15000);
      return;
    } catch { if (luot !== luotNoi) return; }
  }
  if (!coGiong) return;
  const u = new SpeechSynthesisUtterance(chu);
  u.lang = ma === 'en' ? 'en-US' : 'vi-VN'; u.rate = ma === 'en' ? 0.75 : 0.85; u.pitch = 1.1;
  const v = timGiong(ma); if (v) u.voice = v;
  await ketThucCua(r => { u.onend = u.onerror = r; speechSynthesis.speak(u); }, 1500 + chu.length * 110);
}
function imLang() { luotNoi++; thoiNghe(); loa.pause(); if (coGiong) speechSynthesis.cancel(); dungCho?.(); dungCho = null; }
async function noi(cau, en) { // en: từ tiếng Anh đọc sau câu tiếng Việt
  imLang();
  const luot = luotNoi;
  await cho(60);
  for (const [ma, chu] of [['vi', cau], ['en', en]]) if (chu && luot === luotNoi) await doc(ma, chu, luot);
}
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

// Vì sao máy có thể không đọc được: trả câu báo cho bố mẹ, hoặc '' nếu ổn
async function loiGiong() {
  if ((await coThu).size) return '';
  if (!coGiong) return 'Cửa sổ này không phát được giọng đọc. Bố mẹ mở app bằng Chrome, không mở từ trong Zalo.';
  for (let i = 0; i < 15 && !speechSynthesis.getVoices().length; i++) await cho(200); // Android nạp giọng chậm
  return timGiong('vi') ? '' : 'Điện thoại chưa có giọng đọc tiếng Việt. Vào Cài đặt, tìm “chuyển văn bản thành giọng nói”, chọn công cụ của Google, bấm bánh răng, Cài đặt dữ liệu giọng nói, tải Tiếng Việt. Xong thì đóng app mở lại.';
}

/* ---------- Tải bài ---------- */
const taiJson = async d => { const r = await fetch(d); if (!r.ok) throw new Error(d + ' ' + r.status); return r.json(); };

/* ---------- Trang đầu: mỗi môn một thẻ ---------- */
let danhSach = [], hocBu = [];
const cuaMon = (ds, mon) => ds.filter(b => monCua(b.ngay) === mon);
const keTiep = mon => { const { xong = {} } = nho.doc(); return cuaMon(hocBu, mon).find(b => !xong[b.ngay]); };
async function trangDau() {
  phien++; imLang();
  try { danhSach = (await taiJson('bai/index.json')).filter(b => b.ngay.slice(0, 10) <= HOM_NAY()); }
  catch { if (!danhSach.length) return baoLoi(); }
  hocBu = await taiJson('hoc-bu/index.json').catch(() => hocBu);
  const { xong = {}, tem = [] } = nho.doc();
  const theMon = mon => {
    const [ten] = MON[mon], moi = cuaMon(danhSach, mon)[0] || keTiep(mon) || cuaMon(hocBu, mon)[0];
    if (!moi) return '';
    const tat = [...cuaMon(danhSach, mon), ...cuaMon(hocBu, mon)];
    return el('section', { class: 'mon ' + mon },
      el('button', { class: 'homnay', onclick: () => moBai(moi.ngay, trangDau) },
        el('span', { class: 'tenmon' }, ten),
        el('span', { class: 'hinh' }, moi.hinh),
        el('span', { class: 'ten' }, moi.tieuDe),
        el('span', { class: 'bam' }, xong[moi.ngay] ? 'Học lại' : 'Bắt đầu')),
      el('button', { class: 'bu', onclick: () => trangMon(mon) }, el('span', { class: 'hinh' }, '🎒'),
        el('span', {}, 'Bài khác', el('small', {}, `Đã học ${tat.filter(b => xong[b.ngay]).length} trên ${tat.length} bài`))));
  };
  if (!danhSach.length && !hocBu.length) return baoLoi('Chưa có bài nào. Bố mẹ kiểm tra lại giúp con nhé.');
  const khungLoi = el('p', { class: 'baoloi', hidden: true });
  loiGiong().then(c => { khungLoi.textContent = c; khungLoi.hidden = !c; });
  app.replaceChildren(
    el('div', { class: 'chao' }, ga(76), el('h1', {}, 'Chào con! Mình cùng học nhé')),
    khungLoi,
    el('div', { class: 'haimon' }, theMon('viet'), theMon('anh')),
    el('h2', { class: 'muc' }, 'Quà của con'),
    tem.length ? el('div', { class: 'tem' }, ...tem.map(t => el('span', {}, t)))
      : el('p', { class: 'trong' }, 'Học xong một bài, con được một món quà.'),
    el('div', { class: 'chanTrang' }, el('button', { class: 'phu', onclick: gocBoMe }, 'Góc bố mẹ'))
  );
  scrollTo(0, 0);
}

/* ---------- Trang một môn: bài hằng ngày và học bù ---------- */
function trangMon(mon) {
  phien++; imLang();
  const { xong = {} } = nho.doc(), sau = keTiep(mon), ve = () => trangMon(mon);
  const luoi = (ten, ds) => ds.length ? [el('h2', { class: 'muc' }, `${ten}: ${ds.filter(b => xong[b.ngay]).length} trên ${ds.length}`),
    el('div', { class: 'ds' }, ...ds.map(b => el('button', { class: 'o' + (b === sau ? ' sau' : xong[b.ngay] ? ' roi' : ''), onclick: () => moBai(b.ngay, ve) },
      el('span', { class: 'hinh' }, b.hinh), b.tieuDe,
      el('small', {}, [/^\d/.test(b.ngay) ? ngayViet(b.ngay) : '', b === sau ? 'Học tiếp bài này' : xong[b.ngay] ? 'Đã học' : ''].filter(Boolean).join(' · ')))))] : [];
  app.replaceChildren(
    el('div', { class: 'thanh' }, el('button', { class: 'thoat', 'aria-label': 'Quay lại', onclick: trangDau }, '✕'), el('h1', {}, MON[mon][0])),
    ...luoi('Bài mới', cuaMon(danhSach, mon)), ...luoi('Học bù', cuaMon(hocBu, mon)));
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
  const daBu = hocBu.filter(b => xong[b.ngay]).reverse().sort((a, b) => (xong[b.ngay].luc || 0) - (xong[a.ngay].luc || 0));
  const ds = await Promise.all([...danhSach.slice(0, 7), ...daBu.slice(0, 10)].map(b => taiJson(duongBai(b.ngay)).catch(() => null)));
  for (const b of ds.filter(Boolean)) {
    const kq = xong[b.ngay];
    khoi.append(el('section', { class: 'bome' },
      el('h2', {}, `${/^\d/.test(b.ngay) ? ngayViet(b.ngay) : 'Học bù'}, ${MON[monCua(b.ngay)][0]}: ${b.tieuDe}`),
      el('p', {}, b.tomTat),
      el('p', {}, !kq ? 'Con chưa học bài này.' : kq.kho.length ? 'Con đã học. Chỗ cần luyện thêm:' : 'Con đã học, làm đúng ngay từ lần đầu.'),
      kq?.diem !== undefined ? el('p', {}, `Điểm đọc: ${kq.diem} trên 10.${kq.yeu?.length ? ' Cần luyện: ' + kq.yeu.join('; ') + '.' : ''}`) : null,
      kq && kq.kho.length ? el('ul', {}, ...kq.kho.map(k => el('li', {}, k))) : null));
  }
  const loi = await loiGiong(), p0 = el('p', {}, loi || 'App có sẵn giọng đọc. Không nghe thấy thì tăng âm lượng nhạc (Media) và tắt chế độ im lặng.');
  khoi.append(el('section', { class: 'bome' }, el('h2', {}, 'Giọng đọc'), p0,
    el('button', { class: 'nut', onclick: () => noi(CAU.chao, 'Hello!') }, 'Nghe thử'),
    el('p', { class: 'trong' }, 'Giọng tiếng Việt: Piper, bộ tiếng nói VAIS-1000 (CC BY 4.0), đã chỉnh tốc độ và âm lượng.')));
  const nutMic = el('button', { class: 'nut', onclick: () => { nho.ghi({ tatMic: !nho.doc().tatMic }); ghiMic(); } });
  const ghiMic = () => { nutMic.textContent = nho.doc().tatMic ? 'Bật nghe con đọc' : 'Tắt nghe con đọc'; };
  ghiMic();
  khoi.append(el('section', { class: 'bome' }, el('h2', {}, 'Nghe con đọc và chấm điểm'),
    el('p', {}, NhanGiong ? 'Đọc mẫu xong, app tự bật micro nghe con nói rồi chấm từ 0 đến 10. Trình duyệt gửi tiếng nói tới dịch vụ nhận giọng nói (Chrome dùng của Google) để đổi thành chữ, nên cần có mạng. App không ghi âm và không lưu tiếng của con. Điểm cho biết máy nghe ra đúng từ hay không, chưa thay được cô nghe phát âm.'
      : 'Trình duyệt này không nghe được giọng nói. Bố mẹ mở app bằng Chrome.'), NhanGiong ? nutMic : null));
}

/* ---------- Chạy một bài ---------- */
let veTruoc = trangDau; // nút ✕ trong bài: quay về trang đã mở bài
let diemDoc = []; // điểm các câu bé đọc trong bài đang học
let saoBai = 0; // tổng sao của bài đang học
let phien = 0; // đổi số là các việc đang chờ của bài cũ tự dừng
async function moBai(ngay, ve = trangDau) {
  const p = ++phien;
  veTruoc = ve;
  let b;
  try { b = await taiJson(duongBai(ngay)); } catch { return baoLoi(); }
  if (p !== phien) return;
  for (const c of b.bai) { taiTieng('vi', c.doc || c.loi); if (c.en) taiTieng('en', c.en); }
  KHEN.concat(CAU.thu).forEach(k => taiTieng('vi', k));
  const kho = []; diemDoc = []; saoBai = 0;
  for (let i = 0; i < b.bai.length; i++) {
    const saiLan = await motCau(b.bai[i], i, b.bai.length, p);
    if (p !== phien) return;
    if (saiLan > 0) kho.push([b.bai[i].doc || b.bai[i].loi, b.bai[i].en].filter(Boolean).join(': '));
  }
  ketThuc(ngay, kho);
}

function motCau(c, i, tong, p) {
  return new Promise(xongCau => {
    let sai = 0, daXong = false;
    const con = ga(72);
    const san = el('div', { class: 'san' });
    const chuDe = el('p', { hidden: true }, c.loi);
    const bao = el('div', { class: 'bao', role: 'status' });
    let tatBao;
    const hienBao = (loai, hinh, chu) => { clearTimeout(tatBao); bao.className = 'bao hien ' + loai; bao.replaceChildren(el('span', { class: 'hinh' }, hinh), el('b', {}, chu)); };
    const nutLoa = el('button', { class: 'loa', 'aria-label': 'Nghe lại: ' + c.loi, onclick: () => { if (!daXong) (san.ngheLai || docDe)(); } });
    nutLoa.innerHTML = '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="#fff"/><path d="M16.5 9a4.5 4.5 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg>';
    app.replaceChildren(
      el('div', { class: 'thanh' },
        el('button', { class: 'thoat', 'aria-label': 'Về trang đầu', onclick: veTruoc }, '✕'),
        el('div', { class: 'hat', role: 'img', 'aria-label': `Câu ${i + 1} trên ${tong}` },
          ...Array.from({ length: tong }, (_, k) => el('i', { class: k < i ? 'xong' : k === i ? 'nay' : '' }))),
        con),
      el('div', { class: 'de' }, nutLoa, chuDe),
      san, bao);
    loiGiong().then(l => { chuDe.hidden = !l; }); // chỉ hiện chữ khi máy không đọc được
    scrollTo(0, 0);
    const docDe = () => noi(c.doc || c.loi, c.en);
    if (c.kieu !== 'doctheo') docDe();
    // sao: 1–3; 0 là chưa đạt nhưng cho qua. Mặc định tính theo số lần sai
    const dung = async (khen, sao = Math.max(1, 3 - sai)) => {
      if (daXong || p !== phien) return;
      daXong = true; saoBai += sao; if (sao) ting(true); con.classList.add('nhay');
      const cau = typeof khen === 'string' ? khen : KHEN[Math.floor(Math.random() * KHEN.length)];
      hienBao(sao ? 'dung' : 'gang', sao ? '⭐'.repeat(sao) : '💪', sao ? cau : 'Con cố gắng lắm rồi!');
      await Promise.all([noi(cau), cho(1600)]);
      if (p === phien) xongCau(sai);
    };
    const baoSai = () => { ting(false); hienBao('sai', '🔄', 'Con thử lại nhé!'); tatBao = setTimeout(() => { bao.className = 'bao'; }, 1800); };
    san.baoSai = baoSai;
    const saiRoi = () => { if (daXong) return sai; sai++; baoSai(); noi(CAU.thu); return sai; };
    KIEU[c.kieu](c, san, dung, saiRoi, () => daXong, docDe);
  });
}

const matThe = t => typeof t === 'string'
  ? [el('span', { class: /\p{Extended_Pictographic}/u.test(t) ? 'hinh' : t.length > 4 ? 'chu dai' : 'chu' }, t)]
  : [t.hinh ? el('span', { class: 'hinh' }, t.hinh) : null, t.chu ? el('span', { class: 'chu' }, t.chu) : null];

const KIEU = {
  // Nghe mẫu, đọc theo; app tự nghe và chấm điểm. noi: phần bé cần nói (mặc định en hoặc chu)
  doctheo(c, san, dung, saiRoi, xong, docDe) {
    const ma = c.en ? 'en' : 'vi', mau = c.noi || c.en || c.chu, p = phien;
    const con = () => p === phien && san.isConnected && !xong();
    const chuMic = el('span', {}, 'Con nghe nhé');
    const mic = el('button', { class: 'mic', onclick: () => { if (!dangNghe) luot(false); } });
    mic.innerHTML = '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>';
    mic.append(chuMic);
    const sao = el('div', { class: 'sao', role: 'status' });
    const qua = el('button', { class: 'phu', onclick: () => { thoiNghe(); dangNghe = false; dung(CAU.tiep, 0); } }, 'Bỏ qua câu này');
    san.append(el('div', { class: 'lon' }, c.hinh ? el('div', { class: 'hinh' }, c.hinh) : null, el('div', { class: 'chu' }, c.chu)), sao, mic, qua);
    let dangNghe = false, lan = 0, im = 0, caoNhat = 0;
    san.ngheLai = () => mic.isConnected ? luot(true) : docDe();
    const khongNghe = nho.doc().tatMic || !NhanGiong;
    const boMic = cau => { mic.remove(); sao.textContent = cau; sao.classList.add('chuNho'); qua.textContent = 'Tiếp tục'; qua.className = 'nut'; };
    const luot = async docMau => {
      if (docMau) { chuMic.textContent = 'Con nghe nhé'; await docDe(); if (!con()) return; }
      if (dangNghe) return;
      imLang(); dangNghe = true; mic.classList.add('nghe'); chuMic.textContent = 'Con nói đi!';
      const kq = await ngheCon(ma);
      dangNghe = false; mic.classList.remove('nghe');
      if (!con()) return;
      if (kq.loi === 'cam') return boMic('Bố mẹ cho phép app dùng micro để nghe con đọc nhé.');
      if (kq.loi === 'mang') return boMic('Cần có mạng để app nghe con đọc.');
      if (kq.loi === 'huy') return; // đang nghe lại câu mẫu
      if (kq.loi) { // bé chưa nói: mời lại một lần, sau đó chờ bé bấm micro
        chuMic.textContent = 'Bấm vào đây rồi nói';
        if (kq.loi === 'im' && ++im === 1) { await noi(CAU.noiTo); if (con() && !dangNghe) luot(false); }
        return;
      }
      const d = chamDiem(mau, kq.cau, ma);
      lan++; caoNhat = Math.max(caoNhat, d);
      sao.replaceChildren(el('span', { class: 'hinh' }, '⭐'.repeat(soSao(d))), el('b', {}, d >= 5 ? `${d} điểm` : 'Con cố lên!')); // điểm thấp chỉ ghi ở Góc bố mẹ
      if (d >= 5 || lan >= 3) { diemDoc.push({ mau, d: caoNhat, nghe: kq.cau[0] }); return caoNhat < 5 ? dung(CAU.coGang, 0) : dung(null, soSao(caoNhat)); }
      chuMic.textContent = 'Con nghe lại nhé'; san.baoSai?.();
      await noi(CAU.thu); if (con()) luot(true);
    };
    if (khongNghe) { docDe(); boMic(NhanGiong ? 'Con đọc to cho bố mẹ nghe nhé.' : 'Máy này chưa nghe được con đọc. Bố mẹ mở app bằng Chrome nhé.'); } else luot(true);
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
  const tb = diemDoc.length ? Math.round(diemDoc.reduce((t, x) => t + x.d, 0) / diemDoc.length) : undefined;
  const cu = nho.doc(), lanDau = !cu.xong?.[ngay];
  const tem = cu.tem || [], qua = TEM[tem.length % TEM.length];
  nho.ghi({ xong: { ...cu.xong, [ngay]: { kho, luc: Date.now(), diem: tb, yeu: diemDoc.filter(x => x.d < 8).map(x => `${x.mau}: ${x.d} điểm`) } }, tem: lanDau ? [...tem, qua] : tem });
  const sau = /^\d/.test(ngay) ? null : keTiep(monCua(ngay));
  const loi = lanDau ? CAU.qua : CAU.on;
  app.replaceChildren(el('div', { class: 'het' }, el('div', { class: 'qua' }, lanDau ? qua : '👏'), el('h1', {}, loi),
    el('p', { class: 'diem' }, el('span', { class: 'hinh' }, '⭐'), `Con được ${saoBai} sao`),
    tb === undefined ? '' : el('p', { class: 'trong' }, `Điểm đọc: ${tb} trên 10`),
    sau ? el('button', { class: 'nut', onclick: () => moBai(sau.ngay, veTruoc) }, 'Bài tiếp theo') : '',
    el('button', { class: sau ? 'nut nhe' : 'nut', onclick: trangDau }, 'Về trang đầu')));
  noi(loi);
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
let ngayMo = HOM_NAY();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return imLang();
  if (HOM_NAY() !== ngayMo) { ngayMo = HOM_NAY(); trangDau(); } // sang ngày mới: lấy bài mới
});
trangDau();
