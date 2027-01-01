// Xe hơi và xe máy chạy theo tuyến đường thật (tep/xe.json, dựng bằng dung-3d/khu-pho/tuyen.py).
// Mỗi làn một tốc độ nên xe cùng làn không đâm nhau; đi bên phải, đúng chiều, lên xuống cầu theo cao độ mặt cầu.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { docGoi } from './tep.js';
const BUOC = 6, HET = 14; // mét giữa hai điểm mẫu; quãng hiện dần, khuất dần ở hai đầu tuyến
let hat = 11; const rnd = () => (hat = (hat * 16807) % 2147483647) / 2147483647;

/** Khối nhiều mặt cắt: ds = [z, nửa rộng dưới, nửa rộng trên, y dưới, y trên], tô màu theo đỉnh. */
function khoi(ds, mau) {
  const p = [], c = new THREE.Color(mau), t = ([z, a, b, y0, y1]) => [[-a, y0, z], [a, y0, z], [b, y1, z], [-b, y1, z]], q = (a, b, d, e) => p.push(...a, ...b, ...d, ...a, ...d, ...e);
  const V = ds.map(t), n = V.length - 1; q(V[0][3], V[0][2], V[0][1], V[0][0]); q(V[n][0], V[n][1], V[n][2], V[n][3]);
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const l = (k + 1) % 4; q(V[i][l], V[i + 1][l], V[i + 1][k], V[i][k]); }
  return dong(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)), c);
}
function dong(g, c) { if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); g.computeVertexNormals(); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); return g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
const banh = (x, z, r, d) => dong(new THREE.CylinderGeometry(r, r, d, 7).rotateZ(Math.PI / 2).translate(x, r, z), new THREE.Color('#15171a'));
const hinhXe = () => mergeGeometries([ // z dương là đầu xe
  khoi([[-2.15, .82, .78, .38, .92], [-1.9, .9, .84, .28, 1.0], [1.0, .9, .85, .28, .96], [1.95, .88, .8, .28, .8], [2.2, .78, .7, .36, .66]], '#fff'),
  khoi([[-1.85, .8, .74, .95, 1.0], [-1.25, .8, .62, .95, 1.44], [.25, .8, .62, .95, 1.46], [1.15, .8, .74, .93, .97]], '#1a222b'),
  khoi([[-1.2, .62, .58, 1.43, 1.5], [.2, .62, .58, 1.44, 1.51]], '#fff'),
  banh(-.8, -1.35, .33, .22), banh(.8, -1.35, .33, .22), banh(-.8, 1.35, .33, .22), banh(.8, 1.35, .33, .22)]);
const hinhMay = () => mergeGeometries([
  khoi([[-.75, .1, .12, .45, .78], [-.1, .16, .15, .3, .78], [.35, .15, .1, .3, .5], [.6, .16, .08, .4, 1.02]], '#fff'), banh(0, -.62, .27, .1), banh(0, .66, .27, .1),
  khoi([[-.35, .17, .2, .78, 1.38], [-.02, .17, .19, .78, 1.36]], '#8d97a6'), khoi([[-.1, .2, .17, .62, .86], [.35, .19, .16, .6, .8]], '#2a2f3a'), khoi([[-.05, .23, .22, 1.12, 1.28], [.45, .24, .22, .98, 1.1]], '#8d97a6'),
  dong(new THREE.SphereGeometry(.16, 6, 4).translate(0, 1.55, -.14), new THREE.Color('#f2f2ee'))]);
// mẫu nhìn từ xa: vài khối đơn giản
const xaXe = () => mergeGeometries([khoi([[-2.15, .88, .84, .2, .95], [2.15, .84, .76, .2, .78]], '#fff'), khoi([[-1.8, .8, .66, .95, 1.42], [1, .8, .66, .9, 1.42]], '#39424c')]);
const xaMay = () => mergeGeometries([khoi([[-.85, .12, .12, .1, .8], [.85, .12, .12, .1, .8]], '#d8d8d8'), khoi([[-.3, .19, .15, .75, 1.7], [.1, .19, .15, .75, 1.7]], '#7d8694')]);

export async function xeChay(scene, nho, uDen, cam, ten = 'xe.json') {
  const d = await docGoi(ten), so = t => new Int16Array(Uint8Array.from(atob(t), c => c.charCodeAt(0)).buffer), H = so(d.h), V = so(d.v);
  // lấy mẫu đều rồi làm mềm góc cua
  const tuyen = []; let o = 0;
  for (let i = 0; i < H.length; i += 2) {
    const n = H[i + 1], p = []; for (let k = 0; k < n; k++, o += 5) p.push([V[o] / 10, V[o + 1] / 20, V[o + 2] / 10, V[o + 3] / 10, V[o + 4] / 10]);
    const cd = [0]; for (let k = 1; k < n; k++) cd.push(cd[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][2] - p[k - 1][2]));
    const L = cd[n - 1], m = Math.floor(L / BUOC), M = new Float32Array((m + 1) * 7); let j = 0;
    for (let k = 0; k <= m; k++) { const s = Math.min(L, k * BUOC); while (j < n - 2 && cd[j + 1] < s) j++; const u = (s - cd[j]) / (cd[j + 1] - cd[j] || 1); for (let a = 0; a < 5; a++) M[k * 7 + a] = p[j][a] + (p[j + 1][a] - p[j][a]) * u; }
    for (let l = 0; l < 2; l++) { const c = M.slice(); for (let k = 1; k < m; k++) for (const a of [0, 2, 3, 4]) M[k * 7 + a] = (c[k * 7 - 7 + a] + 2 * c[k * 7 + a] + c[k * 7 + 7 + a]) / 4; }
    for (let k = 0; k <= m; k++) { const a = Math.max(0, k - 1) * 7, b = Math.min(m, k + 1) * 7, x = M[b] - M[a], z = M[b + 2] - M[a + 2], l = Math.hypot(x, z) || 1; M[k * 7 + 5] = x / l; M[k * 7 + 6] = z / l; }
    tuyen.push({ M, m, L: m * BUOC, hang: H[i] });
  }
  // xếp xe vào làn: [tuyến, vị trí, tốc độ, cách mép phải, loại]
  const ds = [], thua = nho ? 4.2 : 2.3;
  const lan = (t, v, mep, cach, may) => { for (let s = rnd() * cach; s < t.L - 8; s += (may ? 3.5 : 9) + -Math.log(1 - rnd() * .98) * cach * thua) ds.push([t, s, v, mep + (may ? (rnd() - .5) * .5 : 0), may === 2 ? rnd() < .7 : !!may]); };
  for (const t of tuyen) {
    let rong = 0; for (let k = 0; k <= t.m; k++) rong += (t.M[k * 7 + 3] - t.M[k * 7 + 4]) / (t.m + 1);
    const nhanh = [6, 8, 10, 12, 13][t.hang];
    if (rong < 5.5) { lan(t, nhanh * (.85 + rnd() * .2), Math.min(1.7, rong / 2), [70, 34, 30, 30, 30][t.hang], 2); continue; }
    lan(t, nhanh * (.72 + rnd() * .1), .9, 26, 1); lan(t, nhanh * (.84 + rnd() * .1), 1.9, 34, 1);
    for (let i = 0, m = 4.2; m < rong - 1.2 && i < 4; m += 3.4, i++) lan(t, nhanh * (.9 + i * .1 + rnd() * .05), m, 40 + i * 12, 0);
  }
  const loai = [ds.filter(x => !x[4]), ds.filter(x => x[4])], C = new THREE.Color(), n = ds.length;
  const mau = [['#f4f4f2', '#f4f4f2', '#1d2126', '#b9bec3', '#8f2a26', '#23406e', '#dcd6c8', '#5a6068'], ['#b3312c', '#25477e', '#e9e9e6', '#22262b', '#2e6e5c', '#c9ccd0']];
  const mauXe = loai.map((a, k) => { const c = new Float32Array(a.length * 3); a.forEach((_, i) => C.set(mau[k][rnd() * mau[k].length | 0]).toArray(c, i * 3)); return c; });
  // im[loại][0] gần, [1] xa
  const im = loai.map((a, k) => [k ? hinhMay() : hinhXe(), k ? xaMay() : xaXe()].map(g => { const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: k ? .6 : .32, metalness: k ? 0 : .15, envMapIntensity: 1.2, side: THREE.DoubleSide }), a.length); m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(a.length * 3), 3).setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; })), vi = new Float32Array(n * 2);
  // đèn: mỗi xe một điểm trắng phía trước, một điểm đỏ phía sau, chỉ sáng về hướng của nó
  const P = new Float32Array(n * 6), Hg = new Float32Array(n * 6), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('huong', new THREE.BufferAttribute(Hg, 3).setUsage(THREE.DynamicDrawUsage));
  const den = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uDen },
    vertexShader: 'attribute vec3 huong; varying vec3 c; uniform float uDen; void main(){ vec4 m=modelViewMatrix*vec4(position,1.); float d=-m.z, f=dot(huong.xy,normalize(cameraPosition.xz-position.xz)); c=(huong.z>.5?vec3(1.,.94,.82):vec3(1.,.14,.08))*uDen*1.7*exp(-d*.0004)*smoothstep(4.,20.,d)*smoothstep(-.15,.45,f); gl_Position=projectionMatrix*m; gl_PointSize=uDen<.02?0.:clamp(2600./d,2.2,24.); }',
    fragmentShader: 'varying vec3 c; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(c*(exp(-r*r*6.)*.5+smoothstep(.35,.0,r)*.9),1.); }' }));
  den.frustumCulled = false; scene.add(den);
  /** Đặt mọi xe theo thời gian t (giây). */
  function dat(t) {
    let q = 0; const cx = cam.position.x, cz = cam.position.z; den.visible = uDen.value >= .02;
    for (let k = 0; k < 2; k++) {
      const a = loai[k], N = im[k], so = [0, 0], gan = k ? 150 : 280, mx = mauXe[k], dau = k ? .7 : 2.15;
      for (let i = 0; i < a.length; i++, q += 6) {
        const x = a[i], T = x[0], M = T.M, s = (x[1] + x[2] * t) % T.L, f = s / BUOC, j = Math.min(T.m - 1, f | 0), u = f - j, A = j * 7, B = A + 7, l = b => M[A + b] + (M[B + b] - M[A + b]) * u;
        let dx = l(5), dz = l(6); const h = Math.hypot(dx, dz) || 1; dx /= h; dz /= h;
        const pv = Math.max((l(3) + l(4)) / 2 - (x[3] < 2.5 ? -.3 : 0), l(3) - x[3]), e = Math.max(.001, Math.min(1, s / HET, (T.L - s) / HET)), doc = (M[B + 1] - M[A + 1]) / BUOC, X = l(0) - dz * pv, Y = l(1) + .02, Z = l(2) + dx * pv, xa = Math.hypot(X - cx, Z - cz) > gan ? 1 : 0, E = N[xa].instanceMatrix.array, F = N[xa].instanceColor.array, c = so[xa]++, r = c * 16;
        F[c * 3] = mx[i * 3]; F[c * 3 + 1] = mx[i * 3 + 1]; F[c * 3 + 2] = mx[i * 3 + 2]; vi[q / 3] = X; vi[q / 3 + 1] = Z;
        E[r] = dz * e; E[r + 1] = 0; E[r + 2] = -dx * e; E[r + 4] = 0; E[r + 5] = e; E[r + 6] = 0; E[r + 8] = dx * e; E[r + 9] = doc * e; E[r + 10] = dz * e; E[r + 12] = X; E[r + 13] = Y; E[r + 14] = Z; E[r + 15] = 1;
        if (den.visible) { P[q] = X + dx * dau; P[q + 1] = P[q + 4] = Y + .7; P[q + 2] = Z + dz * dau; P[q + 3] = X - dx * dau; P[q + 5] = Z - dz * dau; Hg[q] = dx; Hg[q + 1] = dz; Hg[q + 2] = 1; Hg[q + 3] = -dx; Hg[q + 4] = -dz; Hg[q + 5] = 0; }
      }
      for (const x of [0, 1]) { const m = N[x]; m.count = so[x]; m.visible = so[x] > 0; for (const t of [m.instanceMatrix, m.instanceColor]) { t.clearUpdateRanges(); t.addUpdateRange(0, so[x] * t.itemSize); t.needsUpdate = true; } }
    }
    if (den.visible) g.attributes.position.needsUpdate = g.attributes.huong.needsUpdate = true;
  }
  dat(0); return { dat, so: loai.map(a => a.length), im: im.flat(), vi };
}
