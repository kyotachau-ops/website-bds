import * as THREE from 'three';
import { taoXem } from './xem.js';
import { GIO, TOAN_CANH, DIEM, DIA, MAT_BANG, LIEN_HE } from './tour.js';
import { DU_AN, HUONG, CAN, timCan } from './du-an.js';
const $ = i => document.getElementById(i), X = taoXem($('canh')), S = X.s, B = document.body, tim = id => DIEM.find(d => d.id === id), MAU_CAN = '1801';
const st = { che: 'mo', tang: 18, k: 0, phong: null, tu: 0 }, cho = ms => new Promise(r => setTimeout(r, ms));
let nut = []; // các nút dán vào ảnh: { e, v: vị trí 3D | goc: [ngang, dọc] }

// ---- toà nhà: khối trong suốt đặt trùng toà nhà trong ảnh để bấm và tô căn ----
const NUA = 10.6, cao = t => DU_AN.tangCaoDauTien + (t - 1) * DU_AN.caoTang, khoi = new THREE.BoxGeometry(12.9, 3.2, 10.4).translate(5.95, 1.45, -3.2);
const maTran = (t, k) => new THREE.Matrix4().makeRotationY(k * Math.PI / 2).multiply(new THREE.Matrix4().makeTranslation(NUA - 11.8, cao(t), NUA - .2));
const o = (mau, mo) => { const g = new THREE.Group(); g.add(new THREE.Mesh(khoi, new THREE.MeshBasicMaterial({ color: mau, transparent: true, opacity: mo, depthWrite: false })), new THREE.LineSegments(new THREE.EdgesGeometry(khoi), new THREE.LineBasicMaterial({ color: '#fff' }))); g.matrixAutoUpdate = false; X.phu.add(g); return g; };
const dai = [0, 1, 2, 3].map(() => o('#fff', .16)), dang = o('#f2b632', .72); dai.forEach(g => g.children[1].visible = false);
const bia = new THREE.InstancedMesh(khoi, new THREE.MeshBasicMaterial(), 96); CAN.forEach((c, i) => bia.setMatrixAt(i, maTran(c.tang, c.k))); bia.updateMatrixWorld(); bia.computeBoundingSphere();
const tia = new THREE.Raycaster();
function toCan() { dai.forEach((g, k) => { g.matrix.copy(maTran(st.tang, k)); g.matrixWorldNeedsUpdate = true; }); dang.matrix.copy(maTran(st.tang, st.k)); dang.matrixWorldNeedsUpdate = true; X.ve(); }

// ---- khung giao diện ----
const HINH = { sang: '<path d="M2 19h20M6 19a6 6 0 0 1 12 0M12 5v4M4.5 10l2 1.6M19.500 10l-2 1.600"/>', trua: '<circle cx="12" cy="12" r="4.600"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600 19 19M5 19l1.400-1.400M17.600 6.400 19 5"/>', chieu: '<path d="M2 16h20M6 16a6 6 0 0 1 12 0M7 20h10M12 3v4m-2.500-1.800L12 7.500l2.500-2.300"/>', toi: '<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4 7 7 0 0 0 20 14.500z"/>' };
$('gio').innerHTML = GIO.map(g => `<button data-g="${g.id}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true">${HINH[g.id]}</svg>${g.ten}</button>`).join('');
$('goc').innerHTML = HUONG.map((h, k) => `<button data-k="${k}">${h.ten}</button>`).join('');
const pt = (x, z) => `left:${(x - MAT_BANG[0]) / MAT_BANG[2] * 100}%;top:${(z - MAT_BANG[1]) / MAT_BANG[3] * 100}%`;
$('cham').innerHTML = DIEM.map(d => `<button data-d="${d.id}" aria-label="${d.ten}" style="${pt(d.p[0], d.p[2])}"></button>`).join('');
const veGio = () => $('gio').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === S.gio));
function che(c) { st.che = B.dataset.che = c; $('dau-trang').hidden = c !== 'cao' && c !== 'mo'; $('the-can').hidden = c !== 'chon'; $('trong').hidden = $('ban-do').hidden = c !== 'phong'; $('thu').hidden = c !== 'thu'; $('gio').hidden = c === 'thu'; X.phu.visible = c === 'chon'; X.ve(); }
let henBao; function bao(t, ms = 4200) { $('bao').textContent = t; $('bao').hidden = !t; clearTimeout(henBao); if (t && ms) henBao = setTimeout(() => $('bao').hidden = true, ms); }
let henTai; X.nghe.tai = b => { clearTimeout(henTai); B.toggleAttribute('data-tai', false); if (b) henTai = setTimeout(() => B.toggleAttribute('data-tai', true), 500); };
const loi = e => { console.warn(e); bao('Không tải được ảnh. Kiểm tra mạng rồi bấm lại.'); };

function nutCao() { $('nut').innerHTML = DIA.map(d => `<span class="dia"><b>${d[0]}</b>${d[1]}</span>`).join('') + '<button class="nha">Toà Vạt Nắng</button>'; const e = [...$('nut').children]; nut = DIA.map((d, i) => ({ e: e[i], v: d[2], dia: 1 })); nut.push({ e: e.at(-1), v: [6, 58, 6], nha: 1 }); e.at(-1).onclick = moChon; X.ve(); }
function nutPhong(d) { $('nut').innerHTML = d.toi.map(t => { const q = tim(t.den || t); return `<button class="di" data-d="${q.id}"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 14 7-7 7 7"/></svg></i>${q.ten}</button>`; }).join(''); const e = [...$('nut').children]; nut = d.toi.map((t, i) => { if (t.goc) return { e: e[i], goc: t.goc }; const q = tim(t), dx = q.p[0] - d.p[0], dz = q.p[2] - d.p[2], l = Math.hypot(dx, dz), k = Math.min(1, 2.9 / l); return { e: e[i], v: [d.p[0] + dx * k, .25, d.p[2] + dz * k] }; }); X.ve(); }
const NON = $('non');
let ne = []; const doNe = () => { ne = [$('tiep'), $('tu-di'), $('phong-ten'), $('ban-do')].map(e => e.getBoundingClientRect()).filter(r => r.width).sort((a, b) => b.top - a.top); }; addEventListener('resize', () => { doNe(); X.ve(); });
X.nghe.khung = () => {
  const w = innerWidth, h = innerHeight, hop = [];
  for (const n of nut) { const q = n.v ? X.chieu(n.v) : X.chieuHuong(...n.goc); let hien = q.truoc && !S.dang && S.D < .01;
    if (n.dia) { const hw = n.e.offsetWidth / 2, eh = n.e.offsetHeight, x = Math.min(w - hw - 8, Math.max(hw + 8, q.x)); q.y = Math.max(q.y, 100 + eh); let y = q.y - eh - 24; hien = hien && st.che === 'cao' && q.x > 0 && q.x < w && y > 74 && q.y < h * .72; if (hien) { while (hop.some(p => Math.abs(p[0] - x) < p[2] + hw + 6 && Math.abs(p[1] - y) < eh + 6)) y -= 6; hien = y > 66; hop.push([x, y, hw]); } n.e.style.transform = `translate(${x - hw}px,${y}px)`; n.e.style.setProperty('--day', q.y - y - eh + 'px'); n.e.style.setProperty('--lech', q.x - x + 'px'); }
    else if (n.nha) { const x = q.x - n.e.offsetWidth - 44 * Math.min(1.6, 74 / S.fov); hien = hien && st.che === 'cao' && x > 8 && q.x < w; n.e.style.transform = `translate(${x}px,${q.y - 24}px)`; n.e.style.setProperty('--dai', q.x - x - n.e.offsetWidth + 6 + 'px'); }
    else { let y = Math.min(q.y, h - 150); // nút phòng né chữ, nút lệnh và mặt bằng: nhích lên trên, xa quá thì ẩn
      for (const r of ne) if (q.x + 48 > r.left && q.x - 48 < r.right && y + 62 > r.top && y - 38 < r.bottom) y = r.top - 62;
      if (Math.min(q.y, h - 150) - y > 130 || q.x < 44 || q.x > w - 44) hien = false; n.e.style.transform = `translate(${q.x}px,${y}px)`; }
    n.e.style.visibility = hien ? '' : 'hidden'; }
  if (st.che === 'phong') { const p = X.s.dang ? X.cam.position : { x: tim(st.phong).p[0], z: tim(st.phong).p[2] }, a = S.yaw * Math.PI / 180, f = Math.min(1.1, S.fov * innerWidth / innerHeight * Math.PI / 360), q = u => `${p.x + Math.sin(u) * 2.7} ${p.z - Math.cos(u) * 2.7}`; NON.setAttribute('d', `M${p.x} ${p.z}L${q(a - f)}A2.7 2.7 0 0 1 ${q(a + f)}Z`); }
};

// ---- chọn căn ----
const gia = n => (n / 1000).toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' tỷ';
function veCan() { const c = timCan(st.tang, st.k), h = HUONG[st.k], mau = c.ma === MAU_CAN; $('can-ma').textContent = 'Căn ' + c.ma; const g = $('can-gia'); g.textContent = c.daBan ? 'Đã bán' : gia(c.gia); g.toggleAttribute('data-ban', c.daBan); $('can-mo').textContent = `${DU_AN.dienTich} m², ${DU_AN.phongNgu} phòng ngủ. Nhìn ra ${h.view[0].toLowerCase() === 'k' ? 'khu' + h.view.slice(3) : h.view[0] === 'S' ? 'sông' + h.view.slice(4) : h.view}.`; $('tang').value = st.tang; $('tang-so').textContent = st.tang;
  $('goc').querySelectorAll('button').forEach((b, k) => { b.setAttribute('aria-pressed', k === st.k); b.toggleAttribute('data-ban', timCan(st.tang, k).daBan); }); $('can-vao').textContent = mau ? 'Vào căn 1801' : 'Vào nhà mẫu 1801'; toCan(); }
const huongNha = () => X.huong([-X.TC[0], 47 - X.TC[1], -X.TC[2]]); X.TC = TOAN_CANH.p;
function gocNha() { const [y, p] = huongNha(), hep = innerWidth < 761; return hep ? [y, p - 11, 58] : [y - 13, p, 42]; }
async function moChon() { if (st.che !== 'cao') return; ngung(); che('chon'); $('nut').innerHTML = ''; nut = []; veCan(); X.tuQuay(false); await X.nhin(...gocNha(), 1500); }
function dongChon() { che('cao'); nutCao(); X.nhin(...TOAN_CANH.nhin, X.fovChuan(), 1200); }
X.nghe.cham = (x, y) => { if (st.che !== 'cao' && st.che !== 'chon') return; tia.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), X.cam); const h = tia.intersectObject(bia)[0]; if (!h) return; const c = CAN[h.instanceId]; st.tang = c.tang; st.k = c.k; if (st.che === 'cao') moChon(); else veCan(); };

// ---- trong nhà ----
const TUYEN = ['khach', 'hien', 'bep', 'sanh', 'ngu1', 'ngu2', 'tam'], sauDo = id => TUYEN[(TUYEN.indexOf(id) + 1) % TUYEN.length];
function vePhong(id) { const d = tim(id); st.phong = id; $('phong-ten').textContent = d.ten + (d.dt ? ', ' + d.dt : ''); $('tiep').textContent = sauDo(id) === 'hien' ? 'Ra hiên' : 'Sang ' + tim(sauDo(id)).ten.toLowerCase(); $('cham').querySelectorAll('button').forEach(b => b.setAttribute('aria-current', b.dataset.d === id)); doNe(); nutPhong(d); ghi('#' + id); }
const ghi = h => { try { if (location.hash !== h) history.replaceState(null, '', h); } catch { } };
const khung = b => B.toggleAttribute('data-di', b);
async function vaoNha(id = 'khach') {
  if (S.dang) return; const d = tim(id), v = maTran(18, 0), t = new THREE.Vector3(7.6, 1.6, 0).applyMatrix4(v), P = X.TC; X.tuQuay(false); khung(true);
  try { X.truoc([d, ...d.toi.map(tim)]);
    if (S.id === 'cao') { X.phu.visible = false; const [y, p] = X.huong([t.x - P[0], t.y - P[1], t.z - P[2]]); await X.nhin(y, p, 13, X.giam ? 1 : 1500); }
    X.cam.position.set(...d.p); S.fov = X.fovChuan() + (X.giam ? 0 : 24); await X.dat(d, { ms: 260 }); che('phong'); vePhong(id); khung(false); X.nhin(d.nhin[0], d.nhin[1], X.fovChuan(), 1300); keTiep(d);
  } catch (e) { loi(e); khung(false); veCao(); } }
const keTiep = d => X.truoc([...d.toi.map(t => tim(t.den || t)), tim(sauDo(d.id))]);
async function di(id) { if (S.dang || st.phong === id) return; if (st.che !== 'phong') return vaoNha(id); const a = tim(st.phong), b = tim(id); khung(true); $('nut').innerHTML = ''; nut = [];
  const noi = duong(a.id, id); try { for (let i = 1; i < noi.length; i++) { const x = tim(noi[i - 1]), y = tim(noi[i]), q = tim(noi[i + 1]); await X.di(x, y, q ? { nhin: [Math.atan2(q.p[0] - y.p[0], -(q.p[2] - y.p[2])) * 57.2958, -6] } : {}); st.phong = y.id; } vePhong(id); keTiep(b); } catch (e) { loi(e); vePhong(st.phong); } khung(false); }
function duong(a, b) { const q = [[a]], da = new Set([a]); while (q.length) { const p = q.shift(), c = p.at(-1); if (c === b) return p; for (const t of tim(c).toi) { const n = t.den || t; if (!da.has(n)) { da.add(n); q.push([...p, n]); } } } return [a, b]; }
async function veCao() { ngung(); if (S.dang) return; khung(true); try { X.cam.position.set(...TOAN_CANH.p); S.fov = X.giam ? X.fovChuan() : 100; await X.dat(TOAN_CANH, { ms: 300 }); che('cao'); nutCao(); ghi('#toan-canh'); khung(false); X.nhin(...TOAN_CANH.nhin, X.fovChuan(), 1200); } catch (e) { loi(e); khung(false); } }

// tự đi: dừng ở mỗi phòng, xoay nhẹ, rồi sang phòng kế
const ngung = () => { st.tu++; $('tu-di').setAttribute('aria-pressed', false); $('tu-di').textContent = 'Tự đi xem'; X.tuQuay(false); };
async function tuDi() { const v = ++st.tu; $('tu-di').setAttribute('aria-pressed', true); $('tu-di').textContent = 'Dừng lại'; while (v === st.tu) { X.tuQuay(true); await cho(5200); if (v !== st.tu) return; X.tuQuay(false); await di(sauDo(st.phong)); await cho(300); } }

// ---- gắn nút ----
$('chon').onclick = moChon; $('vao-ngay').onclick = () => { ngung(); st.tang = 18; st.k = 0; vaoNha(); }; $('can-vao').onclick = () => vaoNha(); $('can-dong').onclick = dongChon;
$('tang').oninput = e => { st.tang = +e.target.value; veCan(); }; $('goc').onclick = e => { const b = e.target.closest('button'); if (b) { st.k = +b.dataset.k; veCan(); } };
$('gio').onclick = e => { const b = e.target.closest('button'); if (!b || S.dang) return; const d = st.phong && st.che === 'phong' ? tim(st.phong) : TOAN_CANH; X.gio(d, b.dataset.g).catch(loi); veGio(); if (st.che === 'phong') keTiep(d); };
$('nut').onclick = e => { const b = e.target.closest('[data-d]'); if (b) { ngung(); di(b.dataset.d); } }; $('cham').onclick = $('nut').onclick;
$('tiep').onclick = () => { ngung(); di(sauDo(st.phong)); }; $('tu-di').onclick = () => $('tu-di').getAttribute('aria-pressed') === 'true' ? ngung() : tuDi(); $('canh').addEventListener('pointerdown', () => { if ($('tu-di').getAttribute('aria-pressed') === 'true') ngung(); });
$('logo').onclick = e => { e.preventDefault(); if (st.che === 'chon') dongChon(); else if (st.che !== 'cao') veCao(); };
if (document.fullscreenEnabled) { $('day').hidden = false; $('day').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => bao('Trình duyệt này không cho mở toàn màn hình.')); }

// ---- thử ảnh 360 của người xem: ảnh chỉ mở trong máy họ ----
$('thu-mo').onclick = $('thu-khac').onclick = () => $('tep-anh').click(); $('thu-ve').onclick = veCao;
async function moThu(f) { if (!f || S.dang) return; ngung(); bao('Đang mở ảnh…', 0); try { await X.thu(f); $('nut').innerHTML = ''; nut = []; che('thu'); bao(''); X.tuQuay(true); } catch (e) { bao(e.message === 'ti-le' ? 'Ảnh 360 cần rộng gấp đôi cao, ví dụ 8000 × 4000. Hãy chọn ảnh khác.' : 'Không đọc được ảnh này. Hãy dùng ảnh JPG hoặc PNG.', 6000); } }
$('tep-anh').onchange = e => { moThu(e.target.files[0]); e.target.value = ''; };
addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); moThu(e.dataTransfer?.files[0]); });

// ---- hẹn xem nhà ----
const canHen = () => st.che === 'chon' || st.che === 'phong' ? timCan(st.tang, st.k) : null;
$('hen-mo').onclick = () => { const c = canHen(); $('hen-can').textContent = c ? `Căn ${c.ma}, tầng ${c.tang}, hướng ${HUONG[c.k].ten}.` : 'Nhà mẫu 1801.'; $('don').hidden = false; $('tin').hidden = true; const n = new Date(), x = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; $('ngay').min = x(n); if (!$('ngay').value) { n.setDate(n.getDate() + 1); $('ngay').value = x(n); } $('hen').showModal(); };
$('hen-dong').onclick = () => $('hen').close(); $('hen').onclick = e => { if (e.target === $('hen')) $('hen').close(); };
$('don').addEventListener('input', () => { $('loi').textContent = ''; });
$('don').onsubmit = e => { e.preventDefault(); const t = $('ho-ten').value.trim(), s = $('dt').value.replace(/[^\d+]/g, ''); if (!t) { $('loi').textContent = 'Nhập tên để bên bán biết gọi ai.'; $('ho-ten').focus(); return; } if (!/^(\+84|0)\d{9}$/.test(s)) { $('loi').textContent = 'Số điện thoại cần đủ 10 số, bắt đầu bằng 0.'; $('dt').focus(); return; } $('loi').textContent = ''; const [y, m, d] = $('ngay').value.split('-'); $('tin-chu').textContent = `Chào Vạt Nắng, tôi là ${t}, số ${s}. Tôi muốn xem ${$('hen-can').textContent.replace(/\.$/, '').replace(/^./, c => c.toLowerCase())}${d ? ` vào ngày ${+d}/${+m}/${y}` : ''}.`; $('don').hidden = true; $('tin').hidden = false; if (LIEN_HE.zalo) { $('zalo').hidden = false; $('zalo').href = LIEN_HE.zalo; } };
$('chep').onclick = async () => { try { await navigator.clipboard.writeText($('tin-chu').textContent); $('chep').textContent = 'Đã chép'; } catch { getSelection().selectAllChildren($('tin-chu')); $('chep').textContent = 'Đã bôi đen, bấm giữ để chép'; } setTimeout(() => $('chep').textContent = 'Chép tin nhắn', 2500); };

// ---- mở đầu: cả khu thu lại thành một hành tinh nhỏ rồi mở ra ----
(async () => {
  const muon = location.hash.slice(1); veGio(); che('mo'); X.cam.position.set(...TOAN_CANH.p);
  try {
    if (tim(muon)) { st.tang = 18; await vaoNha(muon); return; }
    await X.dat(TOAN_CANH); const [y, p] = TOAN_CANH.nhin, f = X.fovChuan();
    if (!X.giam) { S.D = 1; S.fov = innerWidth < innerHeight ? 140 : 122; S.pitch = -89.9; S.yaw = y - 150; X.ve(); await cho(900); const f0 = S.fov; S.dang = true; await X.dong(3200, t => { S.D = 1 - X.tron(Math.min(1, t * 1.15)); S.fov = f0 + (f - f0) * t; S.pitch = -89.9 + (p + 89.9) * t; S.yaw = y - 150 * (1 - t); }); S.dang = false; S.D = 0; } else S.fov = f;
    che('cao'); nutCao(); X.truoc([tim('khach'), tim('hien')]);
  } catch (e) { S.dang = false; loi(e); che('cao'); }
})();
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (tim(h)) di(h); else if (h === 'toan-canh' && st.che !== 'cao') veCao(); });
window.__x = { X, st, di, vaoNha, veCao, moChon };
fetch('nguon.json').then(r => r.json()).then(d => { $('nguon').append('Mẫu 3D khu tiện ích (CC BY 4.0): '); d.forEach((n, i) => { const a = document.createElement('a'); a.href = n.u; a.rel = 'noopener'; a.textContent = n.t; $('nguon').append(i ? ', ' : '', a); }); $('nguon').append('.'); }).catch(() => { });
