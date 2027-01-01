import { NHOM, NGAY, VIDEO, MO_VIDEO, LIEN_HE } from './anh.js';
import { SanKhau, it } from './san-khau.js';
const $ = i => document.getElementById(i), nhom = i => NHOM.find(n => n.id === i), NHO = matchMedia('(max-width:820px)');
const gioChu = g => { let p = Math.round(g * 60); return Math.floor(p / 60) + ':' + String(p % 60).padStart(2, '0'); };
const tep = (n, a) => n.trang ? { src: `sach/${a[0]}.webp`, r: a[3] } : { src: `anh/${a[0]}.webp`, sau: `anh/${a[0]}-s.webp`, r: a[3], lech: a[0] === 46 ? .55 : a[0] === 21 ? .5 : 0 };
// 27 trang thương hiệu dồn chung một dải ảnh nhỏ sach/nho.webp, trang 67 ở trên cùng
const nho = (n, a) => n.trang ? `<i style="background-position:0 ${(a[0] - 67) / 26 * 100}%"></i>` : `<img src="anh/${a[0]}-n.webp" alt="" style="aspect-ratio:${a[3]}">`;

// ---------- màn đầu: kéo mặt trời
const san = new SanKhau($('san-dau')), CANH = NGAY.map(([g, i]) => { const n = nhom(g), a = n.anh.find(x => x[0] === i); return { n, a, g: a[2] }; }).sort((a, b) => a.g - b.g);
const G0 = 5.4, G1 = 22.2, moc = CANH.map((c, i) => i ? (c.g + CANH[i - 1].g) / 2 : G0);
let gio = CANH[0].g, dang = -1, chay = !it, nghi = 0, truoc = 0;
function veCung() {
  const o = $('cung'), w = o.clientWidth, h = o.clientHeight, X = g => (g - G0) / (G1 - G0) * w, dat = h - 28, Y = g => { const s = Math.sin((g - 5.8) / 12.4 * Math.PI); return dat - (s > 0 ? s * (dat - 18) : s * 12); };
  let d = ''; for (let g = G0; g <= G1 + .01; g += .2) d += (d ? 'L' : 'M') + X(g).toFixed(1) + ' ' + Y(g).toFixed(1); const dem = gio < 5.7 || gio > 18.4;
  o.innerHTML = `<path d="M0 ${dat}H${w}" stroke="#fff" stroke-width="1" opacity=".45"/><path d="${d}" fill="none" stroke="#fff" stroke-width="1.5" opacity=".8"/><g fill="#fff" font-size="13" font-weight="500" text-anchor="middle">${[6, 12, 18].map(g => `<text x="${X(g)}" y="${h - 2}">${g} giờ</text>`).join('')}</g><circle cx="${X(gio)}" cy="${Y(gio)}" r="17" fill="${dem ? '#cfe0ff' : '#f2b632'}" opacity=".35"/><circle cx="${X(gio)}" cy="${Y(gio)}" r="9" fill="${dem ? '#eef3ff' : '#f2b632'}" />`;
}
function datGio(g) {
  gio = g; $('gio').value = g; $('gio-so').textContent = gioChu(g); let i = 0; while (i < CANH.length - 1 && g >= moc[i + 1]) i++;
  if (i !== dang) { dang = i; const c = CANH[i]; if (!it) for (const x of document.querySelectorAll('.hien>*')) x.animate({ opacity: [0, 1], transform: ['translateY(12px)', 'none'] }, { duration: 600, easing: 'cubic-bezier(.2,.7,.2,1)' }); $('h-ten').textContent = c.n.loai === 'du-an' ? c.n.ten : c.a[1]; $('h-anh').textContent = c.n.loai === 'du-an' ? c.n.noi : c.n.ten; $('h-vao').textContent = c.n.loai === 'du-an' ? 'Xem dự án' : 'Xem bộ ảnh'; $('gio').setAttribute('aria-valuetext', `${gioChu(g)}, ${c.n.ten}`);
    san.mo(tep(c.n, c.a)).then(() => { const t = CANH[(i + 1) % CANH.length]; if (san.gl) san.tai(tep(t.n, t.a)).catch(() => {}); }, () => {}); }
  veCung();
}
const PHAT = '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>', DUNG = '<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z" fill="currentColor"/></svg>';
const datChay = b => { chay = b; $('chay').innerHTML = b ? DUNG : PHAT; $('chay').setAttribute('aria-label', b ? 'Dừng' : 'Chạy một ngày'); };
$('chay').onclick = () => { datChay(!chay); nghi = 0; }; $('gio').oninput = e => { datChay(false); datGio(+e.target.value); };
// mỗi cảnh giữ khoảng 5 giây dù khoảng cách giờ dài ngắn khác nhau
function vong(now) { const dt = Math.min(100, now - truoc); truoc = now; if (chay && san.chay && !san.sau && now > nghi) { const i = dang, a = moc[i], b = moc[i + 1] ?? G1; let g = gio + (b - a) * dt / 5200; if (g >= G1 - .02) g = G0 + .01; datGio(g); } requestAnimationFrame(vong); }
let thay = true; const capSan = () => { san.bat(thay && !$('xem').open && !$('ch').open && !document.hidden); xem?.bat($('xem').open && !document.hidden); };
$('h-vao').onclick = () => { const c = CANH[dang]; mo(c.n.id, c.n.anh.indexOf(c.a)); }; san.cham1 = () => $('h-vao').click(); san.vuot = d => { datChay(false); datGio(CANH[(dang + d + CANH.length) % CANH.length].g); };
new IntersectionObserver(e => { thay = e[0].isIntersecting; capSan(); }).observe($('mo')); document.addEventListener('visibilitychange', () => capSan()); new ResizeObserver(veCung).observe($('cung'));

// ---------- các mục
const o = n => `<button class="o" data-n="${n.id}"><i><img src="vua/${n.trang ? 's' : ''}${n.bia}.webp" alt="" loading="lazy" decoding="async"${n.cat ? ` style="object-position:${n.cat}% 50%"` : ''}></i><b>${n.ten}</b><span>${n.noi}</span><em>${n.anh.length} ${n.trang ? 'trang' : 'ảnh'}</em></button>`, ve = (e, ds) => $(e).innerHTML = ds.map(o).join('');
ve('dai', NHOM.filter(n => n.loai === 'du-an')); ve('ba', [nhom('noi-that'), nhom('staging'), nhom('anh-le')]); ve('th', NHOM.filter(n => n.trang));
if (MO_VIDEO) document.querySelectorAll('[data-video]').forEach(e => e.hidden = false);
if (MO_VIDEO) $('phim').innerHTML = VIDEO.map(v => `<a href="${v[2]}" target="_blank" rel="noopener" title="Mở trên Google Drive"><i style="aspect-ratio:${v[3]}"><img src="vua/${v[0]}.webp" alt="" loading="lazy" decoding="async"></i><span>${v[1]}</span></a>`).join('');
document.querySelectorAll('.mui').forEach(b => b.onclick = () => $('phim').scrollBy({ left: b.dataset.l * $('phim').clientWidth * .7, behavior: it ? 'auto' : 'smooth' }));
document.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) { const n = nhom(b.dataset.n), a = b.ds?.[b.vt]; mo(n.id, a ? n.anh.indexOf(a) : Math.max(0, n.trang ? 0 : n.anh.findIndex(x => x[0] === n.bia)), b.querySelector('i img:last-child')); } const v = e.target.closest('[data-nv]'); if (v) { const n = nhom(v.dataset.nv); moKhung(n.id + '.html', `Mô hình 3D ${n.ten}, ${n.noi}`, v.querySelector('img')); } });
{ const l = [LIEN_HE.dienThoai && [`tel:${LIEN_HE.dienThoai}`, LIEN_HE.dienThoai], LIEN_HE.zalo && [`https://zalo.me/${LIEN_HE.zalo}`, 'Zalo ' + LIEN_HE.zalo], LIEN_HE.email && [`mailto:${LIEN_HE.email}`, LIEN_HE.email]].filter(Boolean); $('lien-he').hidden = !l.length; for (const [h, t] of l) { const a = document.createElement('a'); a.className = 'nut'; a.href = h; a.textContent = t; $('lien-he').append(a); } }

// ---------- xem một bộ ảnh
// ảnh vừa bấm lớn dần ra đầy màn, xong thì nhường chỗ cho cảnh thật; trả về hàm báo cảnh đã sẵn sàng
function phong(m, anh) {
  if (it || !anh?.src || !anh.animate) return () => {}; const r = anh.getBoundingClientRect(), g = anh.cloneNode(); g.className = 'bay'; g.removeAttribute('loading'); m.classList.add('dang-bay'); m.append(g);
  const px = v => v + 'px', phang = m.hasAttribute('data-phang'); let xong = false, san = false;
  requestAnimationFrame(() => { const H = phang ? m.querySelector('canvas').clientHeight : m.clientHeight; if (phang) g.style.objectFit = 'contain'; const a = g.animate([{ left: px(r.left), top: px(r.top), width: px(r.width), height: px(r.height) }, { left: 0, top: 0, width: px(m.clientWidth), height: px(H) }], { duration: 520, easing: 'cubic-bezier(.3,.7,.1,1)', fill: 'both' }); a.finished.then(() => { xong = true; m.classList.remove('dang-bay'); het(); }, () => {}); });
  const het = () => { if (xong && san) g.animate({ opacity: [1, 0] }, { duration: 380, fill: 'both' }).finished.then(() => g.remove(), () => {}); }; m.addEventListener('close', () => { g.remove(); m.classList.remove('dang-bay'); }, { once: true });
  return () => { san = true; het(); };
}
const CO_3D = ['nexus', 'novelis'];                                  // dự án có trang mô hình <id>.html
let xem = null, N = null, I = 0, vua = null, ve0 = null;
function mo(id, i = 0, anh) {
  N = nhom(id); if (!N) return; const m = $('xem'); if (!m.open) { ve0 = document.activeElement; m.showModal(); } xem ??= Object.assign(new SanKhau($('san-xem')), { vuot: d => den(I + d) }); window.__xem = xem;
  m.toggleAttribute('data-phang', !!N.trang); $('x-vua').hidden = !!N.trang; $('x-3d').hidden = !CO_3D.includes(id); $('x-3d').dataset.nv = id; $('x-ten').textContent = N.loai === 'du-an' ? `${N.ten}, ${N.noi}` : N.ten; $('x-ke').open = false; $('x-ke').querySelector('summary').textContent = N.loai === 'du-an' ? 'Về dự án' : 'Về bộ này'; $('x-ke').querySelector('p').textContent = N.ke;
  $('x-dai').innerHTML = N.anh.map((a, j) => `<button data-j="${j}" aria-label="${a[1]}">${nho(N, a)}</button>`).join(''); vua = null; const bay = phong(m, anh); capSan(); den(i)?.finally(bay); $('x-tiep').focus({ preventScroll: true });
  if (location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id);
}
const keTiep = () => { const l = NHOM.filter(n => n.loai === N.loai); return l[(l.indexOf(N) + 1) % l.length]; };
function den(i) {
  if (i >= N.anh.length) return mo(keTiep().id); if (i < 0) i = 0; I = i; const n0 = N, a = N.anh[i], cuoi = i === N.anh.length - 1, doc = a[3] < 1.1 && !NHO.matches, v = N.trang ? true : vua ?? doc;
  $('x-anh').textContent = `${a[1]}${a[2] ? ', ' + gioChu(a[2]) : ''}`; $('x-tiep').textContent = !cuoi ? (N.trang ? 'Trang tiếp' : 'Ảnh tiếp') : 'Sang ' + keTiep().ten; $('x-vua').setAttribute('aria-pressed', v); $('x-vua').textContent = v ? 'Phóng đầy màn' : 'Xem trọn ảnh'; $('san-xem').setAttribute('aria-label', a[1]);
  [...$('x-dai').children].forEach((b, j) => b.setAttribute('aria-current', j === i)); const b = $('x-dai').children[i]; $('x-dai').scrollTo({ left: b.offsetLeft - $('x-dai').clientWidth / 2 + b.offsetWidth / 2, behavior: it ? 'auto' : 'smooth' });
  if (N.trang) $('xem').style.setProperty('--duoi', document.querySelector('.x-duoi').offsetHeight + 'px');
  return xem.mo(tep(N, a), { vua: v }).then(() => { if (!cuoi && xem.gl && n0 === N) xem.tai(tep(N, N.anh[i + 1])).catch(() => {}); }, () => { $('x-anh').textContent = 'Chưa tải được ảnh này, thử ảnh khác hoặc mở lại.'; });
}
$('x-tiep').onclick = () => den(I + 1); $('x-dai').onclick = e => { const b = e.target.closest('button'); if (b) den(+b.dataset.j); }; $('x-vua').onclick = () => { vua = $('x-vua').getAttribute('aria-pressed') !== 'true'; den(I); };
$('x-dong').onclick = () => $('xem').close(); $('xem').addEventListener('close', () => { capSan(); nghi = performance.now() + 800; if (nhom(location.hash.slice(1))) history.replaceState(null, '', location.pathname + location.search); ve0?.focus?.({ preventScroll: true }); });
$('xem').addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); den(I + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); den(I - 1); } });
new ResizeObserver(() => { if (N?.trang) $('xem').style.setProperty('--duoi', document.querySelector('.x-duoi').offsetHeight + 'px'); }).observe(document.querySelector('.x-duoi'));

// ---------- khung mô hình 3D
function moKhung(tep, ten, anh) {
  const f = document.createElement('iframe'), bay = phong($('ch'), anh); f.src = tep; f.title = ten; f.allow = 'fullscreen'; f.name = 'trong'; f.onload = () => { f.classList.add('co'); bay(); }; $('ch').prepend(f); if (!$('ch').open) $('ch').showModal(); capSan();
}
$('ch-dong').onclick = () => $('ch').close(); $('ch').addEventListener('close', () => { $('ch').querySelector('iframe')?.remove(); capSan(); });

// ---------- ảnh bìa tự đổi: mỗi lúc một ô trong tầm nhìn, lần lượt
if (!it && !navigator.connection?.saveData) {
  const thayO = new Set(), mat = new IntersectionObserver(es => es.forEach(e => thayO[e.isIntersecting ? 'add' : 'delete'](e.target)), { threshold: .6 }); let luot = 0, ban = false;
  document.querySelectorAll('.o[data-n]').forEach(e => { const n = nhom(e.dataset.n), l = n.anh.filter(a => a[0] !== n.bia && a[3] >= 1.2); e.ds = [null, ...l.slice(0, 3)]; e.vt = 0; if (e.ds.length > 1) mat.observe(e); });
  setInterval(async () => {
    if (ban || !thayO.size || document.hidden || $('xem').open || $('ch').open) return; ban = true;
    const l = [...document.querySelectorAll('.o[data-n]')].filter(e => thayO.has(e)), e = l[luot++ % l.length], n = nhom(e.dataset.n), k = e.querySelector('i'); e.vt = (e.vt + 1) % e.ds.length; const a = e.ds[e.vt], cu = k.querySelector('.moi');
    try { if (a) { const g = new Image(); g.alt = ''; g.className = 'moi'; g.src = !n.trang && k.clientWidth <= 260 ? `anh/${a[0]}-n.webp` : tep(n, a).src; await g.decode(); k.append(g); g.getBoundingClientRect(); g.classList.add('co'); setTimeout(() => cu?.remove(), 1300); } else if (cu) { cu.classList.remove('co'); setTimeout(() => cu.remove(), 1300); } } catch {} ban = false;
  }, 1500);
}

// ---------- mục đang xem trên thanh đầu trang
{ const l = [...document.querySelectorAll('#dau nav a')], dau = $('dau');
  new IntersectionObserver(e => dau.classList.toggle('dac', !e[0].isIntersecting), { rootMargin: '-72px 0px 0px' }).observe($('mo'));
  const o = new IntersectionObserver(es => es.forEach(e => { const a = l.find(a => a.hash === '#' + e.target.id); if (!a) return; if (e.isIntersecting) { a.setAttribute('aria-current', 'true'); const n = a.parentNode; n.scrollTo({ left: a.offsetLeft - n.clientWidth / 2 + a.offsetWidth / 2, behavior: it ? 'auto' : 'smooth' }); } else a.removeAttribute('aria-current'); }), { rootMargin: '-40% 0px -59%' }); document.querySelectorAll('main>section').forEach(s => o.observe(s)); }

datChay(chay); datGio(gio); requestAnimationFrame(vong); const theoHash = () => { const h = location.hash.slice(1); if (nhom(h) && !($('xem').open && N?.id === h)) mo(h); }; addEventListener('hashchange', theoHash); theoHash(); window.__san = san; window.__datGio = g => { datChay(false); datGio(g); };
