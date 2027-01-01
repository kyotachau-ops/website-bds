// Màn hình lớn ở nhà mẫu: LED, TV, kiosk. Không ai chạm vào, nó làm theo lệnh "man" từ máy của sale.
import { h, can, tien, TT, HUONG, DU_AN, timMa, chuThich, veNha, moTa, tenNha, cauNhin, bang } from './chung.js';
import { taoToa } from './mat-tien.js';
import { noiMau } from './tep.js';
import { gioDung } from './tour.js';
import { taoNha, TEN_PHONG } from './nha.js';
import { TIEN } from './khach.js';
import { noiUnreal } from './unreal.js';
export function moManHinh(goc, kho, { lui = true } = {}) {
  const c1 = h('div.canh-khung'), c2 = h('canvas.canh.mo-dan', { 'aria-label': 'Bên trong căn hộ' }), anh = h('div.tien-anh.mo-dan'), nut = h('div.nut-anh', { hidden: true }), chu = h('div.chu-lon', { 'aria-live': 'polite' }), tat = [];
  goc.classList.add('app', 'man-hinh'); goc.replaceChildren(c1, c2, anh, nut, chu, h('header.dau', lui && veNha(), h('strong', DU_AN.ten, h('small', 'Dự án mẫu')), chuThich()));
  const sb = taoToa(c1, { cuon: false, gio: gioDung(kho.lay('man')?.gio), tuDoi: true }), ue = noiUnreal(goc); let nha = null, truoc = '', gioCu = gioDung(kho.lay('man')?.gio); tat.push(noiMau(sb, kho, can), () => sb.huy(), () => { if (nha) { nha.X.r.setAnimationLoop(null); nha.X.r.dispose(); nha.X.r.forceContextLoss(); } });
  sb.nghe.cham = ma => ma && timMa(ma) && kho.dat('man', { ...kho.lay('man'), che: 'can', ma });
  const viet = (...c) => { chu.replaceChildren(...c); chu.style.animation = 'none'; chu.offsetWidth; chu.style.animation = ''; };
  async function theo() {
    const m = kho.lay('man') || { che: 'toa' }, g = gioDung(m.gio); await sb.sanSang; ue?.gui(m); if (g !== gioCu) { gioCu = g; sb.gio(g); nha?.gio(g); }
    const khoa = [m.che, m.ma, m.phong, m.tien, m.t0].join(), doi = khoa !== truoc; truoc = khoa; const trong = m.che === 'nha' || m.che === 'view'; if (trong && !nha) { nha = taoNha(c2, nut, { gio: g }); }
    goc.dataset.che = m.che; c2.classList.toggle('len', trong); anh.classList.toggle('len', m.che === 'tien'); nha?.X.hien(true); if (!trong) setTimeout(() => !c2.classList.contains('len') && nha?.X.hien(false), 900); if (!trong && m.che !== 'tien') sb.hien(true); else setTimeout(() => truoc === khoa && sb.hien(false), 900); const c = m.ma && can(kho, m.ma);
    if (m.che === 'can' && c && sb.cans.has(c.ma)) { sb.quay(true); if (doi) { sb.toiCan(c.ma); sb.lech(goc.clientWidth > 700 ? .13 : 0, goc.clientWidth > 700 ? 0 : -.1); } if (doi || chu.dataset.tt !== c.ma + c.tt + c.gia) { viet(h('h1', c.ma, tenNha(c) && h('small', tenNha(c))), h('p.gia', c.tt === 'ban' ? TT.ban : tien(c.gia)), h('p', moTa(c)), h('span.tt', { 'data-tt': c.tt }, TT[c.tt])); chu.dataset.tt = c.ma + c.tt + c.gia; } return; }
    if (!doi) return; chu.dataset.tt = ''; sb.lech(0);
    if (m.che === 'nha') { const k = c ? c.k : 0, ph = TEN_PHONG[m.phong] ? m.phong : 'khach'; nha.vao(ph, { can: k }); viet(h('h1', TEN_PHONG[ph])); }
    else if (m.che === 'view' && c) { nha.nhinRa(c.k); viet(h('h1', bang.rieng ? 'Nhìn từ ban công' : HUONG[c.k].view)); }
    else if (m.che === 'tien' && TIEN[m.tien]) { sb.quay(false); const i = h('img', { src: `anh/ti-${m.tien}.webp`, alt: TIEN[m.tien][0] }); anh.append(i); while (anh.children.length > 2) anh.firstChild.remove(); viet(h('h1', TIEN[m.tien][0]), h('p', 'Ảnh minh hoạ')); }
    else if (m.che === 'khu') { sb.quay(true); sb.veKhu(); viet(h('p', 'Vị trí minh hoạ')); }
    else { sb.veToa(); sb.quay(true); const n = { con: 0, giu: 0, ban: 0 }; sb.cans.forEach((_, ma) => { const x = can(kho, ma); x && n[x.tt]++; }); viet(h('h1', n.con + ' ô cửa sáng đèn')); }
  }
  tat.push(kho.nghe(k => { if (k === 'man' || k === 'bang' || k.startsWith('can-')) { if (k !== 'man' && !['can'].includes(kho.lay('man')?.che)) { if ((kho.lay('man')?.che || 'toa') === 'toa') truoc = ''; else return; } theo(); } })); theo();
  const du = () => { goc.requestFullscreen?.().catch(() => { }); }; if (lui && document.fullscreenEnabled) goc.querySelector('.dau').append(h('button.nut.kinh', { onclick: du }, 'Toàn màn hình'));
  return { sb, get nha() { return nha; }, huy() { tat.forEach(f => f()); } };
}
