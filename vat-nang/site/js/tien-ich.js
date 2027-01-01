// Khu tiện ích quanh chân toà nhà: hồ bơi, gym, sân bóng rổ, sân chơi... Đồ đạc là mẫu 3D quét hoặc dựng theo đồ thật.
import * as THREE from 'three';
import { docKhoi, Tep, anh } from './tep.js';
import { uTroi } from './troi.js';
import { uDen, uKhu, cayXanh } from './thanh-pho.js';
/** Các nơi ghé xem. p: chỗ đứng, n: chỗ nhìn (x đông, y cao, z nam, tính bằng mét). Đổi tên và số đo theo dự án thật ở đây. */
export const TIEN = [
  { id: 'hoboi', ten: 'Hồ bơi', mo: 'Hồ lớn 25 × 12,5 m, hồ trẻ em 6 × 7 m', p: [68.6, 3.1, 34.6], n: [40, 2.2, 19.5], g: [46, 24] },
  { id: 'gym', ten: 'Phòng gym', mo: '286 m², nhìn thẳng ra hồ bơi', p: [8.4, 1.72, 47.5], n: [11.2, 1.0, 38.5], g: [7, 41], trong: 1 },
  { id: 'bongro', ten: 'Sân bóng rổ', mo: 'Sân 28 × 15 m, có đèn chơi tối', p: [34, 2.5, -17], n: [59, 1.6, -28.5], g: [50, -26] },
  { id: 'pickleball', ten: 'Pickleball', mo: 'Hai sân, có đèn chơi tối', p: [-7.2, 2.9, -21], n: [7, .7, -33], g: [4, -34] },
  { id: 'treem', ten: 'Sân chơi trẻ em', mo: 'Nền cao su êm, cầu tuột, xích đu, ngựa nhún', p: [-34.6, 2.5, 34.6], n: [-52, 1.3, 22.8], g: [-49, 24] },
  { id: 'nuong', ten: 'Vườn nướng', mo: 'Sáu bàn ngoài trời, hai cụm bếp nướng', p: [-33.4, 2.5, 5.8], n: [-54, 1.1, -5.6], g: [-49, -4] },
  { id: 'sinhhoat', ten: 'Nhà sinh hoạt', mo: 'Bàn bida, sofa, quầy cà phê', p: [-43.6, 1.8, -26.9], n: [-31, 1.0, -33.2], g: [-36, -32], trong: 1 },
  { id: 'chay', ten: 'Đường chạy bộ', mo: 'Một vòng quanh khu dài 500 m', p: [-34, 1.9, 58.9], n: [-64, 1.1, 53], g: [-58, 55], nh: [73.8, -26] },
];
export const uTime = { value: 0 }, uTrong = { value: 0 };
const uLamp = { value: new THREE.Color('#ffc88f') };
const NEN = { // vật liệu mặt tĩnh: màu, nhám, ảnh, cỡ ảnh (m)
  co: ['#ffffff', 1, 'co-d', 9], da: ['#f1ece2', .62, 'ti-da', 1.8], lat: ['#efe9de', .85, 'ti-lat', 2.4], go: ['#ead3b6', .7, 'ti-go', 2.2], nan: ['#e8c49a', .65, 'ti-nan', 1.9], be: ['#7fd4df', .25, 'ti-be', 1.2], chay: ['#c96a4e', .95, 'ti-chay', 2.5], gym: ['#e2e4ea', .85, 'ti-gym', 2],
  sanro: ['#ffffff', .7, 'ti-sanro', 1], sanpic: ['#ffffff', .7, 'ti-sanpic', 1], suxanh: ['#5fb3a4', .95, 'ti-chay', 2.5, 1], sucam: ['#f09a4a', .95, 'ti-chay', 2.5, 1], suvang: ['#f4cb55', .95, 'ti-chay', 2.5, 1],
  vua: ['#f1ede4', .8], khung: ['#2b2e33', .5], dat: ['#5a4632', 1], tham: ['#6f62b5', .9], tham2: ['#d9cfbb', 1], den: ['#ffffff', .5], vach: ['#f4f4ef', .9] };
const VA = { // ghép ánh sáng nướng sẵn: b.r phần trời nhìn thấy, b.g đèn đêm
  dau: 'uniform float uDen,uTime,uTrong; uniform vec3 uLamp,uNang; varying vec3 vWo;',
  anh: `{ b.r=pow(b.r,.72); iblIrradiance*=b.r; radiance*=clamp(b.r*1.1,0.,1.); irradiance+=uLamp*b.g*max(uDen,uTrong)*DEN; }` };
const chung = s => Object.assign(s.uniforms, { uDen, uTime, uTrong, uLamp, uNang: uTroi.uNang });
export async function khuTienIch(scene, nho) {
  const [{ idx, buf }, sky, lamp] = await Promise.all([docKhoi('tien-ich.json'), anh(Tep + 'ti-sky.webp'), anh(Tep + 'ti-lamp.webp')]);
  const nhom = new THREE.Group(), T = new THREE.TextureLoader(), cho = [], kho = {}, A = (K, o, n) => new K(buf.buffer, buf.byteOffset + o, n);
  const tex = (f, srgb = 1) => kho[f] ??= (() => { let xong; cho.push(new Promise(r => xong = r)); const t = T.load(Tep + f + '.webp', xong, undefined, xong); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const N = sky.width, o = new Uint8Array(N * N * 4), cv = document.createElement('canvas'); cv.width = cv.height = N; const g2 = cv.getContext('2d', { willReadFrequently: true });
  [sky, lamp].forEach((im, k) => { g2.drawImage(im, 0, 0); const d = g2.getImageData(0, 0, N, N).data; for (let y = 0; y < N; y++) for (let i = 0; i < N; i++) o[((N - 1 - y) * N + i) * 4 + k] = d[(y * N + i) * 4]; });
  const lm = new THREE.DataTexture(o, N, N); lm.magFilter = THREE.LinearFilter; lm.minFilter = THREE.LinearMipmapLinearFilter; lm.generateMipmaps = true; lm.anisotropy = 4; lm.needsUpdate = true;
  const hinh = e => { const g = new THREE.BufferGeometry(), v = e.v, p = A(Uint16Array, e.p, v * 3), u = A(Uint16Array, e.uv, v * 2), P = new Float32Array(v * 3), U = new Float32Array(v * 2);
    for (let i = 0; i < v; i++) { for (let a = 0; a < 3; a++) P[i * 3 + a] = e.lo[a] + p[i * 3 + a] / 65535 * e.sz[a]; for (let a = 0; a < 2; a++) U[i * 2 + a] = e.ulo[a] + u[i * 2 + a] / 65535 * e.usz[a]; }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(A(Int8Array, e.no, v * 3), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(new THREE.BufferAttribute(A(Uint16Array, e.x, e.i), 1)); return g; };
  const vaNen = (m, n) => { m.onBeforeCompile = s => { chung(s); s.uniforms.tL = { value: lm };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aL; varying vec2 vL; varying vec3 vWo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=aL; vWo=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + VA.dau + 'uniform sampler2D tL; varying vec2 vL;')
        .replace('#include <map_fragment>', n === 'co' ? 'vec3 c1=texture2D(map,vMapUv).rgb, c2=texture2D(map,vMapUv.yx*.137+.31).rgb; c1=mix(c1,c2,.5); diffuseColor.rgb=mix(vec3(dot(c1,vec3(.3,.6,.1))),c1,.35)*vec3(.80,1.14,.50);' : '#include <map_fragment>')
        .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>\n{ vec4 b=texture2D(tL,vL); b*=b; b.r=clamp(b.r/(.72+.28*inverseTransformDirection(normal,viewMatrix).y),0.,1.); ${VA.anh.replace('DEN', '30.')} }`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (n === 'be' ? `if(vWo.y<.44){ vec2 q=vWo.xz*1.5; float t=uTime*.9; float a=0.; for(int i=0;i<3;i++){ q+=vec2(sin(q.y*1.3+t),cos(q.x*1.2-t*.8))*.7; a+=1./length(vec2(sin(q.x*1.7),cos(q.y*1.6))+.02)*.12; q=q.yx*1.25; } float sau=clamp((.44-vWo.y)/1.4,0.,1.); diffuseColor.rgb*=mix(vec3(1.),vec3(.45,.86,.95),sau); diffuseColor.rgb*=.8+min(a*a*2.2,1.6)*(1.-uDen*.6); }` : n === 'den' ? 'totalEmissiveRadiance+=vec3(1.,.86,.66)*max(uDen,uTrong)*3.;' : '')); };
    m.customProgramCacheKey = () => 'ti-nen-' + (/^(co|be|den)$/.test(n) ? n : 'x') ; return m; };
  const xam = {}; // nền cao su màu: dùng ảnh hạt, bỏ sắc đỏ
  for (const e of idx.m.filter(e => e.k === 'nen')) { const [mau, nham, f, co, x] = NEN[e.n], g = hinh(e); g.setAttribute('aL', new THREE.BufferAttribute(A(Uint16Array, e.l, e.v * 2), 2, true));
    const m = new THREE.MeshStandardMaterial({ color: mau, roughness: nham, envMapIntensity: .8 }); if (f && !x) { m.map = tex(f).clone(); m.map.repeat.set(1 / co, 1 / co); cho.push(Promise.resolve()); xam[e.n] = [m.map, f]; }
    const k = new THREE.Mesh(g, vaNen(m, e.n)); k.name = e.n; k.receiveShadow = true; k.castShadow = !/^(co|lat|be|chay|vach|dat|sanro|sanpic|su.*|tham.*|gym)$/.test(e.n); if (e.n === 'nan' || e.n === 'vua') m.shadowSide = THREE.DoubleSide; nhom.add(k); }
  // đồ đạc: mỗi mẫu nhân bản theo danh sách chỗ đặt
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), LA = /^(bui1|bui2|dua)$/;
  for (const e of idx.m.filter(e => e.k !== 'nen')) { const ds = idx.ds.filter(d => d[0] === e.k); if (!ds.length) continue; const g = hinh(e), n = ds.length, I = new Float32Array(n * 2); g.setAttribute('aB', new THREE.BufferAttribute(A(Uint8Array, e.b, e.v), 1, true));
    const m = new THREE.MeshStandardMaterial({ roughness: .55, envMapIntensity: .85 }), la = LA.test(e.k) && e.t?.a;
    if (e.t) { m.map = tex(e.t.d); m.roughness = Math.max(.35, e.t.r); m.metalness = Math.min(.5, e.t.m); if (e.t.n) m.normalMap = tex(e.t.n, 0); if (e.t.a) { m.alphaTest = .4; m.side = THREE.DoubleSide; } if (e.k === 'dua' || la) m.roughness = .85; }
    else { const c = A(Uint8Array, e.c, e.v * 4), C = new Float32Array(e.v * 4); for (let i = 0; i < e.v; i++) { for (let a = 0; a < 3; a++) C[i * 4 + a] = (c[i * 4 + a] / 255) ** 2.2; C[i * 4 + 3] = c[i * 4 + 3] / 255; } g.setAttribute('aC', new THREE.BufferAttribute(C, 4)); if (/^(du|bacnho)$/.test(e.k)) m.side = THREE.DoubleSide; }
    if (e.k === 'du') m.color.set('#fff4dd');
    m.onBeforeCompile = s => { chung(s); const c = !e.t;
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float aB; attribute vec2 aI; varying vec3 vB; ${c ? 'attribute vec4 aC; varying vec4 vCo;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvB=vec3(${LA.test(e.k) ? 'mix(.6,1.,aB)' : 'aB'},aI); ${c ? 'vCo=aC;' : ''}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + VA.dau.replace('varying vec3 vWo;', '') + `varying vec3 vB; ${c ? 'varying vec4 vCo;' : ''}`).replace('#include <map_fragment>', c ? 'diffuseColor.rgb*=vCo.rgb;' : '#include <map_fragment>')
        .replace('#include <metalnessmap_fragment>', c ? 'float metalnessFactor=vCo.a<.9?vCo.a:0.;' : '#include <metalnessmap_fragment>').replace('#include <emissivemap_fragment>', c ? 'if(vCo.a>.9) totalEmissiveRadiance+=vec3(1.,.8,.5)*uDen*3.;' : '#include <emissivemap_fragment>')
        .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>\n{ vec2 b=vec2(vB.x*vB.y,vB.z*(.35+.65*vB.x)); ${VA.anh.replace('DEN', '7.')} }`); };
    m.customProgramCacheKey = () => 'ti-do-' + !e.t;
    const im = new THREE.InstancedMesh(g, m, n); ds.forEach(([, x, y, z, r, s, t, d], i) => { M.compose(new THREE.Vector3(x, y, z), Q.setFromAxisAngle(Y, r * Math.PI / 180), new THREE.Vector3(s, s, s)); im.setMatrixAt(i, M); I.set([t, d], i * 2); }); g.setAttribute('aI', new THREE.InstancedBufferAttribute(I, 2)); im.castShadow = im.receiveShadow = true; im.name = e.k; nhom.add(im); }
  // kính, lưới rào, mặt nước
  const tu = (ds, uv) => { const g = new THREE.BufferGeometry(), P = [], U = []; for (const q of ds) { const L = Math.hypot(q[1][0] - q[0][0], q[1][2] - q[0][2]), h = q[2][1] - q[1][1], u = [[0, 0], [L, 0], [L, h], [0, h]]; for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...q[i]); U.push(...u[i]); } } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g; };
  nhom.add(new THREE.Mesh(tu(idx.kinh), new THREE.MeshStandardMaterial({ color: '#d9ecee', roughness: .04, transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1 })));
  { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.strokeStyle = '#fff'; x.lineWidth = 7; for (const s of [-128, 0, 128]) { x.beginPath(); x.moveTo(s, 0); x.lineTo(s + 128, 128); x.moveTo(s + 128, 0); x.lineTo(s, 128); x.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8); t.anisotropy = 8;
    nhom.add(new THREE.Mesh(tu(idx.luoi), new THREE.MeshStandardMaterial({ color: '#30343a', alphaMap: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: .6 }))); }
  const nuoc = new THREE.MeshStandardMaterial({ color: '#2aa9c0', roughness: .04, transparent: true, depthWrite: false, envMapIntensity: 1.15 });
  nuoc.onBeforeCompile = s => { chung(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWo=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + VA.dau).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec2 w=vWo.xz; float t=uTime, k=1./(1.+length(vWo-cameraPosition)*.03); vec3 n=vec3(sin(w.x*2.3+t*1.3+sin(w.y*1.7-t)*1.4)+.6*sin(w.y*5.1+w.x*3.7+t*2.1),0.,cos(w.y*2.6-t*1.1+sin(w.x*2.1+t*.7)*1.3)+.6*cos(w.x*4.7-w.y*3.9-t*1.8)); normal=normalize(normal+(viewMatrix*vec4(n,0.)).xyz*.045*k); }`)
      .replace('#include <opaque_fragment>', 'float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),4.); diffuseColor.a=mix(.20,.82,fr); outgoingLight+=vec3(.05,.45,.52)*uDen*.22; \n#include <opaque_fragment>'); };
  for (const [x, z, a, b] of [[44.5, 23.75, 25, 12.5], [63, 24, 6, 7]]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(a, b).rotateX(-Math.PI / 2), nuoc); w.position.set(x, .43, z); w.renderOrder = 2; nhom.add(w); }
  nhom.add(cayXanh(idx.cay, true));
  await Promise.all(cho); for (const n in xam) { const [t, f] = xam[n]; t.image = kho[f].image; t.needsUpdate = true; }
  scene.add(nhom); uKhu.value = 1; return nhom;
}
