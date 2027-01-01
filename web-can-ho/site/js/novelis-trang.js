// Novelis Quy Nhơn: góc máy, vị trí, phần nền và chi tiết riêng của dự án. Cảnh và trang dùng chung ở canh-3d.js, trang-3d.js.
import * as THREE from 'three';
import { Tep, anh } from './tep.js';
import { dungToa, MAI } from './novelis.js';
import { moTrang } from './trang-3d.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/** Máy ảnh giải từ phối cảnh (dung-3d/quy-nhon/khop.py): x, y, z, quay, ngẩng, nghiêng, ln tiêu cự, dời trục. tam: chỗ toà nhà trong ảnh theo bề ngang. */
const ANH = [
  { id: 31, ten: 'Hoàng hôn từ phố Tây Sơn', gio: 17.45, k: [102.785, 10.799, -77.305, -2.2301, .0663, .0062, -.079, -.6889], ti: .8, tam: .5 },
  { id: 30, ten: 'Góc phố ban ngày', gio: 8.6, k: [49.1, 6.386, -69.061, -2.4687, .741, .0464, .1491, .1893], ti: .8, tam: .45 },
  { id: 46, ten: 'Nhìn từ biển', gio: 17.95, k: [243.671, 2, -521.434, -2.9387, .0863, .0145, 1.1413, -.2551], ti: 16 / 9, tam: .7 },
  { id: 69, ten: 'Vườn trên mái', gio: 8.2, k: [-49.745, 203.739, -45.349, 2.2616, -.3759, -.0137, .147], ti: .8, tam: .5 },
  { id: 39, ten: 'Từ trên cao ra vịnh', gio: 10, k: [-520.928, 270.139, 407.992, .5536, -.0902, -.0261, .5135], ti: 16 / 9, tam: .68 },
  { id: 21, ten: 'Toà nhà và núi', gio: 17.2, k: [59.31, 2, -758.79, -3.361, -.0046, .0021, .907, -.4175], ti: 16 / 9, tam: .69 },
];
/** Chỗ đứng tự do trong mô hình (không có ảnh trùng góc). */
const CHO = {
  mai: { ten: 'Sân thượng', gio: 17.3, p: [-22.8, MAI + 2.7, 2.6], n: [-6, MAI + 1.2, -22], f: 1.25 },
  ho: { ten: 'Hồ bơi', gio: 9.2, p: [11.5, 16.4, -20], n: [50, 14.6, -24.5], nd: [50, 18, -17.5], f: 1.25 },
};

moTrang({ ANH, CHO, CHANG: { anh: ['mai', 'Lên sân thượng'], quay: ['mai', 'Lên sân thượng'], mai: ['ho', 'Xuống hồ bơi'], ho: [2, 'Nhìn từ biển'] },
  dat: 'qn', vt: [13.75, 109.21], pv: 137, tam: [12, 84, -4], bong: [12, 78, -6, 118, 420], kc: [230, 620, 130, 1500, 330], thua: 70, dung: (scene, nho) => dungToa(scene, nho, 'anh/78-n.webp'),
  nen: { ngoai: 'vec3(1.,0.,0.)', yXa: -3.4, song: '.13', duong: 'max(smoothstep(.3,.7,mk.g),step(abs(vW.x-13.),110.)*smoothstep(-47.,-47.4,vW.z)*smoothstep(-66.,-64.,vW.z))',
    lat: 'if(abs(vW.x-13.)<53.&&vW.z>-47.&&vW.z<37.){ vec2 q=abs(fract(vW.xz/1.2)-.5); c=vec3(.56,.53,.49)*(.9+.12*hs(floor(vW.xz/1.2)))*(1.-.25*smoothstep(.47,.49,max(q.x,q.y))); }',
    nuoc: `float ven=exp(-bo_/330.)*smoothstep(1500.,1100.,bo_)*(.8+.4*ns(vW.xz*.004+vec2(0.,uGiay*.01))); vec3 nc=mix(vec3(.012,.085,.13),vec3(.045,.42,.43),min(1.,ven)); if(max(abs(mx.x-.5),abs(mx.y-.5))>.4995) nc=vec3(.012,.085,.13); float bot=nuoc*smoothstep(.90,.72,texture2D(uM,vec2(mu.x,1.-mu.y),2.5).r)*tr; float sb=sin(xaB*90.-uGiay*.7+ns(vW.xz*.03)*6.); bot*=smoothstep(.2,.9,sb*.5+.5)*smoothstep(.25,.6,ns(vW.xz*.45+uGiay*.1)); nc=mix(nc,vec3(.86,.93,.93),clamp(bot,0.,1.)*.8);`,
    den: ` // ánh đèn toà nhà loang trên mặt biển
      vec3 v=normalize(vW-cameraPosition); vec2 g=song(vW.xz)*.05; vec3 r=reflect(v,normalize(vec3(-g.x*.35,1.,-g.y*1.2))); float t=(-12.-vW.z)/(r.z+1e-4); vec2 q=vec2(vW.x+r.x*t-13.,r.y*t); float trong=step(0.,t)*smoothstep(46.,38.,abs(q.x))*step(2.,q.y)*step(q.y,172.);
      float vg=smoothstep(4.,1.,abs(q.y-80.4))+smoothstep(4.,1.,abs(q.y-130.7))+smoothstep(16.,4.,q.y); totalEmissiveRadiance+=nuoc*trong*(vec3(.10,.07,.045)*uDen+vec3(1.,.62,.28)*vg*(.16+uDen*.9));` },
  async them(scene, d, nho, so) {
    { // đá ven bờ
      const a = so(d.da), g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: '#8a7460', roughness: .95, flatShading: true }), a.length / 3), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), C = new THREE.Color(); for (let i = 0; i < p.count; i++) { const v = V().fromBufferAttribute(p, i), k = 1 + .28 * Math.sin(v.x * 4 + v.y * 3) + .2 * Math.sin(v.z * 7 + v.x * 5); p.setXYZ(i, v.x * k, v.y * k * .8, v.z * k); }
      for (let i = 0; i < im.count; i++) { const k = a[i * 3 + 2] / 100; im.setMatrixAt(i, M.compose(V(a[i * 3] / 10, -3 + k * .15, a[i * 3 + 1] / 10), Q.setFromEuler(new THREE.Euler(i % 3 * .3, i * 2.4, i % 5 * .16)), V(k, k * (.7 + i % 4 * .2), k * .8))); im.setColorAt(i, C.setScalar(.7 + i % 7 * .08)); } im.frustumCulled = false; scene.add(im); }
    { // dù trên bãi biển
      const im = new THREE.InstancedMesh(new THREE.ConeGeometry(1.7, .7, 10, 1, true).translate(0, 2.5, 0), new THREE.MeshStandardMaterial({ color: '#f6efe0', side: THREE.DoubleSide, roughness: .9 }), 90), M = new THREE.Matrix4(); let k = 0; const c = document.createElement('canvas'); c.width = c.height = 1024; const im2 = await anh(Tep + 'qn-dat.webp'); const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im2, 0, 0, 1024, 1024); const px = g.getImageData(0, 0, 1024, 1024).data;
      for (let j = 0; j < 9e3 && k < 90; j++) { const z = -120 - (j * 37 % 900), x = -300 + (j * 53 % 620), i = ((z + 3200) / 6.25 | 0) * 1024 + ((x + 3200) / 6.25 | 0), v = px[i * 4]; if (v > 115 && v < 150) im.setMatrixAt(k++, M.setPosition(x, -1.2, z)); } im.count = k; im.frustumCulled = false; scene.add(im); }
  } });
