// Vị trí mặt trời (xấp xỉ NOAA).
const R = Math.PI / 180;

/** thang: 1..12 (ngày 21), gio: giờ Việt Nam dạng thập phân. Trả về cao độ, phương vị (độ, từ Bắc theo chiều kim đồng hồ). */
export function matTroi(thang, gio, viDo, kinhDo) {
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
