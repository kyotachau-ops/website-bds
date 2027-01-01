// Dữ liệu trang chủ. Mỗi ảnh: [số tệp trong anh/, tên, giờ ước theo ánh sáng trong ảnh, tỉ lệ ngang/dọc]
export const LIEN_HE = { dienThoai: '', zalo: '', email: '' }; // điền vào là nút Liên hệ hiện ra
// Ảnh mang dấu MI.IN VISUAL (68 85 86 132 209 216 416) và COP (276 283 290): ẩn cho tới khi xác nhận quyền dùng. Bỏ số khỏi đây là ảnh hiện lại.
export const TAM_AN = new Set([68, 85, 86, 132, 209, 216, 416, 276, 283, 290]);
export const MO_VIDEO = false; // các tệp trên Drive còn khoá. Mở quyền xem cho người có link rồi đổi thành true
const N = 1.778;
export const NHOM = [
  { id: 'novelis', loai: 'du-an', ten: 'Novelis', noi: 'Quy Nhơn', bia: 46, cat: 74, ke: 'Tháp căn hộ bên bờ biển Quy Nhơn, gần khu văn hoá, ẩm thực và di sản của thành phố. Có hồ bơi vô cực, khu chăm sóc sức khoẻ, vườn cảnh và sảnh nghỉ riêng nhìn ra biển.',
    anh: [[46, 'Nhìn từ mặt biển', 18.6, N], [39, 'Vịnh Quy Nhơn', 8, N], [21, 'Từ bãi biển', 17.8, N], [31, 'Toà tháp lúc chiều', 18.2, .8], [30, 'Dưới chân tháp', 10, .8], [53, 'Mặt phố lên đèn', 19.1, N], [60, 'Sảnh trung tâm thương mại', 18.9, N], [78, 'Hồ bơi vô cực', 9.5, N], [69, 'Vườn trên mái', 16.8, .8], [68, 'Sân ngắm biển', 17.9, N], [85, 'Phòng khách hướng biển', 18, N], [86, 'Phòng golf', 20, N]] },
  { id: 'khe-ca', loai: 'du-an', ten: 'Khe Cá', noi: 'Hạ Long', bia: 118, cat: 48, ke: 'Khu đô thị La Emera ở phường Hà Phong, Hạ Long, rộng hơn 12 ha. Không gian sống hiện đại nằm giữa cảnh quan vịnh di sản.',
    anh: [[118, 'Hồ bơi trong nhà', 20, N], [94, 'Vườn đêm nhìn ra vịnh', 21, N], [132, 'Quảng trường và dãy phố', 17.2, N], [111, 'Sân trong nhiều cây', 10.5, N], [102, 'Khối đế và lối vào', 15.5, N], [101, 'Sảnh sinh hoạt chung', 14, N], [125, 'Hầm xe', 22, N]] },
  { id: 'lakeside', loai: 'du-an', ten: 'Lakeside Village', noi: 'Hoà Bình', bia: 160, cat: 36, ke: 'Khu nghỉ dưỡng và nhà ở sinh thái giữa núi và hồ Hoà Bình. Nét mộc mạc của nhà mái dốc đi cùng tiện nghi hiện đại.',
    anh: [[160, 'Hồ bơi bên hồ lớn', 9, N], [167, 'Hoàng hôn trên hồ', 18.3, N], [153, 'Phòng tắm đón nắng', 6.9, 1.75], [146, 'Phòng ngủ mở ra hồ', 17.6, 1.749], [139, 'Đèn hiên', 17.4, 1.749]] },
  { id: 'tryniny', loai: 'du-an', ten: 'Tryniny Park', noi: 'Trung Đồng', bia: 188, cat: 55, ke: 'Khu đô thị thấp tầng với các dãy nhà phố, công viên và hồ cảnh quan.',
    anh: [[188, 'Đêm pháo hoa', 19.8, N], [174, 'Toàn khu lúc bình minh', 6.1, N], [181, 'Công viên và hồ', 15.8, N], [195, 'Dãy phố góc ngã tư', 17.3, N], [202, 'Nhà phố thương mại', 14.6, N]] },
  { id: 'nexus', loai: 'du-an', ten: 'Nexus Tower', noi: 'Việt Trì', bia: 224, cat: 31, ke: 'Toà tháp 20 tầng ở trung tâm hành chính Việt Trì, điểm nhấn của khu đô thị Đông Nam Oasis City.',
    anh: [[224, 'Toà tháp ban ngày', 11, N], [209, 'Việt Trì về đêm', 19.4, N], [216, 'Toàn khu nhìn từ trên', 12.2, N], [485, 'Sân vườn sảnh A', 10, N]] },
  { id: 'fusion', loai: 'du-an', ten: 'The Fusion', noi: 'Eurowindow', bia: 231, cat: 50, ke: 'Khu phức hợp kết hợp kiến trúc châu Âu đương đại với nhịp sống Việt Nam: nhà phố, tháp văn phòng, đại lộ nhiều cây.',
    anh: [[231, 'Đại lộ lúc hoàng hôn', 17.6, N], [255, 'Phố thương mại', 13, N], [248, 'Tháp kính', 18.8, N], [238, 'Ngã tư buổi sáng', 9, N], [239, 'Dãy phố bên công viên', 17, N]] },
  { id: 'haus', loai: 'du-an', ten: 'Haus', noi: 'Đà Lạt', bia: 304, cat: 45, ke: 'Nội thất khách sạn giữa rừng thông: sảnh đón, nhà hàng, phòng nghỉ và phòng tắm.',
    anh: [[304, 'Sảnh nhìn ra rừng thông', 10, N], [297, 'Quầy đón khách', 16, N], [311, 'Nhà hàng', 10.5, .8], [312, 'Hiên cà phê', 9.5, .8], [338, 'Phòng ngủ', 7.8, N], [329, 'Góc đầu giường', 8, .8], [320, 'Tủ áo', 19, .7], [321, 'Bồn tắm', 19, .786], [330, 'Phòng tắm', 11, .8], [345, 'Toàn cảnh phòng tắm', 11, N]] },
  { id: 'noi-that', loai: 'anh', ten: 'Nội thất', noi: 'Phòng khách, tường sách', bia: 269, ke: 'Bộ nội thất tông trầm, sáng bằng lò sưởi và đèn bàn.',
    anh: [[269, 'Phòng khách bên lò sưởi', 20, N], [262, 'Tường sách', 20, N], [276, 'Bàn ăn dài', 19.5, 1.755], [283, 'Phòng bida', 21, N], [290, 'Góc bàn bida', 21, .95]] },
  { id: 'staging', loai: 'anh', ten: 'Virtual staging', noi: 'Bày nội thất ảo vào nhà trống', bia: 352, ke: 'Đặt nội thất dựng 3D vào ảnh chụp căn nhà thật để người mua hình dung cách ở.',
    anh: [[352, 'Phòng khách', 15, 1.333], [359, 'Phòng ngủ chính', 9, 1.333], [366, 'Phòng ngủ xanh', 16, 1.333], [373, 'Phòng ngủ nắng chiều', 16.5, 1.333], [380, 'Bàn ăn', 15.5, 1.333], [387, 'Góc đọc sách', 14, 1.333]] },
  { id: 'anh-le', loai: 'anh', ten: 'Ảnh lẻ', noi: 'Biệt thự, khách sạn, du thuyền', bia: 401, ke: 'Những phối cảnh đứng một mình: nhà trên vách đá, nhà bên hồ, toà tháp và du thuyền.',
    anh: [[401, 'Biệt thự trên vách đá', 16.5, 1.779], [408, 'Nhìn từ sườn đồi', 17.9, N], [478, 'Du thuyền đêm trăng', 21.5, 1.775], [12, 'Du thuyền và cá voi', 11.5, 1.775], [394, 'Nhà đá bên hồ', 18.9, 1.65], [444, 'Biệt thự cạnh vịnh', 16.9, 1.895], [451, 'Hoàng hôn trên bãi', 18.1, 2.351], [452, 'Phòng khách nhìn ra vịnh', 17.7, 2.018], [460, 'Dinh thự mái cong', 16.2, 1.779], [437, 'Nhà gỗ trong rừng', 19, 1.333], [424, 'Tháp đôi bên biển', 18.2, .84], [425, 'Phòng nghỉ hướng biển', 9, 2.054], [426, 'Quầy bar mái kính', 14, .792], [427, 'Căn bếp', 18, .774], [416, 'Toà nhà đỏ và vũ công', 12, .734], [415, 'Toà nhà đỏ', 12, .718], [467, 'Cầu thang xoắn', 15, .938], [468, 'Phòng ăn trên biển', 18.4, 1.73], [469, 'Nhà hàng mái kính', 20.4, 1.5], [506, 'Vườn trên khối đế', 13, 2.006]] },
  { id: 'masteri', loai: 'thuong-hieu', ten: 'Masteri Grand Avenue', noi: 'Bộ nhận diện', bia: 87, ke: 'Câu chuyện thương hiệu, bảng màu bầu trời, hoạ tiết dòng chảy, key visual, ấn phẩm văn phòng và website.', trang: [67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87] },
  { id: 'orchard', loai: 'thuong-hieu', ten: 'Orchard Mansion', noi: 'Nội dung mạng xã hội', bia: 89, ke: 'Hình và video đăng mạng xã hội.', trang: [88, 89, 90] },
  { id: 'lumiere', loai: 'thuong-hieu', ten: 'Lumière Bliss Isles', noi: 'Key visual', bia: 91, ke: 'Hình chủ đạo “Để bản nhiên dẫn lối”.', trang: [91] },
  { id: 'new-dawn', loai: 'thuong-hieu', ten: 'New Dawn', noi: 'Nhà ở xã hội Việt Đức', bia: 93, ke: 'Tờ gấp giới thiệu dự án “Ánh sáng của tương lai”.', trang: [93, 92] },
];
for (const n of NHOM) if (!n.trang) n.anh = n.anh.filter(a => !TAM_AN.has(a[0]));
for (const n of NHOM) if (n.trang) n.anh = n.trang.map((t, i) => [t, 'Trang ' + (i + 1), null, N]);
// Ảnh đi theo mặt trời ở màn đầu: [nhóm, số ảnh]
export const NGAY = [['tryniny', 174], ['lakeside', 153], ['novelis', 39], ['novelis', 78], ['nexus', 224], ['fusion', 255], ['tryniny', 202], ['anh-le', 401], ['fusion', 231], ['lakeside', 167], ['novelis', 46], ['novelis', 53], ['tryniny', 188], ['khe-ca', 94], ['anh-le', 478]];
const dr = i => `https://drive.google.com/file/d/${i}/view`;
export const VIDEO = [
  [485, 'Nexus Tower, sân vườn', '1rUeh_cskbWf66PPbS-anEcslCcZi9p9Y', N], [492, 'Tháp đôi bên kênh', '1AropiVrVR7SxOsKDeWTaEBUJvK21k40U', N], [499, 'Tháp bên tuyến metro', '1FOLDl15xOg092YiO-u_Vt6f5gbDoxvcm', N],
  [692, 'Orchard Mansion, mặt tiền', '1E6Ckpti7PpnIflmt89_ixMxZqAcw1HFj', .8], [693, 'Orchard Mansion, ban công', '1m0LoJ8VayREiW9QStFiGUPNqrehO4zwP', .8], [702, 'Orchard Mansion, vân tay', '1B0ivwfe4djUV5hpP99ZKO4yiCRXdbO6w', .8], [703, 'Orchard Mansion, làn nước', '1PlRcTNkMXnfPEPmlCtpaVz1oIwcwLpdR', .5625],
].map(v => [v[0], v[1], dr(v[2]), v[3]]);
