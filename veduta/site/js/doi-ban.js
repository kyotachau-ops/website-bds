// Đội bán: ai đang làm việc trên máy này, ai giữ căn nào tới mấy giờ, và nhật ký từng việc.
import { can, timMa, bang, bayGio } from './chung.js';
import { xuLy, phutGiu } from './luat-giu.js';
/** Tên ví dụ để dự án mẫu chạy thử được ngay; dự án riêng và máy chủ riêng không dùng. */
export const NV_MAU = [{ id: 'mau1', ten: 'Minh Anh' }, { id: 'mau2', ten: 'Quốc Bảo' }, { id: 'mau3', ten: 'Thu Hà' }];
const laMau = kho => !kho.maychu && !bang.rieng && !kho.loc('nv-').length;
export const dsNv = kho => laMau(kho) ? NV_MAU : kho.loc('nv-').map(([id, v]) => ({ id, ten: String(v.ten || ''), nghi: !!v.nghi })).sort((a, b) => a.ten.localeCompare(b.ten, 'vi'));
export const tenNv = (kho, id) => !id ? 'Đồng nghiệp' : id === 'truong' ? 'Trưởng phòng' : (dsNv(kho).find(x => x.id === id) || NV_MAU.find(x => x.id === id))?.ten || 'Chuyên viên';
const KHOA = 'lien-mach-toi'; let chon = 'truong'; try { chon = localStorage.getItem(KHOA) || 'truong'; } catch { }
/** Người đang dùng máy này. Có máy chủ thì theo mã đăng nhập; chạy thử thì tự chọn vai để xem. */
export const toi = kho => { if (kho.maychu) return { id: kho.nv || '', truong: kho.vai === 'truong' }; const id = kho.id !== 'thu' && dsNv(kho).some(x => x.id === chon && !x.nghi) ? chon : 'truong'; return { id, truong: id === 'truong' }; };
export function doiVai(id) { chon = id; try { localStorage.setItem(KHOA, id); } catch { } }
export const soPhut = kho => phutGiu(kho.lay('quydinh'));
/** Làm một việc với một căn. Trả về chuỗi lỗi, hoặc '' nếu được. */
export function lamViec(kho, ma, lenh) {
  const t = toi(kho), luc = bayGio(), cu = { ...kho.lay('can-' + ma) }, c = can(kho, ma); if (cu.tt !== 'giu') cu.tt = c.tt; const r = xuLy(cu, { lenh }, { ...t, phut: soPhut(kho), luc }); if (r.loi) return r.loi;
  kho.dat('can-' + ma, { ...r.v, ...(kho.maychu ? { lenh } : {}) }); if (!kho.maychu && r.viec) ghi(kho, r.viec, ma, t.id, r.chu, luc); return '';
}
const ghi = (kho, viec, ma, nv, cua, luc, k = luc.toString(36) + Math.random().toString(36).slice(2, 5)) => kho.dat('nk-' + k, { viec, ma, nv, cua, luc });
/** Không có máy chủ thì bàn sale tự ghi khi một căn hết giờ; khoá cố định nên nhiều máy ghi cũng chỉ thành một dòng. */
export function ghiHetGio(kho, ma, v) { const k = 'h' + ma + Math.round(v.het).toString(36); if (!kho.maychu && !kho.lay('nk-' + k)) ghi(kho, 'het', ma, '', v.nv, v.het, k); }
export const nhatKy = kho => kho.loc('nk-').map(([, v]) => v).filter(v => +v.luc > 0 && timMa(v.ma)).sort((a, b) => b.luc - a.luc);
/** Đếm theo người từ một mốc thời gian. */
export function theoNguoi(nk, tu) { const o = {}; for (const x of nk) { if (x.luc < tu) continue; const p = o[x.cua || x.nv] ??= { giu: 0, chot: 0, het: 0 }; if (x.viec in p) p[x.viec]++; } return Object.entries(o).map(([id, p]) => ({ id, ...p })).filter(p => p.giu + p.chot + p.het).sort((a, b) => b.chot - a.chot || b.giu - a.giu); }
