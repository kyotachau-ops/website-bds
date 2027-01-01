// Bộ xem trong nhà và ngoài ban công của cả bốn căn, dùng chung cho khách và màn hình lớn.
import { taoXem } from './xem.js';
import { TOUR, TEN_PHONG, canhNgoai } from './tour.js';
import { h } from './chung.js';
export { TOUR, TEN_PHONG };
export function taoNha(canvas, nut, { doiPhong = () => { }, gio = 'hoang' } = {}) {
  const X = taoXem(canvas, { canh: canhNgoai }); let nay = null, k = 0, che = null, bam = []; X.s.gio = gio;
  const tim = (ph, c = k) => TOUR[c].find(d => d.ph === ph);
  function veNut() { nut.replaceChildren(); bam = che !== 'nha' || !nay ? [] : nay.toi.map(ph => { const d = tim(ph), e = h('button.di', { onclick: () => vao(ph) }, h('i'), TEN_PHONG[ph]); nut.append(e); return { e, d }; }); X.ve(); }
  X.nghe.khung = () => { const W = canvas.clientWidth, H = canvas.clientHeight; for (const { e, d } of bam) { const q = X.chieu([d.p[0], d.p[1] - .75, d.p[2]]), o = q.truoc && !X.s.dang && q.x > 50 && q.x < W - 50 && q.y > 70 && q.y < H - 150; e.style.visibility = o ? '' : 'hidden'; if (o) e.style.transform = `translate(${q.x}px,${q.y}px)`; } };
  const troi = (ms = 1500) => { const d = nay; setTimeout(() => nay === d && !X.s.dang && X.tuQuay(true, d.ph === 'hien' ? { rong: 46, nhip: 13, cao: d.nhin[1] } : { vong: 5.2, cao: d.nhin[1] }), ms); }; // trong nhà: đi hết một vòng quanh phòng; ban công: lia qua lại ngang khung cảnh
  X.nghe.cham = () => X.tuQuay(!X.dangQuay);
  /** Vào một phòng. can: thứ tự căn trong tầng (0 tới 3). */
  async function vao(ph, { can = k, ms = 700 } = {}) { const d = tim(ph, can) || TOUR[can][0]; if (!d || X.s.dang) return; const cu = che === 'nha' ? nay : null, cungNha = can === k; che = 'nha'; if (cu === d) return; k = can; bam = []; nut.replaceChildren(); X.tuQuay(false); nay = d; doiPhong(d.ph, k); X.s.fov = cu ? X.s.fov : X.fovChuan(); if (cu && cungNha && cu.toi.includes(d.ph)) { const x = d.p[0] - cu.p[0], z = d.p[2] - cu.p[2]; await X.nhin(Math.atan2(x, -z) * 180 / Math.PI, -5, X.fovChuan() * .84, 900); X.s.fov = X.fovChuan(); if (nay === d) await X.dat(d, { ms: 1000 }); } /* quay về phía cửa, tiến nhẹ rồi tan sang phòng kế */ else { X.s.fov = X.fovChuan(); await X.dat(d, { ms: cu ? ms : 0 }); } if (nay === d) { X.cam.position.set(...d.p); veNut(); troi(); X.truoc(d.toi.map(p => tim(p))); } }
  /** Đứng ở ban công của căn nhìn ra. */
  async function nhinRa(can) { const d = tim('hien', can); if (che === 'ra' && nay === d) { X.nhin(...d.nhin, X.fovChuan()); return; } const cu = che === 'ra'; che = 'ra'; k = can; nay = d; veNut(); X.tuQuay(false); X.s.fov = X.fovChuan(); await X.dat(d, { ms: cu ? 900 : 0 }); if (nay === d) troi(); }
  return { X, vao, nhinRa, gio(g) { if (nay) X.gio(nay, g); else X.s.gio = g; }, get phong() { return che === 'nha' ? nay?.ph : null; }, get can() { return k; }, tim };
}
