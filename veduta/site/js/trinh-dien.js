// Một buổi chốt căn tự diễn: điện thoại khách, máy chuyên viên và màn hình lớn chạy thật trên dữ liệu thử. Chạm vào máy nào thì dừng diễn, để người xem tự bấm.
import { h, veNha, can, CAN, timMa } from './chung.js';
import { giam } from './song.js';
import { moManHinh } from './man-hinh.js';
import { moSale } from './sale.js';
import { moKhach } from './khach.js';
export function moTrinhDien(goc, k, may) {
  const a = may('tivi', 'Màn hình lớn'), b = may('dt.sale-may', 'Chuyên viên'), c = may('dt.khach-may', 'Khách'), loi = h('h1.loi-dien', { 'aria-live': 'polite' }), buoc = h('div.buoc', { role: 'group', 'aria-label': 'Các bước' }), nut = h('button.nut.mo', { onclick: () => chay ? dung() : tiep() }), dan = h('div.dan', a.e, b.e, c.e);
  goc.className = 'trinh-dien'; goc.replaceChildren(h('header.dau', veNha(), loi, nut), dan, buoc); b.t.classList.add('trong-may'); c.t.classList.add('trong-may');
  const M = moManHinh(a.t, k, { lui: false }), S = moSale(b.t, k, { lui: false, chieuNgay: true }), K = moKhach(c.t, k, { mau: true, lui: false }); let i = -1, chay = false, hen = 0;
  const ma = timMa('1801') && can(k, '1801').tt === 'con' ? '1801' : (CAN.find(x => can(k, x.ma).tt === 'con') || CAN[0]).ma, tra = tt => can(k, ma).tt !== tt && k.dat('can-' + ma, { tt, nv: 'mau1', giuLuc: Date.now(), ...(tt === 'giu' ? { het: Date.now() + 18e5, phut: 30 } : {}) });
  const KB = [
    ['Khách mở link chuyên viên vừa gửi', 'khach', 5200, () => { tra('con'); K.mo('toancanh'); S.doiTab('hang'); S.chieu({ che: 'toa' }); }],
    [`Chạm vào ô cửa sáng đèn: căn ${ma}`, 'khach', 5600, () => { tra('con'); K.mo('toancanh'); K.chon(ma); }],
    ['Bước vào nhà, ngắm thành phố từ sofa', 'khach', 6800, () => { tra('con'); K.chon(ma); K.mo('nha'); }],
    ['Chuyên viên thấy ngay khách đang mê căn nào', 'sale', 6200, () => { tra('con'); S.chon(ma); S.doiTab('khach'); }],
    ['Một chạm, cả phòng cùng ngắm', 'tivi', 7200, () => { tra('con'); S.doiTab('man'); S.chieu({ che: 'nha', phong: 'khach', ma }); }],
    ['Giữ chỗ, mọi màn hình đổi cùng lúc', 'sale', 6600, () => { S.chon(ma); S.doiTab('hang'); K.mo('toancanh'); K.chon(ma); tra('giu'); S.chieu({ che: 'can', ma }); }],
    ['Căn nhà đã có chủ', 'tivi', 7000, () => { S.chon(ma); tra('ban'); S.chieu({ che: 'can', ma }); }],
  ];
  buoc.append(...KB.map(([t], n) => h('button', { 'aria-label': `Bước ${n + 1}: ${t}`, onclick: () => { dung(); den(n); } }, h('i'))));
  function den(n) { i = n; const [t, noi, ms, f] = KB[n]; loi.textContent = t; dan.dataset.noi = noi; [...buoc.children].forEach((e, q) => { e.toggleAttribute('data-qua', q < n); q === n ? e.setAttribute('aria-current', 'step') : e.removeAttribute('aria-current'); e.style.setProperty('--ms', ms + 'ms'); }); f(); clearTimeout(hen); if (chay) hen = setTimeout(() => den((n + 1) % KB.length), ms); }
  function dung() { chay = false; clearTimeout(hen); goc.removeAttribute('data-chay'); nut.textContent = 'Xem tự diễn'; }
  function tiep() { chay = true; goc.dataset.chay = '1'; nut.textContent = 'Tạm dừng'; den((i + 1) % KB.length); }
  dan.addEventListener('pointerdown', () => chay && dung(), true); const an = () => { if (document.hidden && chay) dung(); }; document.addEventListener('visibilitychange', an);
  if (giam) { dung(); den(0); } else tiep();
  return { sb: M.sb, den, M, S, K, k, huy() { clearTimeout(hen); document.removeEventListener('visibilitychange', an); [M, S, K].forEach(x => x.huy()); } };
}
