// Trình xem ảnh 360°. Khung đứng yên vẽ bằng một mặt phẳng phủ màn hình; lúc đi sang điểm khác dùng bản đồ
// chiều sâu dựng lại khối phòng để máy quay bước đi thật giữa hai ảnh. Điểm không có chiều sâu thì mờ chồng.
import * as THREE from 'three';
const RAD = Math.PI / 180, giam = matchMedia('(prefers-reduced-motion:reduce)').matches;
const MAU = `uniform sampler2D t0,t1; uniform float m; varying vec3 v;
vec4 anh(sampler2D t,vec2 u,vec2 a,vec2 b){ return textureGrad(t,u,a,b); }
vec3 lay(vec3 d){ d=normalize(d); vec2 u=vec2(atan(d.x,-d.z)*.15915494+.5,.5-asin(clamp(d.y,-1.,1.))*.31830989); vec2 a=dFdx(u),b=dFdy(u); a.x-=floor(a.x+.5); b.x-=floor(b.x+.5); vec3 c=anh(t0,u,a,b).rgb; return m>0.?mix(c,anh(t1,u,a,b).rgb,m):c; }`;
const NEN_V = 'varying vec2 s; void main(){ s=position.xy; gl_Position=vec4(position.xy,1.,1.); }';
const NEN_F = MAU.replace('varying vec3 v;', 'varying vec2 s; uniform vec2 k; uniform float D; uniform mat3 R;') + `
void main(){ vec2 q=s*k; float e=1.+D,a=dot(q,q)+e*e,t=(D*e+sqrt(max(0.,D*D*e*e-a*(D*D-1.))))/a; vec3 d=vec3(q*t,D-e*t); gl_FragColor=vec4(lay(R*d),1.); }`;
const KHOI_V = 'varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const KHOI_F = MAU + 'uniform float o; void main(){ gl_FragColor=vec4(lay(v),o); }';
const muot = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, tron = t => 1 - (1 - t) ** 3;

export function taoXem(canvas, { goc = 'anh/', net: duoiNet } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.autoClear = false; r.outputColorSpace = THREE.LinearSRGBColorSpace; // ảnh đã là màu màn hình, không đổi nữa
  const nho = Math.min(innerWidth, innerHeight) < 700 || r.capabilities.maxTextureSize < 6144; r.setPixelRatio(Math.min(devicePixelRatio, nho ? 2 : 1.75));
  const cam = new THREE.PerspectiveCamera(75, 1, .05, 6000), nen = new THREE.Scene(), phu = new THREE.Scene(); cam.rotation.order = 'YXZ';
  const den = new THREE.DataTexture(new Uint8Array([15, 31, 36, 255]), 1, 1); den.needsUpdate = true;
  const U = () => ({ t0: { value: den }, t1: { value: den }, m: { value: 0 } });
  const mNen = new THREE.ShaderMaterial({ vertexShader: NEN_V, fragmentShader: NEN_F, depthTest: false, depthWrite: false, uniforms: { ...U(), k: { value: new THREE.Vector2() }, D: { value: 0 }, R: { value: new THREE.Matrix3() } } });
  const tam = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mNen); tam.frustumCulled = false; nen.add(tam);
  const s = { yaw: 0, pitch: 0, fov: 75, D: 0, vy: 0, vp: 0, id: null, gio: 'sang', dang: false, quay: 0, khoaKeo: false }; let ban = true, W = 1, H = 1, tuQuay = false;
  const nghe = { khung: () => { }, cham: () => { }, tai: () => { } }, ve = () => { ban = true; };

  // ---- ảnh: bản xem trước hiện ngay, bản nét thay vào sau ----
  const kho = new Map(), GIU = nho ? 2 : 4; let luot = 0;
  function lay(ten) {
    let k = kho.get(ten); if (k) { k.dung = ++luot; return k.hua; }
    k = { dung: ++luot, tex: null }; kho.set(ten, k);
    k.hua = fetch(goc + ten + '.webp').then(x => { if (!x.ok) throw Error('Thiếu ảnh ' + ten); return x.blob(); }).then(b => createImageBitmap(b)).then(b => taoTex(b, k)); k.hua.catch(() => kho.delete(ten)); return k.hua;
  }
  function taoTex(b, k = {}) { const t = new THREE.Texture(b); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true; r.initTexture(t); k.tex = t; return t; }
  function don() { const net = [...kho].filter(([n, k]) => k.tex && !n.endsWith('-s')).sort((a, b) => a[1].dung - b[1].dung); while (net.length > GIU) { const [n, k] = net.shift(); if (k.tex === mNen.uniforms.t0.value || k.tex === mNen.uniforms.t1.value) continue; k.tex.dispose(); k.tex.image?.close?.(); kho.delete(n); } }
  const tenNet = (id, g) => `${id}-${g}${duoiNet ?? (nho ? '-n' : '')}`, tenNho = (id, g) => `${id}-${g}-s`;
  const sau = new Map(), VI = {};
  function laySau(d) { if (!d.p || d.phang) return Promise.resolve(null); if (!sau.has(d.id)) sau.set(d.id, fetch(goc + d.id + '-sau.png').then(x => { if (!x.ok) throw 0; return x.blob(); }).then(b => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })).then(b => dungKhoi(b, d)).catch(() => null)); return sau.get(d.id); }
  function dungKhoi(b, d) { // mỗi điểm ảnh chiều sâu là một đỉnh lưới
    const w = b.width, h = b.height, c = new OffscreenCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); const a = x.getImageData(0, 0, w, h).data, P = new Float32Array((w + 1) * h * 3), I = new Uint32Array(w * (h - 1) * 6);
    for (let j = 0, n = 0; j < h; j++) for (let i = 0; i <= w; i++) { const o = (j * w + i % w) * 4, q = (a[o] * 256 + a[o + 1]) / 1000, A = ((i + .5) / w - .5) * 2 * Math.PI, E = (.5 - (j + .5) / h) * Math.PI, k = Math.cos(E) * q; P[n++] = Math.sin(A) * k; P[n++] = Math.sin(E) * q; P[n++] = -Math.cos(A) * k; }
    for (let j = 0, n = 0; j < h - 1; j++) for (let i = 0; i < w; i++) { const p = j * (w + 1) + i, q = p + w + 1; I[n++] = p; I[n++] = q; I[n++] = p + 1; I[n++] = p + 1; I[n++] = q; I[n++] = q + 1; }
    const Z = new Float32Array((w + 1) * h); for (let i = 0; i < Z.length; i++) Z[i] = Math.hypot(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
    let m = 0; const J = new Uint32Array(I.length); for (let i = 0; i < I.length; i += 3) { const a = Z[I[i]], b = Z[I[i + 1]], c = Z[I[i + 2]]; if (Math.max(a, b, c) < Math.min(a, b, c) * 2.2) { J[m++] = I[i]; J[m++] = I[i + 1]; J[m++] = I[i + 2]; } } // lưới của ảnh đến: bỏ chỗ gãy chiều sâu, để ảnh đi lộ ra bên dưới
    const vt = new THREE.BufferAttribute(P, 3), du = new THREE.BufferAttribute(I, 1), hut = new THREE.BufferAttribute(J.slice(0, m), 1), g = new THREE.BufferGeometry(); g.setAttribute('position', vt); g.setIndex(du);
    const mk = o => new THREE.ShaderMaterial({ vertexShader: KHOI_V, fragmentShader: KHOI_F, uniforms: { ...U(), o: { value: 1 } }, side: THREE.DoubleSide, transparent: true, ...o }), G = new THREE.Group(), truoc = new THREE.Mesh(g, mk({ colorWrite: false })), mau = new THREE.Mesh(g, mk({ depthFunc: THREE.LessEqualDepth })); truoc.renderOrder = 0; mau.renderOrder = 1; G.add(truoc, mau); G.children.forEach(m => m.frustumCulled = false); G.position.set(...d.p); G.u = mau.material.uniforms; G.den = b => g.setIndex(b ? hut : du); return G; }

  // ---- chuyển động ----
  const chay = new Set(); function dong(ms, f, e = muot) { return new Promise(xong => { if (giam) ms = Math.min(ms, 1); const o = { t: 0, ms, f, e, xong }; chay.add(o); ve(); }); }
  let mo = null; // đang mờ chồng giữa hai ảnh cùng một điểm
  const huyMo = () => { if (!mo) return; const u = mNen.uniforms, o = mo.o; u.t0.value = u.t1.value; u.m.value = 0; mo = null; chay.delete(o); o?.xong(); };
  function doiAnh(t, ms = 700) { const u = mNen.uniforms; huyMo(); if (u.t0.value === t) { ve(); return Promise.resolve(); } if (!ms) { u.t0.value = t; ve(); return Promise.resolve(); } u.t1.value = t; const m = {}; mo = m; const truoc = new Set(chay), p = dong(ms, k => { if (mo === m) u.m.value = k; }, k => k); m.o = [...chay].find(o => !truoc.has(o)); return p.then(() => { if (mo === m) { u.t0.value = t; u.m.value = 0; mo = null; ve(); don(); } }); }
  let phien = 0;
  async function net(d, ms = 350) { const ph = phien, g = s.gio; nghe.tai(true); try { const t = await lay(tenNet(d.id, g)); if (ph === phien && s.id === d.id && g === s.gio) await doiAnh(t, ms); } finally { if (ph === phien) nghe.tai(false); } }
  const gan = (a, b) => a + ((b - a + 540) % 360 + 360) % 360 - 180;
  const api = {
    s, cam, r, phu, nho, nghe, ve, dong, giam, muot, tron, gan,
    huong: v => { const [x, y, z] = v; return [Math.atan2(x, -z) / RAD, Math.atan2(y, Math.hypot(x, z)) / RAD]; },
    fovChuan: () => W < H ? 88 : 74,
    /** Hiện một điểm, không đi. */
    async dat(d, { gio = s.gio, nhin = d.nhin, ms = 0 } = {}) { const ph = ++phien; s.gio = gio; const t = await lay(tenNho(d.id, gio)); if (ph !== phien) return; const cu = kho.get(tenNet(d.id, gio))?.tex; s.id = d.id; if (nhin) { s.yaw = nhin[0]; s.pitch = nhin[1]; } s.vy = s.vp = 0; mNen.uniforms.t0.value = ms ? mNen.uniforms.t0.value : cu || t; const h = doiAnh(cu || t, ms); net(d); return h; },
    async gio(d, g) { if (g === s.gio) return; const ph = ++phien; s.gio = g; const cu = kho.get(tenNet(d.id, g)); if (cu?.tex) { cu.dung = ++luot; return doiAnh(cu.tex, 900); } const t = await lay(tenNho(d.id, g)); if (ph !== phien) return; net(d, 500); return doiAnh(t, 900); },
    /** Bước từ điểm a sang b. */
    async di(a, b, { nhin } = {}) {
      if (s.dang) return; s.dang = true; const ph = ++phien, u = mNen.uniforms, dich = nhin || b.nhin; s.vy = s.vp = 0; huyMo();
      try {
        const [tb, ka, kb] = await Promise.all([lay(tenNho(b.id, s.gio)), laySau(a), laySau(b)]), T = kho.get(tenNet(b.id, s.gio))?.tex || tb, y0 = s.yaw, p0 = s.pitch, f0 = s.fov, f1 = api.fovChuan();
        if (ka && kb && !giam) {
          ka.u.t0.value = u.t0.value; ka.u.o.value = 1; kb.u.t0.value = T; const A = new THREE.Vector3(...a.p), B = new THREE.Vector3(...b.p), xa = A.distanceTo(B), di = Math.atan2(B.x - A.x, -(B.z - A.z)) / RAD, y1 = gan(y0, di), y2 = gan(y1, dich[0]); cam.position.copy(A); ka.den(false); kb.den(true); ka.visible = true; kb.visible = false; s.khoi = [ka, kb];
          await dong(900 + xa * 190, t => { cam.position.lerpVectors(A, B, muot(t)); // quay mặt về hướng đi rồi mới xoay sang góc đẹp
            const q = Math.min(1, t / .45), w = Math.max(0, (t - .5) / .5); s.yaw = w > 0 ? y1 + (y2 - y1) * muot(w) : y0 + (y1 - y0) * muot(q); s.pitch = p0 + (dich[1] - p0) * muot(t); s.fov = f0 + (f1 - f0) * t; const o = THREE.MathUtils.smoothstep(t, .3, .72); kb.visible = o > 0; kb.u.o.value = o; if (o >= 1) kb.den(false); // gần tới nơi: lấp kín các chỗ hở
            }, k => k);
          s.khoi = null; u.t0.value = T;
        } else { u.t1.value = T; const y2 = gan(y0, dich[0]); await dong(900, t => { u.m.value = t; s.yaw = y0 + (y2 - y0) * t; s.pitch = p0 + (dich[1] - p0) * t; s.fov = f0 + (f1 - f0) * t; }); u.t0.value = T; u.m.value = 0; }
        s.id = b.id; ve(); if (ph === phien) net(b);
      } finally { s.dang = false; }
    },
    /** Tải sẵn các điểm kề để bước đi không phải chờ. */
    truoc(ds, g = s.gio) { return ds.reduce((p, d) => p.then(() => Promise.all([lay(tenNho(d.id, g)), laySau(d)])).catch(() => { }), Promise.resolve()); },
    async nhin(yaw, pitch, fov = s.fov, ms = 1200) { s.vy = s.vp = 0; const a = s.yaw, b = gan(a, yaw), p = s.pitch, f = s.fov, m = s.may = {}; await dong(ms, t => { if (s.may !== m) return; s.yaw = a + (b - a) * t; s.pitch = p + (pitch - p) * t; s.fov = f + (fov - f) * t; }); },
    chieu(v) { const q = V.set(...v).project(cam); return { x: (q.x + 1) / 2 * W, y: (1 - q.y) / 2 * H, truoc: q.z < 1 && Math.abs(q.x) < 1.2 && Math.abs(q.y) < 1.2 }; },
    chieuHuong(yaw, pitch) { const c = Math.cos(pitch * RAD); return api.chieu([cam.position.x + Math.sin(yaw * RAD) * c * 5, cam.position.y + Math.sin(pitch * RAD) * 5, cam.position.z - Math.cos(yaw * RAD) * c * 5]); },
    tuQuay(b) { tuQuay = b && !giam; ve(); },
    /** Xem thử một ảnh 360° từ máy người xem (không gửi đi đâu). */
    async thu(tep) { const b = await createImageBitmap(tep, tep.size ? { resizeWidth: Math.min(nho ? 4096 : 8192, r.capabilities.maxTextureSize), resizeQuality: 'high' } : {}); if (Math.abs(b.width / b.height - 2) > .06) { b.close(); throw Error('ti-le'); } ++phien; s.id = 'thu'; nghe.tai(false); s.fov = api.fovChuan(); s.pitch = 0; await doiAnh(taoTex(b), 600); },
  };
  const V = new THREE.Vector3();

  // ---- kéo, chụm, phím ----
  const tay = new Map(); let bd = null, chum = 0;
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); tay.set(e.pointerId, [e.clientX, e.clientY]); s.may = null; tuQuay = false; s.vy = s.vp = 0; bd = tay.size === 1 ? [e.clientX, e.clientY, performance.now()] : null; ve(); });
  canvas.addEventListener('pointermove', e => { const c = tay.get(e.pointerId); if (!c) return; if (s.dang || s.D > .01) { c[0] = e.clientX; c[1] = e.clientY; return; }
    if (tay.size === 2) { const q = [...tay.values()], a = Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]); c[0] = e.clientX; c[1] = e.clientY; const b = Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]); if (a && b) thuPhong(a / b); return; }
    const k = s.fov / H, dx = (e.clientX - c[0]) * k, dy = (e.clientY - c[1]) * k; c[0] = e.clientX; c[1] = e.clientY; s.yaw -= dx; s.pitch = kep(s.pitch + dy); s.vy = -dx * .6 + s.vy * .4; s.vp = dy * .6 + s.vp * .4; s.luc = performance.now(); ve(); });
  const tha = e => { if (!tay.delete(e.pointerId)) return; if (s.luc && performance.now() - s.luc > 70) s.vy = s.vp = 0; if (bd && e.type === 'pointerup' && Math.hypot(e.clientX - bd[0], e.clientY - bd[1]) < 7 && performance.now() - bd[2] < 500 && !s.dang) { s.vy = s.vp = 0; const b = canvas.getBoundingClientRect(); nghe.cham(e.clientX - b.left, e.clientY - b.top); } bd = null; ve(); };
  canvas.addEventListener('pointerup', tha); canvas.addEventListener('pointercancel', tha);
  const kep = p => Math.max(-85, Math.min(85, p)), thuPhong = k => { if (s.dang) return; s.may = null; s.fov = Math.max(s.id === 'cao' ? 12 : 32, Math.min(98, s.fov * k)); ve(); };
  canvas.addEventListener('wheel', e => { e.preventDefault(); thuPhong(Math.exp(Math.sign(e.deltaY) * Math.min(60, Math.abs(e.deltaY)) * .0016)); }, { passive: false });
  canvas.addEventListener('keydown', e => { const k = { ArrowLeft: [-9, 0], ArrowRight: [9, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[e.key]; if (k) { e.preventDefault(); tuQuay = false; api.nhin(s.yaw + k[0], kep(s.pitch + k[1]), s.fov, 220); } else if (e.key === '+' || e.key === '=') thuPhong(.88); else if (e.key === '-') thuPhong(1.14); });

  // ---- vẽ: chỉ vẽ khi có gì đổi ----
  new ResizeObserver(() => { W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; r.setSize(W, H, false); cam.aspect = W / H; ve(); }).observe(canvas);
  let cu = performance.now(); r.setAnimationLoop(() => {
    const n = performance.now(), dt = Math.min(50, n - cu); cu = n;
    for (const o of [...chay]) { o.t = Math.min(1, o.t + dt / o.ms); o.f(o.e(o.t)); if (o.t >= 1) { chay.delete(o); o.xong(); } ban = true; }
    if (!tay.size && !s.dang && (Math.abs(s.vy) + Math.abs(s.vp) > .004)) { const k = dt / 16.7; s.yaw += s.vy * k; s.pitch = kep(s.pitch + s.vp * k); const g = .93 ** k; s.vy *= g; s.vp *= g; ban = true; }
    if (tuQuay && !s.dang) { s.yaw += dt * .0032; ban = true; }
    if (!ban) return; ban = false;
    cam.fov = s.fov; cam.rotation.set(s.pitch * RAD, -s.yaw * RAD, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); r.clear();
    if (s.khoi) for (const g of s.khoi) { if (g.visible) { r.clearDepth(); r.render(g, cam); } }
    else { const k = Math.tan(s.fov * RAD / 2) * (1 + s.D); mNen.uniforms.k.value.set(k * W / H, k); mNen.uniforms.D.value = s.D; mNen.uniforms.R.value.setFromMatrix4(cam.matrixWorld); r.render(nen, cam); if (phu.visible && s.D < .001 && phu.children.length) r.render(phu, cam); }
    nghe.khung();
  });
  return api;
}
