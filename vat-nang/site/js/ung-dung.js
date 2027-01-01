import { DU_AN, HUONG, PHONG, CAN, timCan } from './du-an.js';
import { matTroi, daiNang, nangTrongPhong, tomTat, gioChu } from './nang.js';
const $ = i => document.getElementById(i), san = $('san');
const ty = n => (n / 1000).toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '\u00a0tỷ';
const homNay = new Date(), it = matchMedia('(prefers-reduced-motion:reduce)').matches;
const st = { tang: 18, k: 0, gio: 8.6, thang: homNay.getMonth() + 1, che: 'toa', phong: null, so: [], quanh: false };
const maCan = (t = st.tang, k = st.k) => timCan(t, k).ma;
let C3 = null, DIEM = {}, daNap = null, chay = null;

// ---------- cung mặt trời
const G0 = 5, G1 = 22;
function veCung() {
  const o = $('cung'), w = o.clientWidth, h = o.clientHeight; if (!w) return;
  const X = g => (g - G0) / (G1 - G0) * w, day = h - 24, Y = c => day - Math.max(c, -11) * (day - 15) / 84, m = matTroi(st.thang, st.gio), tay = st.gio >= 14;
  let d = '', p = st.phong && PHONG.some(q => q.id === st.phong) ? st.phong : null, seg = '', dang = '';
  for (let g = G0; g <= G1 + .01; g += .25) { const c = matTroi(st.thang, g).cao; d += (d ? 'L' : 'M') + X(g).toFixed(1) + ' ' + Y(c).toFixed(1); }
  const ds = PHONG.filter(q => !p || q.id === p).map(q => daiNang(q, st.thang, st.k));
  for (let i = 0; i < 56; i++) { const v = Math.max(...ds.map(a => a[i])); if (v > .03) { const g = 5 + i * .25, pt = x => X(x).toFixed(1) + ' ' + Y(matTroi(st.thang, x).cao).toFixed(1); seg += `<path d="M${pt(g)}L${pt(g + .26)}" stroke="${g < 14 ? '#f2b632' : '#e07a4c'}"/>`; } }
  const moc = (w < 420 ? [6, 12, 18] : [6, 9, 12, 15, 18, 21]).map(g => `<text x="${X(g)}" y="${h - 4}" text-anchor="middle">${g} giờ</text>`).join('');
  o.innerHTML = `<path d="M0 ${day}H${w}" stroke="currentColor" stroke-width="1" opacity=".45"/><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".7"/><g stroke-width="4" stroke-linecap="round">${seg}</g>${moc}
  <g transform="translate(${X(st.gio)} ${Y(m.cao)})">${m.cao > -1 ? `<circle r="17" fill="${tay ? '#e07a4c' : '#f2b632'}" opacity=".3"/><circle r="9" fill="${tay ? '#ef7a4a' : '#f2b632'}"/>` : '<circle r="9" fill="#e8eeff"/>'}</g>`;
}
function caoNang() {
  if (!st.phong) return ''; if (st.phong === 'hien') return HUONG[st.k].view + ', tầng ' + st.tang + '.';
  const p = PHONG.find(q => q.id === st.phong); if (!p) return st.phong === 'tam' ? 'Phòng trong, dùng đèn và quạt hút.' : 'Mở cửa là thấy thẳng ra phòng khách.';
  const v = nangTrongPhong(p, st.thang, st.gio, st.k), a = daiNang(p, st.thang, st.k), co = a.map((x, i) => x > .03 ? i : -1).filter(i => i >= 0);
  if (v > .01) return `Nắng đang chạm ${Math.max(1, Math.round(v * 100))}% sàn, lúc ${gioChu(st.gio)}.`;
  if (!co.length) return 'Tháng này nắng không chiếu thẳng vào phòng.';
  const i = co.find(j => 5 + j * .25 > st.gio) ?? co[0]; return `Lúc này không có nắng thẳng. Nắng vào từ ${gioChu(5 + i * .25)}.`;
}
function datGio(g, d3 = true) {
  st.gio = g; $('gio').value = g; $('gio').setAttribute('aria-valuetext', gioChu(g)); $('gio-so').textContent = gioChu(g);
  const dem = matTroi(st.thang, g).cao < -1; san.toggleAttribute('data-dem', dem); 
  cuon(); veCung(); if (st.phong) $('phong-nang').textContent = caoNang(); if (d3) C3?.gio(g);
}
const dungChay = () => { chay = null; $('chay').setAttribute('aria-label', 'Chạy một ngày'); $('chay').firstElementChild.innerHTML = '<path d="M7 4.5v15l13-7.5z" fill="currentColor"/>'; };
function chayGio(a, b, ms) { if (it) return datGio(b); const t0 = performance.now(); chay = now => { const u = Math.min(1, (now - t0) / ms); datGio(a + (b - a) * u); if (u >= 1) dungChay(); }; }
$('chay').onclick = () => { if (chay) return dungChay(); const a = st.gio > 20.5 || st.gio < 5.8 ? 5.6 : st.gio; chayGio(a, 21, (21 - a) * 900); $('chay').setAttribute('aria-label', 'Dừng'); $('chay').firstElementChild.innerHTML = '<path d="M6 5h4v14H6zM14 5h4v14h-4z" fill="currentColor"/>'; };
$('gio').oninput = e => { if (chay) dungChay(); datGio(+e.target.value); };
$('thang').innerHTML = Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">Tháng ${i + 1}</option>`).join(''); $('thang').value = st.thang;
$('thang').onchange = e => { st.thang = +e.target.value; C3?.thang(st.thang); datGio(st.gio, false); veBon(); };

// ---------- 3D
const TUYEN = ['sanh', 'khach', 'bep', 'ngu1', 'ngu2', 'tam', 'hien'];
function capNhat() {
  san.dataset.che = st.che; const trong = st.che !== 'toa', tien = st.che === 'tien', noi = tien && C3.TIEN.find(t => t.id === st.tien); san.toggleAttribute('data-noi', !!noi); $('noi').hidden = !tien || !!noi; $('chon-nay').hidden = tien;
  san.toggleAttribute('data-quanh', st.quanh); $('quanh').textContent = st.quanh ? 'Về toà nhà' : 'Xung quanh';
  document.querySelector('.mo-dau').hidden = trong; document.querySelector('.trong-nha').hidden = !trong; $('phong').hidden = !trong && !st.quanh; $('phong').setAttribute('aria-label', st.quanh ? 'Nhìn về' : 'Đi tới'); $('tang').hidden = !trong || tien; $('the').hidden = trong || st.quanh || !C3; $('ghim').hidden = trong || !st.quanh;
  const c = timCan(st.tang, st.k), hd = HUONG[st.k];
  $('vao').textContent = c.daBan ? 'Căn ' + c.ma + ' đã bán, xem mẫu' : 'Vào xem căn ' + c.ma; $('the').querySelector('b').textContent = c.ma + ', ' + hd.ten; $('the').querySelector('span').textContent = c.daBan ? 'Đã bán' : ty(c.gia); $('the').toggleAttribute('data-ban', c.daBan);
  $('tang-so').innerHTML = `tầng<b>${st.tang}</b>`;
  $('phong').innerHTML = st.quanh ? C3.DIA.map((d, i) => `<button data-d="${i}" aria-current="${st.dia === i}">${d[0]}</button>`).join('') : tien ? [{ id: '', ten: 'Toàn khu' }, ...C3.TIEN].map(t => `<button data-n="${t.id}" aria-current="${(st.tien || '') === t.id}">${t.ten}</button>`).join('') : [['', 'Mặt bằng'], ...TUYEN.map(k => [k, DIEM[k]?.ten || ''])].map(([k, t]) => `<button data-p="${k}" aria-current="${(st.phong || '') === k}">${t}</button>`).join('');
  { const e = $('phong'), b = e.querySelector('[aria-current=true]'); if (b) e.scrollLeft = b.offsetLeft - e.offsetLeft - (e.clientWidth - b.offsetWidth) / 2; } // không dùng scrollIntoView: nó kéo lệch cả cảnh
  if (tien) { const i = C3.TIEN.indexOf(noi); $('phong-ten').textContent = noi ? noi.ten : 'Tiện ích'; $('phong-nang').textContent = noi ? noi.mo + '.' : 'Bấm vào một nơi để tới.'; $('tiep').textContent = i < C3.TIEN.length - 1 ? 'Tới ' + C3.TIEN[i + 1].ten.toLowerCase() : 'Vào xem căn hộ'; }
  if (st.che === 'nha') { $('phong-ten').textContent = `Căn ${c.ma}, ${DU_AN.dienTich} m²`; $('phong-nang').textContent = `${hd.ten}, ${DU_AN.phongNgu} phòng ngủ, ${DU_AN.phongTam} phòng tắm. ${c.daBan ? 'Căn này đã bán.' : ty(c.gia) + '.'}`; $('tiep').textContent = 'Bước vào nhà'; }
  if (st.phong) { const p = PHONG.find(q => q.id === st.phong); $('phong-ten').textContent = DIEM[st.phong].ten + (p ? `, ${p.dt} m²` : ''); $('phong-nang').textContent = caoNang(); const i = TUYEN.indexOf(st.phong); $('tiep').textContent = i < TUYEN.length - 1 ? 'Tới ' + DIEM[TUYEN[i + 1]].ten.toLowerCase() : 'Hẹn xem căn này'; }
  $('chon-nay').textContent = st.so.includes(c.ma) ? 'Đã để so sánh' : 'Để so sánh';
  cuon(); datGio(st.gio, false); veBon(); veTraGop(); veHen();
}
async function canNap() { if (!C3) return false; $('tai').hidden = false; try { await daNap; return true; } catch (e) { $('tai').querySelector('span').textContent = 'Chưa tải được căn hộ, thử bấm lại.'; return false; } finally { setTimeout(() => $('tai').hidden = true, C3.xong ? 0 : 1500); } }
function ghe(id) { if (!C3) return; scrollTo({ top: 0, behavior: it ? 'auto' : 'smooth' }); $('tai').hidden = !!C3.coKhu; C3.pho.then(() => { C3.coKhu = true; $('tai').hidden = true; if (st.quanh) { st.quanh = false; $('quanh').setAttribute('aria-pressed', false); C3.s.kc = 224; C3.s.el = .19; C3.s.az = C3.AZ; } st.che = 'tien'; st.tien = id || null; st.phong = null; C3.veKhu(st.tien); capNhat(); }, () => { $('tai').hidden = false; $('tai').querySelector('span').textContent = 'Chưa tải được khu tiện ích, thử tải lại trang.'; }); }
async function moNha() { scrollTo({ top: 0, behavior: it ? 'auto' : 'smooth' }); if (!await canNap()) return; st.quanh = false; $('quanh').setAttribute('aria-pressed', false); st.che = 'nha'; st.phong = st.tien = null; C3.moNha(st.tang, st.k); capNhat(); }
function vao(k) { st.che = 'phong'; st.phong = k; C3.vaoPhong(k); capNhat(); }
function chon(t, k) { st.tang = t; st.k = k; $('tang-keo').value = t; C3?.datCan(t, k); if (C3 && st.che === 'toa') C3.tro(t, k); capNhat(); }
$('vao').onclick = moNha; $('the-vao').onclick = moNha; document.querySelectorAll('[data-tien]').forEach(e => e.onclick = v => { v.preventDefault(); ghe(null); }); $('noi').onclick = e => { const b = e.target.closest('button'); b && ghe(b.dataset.n); };
$('ve').onclick = () => { st.che = 'toa'; st.phong = st.tien = null; C3.veToa(); setTimeout(() => C3.tro(st.tang, st.k), 1800); capNhat(); };
$('tiep').onclick = () => { if (st.che === 'tien') { const t = C3.TIEN[C3.TIEN.findIndex(q => q.id === st.tien) + 1]; return t ? ghe(t.id) : moNha(); } if (st.che === 'nha') return vao('sanh'); const i = TUYEN.indexOf(st.phong); i < TUYEN.length - 1 ? vao(TUYEN[i + 1]) : $('hen').scrollIntoView(); };
$('phong').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (st.quanh) { st.dia = +b.dataset.d; C3.nhinToi(st.dia); return capNhat(); } if (st.che === 'tien') return ghe(b.dataset.n); b.dataset.p ? vao(b.dataset.p) : moNha(); };
const doiTang = d => { const t = Math.min(24, Math.max(1, st.tang + d)); if (t === st.tang) return; st.tang = t; $('tang-keo').value = t; C3.doiTang(t); capNhat(); };
$('len').onclick = () => doiTang(1); $('xuong').onclick = () => doiTang(-1);
$('chon-nay').onclick = () => themSo(maCan());
$('quanh').onclick = () => { if (!C3) return; st.quanh = !st.quanh; st.dia = null; $('quanh').setAttribute('aria-pressed', st.quanh); C3.tro(null); C3.quanhNha(st.quanh); if (!st.quanh) C3.tro(st.tang, st.k); capNhat(); };
$('canh').onkeydown = e => { const d = { ArrowLeft: -.12, ArrowRight: .12 }[e.key]; if (d && C3) { C3.xoay(d); e.preventDefault(); } if (e.key === '+' || e.key === '=') C3?.zoom(.88); if (e.key === '-') C3?.zoom(1.14); };
function dat3() { // gắn nhãn lên cảnh sau mỗi khung hình
  if (st.che === 'tien' && !st.tien) { const e = $('noi').children, w = san.clientWidth, hop = []; C3.TIEN.map((t, i) => { const q = C3.chieu({ clone: () => C3.chamDat(t.nh || t.g) }), b = e[i], a = b.offsetWidth / 2, h = b.offsetHeight; return { b, a, h, x: Math.min(w - a - 8, Math.max(a + 8, q.x)), y: q.y }; }).sort((p, q) => q.y - p.y).forEach(o => { let y = o.y - o.h - 14; while (hop.some(p => Math.abs(p.x - o.x) < p.a + o.a + 5 && Math.abs(p.y - y) < p.h + 4)) y -= 6; hop.push({ ...o, y }); o.b.style.transform = `translate(${o.x - o.a}px,${y}px)`; o.b.style.setProperty('--day', Math.max(8, o.y - y - o.h) + 'px'); }); return; }
  if (st.che !== 'toa') return; const w = san.clientWidth;
  if (st.quanh) { const e = $('ghim').children, hop = []; C3.DIA.forEach(([, , v], i) => { const q = C3.chieu(v), b = e[i]; if (q.y > 0) q.y = Math.max(q.y, 102 + b.offsetHeight); const hw = b.offsetWidth / 2, h = b.offsetHeight, x = Math.min(w - hw - 8, Math.max(hw + 8, q.x)); let y = q.y - h - 26; const thay = q.truoc && q.x > 0 && q.x < w && q.y > 0 && q.y < san.clientHeight - 190; if (thay) { while (hop.some(p => Math.abs(p.x - x) < p.hw + hw + 6 && Math.abs(p.y - y) < p.h + 6)) y -= 6; hop.push({ x, y, hw, h }); } b.style.transform = `translate(${x - hw}px,${y}px)`; b.style.setProperty('--day', q.y - y - h + 'px'); b.style.setProperty('--lech', q.x - x + 'px'); b.style.visibility = thay ? '' : 'hidden'; b.toggleAttribute('data-dang', st.dia === i); }); return; }
  const a = C3.diem(st.tang, st.k), q = C3.chieu(a), t = $('the'), cx = C3.chieu(a.clone().set(0, a.y, 0)).x, r = Math.max(q.x, cx + C3.nuaRong());
  t.style.transform = `translate(${Math.min(r, w - t.firstElementChild.offsetWidth - 34)}px,${q.y}px)`;
}
async function khoiDong() {
  try {
    const m = await import('./canh.js'); DIEM = m.DIEM;
    C3 = window.__c3 = m.dungCanh($('canh'), { khung: n => chay?.(n), ve: dat3, tro: h => { if (st.quanh) return; if (h && (h.t !== st.tang || h.k !== st.k)) chon(h.t, h.k); }, chon: h => { if (st.quanh) return; const cu = h.t === st.tang && h.k === st.k; chon(h.t, h.k); if (cu && matchMedia('(hover:hover)').matches) moNha(); } });
  } catch (e) { console.error(e); $('mo-ta').textContent = 'Máy này chưa mở được cảnh 3D. Anh chị vẫn chọn căn theo giờ nắng ở bên dưới.'; $('vao').onclick = () => $('chon-can').scrollIntoView(); capNhat(); return; }
  C3.thang(st.thang); C3.datCan(st.tang, st.k); $('noi').innerHTML = C3.TIEN.map(t => `<button data-n="${t.id}">${t.ten}</button>`).join(''); C3.pho.then(() => C3.coKhu = true, () => { }); $('ghim').innerHTML = C3.DIA.map(d => `<span><b>${d[0]}</b>${d[1]}</span>`).join('');
  C3.tro(st.tang, st.k); capNhat(); $('canh').classList.add('co'); chayGio(it ? 8.6 : 5.7, 8.6, 4200);
  const nap = () => { const n = C3.nap(p => $('tai').querySelector('i').style.width = 4 + p * 96 + '%'); n.then(() => C3.xong = true, () => { }); return n; }; daNap = C3.pho.then(nap, nap); daNap.catch(() => { });
}

// ---------- bốn hướng
const dai = (id, k) => { const a = daiNang(PHONG.find(p => p.id === id), st.thang, k); return `<svg viewBox="0 0 56 10" preserveAspectRatio="none" aria-hidden="true">${a.map((v, i) => v > .03 ? `<rect x="${i}" y="0" width="1.03" height="10" fill="${i < 36 ? '#f2b632' : '#e07a4c'}" opacity="${Math.min(1, .45 + v)}"/>` : '').join('')}</svg>`; };
const goc = k => { const [x, y] = [[23, 23], [23, 5], [5, 5], [5, 23]][k]; return `<svg viewBox="0 0 46 46" aria-hidden="true"><rect x="5" y="5" width="36" height="36" rx="5" fill="#e3e9e8"/><rect x="${x}" y="${y}" width="18" height="18" rx="4" fill="#f2b632"/><path d="M23 0l4 5h-8z" fill="#0f1f24"/></svg>`; };
function veBon() {
  const ne = $('ne').getAttribute('aria-pressed') === 'true', som = $('som').getAttribute('aria-pressed') === 'true', tien = +$('tien').value; $('tang-chu').textContent = st.tang; $('tien-chu').textContent = ty(tien); $('thang-chu').textContent = 'tháng ' + st.thang;
  $('bon').innerHTML = HUONG.map((h, k) => { const c = timCan(st.tang, k), gat = PHONG.some(p => daiNang(p, st.thang, k).some((v, i) => i >= 36 && v > .03)), sm = Math.max(tomTat(st.thang, k, 'ngu1').sang, tomTat(st.thang, k, 'ngu2').sang) > .4, mo = (ne && gat) || (som && !sm) || c.gia > tien;
    const gan = c.daBan && CAN.filter(x => x.k === k && !x.daBan && x.gia <= tien).sort((a, b) => Math.abs(a.tang - st.tang) - Math.abs(b.tang - st.tang))[0];
    return `<article class="goc ${mo ? 'mo' : ''} ${k === st.k ? 'chon' : ''}"><div class="d">${goc(k)}<div><h3>${h.ten}</h3><span>${h.view}</span></div></div>
    <div class="dai">${[['khach', 'Khách'], ['bep', 'Bếp'], ['ngu1', 'Ngủ 1'], ['ngu2', 'Ngủ 2']].map(([i, t]) => { const s = tomTat(st.thang, k, i); return `<div aria-label="${t}: ${s.sang} giờ nắng sáng, ${s.chieu} giờ nắng chiều">${t}${dai(i, k)}</div>`; }).join('')}<div class="moc"><i></i><span><b>5h</b><b>12h</b><b>19h</b></span></div></div>
    <div class="gia">${c.daBan ? 'Đã bán' : ty(c.gia)}<small>Căn ${c.ma}${c.daBan ? '' : ', ' + Math.round(c.gia / DU_AN.dienTich) + ' triệu mỗi m²'}</small></div>
    <div class="hang">${c.daBan && gan ? `<button class="nut vang" data-t="${gan.tang}" data-k="${k}" data-v="doi">Xem tầng ${gan.tang} còn trống</button>` : `<button class="nut vang" data-t="${st.tang}" data-k="${k}" data-v="vao">Vào xem căn</button>`}${c.daBan ? '' : `<button class="phu" data-t="${st.tang}" data-k="${k}" data-v="so">${st.so.includes(c.ma) ? 'Bỏ khỏi so sánh' : 'Để so sánh'}</button>`}</div></article>`; }).join('');
}
$('bon').onclick = e => { const b = e.target.closest('button'); if (!b) return; const t = +b.dataset.t, k = +b.dataset.k; if (b.dataset.v === 'so') return themSo(maCan(t, k)); if (st.che !== 'toa' && C3) { st.che = 'toa'; st.phong = st.tien = null; C3.veToa(); } chon(t, k); if (b.dataset.v === 'vao') C3 && moNha(); };
$('tang-keo').oninput = e => { const t = +e.target.value; if (st.che === 'toa' || st.che === 'tien') chon(t, st.k); else { st.tang = t; C3.doiTang(t); capNhat(); } }; $('tien').oninput = veBon;
for (const i of ['ne', 'som']) $(i).onclick = e => { e.currentTarget.setAttribute('aria-pressed', e.currentTarget.getAttribute('aria-pressed') !== 'true'); veBon(); };

// ---------- so sánh
const luu = () => { try { localStorage.setItem('vatnang.so', JSON.stringify(st.so)); } catch { } };
function themSo(ma) { const i = st.so.indexOf(ma); if (i >= 0) st.so.splice(i, 1); else { st.so.push(ma); if (st.so.length > 3) st.so.shift(); } luu(); capNhat(); veNutSo(); if (i < 0 && st.so.length > 1 && st.che !== 'toa') moSo(); }
const veNutSo = () => { const n = st.so.length; $('nut-so').hidden = !n || (st.che !== 'toa' || scrollY < innerHeight * .5) && n < 2 || scrollY < innerHeight * .5; $('nut-so').textContent = n > 1 ? `So sánh ${n} căn` : 'Đã chọn 1 căn để so sánh'; };
const thangTra = (gia, von = +$('von').value, lai = +$('lai').value, nam = +$('nam').value) => { const v = gia * (1 - von / 100), r = lai / 1200, n = nam * 12; return v * r / (1 - (1 + r) ** -n); };
function moSo() {
  const ds = st.so.map(m => CAN.find(c => c.ma === m)); if (!ds.length) return; const tt = ds.map(c => tomTat(st.thang, c.k)), hon = (a, nhoHon = true) => { const b = nhoHon ? Math.min(...a) : Math.max(...a); return a.map(x => ds.length > 1 && x === b && a.some(y => y !== b)); };
  const g = ds.map(c => c.gia), hg = hon(g), hc = hon(tt.map(t => t.chieu)), hs = hon(tt.map(t => t.sang), false), ht = hon(ds.map(c => c.tang), false);
  const O = (t, v, h, r) => `<div><dt>${t}</dt><dd class="${h ? 'hon' : ''}">${v}${r != null ? `<i style="width:${Math.max(2, r * 100)}%"></i>` : ''}</dd></div>`;
  $('so-bang').innerHTML = `<div class="ss" style="--n:${ds.length}">${ds.map((c, i) => `<div><h3>${c.ma}<small>${HUONG[c.k].ten}</small></h3><dl>${O('Giá', c.daBan ? 'Đã bán' : ty(c.gia), hg[i], c.gia / Math.max(...g))}${O('Trả góp mỗi tháng', thangTra(c.gia).toFixed(1).replace('.', ',') + ' triệu', hg[i])}${O('Nắng buổi sáng', gioTxt(tt[i].sang), hs[i], tt[i].sang / 7)}${O('Nắng buổi chiều', gioTxt(tt[i].chieu), hc[i], tt[i].chieu / 7)}${O('Tầng', c.tang, ht[i], c.tang / 24)}${O('Nhìn ra', HUONG[c.k].view)}</dl><button class="nut vang" data-ma="${c.ma}">Xem căn ${c.ma}</button><button class="phu" data-bo="${c.ma}">Bỏ ra</button></div>`).join('')}</div>${ds.length < 2 ? '<p style="margin-top:14px">Chọn thêm một căn nữa để đặt cạnh nhau.</p>' : ''}`;
  if (!$('so').open) $('so').showModal();
}
const gioTxt = x => x ? `${Math.floor(x)} giờ${x % 1 ? ' ' + x % 1 * 60 + ' phút' : ''}` : 'Không có';
$('nut-so').onclick = moSo; $('dong-so').onclick = () => $('so').close(); $('so').onclick = e => { if (e.target === $('so')) $('so').close(); };
$('so-bang').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.bo) { themSo(b.dataset.bo); st.so.length ? moSo() : $('so').close(); return; } const c = CAN.find(x => x.ma === b.dataset.ma); $('so').close(); if (st.che === 'nha' || st.che === 'phong') { st.tang = c.tang; st.k = c.k; C3.doiTang(c.tang, c.k); capNhat(); scrollTo({ top: 0 }); } else { chon(c.tang, c.k); moNha(); } };

// ---------- trả góp
function veTraGop() {
  const c = timCan(st.tang, st.k), von = +$('von').value, lai = +$('lai').value, nam = +$('nam').value, t = thangTra(c.gia), vay = c.gia * (1 - von / 100), tl = t * nam * 12 - vay, O = i => $(i).previousElementSibling;
  $('tg-can').textContent = `Tính cho căn ${c.ma}, giá ${ty(c.gia)}${c.daBan ? ' (đã bán, để tham khảo)' : ''}.`; O('von').textContent = ty(c.gia * von / 100); O('lai').textContent = String(lai).replace('.', ',') + '%'; O('nam').textContent = nam + ' năm'; $('tg-thang').textContent = t.toFixed(1).replace('.', ',') + ' triệu';
  const tong = c.gia + tl; $('tg-cot').innerHTML = [['Có sẵn', c.gia * von / 100], ['Vay', vay], ['Tiền lãi', tl]].map(([a, b]) => `<div style="width:${b / tong * 100}%">${a}<b>${ty(b)}</b></div>`).join('');
}
for (const i of ['von', 'lai', 'nam']) $(i).oninput = veTraGop;

// ---------- hẹn
const hen = { ngay: 1, gio: null }; const THU = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'], ngay = i => new Date(homNay.getFullYear(), homNay.getMonth(), homNay.getDate() + i);
function veHen() {
  const c = timCan(st.tang, st.k), GIO = [7.5, 9, 10.5, 14, 15.5, 17]; $('hen-can').textContent = `Căn ${c.ma}, ${HUONG[c.k].ten}, tầng ${c.tang}${c.daBan ? '. Căn này đã bán, bên em sẽ mở căn cùng hướng.' : ', ' + ty(c.gia) + '.'}`;
  const co = g => PHONG.some(p => nangTrongPhong(p, ngay(hen.ngay).getMonth() + 1, g, c.k) > .03); hen.gio ??= GIO.find(co) ?? 9;
  $('ngay').innerHTML = [1, 2, 3, 4, 5, 6, 7].map(i => { const d = ngay(i); return `<button type="button" data-i="${i}" aria-pressed="${i === hen.ngay}">${i === 1 ? 'Ngày mai' : THU[d.getDay()]}<small>${d.getDate()}/${d.getMonth() + 1}</small></button>`; }).join('');
  $('gio-hen').innerHTML = GIO.map(g => `<button type="button" data-g="${g}" aria-pressed="${g === hen.gio}">${gioChu(g)}${co(g) ? '' : '<small>không nắng</small>'}</button>`).join('');
}
const boTin = () => $('tin').hidden = true;
$('ngay').onclick = e => { const b = e.target.closest('button'); if (b) { hen.ngay = +b.dataset.i; veHen(); boTin(); } }; $('gio-hen').onclick = e => { const b = e.target.closest('button'); if (b) { hen.gio = +b.dataset.g; veHen(); boTin(); } };
$('don').onsubmit = e => {
  e.preventDefault(); const t = $('ho-ten').value.trim(), s = $('dt').value.replace(/[\s.()-]/g, ''); const loi = !t ? ['Điền tên để bên bán biết gọi ai.', 'ho-ten'] : !/^(0|\+84)\d{9}$/.test(s) ? ['Số điện thoại cần đủ 10 số, bắt đầu bằng 0.', 'dt'] : null;
  $('loi').textContent = loi ? loi[0] : ''; if (loi) { $(loi[1]).focus(); return; } const d = ngay(hen.ngay), c = timCan(st.tang, st.k);
  $('tin-chu').textContent = `Tôi là ${t}, số ${s}. Tôi muốn xem căn ${c.ma} (${HUONG[c.k].ten}, tầng ${c.tang}) lúc ${gioChu(hen.gio)}, ${THU[d.getDay()].toLowerCase()} ngày ${d.getDate()}/${d.getMonth() + 1}.`; $('tin').hidden = false; $('chep').textContent = 'Chép tin nhắn';
  $('zalo').hidden = !DU_AN.zalo; if (DU_AN.zalo) $('zalo').href = DU_AN.zalo; $('tin-ghi').textContent = DU_AN.hotline ? 'Gửi tới ' + DU_AN.hotline + '.' : 'Web mẫu chưa nối số của bên bán, tin này chưa được gửi đi.';
};
$('chep').onclick = async () => { try { await navigator.clipboard.writeText($('tin-chu').textContent); $('chep').textContent = 'Đã chép'; } catch { const r = document.createRange(); r.selectNodeContents($('tin-chu')); getSelection().removeAllRanges(); getSelection().addRange(r); $('chep').textContent = 'Đã bôi đen, giữ để chép'; } };

// ---------- khởi động
fetch('tep/nguon.json').then(r => r.json()).then(d => { $('nguon').innerHTML = d.map(n => `<a href="${n.u}" rel="noopener">${n.t}</a>`).join(', ') + '.'; }).catch(() => { });
try { st.so = (JSON.parse(localStorage.getItem('vatnang.so')) || []).filter(m => CAN.some(c => c.ma === m)).slice(0, 3); } catch { }
function cuon() { const qua = scrollY > innerHeight - 90; $('dau').classList.toggle('dac', qua); veNutSo(); } addEventListener('scroll', cuon, { passive: true }); new ResizeObserver(veCung).observe($('cung'));
capNhat(); cuon(); khoiDong();
