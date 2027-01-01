// Cầu nối Unreal Engine 5 (Pixel Streaming): khi có địa chỉ stream, màn hình lớn hiện cảnh Unreal và chuyển lệnh của sale vào đó.
// CHƯA chạy thử với Unreal thật: cần máy có GPU và dự án của team 3D. Cách nối phía Unreal nằm trong README.
// Bật bằng cách ghi địa chỉ vào đây, ví dụ 'https://stream.congty.vn/?AutoConnect=true'
export const STREAM = '';
export const lenhUnreal = m => ({ lenh: { toa: 'VeToa', can: 'ToiCan', nha: 'VaoPhong', view: 'NhinRa', tien: 'ToiTienIch', khu: 'NhinKhu' }[m.che] || 'VeToa', can: m.ma ? 'CAN_' + m.ma : '', phong: m.phong || '', tienIch: m.tien ? 'TIEN_' + m.tien : '', gio: m.gio || 'toi' });
export function noiUnreal(goc) {
  if (!/^https:\/\//.test(STREAM)) return null; const f = document.createElement('iframe'); f.src = STREAM; f.allow = 'autoplay; fullscreen'; f.title = 'Cảnh Unreal'; f.className = 'canh unreal'; goc.querySelector('.canh').after(f);
  return { gui(m) { f.contentWindow?.postMessage({ nguon: 'lien-mach', ...lenhUnreal(m) }, new URL(STREAM).origin); } }; // trang phát stream nhận rồi gọi pixelStreaming.emitUIInteraction(data)
}
