// Chụp 6 mặt khối lập phương từ cảnh 3D Vạt Nắng (web chạy ở CONG). node chup.js NƠI CỠ [giờ,giờ]  -> p360/mat/<nơi>-<giờ>-<mặt>.png
const {chromium}=require('playwright'),fs=require('fs');const [,,noi,co,gs]=process.argv,N=+co;
const GIO={sang:7.75,trua:11.5,chieu:16.25,toi:19.5};
const NOI={ngoai:{p:[6.4,63.95,11.4],an:1},cao:{p:[118,96,150]},hoboi:{p:[66,2.6,31],gan:.3},gym:{p:[8.4,1.72,45.5],gan:.1},bongro:{p:[40,1.9,-20],gan:.3},...JSON.parse(process.env.NOI||'{}')};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:900,height:700},reducedMotion:'reduce'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('**/js/canh.js',async r=>{const x=await r.fetch();r.fulfill({response:x,body:(await x.text()).replace('const api = {','const api = window.__api = { scene, hk, toa, get can() { return can; }, dung: v => { hien = v; },')})});
await p.route('**/js/hau-ky.js',async r=>{const x=await r.fetch();r.fulfill({response:x,body:(await x.text()).replace('k*=1.-dot(q,q)*.22;','')})});
await p.goto(`http://localhost:${process.env.CONG||8123}/`);await p.waitForFunction(()=>window.__c3?.xong,null,{timeout:90000});fs.mkdirSync('p360/mat',{recursive:true});
const o=NOI[noi];await p.evaluate(async o=>{const a=__api;if(o.an)a.toa.nhom.visible=false;a.scene.traverse(x=>{if(x.isLineSegments&&x.parent)x.parent.children.forEach(y=>{if(y.material)y.material.visible=false})});a.dung(false);a.xe?.dat(12)},o);
for(const g of (gs||'sang,trua,chieu,toi').split(',')){await p.evaluate(g=>{__api.s.thang=12;__api.gio(g)},GIO[g]);await p.waitForTimeout(400);
 for(let f=0;f<6;f++){const u=await p.evaluate(async([o,N,f,dem])=>{const T=await import('three'),a=__api,r=a.r,K=1.1,W=Math.ceil(N*K/2)*2;r.setPixelRatio(1);r.setSize(W,W,false);const c=new T.PerspectiveCamera(2*Math.atan(K)*180/Math.PI,1,o.gan||1,9500);c.position.set(...o.p);
   // mặt: phải(đông) trái(tây) trên dưới trước(bắc) sau(nam)
   const D=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,-1],[0,0,1]][f];c.up.set(...(f==2?[0,0,1]:f==3?[0,0,-1]:[0,1,0]));c.lookAt(c.position.x+D[0],c.position.y+D[1],c.position.z+D[2]);c.updateMatrixWorld();
   r.shadowMap.needsUpdate=true;const e=r.toneMappingExposure;a.hk.ve(a.scene,c,{R:2.6,K:1,quang:.2+.4*dem});const v=document.createElement('canvas');v.width=v.height=N;v.getContext('2d').drawImage(r.domElement,(W-N)/2,(W-N)/2,N,N,0,0,N,N);return v.toDataURL('image/png')},[o,N,f,g==='toi'?1:0]);
  fs.writeFileSync(`p360/mat/${noi}-${g}-${f}.png`,Buffer.from(u.split(',')[1],'base64'))}console.log(noi,g)}
await b.close()})()
