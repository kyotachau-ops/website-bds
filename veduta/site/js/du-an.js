// ====== THÔNG TIN DỰ ÁN: thay phần này bằng dữ liệu thật của khách ======
export const DU_AN = {
  ten: 'Altana',
  viDo: 10.7850, kinhDo: 106.7237,      // vị trí giả định ở bờ sông Thủ Thiêm; khu quanh nhà dựng theo toạ độ này
  soTang: 24, tangCaoDauTien: 8, caoTang: 3.2,
  dienTich: 93, 
  hotline: '',                          // vd '0901 234 567'
  zalo: '',                             // vd 'https://zalo.me/0901234567'
};

// Bốn căn mỗi tầng, mỗi căn một mặt bằng, một phong cách và một hướng nhìn riêng. nhin: câu nói với khách.
export const HUONG = [
  { ma: '01', nha: 'Ban Mai',   ten: 'Đông Bắc', ngu: 2, view: 'Sông Sài Gòn và Landmark 81', nhin: 'Thức dậy cùng dòng sông và Landmark 81', heSo: 1.10 },
  { ma: '02', nha: 'Hoàng Hôn', ten: 'Tây Bắc',  ngu: 1, view: 'Mặt trời lặn trên sông',       nhin: 'Chiều nào cũng có hoàng hôn trên sông', heSo: 1.03 },
  { ma: '03', nha: 'Phố Đêm',   ten: 'Tây Nam',  ngu: 1, view: 'Trung tâm Quận 1 và Bitexco',  nhin: 'Quận 1 lên đèn ngay trước cửa sổ', heSo: 0.96 },
  { ma: '04', nha: 'Bến Xanh',  ten: 'Đông Nam', ngu: 2, view: 'Dòng kênh uốn quanh phố',      nhin: 'Dòng kênh hiền ngay dưới ban công', heSo: 1.00 },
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

