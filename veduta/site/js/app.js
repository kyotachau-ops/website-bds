// Trang giới thiệu và chuyển màn hình theo địa chỉ: #khach, #sale, #manhinh, #ghep, #trinhdien.
import { kho, khoThu, nhanMa, canPhong, api_ } from './kho.js';
import { h, veNha } from './chung.js';
import { dungTep } from './tep.js';
import { nhacNoi, trangThai } from './nhac.js';
import { can, CAN, tien, bang } from './chung.js';
let en = false; const $ = i => document.getElementById(i), nha = $('nha'), man = $('man'); let mo = null, dau = null, cuon = 0;
const may = (loai, ten) => { const t = h('div'); return { t, e: h('figure.may.' + loai, h('div.khung', t), ten && h('figcaption', ten)) }; };
const trinhDien = async goc => (await import('./trinh-dien.js')).moTrinhDien(goc, khoThu(), may);
// ---- chuyển cảnh: khép lại thành khung cửa Veduta rồi mở ra không gian mới
const giam = matchMedia('(prefers-reduced-motion:reduce)').matches, khe = $('khe'), oKhe = khe.firstElementChild; let luotKhe = 0;
const toKhe = () => { const r = Math.min(innerWidth, innerHeight) * .24; return Math.max(innerWidth / r, innerHeight / (r * 34 / 30)) * 1.08; };
const keo = (tu, den, ms) => oKhe.animate([{ transform: `scale(${tu})` }, { transform: `scale(${den})` }], { duration: ms, easing: 'cubic-bezier(.76,0,.18,1)', fill: 'both' }).finished.catch(() => { });
async function quaKhe(f, chiMo) {
  if (giam || document.hidden) return f?.(); const l = ++luotKhe, het = ms => new Promise(r => setTimeout(r, ms)); khe.hidden = false; khe.classList.toggle('kin', !!chiMo);
  if (!chiMo) { await keo(toKhe(), 1, 620); if (l !== luotKhe) return; khe.classList.add('kin'); await het(160); }
  if (l !== luotKhe) return; try { await f?.(); await Promise.race([Promise.all([mo?.sb?.sanSang, het(420)]), het(2600)]); } catch { }
  if (l !== luotKhe) return; khe.classList.remove('kin'); await keo(1, toKhe(), chiMo ? 1300 : 1000); if (l === luotKhe) { khe.hidden = true; oKhe.getAnimations().forEach(x => x.cancel()); }
}
const LA_APP = ['khach', 'sale', 'manhinh', 'ghep', 'trinhdien', 'pitch', 'baocao'], dich = () => (/^#\/?([a-z0-9]+)(?:[-\/](\w+))?/.exec(location.hash) || []).slice(1); let lanDau = true;
function theo() { const app = LA_APP.includes(dich()[0]), doi = app !== !man.hidden || app; if (lanDau) { lanDau = false; return quaKhe(vao, true); } if (doi) return quaKhe(vao); luotKhe++; khe.hidden = true; return vao(); }
async function vao() {
  const [m, id] = dich(); nhacNoi(null); if (mo) { mo.huy(); mo = null; } man.className = ''; man.removeAttribute('data-muc'); man.removeAttribute('data-che'); man.removeAttribute('data-tab'); man.replaceChildren(); document.querySelectorAll('body>dialog').forEach(d => d.remove());
  const app = LA_APP.includes(m); if (app && !nha.hidden) cuon = scrollY; nha.hidden = app; man.hidden = !app; document.documentElement.classList.toggle('dang-app', app); dau?.hien(!app);
  document.title = { khach: 'Altana, chọn căn của anh chị', sale: 'Bàn làm việc của chuyên viên', manhinh: 'Màn hình lớn', ghep: 'Có file 3D là mở bán', trinhdien: 'Khách ưng, sale chốt', pitch: 'Bộ bán hàng Veduta', baocao: 'Báo cáo tuần cho chủ đầu tư' }[m] || 'Veduta';
  if (!app) { if (m) $(m)?.scrollIntoView(); else scrollTo(0, cuon); return; } scrollTo(0, 0); const g = h('div'); man.append(g); const luc = vao.luc = {};
  const r = m === 'khach' ? (await import('./khach.js')).moKhach(g, kho, /^nha[0-3]$/.test(id || '') ? { nhaDau: +id[3] } : /^c\d{4}$/.test(id || '') ? { maDau: id.slice(1) } : { ma: /^\w{4,16}$/.test(id || '') ? id : null }) : m === 'sale' ? (await import('./sale.js')).moSale(g, kho) : m === 'manhinh' ? (await import('./man-hinh.js')).moManHinh(g, kho) : m === 'ghep' ? (await import('./ghep.js')).moGhep(g, kho) : m === 'pitch' ? (await import('./pitch.js')).moPitch(g, kho) : m === 'baocao' ? (await import('./bao-cao.js')).moBaoCao(g, kho) : await trinhDien(g);
  if (vao.luc !== luc) r.huy(); else { mo = r; window.__m = r; nhacNoi(g.querySelector('header.dau')); }
}
// ---- đầu trang: chính là hệ thống thật thu nhỏ, chạy trên dữ liệu thử
async function hero() {
  dau = { hien() { } }; const [{ moManHinh }, { moSale }] = await Promise.all([import('./man-hinh.js'), import('./sale.js')]), k = khoThu(), m = moManHinh($('dau-man'), k, { lui: false }), s = $('dau-may'); s.classList.add('trong-may'); moSale(s, k, { lui: false, chieuNgay: true });
  const g = $('dau'); let thay = true, app = false; const xet = () => m.sb.hien(thay && !app && !(k.lay('man')?.che === 'nha' || k.lay('man')?.che === 'view')); k.nghe(q => { if (q === 'man') g.dataset.cham = k.lay('man').che === 'toa' ? '' : '1'; if (q === 'man' && k.lay('man').che === 'toa') delete g.dataset.cham; });
  new IntersectionObserver(e => { thay = e[0].isIntersecting; xet(); }).observe(g); dau.hien = b => { app = !b; xet(); }; window.__h = { m, k }; const lech = () => m.sb.lech(innerWidth > 900 ? -.04 : 0, innerWidth > 900 ? 0 : -.12); m.sb.sanSang.then(lech);
}
// ---- màn mở đầu: một cú bay liền, bản ngang hoặc dọc theo màn hình; ai tắt chuyển động hoặc tiết kiệm dữ liệu thì xem ảnh tĩnh
const moP = $('mo-phim'), dungP = matchMedia('(max-aspect-ratio:4/5)');
const chonPhim = () => { if (giam || navigator.connection?.saveData) return; delete moP.dataset.ve; moP.src = dungP.matches ? 'tep/mo-doc.mp4' : 'tep/mo-ngang.mp4'; if (!nha.hidden) moP.play().catch(() => { }); }; moP.addEventListener('playing', () => { moP.dataset.ve = '1'; }); dungP.addEventListener('change', chonPhim); chonPhim();
const khiToi = (e, f, le = '90%') => new IntersectionObserver((x, o) => { if (x[0].isIntersecting && !nha.hidden) { o.disconnect(); f(); } }, { rootMargin: le }).observe(e);
// ---- bốn căn: xem thật, tự lia; chạm để đổi căn hoặc đổi giờ
const cc = $('bon-can'), ccN = [...cc.querySelectorAll('.chon-can button')], ccG = [...$('can-gio').children], ccDoi = (i, g) => { ccN.forEach((x, k) => x.setAttribute('aria-pressed', String(k === i))); ccG.forEach(x => x.setAttribute('aria-pressed', String(x.dataset.g === g))); $('vao-can').href = '#khach-nha' + i; veCon(i); };
// giá và số căn còn lại lấy thẳng từ bảng hàng, không viết tay
let conI = 1; function veCon(i = conI) { conI = i; const ds = bang.rieng ? [] : CAN.filter(c => c.k === i).map(c => can(kho, c.ma)).filter(c => c.tt === 'con'), o = $('can-con'); o.hidden = !ds.length; if (ds.length) o.textContent = en ? `From ${tien(Math.min(...ds.map(c => c.gia)))}, ${ds.length} homes left. Sample prices.` : `Từ ${tien(Math.min(...ds.map(c => c.gia)))}, còn ${ds.length} căn. Giá minh hoạ.`; }
kho.nghe(k => (k === 'bang' || k.startsWith('can-')) && veCon());
let bc = null; const moBC = async () => { bc ??= import('./bon-can.js').then(m => m.moBonCan($('can-ve'), { doi: ccDoi })); return bc; };
khiToi(cc, () => moBC().then(b => { window.__bc = b; new IntersectionObserver(e => b.hien(e[0].isIntersecting), { rootMargin: '20%' }).observe(cc); }).catch(() => { }));
ccN.forEach((x, i) => x.onclick = () => { ccDoi(i, ['ngay', 'hoang', 'dem', 'ngay'][i]); moBC().then(b => b.chon(i)); }); ccG.forEach(x => x.onclick = () => moBC().then(b => b.gio(x.dataset.g)));
// ---- một ngày trong căn nhà: cuộn tới đâu, trời đổi tới đó
const mn = $('mot-ngay'), mnA = [...mn.querySelectorAll('img')], dh = mn.querySelector('.dong-ho'); let thayMn = false;
const MOC = [[0, 390], [.24, 500], [.44, 1065], [.6, 1095], [.8, 1170], [1, 1260]], gioMn = p => { const i = Math.max(1, MOC.findIndex(m => p <= m[0])), [a, x] = MOC[i - 1], [b, y] = MOC[i]; return x + (y - x) * (p - a) / (b - a); }; // phút trong ngày, khớp với lúc ảnh đổi
function veNgay() { if (!thayMn || nha.hidden || giam) return; const r = mn.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))), k = (a, b) => { const x = Math.min(1, Math.max(0, (p - a) / (b - a))); return x * x * (3 - 2 * x); }, a = k(.24, .44), b = k(.60, .80), ph = Math.round(gioMn(p) / 5) * 5; mnA[1].style.opacity = a; mnA[2].style.opacity = b; mn.style.setProperty('--p', p); const t = String(ph / 60 | 0).padStart(2, '0') + ':' + String(ph % 60).padStart(2, '0'); if (dh.textContent !== t) dh.textContent = t; }
new IntersectionObserver(e => { thayMn = e[0].isIntersecting; veNgay(); }).observe(mn); addEventListener('scroll', () => requestAnimationFrame(veNgay), { passive: true }); addEventListener('resize', veNgay);
// ---- bản vẽ có số đo, tự đi từng phòng, rồi mở ra thành căn nhà thật
let veBan = null; khiToi($('ban-ve'), () => import('./ban-ve.js').then(m => { veBan = window.__bv = m.taoBanVe(0, { le: (w, h) => w > 900 ? [h * .06, 40, h * .06, 40] : [70, 6, 90, 6] }); $('giay-ve').append(veBan.e); }).catch(() => { }));
const bv = $('ban-ve'); let thayBv = false; function veBv() { if (!thayBv || nha.hidden || giam) return; const r = bv.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))); bv.style.setProperty('--p', Math.min(1, Math.max(0, (p - .15) / .6))); } new IntersectionObserver(e => { thayBv = e[0].isIntersecting; veBv(); }).observe(bv); addEventListener('scroll', () => requestAnimationFrame(veBv), { passive: true });
veCon(1);
// phòng kinh doanh chạy thử chỉ tải khi sắp tới; phim chỉ chạy khi nhìn thấy; màn cuối bật đèn
khiToi($('dau'), hero, '15%'); document.querySelectorAll('#nha video').forEach(v => new IntersectionObserver(e => e[0].isIntersecting && !giam ? v.play().catch(() => { }) : v.pause(), { threshold: .2 }).observe(v));
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { $('lienhe').classList.add('sang'); o.disconnect(); } }, { threshold: .3 }).observe($('lienhe'));
// tiếng Việt / English
const NN = $('nn'); NN.onclick = () => { en = !en; document.documentElement.lang = en ? 'en' : 'vi'; NN.textContent = en ? 'Tiếng Việt' : 'English'; document.querySelectorAll('[data-en]').forEach(e => { e.dataset.vi ??= e.innerHTML; e.innerHTML = en ? e.dataset.en.replace(/[<&]/g, '') : e.dataset.vi; }); veCon(); veNguoiBan(); veBan?.lai(); };
// liên hệ: soạn sẵn tin nhắn, không gửi đi đâu
const nguoiBan = () => kho.lay('danhthiep'), so = d => String(d || '').replace(/\D/g, '').replace(/^84/, '0').slice(0, 12), zalo = d => h('a.nut.vang.lon', { href: 'https://zalo.me/' + so(d), target: '_blank', rel: 'noopener' }, en ? 'Chat on Zalo' : 'Nhắn Zalo');
function veNguoiBan() { const d = nguoiBan(), o = $('goi-cho'); o.hidden = !(d?.ten && so(d.dt).length > 8); if (!o.hidden) o.replaceChildren(h('b', String(d.ten)), h('a.so', { href: 'tel:' + so(d.dt) }, String(d.dt)), zalo(d.dt)); } veNguoiBan(); kho.nghe(k => k === 'danhthiep' && veNguoiBan());
document.querySelectorAll('[data-goi]').forEach(x => x.addEventListener('click', () => { for (let i = 0; i < 4; i++) $('lh-v' + i).checked = i === +x.dataset.goi; setTimeout(() => $('lh-ten').focus({ preventScroll: true }), 900); }));
$('lh').onsubmit = e => { e.preventDefault(); const f = new FormData(e.target), t = String(f.get('ten') || '').trim(), o = $('lh-kq'), d = nguoiBan(); if (!t) { o.textContent = en ? 'Please add your name.' : 'Anh chị cho em xin tên.'; e.target.ten.focus(); return; } const v = f.getAll('viec').filter(x => x !== 'cần tư vấn'), tin = `Chào Veduta, tôi là ${t}. Tôi muốn nhận báo giá ${v.length ? 'gói ' + v.join(', ') : 'và tư vấn chọn gói'} cho dự án ${String(f.get('da') || '').trim() || '(tôi sẽ gửi tên sau)'}.`; o.replaceChildren(h('p', o.dataset.noi = d?.ten ? (en ? `Copy this and send it to ${d.ten}.` : `Chép lời nhắn rồi gửi cho ${d.ten}, số ${d.dt}.`) : (en ? 'Copy this message and send it to us.' : 'Chép lời nhắn rồi gửi cho người giới thiệu Veduta với anh chị.')), h('p.link', tin), h('div.hang', h('button.nut.dam.lon', { type: 'button', onclick: async ev => { try { await navigator.clipboard.writeText(tin); ev.target.textContent = en ? 'Copied' : 'Đã chép'; } catch { getSelection().selectAllChildren(o.querySelector('.link')); } } }, en ? 'Copy message' : 'Chép lời nhắn'), d?.ten && so(d.dt).length > 8 && zalo(d.dt))); };
kho.nghe((k, v, tu) => { if (k === 'tep' && tu === 'xa' && !self.claude) fetch(api_('tep')).then(r => r.ok ? r.arrayBuffer() : null).then(b => dungTep(b, false)).catch(() => { }); });
window.__nhac = trangThai;
addEventListener('hashchange', () => nhanMa() || canPhong() ? location.reload() : theo()); theo();
