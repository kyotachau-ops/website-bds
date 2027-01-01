const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});const p=await c.newPage();p.setDefaultTimeout(40000);p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log('CON',m.text(),m.location().url));
const ok=(n,v,x='')=>console.log(v?'ĐẠT':'HỎNG',n,x);
await p.goto(`http://localhost:${process.env.CONG||8123}/`);await p.waitForFunction(()=>window.__c3?.xong);
const T=s=>p.$eval(s,e=>e.textContent.trim());const J=s=>p.$eval(s,e=>e.click());
// lọc
await p.$eval('#tien',e=>{e.value=7500;e.dispatchEvent(new Event('input'))});ok('lọc tiền làm mờ căn đắt',(await p.$$('.goc.mo')).length>=1,(await p.$$('.goc.mo')).length);await p.$eval('#tien',e=>{e.value=9000;e.dispatchEvent(new Event('input'))});
await J('#ne');ok('né nắng chiều',(await p.$$('.goc.mo')).length>=1,(await p.$$('.goc.mo')).length);await J('#ne');
await J('[data-v=doi]');ok('đổi sang tầng còn trống',/17/.test(await T('#tang-chu')),await T('#tang-chu'));
// so sánh
const so=await p.$$('[data-v=so]');ok('nút để so sánh',so.length>=2,so.length);await J('[data-v=so][data-k="0"]').catch(()=>{});await J('[data-v=so][data-k="1"]').catch(()=>{});await J('[data-v=so][data-k="2"]').catch(()=>{});
await p.evaluate(()=>scrollTo(0,1200));await p.waitForTimeout(500);ok('nút so sánh hiện',await p.isVisible('#nut-so'),await T('#nut-so'));await J('#nut-so');await p.waitForTimeout(300);await p.screenshot({path:'/tmp/so-sanh.png'});
ok('bảng so sánh vừa màn',await p.$eval('#so',e=>e.scrollWidth<=e.clientWidth+1),await p.$eval('#so',e=>e.scrollWidth+'/'+e.clientWidth));await p.click('#dong-so');
// trả góp: đối chiếu công thức
const r=await p.evaluate(()=>{const g=document.getElementById('tg-can').textContent.match(/giá ([\d,]+)\s*tỷ/)[1].replace(',','.')*1e3;const v=g*(1-von.value/100),i=lai.value/1200,n=nam.value*12;return [v*i/(1-(1+i)**-n),document.getElementById('tg-thang').textContent]});ok('trả góp',Math.abs(r[0]-parseFloat(r[1].replace(',','.')))<.15,r.join(' '));
// hẹn
await J('#don button.lon');ok('báo thiếu tên',/tên/.test(await T('#loi')));await p.fill('#ho-ten','Khách thử');await p.fill('#dt','123');await J('#don button.lon');ok('báo số sai',/10 số/.test(await T('#loi')));
await p.fill('#dt','0900 000 000');await J('#don button.lon');ok('soạn tin',await p.isVisible('#tin'),await T('#tin-chu'));
// 360
for(const w of [360,320,768]){await p.setViewportSize({width:w,height:740});await p.waitForTimeout(200);ok('không tràn '+w,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
await b.close()})()
