// Lõi của máy chủ: ai được đọc gì, ai được ghi gì. may-chu.js (máy chủ riêng) và cloudflare/phong.js (bản trên mạng) cùng dùng đúng file này.
// Nơi gọi đưa vào: o (bản ghi), maNv (mã chuyên viên đã băm), L (luat-giu.js), CAN (bảng căn gốc), crypto, và các việc phat, xoa, luuMa, ngat.
export function taoLoi({ o, maNv, L, CAN, crypto, MUOI, laTruong, laCdt, phat, xoa, luuMa, ngat, toiDa = 2e4, nkToiDa = 5000 }) {
  const bam = x => crypto.createHash('sha256').update('veduta:' + x).digest('hex');
  /** Ai đang gọi: {vai: truong | sale | cdt | khach, id}. */
  const aiGoi = x => { const id = x && Object.hasOwn(maNv, bam(x)) && maNv[bam(x)]; return id ? { vai: 'sale', id } : laTruong(x) ? { vai: 'truong', id: 'truong' } : { vai: x && laCdt(x) ? 'cdt' : 'khach', id: '' }; };
  const laDoi = a => a.vai === 'truong' || a.vai === 'sale', khachDuoc = k => /^(khach|hen)-/.test(k);
  const giau = k => k.replace(/-(.*)/, (_, i) => '-' + crypto.createHmac('sha256', MUOI).update(i).digest('hex').slice(0, 16));
  /** Bản ghi mà từng vai được đọc; null là không được. */
  const choXem = (vai, k, v) => vai === 'truong' || vai === 'sale' ? [k, v] : k.startsWith('can-') ? [k, { tt: v.tt, gia: v.gia, het: v.het, t: v.t }] : /^(nv|nk)-/.test(k) ? vai === 'cdt' ? [k, v] : null : !khachDuoc(k) ? [k, v] : vai !== 'cdt' ? null : [giau(k), k.startsWith('hen-') ? { ma: v.ma, luc: v.luc, goi: v.goi, xoa: v.xoa, t: v.t } : { on: v.on, ng: v.ng, xoa: v.xoa, t: v.t }];
  const doc = vai => Object.fromEntries(Object.entries(o).map(([k, v]) => choXem(vai, k, v)).filter(Boolean));
  const sachNgay = g => { const n = Math.floor(Date.now() / 864e5); return Object.fromEntries(Object.entries(g && typeof g === 'object' ? g : {}).filter(([k, v]) => /^\d{5}-\w{1,5}$/.test(k) && +k.slice(0, 5) >= n - 15 && +k.slice(0, 5) <= n + 1 && v > 0).slice(-200).map(([k, v]) => [k, Math.min(14400, +v)])); };
  const ghiNk = (viec, ma, nv, cua, luc) => { phat('nk-' + luc.toString(36) + crypto.randomBytes(2).toString('hex'), { viec, ma, nv, cua, luc, t: luc }); const ds = Object.keys(o).filter(k => k.startsWith('nk-')); if (ds.length > nkToiDa) ds.sort((a, b) => o[a].luc - o[b].luc).slice(0, ds.length - nkToiDa).forEach(xoa); };
  /** Trạng thái gốc của căn theo bảng giá đang dùng; undefined là không có căn này. */
  const goc = ma => { const ds = o.bang?.ds; if (ds?.length) { const c = ds.find(x => x?.ma === ma); return c && (c.tt || 'con'); } const c = CAN.find(x => x.ma === ma); return c && (c.daBan ? 'ban' : 'con'); };
  /** Căn nào hết giờ thì mở bán lại và ghi nhật ký. */
  function nhaHet() { const luc = Date.now(); for (const k of Object.keys(o)) if (k.startsWith('can-') && L.hetGio(o[k], luc)) { const c = o[k]; phat(k, { ...L.nhaCan(c), t: Math.max(luc, c.t + 1) }); ghiNk('het', k.slice(4), '', c.nv, c.het); } }
  /** Tạo, đổi mã hoặc ngừng một chuyên viên; mã chỉ trả về đúng một lần. Trả về [trạng thái, dữ liệu]. */
  function doiNv(ai, d) {
    if (ai.vai !== 'truong') return [403, {}]; const ten = String(d?.ten || '').trim().slice(0, 60), cu = /^\w{1,24}$/.test(d?.id || '') && o['nv-' + d.id]; if (!cu && !ten) return [400, {}]; if (!cu && Object.keys(o).length > toiDa) return [507, {}];
    const id = cu ? d.id : crypto.randomBytes(5).toString('hex'), ma = d.nghi ? '' : [...crypto.randomBytes(12)].map(b => 'abcdefghjkmnpqrstuvwxyz23456789x'[b & 31]).join('');
    for (const h in maNv) if (maNv[h] === id) delete maNv[h]; if (ma) maNv[bam(ma)] = id; luuMa(); ngat(id); phat('nv-' + id, { ten: cu ? cu.ten : ten, nghi: d.nghi ? 1 : 0, t: Math.max(Date.now(), (cu?.t || 0) + 1) }); return [200, { id, ma }];
  }
  /** Ghi một bản ghi. Trả về [trạng thái, dữ liệu]. */
  function ghi(ai, d) {
    const doi = laDoi(ai), { k, v } = d || {}, coroi = typeof k === 'string' && Object.hasOwn(o, k);
    if (typeof k !== 'string' || !/^((can|khach|hen|nk)-\w{1,24}|man|bang|tep|danhthiep|quydinh)$/.test(k) || !v || typeof v !== 'object' || !(v.t > 0) || v.t > Date.now() + 6e5) return [400, {}];
    const hienCo = () => coroi ? choXem(ai.vai, k, o[k])?.[1] : undefined; if (!doi && !khachDuoc(k) || ai.vai === 'sale' && !/^((can|khach|hen)-|man$)/.test(k) || k.startsWith('nk-') && !v.xoa) return [403, { v: hienCo() }];
    if (k.startsWith('can-')) { nhaHet(); const luc = Date.now(), dau = goc(k.slice(4)); if (!dau) return [400, {}]; const r = L.xuLy({ ...o[k], tt: o[k]?.tt || dau }, v, { id: ai.id, truong: ai.vai === 'truong', phut: L.phutGiu(o.quydinh), luc }); if (r.loi === 'trung') return [409, { v: hienCo() }]; if (r.loi) return [403, { v: hienCo(), ly: r.loi }]; phat(k, { ...r.v, t: Math.max(v.t, luc, o[k]?.t || 0) + 1 }); if (r.viec) ghiNk(r.viec, k.slice(4), ai.id, r.chu, luc); return [200, {}]; }
    if (coroi && o[k].t >= v.t) return [409, { v: hienCo() }]; if (k === 'quydinh') v.phut = L.phutGiu(v);
    if (/^khach-/.test(k) && !doi) v.ng = sachNgay({ ...sachNgay(o[k]?.ng), ...Object.fromEntries(Object.entries(sachNgay(v.ng)).map(([m, n]) => [m, Math.max(n, +o[k]?.ng?.[m] || 0)])) });
    if (/^khach-/.test(k) && !doi && o[k]) { const c = o[k], gop = (a, b) => { const r = { ...a }; for (const [m, n] of Object.entries(b || {}).slice(0, 200)) r[m] = Math.max(+r[m] || 0, +n || 0); return r; }; if (/^Khách \w{1,4}$/.test(v.ten || '')) v.ten = c.ten; v.xem = gop(c.xem, v.xem); v.phong = gop(c.phong, v.phong); v.luot = Math.max(+v.luot || 0, (+c.luot || 0) + (Date.now() - (c.on || 0) > 6e5 ? 1 : 0)); } // khách không đọc được hồ sơ của mình nên máy chủ tự gộp
    if (!coroi && Object.keys(o).length > toiDa) return [507, {}]; phat(k, v); return [200, {}];
  }
  return { bam, aiGoi, laDoi, choXem, doc, nhaHet, doiNv, ghi };
}
