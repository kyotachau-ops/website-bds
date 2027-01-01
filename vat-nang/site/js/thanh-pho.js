// Khu quanh nhà dựng từ bản đồ thật (OpenStreetMap, Overture), mặt tiền và cây lấy từ ảnh chụp, mẫu quét. Kèm toà nhà mẫu.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { uTroi } from './troi.js';
import { DU_AN } from './du-an.js';
import { docGoi, anh, Tep } from './tep.js';
let hat = 7; const rnd = () => (hat = (hat * 16807) % 2147483647) / 2147483647;
export const caoSan = t => DU_AN.tangCaoDauTien + (t - 1) * DU_AN.caoTang;
export const uDen = { value: 0 }, uKhu = { value: 0 };
const W = 6400, sm = THREE.MathUtils.smoothstep;                                                   // cỡ bản đồ, mét
export const nap = (f, srgb = 1) => { const t = new THREE.TextureLoader().load(Tep + f + '.webp'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };

function datNen(scene, nho) {
  const uM = { value: null }, U = { uDen, uM, uCo: { value: nap('co-d') }, uNhua: { value: nap('nhua-d') }, uNen: { value: nap('nen-d') }, uB: { value: null }, uKhu };
  const mat = new THREE.MeshStandardMaterial({ roughness: 1, envMapIntensity: .8 });
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vW; uniform sampler2D uM,uB,uCo,uNhua,uNen; uniform float uDen,uKhu; float nuoc;
        vec3 hai(sampler2D t,vec2 p,float a){ return mix(texture2D(t,p/a).rgb,texture2D(t,p.yx/(a*7.3)+.31).rgb,.5); }`)
      .replace('#include <color_fragment>', `
        if(uKhu>.5&&abs(vW.x)<77.5&&abs(vW.z)<63.5) discard;
        vec2 mu=vW.xz/${W}.+.5; vec3 mk=texture2D(uM,vec2(mu.x,1.-mu.y)).rgb; if(mu.x<0.||mu.x>1.||mu.y<0.||mu.y>1.) mk=vec3(0.,0.,.45);
        nuoc=smoothstep(.4,.6,mk.r); float dg=smoothstep(.3,.7,mk.g), xh=mk.b; float bo=smoothstep(.02,.4,mk.r)*(1.-nuoc);
        vec3 co=hai(uCo,vW.xz,9.); co=mix(vec3(dot(co,vec3(.3,.6,.1))),co,.35)*vec3(.80,1.10,.52); vec3 nen=hai(uNen,vW.xz,7.); nen=mix(vec3(dot(nen,vec3(.3,.6,.1))),nen,.55)*vec3(1.02,1.,.96); { float lo=texture2D(uCo,vW.xz/173.).g*.6+texture2D(uNen,vW.zx/71.).g*.4+.10*sin(vW.x*.021+sin(vW.z*.017)*2.)*sin(vW.z*.027); float tb=textureLod(uCo,vec2(.5),20.).g*.6+textureLod(uNen,vec2(.5),20.).g*.4; xh=max(xh,.88*smoothstep(-.05,.05,lo-tb+.02)); } vec3 nh=hai(uNhua,vW.xz,8.); nh=mix(vec3(dot(nh,vec3(.34,.33,.33))),nh,.25)*vec3(.46,.475,.50);
        vec3 c=mix(mix(nen,co,xh),nh,dg); c=mix(c,nen*.9,bo); c=mix(c,vec3(.055,.095,.085),nuoc); c*=1.-.30*texture2D(uB,vec2(mu.x,1.-mu.y)).r; diffuseColor.rgb=c;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(1.,.10,nuoc);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        vec2 w=vW.xz; float d0=length(vW-cameraPosition), a=nuoc/(1.+d0*.0013);
        vec3 nb=vec3(sin(w.x*.55+sin(w.y*.23)*2.)+sin(w.x*.19-w.y*.41)+.6*sin(w.y*1.1+w.x*.7),0.,sin(w.y*.6+sin(w.x*.31)*2.)+sin(w.y*.27+w.x*.33)+.6*sin(w.x*1.3-w.y*.8));
        normal=normalize(normal+(viewMatrix*vec4(nb,0.)).xyz*.034*a);`); };
  const g = new THREE.Mesh(new THREE.PlaneGeometry(18000, 18000).rotateX(-Math.PI / 2), mat); g.position.y = -.05; g.receiveShadow = true; scene.add(g);
  return Promise.all(['dat', 'bong'].map(f => anh(Tep + f + '.webp'))).then(ds => ds.forEach((im, i) => { const c = document.createElement('canvas'); c.width = c.height = nho ? 2048 : im.width; c.getContext('2d').drawImage(im, 0, 0, c.width, c.width); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; (i ? U.uB : uM).value = t; }));
}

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
function nhaLon(H, V, tex) {
  const P = [], N = [], F = [], C = []; let o = 0; const v2 = [];
  const day = (p, n, f) => { P.push(...p); N.push(...n); F.push(...f); C.push(0, 0, 0); };
  for (let i = 0; i < H.length; i += 5) { const h = H[i] / 10, m = H[i + 1] / 10, l = H[i + 2], r = H[i + 3] / 255, n = H[i + 4], p = []; for (let k = 0; k < n; k++) p.push(new THREE.Vector2(V[o + k * 2] / 10, V[o + k * 2 + 1] / 10)); o += n * 2;
    const cao = h > 200, tan = cao ? 0 : 1; let u = 0;
    for (let k = 0; k < n; k++) { const a = p[k], b = p[(k + 1) % n], L = a.distanceTo(b); if (L < .05) continue; const nx = (b.y - a.y) / L, nz = -(b.x - a.x) / L, A = [a.x, m, a.y], B = [b.x, m, b.y], D = [b.x, h, b.y], E = [a.x, h, a.y], fa = [u, m, l, r], fb = [u + L, m, l, r], fd = [u + L, h, l, r], fe = [u, h, l, r], nn = [nx, 0, nz];
      day(A, nn, fa); day(D, nn, fd); day(B, nn, fb); day(A, nn, fa); day(E, nn, fe); day(D, nn, fd); u += L; }
    const mai = h < 26 && r < .55 ? 19 : 20; for (const t of THREE.ShapeUtils.triangulateShape(p, [])) for (const k of [t[0], t[1], t[2]].reverse()) day([p[k].x, h, p[k].y], [0, 1, 0], [p[k].x, p[k].y, mai, r]);
    if (h > 24 && !cao && !m) { const c = p.reduce((s, q) => s.add(q), new THREE.Vector2()).divideScalar(n), g = new THREE.BoxGeometry(7, 4, 6).toNonIndexed().translate(c.x, h + 2, c.y), gp = g.attributes.position.array, gn = g.attributes.normal.array; for (let k = 0; k < 36; k++) day([gp[k * 3], gp[k * 3 + 1], gp[k * 3 + 2]], [gn[k * 3], gn[k * 3 + 1], gn[k * 3 + 2]], [gp[k * 3], gp[k * 3 + 1], 18, r]); } }
  const g = new THREE.BufferGeometry(), A = (n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), k)); A('position', P, 3); A('normal', N, 3); A('aF', F, 4); A('aC', C, 3);
  const m = vatLieuNha(tex, false); m.side = THREE.DoubleSide; const o3 = new THREE.Mesh(g, m); o3.receiveShadow = true; return o3;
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
function cauDuong(H, V, scene) {
  const P = [], tru = [], mat = new THREE.MeshStandardMaterial({ color: '#c9c8c2', roughness: .85, side: THREE.DoubleSide }), nhua = new THREE.MeshStandardMaterial({ map: nap('nhua-d'), color: '#8b8f96', roughness: .95, side: THREE.DoubleSide }), Q = []; let o = 0;
  const tu = (a, b, c, d, ds) => ds.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (let i = 0; i < H.length; i += 2) { const w = H[i] / 20, n = H[i + 1], p = []; for (let k = 0; k < n; k++) p.push([V[o + k * 3] / 10, V[o + k * 3 + 1] / 10, V[o + k * 3 + 2] / 10]); o += n * 3; const T = p.map((q, k) => { const a = p[Math.max(0, k - 1)], b = p[Math.min(n - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, x = -(b[2] - a[2]) / l * w, z = (b[0] - a[0]) / l * w, y = q[1]; return [[q[0] - x, y, q[2] - z], [q[0] + x, y, q[2] + z]]; }); let s = 0;
    for (let k = 0; k < n - 1; k++) { const [a, b] = T[k], [d, c] = T[k + 1], ha = v => [v[0], v[1] - 1.3, v[2]], le = v => [v[0], v[1] + .9, v[2]]; tu(a, b, c, d, Q); tu(le(a), le(d), ha(d), ha(a), P); tu(le(b), le(c), ha(c), ha(b), P); tu(ha(a), ha(b), ha(c), ha(d), P); s += Math.hypot(p[k][0] - p[k + 1][0], p[k][2] - p[k + 1][2]); if (s > 38 && p[k][1] > 4) { s = 0; tru.push([p[k], w]); } } }
  const G = a => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); const u = []; for (let i = 0; i < a.length; i += 3) u.push(a[i] / 8, a[i + 2] / 8); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.computeVertexNormals(); return g; };
  scene.add(new THREE.Mesh(G(Q), nhua), new THREE.Mesh(G(P), mat)); const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), mat, tru.length), M = new THREE.Matrix4(); tru.forEach(([p, w], i) => im.setMatrixAt(i, M.makeScale(Math.max(2, w), p[1] - 1, 2.2).setPosition(p[0], 0, p[2]))); im.frustumCulled = false; scene.add(im);
  // cầu Ba Son: một trụ tháp nghiêng về phía Thủ Thiêm
  const cb = new THREE.Group(), tr = new THREE.MeshStandardMaterial({ color: '#f1f2ef', roughness: .5 }), day = [], X = new THREE.Vector3(-.877, 0, -.479), N = new THREE.Vector3(.479, 0, -.877), go = new THREE.Vector3(-1453, 0, 614), dinh = go.clone().addScaledVector(X, -34).setY(113);
  for (const s of [-1, 1]) { const a = go.clone().addScaledVector(N, s * 15), v = dinh.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 3.2, v.length(), 8).translate(0, v.length() / 2, 0), tr); m.position.copy(a); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); cb.add(m); for (let i = 0; i < 15; i++) { const t = a.clone().lerp(dinh, .55 + i * .03), b = go.clone().addScaledVector(X, 30 + i * 12.5).addScaledVector(N, s * 11).setY(15.6); day.push(...t, ...b); if (i > 6) { const e = go.clone().addScaledVector(X, -52 - i * 5).addScaledVector(N, s * 11).setY(12); day.push(...t, ...e); } } }
  cb.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(day, 3)), new THREE.LineBasicMaterial({ color: '#f6f6f0', transparent: true, opacity: .8 }))); scene.add(cb);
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
export async function thanhPho(scene, nho, tien) {
  const [d, tex] = await Promise.all([docGoi('thanh-pho.json', tien), anhMatTien(nho), datNen(scene, nho)]), A = {};
  for (const k in d) { const u = Uint8Array.from(atob(d[k][1]), c => c.charCodeAt(0)); A[k] = new Int16Array(u.buffer); }
  scene.add(nhaPho(A.nho, tex), Object.assign(nhaLon(A.lonH, A.lonV, tex), { castShadow: true })); cauDuong(A.cauH, A.cauV, scene); duongPho(A.toH, A.toV, scene);
  const cay = []; for (let i = 0; i < A.cay.length; i += 4) cay.push([A.cay[i] / 10, A.cay[i + 1] / 10, A.cay[i + 2] / 100, A.cay[i + 3]]); scene.add(cayXanh(cay, true));
}

// ---------- toà nhà: một tầng mẫu cho mỗi căn, nhân 24 tầng x 4 góc
export const NUA = 10.6;
/** Ma trận đặt căn k, tầng t. Gốc căn: góc trái phía trước, z âm là vào trong. */
export const maTranCan = (t, k) => new THREE.Matrix4().makeRotationY(k * Math.PI / 2).multiply(new THREE.Matrix4().makeTranslation(NUA - 11.8, caoSan(t), NUA - .2));
export function toaNha(scene) {
  const nhom = new THREE.Group(); scene.add(nhom);
  const trang = [], khung = [], kinh = [], lan = [], cay = [];
  const B = (ds, x0, y0, z0, x1, y1, z1, bong = 0) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const y = g.attributes.position.getY(i), ny = g.attributes.normal.getY(i); let l = 1; if (bong) l = .62 + .38 * THREE.MathUtils.smoothstep(2.9 - y, 0, 1.6); if (ny < -.5) l = .6; c.fill(l, i * 3, i * 3 + 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); ds.push(g); };
  // sàn, mái hiên bo tròn
  const san = (x0, z0, x1, z1, r) => { const s = new THREE.Shape(); s.moveTo(x0, -z0); s.lineTo(x1, -z0); s.lineTo(x1, -z1 + r); s.quadraticCurveTo(x1, -z1, x1 - r, -z1); s.lineTo(x0 + r, -z1); s.quadraticCurveTo(x0, -z1, x0, -z1 + r); s.lineTo(x0, -z0);
    const g = new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2).translate(0, -.3, 0); const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.fill(g.attributes.normal.getY(i) < -.5 ? .62 : 1, i * 3, i * 3 + 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); trang.push(g); };
  san(6.05, -.3, 12.4, 1.9, 1.1); san(-.2, -.3, 6.05, .9, .02); san(11.6, -8.2, 12.4, 1.0, .02);
  for (const [a, b] of [[-.2, .15], [2.72, 3], [6.05, 6.3], [11.35, 11.8]]) B(trang, a, 0, 0, b, 2.9, .2, 1);
  for (const [a, b] of [[-.2, .25], [4.3, 4.7], [7, 8.2]]) B(trang, 11.6, 0, -b, 11.8, 2.9, -a, 1);
  B(trang, 0, 2.62, 0, 11.8, 2.9, .2, 1); B(trang, 11.6, 2.62, -8, 11.8, 2.9, 0, 1); B(trang, -.2, 0, -8.2, 0, 2.9, 0, 1); B(trang, 0, 0, -8.2, 11.8, 2.9, -8, 1);
  for (let i = 0; i < 9; i++) B(khung, 11.86, 0, -7.1 - i * .12, 12.3, 2.9, -7.06 - i * .12);                                          // nan gỗ che nắng bên hông
  const P = (a0, a1, truoc) => { const g = new THREE.PlaneGeometry(a1 - a0, 2.6); const uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, a0 + uv.getX(i) * (a1 - a0), uv.getY(i) * 2.6); if (truoc) g.translate((a0 + a1) / 2, 1.3, .1); else g.rotateY(Math.PI / 2).translate(11.7, 1.3, -(a0 + a1) / 2); g.setAttribute('aMat', new THREE.BufferAttribute(new Float32Array(4).fill(truoc ? 0 : 1), 1)); kinh.push(g); };
  P(.15, 2.72, 1); P(3, 6.05, 1); P(6.3, 11.35, 1); P(.25, 4.3); P(4.7, 7);
  const F = (a0, a1, n, tr) => { for (let i = 0; i <= n; i++) { const c = a0 + (a1 - a0) * i / n; tr ? B(khung, c - .03, 0, .08, c + .03, 2.62, .16) : B(khung, 11.68, 0, -c - .03, 11.76, 2.62, -c + .03); } };
  F(.15, 2.72, 2, 1); F(3, 6.05, 3, 1); F(6.3, 11.35, 4, 1); F(.25, 4.3, 3); F(4.7, 7, 2);
  B(lan, 6.17, .05, 1.76, 11.68, 1.08, 1.78); B(lan, 6.17, .05, .2, 6.19, 1.08, 1.76); B(lan, 11.66, .05, .2, 11.68, 1.08, 1.76); B(khung, 6.15, 1.08, 1.75, 11.7, 1.12, 1.79);
  const la = []; for (const [x, z, s] of [[6.6, 1.35, .5], [11.2, 1.3, .55], [10.7, 1.45, .4], [1.2, .62, .3], [1.9, .6, .34], [2.5, .62, .28], [4.2, .62, .34], [4.9, .6, .3], [3.6, .62, .28]]) la.push(new THREE.IcosahedronGeometry(s, 1).scale(1, 1.15, 1).translate(x, .25 + s * .7, z));
  const lg = mergeGeometries(la); B(trang, .4, 0, .42, 5.8, .3, .82);
  const mT = new THREE.MeshStandardMaterial({ color: '#f3efe6', roughness: .72, vertexColors: true, envMapIntensity: .75 }), mK = new THREE.MeshStandardMaterial({ color: '#b98a5c', roughness: .55, vertexColors: true, envMapIntensity: .6 }),
    mLan = new THREE.MeshStandardMaterial({ color: '#bfe0e6', roughness: .06, transparent: true, opacity: .28, envMapIntensity: 1.3, depthWrite: false }), mLa = new THREE.MeshStandardMaterial({ color: '#5f8a43', roughness: .9, envMapIntensity: .5 });
  const mG = new THREE.MeshStandardMaterial({ color: '#0b1216', roughness: .05, metalness: 0, envMapIntensity: 1.25 });
  mG.onBeforeCompile = s => { Object.assign(s.uniforms, { uDen, uTroi: uTroi.uTroi, uChan: uTroi.uChan });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aMat; attribute vec2 aCan; varying vec2 vU,vCan; varying vec3 vR; varying float vM;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vU=uv; vCan=aCan; vM=aMat; vec3 wp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz-cameraPosition; vR=transpose(mat3(modelMatrix*instanceMatrix))*wp;`).replace('#include <uv_vertex>', '#include <uv_vertex>');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vU,vCan; varying vec3 vR; varying float vM; uniform float uDen,uTroi; uniform vec3 uChan; float hh(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec3 r=vM<.5?vec3(vR.x,vR.y,-vR.z):vec3(-vR.z,vR.y,-vR.x); r=normalize(r); float w=vM<.5?(vU.x<2.8?2.7:vU.x<6.1?3.1:5.2):(vU.x<4.5?4.3:3.4), x0=vM<.5?(vU.x<2.8?.05:vU.x<6.1?2.95:6.2):(vU.x<4.5?.1:4.5); float sau=4.2;
        float tx=((r.x>0.?x0+w:x0)-vU.x)/r.x, ty=((r.y>0.?2.88:0.)-vU.y)/r.y, tz=sau/max(r.z,.001); float t=min(min(abs(tx),abs(ty)),tz); vec3 p=vec3(vU,0.)+r*t; float id=hh(vec3(vCan,x0));
        vec3 c=t==tz?mix(vec3(.75,.7,.62),vec3(.5,.62,.62),step(.6,id)):t==abs(ty)?(r.y>0.?vec3(.86):vec3(.46,.34,.24)):vec3(.78,.76,.72);
        if(t==tz){ float a=(p.x-x0)/w; if(p.y<.95&&abs(a-.5)<.3) c=mix(vec3(.7,.68,.62),vec3(.62,.26,.18),step(.7,fract(id*9.))); if(abs(p.y-1.7)<.36&&abs(a-.5)<.16) c=vec3(.3,.42,.5); }
        float ao=.45+.55*exp(-p.z*.45); float a2=min(vU.x-x0,x0+w-vU.x); float rem=1.-smoothstep(.35+.75*fract(id*5.),.4+.75*fract(id*5.),a2); 
        float bat=step(.42,fract(id*13.))*uDen; vec3 trong=c*(uChan*uTroi*.16*ao+bat*vec3(1.,.70,.40)*(.55+.5*smoothstep(0.,2.8,p.y)));
        vec3 vai=vec3(.9,.87,.8)*(.85+.15*sin(vU.x*55.))*(uChan*uTroi*.22+bat*vec3(1.,.72,.44)*.62);
        totalEmissiveRadiance+=mix(trong,vai,rem*.9); }`); };
  const n = DU_AN.soTang * 4, aCan = new Float32Array(n * 2), ds = [];
  const gK = mergeGeometries(kinh); for (let t = 1, i = 0; t <= DU_AN.soTang; t++) for (let k = 0; k < 4; k++, i++) aCan.set([t, k], i * 2); gK.setAttribute('aCan', new THREE.InstancedBufferAttribute(aCan, 2));
  for (const [g, m, cs] of [[mergeGeometries(trang.map(g => { const h = g.index ? g.toNonIndexed() : g; h.deleteAttribute('uv'); return h; })), mT, 1], [mergeGeometries(khung), mK, 1], [gK, mG, 0], [lg, mLa, 1], [mergeGeometries(lan), mLan, 0]]) { const im = new THREE.InstancedMesh(g, m, n); im.castShadow = !!cs; im.receiveShadow = !!cs; im.frustumCulled = false; nhom.add(im); ds.push(im); }
  const an = new THREE.Matrix4().makeScale(0, 0, 0), M = new THREE.Matrix4();
  /** cat: tầng đang mở (ẩn tầng đó trở lên). bay: 0..1 độ nhấc của phần trên. */
  function xep(cat = 99, bay = 1) { for (let t = 1, i = 0; t <= DU_AN.soTang; t++) for (let k = 0; k < 4; k++, i++) { let m = an; if (t < cat) m = maTranCan(t, k); else if (bay < 1 && cat < 99) { m = maTranCan(t, k); m.elements[13] += (bay ** 2) * 160; } ds.forEach(d => d.setMatrixAt(i, m)); } ds.forEach(d => d.instanceMatrix.needsUpdate = true); }
  // lõi, đế, mái
  const loi = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), new THREE.MeshStandardMaterial({ color: '#d8cfbf', roughness: .8, envMapIntensity: .6 })); loi.castShadow = loi.receiveShadow = true; nhom.add(loi);
  const de = new THREE.Group(), mDe = new THREE.MeshStandardMaterial({ color: '#ece6da', roughness: .75, envMapIntensity: .7 }), go = new THREE.MeshStandardMaterial({ color: '#a8794e', roughness: .6 }), kinhDe = new THREE.MeshStandardMaterial({ color: '#1a262b', roughness: .06, envMapIntensity: 1.2, emissive: '#ffb469', emissiveIntensity: 0 });
  const H = (x, y, z, a, b, c, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; de.add(o); return o; };
  H(0, 3.7, 0, 25, 6.2, 25, kinhDe); H(0, .3, 0, 30, .6, 30, mDe); H(0, 7.2, 0, 29, 1, 29, mDe); for (let i = 0; i < 4; i++) for (let j = 0; j < 9; j++) { const a = -13 + j * 3.25, p = [[a, 13.4], [13.4, -a], [-a, -13.4], [-13.4, a]][i]; H(p[0], 3.7, p[1], .7, 6.2, .7, mDe); }
  nhom.add(de);
  const mai = new THREE.Group(); { const y = caoSan(DU_AN.soTang + 1); const h = (yy, a, b, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, a), m); o.position.y = y + yy; o.castShadow = true; mai.add(o); }; h(-.15, 23, .32, mDe); h(1.9, 11, 4, loi.material); h(4.1, 17, .35, go); for (let i = 0; i < 26; i++) { const t = new THREE.Mesh(new THREE.IcosahedronGeometry(.6 + rnd() * .7, 1), mLa), a = i / 26 * 6.283; t.position.set(Math.cos(a) * (8.6 + rnd()), y + .6, Math.sin(a) * (8.6 + rnd())); mai.add(t); } } nhom.add(mai);
  const loiCao = t => { const h = caoSan(Math.min(t, DU_AN.soTang + 1)) - 2.4; loi.scale.set(19, h, 19); loi.position.y = 2; };
  loiCao(99); xep();
  return { nhom, xep, mai, loiCao, kinhDe };
}
