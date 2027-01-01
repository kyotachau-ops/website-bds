// Số liệu cho báo cáo chủ đầu tư: gộp từ hoạt động của khách đã bấm Đồng ý. Chỉ trả số tổng hợp, không có tên hay số điện thoại.
// Khách ghi theo ngày ở ng: {'<số ngày>-x': 1, '<số ngày>-<mã căn>': giây, '<số ngày>-<phòng>': giây}.
import { CAN, HUONG, can, timMa, bang, tenNha } from './chung.js';
import { TEN_PHONG } from './tour.js';
import { nhatKy, theoNguoi, tenNv, NV_MAU } from './doi-ban.js';
const NGAY = 864e5;
export const soNgay = (t = Date.now()) => Math.floor((t - new Date(t).getTimezoneOffset() * 6e4) / NGAY);
export const tenNgay = n => { const d = new Date(n * NGAY); return { thu: d.getUTCDay() ? 'T' + (d.getUTCDay() + 1) : 'CN', day: d.getUTCDate() + '/' + (d.getUTCMonth() + 1) }; };
/** Bỏ các ngày cũ để hồ sơ luôn nhỏ. */
export const gonNgay = ng => { const n = soNgay() - 14; return Object.fromEntries(Object.entries(ng || {}).filter(([k]) => +k.slice(0, 5) >= n).slice(-200)); };
const xep = o => Object.entries(o).sort((a, b) => b[1].giay - a[1].giay);

export function layThat(kho) {
  const o = kho.tat(); return { khach: kho.loc('khach-').map(([, v]) => v), hen: Object.entries(o).filter(([k, v]) => k.startsWith('hen-') && +v.luc > 0).map(([, v]) => v), nk: nhatKy(kho) };
}
/** Số liệu ví dụ cho dự án mẫu: lúc nào cũng ra cùng một kết quả, và màn hình luôn ghi rõ là ví dụ. */
export function layViDu(kho) {
  let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, nay = soNgay(), con = CAN.filter(c => can(kho, c.ma).tt === 'con'), khach = [], hen = [];
  const thich = con.map(c => [c.ma, (r() ** 3 * 5 + .15) * [1.5, 1.15, .45, .9][c.k] * (.6 + c.tang / 30)]).sort((a, b) => b[1] - a[1]), tong = thich.reduce((a, x) => a + x[1], 0), boc = () => { let q = r() * tong; for (const [m, n] of thich) if ((q -= n) <= 0) return m; return thich[0][0]; };
  const moiNgay = [3, 2, 4, 3, 5, 7, 6, 4, 3, 5, 6, 7, 11, 9];
  moiNgay.forEach((n, i) => { for (let j = 0; j < n; j++) { const d = nay - 13 + i, ng = { [d + '-x']: 1 }; for (let q = 1 + Math.floor(r() * 3); q--;) ng[`${d}-${boc()}`] = 30 + Math.floor(r() * 260); if (r() < .72) for (const [p, w] of [['hien', 210], ['khach', 170], ['ngu', 90], ['bep', 70]]) if (r() < .8) ng[`${d}-${p}`] = Math.floor((.3 + r()) * w); if (i > 7 && r() < .25) ng[`${d - 2}-x`] = 1; khach.push({ ng }); } });
  for (let i = 0; i < 8; i++) hen.push({ ma: thich[i % 5][0], luc: Date.now() - (i * .8 + .3) * NGAY, goi: i === 2 || i === 4 ? 0 : 1, xoa: 0 });
  return { khach, hen, nk: [['giu', 0], ['giu', 0], ['giu', 1], ['giu', 2], ['giu', 0], ['chot', 0], ['het', 1]].map(([viec, i], j) => ({ viec, cua: NV_MAU[i].id, luc: Date.now() - (j * .7 + .2) * NGAY })) };
}
export function tinh({ khach, hen, nk }, kho) {
  const nay = soNgay(), dau = nay - 6, ghe = [...Array(7)].map((_, i) => ({ ngay: dau + i, n: 0 })), cans = {}, phong = Object.fromEntries(Object.keys(TEN_PHONG).map(p => [p, { giay: 0, n: 0 }])); let tong = 0, truoc = 0, vao = 0;
  for (const k of khach) {
    const co = new Set(), c = new Set(), p = new Set(); let cu = false;
    for (const [q, v] of Object.entries(k.ng && typeof k.ng === 'object' ? k.ng : {})) { const d = +q.slice(0, 5), x = q.slice(6), g = Math.min(14400, Math.max(0, +v || 0)); if (!g) continue; if (d < dau) { cu ||= d >= dau - 7; continue; } if (d > nay) continue; co.add(d); if (timMa(x)) { (cans[x] ??= { giay: 0, n: 0 }).giay += g; c.add(x); } else if (Object.hasOwn(phong, x)) { phong[x].giay += g; p.add(x); } }
    if (co.size) tong++; if (cu) truoc++; if (p.size) vao++; co.forEach(d => ghe[d - dau].n++); c.forEach(x => cans[x].n++); p.forEach(x => phong[x].n++);
  }
  const trong = t => +t > 0 && soNgay(+t) >= dau, h7 = hen.filter(x => trong(x.luc)), cho = hen.filter(x => !x.xoa && !x.goi).length, xc = xep(cans), xp = xep(phong).filter(x => x[1].giay);
  const s = { dau, nay, ghe, tong, truoc, vao, can: xc, phong: xp, hen: h7.length, cho, giu: nk.filter(x => x.viec === 'giu' && trong(x.luc)).length, ban: nk.filter(x => x.viec === 'chot' && trong(x.luc)).length, doi: theoNguoi(nk.filter(x => trong(x.luc)), 0).map(p => ({ ...p, ten: tenNv(kho, p.id) })), viec: [] };
  const nong = [...xc].sort((a, b) => b[1].n - a[1].n || b[1].giay - a[1].giay).find(([m, x]) => x.n > 1 && can(kho, m)?.tt === 'con');
  if (cho) s.viec.push({ t: `${cho} khách để lại số đang chờ`, l: 'Gọi lại ngay hôm nay' });
  if (nong) s.viec.push({ ma: nong[0], t: `Căn ${nong[0]} có ${nong[1].n} khách cùng ngắm`, l: 'Chưa ai giữ, mời từng người tới xem' });
  if (!bang.rieng && xc.length > 4) { const m = HUONG.map((_, k) => ({ k, giay: xc.reduce((a, [q, x]) => a + (timMa(q).k === k ? x.giay : 0), 0), con: CAN.filter(c => c.k === k && can(kho, c.ma).tt === 'con') })).filter(x => x.con.length).sort((a, b) => a.giay - b.giay)[0]; if (m) s.viec.push({ ma: m.con[m.con.length >> 1].ma, t: `Mẫu ${HUONG[m.k].nha} ít người ghé nhất, còn ${m.con.length}\u00a0căn`, l: `Đưa cảnh ${HUONG[m.k].view.replace('Mặt trời', 'mặt trời').replace('Trung tâm', 'trung tâm').replace('Dòng kênh', 'dòng kênh')} vào tin đăng tuần tới` }); }
  return s;
}
export const phut = g => g < 60 ? Math.round(g) + ' giây' : Math.round(g / 60) + ' phút';
export function banChu(s, ten, viDu, link) {
  const a = tenNgay(s.dau).day, b = tenNgay(s.nay).day, c = s.can[0], p = s.phong[0];
  return [`${ten}, báo cáo từ ${a} tới ${b}${viDu ? ' (số liệu ví dụ)' : ''}`, `Khách ghé xem: ${s.tong}${s.truoc ? `, tuần trước ${s.truoc}` : ''}`, `Vào tận nhà xem 360°: ${s.vao}`, `Để lại số: ${s.hen}`, `Giữ chỗ: ${s.giu} lượt. Có chủ: ${s.ban} căn`, c && `Căn được ngắm nhiều nhất: ${c[0]}${tenNha(timMa(c[0])) && ' (' + tenNha(timMa(c[0])) + ')'}, ${phut(c[1].giay)}`, p && `Khách ở lại lâu nhất: ${TEN_PHONG[p[0]]}, ${phut(p[1].giay)}`, s.doi.length && 'Đội bán: ' + s.doi.map(p => `${p.ten} giữ ${p.giu}, chốt ${p.chot}`).join('; '), s.viec.length && '\nTuần tới nên làm', ...s.viec.map((v, i) => `${i + 1}. ${v.t}. ${v.l}.`), link && '\n' + link].filter(Boolean).join('\n');
}
