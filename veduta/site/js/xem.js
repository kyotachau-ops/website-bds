// Trình xem ảnh 360°. Trong nhà, cảnh ngoài cửa kính và mặt nạ là ba lớp ảnh riêng, ghép ngay trên máy khách: cảnh ngoài giữ đủ nét của ảnh chụp,
// mây trôi, nước lay, đèn nhấp nháy, tán lá khẽ đưa. Máy yếu hoặc bật giảm chuyển động thì các lớp đứng yên.
import * as THREE from 'three';
import { SONG, giam, nhipMay, chiCham } from './song.js';
const RAD = Math.PI / 180;
// lop: x hướng giữa ảnh (độ), y ảnh phủ bao nhiêu độ, z hàng chân trời, w cao chia rộng. co: x có lớp ngoài, y ảnh đêm, z biên độ lá
const LOP = i => `uniform sampler2D t${i},k${i},n${i},h${i}; uniform vec4 lop${i},co${i};
vec3 lay${i}(vec2 u,vec2 a,vec2 b){ if(co${i}.x<.5) return textureGrad(t${i},u,a,b).rgb;
  vec2 m=textureGrad(k${i},u,a,b).rg; if(m.g>.04&&co${i}.z>0.){ float p=u.x*190.+u.y*70.; u+=m.g*co${i}.z*vec2(sin(t*1.1+p)+.5*sin(t*2.3+p*1.7),.5*sin(t*1.4+p*1.3))*.00042; m.r=textureGrad(k${i},u,a,b).r; }
  vec3 c=textureGrad(t${i},u,a,b).rgb; if(m.r<.004) return c;
  float z=mod(u.x*360.-lop${i}.x+360.,360.)-180.; vec2 q=vec2(z/lop${i}.y+.5,lop${i}.z-(90.-u.y*180.)/(lop${i}.y*lop${i}.w)),k=vec2(360./lop${i}.y,180./(lop${i}.y*lop${i}.w)); q.x=abs(q.x); if(q.x>1.) q.x=2.-q.x; if(q.y<0.) q.y*=-.6; if(q.y>1.) q.y=2.-q.y;
  return c+song(n${i},h${i},q,a*k,b*k,t,co${i}.y)*m.r*(1.-c*.6); }`;
const NEN_V = 'varying vec2 s; void main(){ s=position.xy; gl_Position=vec4(position.xy,1.,1.); }';
const NEN_F = `uniform float m,t,D; uniform vec2 k; uniform mat3 R; varying vec2 s;${SONG}${LOP(0)}${LOP(1)}
vec3 lay(vec3 d){ d=normalize(d); vec2 u=vec2(atan(d.x,-d.z)*.15915494+.5,.5-asin(clamp(d.y,-1.,1.))*.31830989),a=dFdx(u),b=dFdy(u); a.x-=floor(a.x+.5); b.x-=floor(b.x+.5); vec3 c=m<1.?lay0(u,a,b):vec3(0.); return m>0.?mix(c,lay1(u,a,b),m):c; }
void main(){ vec2 q=s*k; float e=1.+D,a=dot(q,q)+e*e,x=(D*e+sqrt(max(0.,D*D*e*e-a*(D*D-1.))))/a; vec3 c=lay(R*vec3(q*x,D-e*x)); c*=1.-.13*dot(s,s)*.5; c+=(bam(gl_FragCoord.xy*.013+fract(t)*3.)-.5)*.011; gl_FragColor=vec4(c,1.); }`;
const muot = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, tron = t => 1 - (1 - t) ** 3;

export function taoXem(canvas, { goc = 'anh/', net: duoiNet, canh } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.autoClear = false; r.outputColorSpace = THREE.LinearSRGBColorSpace; // ảnh đã là màu màn hình, không đổi nữa
  const nho = Math.min(innerWidth, innerHeight) < 700 || r.capabilities.maxTextureSize < 6144; r.setPixelRatio(Math.min(devicePixelRatio, nho ? 2 : 1.75));
  const cam = new THREE.PerspectiveCamera(75, 1, .05, 6000), nen = new THREE.Scene(), phu = new THREE.Scene(); cam.rotation.order = 'YXZ';
  const den = new THREE.DataTexture(new Uint8Array([15, 31, 36, 255]), 1, 1); den.needsUpdate = true;
  const V4 = () => ({ value: new THREE.Vector4() }), mNen = new THREE.ShaderMaterial({ vertexShader: NEN_V, fragmentShader: NEN_F, depthTest: false, depthWrite: false, uniforms: { t0: { value: den }, t1: { value: den }, k0: { value: den }, k1: { value: den }, n0: { value: den }, n1: { value: den }, h0: { value: den }, h1: { value: den }, lop0: V4(), lop1: V4(), co0: V4(), co1: V4(), m: { value: 0 }, t: { value: 0 }, k: { value: new THREE.Vector2() }, D: { value: 0 }, R: { value: new THREE.Matrix3() } } });
  const mac = i => { const u = mNen.uniforms, l = u['t' + i].value.lop; u['co' + i].value.set(l ? 1 : 0, l?.dem || 0, l?.la || 0, 0); if (!l) return; u['k' + i].value = l.mk; u['n' + i].value = l.ngoai; u['h' + i].value = l.mn; u['lop' + i].value.set(...l.dat, l.ngoai.image.height / l.ngoai.image.width); };
  const tam = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mNen); tam.frustumCulled = false; nen.add(tam);
  const s = { yaw: 0, pitch: 0, fov: 75, D: 0, vy: 0, vp: 0, id: null, gio: 'sang', dang: false, quay: 0, khoaKeo: false }; let ban = true, W = 1, H = 1, tuQuay = false, song = true, thuc = true, thay = true, tGio = 0, cho = 0; const may = nhipMay();
  const nghe = { khung: () => { }, cham: () => { }, tai: () => { } }, ve = () => { ban = true; };

  // ---- ảnh: bản xem trước hiện ngay, bản nét thay vào sau ----
  const kho = new Map(), GIU = nho ? 2 : 4; let luot = 0;
  function lay(ten) {
    let k = kho.get(ten); if (k) { k.dung = ++luot; return k.hua; }
    k = { dung: ++luot, tex: null }; kho.set(ten, k);
    k.hua = fetch(goc + ten + '.webp').then(x => { if (!x.ok) throw Error('Thiếu ảnh ' + ten); return x.blob(); }).then(b => createImageBitmap(b)).then(b => taoTex(b, k)); k.hua.catch(() => kho.delete(ten)); return k.hua;
  }
  // ảnh một điểm kèm các lớp: mặt nạ cửa kính và tán lá, cảnh ngoài, mặt nạ trời và nước
  const phuKien = new Map(), pk = (ten, mep) => { let k = phuKien.get(ten); if (!k) { k = { dung: 0 }; k.hua = fetch(goc + ten + '.webp').then(x => { if (!x.ok) throw Error('Thiếu ảnh ' + ten); return x.blob(); }).then(b => createImageBitmap(b)).then(b => { const t = taoTex(b); if (mep) t.wrapS = THREE.ClampToEdgeWrapping; k.tex = t; return t; }); k.hua.catch(() => phuKien.delete(ten)); phuKien.set(ten, k); } k.dung = ++luot; return k.hua; };
  async function layAnh(d, g, net) {
    const ten = net ? tenNet(d.id, g) : tenNho(d.id, g), c = canh?.(d, g); if (!c) return lay(ten); const nn = 'nhin-' + c.anh, [t, mk, ng, mn] = await Promise.all([lay(ten), pk(d.id + '-m'), pk(nn + (net && !nho ? '' : '-n'), true), pk(nn + '-m', true)]); t.lop = { mk, ngoai: ng, mn, dat: c.dat, dem: c.dem, la: c.la }; donPk(); return t;
  }
  function donPk() { const dangDung = new Set([mNen.uniforms.t0.value, mNen.uniforms.t1.value, ...[...kho.values()].map(k => k.tex)].flatMap(t => t?.lop ? Object.values(t.lop) : [])); const ds = [...phuKien].filter(([, k]) => k.tex && !dangDung.has(k.tex)).sort((a, b) => a[1].dung - b[1].dung); while (ds.length > (nho ? 3 : 8)) { const [n, k] = ds.shift(); k.tex.dispose(); k.tex.image?.close?.(); phuKien.delete(n); } }
  function taoTex(b, k = {}) { const t = new THREE.Texture(b); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true; r.initTexture(t); k.tex = t; return t; }
  function don() { const net = [...kho].filter(([n, k]) => k.tex && !n.endsWith('-s')).sort((a, b) => a[1].dung - b[1].dung); while (net.length > GIU) { const [n, k] = net.shift(); if (k.tex === mNen.uniforms.t0.value || k.tex === mNen.uniforms.t1.value) continue; k.tex.dispose(); k.tex.image?.close?.(); kho.delete(n); } }
  const tenNet = (id, g) => `${id}-${g}${duoiNet ?? (nho ? '-n' : '')}`, tenNho = (id, g) => `${id}-${g}-s`;
  // ---- chuyển động ----
  const chay = new Set(); function dong(ms, f, e = muot) { return new Promise(xong => { if (giam) ms = Math.min(ms, 1); const o = { t: 0, ms, f, e, xong }; chay.add(o); ve(); }); }
  let mo = null; // đang mờ chồng giữa hai ảnh cùng một điểm
  const huyMo = () => { if (!mo) return; const u = mNen.uniforms, o = mo.o; u.t0.value = u.t1.value; u.m.value = 0; mo = null; chay.delete(o); o?.xong(); };
  function doiAnh(t, ms = 700) { const u = mNen.uniforms; huyMo(); if (u.t0.value === t) { ve(); return Promise.resolve(); } if (!ms) { u.t0.value = t; ve(); return Promise.resolve(); } u.t1.value = t; const m = {}; mo = m; const truoc = new Set(chay), p = dong(ms, k => { if (mo === m) u.m.value = k; }, k => k); m.o = [...chay].find(o => !truoc.has(o)); return p.then(() => { if (mo === m) { u.t0.value = t; u.m.value = 0; mo = null; ve(); don(); } }); }
  let phien = 0;
  async function net(d, ms = 350) { const ph = phien, g = s.gio; nghe.tai(true); try { const t = await layAnh(d, g, true); if (ph === phien && s.id === d.id && g === s.gio) await doiAnh(t, ms); } finally { if (ph === phien) nghe.tai(false); } }
  const gan = (a, b) => a + ((b - a + 540) % 360 + 360) % 360 - 180;
  const api = {
    s, cam, r, phu, nho, nghe, ve, dong, giam, muot, tron, gan,
    huong: v => { const [x, y, z] = v; return [Math.atan2(x, -z) / RAD, Math.atan2(y, Math.hypot(x, z)) / RAD]; },
    fovChuan: () => W < H ? 88 : 74,
    /** Hiện một điểm, không đi. */
    async dat(d, { gio = s.gio, nhin = d.nhin, ms = 0 } = {}) { const ph = ++phien; s.gio = gio; const t = await layAnh(d, gio); if (ph !== phien) return; const cu0 = kho.get(tenNet(d.id, gio))?.tex, cu = cu0 && (!canh || cu0.lop) ? cu0 : null; s.id = d.id; if (nhin) { s.yaw = nhin[0]; s.pitch = nhin[1]; } s.vy = s.vp = 0; mNen.uniforms.t0.value = ms ? mNen.uniforms.t0.value : cu || t; const h = doiAnh(cu || t, ms); net(d); return h; },
    async gio(d, g) { if (g === s.gio) return; const ph = ++phien; s.gio = g; const cu = kho.get(tenNet(d.id, g)); if (cu?.tex && (!canh || cu.tex.lop)) { cu.dung = ++luot; return doiAnh(cu.tex, 900); } const t = await layAnh(d, g); if (ph !== phien) return; net(d, 500); return doiAnh(t, 900); },
    /** Tải sẵn các điểm kề để bước đi không phải chờ. */
    truoc(ds, g = s.gio) { return ds.reduce((p, d) => p.then(() => layAnh(d, g)).catch(() => { }), Promise.resolve()); },
    async nhin(yaw, pitch, fov = s.fov, ms = 1200) { s.vy = s.vp = 0; const a = s.yaw, b = gan(a, yaw), p = s.pitch, f = s.fov, m = s.may = {}; await dong(ms, t => { if (s.may !== m) return; s.yaw = a + (b - a) * t; s.pitch = p + (pitch - p) * t; s.fov = f + (fov - f) * t; }); if (s.may === m) s.may = null; },
    chieu(v) { const q = V.set(...v).project(cam); return { x: (q.x + 1) / 2 * W, y: (1 - q.y) / 2 * H, truoc: q.z < 1 && Math.abs(q.x) < 1.2 && Math.abs(q.y) < 1.2 }; },
    chieuHuong(yaw, pitch) { const c = Math.cos(pitch * RAD); return api.chieu([cam.position.x + Math.sin(yaw * RAD) * c * 5, cam.position.y + Math.sin(pitch * RAD) * 5, cam.position.z - Math.cos(yaw * RAD) * c * 5]); },
    /** Khuất màn hình thì nghỉ hẳn. */
    hien(b) { thay = b; ve(); },
    /** Bật tắt các lớp chuyển động. */
    song(b) { song = b; ve(); },
    /** vong: độ mỗi giây, đi hết một vòng. Không có vong thì lia qua lại: rong độ về mỗi phía. */
    /** Ngủ khi không ai nhìn thấy, để máy không phải vẽ ngầm. */ hien(b) { thuc = b; ve(); },
    tuQuay(b, d) { if (d) { lia = d; tLia = 0; da = 0; } tuQuay = b && !giam; ve(); }, get dangQuay() { return tuQuay; },
    /** Xem thử một ảnh 360° từ máy người xem (không gửi đi đâu). */
    async thu(tep) { const b = await createImageBitmap(tep, tep.size ? { resizeWidth: Math.min(nho ? 4096 : 8192, r.capabilities.maxTextureSize), resizeQuality: 'high' } : {}); if (Math.abs(b.width / b.height - 2) > .06) { b.close(); throw Error('ti-le'); } ++phien; s.id = 'thu'; nghe.tai(false); s.fov = api.fovChuan(); s.pitch = 0; await doiAnh(taoTex(b), 600); },
  };
  const V = new THREE.Vector3(); let da = 0, tLia = 0, lia = null;

  // ---- khung hình tự đi; chạm để dừng hoặc đi tiếp, phím mũi tên cho người không dùng cảm ứng ----
  const kep = p => Math.max(-85, Math.min(85, p)), thuPhong = k => { if (s.dang) return; s.may = null; s.fov = Math.max(32, Math.min(98, s.fov * k)); ve(); };
  chiCham(canvas, e => { if (s.dang) return; const b = canvas.getBoundingClientRect(); nghe.cham(e.clientX - b.left, e.clientY - b.top); });
  canvas.addEventListener('keydown', e => { const k = { ArrowLeft: [-9, 0], ArrowRight: [9, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[e.key]; if (k) { e.preventDefault(); tuQuay = false; api.nhin(s.yaw + k[0], kep(s.pitch + k[1]), s.fov, 220); } else if (e.key === '+' || e.key === '=') thuPhong(.88); else if (e.key === '-') thuPhong(1.14); });

  // ---- vẽ: chỉ vẽ khi có gì đổi ----
  new ResizeObserver(() => { W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; r.setSize(W, H, false); cam.aspect = W / H; ve(); }).observe(canvas);
  let cu = performance.now(); r.setAnimationLoop(() => { if (!thuc) { cu = performance.now(); return; }
    const n = performance.now(), that = n - cu, dt = Math.min(50, that); cu = n; if (!thay) return;
    for (const o of [...chay]) { o.t = Math.min(1, o.t + dt / o.ms); o.f(o.e(o.t)); if (o.t >= 1) { chay.delete(o); o.xong(); } ban = true; }
    if (!s.dang && (Math.abs(s.vy) + Math.abs(s.vp) > .004)) { const k = dt / 16.7; s.yaw += s.vy * k; s.pitch = kep(s.pitch + s.vp * k); const g = .93 ** k; s.vy *= g; s.vp *= g; ban = true; }
    const dich = tuQuay && !s.dang && !s.may ? 1 : 0; da += (dich - da) * Math.min(1, dt / 1500); if (da > .002 && !s.dang && lia) { tLia += dt * da; const d = lia, g = tLia / 1000; if (d.vong) s.yaw += dt * da * d.vong / 1000; else s.yaw += dt * da * Math.cos(g / d.nhip) * d.rong / d.nhip / 1000; s.pitch += (d.cao + 2.2 * Math.sin(g / 11) - s.pitch) * Math.min(1, dt * da / 4000); ban = true; }
    if (song && !may.yeu && !document.hidden && W > 1) { tGio += dt; cho += dt; if (ban || cho > 30) { if (!ban) may.do(that); cho = 0; ban = true; } }
    if (!ban) return; ban = false;
    cam.fov = s.fov; cam.rotation.set(s.pitch * RAD, -s.yaw * RAD, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); r.clear();
    const k = Math.tan(s.fov * RAD / 2) * (1 + s.D), u = mNen.uniforms; mac(0); mac(1); u.t.value = tGio / 1000 % 3680; u.k.value.set(k * W / H, k); u.D.value = s.D; u.R.value.setFromMatrix4(cam.matrixWorld); r.render(nen, cam); if (phu.visible && s.D < .001 && phu.children.length) r.render(phu, cam);
    nghe.khung();
  });
  return api;
}
