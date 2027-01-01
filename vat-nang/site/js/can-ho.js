// Nạp căn hộ mẫu (dựng và nướng sáng bằng Blender), ghép 4 lớp sáng theo giờ.
import * as THREE from 'three';
const D = new URL('../tep/', import.meta.url).href;
export const uCan = { bSky: { value: new THREE.Color() }, bLamp: { value: new THREE.Color() }, bFront: { value: new THREE.Color() }, bSide: { value: new THREE.Color() }, bNen: { value: new THREE.Color() } };
const MAU = { // tên vật liệu: màu, nhám, ảnh, cỡ ảnh (m), vân
  wall: ['#f1eee7', .9], wallA: ['#7f9a9c', .9], ceil: ['#f7f6f2', .95], floor: ['#dcb88c', .42, 'san', 2.2], tile: ['#c3c1b9', .3], deck: ['#b08d6c', .7, 'soi', 1.2], ext: ['#efebe1', .8], extT: ['#efebe1', .8], wtile: ['#c9d5d2', .22],
  frame: ['#26282b', .4], oak: ['#dcb88e', .5, 'soi', 1.1], walnut: ['#a87a58', .5, 'oc-cho', 1], door: ['#cfa67c', .5, 'soi', 1.3], white: ['#f2f0ea', .45], stone: ['#f4f1ec', .18, 'da', 1.6], metal: ['#cfd2d3', .25, 0, 0, 0, 1], brass: ['#c99a55', .3, 0, 0, 0, 1], black: ['#1c1d20', .4],
  sofa: ['#ebe5d8', .95, 0, 0, 'vai-n', 0, .35], coral: ['#e0553a', .95, 0, 0, 'vai-n', 0, .3], ochre: ['#e2a433', .95, 0, 0, 'vai-n', 0, .3], blue: ['#32548f', .95, 0, 0, 'vai-n', 0, .3], bed: ['#f5f3ee', .95, 0, 0, 'lanh-n', 0, .5], duvet: ['#a9bfc6', .95, 0, 0, 'lanh-n', 0, .5], rug: ['#ddd0b8', 1, 0, 0, 'vai-n', 0, .5], curtain: ['#f6f2e9', .95],
  book: ['#8a5a3c', .8], porc: ['#fbfbfa', .12], mirror: ['#dfe6e8', .04, 0, 0, 0, 1], glow: ['#fff3df', .8],
};
function tranh(kieu) {
  const c = document.createElement('canvas'); c.width = 900; c.height = kieu === 1 ? 500 : 1100; const g = c.getContext('2d'), w = c.width, h = c.height;
  g.fillStyle = kieu === 1 ? '#f1e6cf' : '#dfe7e3'; g.fillRect(0, 0, w, h);
  const T = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  if (kieu === 1) { T(w * .62, h * .46, 150, '#e9a13b'); g.fillStyle = '#2f4f7d'; g.beginPath(); g.moveTo(0, h * .72); g.bezierCurveTo(w * .3, h * .45, w * .55, h * .95, w, h * .6); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.fillStyle = '#d9583b'; g.beginPath(); g.moveTo(0, h * .88); g.bezierCurveTo(w * .35, h * .66, w * .6, h * 1.02, w, h * .8); g.lineTo(w, h); g.lineTo(0, h); g.fill(); }
  else { g.fillStyle = '#6d8f7b'; g.beginPath(); g.ellipse(w * .42, h * .66, 190, 330, .25, 0, 7); g.fill(); T(w * .64, h * .3, 140, '#e07a4f'); g.fillStyle = '#28425f'; g.fillRect(w * .2, h * .8, w * .62, 26); }
  for (let i = 0; i < 15000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? 255 : 40},${Math.random() < .5 ? 250 : 40},230,.05)`; g.fillRect(Math.random() * w, Math.random() * h, 3, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
async function docTep(url, tien) {
  const r = await fetch(url); if (!r.ok) throw new Error('Không tải được ' + url);
  if (!r.body) return new Uint8Array(await r.arrayBuffer());
  const rd = r.body.getReader(), ds = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; ds.push(value); n += value.length; tien(n); }
  const a = new Uint8Array(n); let o = 0; for (const x of ds) { a.set(x, o); o += x.length; } return a;
}
const anh = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Không tải được ảnh ' + u)); i.src = u; });
async function anhSang() {
  const im = await Promise.all(['sky', 'lamp', 'front', 'side'].map(c => anh(D + 'sang-' + c + '.webp'))), N = im[0].width, o = new Uint8Array(N * N * 4);
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true });
  im.forEach((x, k) => { g.drawImage(x, 0, 0); const d = g.getImageData(0, 0, N, N).data; for (let y = 0; y < N; y++) for (let i = 0; i < N; i++) o[((N - 1 - y) * N + i) * 4 + k] = d[(y * N + i) * 4]; });
  const t = new THREE.DataTexture(o, N, N); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
function vaSang(m, lm) { // thay sáng môi trường bằng sáng đã nướng; nắng trực tiếp vẫn tính thật
  m.onBeforeCompile = s => { Object.assign(s.uniforms, uCan); if (lm) s.uniforms.tL = { value: lm };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + (lm ? 'attribute vec2 aL; varying vec2 vL;' : 'attribute vec4 aB; varying vec4 vB;')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (lm ? 'vL=aL;' : 'vB=aB*aB;'));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 bSky,bLamp,bFront,bSide,bNen; ' + (lm ? 'uniform sampler2D tL; varying vec2 vL;' : 'varying vec4 vB;'))
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        { ${lm ? 'vec4 b=texture2D(tL,vL); b*=b;' : 'vec4 b=vB;'} vec3 e=b.r*bSky+b.g*6.*bLamp+b.b*.6*bFront+b.a*.6*bSide+bNen; irradiance+=e*PI; iblIrradiance=vec3(0.); radiance*=clamp(dot(e,vec3(.33))*1.6+.03,0.,1.); }`); };
  m.customProgramCacheKey = () => 'can' + (lm ? 1 : 0); return m;
}
// khối 3D nằm trong tệp chữ (gzip + base64) vì có nơi lưu trữ không cho tải tệp .bin
async function giaiNen(buf) {
  const chu = atob(JSON.parse(new TextDecoder().decode(buf)).gz), u = Uint8Array.from(chu, c => c.charCodeAt(0));
  return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}
export async function napCanHo(tienDo) {
  const [idx, vl] = await Promise.all(['can-ho.json', 'vat-lieu.json'].map(f => fetch(D + f).then(r => r.json())));
  let daTai = 0; const TONG = 9.2e6; const bin = docTep(D + 'khoi.json', n => { daTai = n; tienDo(Math.min(.95, n / 4.63e6 * .7)); }).then(giaiNen);
  const [buf, lm] = await Promise.all([bin, anhSang()]); tienDo(.8);
  const T = new THREE.TextureLoader(), cho = [], nho = {};
  const tex = (f, srgb) => nho[f] ??= (() => { let xong; cho.push(new Promise(r => xong = r)); const t = T.load(D + f + '.webp', xong, undefined, xong); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const nhom = new THREE.Group(), theo = {};
  for (const e of idx) {
    const g = new THREE.BufferGeometry(), v = e.v, A = (T, o, n) => new T(buf.buffer, buf.byteOffset + o, n);
    const p = A(Uint16Array, e.p, v * 3), P = new Float32Array(v * 3); for (let i = 0; i < v; i++) for (let a = 0; a < 3; a++) P[i * 3 + a] = e.lo[a] + p[i * 3 + a] / 65535 * e.sz[a];
    const u = A(Uint16Array, e.uv, v * 2), U = new Float32Array(v * 2); for (let i = 0; i < v; i++) for (let a = 0; a < 2; a++) U[i * 2 + a] = e.ulo[a] + u[i * 2 + a] / 65535 * e.usz[a];
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(A(Int8Array, e.no, v * 3), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
    if ('l' in e) g.setAttribute('aL', new THREE.BufferAttribute(A(Uint16Array, e.l, v * 2), 2, true)); if ('b' in e) g.setAttribute('aB', new THREE.BufferAttribute(A(Uint8Array, e.b, v * 4), 4, true));
    g.setIndex(new THREE.BufferAttribute(A(e.big ? Uint32Array : Uint16Array, e.x, e.i), 1));
    let m; const n = e.n, k = MAU[n], w = vl[n];
    if (n === 'glass') m = new THREE.MeshStandardMaterial({ color: '#dff0f2', roughness: .04, transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: .9 });
    else {
      m = new THREE.MeshStandardMaterial({ envMapIntensity: .7 });
      if (k) { m.color.set(k[0]); m.roughness = k[1]; m.metalness = k[5] || 0; if (k[2]) { m.map = tex(k[2] + '-d', 1).clone(); m.normalMap = tex(k[2] + '-n').clone(); for (const t of [m.map, m.normalMap]) t.repeat.set(1 / k[3], 1 / k[3]); m.normalScale.set(.5, .5); }
        if (k[4]) { m.normalMap = tex(k[4]).clone(); m.normalMap.repeat.set(1 / k[6], 1 / k[6]); m.normalScale.set(.8, .8); } }
      if (w) { if (w.d) m.map = tex(w.d, 1); if (w.n) m.normalMap = tex(w.n); if (w.r) { m.roughnessMap = m.metalnessMap = tex(w.r); m.metalness = 1; m.roughness = 1; } if (w.a !== 'OPAQUE') { m.alphaTest = .45; } if (/leaves/.test(n)) m.side = THREE.DoubleSide; }
      if (n.startsWith('art')) { m.map = tranh(+n[3]); m.roughness = .9; }
      if (n === 'curtain') { m.side = THREE.DoubleSide; m.emissive.set('#fff3dd'); m.emissiveIntensity = 0; }
      if (n === 'glow') { m.emissive.set('#ffce8f'); m.side = THREE.DoubleSide; }
      if (n === 'modern_ceiling_globe') { m.emissive.set('#ffcf94'); }
      vaSang(m, e.g === 'shell' ? lm : null);
    }
    const o = new THREE.Mesh(g, m); o.name = n; o.castShadow = n !== 'glass' && n !== 'glow'; o.receiveShadow = n !== 'glass'; o.frustumCulled = false; nhom.add(o); (theo[n] ??= []).push(o);
  }
  // bản "bóng" của trần: vẫn chặn nắng khi nhìn từ trên xuống
  const chan = []; for (const n of ['ceil', 'extT']) for (const o of theo[n] || []) { const s = new THREE.Mesh(o.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide })); s.castShadow = true; s.visible = false; nhom.add(s); chan.push(s); }
  // nắp tường khi cắt mái
  const nap = new THREE.Group(), mn = new THREE.MeshBasicMaterial({ color: '#fbfaf6' }); for (const [a, b, c, d] of [[-.2, -.2, 0, 8.2], [0, 8, 11.8, 8.2], [0, -.2, 11.8, 0], [11.6, 0, 11.8, 8], [2.8, 0, 2.92, 4.2], [6.1, 0, 6.22, 4.32], [0, 4.2, 6.1, 4.32], [0, 5.4, 4.6, 5.52], [2.3, 5.52, 2.42, 8], [4.6, 5.4, 4.72, 8], [6.22, 6.1, 6.34, 8]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(c - a, d - b).rotateX(-Math.PI / 2), mn); m.position.set((a + c) / 2, 2.905, -(b + d) / 2); nap.add(m); } nap.visible = false; nhom.add(nap);
  { const s = new THREE.Mesh(new THREE.BoxGeometry(12.6, .28, 10.1).translate(6.1, 3.06, -3.15), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); s.castShadow = true; nhom.add(s); }
  const catMai = b => { for (const n of ['ceil', 'extT']) (theo[n] || []).forEach(o => o.visible = !b); chan.forEach(o => o.visible = b); nap.visible = b; (theo.glow || []).forEach(o => o.visible = !b); };
  await Promise.all(cho); tienDo(1);
  return { nhom, theo, catMai, nap: mn };
}
