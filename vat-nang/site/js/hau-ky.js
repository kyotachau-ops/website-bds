// Hậu kỳ dùng chung cho các mô hình: vẽ dải sáng rộng, bóng khuất ở kẽ và chân tường, quầng sáng đèn, chỉnh màu. Kèm bóng nắng hai lớp (gần nét, xa phủ cả khu phố).
import * as THREE from 'three';

// ---------- hai bản đồ bóng cho một mặt trời: đèn số 0 lo vùng gần, số 1 (sáng bằng 0) lo vùng xa
const CU = /directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[^;]*;/;
THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replace(CU, m => `
		#if NUM_DIR_LIGHT_SHADOWS > 1
			#if UNROLLED_LOOP_INDEX == 0
				if ( receiveShadow ) { vec4 cg = vDirectionalShadowCoord[ 0 ]; vec2 ug = abs( cg.xy / cg.w - .5 ); float gan = smoothstep( .5, .45, max( ug.x, ug.y ) ), bg = 1., bx = 1.;
					if ( gan > 0. ) bg = getShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowIntensity, directionalLightShadows[ 0 ].shadowBias, directionalLightShadows[ 0 ].shadowRadius, vDirectionalShadowCoord[ 0 ] );
					if ( gan < 1. ) bx = getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, directionalLightShadows[ 1 ].shadowIntensity, directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, vDirectionalShadowCoord[ 1 ] );
					directLight.color *= mix( bx, bg, gan ); }
			#else
				directLight.color *= 0.;
			#endif
		#else
			${m}
		#endif`);
// ánh trời hắt vào chỗ khuất ngoài đời gần xám, để nguyên thì vùng bóng xanh lè
THREE.ShaderChunk.lights_fragment_maps = THREE.ShaderChunk.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );', '{ vec3 ib = getIBLIrradiance( geometryNormal ); iblIrradiance += mix( vec3( dot( ib, vec3( .3, .59, .11 ) ) ) * vec3( 1.02, 1., .98 ), ib, .38 ) * 1.12; }');
/** Đèn bóng xa đi kèm mặt trời. Thêm vào cảnh SAU đèn chính. */
export function bongXa(scene, nho, r, ve, R = 900) {
  const d = new THREE.DirectionalLight('#fff', 0), q = d.shadow.camera; d.castShadow = true; d.shadow.mapSize.setScalar(nho ? 2048 : 4096); d.shadow.bias = -.0009; d.shadow.normalBias = 1.1; q.left = q.bottom = -R; q.right = q.top = R; q.near = 10; q.far = 5200; scene.add(d, d.target); d.shadow.autoUpdate = false;
  // vẽ lại cả khu phố tốn máy, nên lúc kéo mặt trời chỉ cập nhật vài lần mỗi giây rồi chốt ở cuối
  let truoc = -1e9, hen = 0; const lai = () => { clearTimeout(hen); const n = performance.now(); if (n - truoc > 160) { truoc = n; d.shadow.needsUpdate = r.shadowMap.needsUpdate = true; ve(); } else hen = setTimeout(lai, 170 - n + truoc); };
  return Object.assign(S => { d.position.copy(S).setY(Math.max(S.y, .05)).normalize().multiplyScalar(2600); lai(); }, { lai });
}

const VS = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';
const KHUAT = `varying vec2 u; uniform highp sampler2D tD; uniform mat4 iP; uniform vec2 px; uniform float f,R,K;
vec3 P(vec2 q){ float d=texture2D(tD,q).r; vec4 c=iP*vec4(vec3(q,d)*2.-1.,1.); return c.xyz/c.w; }
void main(){ float d0=texture2D(tD,u).r; if(d0>.999999){ gl_FragColor=vec4(1.); return; } vec3 p=P(u); float z=-p.z;
  vec3 a=P(u+vec2(px.x,0.))-p,b=p-P(u-vec2(px.x,0.)),c=P(u+vec2(0.,px.y))-p,e=p-P(u-vec2(0.,px.y)); vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
  float r=R*(1.+z/160.), q=clamp(r*f/z,2.5,64.); r=q*z/f; float g=6.2831*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), s=0., r2=r*r;
  for(int i=0;i<12;i++){ float t=(float(i)+.5)/12., w=g+float(i)*2.39996; vec3 v=P(u+vec2(cos(w),sin(w))*t*q*px)-p; float vv=dot(v,v), k=max(r2-vv,0.)/r2; s+=k*k*max(0.,dot(v,n)-.0012*z)/sqrt(vv+.0004*r2); }
  float ao=pow(max(0.,1.-s/12.*2.6*K),1.3); gl_FragColor=vec4(mix(ao,1.,smoothstep(1800.,5200.,z)),0.,0.,1.); }`;
const MO = `varying vec2 u; uniform sampler2D tA; uniform highp sampler2D tD; uniform mat4 iP; uniform vec2 px; float Z(vec2 q){ float d=texture2D(tD,q).r; vec4 c=iP*vec4(0.,0.,d*2.-1.,1.); return -c.z/c.w; }
void main(){ float z=Z(u),s=0.,w=0.; for(int i=0;i<4;i++) for(int j=0;j<4;j++){ vec2 q=u+(vec2(i,j)-1.5)*px; float k=max(.001,1.-abs(Z(q)-z)/(z*.012+.02)); s+=texture2D(tA,q).r*k; w+=k; } gl_FragColor=vec4(s/w); }`;
const SANG = `varying vec2 u; uniform sampler2D tC; uniform vec2 px; uniform float ng; void main(){ vec3 s=vec3(0.); for(int i=0;i<4;i++){ vec3 c=min(texture2D(tC,u+(vec2(i&1,i>>1)*2.-1.)*px).rgb,vec3(12.)); float l=max(c.r,max(c.g,c.b)); s+=c*smoothstep(ng,ng*2.2,l); } gl_FragColor=vec4(s*.25,1.); }`;
const NHOE = `varying vec2 u; uniform sampler2D tA; uniform vec2 h; void main(){ vec3 s=texture2D(tA,u).rgb*.2; float w[4]; w[0]=.16; w[1]=.12; w[2]=.08; w[3]=.04; for(int i=0;i<4;i++){ vec2 o=h*(float(i)*1.7+1.2); s+=(texture2D(tA,u+o).rgb+texture2D(tA,u-o).rgb)*w[i]; } gl_FragColor=vec4(s,1.); }`;
const CUOI = `varying vec2 u; uniform sampler2D tC,tA,tB; uniform vec2 px; uniform float cA,cB,net;
void main(){ vec3 c=texture2D(tC,u).rgb;
  vec3 m=(texture2D(tC,u+vec2(px.x,0.)).rgb+texture2D(tC,u-vec2(px.x,0.)).rgb+texture2D(tC,u+vec2(0.,px.y)).rgb+texture2D(tC,u-vec2(0.,px.y)).rgb)*.25; c=max(vec3(0.),c+clamp((c-m)*net,-.12*c-.004,.12*c+.004));
  float ao=mix(1.,texture2D(tA,u).r,cA), l=dot(c,vec3(.3,.6,.1)); ao=mix(ao,1.,smoothstep(1.2,3.,l)*.7); c*=mix(vec3(ao),vec3(1.),vec3(.03,.0,.05)); c+=texture2D(tB,u).rgb*cB;
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  vec3 k=clamp(gl_FragColor.rgb,0.,1.); k=pow(k,vec3(1./2.2)); k=mix(k,k*k*(3.-2.*k),.34); float y=dot(k,vec3(.3,.59,.11)); k=mix(vec3(y),k,1.04); vec2 q=u-.5; k*=1.-dot(q,q)*.22;
  k+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
  gl_FragColor=vec4(k,1.); }`;

/** Bộ hậu kỳ. ve(scene, cam, {R: bán kính khuất (m), K: độ đậm}) vẽ một khung ra màn hình. */
export function hauKy(r, nho) {
  const du = r.capabilities.isWebGL2 && (r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float')); let muc = du ? 2 : 0, W = 0, H = 0, T = null;
  const cam0 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), tam = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), s0 = new THREE.Scene(); tam.frustumCulled = false; s0.add(tam);
  const M = (fs, u, tm = false) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false, toneMapped: tm });
  const V2 = () => new THREE.Vector2(), mK = M(KHUAT, { tD: null, iP: null, px: V2(), f: 1, R: 3, K: 1 }), mM = M(MO, { tA: null, tD: null, iP: null, px: V2() }), mS = M(SANG, { tC: null, px: V2(), ng: 1.1 }), mN = M(NHOE, { tA: null, h: V2() }), mC = M(CUOI, { tC: null, tA: null, tB: null, px: V2(), cA: 1, cB: .5, net: .5 }, true);
  const trang = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); trang.needsUpdate = true;
  function co() { const v = r.getDrawingBufferSize(V2()); if (v.x === W && v.y === H && T) return; W = v.x; H = v.y; T && Object.values(T).forEach(t => t.dispose()); const L = { type: THREE.HalfFloatType, depthBuffer: false }, h = (k, o) => new THREE.WebGLRenderTarget(Math.max(1, W / k | 0), Math.max(1, H / k | 0), o), dt = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
    T = { c: new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: nho ? 2 : 4, depthTexture: dt }), a: h(2, { depthBuffer: false }), b: h(2, { depthBuffer: false }), s: h(4, L), n: h(4, L) }; }
  const chay = (m, ra) => { tam.material = m; r.setRenderTarget(ra); r.render(s0, cam0); };
  return {
    get muc() { return muc; }, giam() { if (muc > 0) { muc--; if (!muc) { T && Object.values(T).forEach(t => t.dispose()); T = null; } return true; } return false; },
    ve(scene, cam, { R = 3, K = 1, quang = .35 } = {}) {
      if (!muc) { r.setRenderTarget(null); r.render(scene, cam); return; } co();
      const am = r.shadowMap.needsUpdate; r.setRenderTarget(T.c); r.render(scene, cam); const iP = cam.projectionMatrixInverse, D = T.c.depthTexture; void am;
      if (muc > 1) { Object.assign(mK.uniforms.px.value, { x: 2 / W, y: 2 / H }); mK.uniforms.tD.value = D; mK.uniforms.iP.value = iP; mK.uniforms.f.value = cam.projectionMatrix.elements[5] * H / 4; mK.uniforms.R.value = R; mK.uniforms.K.value = K; chay(mK, T.a); mM.uniforms.tA.value = T.a.texture; mM.uniforms.tD.value = D; mM.uniforms.iP.value = iP; mM.uniforms.px.value.set(2 / W, 2 / H); chay(mM, T.b); }
      mS.uniforms.tC.value = T.c.texture; mS.uniforms.px.value.set(1 / W, 1 / H); chay(mS, T.s); for (let i = 0; i < 2; i++) { mN.uniforms.tA.value = T.s.texture; mN.uniforms.h.value.set((i ? 11 : 4) / W, 0); chay(mN, T.n); mN.uniforms.tA.value = T.n.texture; mN.uniforms.h.value.set(0, (i ? 11 : 4) / H); chay(mN, T.s); }
      const u = mC.uniforms; u.tC.value = T.c.texture; u.tA.value = muc > 1 ? T.b.texture : trang; u.tB.value = T.s.texture; u.px.value.set(1 / W, 1 / H); u.cB.value = quang; chay(mC, null);
    } };
}
