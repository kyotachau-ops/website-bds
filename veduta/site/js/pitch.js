// Bộ bán hàng cho người đi giới thiệu Veduta tới chủ đầu tư và sàn: danh thiếp, kịch bản buổi gặp, lời đáp, tin nhắn mẫu. Không có lối vào từ trang chủ.
import { h, bao, veNha } from './chung.js';
import { linkTrang } from './sale.js';
import { chep } from './loi-ban.js';
const KICH = [
  ['Mở bằng hình, chưa nói gì', '', 'Bật nhạc, để phim chạy hết một vòng. Im lặng mười giây rồi hỏi:', 'Nếu khách của anh chị thấy cảnh này trước khi tới nhà mẫu, họ có hỏi giá sớm hơn không ạ?'],
  ['Để họ tự chọn một căn', 'khach', 'Đưa điện thoại cho người quyết định. Để họ tự chạm.', 'Anh chị thử chọn căn cho chính mình xem. Anh chị thích tầng nào ạ?'],
  ['Cho họ bước vào nhà', 'khach-nha1', 'Đổi sang hoàng hôn, ra ban công.', 'Khách mua nhà trên giấy sợ nhất là không hình dung được. Ở đây họ đứng trong nhà rồi mới nói chuyện giá.'],
  ['Cho xem một buổi chốt căn', 'trinhdien', 'Để tự diễn hết bảy bước, khoảng 45 giây.', 'Khách ngắm căn nào, chuyên viên biết căn đó. Giữ chỗ một chạm, có đồng hồ đếm ngược, hết giờ căn tự mở bán lại. Hiện đội mình đang giữ chỗ bằng cách nào ạ?'],
  ['Cho họ thấy số', 'baocao', 'Để báo cáo tự chạy, dừng ở màn Việc tuần tới. Nói rõ đây là số liệu ví dụ.', 'Mỗi tuần anh chị mở ra là biết căn nào khách mê, căn nào cần đẩy. Hiện anh chị biết điều đó bằng cách nào ạ?'],
  ['Đưa về dự án của họ', 'ghep', 'Bấm Thử với file mẫu.', 'File 3D và bảng giá anh chị đang có là đủ để bắt đầu. Ai đang giữ file 3D của dự án ạ?'],
  ['Chốt bước tiếp theo', '', 'Kéo tới ba gói, chỉ vào gói Mở Bán.', 'Nếu đợt tới mở bán bằng cách này, anh chị muốn bắt đầu từ một căn mẫu hay làm luôn cả toà ạ?'],
];
const HOI = [
  ['Bên anh có website rồi', 'Dạ, mình giữ nguyên website ạ. Website kể về dự án, Veduta là nơi khách chọn căn và chuyên viên giữ chỗ. Chỉ cần đặt một nút Chọn căn dẫn sang đây. Hiện khách xem web xong thì làm gì tiếp theo ạ?'],
  ['Đã có dự án nào dùng chưa?', 'Dạ, Altana anh chị vừa xem là dự án mẫu do bên em tự dựng để anh chị bấm thử thật. Vì vậy em đề nghị bắt đầu từ một căn mẫu của chính dự án mình, ưng rồi mới làm cả toà. Anh chị muốn thử với mẫu căn nào ạ?'],
  ['Hai sale giành nhau một căn thì sao?', 'Dạ, ai bấm trước người đó giữ, và chỉ giữ được trong thời gian anh chị đặt. Hết giờ căn tự mở bán lại, chính người đó không bấm giữ tiếp ngay được. Muốn lâu hơn phải qua trưởng phòng duyệt, và mọi bước đều có nhật ký. Đội mình đang cho giữ bao lâu ạ?'],
  ['Chi phí bao nhiêu?', 'Dạ, giá đi theo số mẫu căn và số màn hình, nên em xin file mặt bằng rồi gửi báo giá rõ từng dòng. Dự án mình có mấy mẫu căn ạ?'],
  ['Bao lâu thì xong?', 'Dạ, em xem file 3D trước rồi mới hẹn ngày, và ghi ngày đó vào báo giá. Đợt mở bán gần nhất của mình là khi nào để em tính ngược lại ạ?'],
  ['Đội sale lớn tuổi, sợ khó dùng', 'Dạ, bàn chuyên viên chỉ có ba việc: bảng hàng, khách, màn hình. Mời anh chị gọi một bạn sale vào bấm thử ngay bây giờ được không ạ?'],
  ['Thông tin khách nằm ở đâu?', 'Dạ, hệ thống chạy được trên máy chủ riêng của dự án, và chỉ ghi lại khi khách bấm Đồng ý. Bên mình có người phụ trách công nghệ để em trao đổi kỹ hơn không ạ?'],
  ['Hình đẹp vậy, nhà thật có giống không?', 'Dạ, hình dựng từ file 3D và vật liệu bàn giao của chính dự án, và trên trang luôn ghi rõ là phối cảnh. Anh chị gửi em bảng vật liệu, mình chốt từng món trước khi dựng nhé?'],
  ['Để anh bàn lại với ban giám đốc', 'Dạ vâng ạ. Em gửi anh chị link để cả phòng họp cùng bấm. Trong ban giám đốc, ai là người quan tâm nhất tới tốc độ bán ạ? Em chuẩn bị riêng phần đó.'],
];
const ky = d => d?.ten ? `\n${d.ten}${d.dt ? ', ' + d.dt : ''}` : '', TIN = [
  ['Nhắn lần đầu', d => `Em chào anh chị. Em gửi anh chị một phòng kinh doanh chạy ngay trên điện thoại: khách tự chọn căn, bước vào nhà, ngắm hoàng hôn từ ban công rồi giữ chỗ.\nAnh chị bấm thử một phút giúp em: ${linkTrang()}\nNếu hợp, em xin 15 phút để cho anh chị xem với chính dự án của mình.${ky(d)}`],
  ['Sau buổi gặp', d => `Em cảm ơn anh chị đã dành thời gian. Em gửi lại link để cả phòng cùng xem: ${linkTrang()}#trinhdien\nĐể em gửi báo giá đúng dự án, anh chị cho em xin hai thứ: file 3D hoặc mặt bằng căn hộ, và ngày dự kiến mở bán.${ky(d)}`],
  ['Nhắc nhẹ sau vài ngày', d => `Em chào anh chị. Anh chị xem Veduta với đội mình tới đâu rồi ạ? Nếu còn cân nhắc, mình bắt đầu từ một căn mẫu trước, ưng rồi mới làm cả toà. Anh chị tiện để em gọi chiều nay hay sáng mai ạ?${ky(d)}`],
];
export function moPitch(goc, kho) {
  const the = () => kho.lay('danhthiep') || {}, tin = h('div.tin-mau'), ten = h('input', { id: 'dt-ten', autocomplete: 'name', value: the().ten || '', maxlength: 60 }), dt = h('input', { id: 'dt-so', type: 'tel', inputmode: 'tel', autocomplete: 'tel', value: the().dt || '', maxlength: 20 }), loi = h('p.loi', { role: 'alert' });
  const veTin = () => tin.replaceChildren(...TIN.map(([t, f]) => h('article', h('h3', t), h('p', f(the())), h('button.nut.vien', { onclick: e => chep(f(the()), goc, e.currentTarget) }, 'Chép tin nhắn'))));
  goc.className = 'pitch'; goc.replaceChildren(h('header.dau', veNha(), h('strong', 'Bộ bán hàng Veduta')), h('main',
    h('section.mo-pitch', h('div', h('h1', 'Đi gặp chủ đầu tư, chỉ cần mang theo trang này'), h('p', 'Nói ít, để họ chạm. Ai tự chọn được một căn cho mình thì đã hiểu sản phẩm.')),
      h('form', { novalidate: true, onsubmit: e => { e.preventDefault(); const s = dt.value.replace(/\D/g, ''); if (!ten.value.trim() || s.length < 9) { loi.textContent = 'Ghi giúp tên và số điện thoại đủ 9 số trở lên.'; return; } loi.textContent = ''; kho.dat('danhthiep', { ten: ten.value.trim(), dt: dt.value.trim() }); veTin(); bao('Đã lưu. Trang chủ giờ mời khách gọi ' + ten.value.trim() + '.', goc); } }, h('h2', 'Khách sẽ gọi cho ai?'), h('label', 'Tên người bán', ten), h('label', 'Số điện thoại, có Zalo', dt), loi, h('button.nut.vang.lon', 'Đặt lên trang chủ'))),
    h('section', h('h2', 'Một buổi gặp, bảy bước'), h('ol.kich', KICH.map(([t, r, lam, noi]) => h('li', h('h3', t), h('p.lam', lam), h('blockquote', noi), h('a.nut.vien', { href: linkTrang() + (r && '#' + r), target: '_blank', rel: 'noopener' }, r ? 'Mở màn này' : 'Mở trang chủ'))))),
    h('section', h('h2', 'Khi họ nói…'), h('div.dap', HOI.map(([q, a]) => h('details', h('summary', q), h('p', a), h('button.nut.vien', { onclick: e => chep(a, goc, e.currentTarget) }, 'Chép câu này'))))),
    h('section', h('h2', 'Tin nhắn gửi đi'), tin)));
  veTin(); const tat = kho.nghe(k => { if (k === 'danhthiep' && !goc.contains(document.activeElement?.closest?.('form'))) { ten.value = the().ten || ''; dt.value = the().dt || ''; veTin(); } }); kho.khoa = () => bao('Cần khoá sale để lưu. Nhập trong Bàn chuyên viên, mục Màn hình, phần Cài đặt.', goc); const loiCu = kho.loi; kho.loi = k => k === 'danhthiep' ? bao('Mới lưu trên máy này. Chỉ chủ trang hoặc người có quyền sửa mới đặt được tên lên trang chủ cho mọi người.', goc) : loiCu?.(k); return { huy() { tat(); kho.loi = loiCu; } };
}
