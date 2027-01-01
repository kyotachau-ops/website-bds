// Lớp sống phủ lên ảnh chụp thật: mây trôi, nước lay, đèn thành phố nhấp nháy. Đoạn GLSL dùng chung cho tour 360°, toà nhà và màn mở đầu.
// Mặt nạ: đỏ là trời, lục là nước. q: toạ độ trên ảnh (0..1, y xuống dưới); gx, gy: đạo hàm để lấy đúng mức nét; t: giây; d: đêm (0..1).
export const SONG = `
float bam(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float on(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(bam(i),bam(i+vec2(1,0)),f.x),mix(bam(i+vec2(0,1)),bam(i+vec2(1,1)),f.x),f.y); }
vec3 song(sampler2D a,sampler2D mk,vec2 q,vec2 gx,vec2 gy,float t,float d){
  vec2 m=textureGrad(mk,q,gx,gy).rg; vec3 c=textureGrad(a,q,gx,gy).rgb;
  if(m.r>.5){ float p0=fract(t/46.),p1=fract(p0+.5),cao=smoothstep(.0,.35,1.-q.y*1.6); vec2 v=vec2(.030,-.004)*(.25+.75*cao);
    vec2 a0=q-v*(p0-.5),a1=q-v*(p1-.5); float s0=textureGrad(mk,a0,gx,gy).r,s1=textureGrad(mk,a1,gx,gy).r;
    vec3 x=mix(textureGrad(a,a0,gx,gy).rgb,textureGrad(a,a1,gx,gy).rgb,abs(2.*p0-1.)); c=mix(c,x,smoothstep(.5,1.,m.r)*smoothstep(.9,1.,min(s0,s1))); }
  else if(m.g>.02){ float gan=.35+q.y*1.5; vec2 w=vec2(q.x*420.,q.y*1100.)/gan; float n=on(w+vec2(t*.5,t*1.1))+on(w*1.9-vec2(t*.8,-t*.6))-1.;
    vec3 x=textureGrad(a,q+vec2(n*.0016,n*.0028)*gan,gx,gy).rgb; float l=dot(x,vec3(.3,.6,.1)); x*=1.+n*.16; x+=x*smoothstep(.55,.95,on(w*.8+vec2(-t*.7,t*.9)))*l*.55; c=mix(c,x,m.g); }
  else if(d>.0){ float l=max(c.r,c.g),k=bam(floor(q*vec2(900.,600.))); c*=1.+d*smoothstep(.45,.8,l)*.34*sin(t*(1.+k*3.2)+k*40.); }
  return c; }`;
export const giam = matchMedia('(prefers-reduced-motion:reduce)').matches;
/** Chỉ nhận một cú chạm gọn; rê chuột hay vuốt qua thì bỏ qua, khung hình cứ tự đi. */
export const chiCham = (c, f) => { let d = null; c.addEventListener('pointerdown', e => { d = [e.clientX, e.clientY]; }); c.addEventListener('click', e => { if (!d || Math.hypot(e.clientX - d[0], e.clientY - d[1]) < 8) f(e); d = null; }); };
/** Đếm nhịp thật của máy: máy yếu không giữ nổi thì tắt lớp sống, ảnh đứng yên vẫn nét đủ. */
export function nhipMay(nguong = 62, mau = 14) { let n = 0, tong = 0, yeu = giam; return { get yeu() { return yeu; }, do(dt) { if (yeu || dt > 900) return; tong += dt; if (++n >= mau) { if (tong / n > nguong) yeu = true; n = tong = 0; } } }; }
const VS = 'attribute vec2 p; varying vec2 s; void main(){ s=vec2(p.x*.5+.5,.5-p.y*.5); gl_Position=vec4(p,0.,1.); }';
/** Khung WebGL nhỏ gọn phủ một mặt phẳng: F là mã điểm ảnh (GLSL ES 1, có sẵn textureGrad). */
export function matVe(canvas, F, ten, opt = {}) {
  const g = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance', ...opt }); if (!g) return null;
  const doi = (x, f) => '#version 300 es\n' + (f ? 'precision highp float; out vec4 mau;\n' + x.replace(/varying/g, 'in').replace(/gl_FragColor/g, 'mau').replace(/texture2D/g, 'texture') : x.replace('attribute', 'in').replace('varying', 'out'));
  const p = g.createProgram(); for (const [l, x] of [[g.VERTEX_SHADER, doi(VS)], [g.FRAGMENT_SHADER, doi(F, true)]]) { const s = g.createShader(l); g.shaderSource(s, x); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(s)); g.attachShader(p, s); } g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p); g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  const U = {}, u = n => U[n] ??= g.getUniformLocation(p, n), an = g.getExtension('EXT_texture_filter_anisotropic'); ten.forEach((n, i) => g.uniform1i(u(n), i));
  return {
    g, lon: g.getParameter(g.MAX_TEXTURE_SIZE), anh(n, b, mo) { const i = ten.indexOf(n), t = mo || g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, b); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.MIRRORED_REPEAT); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); if (an) g.texParameterf(g.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t; },
    gan(n, t) { g.activeTexture(g.TEXTURE0 + ten.indexOf(n)); g.bindTexture(g.TEXTURE_2D, t); }, so(n, ...v) { g['uniform' + v.length + 'f'](u(n), ...v); }, ve() { g.viewport(0, 0, canvas.width, canvas.height); g.drawArrays(g.TRIANGLES, 0, 3); }, huy() { g.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
/** Lớp trời và nước của một ảnh toà nhà: trả về canvas trong suốt ngoài trời và nước, để vẽ đè lên ảnh tĩnh. */
export function lopSong(w = 1440) {
  const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * 9 / 16); let v; try { v = matVe(c, `varying vec2 s; uniform sampler2D a,k; uniform float t,d;${SONG} void main(){ vec2 gx=dFdx(s),gy=dFdy(s); vec2 m=textureGrad(k,s,gx,gy).rg; float al=max(m.r,m.g); if(al<.01){ gl_FragColor=vec4(0.); return; } gl_FragColor=vec4(song(a,k,s,gx,gy,t,d)*al,al); }`, ['a', 'k'], { preserveDrawingBuffer: false }); } catch { v = null; }
  if (!v) return null; const kho = new Map();
  return { c, ve(khoa, anh, mk, t, dem) { let x = kho.get(khoa); if (!x) { x = [v.anh('a', anh), v.anh('k', mk)]; kho.set(khoa, x); } v.gan('a', x[0]); v.gan('k', x[1]); v.so('t', t); v.so('d', dem); v.g.clearColor(0, 0, 0, 0); v.g.clear(v.g.COLOR_BUFFER_BIT); v.ve(); return c; }, bo(khoa) { const x = kho.get(khoa); if (x) { x.forEach(t => v.g.deleteTexture(t)); kho.delete(khoa); } }, huy() { kho.clear(); v.huy(); } };
}
