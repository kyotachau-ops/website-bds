// Khu quanh nhà dựng từ bản đồ thật (OpenStreetMap, Overture), mặt tiền và cây lấy từ ảnh chụp, mẫu quét. Kèm toà nhà mẫu.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { uTroi } from './troi.js';
import { docGoi, anh, Tep } from './tep.js';
let hat = 7; const rnd = () => (hat = (hat * 16807) % 2147483647) / 2147483647;
export const uDen = { value: 0 }, uKhu = { value: 0 };
const W = 6400, sm = THREE.MathUtils.smoothstep;                                                   // cỡ bản đồ, mét
export const nap = (f, srgb = 1) => { const t = new THREE.TextureLoader().load(Tep + f + '.webp'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };


// cỡ thật của mỗi tấm ảnh mặt tiền: rộng, cao (m), phần tầng trệt
const LOP = [[6, 10.5, .33], [6, 10.5, .33], [4.6, 17, .22], [4.4, 17, .22], [4.6, 17, .22], [5.4, 7, 0], [5.4, 7, 0], [6.4, 7, 0], [6, 7, 0], [13, 13.6, 0], [18, 7.4, 0], [5.4, 3.7, 0], [30, 14.4, 0], [32, 7.6, 0], [28, 11.4, 0], [24, 17, 0], [6.4, 7.4, 0], [22, 13.4, 0], [4, 4, 0], [3, 3, 0], [6, 6, 0], [3.2, 3.2, 0]];
export async function anhMatTien(nho) {
  const im = await anh(Tep + 'mat-tien.webp'), n = nho ? 256 : 512, c = document.createElement('canvas'); c.width = 4 * n; c.height = 6 * n; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, c.width, c.height);
  const o = new Uint8Array(n * n * 4 * 22); for (let i = 0; i < 22; i++) o.set(g.getImageData(i % 4 * n, (i >> 2) * n, n, n).data, i * n * n * 4);
  const t = new THREE.DataArrayTexture(o, n, n, 22); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
function vatLieuNha(tex, khoi) { // khoi: nhà phố nhân bản; ngược lại là khối lớn dựng theo đường biên
  const m = new THREE.MeshStandardMaterial({ roughness: .9, envMapIntensity: .75 });
  m.onBeforeCompile = s => { s.uniforms.uDen = uDen; s.uniforms.uT = { value: tex };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vF; varying vec3 vC,vWn; ' + (khoi ? 'attribute vec4 aK; attribute vec4 aL;' : 'attribute vec4 aF; attribute vec3 aC;'))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (khoi ? `
        vec3 q=position*aK.xyz; vWn=normal; float truoc=step(.5,abs(normal.z)), mai=step(.5,normal.y); float hop=step(aL.w,.5);
        vF=mai>.5?vec4(q.xz,aL.y,aL.z):vec4(truoc>.5?(hop>.5?q.x*sign(normal.z)+aK.x*.5:(position.x*sign(normal.z)+.5)*1000.):q.z+aK.z*.5,q.y,truoc>.5||hop>.5?aL.x:18.,aL.z); vC=mai>.5?vec3(1.):vec3(0.);` : 'vF=aF; vC=aC; vWn=normal;'));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec4 vF; varying vec3 vC,vWn; uniform float uDen; uniform highp sampler2DArray uT; const vec3 L[22]=vec3[22](${LOP.map(a => `vec3(${a.map(x => x.toFixed(2))})`).join(',')});
        float hh(vec3 p){ return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5); } float cua; float sangD;`)
      .replace('#include <color_fragment>', `
        int l=int(vF.z+.5); vec3 k=L[l]; float mai=step(.5,vWn.y), r=vF.w; vec2 q=vF.xy;
        bool caNha=l<7&&${khoi ? 'true' : 'false'}; float uu=caNha?q.x/1000.:q.x/k.x; float vv=q.y/k.y; vec2 dx=vec2(caNha?dFdx(q.x)/1000.:dFdx(q.x)/k.x,dFdx(vv)),dy=vec2(caNha?dFdy(q.x)/1000.:dFdy(q.x)/k.x,dFdy(vv));
        if(mai<.5&&k.z>0.&&vv>1.) vv=k.z+fract((vv-1.)/(1.-k.z))*(1.-k.z);
        vec3 t=textureGrad(uT,vec3(uu,1.-vv,float(l)),dx,dy).rgb; float lum=dot(t,vec3(.3,.6,.1));
        vec3 son=.5+.5*cos(6.283*(vec3(0.,.33,.67)*.8+r*3.7)); son=mix(vec3(1.),mix(son,vec3(1.,.95,.85),.45)*1.12,${khoi ? '.26' : '.08'});
        if(l==18) t*=mix(vec3(.96,.94,.9),son,.8);
        else if(mai<.5) t*=son;
        if(mai>.5){ if(l==19){ float p=fract(r*7.); t*=p<.28?vec3(.50,.32,.27):p<.45?vec3(.42,.50,.56):p<.6?vec3(.44,.54,.48):p<.8?vec3(.78,.79,.8):vec3(.55,.42,.36); } else if(l==20) t*=vec3(.86,.85,.83)*(.75+.4*r); }
        cua=mai>.5||l==18?0.:1.-smoothstep(.10,.30,lum); if(l==17) cua=max(cua,smoothstep(.75,.95,lum));
        vec2 o=vec2(uu*(l<9?1.:max(1.,k.x/3.2)),q.y/3.45); sangD=hh(vec3(floor(o),r*31.+float(l)));
        t*=mix(.72,1.,smoothstep(0.,4.5,mai>.5?9.:q.y)); diffuseColor.rgb=t*vC.g+t*(1.-vC.g);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.92,.12,(l>=10&&l!=11&&l!=15&&l<18)?cua:cua*.4);')
      .replace('#include <emissivemap_fragment>', `
        float xaD=length(vViewPosition), g3=mix(step(l>=10?.45:.52,sangD),.5,smoothstep(700.,1800.,xaD)); float cu=mix(cua,l==18||mai>.5?0.:.5,.12);
        totalEmissiveRadiance+=mix(vec3(1.,.70,.36),vec3(.82,.9,1.),step(.78,fract(sangD*7.3)))*cu*g3*uDen*(l>=10?.62:.5);
        if(l<5&&${khoi ? 'true' : 'false'}) totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.8,.55)*exp(-abs(q.y-2.6)*.7)*uDen*.5;`); };
  m.customProgramCacheKey = () => 'nha' + khoi; return m;
}
export function nhaPho(d, tex, buoc = 7) { // buoc 8: có thêm cao độ nền
  const n = d.length / buoc, bg = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0); { const i = bg.index.array, r = []; for (let f = 0; f < 6; f++) if (f !== 3) for (let k = 0; k < 6; k++) r.push(i[f * 6 + k]); bg.setIndex(r); }
  const im = new THREE.InstancedMesh(bg, vatLieuNha(tex, true), n), K = new Float32Array(n * 4), L = new Float32Array(n * 4), M = new THREE.Matrix4(), Y = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) { const [x, z, w, s, a, h, k] = d.subarray(i * buoc, i * buoc + 7), r = rnd(), H = h / 50; M.compose(new THREE.Vector3(x / 10, buoc > 7 ? d[i * buoc + 7] / 20 - .3 : 0, z / 10), Q.setFromAxisAngle(Y, -a / 1e4), new THREE.Vector3(w / 50, H, s / 50)); im.setMatrixAt(i, M); K.set([w / 50, H, s / 50, 0], i * 4);
    const nh = H < 8 ? [0, 1, 5, 6, 8, 5][rnd() * 6 | 0] : H < 12 ? [0, 1, 7, 8, 5, 6, 3][rnd() * 7 | 0] : [2, 3, 4, 7, 2, 3, 8][rnd() * 7 | 0]; L.set([k ? nh : [9, 8, 11, 7, 9][rnd() * 5 | 0], rnd() < (H < 9 ? .72 : .42) ? 19 : rnd() < .8 ? 20 : 21, r, k], i * 4); }
  bg.setAttribute('aK', new THREE.InstancedBufferAttribute(K, 4)); bg.setAttribute('aL', new THREE.InstancedBufferAttribute(L, 4)); im.receiveShadow = im.castShadow = true; im.frustumCulled = false; const nhom = new THREE.Group(); nhom.add(im, ...maiNha(d, L, buoc)); return nhom;
}
/** Thứ có thật trên mái nhà phố: mái tôn hai dốc, tum cầu thang, bồn nước inox. */
function maiNha(d, L, buoc) {
  const ton = [], tum = [], bon = [], mau = ['#8b5a4a', '#7a4a3e', '#9aa2a6', '#aeb4b5', '#6d8494', '#5d7480', '#6f8a78', '#a07a62', '#b9bab4'], Y = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), C = new THREE.Color(), D = (a, b, c) => new THREE.Vector3(a, b, c);
  for (let i = 0; i < d.length / buoc; i++) { const [x, z, w0, s0, a, h, k] = d.subarray(i * buoc, i * buoc + 7), X = x / 10, Z = z / 10, w = w0 / 50, s = s0 / 50, H = h / 50 + (buoc > 7 ? d[i * buoc + 7] / 20 - .3 : 0), g = -a / 1e4, xa = Math.hypot(X, Z), r = rnd(); if (xa > 3200) continue; const dat = (lx, lz) => [X + lx * Math.cos(g) + lz * Math.sin(g), Z - lx * Math.sin(g) + lz * Math.cos(g)];
    if (L[i * 4 + 1] === 19 || L[i * 4 + 1] === 21) { const doc = s >= w; ton.push([X, H - .05, Z, doc ? g : g + Math.PI / 2, (doc ? w : s) + .5, Math.min(3.4, (doc ? w : s) * (.16 + r * .1)), (doc ? s : w) + .5, L[i * 4 + 1] === 21 ? '#8a5644' : mau[r * 9 | 0]]); }
    else if (k && xa < 1800) { const lz = (r < .5 ? -1 : 1) * s * .28, p = dat(0, lz); if (w > 3 && s > 7) tum.push([p[0], H, p[1], g, w * .86, 2.7, s * .3, ['#d9d2c4', '#c9c6be', '#e4e0d6', '#cbb9a4'][r * 97 % 4 | 0]]); if (r > .3) { const q = dat((r - .5) * w * .5, -lz * .8); bon.push([q[0], H, q[1], g + (r > .6 ? Math.PI / 2 : 0)]); } } }
  const G = new THREE.BufferGeometry(); { const A = [-.5, 0, .5], B = [.5, 0, .5], C2 = [.5, 0, -.5], D2 = [-.5, 0, -.5], E = [0, 1, .5], F = [0, 1, -.5]; G.setAttribute('position', new THREE.Float32BufferAttribute([A, E, F, A, F, D2, B, C2, F, B, F, E, A, B, E, C2, D2, F].flat(), 3)); G.computeVertexNormals(); }
  const mt = new THREE.MeshStandardMaterial({ roughness: .62, metalness: .15, side: THREE.DoubleSide, envMapIntensity: .8 });
  mt.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=vec2(position.z*length(instanceMatrix[2].xyz),position.y*length(instanceMatrix[1].xyz))+instanceMatrix[3].xz*vec2(0.,.01);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vS; float hm(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); }').replace('#include <color_fragment>', '#include <color_fragment>\n{ float w=fwidth(vS.x); diffuseColor.rgb*=1.-.22*smoothstep(.3,-.3,sin(vS.x*20.))*smoothstep(.16,.04,w); diffuseColor.rgb*=.80+.34*hm(floor(vec2(vS.x*.9,vS.y*.7))); }'); };
  const I = (g, m, a, f) => { const o = new THREE.InstancedMesh(g, m, Math.max(1, a.length)); o.count = a.length; a.forEach((q, i) => f(o, q, i)); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; return o; }, hop = (o, q, i) => { o.setMatrixAt(i, M.compose(D(q[0], q[1], q[2]), Q.setFromAxisAngle(Y, q[3]), D(q[4], q[5], q[6]))); o.setColorAt(i, C.set(q[7])); };
  const bg = new THREE.CylinderGeometry(.62, .62, 1.7, 12).rotateZ(Math.PI / 2).translate(0, 1.7, 0), ch = new THREE.BoxGeometry(1.2, 1.1, .8).translate(0, .55, 0);
  return [I(G, mt, ton, hop), I(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), new THREE.MeshStandardMaterial({ roughness: .9, envMapIntensity: .75 }), tum, hop), I(mergeGeometries([bg, ch]), new THREE.MeshStandardMaterial({ color: '#c9ced1', roughness: .32, metalness: .7 }), bon, (o, q, i) => o.setMatrixAt(i, M.compose(D(q[0], q[1], q[2]), Q.setFromAxisAngle(Y, q[3]), D(1, 1, 1))))];
}

/** Cây: ảnh dựng từ cây quét thật, luôn quay về phía người xem. ds: [x, z, cao, loại 0..7] */
let anhCay; const quay = `
  vec4 ct=instanceMatrix*vec4(0.,0.,0.,1.); vec3 ph=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0])), len=normalize(vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])); len=normalize(mix(vec3(0.,1.,0.),len,.42));
  float sz=length(instanceMatrix[1].xyz); vec3 transformed=(ph*position.x*aO.y+len*position.y)*sz; transformed=transformed+ct.xyz;`;
export function cayXanh(ds, bong) {
  anhCay ??= (() => { const t = nap('cay'); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; })();
  const g = new THREE.PlaneGeometry(1, 1).translate(0, .497, 0), n = ds.length, O = new Float32Array(n * 3), M = new THREE.Matrix4(), C = new THREE.Color();
  const sua = (s, mau) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aO; varying vec2 vQ;').replace('#include <begin_vertex>', quay + ' vQ=vec2((uv.x+mod(aO.x,4.))/4.,(uv.y+1.-floor(aO.x/4.))/2.);').replace('#include <project_vertex>', 'vec4 mvPosition=viewMatrix*vec4(transformed,1.); gl_Position=projectionMatrix*mvPosition;').replace('#include <worldpos_vertex>', 'vec4 worldPosition=vec4(transformed,1.);')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n{ vec3 ph=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0])); vec3 ra=normalize(vec3(viewMatrix[0][2],0.,viewMatrix[2][2])); objectNormal=normalize(ph*(uv.x-.5)*1.5+vec3(0.,.35+uv.y*.6,0.)+ra*.55); }').replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal=(viewMatrix*vec4(objectNormal,0.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;').replace('#include <map_fragment>', `vec4 tc=texture2D(map,vQ); ${mau ? 'diffuseColor.rgb*=tc.rgb*mix(.72,1.5,smoothstep(.1,.95,fract(vQ.y*2.)));' : ''} diffuseColor.a=smoothstep(.12,.6,tc.a);`); };
  const m = new THREE.MeshStandardMaterial({ map: anhCay, alphaTest: .5, roughness: 1, envMapIntensity: .95 }); m.onBeforeCompile = s => sua(s, 1); m.customProgramCacheKey = () => 'cay';
  const im = new THREE.InstancedMesh(g, m, n); ds.forEach(([x, z, h, l, y = 0], i) => { im.setMatrixAt(i, M.makeScale(h, h, h).setPosition(x, y, z)); O.set([l, rnd() < .5 ? -1 : 1, 0], i * 3); im.setColorAt(i, C.setRGB(.86 + rnd() * .3, .94 + rnd() * .2, .72 + rnd() * .24)); });
  m.side = THREE.DoubleSide; g.setAttribute('aO', new THREE.InstancedBufferAttribute(O, 3)); im.frustumCulled = false; im.receiveShadow = false; im.castShadow = !!bong;
  if (bong) { const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: anhCay, alphaTest: .5, side: THREE.DoubleSide }); dm.onBeforeCompile = s => sua(s, 0); im.customDepthMaterial = dm; }
  return im;
}
export function duongPho(H, V, scene) { // vạch kẻ, đèn đường (xe ở xe.js)
  const vach = [], den = []; let o = 0;
  for (let i = 0; i < H.length; i += 2) { const w = H[i] / 10, n = H[i + 1]; for (let k = 0; k < n - 1; k++) { const ax = V[o + k * 2] / 10, az = V[o + k * 2 + 1] / 10, bx = V[o + k * 2 + 2] / 10, bz = V[o + k * 2 + 3] / 10, L = Math.hypot(bx - ax, bz - az); if (L < 2) continue; const dx = (bx - ax) / L, dz = (bz - az) / L, g = Math.atan2(dx, dz);
      for (let s = rnd() * 6; s < L; s += 7) { const x = ax + dx * s, z = az + dz * s, r = Math.hypot(x, z); if (r < 1300) for (let v = -w / 2 + 3.5; v < w / 2 - 2; v += 3.5) vach.push([x - dz * v, z + dx * v, g]); }
      for (let s = 12; s < L; s += 32) for (const b of [-1, 1]) den.push(ax + dx * s - dz * b * (w / 2 + 1), 8.5, az + dz * s + dx * b * (w / 2 + 1)); } o += n * 2; }
  const M = new THREE.Matrix4(), D = (g, m, a, f) => { const im = new THREE.InstancedMesh(g, m, a.length); a.forEach((q, i) => f(im, q, i)); im.frustumCulled = false; scene.add(im); return im; };
  D(new THREE.PlaneGeometry(.16, 3).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#e9e9e2', roughness: .9, polygonOffset: true, polygonOffsetFactor: -4 }), vach, (im, q, i) => im.setMatrixAt(i, M.makeRotationY(q[2]).setPosition(q[0], .03, q[1])));
  const px = [], pc = []; for (let i = 0; i < den.length; i += 3) { px.push(den[i], den[i + 1], den[i + 2]); pc.push(1, .66, .3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(px, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(pc, 3));
  const p = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uDen }, vertexShader: 'attribute vec3 color; varying vec3 c; varying float a; uniform float uDen; void main(){ vec4 m=modelViewMatrix*vec4(position,1.); float d=-m.z; c=color; a=uDen*1.6*exp(-d*.0004)*smoothstep(8.,40.,d); gl_Position=projectionMatrix*m; gl_PointSize=uDen<.02?0.:clamp(3600./d,2.6,28.); }', fragmentShader: 'varying vec3 c; varying float a; void main(){ float r=length(gl_PointCoord-.5)*2.; float k=exp(-r*r*6.)*.55+smoothstep(.35,.0,r)*.9; gl_FragColor=vec4(c*k*a,1.); }' })); p.frustumCulled = false; scene.add(p);
}
