// Sa bàn 3D sống. Nạp file GLB của team 3D, tự nhận từng căn theo tên vật thể, rồi cho web đổi màu, kéo căn ra, bay tới.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { hauKy, bongXa } from './hau-ky.js';
import { MAU } from './chung.js';
import { layTep, khiDoi } from './tep.js';
import { chiCham } from './song.js';
export { TOA_MAU, tepMau, dungTep, noiMau } from './tep.js';
const KEO = .74;
const V = (x, y, z) => new THREE.Vector3(x, y, z), giam = matchMedia('(prefers-reduced-motion:reduce)').matches, muot = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
/** CAN_1801, can-801, UNIT 18.01, Apt_1801_StaticMesh ... -> "1801" */
export const docTen = s => { const m = /^(?:can|unit|apt|apartment)[\s_.\-]*(\d{1,2})[\s_.\-]?(\d{2})(?!\d)/i.exec(String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '')); return m && m[1].padStart(2, '0') + m[2]; };
const docTien = s => /^(?:tien|amenity)[\s_.\-]*([a-z]+)/i.exec(s)?.[1].toLowerCase();
export const docGlb = buf => new GLTFLoader().parseAsync(buf.slice(0), '');

export function taoSaBan(canvas, { cuon = true, gio = 'toi', theoTep = true } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }), nho = Math.min(innerWidth, innerHeight) < 700; r.setPixelRatio(Math.min(devicePixelRatio, nho ? 1.75 : 1.5)); r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 4, 9000), hk = hauKy(r, nho); let ban = true, W = 1, H = 1, sang = true; const ve = () => { ban = true; };
  // ---- ánh sáng: ngày và tối, trộn theo q (0 ngày, 1 tối)
  const nang = new THREE.DirectionalLight('#fff', 3); nang.castShadow = true; nang.shadow.mapSize.setScalar(nho ? 1024 : 2048); Object.assign(nang.shadow.camera, { left: -120, right: 120, top: 120, bottom: -120, near: 10, far: 700 }); nang.shadow.bias = -.0004; nang.shadow.normalBias = .25; sc.add(nang, nang.target); nang.target.position.set(0, 40, 0);
  const xa = bongXa(sc, nho, r, ve, 1500), troi = new THREE.HemisphereLight('#fff', '#999', 1), den = new THREE.PointLight('#ffb566', 0, 260, 1.6); den.position.set(0, 26, 0); sc.add(troi);
  const uN = { d: { value: new THREE.Color() }, c: { value: new THREE.Color() } }, vom = new THREE.Mesh(new THREE.SphereGeometry(6000, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: uN, vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 p; uniform vec3 d,c; void main(){ float y=normalize(p).y; gl_FragColor=vec4(mix(c,d,smoothstep(-.05,.5,y)),1.); }' })); sc.add(vom);
  const pm = new THREE.PMREMGenerator(r), env = { ngay: null, toi: null }; for (const [k, a, b, m] of [['ngay', '#8fb4d6', '#f4f1ea', 1], ['toi', '#1e2b38', '#5b6168', .75]]) { const s = new THREE.Scene(), g = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 12), vom.material.clone()); g.material.uniforms.d.value = new THREE.Color(a).multiplyScalar(m); g.material.uniforms.c.value = new THREE.Color(b).multiplyScalar(m); s.add(g); const t = new THREE.Mesh(new THREE.BoxGeometry(6, .4, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(k === 'ngay' ? 6 : 1.6, k === 'ngay' ? 6 : 1.5, k === 'ngay' ? 5.6 : 1.5) })); t.position.set(3, 7, 3); s.add(t); env[k] = pm.fromScene(s, .04).texture; }
  const A = { ngay: { nang: '#fff0d8', m: 3.1, troi: '#cfe2f3', dat: '#b9ab98', mt: .9, d: '#a9c6de', c: '#e9eff3', p: 1, e: .85 }, toi: { nang: '#aebccb', m: .62, troi: '#4d5c6c', dat: '#2a2a2c', mt: .5, d: '#0c1218', c: '#333e48', p: 1.08, e: .55 } };
  const uDem = { value: gio === 'toi' ? 1 : 0 }; let gioNay = gio;
  function datSang() { const q = uDem.value, a = A.ngay, b = A.toi, m = (x, y) => new THREE.Color(x).lerp(new THREE.Color(y), q), l = (x, y) => x + (y - x) * q; nang.color.copy(m(a.nang, b.nang)); nang.intensity = l(a.m, b.m); troi.color.copy(m(a.troi, b.troi)); troi.groundColor.copy(m(a.dat, b.dat)); troi.intensity = l(a.mt, b.mt); uN.d.value.copy(m(a.d, b.d)); uN.c.value.copy(m(a.c, b.c)); sc.fog = sc.fog || new THREE.Fog('#fff', 1500, 5200); sc.fog.color.copy(uN.c.value); r.toneMappingExposure = l(a.p, b.p); sc.environment = q > .5 ? env.toi : env.ngay; sc.environmentIntensity = l(a.e, b.e); const h = V(-.55, .72, .62).lerp(V(.5, .8, .5), q).normalize(); nang.position.copy(h).multiplyScalar(330).add(nang.target.position); xa(h); r.shadowMap.needsUpdate = true; ve(); }

  // ---- các căn: gom theo hình giống nhau để vẽ một lần, mỗi căn giữ màu và độ kéo riêng
  let cans = new Map(), tiens = new Map(), nhom = null, dsI = [], tam = V(0, 45, 0), cao = 88, rong = 24; const tt = {}, chonMau = new THREE.Color();
  function vatLieu(m, kinh) { m = m.clone(); m.onBeforeCompile = s => { s.uniforms.uDem = uDem; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aSang; varying vec4 vS; varying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=aSang; vL=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vS; varying vec3 vL; uniform float uDem;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        ${kinh ? 'totalEmissiveRadiance+=vS.rgb*vS.a*(.62+.38*fract(sin(dot(floor(vL.xz*.45),vec2(12.9,78.2)))*437.5))*mix(.62,1.25,uDem);' : 'diffuseColor.rgb=mix(diffuseColor.rgb,vS.rgb,.10*min(1.,vS.a)); totalEmissiveRadiance+=vS.rgb*max(0.,vS.a-1.)*.10+diffuseColor.rgb*vec3(1.,.8,.56)*max(0.,vS.a-1.)*1.7*uDem;'}`); }; m.customProgramCacheKey = () => 'can' + kinh; return m; }
  async function nap(buf) {
    const g = (await docGlb(buf)).scene; g.updateMatrixWorld(true); const ra = new Map(), rT = new Map(), chung = new Map(), le = [];
    g.traverse(o => { const ma = docTen(o.name), t = docTien(o.name); if (ma && !ra.has(ma)) ra.set(ma, { nut: o, luoi: [] }); if (t && !rT.has(t)) rT.set(t, { nut: o, hop: new THREE.Box3().setFromObject(o) }); });
    g.traverse(o => { if (!o.isMesh) return; let p = o, ma = null; while (p && !ma) { ma = docTen(p.name); p = p.parent; } if (ma) { const k = o.geometry.uuid + (o.material.uuid || ''); if (!chung.has(k)) chung.set(k, { g: o.geometry, m: o.material, ds: [] }); chung.get(k).ds.push([ma, o.matrixWorld.clone()]); } else le.push(o); });
    nhom && (sc.remove(nhom), nhom.traverse(o => o.isMesh && o.geometry.dispose())); nhom = new THREE.Group(); dsI = []; cans = new Map(); tiens = rT;
    const hop = new THREE.Box3(); for (const [ma, c] of ra) { const b = new THREE.Box3().setFromObject(c.nut); hop.union(b); cans.set(ma, { hop: b, tam: b.getCenter(V()), keo: 0, sang: 0 }); }
    if (cans.size) { hop.getCenter(tam); cao = hop.max.y; rong = Math.max(hop.max.x - hop.min.x, hop.max.z - hop.min.z); } for (const c of cans.values()) c.ra = V(c.tam.x - tam.x, 0, c.tam.z - tam.z).normalize();
    const coKinh = [...chung.values()].some(c => /kinh|glass|window|cua/i.test(c.m.name));
    for (const c of chung.values()) { const kinh = !coKinh || /kinh|glass|window|cua/i.test(c.m.name), hh = c.g.clone(), s = new THREE.InstancedBufferAttribute(new Float32Array(c.ds.length * 4), 4); hh.setAttribute('aSang', s); const im = new THREE.InstancedMesh(hh, vatLieu(c.m, kinh), c.ds.length); im.castShadow = im.receiveShadow = !/lan/i.test(c.m.name); im.frustumCulled = false; im.ds = c.ds; im.s = s; nhom.add(im); dsI.push(im); }
    const theo = new Map(); for (const m of new Set(le.map(o => o.material))) diu(m); for (const o of le) { const cot = Object.keys(o.geometry.attributes).sort().join() + !!o.geometry.index, k = o.material.uuid + cot; if (!theo.has(k)) theo.set(k, { m: o.material, g: [] }); theo.get(k).g.push(o.geometry.clone().applyMatrix4(o.matrixWorld)); } // phần không phải căn: gộp theo vật liệu
    for (const { m, g: ds } of theo.values()) { const x = new THREE.Mesh(ds.length > 1 ? mergeGeometries(ds) : ds[0], m); if (/kinh/i.test(m.name)) { m.emissive = new THREE.Color('#ffb060'); m.emissiveIntensity = .35; x.sang = 1; } if (/nuoc/i.test(m.name)) { m.emissive = new THREE.Color('#1fb9cf'); m.emissiveIntensity = .3; } x.castShadow = x.receiveShadow = true; nhom.add(x); }
    sc.add(nhom); viTri(); datMau(); r.shadowMap.needsUpdate = true; xa.lai(); ve(); return { can: [...cans.keys()].sort(), tien: [...tiens.keys()] };
  }
  function diu(m) { if (m.diu || !m.color) return; m.diu = 1; const t = m.color.getHSL({}); m.color.setHSL(t.h, t.s * .48, t.l * .92); } // cây, sân, đường chạy: màu êm, để căn hộ là thứ sáng nhất
  const M = new THREE.Matrix4(), D = new THREE.Matrix4();
  function viTri() { for (const im of dsI) { im.ds.forEach(([ma, m], i) => { const c = cans.get(ma), k = c.keo * rong * KEO; im.setMatrixAt(i, k ? M.copy(m).premultiply(D.makeTranslation(c.ra.x * k, 0, c.ra.z * k)) : m); }); im.instanceMatrix.needsUpdate = true; } }
  function datMau() { for (const im of dsI) { im.ds.forEach(([ma], i) => { const c = cans.get(ma), t = tt[ma] || 'con', mo = chon ? (ma === chon ? 1 : .34) : 1; chonMau.set(MAU[t]); const a = (t === 'ban' ? .16 : t === 'giu' ? 1.25 : 1) * mo + c.sang * .25; im.s.setXYZW(i, chonMau.r, chonMau.g, chonMau.b, a); }); im.s.needsUpdate = true; } ve(); }

  // ---- nền
  { const d = new THREE.Mesh(new THREE.CircleGeometry(150, 72).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#c9ced0', roughness: .9 })); d.receiveShadow = true; d.position.y = -.05; sc.add(d); }

  // ---- máy quay
  let chon = null; const s = { az: .75, el: .2, kc: 330, t: V(0, 44, 0), lx: 0, ly: 0 }, chay = new Set(); let quay = false, bay = null;
  const dong = (ms, f, xong) => { const o = { t: 0, ms: giam ? 1 : ms, f, xong }; chay.add(o); ve(); return o; }, thoi = o => o && chay.delete(o);
  function toi(d, ms = 1900) { thoi(bay); const a = { ...s, t: s.t.clone() }; d = { ...s, ...d }; let q = (d.az - a.az) % (2 * Math.PI); if (q > Math.PI) q -= 2 * Math.PI; if (q < -Math.PI) q += 2 * Math.PI; bay = dong(ms, k => { k = muot(k); s.az = a.az + q * k; s.el = a.el + (d.el - a.el) * k; s.kc = a.kc * (d.kc / a.kc) ** k; s.t.lerpVectors(a.t, d.t, k); }, () => bay = null); }
  const doc = () => W / H < .8 ? 1.5 : W / H < 1.2 ? 1.2 : 1, TOA = () => ({ t: V(tam.x, cao * .47, tam.z), kc: cao * 3.5 * doc(), el: .17 });
  function keo(ma, den) { const c = cans.get(ma); if (!c) return; const a = c.keo, b = c.sang; dong(1000, k => { k = muot(k); c.keo = a + (den - a) * k; c.sang = b + (den - b) * k; viTri(); datMau(); r.shadowMap.needsUpdate = true; }); }
  const api = {
    s, cam, r, ve, nghe: { cham() { }, khung() { } }, get cans() { return cans; }, get tiens() { return [...tiens.keys()]; }, get chon() { return chon; }, nap,
    sanSang: null,
    mau(ma, t, nhay) { if (tt[ma] === t) return; tt[ma] = t; const c = cans.get(ma); if (!c) return; datMau(); if (nhay) dong(1500, k => { c.sang = Math.max(c.keo, Math.sin(k * Math.PI * 3) ** 2 * (1 - k) * 2.2); datMau(); }); },
    /** Bay tới một căn và kéo căn ra khỏi toà nhà như kéo ngăn tủ. */
    toiCan(ma, { gan = 1 } = {}) { if (ma && !cans.has(ma)) ma = null; if (chon && chon !== ma) keo(chon, 0); const cu = chon; chon = ma; datMau(); if (!ma) { if (cu) toi(TOA()); return; } if (cu !== ma) keo(ma, 1); const c = cans.get(ma), k = c.ra.clone().multiplyScalar(rong * .42); toi({ t: c.tam.clone().lerp(V(tam.x, c.tam.y, tam.z), .25).add(k), kc: Math.max(62, rong * 3.5) * doc() * gan, el: .66, az: Math.atan2(c.ra.x, c.ra.z) + .42 }, 2100); },
    veToa() { if (chon) api.toiCan(null); else toi(TOA()); }, veKhu() { if (chon) { keo(chon, 0); chon = null; datMau(); } toi({ t: V(-120, 0, -180), kc: 2350 * doc(), el: .55, az: .28 }, 2400); },
    toiTien(id) { const t = tiens.get(id); if (!t) return; if (chon) { keo(chon, 0); chon = null; datMau(); } const c = t.hop.getCenter(V()), k = t.hop.getSize(V()); toi({ t: c, kc: Math.min(300, Math.max(k.x, k.z) * 2.7) * doc(), el: .5, az: Math.atan2(c.x || .1, c.z || .1) + .35 }); },
    gio(g) { if (g === gioNay) return; gioNay = g; const a = uDem.value, b = g === 'toi' ? 1 : 0; dong(1300, k => { uDem.value = a + (b - a) * k; datSang(); }); }, get gioNay() { return gioNay; },
    quay(b) { quay = b && !giam; ve(); }, lech(x, y = 0) { s.lx = x; s.ly = y; ve(); }, toi, TOA, hien(b) { sang = b; ve(); },
    chieu(ma) { const c = cans.get(ma); if (!c) return null; const v = c.tam.clone().addScaledVector(c.ra, c.keo * rong * KEO).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }; },
    huy() { ro.disconnect(); khiDoi.delete(doi); r.setAnimationLoop(null); r.dispose(); r.forceContextLoss(); },
  };
  datSang(); Object.assign(s, TOA(), { az: .75 });
  const doi = b => nap(b).then(() => { chon = null; toi(TOA()); }); api.sanSang = layTep(theoTep).then(nap).then(x => { Object.assign(s, TOA()); ve(); return x; }); if (theoTep) khiDoi.add(doi);

  // ---- mô hình tự xoay, không kéo; chạm để chọn căn
  const rc = new THREE.Raycaster(), el2 = e => Math.max(.02, Math.min(1.35, e));
  chiCham(canvas, e => { const b = canvas.getBoundingClientRect(); rc.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); let gan = null, d0 = 1e9; const p = V(); for (const [ma, c] of cans) { const k = c.keo * rong * KEO, hop = c.hop.clone().translate(V(c.ra.x * k, 0, c.ra.z * k)); if (rc.ray.intersectBox(hop, p)) { const d = p.distanceTo(cam.position); if (d < d0) { d0 = d; gan = ma; } } } api.nghe.cham(gan); });
  canvas.addEventListener('keydown', e => { const k = { ArrowLeft: [-.25, 0], ArrowRight: [.25, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key]; if (k) { e.preventDefault(); toi({ az: s.az + k[0], el: el2(s.el + k[1]) }, 300); } });
  const ro = new ResizeObserver(() => { W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; r.setSize(W, H, false); cam.aspect = W / H; ve(); }); ro.observe(canvas);
  let cu = performance.now(), cham = 0; r.setAnimationLoop(() => {
    const n = performance.now(), dt = Math.min(60, n - cu); cu = n; if (!sang || document.hidden || W < 2) return;
    for (const o of [...chay]) { o.t = Math.min(1, o.t + dt / o.ms); o.f(o.t); if (o.t >= 1) { chay.delete(o); o.xong?.(); } ban = true; }
    if (quay && !bay) { s.az += dt * .00011; ban = true; }
    if (!ban) return; ban = false; const c = Math.cos(s.el); cam.position.set(s.t.x + Math.sin(s.az) * c * s.kc, Math.max(2, s.t.y + Math.sin(s.el) * s.kc), s.t.z + Math.cos(s.az) * c * s.kc); cam.near = Math.max(2, s.kc * .06); cam.lookAt(s.t); s.lx || s.ly ? cam.setViewOffset(W, H, -s.lx * W, -s.ly * H, W, H) : cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    hk.ve(sc, cam, { R: 3, K: 1, quang: .22 + .5 * uDem.value }); api.nghe.khung(); cham = dt > 45 ? cham + 1 : 0; if (cham > 50) { cham = 0; if (!hk.giam()) r.setPixelRatio(Math.max(.75, r.getPixelRatio() * .8)); }
  });
  return api;
}
/** Nối sa bàn với kho chung: trạng thái căn đổi ở đâu, màu trên 3D đổi ở đó. */
