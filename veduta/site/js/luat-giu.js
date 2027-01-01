// Luật giữ chỗ. Máy chủ và trình duyệt cùng đọc đúng file này nên không bên nào hiểu khác bên nào.
// Căn: {tt, nv, giuLuc, het, phut, xin, banLuc, vua:{nv, luc}, gia}. Việc: giu, chot, tha, xin, duyet, tuchoi.
export const PHUT = 30, CHON_PHUT = [15, 30, 60, 120, 1440];
export const phutGiu = q => Math.min(10080, Math.max(.1, +q?.phut || PHUT));
export const hetGio = (c, luc) => c?.tt === 'giu' && c.het > 0 && c.het <= luc;
/** Căn sau khi hết giờ: tự mở bán lại, nhớ ai vừa giữ. */
export const nhaCan = c => ({ gia: c.gia, tt: 'con', vua: { nv: c.nv, luc: c.het } });
/** Một người xin đổi một căn. Trả về {v, viec} nếu được, {loi: 'trung' | 'quyen' | 'nghi'} nếu không. */
export function xuLy(cu, v, { id, truong, phut, luc }) {
  const c = hetGio(cu, luc) ? nhaCan(cu) : cu || {}, cua = truong || c.nv === id, dang = c.tt === 'giu', lenh = v.lenh || { giu: 'giu', ban: 'chot', con: 'tha', '': 'dau' }[v.tt ?? ''], gia = truong && v.gia != null ? v.gia : c.gia;
  const ra = (x, viec, chu = id) => ({ v: { gia, ...x }, viec, chu }), loi = l => ({ loi: l });
  if (lenh === 'giu') { if (dang || c.tt === 'ban') return loi('trung'); if (!truong && c.vua?.nv === id && luc < c.vua.luc + phut * 6e4) return loi('nghi'); return ra({ tt: 'giu', nv: id, giuLuc: luc, het: luc + phut * 6e4, phut }, 'giu'); }
  if (lenh === 'chot') { if (c.tt === 'ban') return loi('trung'); if (!truong && !(dang && cua)) return loi('quyen'); return ra({ tt: 'ban', nv: dang && c.nv || id, giuLuc: c.giuLuc, banLuc: luc }, 'chot', dang && c.nv || id); }
  if (lenh === 'tha') { if (!truong && !(dang && cua)) return loi('quyen'); return ra({ tt: 'con', vua: dang ? { nv: c.nv, luc } : undefined }, c.tt === 'ban' ? 'mo' : 'tha', c.nv || id); }
  if (lenh === 'xin') return dang && c.nv === id ? ra({ ...c, xin: luc }, 'xin') : loi('quyen');
  if (lenh === 'duyet') return !truong ? loi('quyen') : !dang ? loi('trung') : ra({ ...c, het: Math.max(luc, c.het || luc) + phut * 6e4, phut, xin: 0 }, 'duyet', c.nv);
  if (lenh === 'tuchoi') return !truong ? loi('quyen') : !dang ? loi('trung') : ra({ ...c, xin: 0 }, 'tuchoi', c.nv);
  if (lenh === 'dau') return truong ? ra({ tt: '' }, null) : loi('quyen');
  return loi('quyen');
}
