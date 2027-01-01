// Bốn căn, bốn khung cảnh: bộ xem 360° thật chạy làm phông. Máy tự lia thật chậm, không bắt chuột, không chặn cuộn trang.
import { taoXem } from './xem.js';
import { TOUR, canhNgoai } from './tour.js';
import { giam } from './song.js';
const BO = [['ngay', 158], ['hoang', 104], ['dem', 116], ['ngay', 206]], GIU = 13000;
export function moBonCan(canvas, { doi = () => { } } = {}) {
  const X = taoXem(canvas, { canh: canhNgoai }); let nay = -1, gio = 'ngay', tu = true, hien = false, luot = 0, chieu = -1, ve = null; canvas.tabIndex = -1;
  const d = i => TOUR[i][0], rong = () => X.fovChuan() * .74, gan = () => X.fovChuan() * .6; // tầm mắt người đứng, ống kính hẹp: tiến chậm vào khung cảnh
  async function lia(l) { if (giam) return; while (l === luot) { const y = BO[nay][1]; chieu = -chieu; await X.nhin(y + 4 * chieu, -2, chieu > 0 ? gan() : rong(), GIU); if (l !== luot) return; if (!hien) await new Promise(r => { ve = r; }); if (tu && hien && l === luot) return den((nay + 1) % 4); } }
  async function den(i, g = BO[i][0]) { const l = ++luot, dau = nay < 0; nay = i; gio = g; doi(i, g); try { X.s.may = null; await X.dat(d(i), { gio: g, nhin: [BO[i][1] - (giam ? 0 : 4 * chieu), -2], ms: dau ? 0 : 1300 }); } catch { return; } if (dau) X.s.fov = rong(); canvas.dataset.ve = '1'; if (l === luot) { chieu = -chieu; lia(l); X.truoc([d((i + 1) % 4)], BO[(i + 1) % 4][0]); } }
  return { X, chon(i) { tu = false; den(i); }, gio(g) { tu = false; gio = g; doi(nay, g); X.gio(d(nay), g); }, hien(b) { hien = b; X.hien(b); if (b) { ve?.(); ve = null; if (nay < 0) den(1); } } };
}
