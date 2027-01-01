// ====== DỮ LIỆU TOUR 360: thay ảnh, đổi tên, đặt lại nút bấm ở đây ======
// Mỗi điểm đứng cần ảnh 360° (tỉ lệ 2:1) trong thư mục anh/: <id>-<giờ>.webp, bản nhỏ -n, bản xem trước -s.
// p: chỗ đặt máy (mét): x sang đông, y cao, z sang nam. nhin: hướng nhìn đầu tiên, độ (0 = bắc, 90 = đông), [ngang, dọc].
// toi: các nút sang điểm khác. Có p thì nút tự nằm đúng chỗ. Không có p thì ghi thẳng góc: { den: 'bep', goc: [120, -15] }.
export const GIO = [
  { id: 'sang', ten: 'Sáng', gio: '7:45' }, { id: 'trua', ten: 'Trưa', gio: '11:30' },
  { id: 'chieu', ten: 'Chiều', gio: '16:15' }, { id: 'toi', ten: 'Tối', gio: '19:30' }];
export const TOAN_CANH = { id: 'cao', p: [118, 96, 150], nhin: [-38, -13] };
export const DIEM = [
  { id: 'khach', ten: 'Phòng khách',   dt: '21 m²', p: [8.7, 1.5, -2.95],  nhin: [196, -7],  toi: ['hien', 'bep', 'sanh'] },
  { id: 'hien',  ten: 'Hiên',          dt: '',      p: [7.6, 1.55, 1.0],   nhin: [128, -5],  toi: ['khach'] },
  { id: 'bep',   ten: 'Bếp và bàn ăn', dt: '19 m²', p: [8.75, 1.55, -5.32], nhin: [214, -8], toi: ['khach', 'sanh'] },
  { id: 'ngu1',  ten: 'Phòng ngủ 1',   dt: '13 m²', p: [5.0, 1.5, -2.75],  nhin: [236, -9],  toi: ['sanh'] },
  { id: 'ngu2',  ten: 'Phòng ngủ 2',   dt: '12 m²', p: [1.75, 1.5, -2.35], nhin: [236, -9],  toi: ['sanh', 'tam'] },
  { id: 'tam',   ten: 'Phòng tắm',     dt: '',      p: [1.05, 1.5, -6.55], nhin: [40, -8],   toi: ['ngu2', 'sanh'] },
  { id: 'sanh',  ten: 'Lối vào',       dt: '',      p: [5.4, 1.55, -6.35], nhin: [138, -6],  toi: ['bep', 'khach', 'ngu1', 'ngu2', 'tam'] },
];
// Địa danh hiện trên toàn cảnh (vị trí tính từ chân toà nhà, mét)
export const DIA = [['Landmark 81', '1,1 km', [-205, 470, -1100]], ['Cầu Sài Gòn', '1,5 km', [133, 18, -1500]], ['Ga metro Thảo Điền', '2 km', [1070, 20, -1711]], ['Khu đô thị Sala', '1,4 km', [-159, 40, 1418]], ['Bitexco', '2,6 km', [-2111, 265, 1455]], ['Cầu Ba Son', '1,7 km', [-1487, 113, 598]], ['Cầu Thủ Thiêm', '500 m', [-516, 18, 15]]];
// Mặt bằng nhìn từ trên: ảnh anh/mat-bang.webp phủ vùng [x trái, z trên, rộng, sâu]
export const MAT_BANG = [-.3, -8.3, 12.8, 10.3];
export const LIEN_HE = { hotline: '', zalo: '' };
