// Sân khấu WebGL: camera trôi trong ảnh phẳng nhờ bản đồ chiều sâu, nước gợn theo mặt nạ
const VS = '#version 300 es\nin vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}';
const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D A,B,a,b;uniform float R,ra,rb,m,t,fa,fb,phA,phB,sA,sB;uniform vec2 cam,panA,panB;uniform float day;
vec3 mot(sampler2D I,sampler2D D,float r,float vua,float ph,vec2 pan,float sau){
  vec2 s=R>r?vec2(1.,r/R):vec2(R/r,1.);
  if(vua>.5)s=R>r?vec2(R/r,1.):vec2(1.,r/R);
  vec2 q=(v-.5)*s;vec2 du=max(1.-s,0.)*.5;
  vec2 uv=.5+q*(vua>.5?1.:.955)+pan*du;uv.y=1.-uv.y;
  vec2 gx=dFdx(uv),gy=dFdy(uv);bool ngoai=vua>.5&&(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.);
  if(ngoai&&sau<.5)return vec3(.008,.086,.11);if(ngoai){vec2 c=.5+(v-.5)*(R>r?vec2(1.,r/R):vec2(R/r,1.))*.9;c.y=1.-c.y;return textureLod(I,c,6.5).rgb*.42;}
  if(sau>.5){
    vec2 h=vec2(cam.x,cam.y)*.028+(vec2(uv.x,1.-uv.y)-.5)*(-.05*day*(.5-.5*cos(ph*.22)));h.y=-h.y;
    float T=1.,buoc=1./22.,dt=0.,tr=1.;vec2 p=uv,pt=uv;
    for(int i=0;i<23;i++){p=uv+h*(T-.35);float d=textureLod(D,p,0.).r;if(d>=T){float x=(d-T),y=(tr-dt);p=mix(p,pt,clamp(x/max(x+y,1e-4),0.,1.));break;}pt=p;tr=T;dt=d;T-=buoc;}
    uv=clamp(p,.002,.998);
    vec2 g=textureLod(D,uv,0.).rg;float w=g.g;
    if(w>.02){float gan=.35+g.r;vec2 k=vec2(uv.x*r,uv.y);float x=sin(k.y*190./gan+t*2.1+sin(k.x*17.)*2.)+.6*sin(k.y*87./gan-t*1.5+k.x*31.);
      uv+=vec2(x*.0013,x*.0006)*gan*w;vec3 c=textureGrad(I,uv,gx,gy).rgb;float l=dot(c,vec3(.3,.6,.1));
      float lap=pow(max(0.,sin(k.x*150./gan+t*1.7+x)*sin(k.y*260./gan-t*2.3)),6.);return c*(1.+.05*x*w)+c*l*lap*w*.9;}
  }
  return textureGrad(I,uv,gx,gy).rgb;}
void main(){
  vec3 c=mot(A,a,ra,fa,phA,panA,sA);
  if(m>0.){vec3 e=mot(B,b,rb,fb,phB,panB,sB);float k=smoothstep(0.,1.,m);c=sqrt(mix(c*c,e*e,k));}
  o=vec4(c,1);}`;
export const it = matchMedia('(prefers-reduced-motion:reduce)').matches;
const anhTai = src => new Promise((ok, loi) => { const i = new Image(); i.onload = () => i.decode ? i.decode().then(() => ok(i), () => ok(i)) : ok(i); i.onerror = () => loi(Error(src)); i.src = src; });

export class SanKhau {
  constructor(cv) {
    this.cv = cv; this.kho = new Map(); this.cam = [0, 0]; this.pan = [0, 0]; this.m = 0; this.hien = null; this.sau = null; this.chay = false; this.net = 1; this.cham = 0; this.t0 = performance.now(); this.lan = 0;
    const gl = this.gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return;
    this.dung(); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.gl = null; }); cv.addEventListener('webglcontextrestored', () => { this.gl = gl; this.kho.clear(); this.dung(); const h = this.hien; this.hien = null; if (h) this.mo(h.a, h.tuy); });
    this.ro = new ResizeObserver(() => this.co()); this.ro.observe(cv);
    // chuột không điều khiển khung hình: ảnh tự chuyển động, vuốt ngang để đổi ảnh, chạm để mở
    cv.addEventListener('pointerdown', e => { this.keo = { x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch {} });
    const tha = e => { const k = this.keo; this.keo = null; if (!k || e.type === 'pointercancel') return; const dx = e.clientX - k.x; if (Math.abs(dx) > 60) this.vuot?.(dx < 0 ? 1 : -1); else if (Math.hypot(dx, e.clientY - k.y) < 8) this.cham1?.(e); }; cv.addEventListener('pointerup', tha); cv.addEventListener('pointercancel', tha);
  }
  dung() {
    const gl = this.gl, sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p); this.u = new Proxy({}, { get: (o, k) => o[k] ??= gl.getUniformLocation(p, k) });
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); ['A', 'B', 'a', 'b'].forEach((k, i) => gl.uniform1i(this.u[k], i));
  }
  // phần ảnh bị cắt theo mỗi chiều
  thua(h) { const R = this.cv.clientWidth / this.cv.clientHeight, r = h.a.r; return h.vua ? [0, 0] : R > r ? [0, 1 - r / R] : [1 - R / r, 0]; }
  tai(a) {
    const k = a.src; if (this.kho.has(k)) { const v = this.kho.get(k); this.kho.delete(k); this.kho.set(k, v); return v; }
    const v = Promise.all([anhTai(a.src), a.sau ? anhTai(a.sau) : null]).then(([i, s]) => { const gl = this.gl; if (!gl) throw Error('gl');
      const T = (im, mip) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); return x; };
      return { i: T(i, 1), s: s && T(s) }; });
    this.kho.set(k, v); v.catch(() => this.kho.delete(k));
    if (this.kho.size > 7) for (const [kk, vv] of this.kho) { if (this.kho.size <= 7) break; if (kk === this.hien?.a.src || kk === this.sau?.a.src || kk === k) continue; this.kho.delete(kk); vv.then(x => { this.gl?.deleteTexture(x.i); x.s && this.gl?.deleteTexture(x.s); }, () => {}); }
    return v;
  }
  async mo(a, tuy = {}) {
    const lan = ++this.lan; if (!this.gl) { this.cv.style.background = `#000 url(${a.src}) center/${tuy.vua ? 'contain' : 'cover'} no-repeat`; return true; }
    const tx = await this.tai(a); if (lan !== this.lan) return false;
    const h = { a, tuy, tx, vua: !!tuy.vua, p: [0, 0], sinh: performance.now() };
    if (this.sau) { this.hien = this.sau; this.sau = null; }
    if (!this.hien || it || tuy.nhanh) { this.hien = h; this.pan = [0, 0]; this.m = 0; } else { this.hien.p = this.hien.p || [0, 0]; this.sau = h; this.tm = performance.now(); }
    this.can = true; this.quay(); return true;
  }
  co() { const d = Math.min(devicePixelRatio, 1.5) * this.net, c = this.cv; c.width = Math.max(1, c.clientWidth * d); c.height = Math.max(1, c.clientHeight * d); this.can = true; if (!this.chay) this.ve(performance.now()); }
  bat(b) { this.chay = b; if (b) { this.truoc = 0; this.quay(); } }
  quay() { if (this.raf) return; const f = now => { this.raf = 0; if (!this.chay || !this.gl) return; if (it && !this.can && !this.sau) { this.raf = requestAnimationFrame(f); return; } const dt = now - (this.truoc || now); this.truoc = now; if (!it && dt && dt < 900) { this.cham += dt > 50 ? 1 : this.cham > 0 ? -1 : 0; if (this.cham > 40 && this.net > .5) { this.net -= .25; this.cham = 0; this.co(); } } this.ve(now); this.raf = requestAnimationFrame(f); }; if (this.chay) this.raf = requestAnimationFrame(f); }
  ve(now) {
    const gl = this.gl; if (!gl || !this.hien) return; const u = this.u, t = it ? 0 : (now - this.t0) / 1000; this.can = false;
    const c = it ? [0, 0] : [Math.sin(t * .33) * .9, Math.cos(t * .27) * .45]; for (const i of [0, 1]) this.cam[i] += (c[i] - this.cam[i]) * (it ? 1 : .05);
    let m = 0; if (this.sau) { m = Math.min(1, (now - this.tm) / 850); if (m >= 1) { this.hien = this.sau; this.sau = null; this.pan = [...this.hien.p]; m = 0; } }
    // ảnh rộng hơn màn thì máy quay tự lia
    const lia = h => { const d = this.thua(h); if (it) return [0, 0]; const s = Math.sin((now - h.sinh) / 1000 * .2); return [d[0] > .02 ? s * .8 + (h.a.lech || 0) * (1 - Math.abs(s)) : 0, d[1] > .02 ? s * .9 : 0]; };
    const dat = (h, s) => { const S = s === 'A' ? 0 : 1, p = lia(h); if (h === this.hien) for (const i of [0, 1]) this.pan[i] += (p[i] - this.pan[i]) * (it ? 1 : .03); const pp = h === this.hien ? this.pan : (h.p = p.slice()); gl.activeTexture(gl.TEXTURE0 + S); gl.bindTexture(gl.TEXTURE_2D, h.tx.i); gl.activeTexture(gl.TEXTURE2 + S); gl.bindTexture(gl.TEXTURE_2D, h.tx.s || h.tx.i); gl.uniform1f(u['r' + s.toLowerCase()], h.a.r); gl.uniform1f(u['f' + s.toLowerCase()], h.vua ? 1 : 0); gl.uniform1f(u['s' + s], h.tx.s ? 1 : 0); gl.uniform1f(u['ph' + s], (now - h.sinh) / 1000); gl.uniform2f(u['pan' + s], ...pp); };
    dat(this.hien, 'A'); dat(this.sau || this.hien, 'B'); gl.viewport(0, 0, this.cv.width, this.cv.height); gl.uniform1f(u.R, this.cv.width / this.cv.height); gl.uniform1f(u.m, m); gl.uniform1f(u.t, t); gl.uniform1f(u.day, it ? 0 : 1); gl.uniform2f(u.cam, ...this.cam); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
