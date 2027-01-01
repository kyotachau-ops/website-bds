// Trang mô hình 3D dùng chung: ảnh gốc trùng khít mô hình, kéo vạch để so, bay giữa các góc.
import { dungCanh } from './canh-3d.js';
export function moTrang(DU) {
const $ = i => document.getElementById(i), B = document.body, it = matchMedia('(prefers-reduced-motion:reduce)').matches, goc = $('goc'), so = $('so');
const CHANG = DU.CHANG; // nút lớn luôn mở chặng kế tiếp
let c, hoat = 0;
const gio = g => { const p = Math.round(g * 60); $('gio-so').value = `${p / 60 | 0}:${String(p % 60).padStart(2, '0')}`; $('gio-keo').value = g; };
function vach() { if (!c) return; const k = c.khung(), v = +so.value / 100, a = Math.max(0, k.x), b = Math.min(innerWidth, k.x + k.w), x = a + (b - a) * v; goc.classList.toggle('mem', k.x > 4); Object.assign(goc.style, { left: k.x + 'px', width: k.w + 'px' }); B.style.setProperty('--x', (x - k.x) / k.w * 100 + '%'); B.style.setProperty('--vx', x + 'px'); Object.assign(so.style, { left: a - 36 + 'px', width: b - a + 72 + 'px' }); }
function truot(tu, den, ms) { cancelAnimationFrame(hoat); if (it) { so.value = den; return vach(); } const t0 = performance.now(), f = n => { const u = Math.min(1, (n - t0) / ms), e = 1 - (1 - u) ** 3; so.value = tu + (den - tu) * e; vach(); if (u < 1) hoat = requestAnimationFrame(f); }; hoat = requestAnimationFrame(f); }
function ve() { const s = c.s; B.dataset.che = s.che; const ch = CHANG[s.che === 'cho' ? s.cho : s.che]; $('di').textContent = ch[1]; $('di').dataset.toi = ch[0]; $('ten').textContent = s.che === 'anh' ? c.ANH[s.i].ten : s.che === 'cho' ? c.CHO[s.cho].ten : 'Kéo để xoay toà nhà'; document.querySelectorAll('#dai button').forEach((b, i) => b.setAttribute('aria-current', s.che === 'anh' && i === s.i)); }
function anh(i) { const a = c.ANH[i]; B.dataset.bay = 1; const im = new Image(); im.src = `anh/${a.id}.webp`; const nap = im.decode().catch(() => {}); c.toiAnh(i, () => nap.then(() => { if (c.s.che !== 'anh' || c.s.i !== i) return; goc.src = im.src; goc.alt = 'Phối cảnh: ' + a.ten; so.value = 0; vach(); delete B.dataset.bay; truot(0, 50, 1300); })); ve(); }
function cho(k) { delete B.dataset.bay; c.toiCho(k); ve(); }
$('ve').onclick = () => { const o = $('ghi').hidden; $('ghi').hidden = !o; $('ve').setAttribute('aria-expanded', o); };
so.oninput = () => { cancelAnimationFrame(hoat); vach(); };
$('gio-keo').oninput = e => { c?.datGio(+e.target.value); };
$('di').onclick = e => { if (!c || !B.dataset.san) return; const t = e.currentTarget.dataset.toi; isNaN(t) ? cho(t) : anh(+t); };

try {
  c = dungCanh($('canh'), DU, { gio, che: () => { delete B.dataset.bay; ve(); }, co: () => vach() }); window.__nv = c; window.__toi = { anh, cho };
  c.ANH.forEach((a, i) => { const b = document.createElement('button'); b.innerHTML = `<img src="anh/${a.id}-n.webp" alt="${a.ten}" style="--ti:${Math.max(1, a.ti)}">`; b.onclick = () => B.dataset.san && anh(i); $('dai').append(b); }); ve(); vach();
  c.xong.then(() => { $('tai').hidden = true; B.dataset.san = 1; truot(100, 50, 1900); }, loi);
  const cv = $('canh'), tay = new Map(); let kc = 0;
  cv.addEventListener('pointerdown', e => { if (!B.dataset.san) return; tay.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); $('ghi').hidden = true; $('ve').setAttribute('aria-expanded', false); });
  cv.addEventListener('pointermove', e => { const t = tay.get(e.pointerId); if (!t) return; const dx = e.clientX - t[0], dy = e.clientY - t[1]; if (tay.size === 1) { if (c.s.che === 'anh' && Math.hypot(dx, dy) < 6) return; c.keo(dx, dy); } t[0] = e.clientX; t[1] = e.clientY; if (tay.size === 2) { const [a, b] = [...tay.values()], k = Math.hypot(a[0] - b[0], a[1] - b[1]); if (kc) c.phong(kc / k); kc = k; } });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { tay.delete(e.pointerId); kc = 0; });
  cv.addEventListener('wheel', e => { e.preventDefault(); if (B.dataset.san) c.phong(Math.exp(e.deltaY * .0011)); }, { passive: false });
  cv.addEventListener('keydown', e => { const k = { ArrowLeft: [-40, 0], ArrowRight: [40, 0], ArrowUp: [0, 30], ArrowDown: [0, -30] }[e.key]; if (k && B.dataset.san) { e.preventDefault(); c.keo(...k); } });
} catch (e) { loi(e); }
function loi(e) { console.warn(e); $('tai').textContent = 'Máy này chưa mở được 3D. Bạn vẫn xem được phối cảnh gốc.'; $('duoi').hidden = true; }
}
