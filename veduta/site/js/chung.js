// Phần dùng chung cho mọi màn hình: dữ liệu căn, trạng thái, tạo phần tử.
import { DU_AN, HUONG, CAN } from './du-an.js';
import { hetGio } from './luat-giu.js';
export { DU_AN, HUONG, CAN };
/** Giờ chung theo máy chủ, để đồng hồ giữ chỗ trên mọi máy chạy giống nhau. */
export const dongHo = { lech: 0 }, bayGio = () => Date.now() + dongHo.lech;
export const TT = { con: 'Đang mở bán', giu: 'Đã giữ chỗ', ban: 'Đã có chủ' };
export const MAU = { con: '#e6bd7c', giu: '#cf6f45', ban: '#5f6b73' };
/** Bảng hàng riêng của dự án (từ file CSV) thay cho bảng mẫu. ds: [{ma, gia (triệu), tt, huong, dt}] */
export const bang = { rieng: false }; const GOC_CAN = [...CAN];
export function datBang(ds) { bang.rieng = !!ds?.length; const m = !bang.rieng ? GOC_CAN : ds.filter(x => /^\d{4}$/.test(x?.ma)).slice(0, 4000).map(x => ({ ma: x.ma, tang: +x.ma.slice(0, 2), k: (+x.ma.slice(2) - 1) % 4, gia: +x.gia || 0, daBan: x.tt === 'ban', dau: TT[x.tt] ? x.tt : 'con', huong: String(x.huong || '').slice(0, 40), dt: +x.dt || 0 })).sort((a, b) => a.ma < b.ma ? -1 : 1); CAN.splice(0, CAN.length, ...m); }
export const soTang = () => Math.max(1, ...CAN.map(c => c.tang)), cungTang = t => CAN.filter(c => c.tang === t), tenHuong = c => c.huong || (bang.rieng ? 'Căn ' + c.ma : HUONG[c.k].ten), dtCan = c => c.dt || (bang.rieng ? 0 : DU_AN.dienTich);
export const moTa = c => [dtCan(c) && dtCan(c) + ' m²', !bang.rieng && HUONG[c.k].ngu + ' phòng ngủ', (!bang.rieng || c.huong) && 'hướng ' + tenHuong(c)].filter(Boolean).join(', ');
export const tenNha = c => !c || bang.rieng ? '' : 'Căn ' + HUONG[c.k].nha, cauNhin = c => !c || bang.rieng ? '' : HUONG[c.k].nhin;
export const timMa = ma => CAN.find(c => c.ma === ma);
export const tien = g => !g ? 'Liên hệ nhận giá' : (g / 1000).toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' tỷ';
/** Căn kèm trạng thái và giá mới nhất trong kho chung. */
export const can = (kho, ma) => { const c = timMa(ma), o = kho.lay('can-' + ma); const het = hetGio(o, bayGio()); return c && { ...c, tt: het ? 'con' : TT[o?.tt] ? o.tt : c.dau || (c.daBan ? 'ban' : 'con'), gia: +o?.gia || c.gia, ...(o?.tt === 'giu' && !het ? { nv: o.nv || '', het: +o.het || 0, giuLuc: +o.giuLuc || 0, xin: +o.xin || 0 } : {}) }; };
/** h('button.nut', {onclick}, 'chữ', con...) — chữ luôn vào bằng textContent nên dữ liệu chung không thành mã. */
export function h(ten, thuoc, ...con) {
  const [the, ...lop] = ten.split('.'), e = document.createElement(the || 'div'); if (lop.length) e.className = lop.join(' ');
  if (thuoc != null && (typeof thuoc !== 'object' || thuoc.nodeType || Array.isArray(thuoc))) { con.unshift(thuoc); thuoc = null; }
  for (const [k, v] of Object.entries(thuoc || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) e[k] = v; else if (k === 'css') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v); }
  for (const c of con.flat(9)) if (c != null && c !== false) e.append(c); return e;
}
const D = { toa: 'M5 21V4l9-2v19M14 8h5v13M8 7h3M8 11h3M8 15h3M3 21h18', viTri: 'M12 21s7-6.4 7-11.5A7 7 0 0 0 5 9.500C5 14.600 12 21 12 21ZM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5', matBang: 'M3 3h18v18H3zM3 12h7M13 12h8M12 3v5M12 21v-5', nha: 'M3 11.500 12 4l9 7.500M5.500 10v10h13V10M10 20v-6h4v6', tien: 'M3 17c2-1.500 4-1.500 6 0s4 1.500 6 0 4-1.500 6 0M3 21c2-1.500 4-1.500 6 0s4 1.500 6 0 4-1.500 6 0M8 13V5a2 2 0 0 1 4 0M16 13V5a2 2 0 0 1 4 0M8 9h8', anh: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5M15.500 9.500h.01', giay: 'M6 2h9l4 4v16H6zM14 2v5h5M9 12h7M9 16h7', dong: 'm6 6 12 12M18 6 6 18', ngay: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.500 1.500M17.500 17.500 19 19M19 5l-1.500 1.500M6.500 17.500 5 19', dem: 'M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z', man: 'M3 4h18v12H3zM9 20h6M12 16v4', nguoi: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c.500-4.500 3.500-7 8-7s7.500 2.500 8 7', doi: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M2.500 20c.400-4 3-6 6.500-6s6.100 2 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .800 3.200 2.700 3.500 5.500', luoi: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', tep: 'M12 16V4M7 9l5-5 5 5M4 16v4h16v-4', mat: 'M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6', trai: 'm15 5-7 7 7 7', kia: 'M4 9h13l-4-4M20 15H7l4 4', hoang: 'M3 18h18M6 14a6 6 0 0 1 12 0M12 3v3M4.500 7.500l2 2M19.500 7.500l-2 2M7 21.500h10' };
export function bieu(k) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS(s.namespaceURI, 'path'); p.setAttribute('d', D[k]); s.append(p); return s; }
/** Cố định một nút quay lại trang chính. */
export const veNha = () => h('a.nut.kinh.tron', { href: '#', 'aria-label': 'Về trang chính' }, bieu('trai'));
let _bao; export function bao(chu, goc = document.body) { _bao?.remove(); const b = _bao = h('p.bao', { role: 'status' }, chu); goc.append(b); setTimeout(() => b.remove(), 3600); }
/** Bảng hàng dạng mặt đứng toà nhà: 24 hàng x 4 căn. */
export function bangHang(kho, chon) {
  const o = {}, g = h('div.bang', { role: 'group', 'aria-label': 'Bảng hàng, mỗi ô là một căn' });
  function dung() { g.replaceChildren(); for (const k in o) delete o[k]; const cot = Math.max(...CAN.map(c => +c.ma.slice(2))); g.style.setProperty('--cot', cot); for (let t = soTang(); t >= 1; t--) { g.append(h('span.tang', t)); for (let i = 1; i <= cot; i++) { const ma = String(t).padStart(2, '0') + String(i).padStart(2, '0'); g.append(timMa(ma) ? o[ma] = h('button', { onclick: () => chon(ma) }, ma) : h('span')); } } }
  let dang = null; const ve = ma => { const c = can(kho, ma), e = o[ma]; if (!c.het) e.style.removeProperty('--han'); if (e.dataset.tt !== c.tt) { e.dataset.tt = c.tt; e.setAttribute('aria-label', `Căn ${ma}, ${TT[c.tt].toLowerCase()}`); } };
  dung(); Object.keys(o).forEach(ve); const tat = kho.nghe(k => k === 'bang' ? (dung(), Object.keys(o).forEach(ve), dang && o[dang]?.setAttribute('aria-current', 'true')) : k.startsWith('can-') ? o[k.slice(4)] && ve(k.slice(4)) : 0);
  return { e: g, o, tat, danh(ma) { if (dang) o[dang]?.removeAttribute('aria-current'); dang = o[ma] ? ma : null; if (dang) o[dang].setAttribute('aria-current', 'true'); } };
}
export const chuThich = () => h('div.chu-thich', Object.entries(TT).map(([k, t]) => h('span', { 'data-tt': k }, t)));
