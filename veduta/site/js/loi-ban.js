// Lời bán hàng cho chuyên viên: soạn từ đúng căn khách đã ngắm và đúng tình trạng bảng hàng lúc này. Không bịa khan hiếm, không hứa thay chủ đầu tư.
import { h, bieu, bao, can, tien, CAN, DU_AN, timMa, tenNha, cauNhin, bang } from './chung.js';
const thuong = s => s ? s[0].toLowerCase() + s.slice(1) : '', hoa = s => s[0].toUpperCase() + s.slice(1);
export const conCung = (kho, c) => CAN.filter(x => x.k === c.k && can(kho, x.ma).tt === 'con');
/** Căn còn mở bán giống căn c nhất: cùng mẫu, tầng gần nhất. */
export const ganNhat = (kho, c, dk = () => true) => conCung(kho, c).filter(x => x.ma !== c.ma && dk(can(kho, x.ma))).sort((a, b) => Math.abs(a.tang - c.tang) - Math.abs(b.tang - c.tang))[0];
export const goi = ten => !ten || /^Khách( |$)/.test(ten) ? 'anh chị' : String(ten);
const ta = c => `căn ${c.ma}${tenNha(c) ? ', mẫu ' + tenNha(c).replace('Căn ', '') + ',' : ''}`;
export function loiNhan(kho, ten, ma) {
  const t = goi(ten), c = ma && can(kho, ma), mo = `Dạ em chào ${t}, em ở ${DU_AN.ten}. `; if (!c) return mo + `${hoa(t)} thích thức dậy thấy sông hay thấy phố ạ? ${hoa(t)} nói em một ý, em gửi đúng căn hợp nhất.`;
  const gia = x => x.gia ? `, giá ${tien(x.gia)}` : ''; if (c.tt === 'con') return mo + `${hoa(ta(c))} vẫn đang mở bán${gia(c)}.${cauNhin(c) ? ` Căn này ${thuong(cauNhin(c))}.` : ''} Em mời ${t} ghé đứng thử đúng hướng nhìn ấy. ${hoa(t)} tiện chiều thứ bảy hay sáng chủ nhật ạ?`;
  const g = ganNhat(kho, c); return mo + `Căn ${c.ma} đã có ${c.tt === 'giu' ? 'người giữ chỗ' : 'chủ'} rồi ạ. ` + (g ? `Cùng mẫu đó còn căn ${g.ma} ở tầng ${g.tang}${gia(can(kho, g.ma))}. Em gửi ${t} xem trước khi mở rộng rãi nhé?`.replace(' trước khi mở rộng rãi', ' ngay hôm nay') : `Em chọn sẵn căn có tầm nhìn gần giống, ${t} cho em năm phút gọi nhé?`);
}
/** Khách còn phân vân: mỗi câu có lời đáp bằng số liệu thật của bảng hàng và một câu hỏi để đi tiếp. */
export function phanVan(kho, ma) {
  const c = can(kho, ma), re = ganNhat(kho, c, x => x.gia && x.gia < c.gia), n = conCung(kho, c).length, ten = bang.rieng ? 'cùng hướng' : 'mẫu ' + tenNha(c).replace('Căn ', '');
  return [
    ['Giá này hơi cao', re ? `Dạ, em hiểu. Cùng ${ten}, căn ${re.ma} ở tầng ${re.tang} là ${tien(can(kho, re.ma).gia)}, nhẹ hơn ${tien(c.gia - can(kho, re.ma).gia)}. Mình đứng thử hai tầng trên màn hình, anh chị thấy phần chênh có đáng không ạ?` : `Dạ, em hiểu. Đây đang là mức nhẹ nhất của ${ten}. Anh chị muốn em mở mẫu khác để so, hay mình xem lịch thanh toán của căn này trước ạ?`],
    ['Để anh chị về suy nghĩ thêm', `Dạ vâng ạ. Để em gửi đúng phần anh chị cần: anh chị còn cân nhắc về giá, về hướng nhìn hay về lịch thanh toán ạ? ${n > 1 ? `Hiện ${ten} còn ${n} căn mở bán` : `Hiện đây là căn cuối của ${ten}`}, có thay đổi em báo liền.`],
    ['Phải hỏi lại gia đình', `Dạ đúng rồi ạ, nhà là của cả nhà. Em gửi anh chị link đúng căn ${ma}, tối nay cả nhà cùng bước vào xem. Mai em gọi lại lúc mấy giờ thì tiện ạ?`],
    ['Sợ nhà thật không giống hình', 'Dạ, anh chị cẩn thận là đúng. Hình trên đây là phối cảnh, phần chốt luôn theo hợp đồng và bảng bàn giao. Em mở danh mục bàn giao, mình đối chiếu từng phòng nhé, anh chị muốn bắt đầu từ phòng nào ạ?'],
  ];
}
export function chep(chu, goc, nut) { const xong = () => { if (nut) { const cu = nut.textContent; nut.textContent = 'Đã chép'; setTimeout(() => nut.textContent = cu, 1800); } else bao('Đã chép.', goc); }; return navigator.clipboard?.writeText(chu).then(xong, () => bao('Trình duyệt không cho chép. Anh chị bôi đen phần chữ giúp em.', goc)); }
export function hopLoi(goc, tieu, ds) { const d = h('dialog.loi-ban', h('button.dong', { 'aria-label': 'Đóng', onclick: () => d.close() }, bieu('dong')), h('h2', tieu), ds.map(([q, a], i) => h('details', { open: i === 0 || null, name: 'loi' }, h('summary', q), h('p', a), h('button.nut.vien', { onclick: e => chep(a, goc, e.currentTarget) }, 'Chép câu này')))); d.onclose = () => d.remove(); goc.append(d); goc.classList.contains('trong-may') ? d.show() : d.showModal(); }
