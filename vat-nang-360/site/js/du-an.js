// ====== THÔNG TIN DỰ ÁN: thay phần này bằng dữ liệu thật của khách ======
export const DU_AN = {
  ten: 'Vạt Nắng',
  viDo: 10.7850, kinhDo: 106.7237,      // vị trí giả định ở bờ sông Thủ Thiêm; khu quanh nhà dựng theo toạ độ này
  soTang: 24, tangCaoDauTien: 8, caoTang: 3.2,
  dienTich: 93, phongNgu: 2, phongTam: 2,
  hotline: '',                          // vd '0901 234 567'
  zalo: '',                             // vd 'https://zalo.me/0901234567'
};

// Bốn căn mỗi tầng: cùng một mặt bằng, xoay theo bốn góc toà nhà.
export const HUONG = [
  { ma: '01', ten: 'Đông Nam', truoc: 'nam',  hong: 'đông', view: 'Khu đô thị Thủ Thiêm',       heSo: 1.10 },
  { ma: '02', ten: 'Đông Bắc', truoc: 'đông', hong: 'bắc',  view: 'Thảo Điền và cầu Sài Gòn',      heSo: 1.03 },
  { ma: '03', ten: 'Tây Bắc',  truoc: 'bắc',  hong: 'tây',  view: 'Sông và Landmark 81', heSo: 0.96 },
  { ma: '04', ten: 'Tây Nam',  truoc: 'tây',  hong: 'nam',  view: 'Quận 1 và cầu Ba Son', heSo: 1.00 },
];

const ngauNhien = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

/** Danh sách căn mẫu. Khi có bảng hàng thật, trả về mảng cùng dạng này. */
export const CAN = [];
for (let t = 1; t <= DU_AN.soTang; t++) for (let k = 0; k < 4; k++) {
  const donGia = (74 + t * 0.55) * HUONG[k].heSo;                       // triệu / m²
  CAN.push({
    ma: String(t).padStart(2, '0') + HUONG[k].ma, tang: t, k,
    gia: Math.round(donGia * DU_AN.dienTich / 10) * 10,                 // triệu
    daBan: ngauNhien(t * 4 + k) < 0.36 && !(t === 18 && k === 0),
  });
}
export const timCan = (tang, k) => CAN[(tang - 1) * 4 + k];

export const PHONG = [
  { id: 'khach', ten: 'Phòng khách', dt: 21, o: [6.22, 0, 11.6, 4.4] },
  { id: 'bep',   ten: 'Bếp và bàn ăn', dt: 19, o: [6.22, 4.4, 11.6, 8] },
  { id: 'ngu1',  ten: 'Phòng ngủ 1', dt: 13, o: [2.92, 0, 6.1, 4.2] },
  { id: 'ngu2',  ten: 'Phòng ngủ 2', dt: 12, o: [0, 0, 2.8, 4.2] },
];
