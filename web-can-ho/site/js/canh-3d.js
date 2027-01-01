// Cảnh 3D dùng chung cho các toà: địa hình, nước, phố thật; máy ảnh trùng từng phối cảnh; giờ trong ngày. DU: số liệu riêng của dự án (novelis-trang.js, nexus-trang.js).
import * as THREE from 'three';
import { mauTroi, uTroi, vomTroi } from './troi.js';
import { matTroi, huongNang } from './nang.js';
import { nhaPho, anhMatTien, duongPho, cayXanh, nap, uDen } from './thanh-pho.js';
import { docGoi, Tep, anh } from './tep.js';
import { xeChay } from './xe.js';
import { hauKy, bongXa } from './hau-ky.js';
import { uGiay } from './novelis.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), mem = THREE.MathUtils, so = b => new Int16Array(Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer);

function datNen(scene, d, nho, DU) {
  const N = DU.nen;
  const G = 384, B = nho ? 2 : 1, g = new THREE.PlaneGeometry(14000, 14000, (G - 1) / B | 0, (G - 1) / B | 0).rotateX(-Math.PI / 2), C = so(d.cao), p = g.attributes.position;
  const cao = (x, z) => { const u = mem.clamp((x + 7000) / 14000 * (G - 1), 0, G - 1.001), v = mem.clamp((z + 7000) / 14000 * (G - 1), 0, G - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, h = (m, n) => C[n * G + m] / 20; return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
  for (let i = 0; i < p.count; i++) p.setY(i, cao(p.getX(i), p.getZ(i))); g.computeVertexNormals();
  const tex = f => { const t = { value: null }; anh(Tep + f + '.webp').then(im => { let s = im; if (nho && im.width > 2048) { s = document.createElement('canvas'); s.width = s.height = 2048; s.getContext('2d').drawImage(im, 0, 0, 2048, 2048); } const x = new THREE.Texture(s); x.anisotropy = 8; x.needsUpdate = true; t.value = x; }); return t; };
  const U = { uDen, uGiay, uM: tex(DU.dat + '-dat'), uX: tex(DU.dat + '-xa'), uCo: { value: nap('co-d') }, uNhua: { value: nap('nhua-d') }, uNen: { value: nap('nen-d') }, uS: uTroi.uS, uNang: uTroi.uNang, ...(DU.gan ? { uG: tex(DU.dat + '-gan') } : {}) };
  const mat = new THREE.MeshStandardMaterial({ roughness: 1, envMapIntensity: .9 });
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; uniform sampler2D uM,uX,uCo,uNhua,uNen${DU.gan ? ',uG' : ''}; uniform float uDen,uGiay; uniform vec3 uS,uNang; float nuoc,xaB;
      float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y); }
      vec3 hai(sampler2D t,vec2 p,float a){ return mix(texture2D(t,p/a).rgb,texture2D(t,p.yx/(a*7.3)+.31).rgb,.5); }
      vec2 song(vec2 p){ float t=uGiay; vec2 g=vec2(0.); float a=1.,k=.05,s=1.; vec2 d=vec2(.35,.94); for(int i=0;i<6;i++){ float w=dot(p,d)*k*6.2831+t*s+ns(p*k*1.3+float(i)*7.)*4.; g+=d*cos(w)*a*k*6.; a*=.62; k*=1.95; s*=1.35; d=mat2(.78,-.63,.63,.78)*d; } return g; }`)
    .replace('#include <color_fragment>', `
      vec2 mu=vW.xz/6400.+.5, mx=vW.xz/14000.+.5; vec3 mk=texture2D(uX,vec2(mx.x,1.-mx.y)).rgb; float tr=smoothstep(.5,.47,max(abs(mu.x-.5),abs(mu.y-.5))); mk=mix(mk,texture2D(uM,vec2(mu.x,1.-mu.y)).rgb,tr); if(max(abs(mx.x-.5),abs(mx.y-.5))>.4995) mk=${N.ngoai};
      float bo_=texture2D(uX,vec2(mx.x,1.-mx.y)).g*1500.; xaB=smoothstep(0.,1.,bo_/60.)*.3+.7; mk.g*=tr;
      float dt=length(vW-cameraPosition); nuoc=smoothstep(.72,.80,mk.r); float cat=smoothstep(.25,.5,mk.r)*(1.-nuoc), dg=${N.duong}, xh=mk.b;
      vec3 co=hai(uCo,vW.xz,9.); co=mix(vec3(dot(co,vec3(.3,.6,.1))),co,.45)*vec3(.62,.86,.40); float doi=smoothstep(3.,14.,vW.y); float bk=ns(vW.xz*.16)*.6+ns(vW.xz*.43)*.4; vec3 rung=mix(vec3(.028,.045,.016),vec3(.055,.082,.028),bk)*(.75+.5*ns(vW.xz*.013)); co=mix(co,rung,doi); 
      vec3 nen=hai(uNen,vW.xz,7.)*vec3(.92,.90,.86); nen=mix(nen,co*.9,.92*smoothstep(.34,.52,ns(vW.xz*.045)*.6+ns(vW.xz*.17)*.4)); nen=mix(nen,mix(vec3(.42,.36,.30),vec3(.62,.58,.52),ns(vW.xz*.05)),smoothstep(900.,2600.,dt)*.6); vec3 nh=hai(uNhua,vW.xz,8.)*vec3(.55,.57,.60);
      vec3 c=mix(mix(nen,co,max(xh,doi*.9)),nh,dg); c=mix(c,vec3(.80,.66,.46)*(.86+.2*ns(vW.xz*.7))*(1.-.35*smoothstep(.55,.72,mk.r)),cat*(1.-dg));
      ${N.lat}
      ${N.nuoc}
      c=mix(c,nc,nuoc); diffuseColor.rgb=c;`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(1.,.09+.16*smoothstep(200.,3500.,dt),nuoc);')
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float a=nuoc/(1.+dt*.0016); vec2 g=nuoc>.01?song(vW.xz):vec2(0.); float dd=(1.-nuoc)*doi; if(dd>.01){ float e=2.5; g+=vec2(ns((vW.xz+vec2(e,0.))*.16)-ns((vW.xz-vec2(e,0.))*.16),ns((vW.xz+vec2(0.,e))*.16)-ns((vW.xz-vec2(0.,e))*.16))*3.; a=max(a,dd*.4); } normal=normalize(normal-(viewMatrix*vec4(g.x,0.,g.y,0.)).xyz*a*${N.song}); }`)
    .replace('#include <emissivemap_fragment>', `{ ${N.den}
      float ph=tr*(1.-nuoc)*uDen*(1.-doi); totalEmissiveRadiance+=ph*vec3(1.,.6,.3)*diffuseColor.rgb*(dg*.5+.12); }`); };
  const o = new THREE.Mesh(g, mat); o.receiveShadow = true; scene.add(o);
  const xa = new THREE.Mesh(new THREE.RingGeometry(6900, 40000, 48, 1).rotateX(-Math.PI / 2), mat); xa.position.y = N.yXa; scene.add(xa); return cao;
}

export function dungCanh(canvas, DU, on = {}) {
  const { ANH, CHO, tam: [TX, TY, TZ], bong: [BX, BY, BZ, BR, BD], kc: KC } = DU, PV = DU.pv * Math.PI / 180;
  const nho = matchMedia('(max-width:760px)').matches || (navigator.hardwareConcurrency || 8) < 4, it = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, 1, 42000); scene.fog = new THREE.FogExp2('#cfe4ee', .00009); const vom = r => { const v = vomTroi(r); v.material.fragmentShader = v.material.fragmentShader.replace('pow(y,.6)', '(.16+.84*pow(y,.62))').replace('c=uChan;', 'c=mix(uChan,uDinh,.16);'); return v; }; scene.add(vom(30000));
  const es = new THREE.Scene(); es.add(vom(50)); const pm = new THREE.PMREMGenerator(r); let env;
  const nang = new THREE.DirectionalLight('#fff', 3), dem = new THREE.DirectionalLight('#8fa9ff', 0); nang.castShadow = true; nang.shadow.mapSize.setScalar(nho ? 2048 : 4096); nang.shadow.bias = -.0005; nang.shadow.normalBias = .12; dem.position.set(200, 500, -300); scene.add(nang, nang.target); const datXa = bongXa(scene, nho, r, () => {}), hk = hauKy(r, nho); scene.add(dem);
  const s = { gio: ANH[0].gio, che: 'anh', i: 0, az: 2.4, el: .1, kc: KC[4], y: TY, yaw: 0, pitch: 0, cho: null }; let W = 1, H = 1, cur, tw = null, tg = null, hen = 0, xe = null, dpr = 1;

  function datGio(g) { s.gio = g; const m = matTroi(4, g, ...DU.vt), h = huongNang(m), E = h[0], N = -h[2], a = PV, b = PV - Math.PI / 2, S = V(E * Math.sin(a) + N * Math.cos(a), h[1], -(E * Math.sin(b) + N * Math.cos(b))), c = mauTroi(m.cao), hh = mem.smoothstep(-m.cao, -9, -1) * (1 - mem.smoothstep(-m.cao, 1, 9)); c.chan.lerp(new THREE.Color('#e7b9a8'), hh * .62); c.dinh.lerp(new THREE.Color('#6a7bb4'), hh * .45); c.manh *= mem.smoothstep(m.cao, -.5, 6); s.mau = c;
    uTroi.uDinh.value.copy(c.dinh); uTroi.uChan.value.copy(c.chan); uTroi.uNang.value.copy(c.nang); uTroi.uS.value.copy(S); uTroi.uDem.value = c.dem; uTroi.uTroi.value = c.troi; uDen.value = c.dem; scene.fog.color.copy(c.chan).lerp(c.dinh, .16).multiplyScalar(mem.lerp(.55, 1, Math.min(1, c.troi)));
    nang.color.copy(c.nang); nang.intensity = c.manh * .92; dem.intensity = c.dem * .75; const t = V(BX, BY, BZ); nang.target.position.copy(t); datXa(S); nang.position.copy(t).addScaledVector(S.y < .03 ? V(S.x, .03, S.z).normalize() : S, BD); const q = nang.shadow.camera; q.left = q.bottom = -BR; q.right = q.top = BR; q.near = 40; q.far = 900; q.updateProjectionMatrix(); r.shadowMap.needsUpdate = true;
    r.toneMappingExposure = mem.lerp(.86 + .24 * (1 - mem.smoothstep(m.cao, 3, 18)), 1.45, c.dem); clearTimeout(hen); hen = setTimeout(phan, env ? 80 : 0); on.gio?.(g); }
  function phan() { const cu = env, a = [uTroi.uDinh.value, uTroi.uChan.value, uTroi.uNang.value], g = a.map(x => x.clone()); // ánh sáng hắt trung tính hơn màu trời nhìn thấy
    a.forEach((x, i) => { const l = x.r * .3 + x.g * .6 + x.b * .1; x.lerp(new THREE.Color(l, l, l * 1.06), i === 2 ? .3 : .6); }); env = pm.fromScene(es, 0, .1, 100); a.forEach((x, i) => x.copy(g[i])); scene.environment = env.texture; scene.environmentIntensity = mem.lerp(.7, .9, uDen.value); cu?.dispose(); }

  // ---- máy ảnh: vị trí, hướng, tiêu cự theo nửa chiều cao màn hình, tâm quang trục
  function tuAnh(a) { const [x, y, z, yw, pt, rl, lf, d = 0] = a.k, cy = Math.cos(yw), sy = Math.sin(yw), f = V(sy * Math.cos(pt), Math.sin(pt), -cy * Math.cos(pt)), ri = V(cy, 0, sy), u = ri.clone().cross(f), R = ri.clone().multiplyScalar(Math.cos(rl)).addScaledVector(u, Math.sin(rl)), T = u.multiplyScalar(Math.cos(rl)).addScaledVector(ri, -Math.sin(rl));
    const k = khung(a); return { p: V(x, y, z), q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(R, T, f.clone().negate())), f: Math.exp(lf), cx: (k.x + k.w / 2) / W, cy: .5 - d / 2 }; }
  /** Khung ảnh trên màn hình: ảnh cao bằng màn hình; ảnh rộng quá thì trượt để toà nhà nằm giữa. */
  function khung(a) { const w = H * a.ti; let x = (W - w) / 2; if (w > W) x = mem.clamp(W / 2 - a.tam * w, W - w, 0); return { x, y: 0, w, h: H }; }
  const nhin = (p, n) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(p, n, V(0, 1, 0)));
  function dich() {
    if (s.che === 'anh') return tuAnh(ANH[s.i]);
    if (s.che === 'cho') { const c = CHO[s.cho], p = V(...c.p), h = V(...(W < H && c.nd || c.n)).sub(p), y = Math.atan2(h.x, h.z) + s.yaw, x = mem.clamp(Math.atan2(h.y, Math.hypot(h.x, h.z)) + s.pitch, -1.2, 1.3); return { p, q: nhin(p, p.clone().add(V(Math.sin(y) * Math.cos(x), Math.sin(x), Math.cos(y) * Math.cos(x)))), f: W < H ? c.f * 1.05 : c.f, cx: .5, cy: .5 }; }
    const kc = s.kc * (W < H ? 1.45 : 1), n = V(TX, s.y, TZ), p = V(n.x + Math.sin(s.az) * Math.cos(s.el) * kc, Math.max(4, n.y + Math.sin(s.el) * kc), n.z + Math.cos(s.az) * Math.cos(s.el) * kc); return { p, q: nhin(p, n), f: 2.5, cx: .5, cy: W < H ? .44 : .5 };
  }
  function ap(c) { cur = c; cam.position.copy(c.p); cam.quaternion.copy(c.q); const xa = Math.hypot(c.p.x - TX, c.p.z - (DU.zGan ?? 0)), n = cam.near = xa > 160 ? 8 : xa > 75 ? 1.5 : .35, k = n / (c.f * H / 2); cam.projectionMatrix.makePerspective(-c.cx * W * k, (1 - c.cx) * W * k, c.cy * H * k, -(1 - c.cy) * H * k, n, cam.far); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); }
  const em = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
  /** Bay vòng quanh toà nhà, không xuyên qua nhà. */
  function bay(ms, xong) { const a = cur, t0 = performance.now(), O = V(TX, 0, TZ), g = p => [Math.atan2(p.x - O.x, p.z - O.z), Math.hypot(p.x - O.x, p.z - O.z), p.y]; if (it) ms = 1;
    tw = now => { const u = mem.clamp((now - t0) / ms, 0, 1), e = em(u), b = dich(), A = g(a.p), B = g(b.p); let da = B[0] - A[0]; da = Math.atan2(Math.sin(da), Math.cos(da)); const gan = Math.min(A[1], B[1]) < 100 && (Math.abs(da) > .5 || Math.abs(B[2] - A[2]) > 60), an = A[0] + da * e, len = Math.sin(Math.PI * e); let R = Math.exp(mem.lerp(Math.log(A[1] + 1), Math.log(B[1] + 1), e)) - 1; if (gan) R += len * 110; const p = V(O.x + Math.sin(an) * R, mem.lerp(A[2], B[2], e) + (Math.min(A[2], B[2]) < 60 && R > 90 ? len * 26 : 0), O.z + Math.cos(an) * R); if (u >= 1) p.copy(b.p);
      const giua = nhin(p, V(TX, mem.lerp(p.y, TY, .7), TZ)), q = a.q.clone().slerp(b.q, e); if (gan) q.slerp(giua, len ** 1.5 * .85); ap({ p, q, f: mem.lerp(a.f, b.f, e), cx: mem.lerp(a.cx, b.cx, e), cy: mem.lerp(a.cy, b.cy, e) }); if (u >= 1) { tw = null; xong?.(); } }; }
  function doiGio(g, ms) { if (it) return datGio(g); const a = s.gio, t0 = performance.now(); tg = now => { const u = mem.clamp((now - t0) / ms, 0, 1); datGio(a + (g - a) * em(u)); if (u >= 1) tg = null; }; }

  const api = { s, ANH, CHO, khung: () => khung(ANH[s.i]), datGio(g) { tg = null; datGio(g); },
    toiAnh(i, xong, ms = 2600) { s.che = 'anh'; s.i = i; bay(ms, xong); doiGio(ANH[i].gio, ms * .9); },
    toiCho(k, xong) { Object.assign(s, { che: 'cho', cho: k, yaw: 0, pitch: 0 }); bay(3200, xong); doiGio(CHO[k].gio, 2800); },
    /** Rời ảnh, chuyển sang xoay tự do quanh toà nhà từ đúng chỗ đang đứng. */
    xoay() { if (s.che === 'quay') return; const p = cur.p, h = p.clone().sub(V(TX, TY, TZ)); s.che = 'quay'; s.az = Math.atan2(h.x, h.z); s.kc = mem.clamp(h.length() / (W < H ? 1.45 : 1), KC[0], KC[1]); s.y = TY; s.el = mem.clamp(Math.asin(h.y / h.length()), -.18, .9); bay(700); on.che?.(); },
    keo(dx, dy) { if (s.che === 'cho') { s.yaw += dx * .0032; s.pitch = mem.clamp(s.pitch + dy * .0026, -.9, 1); } else { api.xoay(); s.az -= dx * .0052; s.el = mem.clamp(s.el + dy * .0036, -.2, 1.25); } if (!tw) ap(dich()); },
    phong(k) { if (s.che === 'cho') return; api.xoay(); s.kc = mem.clamp(s.kc * k, KC[2], KC[3]); if (!tw) ap(dich()); },
    chieu(x, y, z) { const v = V(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z]; }, cam, scene, r };
  function co() { W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; dpr = Math.min(devicePixelRatio || 1, nho ? 1.6 : 2); r.setPixelRatio(dpr); r.setSize(W, H, false); if (!tw) ap(dich()); on.co?.(); }
  new ResizeObserver(co).observe(canvas); co();

  let truoc = 0, cham = 0, dem_ = 0, dung = false; api.dung = v => dung = v;
  function khungHinh(now) { requestAnimationFrame(khungHinh); if (dung || document.hidden) return; const dt = now - truoc; truoc = now; tw?.(now); tg?.(now); if (!it) { uGiay.value = now / 1000; xe?.dat(now / 1000); } hk.ve(scene, cam, { R: 3.2, K: 1, quang: .22 + .5 * uDen.value }); DU.moi?.(cam); on.khung?.();
    if (dt < 400) { cham = cham * .95 + dt * .05; if (++dem_ > 90 && cham > 30 && (hk.muc > 1 && dpr < 1.3 ? hk.giam() : dpr > .8 || hk.giam())) { if (dpr > .8) dpr = Math.max(.8, dpr * .8); r.setPixelRatio(dpr); r.setSize(W, H, false); dem_ = 0; } } }
  api.xong = (async () => {
    datGio(s.gio); const toa = DU.dung(scene, nho); requestAnimationFrame(khungHinh);
    const [d, tex] = await Promise.all([docGoi(DU.dat + '.json'), anhMatTien(nho)]); const cao = datNen(scene, d, nho, DU), n = nhaPho(so(d.nha), tex, 8); scene.add(n); duongPho(so(d.toH), so(d.toV), scene);
    const C = so(d.cay), cay = []; for (let i = 0; i < Math.min(C.length, nho ? 45000 : 1e9); i += 5) cay.push([C[i] / 10, C[i + 1] / 10, C[i + 2] / 100, C[i + 3], C[i + 4] / 20 - .4]); { // cây vườn mọc thành cụm trong phố
      const n0 = cay.length; for (let i = 0; i < n0; i += nho ? 3 : 1) { const [x, z, h, l] = cay[i]; if (l === 4 || l === 5 || l === 7 || Math.hypot(x - TX, z) < DU.thua) continue; for (let k = 0; k < 2; k++) { const a = i * 2.4 + k * 2.1, R = 3 + (i * 7 + k * 5) % 5, X = x + Math.sin(a) * R, Z = z + Math.cos(a) * R; cay.push([X, Z, h * (.45 + (i + k) % 5 * .1), [1, 0, 6, 2][(i + k) % 4], cao(X, Z) - .4]); } } }
    { // rừng trên núi: rải thêm cây ở chỗ dốc, gần toà nhà dày hơn
        let hat = 11; const ng = () => (hat = hat * 16807 % 2147483647) / 2147483647, n = nho ? 7000 : 24000; for (let i = 0, thu = 0; i < n && thu < n * 6; thu++) { const R = 180 + 2300 * ng() ** .7, a = ng() * 6.2832, x = Math.sin(a) * R, z = Math.cos(a) * R, y = cao(x, z); if (y < 13) continue; cay.push([x, z, 6 + ng() * 6, [0, 1, 2, 3, 6, 1][ng() * 6 | 0], y - .8]); i++; } }
    scene.add(cayXanh(cay, true));
    await DU.them?.(scene, d, nho, so, toa);
    xeChay(scene, nho, uDen, cam, DU.dat + '-xe.json').then(x => { xe = x; if (it) x.dat(0); }, e => console.warn('Không có xe chạy:', e.message)); datXa.lai();
    await r.compileAsync(scene, cam).catch(() => {}); await new Promise(q => setTimeout(q, 60)); return api;
  })();
  return api;
}
