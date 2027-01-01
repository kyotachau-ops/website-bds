// Nexus Tower Việt Trì: góc máy, vị trí, phần nền và chi tiết riêng của dự án. Cảnh và trang dùng chung ở canh-3d.js, trang-3d.js.
import { dungNexus, bietThu, phaoHoa, MAI } from './nexus.js';
import { moTrang } from './trang-3d.js';
import { TAM_AN } from './anh.js';
/** Máy ảnh giải từ phối cảnh (dung-3d/viet-tri/khop.py). */
const ANH = [
  { id: 224, ten: 'Nhìn từ phía sân vườn', gio: 15.9, k: [-281.736, 114.7235, 183.0678, 1.2317, -.1076, .0007, 1.0881, .2178], ti: 16 / 9, tam: .31 },
  { id: 209, ten: 'Pháo hoa trên ngã tư Hai Bà Trưng', gio: 18.62, k: [143.814, 108.661, -259.4535, -2.4694, -.1786, .0006, .902, .0363], ti: 16 / 9, tam: .34 },
].filter(a => !TAM_AN.has(a.id));
const CHO = {
  vuon: { ten: 'Sân vườn trước sảnh A', gio: 15.6, p: [5.2, 6.4, 33.2], n: [18.4, 2.3, 16.2], nd: [20, 4.2, 14], f: 1.3 },
  mai: { ten: 'Vườn trên mái', gio: 17.35, p: [-26.6, MAI + 1.75, -10.4], n: [-50, MAI + 1.55, -7], nd: [-50, MAI + 2, -7], f: 1.25 },
  phao: { ten: 'Pháo hoa trên ngã tư Hai Bà Trưng', gio: 18.62, p: [143.814, 108.661, -259.4535], n: [82.6, 90.7, -182.5], f: .902 }, // cùng chỗ đứng với ảnh 209
};
const PHAO = ANH[1] ? 1 : 'phao';
const TRONG = 'smoothstep(256.,252.,abs(vW.x))*smoothstep(256.,252.,abs(vW.z-20.))';
moTrang({ ANH, CHO, CHANG: { anh: ['vuon', 'Vào sân vườn'], quay: ['vuon', 'Vào sân vườn'], vuon: ['mai', 'Lên vườn mái'], mai: [PHAO, 'Xem pháo hoa'], phao: [0, 'So với phối cảnh'] },
  dat: 'vt', gan: true, vt: [21.3187, 105.4205], pv: 122, tam: [-2, 40, 6], zGan: 6, bong: [0, 36, 6, 108, 320], kc: [170, 460, 105, 1400, 260], thua: 430, dung: (scene, nho) => dungNexus(scene, nho, 'anh/224-n.webp'),
  nen: { ngoai: 'vec3(0.,0.,.6)', yXa: -.6, song: '.05', duong: 'smoothstep(.3,.7,mk.g)',
    lat: `float tg=${TRONG}; vec3 gm=texture2D(uG,vec2((vW.x+256.)/512.,1.-(vW.z+236.)/512.)).rgb;
      if(tg>0.){ float gn=gm.r*(1.-smoothstep(.2,.6,gm.g)), sn=gm.r*smoothstep(.4,.8,gm.g); vec2 q=abs(fract(vW.xz/.9)-.5); vec3 l=vec3(.50,.48,.45)*(.88+.14*hs(floor(vW.xz/.9)))*(1.-.25*smoothstep(.46,.49,max(q.x,q.y))); vec3 cg=co*(1.02+.12*sin(vW.x*.9+vW.z*.5)*smoothstep(260.,60.,dt)); vec3 k=mix(l,cg,smoothstep(.35,.65,gm.b)); k=mix(k,nh,smoothstep(.35,.65,gm.g)); k=mix(k,vec3(.78),sn); c=mix(c,k,tg); nuoc=mix(nuoc,smoothstep(.4,.7,gn),tg); }`,
    nuoc: 'vec3 nc=mix(vec3(.030,.062,.058),vec3(.05,.13,.12),.5+.5*ns(vW.xz*.01)); nc=mix(nc,vec3(.022,.20,.21),step(-460.,-abs(vW.x-330.)-160.)*step(vW.z,20.)*step(-440.,vW.z)*step(256.,max(abs(vW.x),abs(vW.z-20.))));',
    den: '' },
  async them(scene, d, nho, so) { bietThu(scene, so(d.bt), nho); phaoHoa(scene, [-892, 0, 440], nho); } });
