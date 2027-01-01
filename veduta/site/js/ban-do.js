// Bản đồ vị trí: nền dựng từ dữ liệu OpenStreetMap, các lớp bật tắt được. Ảnh phủ vùng ±BK mét quanh dự án.
import { h } from './chung.js';
import { DIA } from './tour.js';
const BK = 2700, NS = 'http://www.w3.org/2000/svg', e = (n, a = {}, ...c) => { const x = document.createElementNS(NS, n); for (const k in a) x.setAttribute(k, a[k]); x.append(...c); return x; };
let duong; const lop = [['tat', 'Tất cả'], ['dia', 'Địa danh'], ['ban', 'Bán kính'], ['duong', 'Trục đường'], ['huong', 'Phương hướng']];
export function banDo() {
  const m = (r, t) => e('g', {}, e('circle', { r }), e('text', { y: -r - 26 }, t)), gd = e('g', { class: 'l duong' });
  const s = e('svg', { viewBox: `${-BK} ${-BK} ${BK * 2} ${BK * 2}`, role: 'img', 'aria-label': 'Bản đồ quanh dự án' }, e('image', { href: 'anh/ban-do.webp', x: -BK, y: -BK, width: BK * 2, height: BK * 2 }), gd,
    e('g', { class: 'l ban' }, m(500, '500 m'), m(1000, '1 km'), m(2000, '2 km')), e('g', { class: 'l huong' }, e('path', { d: `M0-2200V2200M-2200 0H2200` }), ...[['Bắc', 0, -2280], ['Nam', 0, 2360], ['Đông', 2330, 30], ['Tây', -2330, 30]].map(([t, x, y]) => e('text', { x, y }, t))),
    e('g', { class: 'l dia' }, ...DIA.map(([t, , p]) => e('g', { transform: `translate(${p[0]} ${p[2]})` }, e('circle', { r: 34 }), e('text', { y: -62 }, t)))), e('g', { class: 'nha-minh' }, e('circle', { r: 130 }), e('path', { d: 'M-46 62V-40L10-70V62ZM10 62 62 10V62Z' })));
  (duong ??= fetch('tep/duong.json').then(r => r.json())).then(d => gd.append(...d.map(p => e('path', { d: 'M' + p.map(q => q.join(' ')).join('L') })))).catch(() => { });
  const khung = h('div.ban-do', s), nut = h('div.goc.cuon', { role: 'group', 'aria-label': 'Lớp bản đồ' }, lop.map(([id, t]) => h('button', { 'aria-pressed': String(id === 'dia'), onclick: ev => { khung.dataset.lop = id; [...nut.children].forEach(b => b.setAttribute('aria-pressed', String(b === ev.currentTarget))); } }, t)));
  khung.dataset.lop = 'dia'; const ds = h('ul.xa', [...DIA].sort((a, b) => Math.hypot(a[2][0], a[2][2]) - Math.hypot(b[2][0], b[2][2])).map(([t, k]) => h('li', h('span', t), h('b', k)))); requestAnimationFrame(() => { khung.scrollLeft = (khung.scrollWidth - khung.clientWidth) / 2; khung.scrollTop = (khung.scrollHeight - khung.clientHeight) / 2; });
  return h('div.vi-tri', khung, h('aside.the', h('h2', 'Cách đây bao xa'), ds, h('p.nho', 'Tính theo đường chim bay. Bản đồ © OpenStreetMap contributors.')), nut);
}
