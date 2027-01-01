// ====== TOUR 360 CỦA BỐN CĂN ======
// Ảnh 360° nằm ở anh/<id>-<giờ>.webp, bản nhỏ -n, bản xem trước -s. Chuyển phòng bằng tan cảnh nên không cần ảnh chiều sâu (phang).
// p: chỗ đặt máy (mét): x sang phải, y cao, z ra ban công. nhin: góc nhìn đầu tiên [ngang, dọc]. toi: chỗ bước thẳng tới được.
export const GIO = [['ngay', 'Ban ngày'], ['hoang', 'Hoàng hôn'], ['dem', 'Lên đèn']];
/** Đổi tên giờ của các bản trước sang tên đang dùng. */
export const gioDung = g => ({ sang: 'ngay', trua: 'ngay', chieu: 'hoang', toi: 'dem', ngay: 'ngay', hoang: 'hoang', dem: 'dem' })[g] || 'hoang';
export const TEN_PHONG = { khach: 'Phòng khách', bep: 'Bếp và bàn ăn', ngu: 'Phòng ngủ chính', hien: 'Ban công' };
export const TOUR = [
  [
    { id: 'can1-khach', ph: 'khach', p: [9.05, 1.45, -3.35], nhin: [158, -6], toi: ['hien', 'bep'] },
    { id: 'can1-bep', ph: 'bep', p: [7.15, 1.5, -5.25], nhin: [84, -7], toi: ['khach'] },
    { id: 'can1-ngu', ph: 'ngu', p: [5.25, 1.45, -2.6], nhin: [212, -8], toi: [] },
    { id: 'can1-hien', ph: 'hien', p: [7.5, 1.55, 0.95], nhin: [142, -5], toi: ['khach'] },
  ],
  [
    { id: 'can2-khach', ph: 'khach', p: [7.2, 1.45, -3.1], nhin: [98, -6], toi: ['hien'] },
    { id: 'can2-ngu', ph: 'ngu', p: [3.55, 1.45, -1.35], nhin: [292, -8], toi: [] },
    { id: 'can2-hien', ph: 'hien', p: [7.5, 1.55, 0.95], nhin: [112, -4], toi: ['khach'] },
  ],
  [
    { id: 'can3-khach', ph: 'khach', p: [5.9, 1.45, -3.2], nhin: [112, -6], toi: ['hien', 'bep'] },
    { id: 'can3-bep', ph: 'bep', p: [8.1, 1.5, -3.6], nhin: [118, -8], toi: ['khach'] },
    { id: 'can3-ngu', ph: 'ngu', p: [2.2, 1.45, -0.85], nhin: [246, -8], toi: [] },
    { id: 'can3-hien', ph: 'hien', p: [7.5, 1.55, 0.95], nhin: [140, -4], toi: ['khach'] },
  ],
  [
    { id: 'can4-khach', ph: 'khach', p: [5.15, 1.45, -3.35], nhin: [206, -6], toi: [] },
    { id: 'can4-bep', ph: 'bep', p: [7.3, 1.5, -5.1], nhin: [52, -8], toi: [] },
    { id: 'can4-ngu', ph: 'ngu', p: [9.55, 1.45, -2.75], nhin: [232, -8], toi: ['hien'] },
    { id: 'can4-hien', ph: 'hien', p: [7.5, 1.55, 0.95], nhin: [140, -5], toi: ['ngu'] },
  ],
];
// Cảnh ngoài cửa kính của từng căn: [giữa ảnh nằm ở hướng nào, ảnh phủ bao nhiêu độ, hàng chân trời]. Ảnh ở anh/nhin-<căn>-<giờ>.webp.
const NHIN = { 1: { ngay: [135, 150, .285], hoang: [135, 150, .285], dem: [135, 150, .285] }, 2: { ngay: [150, 150, .42], hoang: [150, 150, .42], dem: [150, 150, .42] }, 3: { ngay: [140, 160, .58], hoang: [140, 160, .58], dem: [150, 150, .345] }, 4: { ngay: [140, 150, .475], hoang: [140, 150, .475], dem: [140, 150, .575] } };
export const canhNgoai = (d, g) => { const n = /^can(\d)-/.exec(d.id)?.[1], v = NHIN[n]?.[g]; return v && { anh: `${n}-${g}`, dat: d.ph === 'hien' ? [172, 200, v[2]] : v, dem: g === 'dem' ? 1 : 0, la: d.ph === 'hien' ? 1 : .35 }; };
// Địa danh hiện trên toàn cảnh (vị trí tính từ chân toà nhà, mét)
export const DIA = [['Landmark 81', '1,1 km', [-205, 470, -1100]], ['Cầu Sài Gòn', '1,5 km', [133, 18, -1500]], ['Ga metro Thảo Điền', '2 km', [1070, 20, -1711]], ['Khu đô thị Sala', '1,4 km', [-159, 40, 1418]], ['Bitexco', '2,6 km', [-2111, 265, 1455]], ['Cầu Ba Son', '1,7 km', [-1487, 113, 598]], ['Cầu Thủ Thiêm', '500 m', [-516, 18, 15]]];
TOUR.flat().forEach(d => d.phang = true);
