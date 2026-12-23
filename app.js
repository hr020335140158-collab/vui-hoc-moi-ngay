'use strict';
const app = document.getElementById('app');
const HOM_NAY = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); };
const TEM = ['🦄','🚀','🌈','🐬','🦋','🍓','🎈','🐼','🌻','🦖','⛵','🐳','🎠','🍦','🦁','⭐'];
// "Sóc" là tên ở nhà của bé, chị cho dùng 2026-12-22
const KHEN = ['Sóc giỏi quá!', 'Cô khen Sóc!', 'Sóc làm đúng rồi!', 'Sóc tuyệt vời!'];
const KHEN_DOC = ['Sóc đọc đúng rồi!', 'Sóc giỏi quá!', 'Cô khen Sóc!', 'Sóc đọc hay quá!']; // khen khi đọc
// Câu cố định của app; cong-cu/thu-tieng.mjs đọc mảng này để thu giọng
const CAU = { thu: 'Chưa đúng rồi. Sóc thử lại nhé!', chao: 'Chào Sóc! Hôm nay mình cùng học nhé.', qua: 'Sóc học xong rồi! Đây là quà của Sóc.', on: 'Sóc ôn bài giỏi lắm!', noiTo: 'Sóc nói to hơn một chút nhé!', coGang: 'Sóc cố gắng lắm rồi! Mình học tiếp nhé.', tiep: 'Mình học tiếp nhé!', cuoiGang: 'Sóc đã cố gắng rồi! Lần sau mình làm tốt hơn nữa nhé.', lamLai: 'Mình làm lại mấy câu khó nhé!', viet: 'Tiếng Việt', toan: 'Toán', anh: 'Tiếng Anh', homNay: 'Bài hôm nay', quaSoc: 'Quà của Sóc' };
// Bài Tiếng Anh: app nói hoàn toàn bằng tiếng Anh (chị dặn 2026-12-22)
const KHEN_EN = ['Great job!', 'Well done!', 'Excellent!', 'You did it!'];
const CAU_EN = { thu: 'Not quite. Try again!', qua: 'You finished the lesson! Here is a gift for you.', on: 'Wonderful! You did a great job!', noiTo: 'Speak louder, please!', coGang: 'Good try! Let\'s keep going.', tiep: 'Let\'s keep going!', cuoiGang: 'Good try! You will do even better next time.', lamLai: 'Let\'s try the hard ones again!' };
const CHU_EN = { 'Con nghe nhé': 'Listen', 'Sóc nói đi!': 'Your turn!', 'Bấm vào đây rồi nói': 'Tap and speak', 'Con nghe lại nhé': 'Listen again', 'Sóc cố lên!': 'Keep trying!', 'Sóc cố gắng lắm rồi!': 'Good try!',
  'Sóc thử lại nhé!': 'Try again!', 'Bỏ qua câu này': 'Skip', 'Tiếp tục': 'Next', 'Bài tiếp theo': 'Next lesson', 'Về đường học': 'Back to the map' };
let maNoi = 'vi'; // tiếng app đang nói: theo môn của bài đang mở
const cauNoi = k => (maNoi === 'en' ? CAU_EN : CAU)[k];
const khenNgay = doc => { const ds = maNoi === 'en' ? KHEN_EN : doc ? KHEN_DOC : KHEN; return ds[Math.floor(Math.random() * ds.length)]; };
const chuHien = s => maNoi === 'en' ? CHU_EN[s] || s : s;
const MON = { viet: ['Tiếng Việt', 'tieng-viet'], toan: ['Toán', 'toan'], anh: ['Tiếng Anh', 'tieng-anh'] };
const monCua = ma => /^[tc]a-|-anh(#|$)/.test(ma) ? 'anh' : /^ct-|-toan(#|$)/.test(ma) ? 'toan' : 'viet';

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
function ga(co = 72) { // bạn sóc, nhân vật chính
  return el('img', { class: 'ga', src: 'hinh/soc.svg', alt: '', width: co, height: co, draggable: 'false' });
}

/* ---------- Giọng nói ---------- */
const coGiong = 'speechSynthesis' in window;
const timGiong = ma => coGiong ? speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith(ma)) : null;
if (coGiong) speechSynthesis.getVoices();
/* Mỗi câu dẫn, mỗi từ có một file thu sẵn tieng/<mã>.mp3. Chưa có file thì mới nhờ giọng đọc của máy.
   Câu "lời dẫn: a, b, c" phát ghép từng mảnh, nên bài mới dùng từ có trong thư viện là có giọng ngay. */
function maTieng(ma, chu) {
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(ma + '|' + chu.normalize('NFC').toLowerCase().trim().replace(/[.!?]+$/, ''))) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  return h.toString(16).padStart(8, '0');
}
function phanCau(cau) { // → [[chữ, là nội dung chính]]
  const i = cau.indexOf(': ');
  return i < 0 ? [[cau, false]] : [[cau.slice(0, i), false], ...cau.slice(i + 2).split(/[,.] +/).map(t => t.trim()).filter(Boolean).map(t => [t, true])];
}
const khoTieng = new Map();
/* Điện thoại bật "Trang web cho máy tính" thì trang bị vẽ ở khổ 980 điểm, chữ nhỏ xíu (chị báo 2026-12-23).
   Màn hình cao gấp hơn 1,65 lần bề ngang mà rộng quá 600 điểm chỉ có thể là trường hợp này → phóng về khổ 400 điểm */
function vuaMan() {
  const g = document.documentElement, w = innerWidth, h = innerHeight, to = w > 600 && h / w > 1.65 ? w / 400 : 1;
  if (to === Number(g.dataset.to || 1)) return;
  g.dataset.to = to; g.style.zoom = to;
  if (to > 1) { g.style.setProperty('--vw', '4px'); g.style.setProperty('--vh', h / to / 100 + 'px'); } else { g.style.removeProperty('--vw'); g.style.removeProperty('--vh'); }
}
vuaMan(); addEventListener('resize', vuaMan);
const coThu = fetch('tieng/ds.json').then(r => r.ok ? r.json() : null).then(d => d && new Set(d)).catch(() => null); // không tải được danh sách thì vẫn thử tải thẳng file tiếng
function taiTieng(ma, chu) {
  const k = maTieng(ma, chu);
  if (!khoTieng.has(k)) khoTieng.set(k, coThu.then(ds => !ds || ds.has(k) ? fetch(`tieng/${k}.mp3`) : null).then(r => r?.ok ? r.blob() : null).then(b => b && URL.createObjectURL(b)).catch(() => { khoTieng.delete(k); return null; }));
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
      await ketThucCua(r => { loa.onended = loa.onerror = r; }, 30000);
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
async function noi(cau, en, lap) { // en: từ tiếng Anh đọc sau câu tiếng Việt; lap: đọc phần chính hai lần như cô đọc mẫu
  imLang();
  const luot = luotNoi, tieng = maNoi;
  await cho(60);
  const ds = phanCau(cau).map(([chu, chinh]) => [tieng, chu, chinh]);
  if (en) ds.push(['en', en, true]);
  const mau = ds.filter(x => x[2]), lan2 = ds.length;
  if (lap && mau.length <= 4 && mau.map(x => x[1]).join(' ').length <= 40) ds.push(...mau);
  for (const [i, [ma, chu, chinh]] of ds.entries()) {
    if (i) await cho(i === lan2 ? 900 : chinh && ds[i - 1][2] ? 600 : 450); // nghỉ giữa các tiếng để bé kịp nghe
    if (luot !== luotNoi) return;
    await doc(ma, chu, luot);
  }
}
let amThanh, dangPhat = [];
function not(tan, luc, dai, to = 0.12, kieu = 'triangle') {
  const o = amThanh.createOscillator(), g = amThanh.createGain(), t = amThanh.currentTime + luc;
  o.type = kieu; o.frequency.value = tan;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(to, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dai);
  o.connect(g).connect(amThanh.destination); o.start(t); o.stop(t + dai + 0.02);
  dangPhat.push(o); o.onended = () => { dangPhat = dangPhat.filter(x => x !== o); };
}
function tatNhac() { dangPhat.forEach(o => { try { o.stop(); } catch { /* đã tắt */ } }); dangPhat = []; }
function moLoa() { amThanh ||= new AudioContext(); if (amThanh.state === 'suspended') amThanh.resume(); }
function ting(dung) {
  try { moLoa(); (dung ? [660, 880] : [330, 262]).forEach((f, i) => not(f, i * 0.12, 0.25)); } catch { /* không có âm thanh cũng không sao */ }
}
/* Nhạc ngắn tự tạo: [nốt MIDI, phách bắt đầu, số phách]. cho: số giây chờ trước khi đọc lời khen */
const NHAC = {
  gioi: { phach: 0.13, cho: 1.15, not: [[72, 0, 1], [76, 1, 1], [79, 2, 1], [84, 3, 2], [79, 5, 1], [84, 6, 4], [76, 6, 4], [60, 0, 3], [67, 3, 3], [60, 6, 4]] },
  kha: { phach: 0.14, cho: 0.85, not: [[72, 0, 1], [76, 1, 1], [79, 2, 1], [84, 3, 4], [60, 0, 3], [64, 3, 4]] },
  dongVien: { phach: 0.24, cho: 1.0, not: [[67, 0, 1.5], [69, 1, 1.5], [72, 2, 3.5], [60, 0, 2], [65, 2, 3.5]] },
  mungBai: { phach: 0.16, cho: 2.7, not: [[67, 0, 1], [72, 1, 1], [76, 2, 1], [79, 3, 2], [76, 5, 1], [79, 6, 3], [77, 9, 1], [81, 10, 1], [79, 11, 1], [77, 12, 1], [76, 13, 1], [74, 14, 1], [72, 15, 1], [84, 16, 5], [79, 16, 5], [76, 16, 5],
    [48, 0, 3], [55, 3, 3], [48, 6, 3], [53, 9, 3], [55, 12, 3], [48, 16, 5]] },
  dongVienBai: { phach: 0.26, cho: 2.0, not: [[64, 0, 1.5], [67, 1, 1.5], [72, 2, 2], [71, 4, 1.5], [69, 5, 1.5], [72, 6, 4], [48, 0, 3], [53, 3, 3], [48, 6, 4]] }
};
function choiNhac(ten) { // trả số mili giây nên chờ trước khi nói
  const b = NHAC[ten];
  try { tatNhac(); moLoa(); for (const [n, luc, dai] of b.not) not(440 * 2 ** ((n - 69) / 12), luc * b.phach, dai * b.phach + 0.18, n < 66 ? 0.07 : 0.12); } catch { return 0; }
  return b.cho * 1000;
}

// Vì sao máy có thể không đọc được: trả câu báo cho bố mẹ, hoặc '' nếu ổn
async function loiGiong() {
  if (await taiTieng('vi', CAU.chao)) return '';
  if (!coGiong) return 'Cửa sổ này không phát được giọng đọc. Bố mẹ mở app bằng Chrome, không mở từ trong Zalo.';
  for (let i = 0; i < 15 && !speechSynthesis.getVoices().length; i++) await cho(200); // Android nạp giọng chậm
  return timGiong('vi') ? '' : 'Điện thoại chưa có giọng đọc tiếng Việt. Vào Cài đặt, tìm “chuyển văn bản thành giọng nói”, chọn công cụ của Google, bấm bánh răng, Cài đặt dữ liệu giọng nói, tải Tiếng Việt. Xong thì đóng app mở lại.';
}

/* ---------- Tải bài ---------- */
const taiJson = async d => { const r = await fetch(d); if (!r.ok) throw new Error(d + ' ' + r.status); return r.json(); };

/* ---------- Danh sách bài ---------- */
let danhSach = [], hocBu = [], chuoi = {}; // bài hằng ngày (mới trước), bài cũ của cô, chuỗi ba môn
const BAT_DAU = { viet: 'cv-38' }; // lớp của Sóc đã học đến oi ôi ơi: đường Tiếng Việt mở ở bài 38, bài trước để ôn
const daXong = ma => { const { xong = {} } = nho.doc(); return !!(xong[ma] || (ma.includes('#') && xong[ma.split('#')[0]])); };
const cuaMon = (ds, mon) => ds.filter(b => monCua(b.ngay) === mon);
const ngaySo = s => { const [n, t, d] = s.split('-').map(Number); return new Date(n, t - 1, d); };
const soNgay = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
const congNgay = (s, k) => { const d = ngaySo(s); d.setDate(d.getDate() + k); return soNgay(d); };
const thuHai = s => congNgay(s, -((ngaySo(s).getDay() + 6) % 7)); // ngày thứ Hai của tuần
const cuoiThang = s => { const d = ngaySo(s.slice(0, 7) + '-01'); return soNgay(new Date(d.getFullYear(), d.getMonth() + 1, 0)); };
const soPhan = b => b.so >= 9 ? 3 : b.so >= 6 ? 2 : 1; // bài cô giao chia thành chặng ngắn: làm quen → luyện → vận dụng
const TEN_PHAN = ['Làm quen', 'Luyện tập', 'Vận dụng'];
const cacPhan = b => Array.from({ length: soPhan(b) }, (_, k) => ({ ma: `${b.ngay}#${k + 1}`, hinh: b.hinh, ten: soPhan(b) > 1 ? TEN_PHAN[k] : b.tieuDe, bai: b }));
const baiMoi = mon => cuaMon(danhSach, mon).filter(b => b.ngay.startsWith(HOM_NAY()) && !cacPhan(b).every(x => daXong(x.ma))); // có bài hôm nay chưa học xong → NEW

/* Đường bài hằng ngày của một môn, xếp theo ngày: các bài trong tuần, kiểm tra tuần (từ thứ Bảy), kiểm tra tháng (từ ngày cuối tháng) */
function tuanCua(mon) {
  const nhom = {}, nay = HOM_NAY();
  for (const b of [...cuaMon(danhSach, mon)].reverse()) (nhom[thuHai(b.ngay.slice(0, 10))] ||= []).push(b);
  const tuan = Object.entries(nhom).sort().map(([t2, ds]) => ({ ten: `${ngayViet(t2)} – ${ngayViet(congNgay(t2, 6))}`, nut: [
    ...ds.flatMap(b => cacPhan(b).map((x, k) => ({ ...x, nhan: k ? '' : ngayViet(b.ngay) + ' · ' + b.tieuDe }))),
    { ma: `tuan-${t2}-${mon}`, kt: 'tuan', ten: 'Kiểm tra tuần', cho: nay < congNgay(t2, 5) }], thang: ds.at(-1).ngay.slice(0, 7) }));
  tuan.forEach((t, i) => { if (tuan[i + 1]?.thang !== t.thang) t.nut.push({ ma: `thang-${t.thang}-${mon}`, kt: 'thang', ten: 'Kiểm tra tháng ' + Number(t.thang.slice(5)), cho: nay < cuoiThang(t.thang) }); });
  return tuan;
}
const duongCu = mon => { const ds = cuaMon(hocBu, mon).map(b => ({ ma: b.ngay, hinh: b.hinh, ten: b.tieuDe })); return ds.length ? [{ ten: 'Bài cô đã dạy', nut: ds }] : []; };
function changCua(mon) { // chuỗi bài: mỗi chặng 4 bài và 1 bài kiểm tra
  const kq = []; let nut = [];
  for (const b of chuoi[mon] || []) { nut.push({ ma: b.ma, hinh: b.hinh, ten: b.ten, kt: b.kt && 'tuan' }); if (b.kt) { kq.push({ ten: `Chặng ${kq.length + 1}`, nut }); nut = []; } }
  if (nut.length) kq.push({ ten: `Chặng ${kq.length + 1}`, nut });
  return kq;
}
const laChuoi = ma => /^c[vta]-/.test(ma);
const dayDu = (ma, mon) => (laChuoi(ma) ? changCua(mon) : /^t[va]-/.test(ma) ? duongCu(mon) : tuanCua(mon)).flatMap(c => c.nut).filter(x => !x.cho);
const nutTiep = (ds, mon) => { const i = Math.max(0, ds.findIndex(x => x.ma === BAT_DAU[mon])); return ds.slice(i).find(x => !daXong(x.ma)) || ds.find(x => !daXong(x.ma)); };
const keTiep = ma => { const ds = dayDu(ma, monCua(ma)); const i = ds.findIndex(x => x.ma === ma); return i < 0 ? undefined : ds[i + 1]; };

/* Lấy câu hỏi của một nút. Bài kiểm tra tuần, tháng: rút từ đúng các bài cô giao trong thời gian đó, ưu tiên câu Sóc từng làm sai */
async function layBai(ma) {
  const mon = monCua(ma);
  if (laChuoi(ma)) return { ...chuoi[mon].find(b => b.ma === ma) };
  const m = ma.match(/^(tuan|thang)-([\d-]+?)-(?:viet|anh|toan)$/);
  if (m) {
    const trong = cuaMon(danhSach, mon).filter(b => m[1] === 'tuan' ? thuHai(b.ngay.slice(0, 10)) === m[2] : b.ngay.startsWith(m[2]));
    const { xong = {} } = nho.doc(), sai = new Set(Object.entries(xong).filter(([k]) => trong.some(b => k.startsWith(b.ngay))).flatMap(([, v]) => v.kho || []));
    const cac = (await Promise.all(trong.map(b => taiJson(duongBai(b.ngay))))).map(b => tron(b.bai).sort((x, y) => sai.has(tenCau(y)) - sai.has(tenCau(x))));
    const kq = [], can = m[1] === 'tuan' ? 10 : 12; let doc = 0;
    for (let v = 0; kq.length < can && cac.some(x => x.length) && v < 40; v++) for (const b of cac) { // rải đều các bài, tối đa 3 câu đọc
      const i = b.findIndex(c => c.kieu !== 'doctheo' || doc < 3); if (i < 0 || kq.length >= can) continue;
      const [c] = b.splice(i, 1); if (c.kieu === 'doctheo') doc++; kq.push(c);
    }
    return { kt: true, bai: tron(kq) };
  }
  const [goc, phan] = ma.split('#'), b = await taiJson(duongBai(goc));
  if (!phan) return b;
  const n = soPhan({ so: b.bai.length }), moi = Math.ceil(b.bai.length / n);
  return { ...b, bai: b.bai.slice((phan - 1) * moi, phan * moi) };
}
const tenCau = c => [c.doc || c.loi, c.en].filter(Boolean).join(': ');

/* ---------- Trang chủ ---------- */
/* Chào bé khi mở app. Trình duyệt chặn tiếng trước lần chạm đầu tiên thì chào ngay khi bé chạm */
let daChao = false, dangChao = null, anLuc = 0;
function chaoBe() {
  if (daChao) return dangChao;
  daChao = true;
  return dangChao = noi(CAU.chao).finally(() => { dangChao = null; });
}
async function chaoKhiMo() {
  if (daChao) return;
  const f = await taiTieng('vi', CAU.chao);
  if (!f || daChao) return;
  loa.src = f;
  try { await loa.play(); daChao = true; } catch { /* bị chặn: chờ chạm */ }
}
document.addEventListener('click', () => { if (!daChao) chaoBe(); }, true);
const docTen = async cau => { const p = phien; if (dangChao) await dangChao; if (p === phien) { maNoi = 'vi'; noi(cau); } }; // vào mục nào thì đọc tên mục đó

const anh = (ten, thuoc = {}) => el('img', { src: `hinh/${ten}.svg`, alt: '', draggable: 'false', ...thuoc });
const nhanMoi = () => el('span', { class: 'moi' }, 'NEW');
const oLon = (hinh, ten, mau, bam, moi) => el('button', { class: 'olon ' + mau, onclick: bam }, moi ? nhanMoi() : null, anh(hinh), el('b', {}, ten));
const dau = (ten, hinh, ve) => el('div', { class: 'thanh' }, el('button', { class: 'thoat', 'aria-label': 'Quay lại', onclick: ve }, '←'), anh(hinh, { class: 'bieutuong' }), el('h1', {}, ten));

async function trangDau() {
  maNoi = 'vi';
  const p = ++phien; imLang(); tatNhac();
  const [moi, bu, v, t, a] = await Promise.all(['bai/index.json', 'hoc-bu/index.json', 'chuoi/viet.json', 'chuoi/toan.json', 'chuoi/anh.json'].map(f => taiJson(f).catch(() => null)));
  if (p !== phien) return;
  if (moi) danhSach = moi.filter(b => b.ngay.slice(0, 10) <= HOM_NAY());
  if (bu) hocBu = bu;
  chuoi = { viet: v || chuoi.viet, toan: t || chuoi.toan, anh: a || chuoi.anh };
  if (!chuoi.viet && !danhSach.length) return baoLoi();
  const khungLoi = el('p', { class: 'baoloi', hidden: true });
  loiGiong().then(c => { khungLoi.textContent = c; khungLoi.hidden = !c; });
  app.replaceChildren(el('div', { class: 'nha' },
    el('div', { class: 'chao' }, ga(124), el('h1', {}, 'Chào Sóc!')), khungLoi,
    el('div', { class: 'bon' },
      oLon('tieng-viet', 'Tiếng Việt', 'viet', () => trangChuoi('viet')), oLon('toan', 'Toán', 'toan', () => trangChuoi('toan')),
      oLon('tieng-anh', 'Tiếng Anh', 'anh', () => trangChuoi('anh')), oLon('hom-nay', 'Bài hôm nay', 'nay', trangHomNay, Object.keys(MON).some(m => baiMoi(m).length))),
    el('div', { class: 'doi' },
      el('button', { onclick: trangQua, 'aria-label': 'Quà của con' }, anh('qua')),
      el('button', { onclick: gocBoMe, 'aria-label': 'Cha mẹ' }, anh('cha-me'), el('small', {}, 'Cha mẹ')))));
  scrollTo(0, 0);
}

/* ---------- Đường bài học ---------- */
const COT = [22, 50, 78, 50]; // vị trí ngang của các nút, uốn lượn
function veDuong(cac, mon, tiep, ve) {
  return cac.map((c, so) => {
    const cao = 118, x = c.nut.map((_, i) => COT[i % 4]), y = i => i * cao + 62;
    let d = `M${x[0]} ${y(0)}`;
    for (let i = 1; i < x.length; i++) d += `C${x[i - 1]} ${y(i - 1) + 60} ${x[i]} ${y(i) - 60} ${x[i]} ${y(i)}`;
    const khung = el('div', { class: 'khung', style: `height:${c.nut.length * cao + 14}px` });
    khung.innerHTML = `<svg viewBox="0 0 100 ${c.nut.length * cao + 14}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="${d}" fill="none" stroke="#C9B48A" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
    c.nut.forEach((n, i) => {
      const xg = daXong(n.ma), nay = n === tiep;
      khung.append(el('button', { class: ['nutbai', n.kt ? 'kt' : '', xg ? 'xong' : '', nay ? 'nay' : '', n.cho ? 'cho' : ''].filter(Boolean).join(' '), style: `left:${x[i]}%;top:${i * cao + 12}px`, disabled: !!n.cho,
        'aria-label': n.ten + (xg ? ', đã học' : nay ? ', học bài này' : n.cho ? ', chưa mở' : ''), onclick: () => moBai(n.ma, ve) },
        n.kt ? anh(n.kt === 'thang' ? 'kiem-tra-thang' : 'kiem-tra') : hinhNut(n.hinh, 'hinh'), xg ? el('i', { class: 'tich' }, '✓') : null, nay ? anh('soc', { class: 'ban' }) : null,
        el('span', { class: 'nhan' }, n.nhan || n.ten)));
    });
    return el('section', { class: `chang ${mon} c${so % 2}` }, el('h2', {}, c.ten), khung);
  });
}
const cuonToi = () => { const n = document.querySelector('.nutbai.nay'); if (n) n.scrollIntoView({ block: 'center' }); else scrollTo(0, 0); };
function trangChuoi(mon) {
  phien++; if (!dangChao) imLang(); tatNhac();
  const cac = changCua(mon), tiep = nutTiep(cac.flatMap(c => c.nut), mon);
  app.replaceChildren(dau(MON[mon][0], MON[mon][1], trangDau), ...veDuong(cac, mon, tiep, () => trangChuoi(mon)));
  cuonToi(); docTen(MON[mon][0]);
}

/* ---------- Bài hôm nay ---------- */
function trangHomNay() {
  phien++; if (!dangChao) imLang(); tatNhac();
  app.replaceChildren(dau('Bài hôm nay', 'hom-nay', trangDau),
    el('div', { class: 'ba' }, ...Object.entries(MON).map(([mon, [ten, hinh]]) => oLon(hinh, ten, mon, () => trangNgay(mon), baiMoi(mon).length))));
  scrollTo(0, 0); docTen('Bài hôm nay');
}
function trangNgay(mon) {
  phien++; if (!dangChao) imLang(); tatNhac();
  const tuan = tuanCua(mon), cu = duongCu(mon), ve = () => trangNgay(mon);
  const moi = baiMoi(mon).at(-1), tatCa = tuan.flatMap(c => c.nut).filter(x => !x.cho); // học bài hôm nay trước, rồi bài còn thiếu gần nhất
  const tiep = (moi && tatCa.find(x => x.bai === moi && !daXong(x.ma))) || [...tuan].reverse().flatMap(c => c.nut).find(x => !x.cho && !daXong(x.ma)) || cu.flatMap(c => c.nut).find(x => !daXong(x.ma));
  app.replaceChildren(dau(MON[mon][0], MON[mon][1], trangHomNay),
    ...(tuan.length || cu.length ? veDuong([...tuan.reverse(), ...cu], mon, tiep, ve)
      : [el('div', { class: 'het' }, ga(180), el('p', {}, 'Cô chưa giao bài môn này.'), el('button', { class: 'nut', onclick: () => trangChuoi(mon) }, 'Học ' + MON[mon][0]))]));
  cuonToi(); docTen(MON[mon][0]);
}

/* ---------- Quà ---------- */
function trangQua() {
  phien++; if (!dangChao) imLang();
  const { tem = [] } = nho.doc();
  app.replaceChildren(dau('Quà của Sóc', 'qua', trangDau), tem.length ? el('div', { class: 'tem' }, ...tem.map(t => el('span', {}, t))) : el('div', { class: 'het' }, ga(180), el('p', {}, 'Học xong một bài, Sóc được một món quà.')));
  scrollTo(0, 0); docTen('Quà của Sóc');
}
function baoLoi(cau = 'Chưa tải được bài. Bố mẹ kiểm tra mạng giúp con nhé.') {
  app.replaceChildren(el('div', { class: 'het' }, ga(150), el('p', {}, cau), el('button', { class: 'nut', onclick: trangDau }, 'Thử lại')));
}

/* ---------- Góc cha mẹ ---------- */
const GIOI_THIEU = [
  ['Tiếng Việt', 'tieng-viet', ['Đi theo thứ tự âm, vần của sách Tiếng Việt 1, bộ Kết nối tri thức với cuộc sống, tập 1. Từ và câu trong app do app tự soạn, không chép sách.', 'Mỗi bài đi từ dễ đến khó: nghe và đọc âm, vần → đọc tiếng → đọc từ có hình → điền phần còn thiếu → xếp và đọc câu. Từ và câu chỉ dùng âm, vần con đã học.', 'Lớp con đã học đến oi, ôi, ơi nên đường học mở sẵn ở bài 38 (ai, ay, ây). Các bài trước đó để ôn lại khi cần.']],
  ['Toán', 'toan', ['Theo mạch nội dung đầu lớp 1 của Chương trình giáo dục phổ thông 2018: số đến 10, so sánh, tách và gộp, hình phẳng, cộng và trừ trong phạm vi 10.', 'Cách dạy theo kiểu Toán Singapore, gồm ba bước: chạm và đếm từng vật → nhìn hình → viết bằng số và dấu. Con hiểu số lượng trước rồi mới làm phép tính.']],
  ['Tiếng Anh', 'tieng-anh', ['Học chữ cái kèm âm của chữ (phonics), theo thứ tự 16 bài của sách Tiếng Anh 1 Global Success, xen kẽ các chủ đề gần gũi: số, màu sắc, gia đình, con vật, đồ ăn.', 'Con nghe, nhắc lại, chọn hình, rồi nói cả câu ngắn. App nói hoàn toàn bằng tiếng Anh. Thẻ từ có hình, phiên âm giọng Mỹ và nghĩa tiếng Việt.']],
  ['Bài kiểm tra', 'kiem-tra', ['Trong ba môn: cứ 4 bài có 1 bài kiểm tra, phần lớn là kiến thức của 4 bài vừa học, thêm vài câu ôn bài cũ hơn để con nhớ lâu.', 'Trong Bài hôm nay: kiểm tra tuần mở từ thứ Bảy, kiểm tra tháng mở từ ngày cuối tháng, lấy câu từ đúng các bài đã giao, ưu tiên câu con từng làm sai.', 'Câu nào con làm sai, app cho làm lại ngay ở cuối bài kiểm tra. App không khóa bài, con luôn học tiếp được.']],
  ['Bài hôm nay', 'hom-nay', ['Soạn theo bài lớp học trong ngày, tách riêng từng môn. Có bài mới thì hiện chữ NEW, con học xong thì tắt.']]
];
function gocBoMe() {
  maNoi = 'vi'; phien++; imLang();
  const { xong = {} } = nho.doc(), khoi = el('div', {});
  app.replaceChildren(dau('Góc cha mẹ', 'cha-me', trangDau), khoi);
  khoi.append(el('section', { class: 'bome' }, el('h2', {}, 'Giới thiệu chương trình học'), ...GIOI_THIEU.map(([ten, hinh, y]) => el('details', {}, el('summary', {}, anh(hinh), ten), ...y.map(t => el('p', {}, t))))));

  const ten = {};
  for (const m of Object.keys(MON)) for (const n of [...changCua(m), ...tuanCua(m), ...duongCu(m)].flatMap(c => c.nut)) ten[n.ma] = n.bai && n.ten !== n.bai.tieuDe ? `${n.bai.tieuDe}, ${n.ten.toLowerCase()}` : n.ten;
  for (const b of danhSach) ten[b.ngay] = b.tieuDe;
  const tienDo = Object.entries(MON).map(([m, [t]]) => { const ds = changCua(m).flatMap(c => c.nut); return `${t}: ${ds.filter(n => daXong(n.ma)).length} trên ${ds.length}`; });
  const gan = Object.entries(xong).filter(([ma]) => ten[ma]).sort((a, b) => (b[1].luc || 0) - (a[1].luc || 0)).slice(0, 12);
  khoi.append(el('section', { class: 'bome' }, el('h2', {}, 'Kết quả của con'), el('p', {}, tienDo.join(' · ')),
    ...(gan.length ? gan.map(([ma, k]) => el('details', {}, el('summary', {}, el('span', { class: 'cham' + (k.kho?.length ? ' vang' : '') }), `${MON[monCua(ma)][0]}: ${ten[ma]}`),
      k.tong ? el('p', {}, `Làm đúng ngay ${k.tong - k.kho.length} trên ${k.tong} câu.`) : null, k.diem !== undefined ? el('p', {}, `Điểm đọc: ${k.diem} trên 10.`) : null,
      k.kho?.length ? el('p', {}, 'Cần luyện thêm:') : null, k.kho?.length ? el('ul', {}, ...k.kho.map(x => el('li', {}, x))) : null, k.yeu?.length ? el('p', {}, 'Từ đọc chưa rõ: ' + k.yeu.join('; ') + '.') : null))
      : [el('p', {}, 'Con chưa học bài nào.')])));

  const p0 = el('p', {}, 'App có sẵn giọng đọc. Không nghe thấy thì tăng âm lượng nhạc (Media) và tắt chế độ im lặng.');
  loiGiong().then(l => { if (l) p0.textContent = l; });
  khoi.append(el('section', { class: 'bome' }, el('h2', {}, 'Giọng đọc'), p0, el('button', { class: 'nut', onclick: () => noi(CAU.chao, 'Hello!') }, 'Nghe thử'),
    el('p', { class: 'trong' }, 'Giọng tiếng Việt: VieNeu-TTS v3 Turbo (Apache 2.0), giọng Quỳnh Anh, tạo bằng máy. Giọng tiếng Anh: Piper, LJSpeech.')));
  const nutMic = el('button', { class: 'nut', onclick: () => { nho.ghi({ tatMic: !nho.doc().tatMic }); ghiMic(); } });
  const ghiMic = () => { nutMic.textContent = nho.doc().tatMic ? 'Bật nghe con đọc' : 'Tắt nghe con đọc'; };
  ghiMic();
  khoi.append(el('section', { class: 'bome' }, el('h2', {}, 'Nghe con đọc và chấm điểm'),
    el('p', {}, NhanGiong ? 'Đọc mẫu xong, app tự bật micro nghe con nói rồi chấm từ 0 đến 10. Trình duyệt gửi tiếng nói tới dịch vụ nhận giọng nói (Chrome dùng của Google) để đổi thành chữ, nên cần có mạng. App không ghi âm và không lưu tiếng của con. Điểm cho biết máy nghe ra đúng từ hay không, chưa thay được cô nghe phát âm.'
      : 'Trình duyệt này không nghe được giọng nói. Bố mẹ mở app bằng Chrome.'), NhanGiong ? nutMic : null));
  scrollTo(0, 0);
}

/* ---------- Chạy một bài ---------- */
let veTruoc = trangDau; // nút ✕ trong bài: quay về trang đã mở bài
let diemDoc = []; // điểm các câu bé đọc trong bài đang học
let saoBai = 0; // tổng sao của bài đang học
let phien = 0; // đổi số là các việc đang chờ của bài cũ tự dừng
async function moBai(ma, ve = trangDau) {
  const p = ++phien; tatNhac(); // không imLang ở đây: để nói hết lời chào
  veTruoc = ve; maNoi = monCua(ma) === 'anh' ? 'en' : 'vi';
  let b;
  try { b = await layBai(ma); } catch { return baoLoi(); }
  if (p !== phien) return;
  if (dangChao) { await dangChao; if (p !== phien) return; }
  imLang();
  for (const c of b.bai) { phanCau(c.doc || c.loi).forEach(([chu]) => taiTieng(maNoi, chu)); if (c.en) taiTieng('en', c.en); }
  (maNoi === 'en' ? KHEN_EN : [...KHEN, ...KHEN_DOC]).concat(cauNoi('thu')).forEach(k => taiTieng(maNoi, k));
  const sai = []; diemDoc = []; saoBai = 0;
  for (let i = 0; i < b.bai.length; i++) {
    const saiLan = await motCau(b.bai[i], i, b.bai.length, p);
    if (p !== phien) return;
    if (saiLan > 0) sai.push(b.bai[i]);
  }
  const sao = saoBai, diem = [...diemDoc];
  if (b.kt && sai.length) { // bài kiểm tra: làm lại ngay câu sai, không tính sao
    await noi(cauNoi('lamLai')); if (p !== phien) return;
    const lai = sai.slice(0, 5);
    for (let i = 0; i < lai.length; i++) { await motCau(lai[i], i, lai.length, p); if (p !== phien) return; }
  }
  saoBai = sao; diemDoc = diem;
  ketThuc(ma, sai.map(tenCau), b.bai.length);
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
    const docDe = () => noi(c.doc || c.loi, c.en, true);
    if (c.kieu !== 'doctheo') docDe();
    // sao: 1–3; 0 là chưa đạt nhưng cho qua. Mặc định tính theo số lần sai
    const dung = async (khen, sao = Math.max(1, 3 - sai)) => {
      if (daXong || p !== phien) return;
      daXong = true; saoBai += sao; imLang(); con.classList.add('nhay');
      const cau = typeof khen === 'string' ? khen : sao > 1 ? khenNgay(c.kieu === 'doctheo') : cauNoi('coGang');
      hienBao(sao ? 'dung' : 'gang', sao ? '⭐'.repeat(sao) : '💪', sao > 1 ? cau : chuHien('Sóc cố gắng lắm rồi!'));
      await cho(choiNhac(sao === 3 ? 'gioi' : sao === 2 ? 'kha' : 'dongVien'));
      if (p !== phien) return;
      await Promise.all([noi(cau), cho(900)]);
      if (p === phien) xongCau(sai);
    };
    const baoSai = () => { ting(false); hienBao('sai', '🔄', chuHien('Sóc thử lại nhé!')); tatBao = setTimeout(() => { bao.className = 'bao'; }, 1800); };
    san.baoSai = baoSai;
    const saiRoi = () => { if (daXong) return sai; sai++; baoSai(); noi(cauNoi('thu')); return sai; };
    KIEU[c.kieu](c, san, dung, saiRoi, () => daXong, docDe);
  });
}

const hinhDoi = h => { const n = h.startsWith('@') ? 1 : [...new Intl.Segmenter().segment(h.replace(/\s/g, ''))].length; return n > 3 ? 'hinh nhieu' : n > 1 ? 'hinh doi' : 'hinh'; }; // nhiều hình cạnh nhau thì vẽ nhỏ lại
const hinhNut = (h, lop = hinhDoi(h)) => h.startsWith('@') ? anh(h.slice(1), { class: lop + ' ve' }) : el('span', { class: lop }, h); // "@tron" → hinh/tron.svg
const coChu = t => 'chu' + (t.length > 4 ? ' dai' : t.length > 2 ? ' vua' : ''); // chữ dài thì nhỏ lại cho vừa thẻ
const matThe = t => typeof t === 'string'
  ? [t.startsWith('@') || /\p{Extended_Pictographic}/u.test(t) ? hinhNut(t) : el('span', { class: coChu(t) }, t)]
  : [t.hinh ? hinhNut(t.hinh) : null, t.chu ? el('span', { class: 'chu' + (t.am && t.chu.length > 8 ? ' hep' : '') }, t.chu) : null, ...amViet(t)];
const amViet = t => [t.am ? el('span', { class: 'am' }, t.am) : null, t.viet ? el('span', { class: 'viet' }, t.viet) : null];

const KIEU = {
  // Nghe mẫu, đọc theo; app tự nghe và chấm điểm. noi: phần bé cần nói (mặc định en hoặc chu)
  doctheo(c, san, dung, saiRoi, xong, docDe) {
    const ma = c.en ? 'en' : 'vi', mau = c.noi || c.en || c.chu, p = phien;
    const con = () => p === phien && san.isConnected && !xong();
    const chuMic = el('span', {}, chuHien('Con nghe nhé'));
    const mic = el('button', { class: 'mic', onclick: () => { if (!dangNghe) luot(false); } });
    mic.innerHTML = '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>';
    mic.append(chuMic);
    const sao = el('div', { class: 'sao', role: 'status' });
    const qua = el('button', { class: 'phu', onclick: () => { thoiNghe(); dangNghe = false; dung(cauNoi('tiep'), 0); } }, chuHien('Bỏ qua câu này'));
    san.append(el('div', { class: 'lon' }, c.hinh ? hinhNut(c.hinh) : null, el('div', { class: 'chu' + (c.chu.length > 12 ? ' dai' : '') }, c.chu), ...amViet(c)), sao, mic, qua);
    let dangNghe = false, lan = 0, im = 0, caoNhat = 0;
    san.ngheLai = () => mic.isConnected ? luot(true) : docDe();
    const khongNghe = nho.doc().tatMic || !NhanGiong;
    const boMic = cau => { mic.remove(); sao.textContent = cau; sao.classList.add('chuNho'); qua.textContent = chuHien('Tiếp tục'); qua.className = 'nut'; };
    const luot = async docMau => {
      if (docMau) { chuMic.textContent = chuHien('Con nghe nhé'); await docDe(); if (!con()) return; }
      if (dangNghe) return;
      imLang(); dangNghe = true; mic.classList.add('nghe'); chuMic.textContent = chuHien('Sóc nói đi!');
      const kq = await ngheCon(ma);
      dangNghe = false; mic.classList.remove('nghe');
      if (!con()) return;
      if (kq.loi === 'cam') return boMic('Bố mẹ cho phép app dùng micro để nghe con đọc nhé.');
      if (kq.loi === 'mang') return boMic('Cần có mạng để app nghe con đọc.');
      if (kq.loi === 'huy') return; // đang nghe lại câu mẫu
      if (kq.loi) { // bé chưa nói: mời lại một lần, sau đó chờ bé bấm micro
        chuMic.textContent = chuHien('Bấm vào đây rồi nói');
        if (kq.loi === 'im' && ++im === 1) { await noi(cauNoi('noiTo')); if (con() && !dangNghe) luot(false); }
        return;
      }
      const d = chamDiem(mau, kq.cau, ma);
      lan++; caoNhat = Math.max(caoNhat, d);
      sao.replaceChildren(el('span', { class: 'hinh' }, '⭐'.repeat(soSao(d))), el('b', {}, d >= 5 ? `${d} ${maNoi === 'en' ? 'points' : 'điểm'}` : chuHien('Sóc cố lên!'))); // điểm thấp chỉ ghi ở Góc bố mẹ
      if (d >= 5 || lan >= 3) { diemDoc.push({ mau, d: caoNhat, nghe: kq.cau[0] }); return caoNhat < 5 ? dung(cauNoi('coGang'), 0) : dung(null, soSao(caoNhat)); }
      chuMic.textContent = chuHien('Con nghe lại nhé'); san.baoSai?.();
      await noi(cauNoi('thu')); if (con()) luot(true);
    };
    if (khongNghe) { docDe(); boMic(NhanGiong ? 'Con đọc to cho bố mẹ nghe nhé.' : 'Máy này chưa nghe được con đọc. Bố mẹ mở app bằng Chrome nhé.'); } else luot(true);
  },
  // Nghe câu hỏi, chọn một thẻ đúng
  chon(c, san, dung, saiRoi, xong) {
    if (c.hinh || c.chu) san.append(el('div', { class: 'lon nho' }, c.hinh ? hinhNut(c.hinh) : null, c.chu && !c.am ? el('div', { class: 'chu' }, c.chu) : null));
    luaChon(c.the, c.dung, san, dung, saiRoi, xong);
  },
  // Chạm từng hình để đếm, rồi chọn số
  dem(c, san, dung, saiRoi, xong) {
    let n = 0;
    const mot = h => el('button', {
      'aria-label': 'Đếm', onclick(e) {
        const o = e.currentTarget; if (o.dataset.so || xong()) return;
        o.dataset.so = ++n; o.classList.add('roi'); noi(String(n));
      } }, hinhNut(h));
    const day = (h, so) => Array.from({ length: so }, () => mot(h));
    san.append(c.nhom ? el('div', { class: 'hainhom' }, ...c.nhom.map(([h, so]) => el('div', { class: 'dem' }, ...day(h, so)))) // gộp hai nhóm
      : el('div', { class: 'dem' }, ...day(c.hinh, c.so), ...Array.from({ length: c.bot || 0 }, () => el('span', { class: 'bot' }, hinhNut(c.hinh))))); // bot: số hình bớt đi, mờ và gạch chéo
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
        for (const x of [a, o]) { x.classList.add('dung', 'mau' + (c.cap.length - con)); x.disabled = true; } // mỗi cặp một màu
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
        o[vt].textContent = t; o[vt].classList.add('co'); o[vt].classList.toggle('dai', t.length > 3); b.style.visibility = 'hidden'; vt++; saiCho = 0;
        nut.forEach(x => x.classList.remove('goiy'));
        if (vt === c.thuTu.length) dung(); else ting(true);
      } else {
        saiRoi(); b.classList.add('sai'); setTimeout(() => b.classList.remove('sai'), 600);
        if (++saiCho >= 2) nut.find(x => x.textContent === c.thuTu[vt]).classList.add('goiy');
      }
    } }, ...matThe(t)));
    if (c.hinh) san.append(el('div', { class: 'lon nho gon' }, el('div', { class: 'hinh' }, c.hinh), ...amViet(c)));
    san.append(el('div', { class: 'khay' }, ...o), el('div', { class: 'luoi' + (nut.length === 3 ? ' ba' : '') }, ...nut));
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

async function ketThuc(ma, kho, soCau) {
  const p = phien, gioi = saoBai >= soCau * 3 * 0.7;
  const tb = diemDoc.length ? Math.round(diemDoc.reduce((t, x) => t + x.d, 0) / diemDoc.length) : undefined;
  const cu = nho.doc(), lanDau = !daXong(ma);
  const tem = cu.tem || [], qua = TEM[tem.length % TEM.length];
  nho.ghi({ xong: { ...cu.xong, [ma]: { kho, tong: soCau, luc: Date.now(), diem: tb, yeu: diemDoc.filter(x => x.d < 8).map(x => `${x.mau}: ${x.d} điểm`) } }, tem: lanDau ? [...tem, qua] : tem });
  const sau = keTiep(ma);
  const loi = cauNoi(lanDau ? 'qua' : gioi ? 'on' : 'cuoiGang');
  app.replaceChildren(el('div', { class: 'het' }, el('div', { class: 'qua' }, lanDau ? qua : '👏'), el('h1', {}, loi),
    el('p', { class: 'diem' }, el('span', { class: 'hinh' }, '⭐'), maNoi === 'en' ? `${saoBai} stars` : `Sóc được ${saoBai} sao`),
    tb === undefined ? '' : el('p', { class: 'trong' }, maNoi === 'en' ? `Speaking: ${tb} out of 10` : `Điểm đọc: ${tb} trên 10`),
    sau ? el('button', { class: 'nut', onclick: () => moBai(sau.ma, veTruoc) }, chuHien('Bài tiếp theo')) : '',
    el('button', { class: sau ? 'nut nhe' : 'nut', onclick: veTruoc }, chuHien('Về đường học'))));
  await cho(choiNhac(gioi ? 'mungBai' : 'dongVienBai'));
  if (p !== phien) return;
  await noi(loi);
  if (lanDau && !gioi && p === phien) noi(cauNoi('cuoiGang'));
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
let ngayMo = HOM_NAY();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { anLuc = Date.now(); tatNhac(); return imLang(); }
  if (Date.now() - anLuc > 600000 && document.querySelector('.nha')) { daChao = false; chaoKhiMo(); } // mở lại sau 10 phút
  if (HOM_NAY() !== ngayMo) { ngayMo = HOM_NAY(); trangDau(); } // sang ngày mới: lấy bài mới
});
trangDau().then(chaoKhiMo);
