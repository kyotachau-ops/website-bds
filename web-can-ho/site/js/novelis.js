// Toà Novelis Quy Nhơn dựng bằng tham số: mặt bằng tầng điển hình, cao độ tầng và máy ảnh đều giải từ phối cảnh của dự án.
// Hệ trục: x dọc phố Tây Sơn, y lên, z âm nhìn ra biển. Đơn vị mét.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { uDen, nap, cayXanh } from './thanh-pho.js';
let hat = 5; const rnd = () => (hat = (hat * 16807) % 2147483647) / 2147483647, tron = (a, b) => a + rnd() * (b - a), sm = THREE.MathUtils.smoothstep, tr = THREE.MathUtils.lerp;
export const uGiay = { value: 0 };

// ---- cao độ tầng: hai dải vàng ở tầng 21 và 35, mái 169,2 m
const TANG = []; { let y = 16; for (let t = 3; t <= 45; t++) { const vang = t === 21 || t === 35, h = vang ? 5 : t < 21 ? 61.9 / 18 : t < 35 ? 45.3 / 13 : 3.6; TANG.push({ t, y, h, vang }); y += h; } }
export const MAI = 169.2, SAN = 13.4;

// ---- đường biên nhà: đỉnh [x, z, bán kính bo]
const THAP = [[-28.5, 25.1, 2.2], [-28.5, -29.9, 2.9], [-2.7, -29.9, 2.9], [-2.7, 5.3, 0], [2.6, 5.3, 0], [2.6, -4.8, 2], [51.8, -10.5, 2.9], [54.1, 16.2, 2.8]];
const DE = [[-35, 28, 4], [-35, -37, 8], [-1, -37, 10], [9, -28.5, 11], [61, -31, 7], [63, 20, 6]];
/** Chia đường biên thành điểm mẫu có pháp tuyến ngoài và quãng đường; canh: chỉ số cạnh thẳng, -1 ở góc bo. */
export function bien(ds, buoc) {
  const n = ds.length, o = [], V = i => new THREE.Vector2(ds[(i + n) % n][0], ds[(i + n) % n][1]), C = [];
  for (let i = 0; i < n; i++) { const p = V(i), a = V(i - 1).sub(p).normalize(), b = V(i + 1).sub(p).normalize(), r = ds[i][2], g = Math.acos(THREE.MathUtils.clamp(a.dot(b), -1, 1)); if (!r) { C.push({ p, q: p, t: null }); continue; }
    const d = r / Math.tan(g / 2), t = p.clone().addScaledVector(a, d), q = p.clone().addScaledVector(b, d), c = p.clone().addScaledVector(a.clone().add(b).normalize(), r / Math.sin(g / 2)); C.push({ p: t, q, t: c, r, g: Math.PI - g }); }
  const them = (x, z, canh, nx, nz) => o.push({ x, z, canh, nx, nz });
  for (let i = 0; i < n; i++) { const c = C[i], k = C[(i + 1) % n];
    if (c.t) { const a0 = Math.atan2(c.p.y - c.t.y, c.p.x - c.t.x); let a1 = Math.atan2(c.q.y - c.t.y, c.q.x - c.t.x), da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; const m = Math.max(4, Math.round(c.r * c.g / buoc)), dau = da > 0 ? 1 : -1; for (let j = 0; j < m; j++) { const a = a0 + da * j / m; them(c.t.x + Math.cos(a) * c.r, c.t.y + Math.sin(a) * c.r, -1, dau * Math.cos(a), dau * Math.sin(a)); } }
    const L = c.q.distanceTo(k.p), m = Math.max(1, Math.round(L / buoc)), ux = (k.p.x - c.q.x) / L, uz = (k.p.y - c.q.y) / L; for (let j = 0; j < m; j++) them(c.q.x + ux * L * j / m, c.q.y + uz * L * j / m, i, uz, -ux); }
  let s = 0; o.forEach((p, i) => { p.s = s; const q = o[(i + 1) % o.length]; s += Math.hypot(q.x - p.x, q.z - p.z); p.L = Math.hypot(q.x - p.x, q.z - p.z); }); o.dai = s; return o;
}
/** Gom tam giác: vị trí, pháp tuyến, màu, uv và thuộc tính phòng (rộng, cao, mã phòng, loại). */
export class Khoi {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.k = []; }
  tam(a, b, c, d, n, m = [1, 1], uv = [0, 0, 1, 0, 1, 1, 0, 1], k = [1, 1, 0, 0]) { // a,b dưới; c,d trên; ngược kim đồng hồ khi nhìn từ ngoài
    const f = (v, i) => { this.p.push(...v); this.n.push(...n); const l = i < 2 ? m[0] : m[1]; this.c.push(l, l, l); this.u.push(uv[i * 2], uv[i * 2 + 1]); this.k.push(...k); }; f(a, 0); f(b, 1); f(c, 2); f(a, 0); f(c, 2); f(d, 3); }
  hop(x0, y0, z0, x1, y1, z1, l = 1) { const A = (n, a, b, c, d, m) => this.tam(a, b, c, d, n, m, [0, 0, Math.hypot(b[0] - a[0], b[2] - a[2]), 0, Math.hypot(b[0] - a[0], b[2] - a[2]), Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]), 0, Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2])]);
    A([0, 0, 1], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [l * .8, l]); A([0, 0, -1], [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [l * .8, l]); A([1, 0, 0], [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [l * .8, l]); A([-1, 0, 0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [l * .8, l]); A([0, 1, 0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [l, l]); }
  hinh() { const g = new THREE.BufferGeometry(), A = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); A('position', this.p, 3); A('normal', this.n, 3); A('color', this.c, 3); A('uv', this.u, 2); A('aK', this.k, 4); return g; }
}
const D = (p, o, y) => [p.x + p.nx * o, y, p.z + p.nz * o];
/** Dải chạy quanh nhà, tiết diện đổi theo điểm: f(p, i) -> [mép trong, y dưới, nhô dưới, nhô trên, y trên]. */
export function dai(kh, ds, f, ao = [.62, 1]) {
  const n = ds.length, v = ds.map((p, i) => f(p, i)); let s = 0;
  for (let i = 0; i < n; i++) { const a = ds[i], b = ds[(i + 1) % n], A = v[i], B = v[(i + 1) % n]; if (!A || !B) { s += a.L; continue; }
    const m = [(a.nx + b.nx) / 2, 0, (a.nz + b.nz) / 2], ny = (A[2] - A[3]) / (A[4] - A[1] + .01), uv = [s, A[1], s + a.L, B[1], s + a.L, B[4], s, A[4]];
    const q = (n1, n2, n3, n4, no, l, t) => { const w = [[a, n1], [b, n2], [b, n3], [a, n4]].map(([p, [o, y]]) => D(p, o, y)); kh.tam(w[1], w[0], w[3], w[2], no, l, t || [uv[2], uv[3], uv[0], uv[1], uv[6], uv[7], uv[4], uv[5]]); };
    q([A[2], A[1]], [B[2], B[1]], [B[3], B[4]], [A[3], A[4]], [m[0], ny, m[2]], ao);                                             // mặt ngoài
    q([A[0], A[1]], [B[0], B[1]], [B[2], B[1]], [A[2], A[1]], [0, -1, 0], [.45, .7]); q([A[3], A[4]], [B[3], B[4]], [B[0], B[4]], [A[0], A[4]], [0, 1, 0], [1, .9]); s += a.L; }
}
// ---- kính: nhìn vào thấy phòng (trần, sàn, vách, rèm), đêm sáng đèn từng nhà
export function vatLieuKinh(mo = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: .07, metalness: 0, ior: 2.25, envMapIntensity: 1.5, vertexColors: false, ...mo });
  m.onBeforeCompile = s => { s.uniforms.uDen = uDen;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aK; varying vec4 vK; varying vec2 vU; varying vec3 vP,vN3; flat varying float vI;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vK=aK; vU=uv; vN3=normal; vec4 wq=vec4(position,1.); vI=0.;
      #ifdef USE_INSTANCING
        wq=instanceMatrix*wq; vI=floor(instanceMatrix[3].y*1.7);
      #endif
      vP=(modelMatrix*wq).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vK; varying vec2 vU; varying vec3 vP,vN3; flat varying float vI; uniform float uDen; vec3 trong_; float sang_;
      float h1(float a,float b){ return fract(sin(a*127.1+b*311.7)*43758.5453); }`)
     .replace('#include <color_fragment>', `
      { vec3 N3=normalize(vN3), T3=normalize(cross(vec3(0.,1.,0.),N3)), V3=normalize(vP-cameraPosition); vec3 d=vec3(dot(V3,T3),V3.y,max(.02,-dot(V3,N3))); float R=vK.x, C=vK.y, S=vK.w>1.5?9.:5.; vec2 p=vU*vec2(R,C);
        float tx=(d.x>0.?R-p.x:p.x)/max(abs(d.x),1e-4), ty=(d.y>0.?C-p.y:p.y)/max(abs(d.y),1e-4), tz=S/d.z, t=min(min(tx,ty),tz); vec3 h=vec3(p,0.)+d*t; float mp=floor(vK.z+.5), a=h1(mp,vI), b=h1(vI+3.,mp*1.7);
        vec3 c; float sau=exp(-h.z*.32); vec3 vach=mix(vec3(.78,.72,.64),mix(vec3(.62,.66,.68),vec3(.72,.55,.42),step(.6,b)),step(.55,a));
        if(t==tz){ c=vach; float tu=step(.5,sin(h.x*1.9+a*20.))*step(h.y,1.1+b); c=mix(c,vec3(.30,.20,.13),tu*.8); float tranh=step(abs(h.x-R*(.3+.4*b)),.45)*step(abs(h.y-1.75),.35); c=mix(c,vec3(.25+.5*b,.4,.5-.3*a),tranh); }
        else if(t==ty) c=d.y>0.?vec3(.95,.93,.9):mix(vec3(.46,.31,.2),vec3(.6,.57,.52),step(.5,b)); else c=vach*.86;
        float den=step(vK.w>1.5?-.1:.44,fract(a*7.31+b)); float dc=length(h-vec3(R*.5,C,S*.45)); sang_=den*(.35+1.5/(1.+dc*dc*.55)); if(t==ty&&d.y>0.) sang_+=den*1.6*smoothstep(.32,.18,length(h.xz-vec2(R*.5,S*.45)));
        trong_=c; float ngay=.05+.5*sau;
        float rem=vK.w>.5?0.:smoothstep(R*.24*(.3+a),R*.24*(.3+a)-.04,min(p.x,R-p.x)*(b>.8?.3:1.)); vec3 vai=mix(vec3(.86,.84,.8),vec3(.55,.52,.5),step(.7,b))*(.8+.2*sin(p.x*17.)*smoothstep(140.,50.,length(vP-cameraPosition))); trong_=mix(trong_*ngay,vai*.46,rem*.85); sang_=mix(sang_,den*.55,rem);
        diffuseColor.rgb=trong_*.8+vec3(.004,.012,.016); trong_=mix(c,vai,rem);
      }`)
     .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=trong_*mix(vec3(1.,.72,.42),vec3(1.,.86,.68),h1(vI,floor(vK.z+.5)+9.))*sang_*(uDen*.62+(vK.w>1.5?.22:.035));'); };
  m.customProgramCacheKey = () => 'kinh'; return m;
}
const daMat = () => { const m = new THREE.MeshStandardMaterial({ color: '#efe5d6', roughness: .55, vertexColors: true, side: THREE.DoubleSide }); // đá travertine vân chéo
  m.onBeforeCompile = s => { s.uniforms.uDen = uDen; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvU=uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
    varying vec2 vU; uniform float uDen; float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y); }`)
    .replace('#include <color_fragment>', '#include <color_fragment>\n{ vec2 q=mat2(.86,.5,-.5,.86)*vU; float v=ns(q*vec2(.5,5.))*.5+ns(q*vec2(1.3,13.))*.3+ns(q*vec2(4.,30.))*.2; diffuseColor.rgb*=mix(vec3(.80,.74,.66),vec3(1.04,1.02,1.),smoothstep(.25,.7,v)); vec2 j=abs(fract(vU/vec2(2.4,1.2))-.5); diffuseColor.rgb*=1.-.16*smoothstep(.4935,.4965,max(j.x,j.y)); }')
    .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.72,.45)*uDen*.16*smoothstep(15.,2.,vU.y);'); }; m.customProgramCacheKey = () => 'da'; return m; };
export const vl = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .8, vertexColors: true, side: THREE.DoubleSide, ...o });
export const sang = (m, he) => { m.onBeforeCompile = s => { s.uniforms.uDen = uDen; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDen;').replace('#include <emissivemap_fragment>', `totalEmissiveRadiance=emissive*(${he});`); }; m.customProgramCacheKey = () => 'sang' + he; return m; };

/** Dựng cả toà. Trả về nhóm và các vật liệu cần đổi theo giờ. */
export function dungToa(scene, nho, bangQuangCao) {
  const G = new THREE.Group(); scene.add(G);
  const them = (g, m, bong = true) => { const o = new THREE.Mesh(g, m); o.castShadow = bong; o.receiveShadow = true; G.add(o); return o; };
  const M = { trang: vl('#f4f2ee', { roughness: .5 }), tuong: vl('#544f4a', { roughness: .78 }), tuongSang: vl('#c99a6c', { roughness: .7 }), khung: vl('#24262a', { roughness: .45, metalness: .3 }), kinh: vatLieuKinh(), lanCan: new THREE.MeshStandardMaterial({ color: '#8fd0cf', roughness: .06, transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.4 }),
    vang: sang(vl('#e3b469', { roughness: .5, emissive: '#ffab45' }), '.32+uDen*1.7'), da: daMat(), go: vl('#c98a5e', { map: nap('san-d'), roughness: .75 }), nan: vl('#b57a4c', { roughness: .8 }), la: vl('#5f8f3a', { roughness: 1 }), dong: vl('#d79a3f', { roughness: .32, metalness: .75 }), den: sang(vl('#fff4df', { emissive: '#ffe3b4' }), '.25+uDen*2.2') };

  // ---- một tầng: tường, cửa sổ, ban công. Mỗi gian 3,6 m, thứ tự lặp như phối cảnh: ban công, cửa sổ, lô gia, cửa sổ
  const B1 = bien(THAP, .8), n = THAP.length, H = 3.45, tuong = new Khoi(), am = new Khoi(), khung = new Khoi(), kinh = new Khoi(), rao = new Khoi(); let phong = 1;
  for (let e = 0; e < n; e++) {
    const c = B1.filter(p => p.canh === e), d = B1[(B1.indexOf(c[c.length - 1]) + 1) % B1.length], a = c[0], L = Math.hypot(d.x - a.x, d.z - a.z), ux = (d.x - a.x) / L, uz = (d.z - a.z) / L, nx = a.nx, nz = a.nz, P = (t, o, y) => [a.x + ux * t + nx * o, y, a.z + uz * t + nz * o];
    // tấm phẳng quay ra ngoài, t0..t1 dọc cạnh
    const T = (k, t0, t1, o, y0, y1, m, R) => k.tam(P(t1, o, y0), P(t0, o, y0), P(t0, o, y1), P(t1, o, y1), [nx, 0, nz], m || [.95, .62], [0, 0, 1, 0, 1, 1, 0, 1], R || [1, 1, 0, 0]);
    const ngang = (k, t, o0, o1, y0, y1, dau, m) => k.tam(P(t, dau > 0 ? o0 : o1, y0), P(t, dau > 0 ? o1 : o0, y0), P(t, dau > 0 ? o1 : o0, y1), P(t, dau > 0 ? o0 : o1, y1), [ux * dau, 0, uz * dau], m || [.8, .5]);
    const nam = (k, t0, t1, o0, o1, y, len, l) => k.tam(P(t1, len ? o1 : o0, y), P(t0, len ? o1 : o0, y), P(t0, len ? o0 : o1, y), P(t1, len ? o0 : o1, y), [0, len ? 1 : -1, 0], [l, l]);
    if (e === 3) { T(kinh, 0, L, -1.2, .1, H, 0, [L, 3.2, phong++, 0]); continue; }
    const m = Math.max(1, Math.round(L / 3.6)), w = L / m;
    for (let i = 0; i < m; i++) { const t0 = i * w, t1 = t0 + w, ki = e === 2 || e === 4 ? 1 : (i + e) % 4;
      if (ki % 2) { // cửa sổ đôi
        const a0 = t0 + w * .2, a1 = t1 - w * .2, y0 = .55, y1 = 2.95; T(tuong, t0, a0, 0, 0, H); T(tuong, a1, t1, 0, 0, H); T(tuong, a0, a1, 0, 0, y0, [.95, .95]); T(tuong, a0, a1, 0, y1, H, [.7, .6]);
        T(kinh, a0, a1, -.16, y0, y1, 0, [a1 - a0, 2.4, phong++, 0]); ngang(tuong, a0, -.16, 0, y0, y1, 1); ngang(tuong, a1, -.16, 0, y0, y1, -1); nam(tuong, a0, a1, -.16, 0, y0, 1, 1); nam(tuong, a0, a1, -.16, 0, y1, 0, .5);
        const g = a0 + (a1 - a0) * .56; T(khung, g - .04, g + .04, -.1, y0, y1); T(khung, a0, a1, -.1, 1.02, 1.09); for (const q of [a0, a1 - .06]) T(khung, q, q + .06, -.1, y0, y1); T(khung, a0, a1, -.1, y1 - .06, y1); T(khung, a0, a1, -.1, y0, y0 + .06);
      } else { // ban công hoặc lô gia lùi 1,5 m
        const lam = ki === 0 ? w * .16 : 0, a0 = t0 + w * .06, a1 = t1 - w * .06 - lam, s = -1.5, k = ki ? am : tuong; T(tuong, t0, a0, 0, 0, H); T(tuong, a1 + lam, t1, 0, 0, H); T(tuong, a0, a1 + lam, 0, 3.05, H, [.7, .6]);
        if (lam) for (let y = .1; y < 3; y += .19) T(khung, a1, a1 + lam, -.05 - .04, y, y + .11, [.5, 1]); if (lam) T(khung, a1, a1 + lam, -.12, 0, 3.05, [.35, .3]);
        T(kinh, a0 + .5, a1, s, .1, 2.6, 0, [a1 - a0 - .5, 2.5, phong++, 0]); T(k, a0, a0 + .5, s, 0, 3.05, [.7, .45]); T(k, a0 + .5, a1, s, 2.6, 3.05, [.5, .4]); T(khung, (a0 + a1) / 2 + .2, (a0 + a1) / 2 + .28, s + .05, .1, 2.6);
        ngang(k, a0, s, 0, 0, 3.05, 1); ngang(k, a1, s, 0, 0, 3.05, -1); nam(tuong, a0, a1, s, 0, .06, 1, .85); nam(am, a0, a1, s, 0, 3.05, 0, .7); T(rao, a0, a1, .02, .15, 1.2); T(khung, a0, a1, .03, 1.18, 1.23, [1, 1]);
      } }
  }
  for (let i = 0; i < B1.length; i++) { const p = B1[i], q = B1[(i + 1) % B1.length]; if (p.canh >= 0) continue; const no = [(p.nx + q.nx) / 2, 0, (p.nz + q.nz) / 2]; // góc bo: kính suốt chiều cao
    kinh.tam(D(q, -.12, .3), D(p, -.12, .3), D(p, -.12, 3.1), D(q, -.12, 3.1), no, [1, 1], [0, 0, 1, 0, 1, 1, 0, 1], [p.L, 2.8, phong + (i >> 1), 0]); for (const [a, b] of [[0, .3], [3.1, H]]) tuong.tam(D(q, 0, a), D(p, 0, a), D(p, 0, b), D(q, 0, b), no, [.8, .7]); if (i % 2 === 0) khung.tam(D(p, -.06, .3), [p.x - p.nx * .06 - p.nz * .07, .3, p.z - p.nz * .06 + p.nx * .07], [p.x - p.nx * .06 - p.nz * .07, 3.1, p.z - p.nz * .06 + p.nx * .07], D(p, -.06, 3.1), no); }
  const thuong = TANG.filter(t => !t.vang), MT = new THREE.Matrix4();
  const nhan = (kh, m, ds, bong = true, dayY = 0) => { const g = kh.hinh(), o = new THREE.InstancedMesh(g, m, ds.length); ds.forEach((t, i) => o.setMatrixAt(i, MT.makeScale(1, dayY ? 1 : t.h / H, 1).setPosition(0, t.y, 0))); o.castShadow = bong; o.receiveShadow = true; o.frustumCulled = false; G.add(o); return o; };
  nhan(tuong, M.tuong, thuong); nhan(am, M.tuongSang, thuong, false); nhan(khung, M.khung, thuong, false); nhan(kinh, M.kinh, thuong, false); nhan(rao, M.lanCan, thuong, false).renderOrder = 2;

  // ---- dải trắng quanh mỗi tầng: bốn mẫu bậc xiên, xen kẽ theo tầng
  const B2 = bien(THAP, .55), KIEU = [[.45, -.5, .3], [.66, -.42, 1.16], [.66, -1.16, .42], [.55, -.4, .8]]; // nhô, dưới, trên
  for (let k = 0; k < 4; k++) {
    const moc = [], kh = new Khoi(); let s = 0, tr0 = k % 3; while (s < B2.dai) { const l = tron(5, 13); moc.push([s, tr0]); s += l; tr0 = tr0 === 0 ? 1 + (rnd() * 3 | 0) : 0; } moc[moc.length - 1][1] = moc[0][1];
    const f = p => { if (p.canh === 3) return KIEU[0]; let j = 0; while (j < moc.length - 1 && moc[j + 1][0] <= p.s) j++; const A = KIEU[moc[Math.max(0, j - 1)][1]], B = KIEU[moc[j][1]], u = THREE.MathUtils.clamp((p.s - moc[j][0]) / 1.1, 0, 1), r = A.map((v, i) => tr(v, B[i], u)); if (p.canh < 0) return [Math.max(r[0], .62), Math.min(r[1], -.42), Math.max(r[2], .82)]; return r; };
    dai(kh, B2, p => { const [o, a, b] = f(p); return [-.25, a, o, o, b]; }); nhan(kh, M.trang, [...thuong.filter((t, i) => i % 4 === k), ...(k === 1 ? [{ y: MAI + .1, h: H }] : [])], true, 1);
  }
  // ---- hai tầng lánh nạn: khoảng hở hai tầng, nan vàng hắt sáng
  { const v = new Khoi(), t = new Khoi(), kg = new Khoi(); dai(v, B2, () => [-1.3, .4, -1.1, -1.1, 4.7], [1, .75]); dai(t, B2, p => [-1.4, -.5, .7, .55, p.canh < 0 ? 1.0 : .55]); dai(t, B2, () => [-1.4, 4.25, .45, .75, 5.02]); dai(kg, B2, (p, i) => i % 3 === 0 || i % 3 === 1 ? [-.6, .5, -.3, -.3, 4.3] : null, [.5, .9]);
    const ds = TANG.filter(x => x.vang); nhan(v, M.vang, ds, false, 1); nhan(t, M.trang, ds, true, 1); const cot = new Khoi(); B2.forEach((p, i) => { if (i % 7) return; const a = D(p, -.35, .4), b = D(p, -.35, 4.3); cot.hop(a[0] - .18, .4, a[2] - .18, a[0] + .18, 4.3, a[2] + .18); }); nhan(cot, M.dong, ds, false, 1); }
  // ---- dải lam đứng trên khối đế
  { const k = new Khoi(), t = new Khoi(); dai(k, B2, () => [-.8, SAN, -.35, -.35, 15.7], [.35, .5]); const b = bien(THAP, .3); b.forEach(p => { const q = { ...p }; k.tam([p.x + p.nx * .05 - p.nz * .06, SAN, p.z + p.nz * .05 + p.nx * .06], [p.x + p.nx * .05 + p.nz * .06, SAN, p.z + p.nz * .05 - p.nx * .06], [p.x + p.nx * .05 + p.nz * .06, 15.7, p.z + p.nz * .05 - p.nx * .06], [p.x + p.nx * .05 - p.nz * .06, 15.7, p.z + p.nz * .05 + p.nx * .06], [q.nx, 0, q.nz], [1.2, 1.5]); }); them(k.hinh(), M.khung); }

  // ---- khối đế: hai tầng kính, đá uốn lượn ôm ra ngoài
  { const b = bien(DE, .7), da = new Khoi(), k = new Khoi(), tr1 = new Khoi(), LL = b.dai, g = (s, c, r) => { let d = Math.abs(((s - c) % LL + LL) % LL); d = Math.min(d, LL - d); return Math.exp(-d * d / (r * r)); };
    const S0 = b.find(p => p.canh === 1).s; // đầu mặt phố trước cánh Q
    const U = [S0 + 31, S0 + 58, S0 + 92, S0 - 24, S0 + 128, S0 + 165];           // chỗ đá cuộn xuống tận đất
    const xuong = s => U.reduce((a, c, i) => a + g(s, c, i % 2 ? 3 : 4.4), 0), nho_ = s => .5 + .5 * Math.sin(s * .13) + .35 * Math.sin(s * .31 + 1);
    dai(da, b, p => { const u = Math.min(1, xuong(p.s)), o = 1.0 + nho_(p.s) * 1.0; return [-2.4, tr(5.2 + .5 * Math.sin(p.s * .16), .2, sm(u, .25, .95)), tr(o, .2, u), o * .8, 7.6 + .7 * Math.sin(p.s * .11 + 2) + u * 1.2]; }, [.8, 1]);
    dai(da, b, p => { const u = Math.min(1, xuong(p.s + 9)), o = .9 + nho_(p.s + 14) * 1.1; return [-2, tr(11.0 + .4 * Math.sin(p.s * .14 + 1), 7.6, sm(u, .4, 1)), o * .8, o * 1.1, 14.3 + .8 * Math.sin(p.s * .09) + .4 * u]; }, [.72, 1]);
    for (const [y0, y1, o] of [[.15, 6, -1.6], [7.4, 11.6, -.5]]) for (let i = 0; i < b.length; i += 5) { const p = b[i], q = b[Math.min(i + 5, b.length) % b.length], no = [p.nx + q.nx, 0, p.nz + q.nz], l = Math.hypot(...no); const A = D(q, o, y0), B = D(p, o, y0), w = Math.hypot(A[0] - B[0], A[2] - B[2]); k.tam(A, B, D(p, o, y1), D(q, o, y1), no.map(v => v / l), [1, 1], [0, 0, 1, 0, 1, 1, 0, 1], [w * 1.0, y1 - y0, i / 5 + y0 * 31 | 0, 2]); tr1.hop(B[0] - .07, y0, B[2] - .07, B[0] + .07, y1, B[2] + .07); }
    them(da.hinh(), M.da); const kk = vatLieuKinh(); them(k.hinh(), kk, false); them(tr1.hinh(), M.khung, false);
    const sh = new THREE.Shape(b.map(p => new THREE.Vector2(p.x, -p.z))), sg = new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2); const dem = sg.attributes.position.count; sg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(dem * 3).fill(1), 3)); { const u = sg.attributes.uv; for (let i = 0; i < dem; i++) u.setXY(i, u.getX(i) / 5, u.getY(i) / 5); }
    them(sg.clone().translate(0, SAN, 0), M.go, false); them(sg.clone().translate(0, 6.6, 0), vl('#d9d2c6'), false);
    // biển hiệu và bảng quảng cáo
    const chu = (t, w, h, mau, x, y, z, ry, dem) => { const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const g2 = c.getContext('2d'); g2.fillStyle = '#fff'; g2.font = `600 ${c.height * .7}px "Mona Sans",sans-serif`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(t, 512, c.height * .53, 1000); const tx = new THREE.CanvasTexture(c); tx.anisotropy = 8; const m = sang(new THREE.MeshStandardMaterial({ color: mau, alphaMap: tx, transparent: true, emissive: dem, depthWrite: false, roughness: .4, metalness: .4 }), '.05+uDen*2.'), o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; o.renderOrder = 1; G.add(o); return o; };
    chu('ORIVABAY', 11, 1.5, '#4c4a46', -19, 3.1, -41.55, Math.PI, '#ffe7bd'); const tg = new Khoi(); tg.hop(-26.5, 0, -41.5, -11.5, 4.6, -40.9); them(tg.hinh(), M.da);
    if (bangQuangCao) { const t = new THREE.TextureLoader().load(bangQuangCao); t.colorSpace = THREE.SRGBColorSpace; const a = -Math.PI * .75, m = sang(new THREE.MeshStandardMaterial({ map: t, roughness: .3, emissive: '#fff', emissiveMap: t }), '.12+uDen*.5'); m.onBeforeCompile = (f => s => { f(s); s.fragmentShader = s.fragmentShader.replace('totalEmissiveRadiance=emissive*(', 'totalEmissiveRadiance=diffuseColor.rgb*('); })(m.onBeforeCompile); const v = new THREE.Vector3(-32.7, 10.6, -34.7), N = new THREE.Vector3(Math.sin(a), 0, Math.cos(a)); const kg = new THREE.Mesh(new THREE.BoxGeometry(12.6, 7.4, 1.1), vl('#f2efe9', { vertexColors: false })); kg.position.copy(v).addScaledVector(N, 1.6); kg.rotation.y = a; kg.castShadow = true; const o = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 6.5), m); o.position.copy(v).addScaledVector(N, 2.18); o.rotation.y = a; G.add(kg, o); } }

  // ---- tầng hồ bơi, mái
  const go = new Khoi(), da2 = new Khoi(), tham = new Khoi(), bui = [], cay = [], vong = [], hoa = [];
  const mang = (kh, x0, z0, x1, z1, y, l = 1, h = .5) => kh.hop(x0, y, z0, x1, y + h, z1, l);
  const buiCay = (x, y, z, r, mau) => bui.push([x, y, z, r, mau]), dayBui = (x0, z0, x1, z1, y, n, r = .8, mau) => { for (let i = 0; i < n; i++) { const u = rnd(); buiCay(tr(x0, x1, u) + tron(-.5, .5), y, tr(z0, z1, u) + tron(-.5, .5), r * tron(.65, 1.25), mau ?? (rnd() < .22 ? 1 + (rnd() * 3 | 0) : 0)); } };
  const nuoc = [];
  const hoBoi = (x0, z0, x1, z1, y) => { const s = new THREE.Shape(); const r = 3; s.moveTo(x0 + r, -z0); s.lineTo(x1 - r, -z0); s.quadraticCurveTo(x1, -z0, x1, -z0 - r); s.lineTo(x1, -z1 + r); s.quadraticCurveTo(x1, -z1, x1 - r, -z1); s.lineTo(x0 + r, -z1); s.quadraticCurveTo(x0, -z1, x0, -z1 + r); s.lineTo(x0, -z0 - r); s.quadraticCurveTo(x0, -z0, x0 + r, -z0); nuoc.push(new THREE.ShapeGeometry(s, 8).rotateX(-Math.PI / 2).translate(0, y, 0)); };
  hoBoi(10, -28.6, 52, -17.5, SAN + .75); hoBoi(-27, 33, -20, 36, -9); mang(da2, 9.4, -17.5, 53, -16.9, SAN, 1, .8); mang(da2, 9.3, -29.2, 53, -28.6, SAN, 1, .72); mang(da2, 9.2, -29.2, 10, -16.9, SAN, 1, .8); mang(da2, 52.2, -29.2, 53, -16.9, SAN, 1, .8);
  for (let i = 0; i < 11; i++) { const x = 14 + i * 3.3; tham.hop(x, SAN + .1, -15.6, x + .7, SAN + .42, -13.8); tham.hop(x, SAN + .42, -13.9, x + .7, SAN + .95, -13.7); if (i % 3 === 1) cay.push([x + 1.7, -15.2, 3.4, 7, SAN - .2]); }
  for (const [x, z, h, l] of [[6, -24, 7.5, 7], [3.5, -28, 6.5, 7], [1, -32, 7, 7], [-6, -33.6, 6, 7], [57, -26, 7, 7], [57.5, -14, 6.5, 7], [-32, -31, 6.5, 7], [-32, -12, 6, 7], [-32, 6, 6.5, 7]]) { cay.push([x, z, h, l, SAN]); dayBui(x - 1.4, z - 1, x + 1.4, z + 1, SAN, 5, .9); }
  dayBui(-2, -34.6, -26, -34.8, SAN + .1, 34, .8); dayBui(54.5, -27, 59, 12, SAN + .1, 40, .9); dayBui(-33, -30, -33, 22, SAN + .1, 40, .8);
  // vườn mái cánh Q: suối quanh đảo gỗ, chòi mái cỏ, giàn nan gỗ
  const Y = MAI + .25, mai = bien(THAP, .8), ms = new THREE.ShapeGeometry(new THREE.Shape(mai.map(p => new THREE.Vector2(p.x, -p.z)))).rotateX(-Math.PI / 2); { const c = ms.attributes.position.count, u = ms.attributes.uv; ms.setAttribute('color', new THREE.BufferAttribute(new Float32Array(c * 3).fill(1), 3)); for (let i = 0; i < c; i++) u.setXY(i, u.getX(i) / 5, u.getY(i) / 5); } them(ms.translate(0, Y, 0), M.go);
  { const kr = new Khoi(), tv = new Khoi(); dai(kr, mai, p => p.canh === 3 ? null : [.28, Y + .6, .3, .3, Y + 1.85], [1, 1]); const o = them(kr.hinh(), M.lanCan, false); o.renderOrder = 3; dai(tv, mai, () => [.24, Y + 1.83, .36, .36, Y + 1.9]); them(tv.hinh(), M.khung, false); }
  const van = (cx, cz, rx, rz, w, y, lech = 0, tu = 0, den2 = 2 * Math.PI) => { const s = new THREE.Shape(), N = 70, f = (a, k) => { const r = 1 + .1 * Math.sin(a * 3 + lech) + .06 * Math.sin(a * 5 + 1); return [cx + Math.cos(a) * (rx * r + k), -(cz + Math.sin(a) * (rz * r + k))]; }; for (let i = 0; i <= N; i++) s[i ? 'lineTo' : 'moveTo'](...f(tu + (den2 - tu) * i / N, w)); for (let i = N; i >= 0; i--) s.lineTo(...f(tu + (den2 - tu) * i / N, 0)); return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2).translate(0, y, 0); };
  const suoi = [van(-15.6, -13, 5.4, 7.6, 1.9, Y + .1), van(-24.6, 3, 1.4, 5.5, 1.3, Y + .1, 2, -1.7, 1.7), van(-24.6, 13, 1.2, 4.5, 1.2, Y + .1, 1, 1.4, 4.7)], loi = van(-15.6, -13, 8.6, 11.2, 2.0, Y + .05, .3);
  for (let i = 0; i < 190; i++) { const a = rnd() * 6.283; if (a > 1.35 && a < 1.75) continue; const k = tron(.94, 1.05); buiCay(-15.6 + Math.cos(a) * 8.1 * k, Y, -13 + Math.sin(a) * 10.4 * k, tron(.45, .95), rnd() < .5 ? 0 : 1 + (rnd() * 3 | 0)); }
  for (const [x, z, h, l] of [[-12.4, -14, 8.6, 7], [-19.8, -13, 5, 7], [-8.8, -11, 5.6, 7], [-16, -23.6, 4.6, 7], [-23.4, -14, 4.6, 3], [-7, -18, 4.8, 3], [-15, -6.8, 6.5, 7], [-20.6, -21, 5.5, 7], [-8.4, -3.4, 5, 3], [-9, -22, 4.5, 3], [-6.6, 2, 5, 7]]) cay.push([x, z, h, l, Y]);
  { const h = new Khoi(); h.hop(-13.6, Y, -11.6, -9.4, Y + 3, -5.4); h.hop(-25, Y, 6, -6, Y + 3.4, 23, .8); h.hop(2, Y, 3.5, 8, Y + 4.4, 12, .7); h.hop(8, Y, 5, 14.5, Y + 3.6, 13, .8); h.hop(36, Y, 5, 46, Y + 3, 14, .9); them(h.hinh(), M.tuong); mang(tham, -13.9, -11.9, -9.1, -5.1, Y + 3, 1, .25);
    const la = new Khoi(); la.hop(-13.8, Y + 3, -11.8, -9.2, Y + 3.3, -5.2); la.hop(35.7, Y + 3, 4.7, 46.3, Y + 3.3, 14.3); them(la.hinh(), M.la); for (let z = 5.6; z < 23.6; z += .5) go.hop(-25.6, Y + 3.5, z, -5.4, Y + 3.72, z + .3, 1.15); for (const [a, b, c, d] of [[-25.8, 5.4, -5.2, 5.4], [-25.8, 23.6, -5.2, 23.6], [-25.8, 5.4, -25.8, 23.6], [-5.2, 5.4, -5.2, 23.6]]) dayBui(a, b, c, d, Y + 3.2, 24, .75, 0); dayBui(36, 4.6, 46, 4.6, Y + 2.7, 14, .6, 0); }
  // cánh P: ba tán nấm, lều nắng, bồn cây
  for (const [x, z, h, r] of [[17, -.5, 7, 2.9], [26.5, -2.5, 7.6, 3], [37, -3.2, 8.2, 3.1]]) { const pts = [[.5, 0], [.38, 1], [.34, h * .55], [.5, h * .75], [1.1, h * .9], [r, h - .1], [r, h + .12], [0, h + .16]].map(v => new THREE.Vector2(...v)); const g = new THREE.LatheGeometry(pts, 28).translate(x, Y, z); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); them(g, M.trang); const v = new THREE.TorusGeometry(r + .02, .07, 6, 40).rotateX(Math.PI / 2).translate(x, Y + h, z); v.setAttribute('color', new THREE.BufferAttribute(new Float32Array(v.attributes.position.count * 3).fill(1), 3)); them(v, M.den, false); }
  dayBui(13, 3, 34, 1.2, Y, 34, .8); dayBui(36, 1.5, 49, -1, Y, 22, .9); dayBui(20, -7, 48, -9.6, Y, 16, .5); dayBui(16, 13, 34, 13.6, Y, 22, .8); for (const [x, z, h, l] of [[30, 3, 5.5, 7], [41, 1, 6, 7], [48, 9, 5.5, 7], [22, 9, 5, 3], [47, -4, 4.5, 7], [15, 2, 4.5, 3]]) cay.push([x, z, h, l, Y]);
  for (let i = 0; i < 7; i++) { const x = 18 + i * 4.4, z = -5.4 - i * .5; tham.hop(x, Y, z, x + .8, Y + .7, z + .8); for (const k of [-1, 1.4]) tham.hop(x + k, Y, z + .1, x + k + .5, Y + .45, z + .6); }
  // mặt phố: bồn cây, chà là, giàn che hình quạt
  { const bon = new Khoi(); for (const [a, b] of [[-40, -6], [4, 22], [34, 66]]) { bon.hop(a, 0, -45.6, b, .75, -44.9, .8); bon.hop(a, 0, -42.4, b, .75, -42, .8); tham.hop(a + .1, .3, -44.9, b - .1, .62, -42.4, .35); dayBui(a + 1, -43.7, b - 1, -43.7, .5, (b - a) * 2.2 | 0, .75); for (let x = a + 3; x < b; x += 8.5) cay.push([x, -43.6, tron(8.5, 10.5), 7, .3]); } them(bon.hinh(), M.da);
    dayBui(-38.5, -36, -38.5, 26, 0, 60, .9); dayBui(66, -28, 66, 18, 0, 50, .9); for (let z = -32; z < 26; z += 11) cay.push([-39.5, z, tron(7, 9), 7, 0], [67, z, tron(7, 9), [2, 3][rnd() * 2 | 0], 0]); dayBui(-30, 33, 60, 25, 0, 60, .9);
    const q = new Khoi(), kq = new Khoi(); for (const [cx, cz, R, H0, rot] of [[1, -40, 6.2, 5.6, 0], [10, -39.4, 4.6, 4.4, .5], [28, -39.6, 5.4, 5, -.2]]) for (let i = 0; i < 9; i++) { const a = rot + (i - 4) * .3, ca = Math.sin(a), sa = -Math.cos(a), a2 = a + .3, f = t => [t < .45 ? .25 + t * .3 : .385 + ((t - .45) / .55) ** 1.4 * (R - .4), t < .45 ? t / .45 * H0 * .62 : H0 * (.62 + .38 * Math.sin((t - .45) / .55 * 1.9))]; for (let j = 0; j < 12; j++) { const [r0, y0] = f(j / 12), [r1, y1] = f((j + 1) / 12), v = (r, y, w) => [cx + ca * r - sa * w, y, cz + sa * r + ca * w]; q.tam(v(r0, y0, -.09), v(r0, y0, .09), v(r1, y1, .09), v(r1, y1, -.09), [0, 1, 0], [.9, 1]); q.tam(v(r0, y0 - .25, 0), v(r0, y0, 0), v(r1, y1, 0), v(r1, y1 - .25, 0), [sa, 0, -ca], [.8, .9]); if (i < 8 && j > 5) kq.tam([cx + ca * r0, y0, cz + sa * r0], [cx + Math.sin(a2) * r0, y0, cz - Math.cos(a2) * r0], [cx + Math.sin(a2) * r1, y1, cz - Math.cos(a2) * r1], [cx + ca * r1, y1, cz + sa * r1], [0, 1, 0]); } } them(q.hinh(), M.dong); const o = them(kq.hinh(), M.lanCan, false); o.renderOrder = 2; }
  them(go.hinh(), M.nan); them(da2.hinh(), M.da); them(tham.hinh(), vl('#f3efe6')); { const c = loi.attributes.position.count; loi.setAttribute('color', new THREE.BufferAttribute(new Float32Array(c * 3).fill(.62), 3)); them(loi, vl('#c9c6bf'), false); }
  // nước hồ: vân sáng lay động
  { const m = vatLieuNuoc(); const g = mergeGeometries([...nuoc, ...suoi].map(x => { const y = x.index ? x.toNonIndexed() : x; y.deleteAttribute('uv'); return y; })); const o = new THREE.Mesh(g, m); o.receiveShadow = true; G.add(o); }
  // vòng sáng trong suối
  { const v = []; for (const [x, z] of [[-9.2, -8], [-10, -19], [-15.8, -22], [-21.8, -17.5], [-22, -9.5], [-24, 1], [-24.2, 8.5]]) for (const r of [.32, .66]) v.push(new THREE.RingGeometry(r, r + .1, 24).rotateX(-Math.PI / 2).translate(x, Y + .16, z)); const g = mergeGeometries(v); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); them(g, M.den, false); }
  trongCay(G, bui, cay, nho);
  // người đi dạo, cho thấy tỉ lệ
  G.add(nguoi([[-14, -31, -4, -29, Y, 3], [20, -8, 46, -6, Y, 6], [36, -13.4, 54, -12, SAN, 4], [-38, -41, 64, -39.4, 0, 22], [-40, -47.4, 66, -46.2, 0, 16]]));
  G.add(cayXanh(cay.filter(x => x[3] !== 7), true));
  return { G, M };
}
/** Người đi bộ: dáng đang bước, áo quần nhiều màu trầm. ds: [x0, z0, x1, z1, y, số người] */
export function nguoi(ds) {
  const P = [], khoi = (g, k) => { const x = g.index ? g.toNonIndexed() : g; x.deleteAttribute('uv'); const n = x.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.fill(k, i * 3, i * 3 + 3); x.setAttribute('aP', new THREE.BufferAttribute(new Float32Array(n).fill(k), 1)); P.push(x); }, R = (r0, r1, h) => new THREE.CylinderGeometry(r0, r1, h, 7);
  khoi(R(.075, .055, .82).rotateX(.24).translate(.08, .43, .09), 1); khoi(R(.075, .055, .82).rotateX(-.24).translate(-.08, .43, -.09), 1); khoi(new THREE.BoxGeometry(.09, .06, .24).translate(.08, .03, .22), 3); khoi(new THREE.BoxGeometry(.09, .06, .24).translate(-.08, .03, -.14), 3);
  khoi(R(.17, .13, .56).scale(1, 1, .62).translate(0, 1.1, 0), 0); khoi(new THREE.SphereGeometry(.17, 8, 5).scale(1.08, .42, .62).translate(0, 1.38, 0), 0); khoi(R(.045, .035, .56).rotateX(-.3).rotateZ(.1).translate(.21, 1.12, -.07), 0); khoi(R(.045, .035, .56).rotateX(.3).rotateZ(-.1).translate(-.21, 1.12, .07), 0);
  khoi(R(.045, .05, .1).translate(0, 1.46, 0), 2); khoi(new THREE.SphereGeometry(.095, 9, 7).scale(.9, 1.15, 1).translate(0, 1.59, 0), 2); khoi(new THREE.SphereGeometry(.104, 9, 6, 0, 6.3, 0, 1.75).scale(.95, 1.12, 1.05).translate(0, 1.61, -.012), 3);
  const q = []; for (const [x0, z0, x1, z1, y, k] of ds) for (let i = 0; i < k; i++) { const x = tron(x0, x1), z = tron(z0, z1), a = (Math.abs(x1 - x0) > Math.abs(z1 - z0) ? Math.PI / 2 : 0) + (rnd() < .5 ? Math.PI : 0) + tron(-.25, .25); q.push([x, y, z, a]); if (rnd() < .45) q.push([x + Math.cos(a) * .6, y, z - Math.sin(a) * .6, a + .06]); }
  const g = mergeGeometries(P), n = q.length, ao = new Float32Array(n * 3), qu = new Float32Array(n * 3), m = new THREE.MeshStandardMaterial({ roughness: .9 }), o = new THREE.InstancedMesh(g, m, n), C = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0), A = ['#e9e6de', '#39455a', '#8d5a4a', '#c5b190', '#5d7371', '#2b2d31', '#a9b6c2', '#6f6a80'], B = ['#23272f', '#3b4a63', '#5a5148', '#8a8272'];
  q.forEach(([x, y, z, a], i) => { const k = tron(.93, 1.05); o.setMatrixAt(i, M.compose(new THREE.Vector3(x, y, z), Q.setFromAxisAngle(U, a), new THREE.Vector3(k, k, k))); C.set(A[rnd() * 8 | 0]).toArray(ao, i * 3); C.set(B[rnd() * 4 | 0]).toArray(qu, i * 3); });
  g.setAttribute('aAo', new THREE.InstancedBufferAttribute(ao, 3)); g.setAttribute('aQu', new THREE.InstancedBufferAttribute(qu, 3));
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aP; attribute vec3 aAo,aQu; varying vec3 vN2;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvN2=aP<.5?aAo:aP<1.5?aQu:aP<2.5?vec3(.52,.30,.20):vec3(.02,.018,.016);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vN2;').replace('#include <color_fragment>', 'diffuseColor.rgb=vN2;'); };
  o.castShadow = o.receiveShadow = true; o.frustumCulled = false; return o;
}
/** Nước hồ: vân sáng lay động. */
export function vatLieuNuoc(mau = '#35b9c4') { const m = new THREE.MeshPhysicalMaterial({ color: mau, roughness: .05, ior: 1.33, side: THREE.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.uGiay = uGiay; s.uniforms.uDen = uDen; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vW; uniform float uGiay,uDen; float cs(vec2 p){ float t=uGiay*.7; vec2 i=p; float c=0.; for(int n=0;n<4;n++){ float q=t*(1.-3.5/float(n+1)); i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x)); c+=1./length(vec2(p.x/(sin(i.x+q)/.005),p.y/(cos(i.y+q)/.005))); } c/=4.; c=1.17-pow(c,1.4); return pow(abs(c),8.); }`)
        .replace('#include <color_fragment>', '#include <color_fragment>\nfloat ca=min(1.,cs(mod(vW.xz*1.1,6.2831)-250.)); diffuseColor.rgb=mix(diffuseColor.rgb*.75,vec3(.75,1.,.98),ca*.45); vec2 gg=abs(fract(vW.xz/1.6)-.5); diffuseColor.rgb*=1.-.1*smoothstep(.47,.49,max(gg.x,gg.y));')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(normal+(viewMatrix*vec4(sin(vW.x*2.+uGiay)+sin(vW.z*3.1-uGiay*1.3),0.,sin(vW.z*2.3+uGiay*1.1)+sin(vW.x*3.7+uGiay*.8),0.)).xyz*.022);')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*uDen*.85;'); }; return m; }
/** Bụi [x, y, z, bán kính, màu 0..3] và chà là (loại 7 trong danh sách cây). */
export function trongCay(G, bui, cay, nho) {
  const MT = new THREE.Matrix4();
  // bụi cây: chùm lá nhọn quanh một khối cầu, màu theo loài
  const la = (p, n, c, a, b, w, N, l0, l1) => { const d = b.clone().sub(a), s = new THREE.Vector3().crossVectors(d, N).normalize().multiplyScalar(w), g = a.clone().addScaledVector(d, .45); for (const [v, l] of [[a, l0], [g.clone().add(s), l1], [b, l1], [a, l0], [b, l1], [g.clone().sub(s), l1]]) { p.push(...v); n.push(...N); c.push(l, l, l); } };
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z), khoiLa = (p, n, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; };
  const Q = new THREE.Quaternion(), UP = V3(0, 1, 0), C = new THREE.Color();
  { const p = [], n = [], c = [], N = nho ? 90 : 170; for (let i = 0; i < N; i++) { const y = 1 - (i + .5) / N * 1.25, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, d = V3(Math.cos(a) * r, y, Math.sin(a) * r), k = tron(.45, .72), o = d.clone().multiplyScalar(k); la(p, n, c, V3(o.x, o.y * .8 + .3, o.z), V3(o.x, o.y * .8 + .3, o.z).add(d.clone().add(V3(tron(-.5, .5), tron(0, .6), tron(-.5, .5))).normalize().multiplyScalar(tron(.4, .62))), .1, d, .28 + .3 * k, .75 + .3 * y); }
    const mau = ['#577f2f', '#8a5f9e', '#b8324f', '#c2a263'].map(x => new THREE.Color(x)), o = new THREE.InstancedMesh(khoiLa(p, n, c), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: THREE.DoubleSide }), bui.length); bui.forEach(([x, y, z, r, k], i) => { o.setMatrixAt(i, MT.compose(V3(x, y, z), Q.setFromAxisAngle(UP, rnd() * 6), V3(r, r, r))); o.setColorAt(i, C.copy(mau[k]).multiplyScalar(tron(.75, 1.15))); }); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; G.add(o); }
  // chà là: thân vảy, tàu lá cong có lá chét. Cao 1, nhân theo chiều cao thật
  { const p = [], n = [], c = [], pt = [], nt = [], ct = [], N = nho ? 24 : 34, K = nho ? 12 : 18; for (let i = 0; i < N; i++) { const a = i * 2.39996, e = 1.25 - i / N * 1.55, L = tron(.36, .44), f = V3(Math.cos(a), 0, Math.sin(a)), b = V3(-Math.sin(a), 0, Math.cos(a)), P = t => V3(0, .62, 0).addScaledVector(f, L * (Math.cos(e) * t + .12 * t * t)).add(V3(0, L * (Math.sin(e) * t - .62 * t * t), 0));
      for (let j = 1; j < K; j++) { const t = j / K, q = P(t), d = P(Math.min(1, t + .05)).sub(q).normalize(), l = .15 * Math.sin(Math.PI * (t * .82 + .14)); for (const s of [-1, 1]) { const m = q.clone().addScaledVector(b, s * l).addScaledVector(d, l * .75).add(V3(0, -l * .22, 0)); la(p, n, c, q, m, .0062, V3(f.x * .4, .85, f.z * .4), .5, .95 + .12 * e); } } la(p, n, c, P(0), P(.55), .005, V3(0, 1, 0), .6, .7); la(p, n, c, P(.5), P(1), .004, V3(0, 1, 0), .8, .9); }
    for (let j = 0; j < 22; j++) for (let k = 0; k < 9; k++) { const a = (k + j % 2 * .5) / 9 * 6.2832, r = .034 + (j > 18 ? .014 : 0), y = j / 22 * .62, d = V3(Math.cos(a), .3, Math.sin(a)), q = V3(Math.cos(a) * r * .8, y, Math.sin(a) * r * .8); la(pt, nt, ct, q, V3(Math.cos(a) * (r + .012), y + .045, Math.sin(a) * (r + .012)), .015, d, .45, 1); }
    const than = new THREE.CylinderGeometry(.032, .034, .62, 8).toNonIndexed().translate(0, .31, 0), mt = khoiLa([...than.attributes.position.array, ...pt], [...than.attributes.normal.array, ...nt], [...new Array(than.attributes.position.count * 3).fill(.4), ...ct]), ds = cay.filter(x => x[3] === 7);
    for (const [g, m] of [[khoiLa(p, n, c), new THREE.MeshStandardMaterial({ color: '#657f3e', vertexColors: true, roughness: .75, side: THREE.DoubleSide })], [mt, new THREE.MeshStandardMaterial({ color: '#8d6f4e', vertexColors: true, roughness: 1, side: THREE.DoubleSide })]]) { const o = new THREE.InstancedMesh(g, m, ds.length); ds.forEach(([x, z, h,, y], i) => o.setMatrixAt(i, MT.compose(V3(x, y, z), Q.setFromAxisAngle(UP, i * 1.7), V3(h, h, h)))); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; G.add(o); } }
}
