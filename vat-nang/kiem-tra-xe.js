// Thử xe chạy (không bật giảm chuyển động). Chạy: python3 -m http.server 8123 -d site &  rồi  node kiem-tra-xe.js
const {chromium}=require('playwright');(async()=>{const cong=process.env.CONG||8123;let hong=0;const ok=(n,v,x='')=>{v||hong++;console.log(v?'ĐẠT':'HỎNG',n,x)};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const q=await(await b.newContext({viewport:{width:640,height:360}})).newPage();q.setDefaultTimeout(100000);q.on('pageerror',e=>ok('xe chạy không lỗi',false,e.message));await q.goto(`http://localhost:${cong}/`);await q.waitForFunction(()=>window.__c3?.xe);
const vt=()=>q.evaluate(()=>{const a=__c3.xe.vi;return {t:__c3.dangChay(),v:Array.from({length:200},(_,i)=>[a[i*2],a[i*2+1]]),hong:__c3.xe.im.some(m=>m.instanceMatrix.array.some(x=>!isFinite(x)))}});
const x0=await vt();await q.waitForTimeout(6000);const x1=await vt(),dt2=x1.t-x0.t,tb=x0.v.map((v,i)=>Math.hypot(v[0]-x1.v[i][0],v[1]-x1.v[i][1])/dt2).sort((a,d)=>a-d)[100]*3.6;ok('xe chạy, tốc độ hợp lý',dt2>0&&tb>20&&tb<70&&!x1.hong,Math.round(tb)+' km/h');
await q.evaluate(()=>{document.documentElement.style.scrollBehavior='auto';scrollTo(0,innerHeight*2)});await q.waitForTimeout(1500);const n0=(await vt()).t;await q.waitForTimeout(1500);ok('cuộn khỏi cảnh thì xe nghỉ',(await vt()).t===n0);
console.log(hong?hong+' HỎNG':'TẤT CẢ ĐẠT');await b.close();process.exit(hong?1:0)})()
