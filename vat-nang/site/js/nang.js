// Vị trí mặt trời (xấp xỉ NOAA) và phần sàn có nắng chiếu tới trong từng phòng.
import { DU_AN, PHONG } from './du-an.js';
const R = Math.PI / 180;

/** thang: 1..12 (ngày 21), gio: giờ Việt Nam dạng thập phân. Trả về cao độ, phương vị (độ, từ Bắc theo chiều kim đồng hồ). */
export function matTroi(thang, gio, viDo = DU_AN.viDo, kinhDo = DU_AN.kinhDo) {
  const ngay = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334][thang - 1] + 21;
  const g = 2 * Math.PI / 365 * (ngay - 1 + (gio - 12) / 24);
  const eot = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const d = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const ha = ((gio * 60 + eot + 4 * kinhDo - 60 * 7) / 4 - 180) * R, f = viDo * R;
  const cao = Math.asin(Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(ha));
  const az = Math.atan2(-Math.sin(ha), Math.tan(d) * Math.cos(f) - Math.sin(f) * Math.cos(ha));
  return { cao: cao / R, az: (az / R + 360) % 360 };
}
/** Véc-tơ chỉ về mặt trời: x đông, y lên, z nam. */
export function huongNang(m) {
  const a = m.cao * R, z = m.az * R;
  return [Math.sin(z) * Math.cos(a), Math.sin(a), -Math.cos(z) * Math.cos(a)];
}
/** Đổi véc-tơ sang hệ của căn hộ k (xoay 90° mỗi góc): x về phía hông, z về phía trước. */
export function vaoCan([x, y, z], k) {
  for (let i = 0; i < k; i++) [x, z] = [-z, x];
  return [x, y, z];
}
const CUA_TRUOC = [[.15, 2.72, .9], [3.0, 6.05, .9], [6.3, 11.35, 1.9]], CUA_HONG = [[.25, 4.3], [4.7, 7.0]];
const CAO_CUA = 2.6, TRAN = 2.9;
/** Phần sàn (0..1) có nắng trực tiếp trong một phòng. */
export function nangTrongPhong(p, thang, gio, k) {
  const m = matTroi(thang, gio); if (m.cao < 1) return 0;
  const [sx, sy, sz] = vaoCan(huongNang(m), k), [x0, y0, x1, y1] = p.o; let dem = 0; const N = 9;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = x0 + (x1 - x0) * (i + .5) / N, y = y0 + (y1 - y0) * (j + .5) / N;  // y: chiều sâu vào nhà
    let ok = false;
    if (sz > 1e-3) { const t = y / sz, h = sy * t, cx = x + sx * t;               // ra cửa mặt trước
      if (h < CAO_CUA && cx > x0 - .1 && cx < x1 + .1) for (const [a, b, o] of CUA_TRUOC)
        if (cx > a && cx < b && sy * (y + o) / sz < TRAN) ok = true; }
    if (!ok && sx > 1e-3 && x1 > 11) { const t = (11.6 - x) / sx, h = sy * t, cy = y - sz * t;  // ra cửa hông
      if (h < CAO_CUA && cy > 0) for (const [a, b] of CUA_HONG)
        if (cy > a && cy < b && sy * (12.4 - x) / sx < TRAN) ok = true; }
    if (ok) dem++;
  }
  return dem / (N * N);
}
/** Dải nắng cả ngày của một phòng, mỗi 15 phút. */
const nho = new Map();
export function daiNang(p, thang, k) {
  const key = p.id + thang + k; if (nho.has(key)) return nho.get(key);
  const a = []; for (let g = 5; g < 19; g += .25) a.push(nangTrongPhong(p, thang, g + .125, k));
  nho.set(key, a); return a;
}
export function tomTat(thang, k, id) {
  const ds = PHONG.filter(p => !id || p.id === id).map(p => daiNang(p, thang, k)); let sang = 0, chieu = 0;
  for (let i = 0; i < ds[0].length; i++) { const v = Math.max(...ds.map(d => d[i])); if (v > .03) (5 + i * .25 < 12 ? sang += .25 : chieu += .25); }
  return { sang, chieu };
}
export const gioChu = g => { const m = Math.round(g * 60); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
