// Màu trời, nắng, đèn theo cao độ mặt trời.
import * as THREE from 'three';
const K = [ // cao độ, đỉnh trời, chân trời, màu nắng, độ mạnh nắng, độ sáng trời
  [-14, '#0a1024', '#202b46', '#ff7a3a', 0, .22],
  [-6,  '#1a2648', '#665676', '#ff7a3a', 0, .3],
  [-1,  '#31509f', '#f0866a', '#ff7b3d', 0, .5],
  [4,   '#4b7cc9', '#ffb98a', '#ff9a52', 2.2, .95],
  [12,  '#3f86d8', '#ffe2bd', '#ffc88a', 3.8, 1.45],
  [28,  '#2f83dd', '#d3ecf8', '#ffe9c9', 4.8, 1.9],
  [70,  '#2378d6', '#c2e4f7', '#fff6e6', 5.2, 2.1]].map(r => [r[0], new THREE.Color(r[1]), new THREE.Color(r[2]), new THREE.Color(r[3]), r[4], r[5]]);
export function mauTroi(cao) {
  let i = 0; while (i < K.length - 2 && cao > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], t = Math.min(1, Math.max(0, (cao - a[0]) / (b[0] - a[0])));
  const l = n => a[n].clone().lerp(b[n], t), s = n => a[n] + (b[n] - a[n]) * t;
  return { dinh: l(1), chan: l(2), nang: l(3), manh: s(4), troi: s(5), dem: 1 - THREE.MathUtils.smoothstep(cao, -5, 5) };
}
export const uTroi = { uDinh: { value: new THREE.Color() }, uChan: { value: new THREE.Color() }, uNang: { value: new THREE.Color() }, uS: { value: new THREE.Vector3(0, 1, 0) }, uDem: { value: 0 }, uTroi: { value: 1 } };
export function vomTroi(r) {
  const v = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: uTroi,
    vertexShader: 'varying vec3 d; void main(){ d=normalize(position); vec4 g=projectionMatrix*vec4(mat3(viewMatrix)*normalize(position)*100.,1.); gl_Position=vec4(g.xy,g.w*.99999,g.w); }',
    fragmentShader: `varying vec3 d; uniform vec3 uDinh,uChan,uNang,uS; uniform float uDem,uTroi;
    float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+vec2(17.,9.); a*=.5; } return s; }
    void main(){ vec3 v=normalize(d); float y=max(v.y,0.); float s=max(dot(v,uS),0.);
      vec3 c=mix(uChan,uDinh,pow(y,.6));
      float thap=1.-smoothstep(.0,.45,uS.y);
      c+=uNang*(pow(s,5.)*.28*thap+pow(s,60.)*.35)*(1.-uDem*.8);
      c+=uNang*smoothstep(.99965,.99985,dot(v,uS))*6.*step(-.02,uS.y);
      vec2 q=v.xz/(y+.16); float m=smoothstep(.50,.82,fbm(q*1.15+3.))*smoothstep(.02,.22,v.y);
      vec3 mc=mix(mix(uChan,vec3(1.),.55),uNang*1.1,pow(s,3.)*.6*thap+.12*thap)*(1.-uDem*.82);
      c=mix(c,mc,m*.72);
      vec2 g=floor(v.xz/(y+.35)*190.); float st=step(.9972,h(g))*h(g+3.); c+=vec3(st)*uDem*smoothstep(.1,.4,y)*(1.-m)*.9;
      if(v.y<0.) c=uChan;
      gl_FragColor=vec4(c*mix(.55,1.,clamp(uTroi,0.,1.)),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  v.frustumCulled = false; return v; // luôn vẽ quanh máy quay, không bị cắt khi nhìn xa
}
