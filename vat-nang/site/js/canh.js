// Điều khiển cảnh: giờ trong ngày, máy quay, chọn tầng, bước vào nhà.
import * as THREE from 'three';
import { mauTroi, uTroi, vomTroi } from './troi.js';
import { thanhPho, toaNha, maTranCan, caoSan, uDen, NUA } from './thanh-pho.js';
import { napCanHo, uCan } from './can-ho.js';
import { matTroi, huongNang, vaoCan } from './nang.js';
import { DU_AN } from './du-an.js';
import { hauKy, bongXa } from './hau-ky.js';
import { xeChay } from './xe.js';
import { khuTienIch, TIEN, uTime, uTrong } from './tien-ich.js';
const mem = THREE.MathUtils, V = (x, y, z) => new THREE.Vector3(x, y, z);
// Điểm đứng trong căn (hệ căn: x ngang, y cao, z âm là vào trong) và hướng nhìn
export const DIEM = {
  sanh:  { ten: 'Cửa vào', p: [5.55, 1.55, -6.6], n: [8.0, 1.2, -2.6] },
  khach: { ten: 'Phòng khách', p: [9.9, 1.5, -3.75], n: [7.1, .95, -.9] },
  bep:   { ten: 'Bếp và bàn ăn', p: [6.85, 1.55, -3.5], n: [9.9, 1.0, -6.7] },
  ngu1:  { ten: 'Phòng ngủ 1', p: [5.45, 1.5, -3.55], n: [3.6, .85, -1.3] },
  ngu2:  { ten: 'Phòng ngủ 2', p: [1.95, 1.5, -.35], n: [.75, .85, -2.9] },
  tam:   { ten: 'Phòng tắm', p: [1.95, 1.5, -5.75], n: [1.35, 1.05, -7.7] },
  hien:  { ten: 'Hiên nhà', p: [6.75, 1.6, .42], n: [10.6, .95, 3.3] },
};
const LOI = { sanh: 'h3', khach: 'k', bep: 'k', ngu1: 'h2', ngu2: 'h1', tam: 'h1', hien: 'ra' };       // cửa gần nhất
const NUT = { h1: [2.0, 1.55, -4.85], h2: [5.3, 1.55, -4.85], h3: [5.5, 1.55, -5.6], k: [6.9, 1.55, -4.7], ra: [8.2, 1.55, -.5] }, THU = ['h1', 'h2', 'h3', 'k', 'ra'];
const CUA = { ngu1: [5.33, 1.55, -4.0], ngu2: [2.22, 1.55, -4.0], tam: [1.68, 1.55, -5.6], hien: [8.2, 1.6, .3] };

export function dungCanh(canvas, on) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  const nho = matchMedia('(max-width:760px)').matches, it = matchMedia('(prefers-reduced-motion:reduce)').matches;
  r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, .12, 9500); scene.fog = new THREE.FogExp2('#cfe4ee', .0003);
  const vom = vomTroi(9000); vom.material.fragmentShader = vom.material.fragmentShader.replace('pow(y,.6)', '(.12+.88*pow(y,.6))').replace('c=uChan;', 'c=mix(uChan,uDinh,.12);'); vom.renderOrder = -1; scene.add(vom);
  const envScene = new THREE.Scene(), vom2 = vomTroi(50); envScene.add(vom2); const pm = new THREE.PMREMGenerator(r); let envRT;
  const nang = new THREE.DirectionalLight('#fff', 3); nang.castShadow = true; nang.shadow.mapSize.set(nho ? 2048 : 4096, nho ? 2048 : 4096); nang.shadow.bias = -.0004; nang.shadow.normalBias = .03; scene.add(nang, nang.target); const datXa = bongXa(scene, nho, r, () => moi()), hk = hauKy(r, nho);
  const trang = new THREE.DirectionalLight('#9db7ff', 0); trang.position.set(-200, 400, 260); scene.add(trang);
  const toa = toaNha(scene); const hien2 = () => { datXa.lai(); moi(); }, pho = Promise.all([thanhPho(scene, nho).then(hien2), khuTienIch(scene, nho).then(hien2), xeChay(scene, nho, uDen, cam).then(x => { api.xe = x; moi(); }, e => console.warn('Không có xe chạy:', e.message))]);
  let tXe = 0, truoc = 0, khungXe = 0, cham = 0, net = 1;
  // khung sáng quanh căn đang trỏ
  const hop = new THREE.Group(); { const g = new THREE.BoxGeometry(12.9, 3.2, 10.4).translate(5.95, 1.45, -3.2); hop.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#f2b632', transparent: true, opacity: .34, depthWrite: false }))); const e = new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: '#fff3c4' })); hop.add(e); } hop.matrixAutoUpdate = false; hop.visible = false; scene.add(hop);
  let can = null, cube, cubeCam;
  const s = { gio: 9, thang: new Date().getMonth() + 1, che: 'toa', tang: 18, k: 0, phong: null, az: nho ? 2.35 : 1.98, el: .19, kc: 224, tien: null, azT: .62, elT: .72, kcT: 178, yaw: 0, pitch: 0, fov: 34, lech: 0, cat: 99 };
  let ban = true, cDich = V(0, 40, 0), cur = { p: V(), n: V(), fov: 34, lech: 0 }, tw = null, henEnv = 0, W = 1, Hh = 1;
  const moi = () => { ban = true; };

  // ---- sáng theo giờ
  function datGio() {
    const m = matTroi(s.thang, s.gio), S = V(...huongNang(m)), c = mauTroi(m.cao); s.mt = m; s.mau = c;
    uTroi.uDinh.value.copy(c.dinh); uTroi.uChan.value.copy(c.chan); uTroi.uNang.value.copy(c.nang); uTroi.uS.value.copy(S); uTroi.uDem.value = c.dem; uTroi.uTroi.value = c.troi; uDen.value = c.dem;
    scene.fog.color.copy(c.chan).lerp(c.dinh, .12).multiplyScalar(mem.lerp(.95, .8, c.dem));
    nang.color.copy(c.nang); nang.intensity = c.manh; trang.intensity = c.dem * .9; toa.kinhDe.emissiveIntensity = c.dem * .8;
    const nha = s.che === 'nha' || s.che === 'phong', o = s.che === 'tien' && TIEN.find(t => t.id === s.tien); const tam = nha ? V(5.8, 1.2, -3.4).applyMatrix4(maTranCan(s.tang, s.k)) : o ? V(o.g[0], 1, o.g[1]) : V(0, 34, 6), R = nha ? 9.6 : o ? 32 : 105;
    datXa(S); nang.target.position.copy(tam); nang.position.copy(tam).addScaledVector(S.y < .02 ? V(S.x, .02, S.z).normalize() : S, nha ? 40 : 320); const q = nang.shadow.camera; q.left = q.bottom = -R; q.right = q.top = R; q.near = 1; q.far = nha ? 80 : 700; q.updateProjectionMatrix(); nang.shadow.bias = nha ? -.0003 : -.0006; nang.shadow.normalBias = nha ? .012 : o ? .04 : .2; nang.shadow.radius = nha ? 2.2 : 1.5;
    uTrong.value = o?.trong ? .55 : 0; r.shadowMap.needsUpdate = true;
    // sáng trong nhà
    const L = vaoCan([S.x, S.y, S.z], s.k), t = c.manh / Math.PI, f = Math.max(0, L[2]) * t * 2.1, h = Math.max(0, L[0]) * t * 2.1;
    uCan.bSky.value.copy(c.chan).lerp(c.dinh, .22).lerp(new THREE.Color('#fff'), .45).multiplyScalar(c.troi * 2.7 + .1); uCan.bLamp.value.set('#ffc489').multiplyScalar(Math.max(mem.smoothstep(-m.cao, -9, 3), { tam: 1.3, sanh: .4 }[s.phong] || 0));
    uCan.bNen.value.copy(uCan.bSky.value).multiplyScalar(s.che === 'nha' ? .16 : .012);
    uCan.bFront.value.copy(c.nang).lerp(new THREE.Color('#ffe2bd'), .3).multiplyScalar(f); uCan.bSide.value.copy(c.nang).lerp(new THREE.Color('#ffe2bd'), .3).multiplyScalar(h);
    if (can) { const den = mem.smoothstep(-m.cao, -9, 3); can.theo.glow.forEach(o => o.material.emissiveIntensity = .15 + den * 2.6); (can.theo.modern_ceiling_globe || []).forEach(o => o.material.emissiveIntensity = den * 2.2); can.theo.curtain.forEach(o => { o.material.emissive.copy(c.chan).lerp(new THREE.Color('#fff'), .5); o.material.emissiveIntensity = c.troi * .09 + (f + h) * .10; }); can.nap.color.set('#fbfaf6').multiplyScalar(mem.lerp(.95, .35, c.dem)); }
    phoi(); clearTimeout(henEnv); henEnv = setTimeout(envMoi, envRT ? 90 : 0); if (!envRT) envMoi(); moi(); on.gio?.(s);
  }
  const phoi = () => { r.toneMappingExposure = s.che === 'tien' && TIEN.find(t => t.id === s.tien)?.trong ? mem.lerp(1.3, 1.0, s.mau.dem) : s.che === 'toa' || s.che === 'tien' || s.phong === 'hien' ? mem.lerp(.92 + .3 * (1 - mem.smoothstep(s.mt.cao, 2, 16)), 1.75, s.mau.dem) : s.che === 'nha' ? mem.lerp(.8, 1.0, s.mau.dem) : mem.lerp(.98, 1.12, s.mau.dem); };
  function envMoi() {
    const old = envRT; envRT = pm.fromScene(envScene, 0, .1, 100); scene.environment = envRT.texture; scene.environmentIntensity = mem.lerp(.62, 1, s.mau.dem); old?.dispose();
    if (can && s.che === 'phong') { // phản chiếu lấy từ chính căn phòng
      const M = maTranCan(s.tang, s.k), d = DIEM[s.phong] || DIEM.khach; cubeCam.position.set(d.p[0], 1.4, d.p[2]).applyMatrix4(M); const e = r.toneMappingExposure; can.nhom.traverse(o => { if (o.material) o.material.envMap = null; }); cubeCam.update(r, scene); r.toneMappingExposure = e;
      const x = pm.fromCubemap(cube.texture); s.envCan?.dispose(); s.envCan = x; can.nhom.traverse(o => { if (o.material?.isMeshStandardMaterial) o.material.envMap = x.texture; });
    } moi();
  }
  // ---- máy quay
  const M4 = () => maTranCan(s.tang, s.k);
  function dich() { // vị trí máy quay mong muốn theo trạng thái
    const doc = W / Hh < .8;
    if (s.che === 'toa') { const y = doc ? 40 : 43, kc = s.kc * (doc ? 1.62 : 1) , ce = Math.cos(s.el); return { p: V(Math.sin(s.az) * ce * kc, Math.max(6, y - 6 + Math.sin(s.el) * kc), Math.cos(s.az) * ce * kc), n: V(0, y, 0), fov: 34, lech: doc ? 0 : -.17, doc: doc ? -.005 : .03 }; }
    if (s.che === 'nha') { const M = M4(), kc = (doc ? 45 : 25) * (s.kc2 || 1), a = s.az2, e = s.el2, c = V(5.9, .4, -3.2); return { p: V(c.x + Math.sin(a) * Math.cos(e) * kc, c.y + Math.sin(e) * kc, c.z + Math.cos(a) * Math.cos(e) * kc).applyMatrix4(M), n: c.applyMatrix4(M), fov: 34, lech: doc ? 0 : -.13, doc: doc ? .16 : .07 }; }
    if (s.che === 'tien' && !s.tien) { const kc = s.kcT * (doc ? 1.55 : 1), c = V(2, 0, 6), e = s.elT, a = s.azT; return { p: V(c.x + Math.sin(a) * Math.cos(e) * kc, Math.sin(e) * kc, c.z + Math.cos(a) * Math.cos(e) * kc), n: c, fov: 40, lech: doc ? 0 : -.14, doc: doc ? .1 : .055 }; }
    if (s.che === 'tien') { const d = TIEN.find(t => t.id === s.tien), p = V(...d.p), h = V(...d.n).sub(p), y0 = Math.atan2(h.x, h.z) + s.yaw, x0 = Math.atan2(h.y, Math.hypot(h.x, h.z)) + s.pitch; return { p, n: V(Math.sin(y0) * Math.cos(x0), Math.sin(x0), Math.cos(y0) * Math.cos(x0)).add(p), fov: doc ? 72 : 58, lech: 0, doc: .08 }; }
    const M = M4(), d = DIEM[s.phong], p = V(...d.p), h = V(...d.n).sub(p), y0 = Math.atan2(h.x, h.z) + s.yaw, x0 = Math.atan2(h.y, Math.hypot(h.x, h.z)) + s.pitch;
    return { p: p.clone().applyMatrix4(M), n: V(Math.sin(y0) * Math.cos(x0), Math.sin(x0), Math.cos(y0) * Math.cos(x0)).add(p).applyMatrix4(M), fov: doc ? 74 : s.phong === 'tam' ? 66 : 60, lech: 0, doc: .09 };
  }
  function ap(c) { cam.position.copy(c.p); cam.fov = c.fov; cam.near = s.che === 'toa' && !tw ? 3 : Math.hypot(c.p.x, c.p.z) > 95 ? 2 : .12; cam.lookAt(c.n); cam.aspect = W / Hh; cam.setViewOffset(W, Hh, W * c.lech, Hh * (c.doc || 0), W, Hh); cam.updateProjectionMatrix(); }
  const em = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  function bay(ms, duong, trong, xong) { // bay từ chỗ đang đứng tới đích
    const a = { ...cur, p: cur.p.clone(), n: cur.n.clone() }, b = dich(), t0 = performance.now(); if (it) ms = 1;
    const crv = duong?.length ? new THREE.CatmullRomCurve3([a.p, ...duong, b.p], false, 'centripetal') : null, da = a.n.clone().sub(a.p).normalize(), db = b.n.clone().sub(b.p).normalize();
    tw = now => { const u = mem.clamp((now - t0) / ms, 0, 1), e = em(u); const p = crv ? crv.getPointAt(e) : a.p.clone().lerp(b.p, e); let n;
      if (crv) { const di = crv.getTangentAt(Math.min(.999, e)); di.y *= .3; const w1 = mem.smoothstep(e, 0, .25), w2 = mem.smoothstep(e, .6, 1); n = da.clone().lerp(di, w1).lerp(db, w2).normalize().add(p); } else n = a.n.clone().lerp(b.n, e);
      cur = { p, n, fov: mem.lerp(a.fov, b.fov, e), lech: mem.lerp(a.lech, b.lech, e), doc: mem.lerp(a.doc || 0, b.doc || 0, e) }; ap(cur); trong?.(e, u); if (u >= 1) { tw = null; xong?.(); } };
    moi();
  }
  const dat = () => { if (!tw) { cur = dich(); ap(cur); moi(); } };
  // ---- chuyển cảnh
  function toi(k) { // từ phòng này sang phòng khác, đi theo cửa
    const a = s.phong, ds = []; if (a && a !== k) { if (CUA[a]) ds.push(CUA[a]); let i = THU.indexOf(LOI[a]), j = THU.indexOf(LOI[k]); const b = Math.sign(j - i) || 0; ds.push(NUT[THU[i]]); while (i !== j) { i += b; ds.push(NUT[THU[i]]); } if (CUA[k]) ds.push(CUA[k]); if (a === 'hien' && k === 'khach' || a === 'khach' && k === 'hien') ds.splice(0, ds.length, NUT.ra, CUA.hien); if (ds.length === 1 && (LOI[a] === LOI[k])) ds.length = 0; }
    s.phong = k; s.yaw = s.pitch = 0; const M = M4(); return ds.map(q => V(...q).applyMatrix4(M));
  }
  const api = {
    s, moi, r, pho, AZ: s.az, dangChay: () => tXe,
    async nap(tien) { can = await napCanHo(tien); can.nhom.matrixAutoUpdate = false; can.nhom.visible = false; scene.add(can.nhom); cube = new THREE.WebGLCubeRenderTarget(nho ? 128 : 256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); cubeCam = new THREE.CubeCamera(.1, 9500, cube); datGio(); r.compile(scene, cam); },
    gio(g) { s.gio = g; datGio(); }, thang(t) { s.thang = t; datGio(); },
    tro(tang, k) { if (tang) { hop.matrix.copy(maTranCan(tang, k)); hop.matrixWorldNeedsUpdate = true; } hop.visible = !!tang && s.che === 'toa'; moi(); },
    datCan(tang, k) { s.tang = tang; s.k = k; },
    moNha(tang, k) { // toà nhà tách tầng, hiện căn hộ cắt mái
      const cu = s.che; s.tang = tang; s.k = k; s.phong = null; s.az2 = .52; s.el2 = .92; s.kc2 = 1; s.che = 'nha'; hop.visible = false; can.nhom.matrix.copy(M4()); can.nhom.matrixWorldNeedsUpdate = true; can.nhom.visible = true; can.catMai(true); can.nap.visible = true; toa.loiCao(tang); datGio();
      if (cu === 'toa') { toa.mai.userData.y ??= toa.mai.position.y; bay(2600, null, (e, u) => { const b = Math.min(1, u * 1.5); toa.xep(tang, b); toa.mai.position.y = b * b * 160; toa.mai.visible = b < 1; }, () => toa.xep(tang)); } else { toa.xep(tang); toa.mai.visible = false; bay(1600); }
    },
    vaoPhong(k) { const cu = s.che; const d = toi(k); s.che = 'phong'; datGio();
      if (cu === 'nha') { let da = false; bay(2000, null, e => { if (!da && e > .72) { da = true; can.catMai(false); datXa.lai(); } }, () => { can.catMai(false); envMoi(); }); } else bay(d.length ? Math.min(4200, 1100 + d.length * 520) : 1300, d, null, envMoi); },
    veToa() { s.che = 'toa'; s.phong = s.tien = null; can && (can.nhom.visible = false); toa.xep(); toa.loiCao(99); toa.mai.visible = true; toa.mai.position.y = 0; datGio(); bay(1800); },
    veKhu(id = null) { // ghé một nơi trong khu tiện ích, hoặc nhìn toàn khu từ trên cao
      const cu = s.che, tu = s.tien; if (cu === 'nha' || cu === 'phong') { can.nhom.visible = false; toa.xep(); toa.loiCao(99); toa.mai.visible = true; toa.mai.position.y = 0; } hop.visible = false;
      s.che = 'tien'; s.tien = id; s.phong = null; s.yaw = s.pitch = 0; datGio(); const b = dich(), a = cur.p, d = a.distanceTo(b.p), cao = id && tu ? V((a.x + b.p.x) / 2, Math.max(9, d * .24), (a.z + b.p.z) / 2) : null;
      if (cao && Math.hypot(cao.x, cao.z) < 24) { const h = Math.atan2(cao.x, cao.z || .01); cao.x = Math.sin(h) * 27; cao.z = Math.cos(h) * 27; } bay(id ? 2300 : 2000, cao ? [cao] : null); },
    doiTang(t, k = s.k) { // đổi tầng ngay khi đang đứng trong nhà
      s.tang = t; s.k = k; can.nhom.matrix.copy(M4()); can.nhom.matrixWorldNeedsUpdate = true; toa.xep(t); toa.loiCao(t); datGio(); if (tw) tw = null; const a = cur; bay(700); },
    chieu(p) { const v = p.clone().project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * Hh, truoc: v.z < 1 }; },
    diem(t, k) { return V(5.8, 1.5, -3.5).applyMatrix4(maTranCan(t, k)); }, nuaRong() { const d = cam.position.distanceTo(cDich); return 14.6 / (Math.tan(cam.fov * Math.PI / 360) * d) * Hh / 2; },
    chamDat: g => V(g[0], 1, g[1]), cam, TIEN, DIA: [['Landmark 81', '1,1 km', V(-205, 470, -1100)], ['Cầu Thủ Thiêm', '500 m', V(-516, 18, 15)], ['Cầu Ba Son', '1,7 km', V(-1487, 113, 598)], ['Bitexco', '2,6 km', V(-2111, 265, 1455)], ['Ga metro Thảo Điền', '2 km', V(1070, 20, -1711)], ['Cầu Sài Gòn', '1,5 km', V(133, 18, -1500)], ['Khu đô thị Sala', '1,4 km', V(-159, 40, 1418)]],
  };
  // ---- chạm, kéo
  const con = new Map(); let keo = null, xa = 0;
  const batToa = (x, y) => { const b = canvas.getBoundingClientRect(), rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2((x - b.left) / b.width * 2 - 1, -(y - b.top) / b.height * 2 + 1), cam); const h = rc.ray.intersectBox(new THREE.Box3(V(-NUA - .5, 8, -NUA - .5), V(NUA + .5, caoSan(DU_AN.soTang + 1), NUA + .5)), V()); if (!h) return null;
    const t = mem.clamp(Math.floor((h.y - 8) / DU_AN.caoTang) + 1, 1, DU_AN.soTang); let k = 0, x0 = h.x; const ax = Math.abs(h.x), az = Math.abs(h.z); if (h.y > caoSan(DU_AN.soTang + 1) - .1 && ax < NUA && az < NUA) { return { t, k: h.x > 0 ? (h.z > 0 ? 0 : 1) : (h.z > 0 ? 3 : 2) }; }
    if (az >= ax) { k = h.z > 0 ? 0 : 2; x0 = h.z > 0 ? h.x : -h.x; } else { k = h.x > 0 ? 1 : 3; x0 = h.x > 0 ? -h.z : h.z; } if (x0 < -1.8) k = (k + 3) % 4; return { t, k }; };
  canvas.addEventListener('pointerdown', e => { con.set(e.pointerId, e); keo = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() }; xa = 0; if (s.che !== 'toa' || e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId); on.cham?.(); });
  canvas.addEventListener('pointermove', e => {
    if (!con.has(e.pointerId)) { if (s.che === 'toa' && e.pointerType === 'mouse' && !tw) on.tro?.(batToa(e.clientX, e.clientY)); return; }
    if (con.size === 2) { const o = [...con.values()].find(q => q.pointerId !== e.pointerId), d = Math.hypot(o.clientX - e.clientX, o.clientY - e.clientY); if (xa) zoom(xa / d); xa = d; con.set(e.pointerId, e); keo = null; return; }
    con.set(e.pointerId, e); if (!keo || tw) return; const dx = e.clientX - keo.x, dy = e.clientY - keo.y; keo.x = e.clientX; keo.y = e.clientY;
    if (s.che === 'toa') { s.az -= dx * .006; if (e.pointerType === 'mouse') s.el = mem.clamp(s.el + dy * .004, -.03, .75); } else if (s.che === 'tien' && !s.tien) { s.azT -= dx * .006; s.elT = mem.clamp(s.elT + dy * .005, .16, 1.35); } else if (s.che === 'nha') { s.az2 -= dx * .006; s.el2 = mem.clamp(s.el2 + dy * .005, .45, 1.45); } else { const q = cam.fov / Hh * Math.PI / 180 * 1.25; s.yaw += dx * q; const d = s.che === 'tien' ? TIEN.find(t => t.id === s.tien) : DIEM[s.phong], b = Math.atan2(d.n[1] - d.p[1], Math.hypot(d.n[0] - d.p[0], d.n[2] - d.p[2])); s.pitch = mem.clamp(s.pitch + dy * q, -.95 - b, .8 - b); } dat(); });
  const tha = e => { con.delete(e.pointerId); xa = 0; if (keo && e.type === 'pointerup' && Math.hypot(e.clientX - keo.x0, e.clientY - keo.y0) < 7 && performance.now() - keo.t < 500 && s.che === 'toa' && !tw) { const h = batToa(e.clientX, e.clientY); h && on.chon?.(h); } keo = null; };
  canvas.addEventListener('pointerup', tha); canvas.addEventListener('pointercancel', tha); canvas.addEventListener('pointerleave', () => { if (!keo) on.tro?.(null); });
  const zoom = f => { if (tw) return; if (s.che === 'toa') s.kc = mem.clamp(s.kc * f, 70, 900); else if (s.che === 'tien' && !s.tien) s.kcT = mem.clamp(s.kcT * f, 90, 320); else if (s.che === 'nha') s.kc2 = mem.clamp(s.kc2 * f, .5, 1.6); dat(); };
  canvas.addEventListener('wheel', e => { if (s.che === 'toa' && !e.ctrlKey) return; e.preventDefault(); zoom(1 + e.deltaY * .001); }, { passive: false });
  api.zoom = zoom; api.xoay = d => { if (s.che === 'toa') s.az += d; else if (s.che === 'nha') s.az2 += d; else if (s.che === 'tien' && !s.tien) s.azT += d; else s.yaw -= d; dat(); };
  api.quanhNha = b => { s.kc = b ? 860 : 224; s.el = b ? .15 : .19; s.az = b ? 2.04 : api.AZ; bay(1800); };
  api.nhinToi = i => { const v = api.DIA[i][2], cao = v.y > 200; s.kc = cao ? 1000 : 760; s.el = cao ? .1 : .17; s.az = Math.atan2(-v.x, -v.z) + (W < 760 ? .06 : .1); bay(1800); };
  function co() { W = canvas.clientWidth || 1; Hh = canvas.clientHeight || 1; r.setPixelRatio(Math.max(.75, Math.min(devicePixelRatio, nho ? 1.75 : 2) * net)); r.setSize(W, Hh, false); if (!tw) { cur = dich(); ap(cur); } moi(); }
  const ro = new ResizeObserver(co); ro.observe(canvas); co(); datGio();
  let hien = true; new IntersectionObserver(x => { hien = x[0].isIntersecting; moi(); }).observe(canvas);
  function vong(now) { requestAnimationFrame(vong); if (!hien) return; on.khung?.(now); if (tw) { tw(now); ban = true; } if (s.che === 'tien' && !it && (!s.tien || s.tien === 'hoboi' || s.tien === 'gym')) { uTime.value = now / 1000; ban = true; } 
    // xe chạy 30 hình/giây cho đỡ tốn pin; người chọn giảm chuyển động thì xe đứng yên
    if (api.xe && !it && s.phong !== 'tam' && (ban || now - khungXe > 31)) { const dt = now - truoc; tXe += Math.min(.1, dt / 1000); truoc = khungXe = now;
      if (dt < 900) { cham += dt > 55 ? 1 : cham > 0 ? -1 : 0; if (cham > 40 && (net > .5 || hk.muc)) { if (hk.muc > 1 && net < .8 || net <= .5) hk.giam(); else net -= .25; cham = 0; co(); } } // máy yếu: giảm độ nét cho mượt
      api.xe.dat(tXe); ban = true; }
    if (!ban) return; ban = false; { const trong = s.che === 'phong' || s.che === 'nha'; hk.ve(scene, cam, { R: trong ? .45 : s.che === 'tien' ? 1.6 : 2.6, K: trong ? .8 : 1, quang: .2 + .4 * uDen.value }); } on.ve?.(); } requestAnimationFrame(vong);
  return api;
}
