// Thử khu tiện ích và phần bản đồ. Chạy: python3 -m http.server 8123 -d site &  rồi  node kiem-tra-tien-ich.js [may|dien-thoai]
const {chromium}=require('playwright');(async()=>{const dt=process.argv[2]==='dien-thoai',cong=process.env.CONG||8123;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({viewport:dt?{width:390,height:844}:{width:1280,height:720},reducedMotion:'reduce',hasTouch:dt,isMobile:dt});const p=await c.newPage();p.setDefaultTimeout(100000);let loi=0;
p.on('pageerror',e=>{loi++;console.log('ERR',e.message)});p.on('console',m=>m.type()==='error'&&(loi++,console.log('CON',m.text(),m.location().url)));
let hong=0;const ok=(n,v,x='')=>{v||hong++;console.log(v?'ĐẠT':'HỎNG',n,x)};
await p.goto(`http://localhost:${cong}/`);await p.waitForFunction(()=>window.__c3);await p.evaluate(()=>__c3.pho);
const T=s=>p.$eval(s,e=>e.textContent.trim()),J=s=>p.$eval(s,e=>e.click()),che=()=>p.$eval('#san',e=>e.dataset.che);
await p.click('.mo-dau [data-tien]');await p.waitForTimeout(500);ok('mở toàn khu',await che()==='tien'&&await p.isVisible('#noi button'));
const nut=await p.$$eval('#noi button',e=>e.map(x=>{const r=x.getBoundingClientRect();return [x.textContent,r.left>=0&&r.right<=innerWidth&&r.top>=50,r.left,r.top,r.right,r.bottom]}));
ok('đủ 8 nơi, nhãn nằm trong màn',nut.length===8&&nut.every(n=>n[1]),nut.filter(n=>!n[1]).join());
ok('nhãn không đè nhau',!nut.some((a,i)=>nut.some((d,j)=>j>i&&a[2]<d[4]&&d[2]<a[4]&&a[3]<d[5]&&d[3]<a[5])));
await J('#noi [data-n=hoboi]');await p.waitForTimeout(400);ok('bấm nhãn tới hồ bơi',await T('#phong-ten')==='Hồ bơi',await T('#phong-nang'));
const di=[];for(let i=0;i<7;i++){await J('#tiep');await p.waitForTimeout(250);di.push(await T('#phong-ten'))}ok('nút tới lần lượt đủ nơi',new Set(di).size===7&&di[1]==='Sân bóng rổ',di.join(', '));
await J('#phong [data-n=bongro]');await p.waitForTimeout(250);ok('chọn bằng thanh dưới',await T('#phong-ten')==='Sân bóng rổ');
const y0=await p.evaluate(()=>__c3.s.yaw),k=await p.$eval('#canh',e=>{const r=e.getBoundingClientRect();return [r.width*.6,r.height*.3]});await p.mouse.move(...k);await p.mouse.down();await p.mouse.move(k[0]-60,k[1]+10,{steps:4});await p.mouse.up();ok('kéo để nhìn quanh',await p.evaluate(()=>__c3.s.yaw)!==y0);
await p.$eval('#gio',e=>{e.value=20;e.dispatchEvent(new Event('input'))});ok('đổi giờ tối',await p.$eval('#san',e=>e.hasAttribute('data-dem')));
await J('#ve');await p.waitForTimeout(400);ok('về toà nhà',await che()==='toa'&&!await p.isVisible('#noi button'));
await J('#quanh');await p.waitForTimeout(500);ok('quanh nhà có nhãn thật',(await p.$$eval('#ghim span',e=>e.filter(x=>x.style.visibility!=='hidden').length))>=2,await p.$$eval('#ghim span',e=>e.filter(x=>x.style.visibility!=='hidden').map(x=>x.textContent).join(', ')));
let thay=0,lech=0;for(let i=0;i<7;i++){await J(`#phong [data-d="${i}"]`);await p.waitForTimeout(350);lech+=await p.$eval('#san',e=>e.scrollLeft);thay+=await p.$eval('#ghim [data-dang]',e=>e.style.visibility!=='hidden'?1:0)}ok('nhìn về đủ 7 địa danh',thay===7&&!lech,thay+' '+lech);
await J('.mo-dau [data-tien]');await p.waitForTimeout(400);ok('từ quanh nhà sang tiện ích',await che()==='tien'&&!await p.isVisible('#ghim'));
await p.waitForFunction(()=>__c3.xong);await J('#phong [data-n=chay]');await p.waitForTimeout(250);await J('#tiep');await p.waitForFunction(()=>document.getElementById('san').dataset.che==='nha');ok('từ tiện ích vào căn hộ',/Căn 1801/.test(await T('#phong-ten')),await T('#phong-ten'));
await J('#tiep');await p.waitForTimeout(500);await J('#ve');await p.waitForTimeout(300);await J('.mo-dau [data-tien]');await p.waitForTimeout(400);ok('vào nhà rồi ra lại tiện ích',await che()==='tien');
ok('không tràn ngang',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));ok('có ghi nguồn',(await p.$$('#nguon a')).length>30&&/OpenStreetMap/.test(await T('footer')));ok('không lỗi trong máy',!loi,loi);
ok('giảm chuyển động thì xe đứng yên',await p.evaluate(()=>__c3.dangChay())===0);
console.log(hong?hong+' HỎNG':'TẤT CẢ ĐẠT');await b.close();process.exit(hong?1:0)})()
