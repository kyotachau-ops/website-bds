// node kiem-tra.js [may|dien-thoai] [thư mục ảnh chụp]   (mở web ở cổng CONG, mặc định 8124; PHAN=1 hoặc 2 để chạy từng nửa)
const {chromium}=require('playwright');const loai=process.argv[2]||'may',ra=process.argv[3]||'.',dt=loai==='dien-thoai',phan=process.env.PHAN;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:dt?{width:390,height:844}:{width:1360,height:800},hasTouch:dt,isMobile:dt});let sai=0;const loi=[];const ok=(t,x)=>{console.log(x?'ĐẠT ':'SAI ',t);if(!x)sai++};
p.on('pageerror',e=>loi.push(e.message));p.on('console',m=>{if(m.type()==='error'||m.text().includes('Thiếu ảnh'))loi.push(m.text())});p.on('response',r=>{if(r.status()>=400)loi.push(r.status()+' '+r.url())});
const chup=n=>p.screenshot({path:`${ra}/${loai}-${n}.png`}),cho=(f,a)=>p.waitForFunction(f,a,{timeout:45000}),yen=()=>cho(()=>!__x.X.s.dang&&!document.body.hasAttribute('data-di'));
if(phan!=='2'){await p.goto(`http://localhost:${process.env.CONG||8124}/`);await p.waitForTimeout(600);await chup('0-hanh-tinh');await cho(()=>document.body.dataset.che==='cao');await p.waitForTimeout(700);await chup('1-toan-canh');
ok('không tràn ngang',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await p.click('#chon');await p.waitForTimeout(2600);await chup('2-chon-can');ok('mở bảng căn 1801',(await p.textContent('#can-ma'))==='Căn 1801');
await p.locator('#tang').fill('9');await p.click('#goc button:nth-child(3)');ok('đổi căn 0903',(await p.textContent('#can-ma'))==='Căn 0903'&&/nhà mẫu/.test(await p.textContent('#can-vao')));
const v=await p.evaluate(()=>{const q=__x.X.chieu([9,40,17]);return[q.x,q.y]});await p.mouse.click(...v);const m=await p.textContent('#can-ma');ok('bấm thẳng vào toà nhà: '+m,m!=='Căn 0903');
await p.locator('#tang').fill('18');await p.click('#goc button:nth-child(1)');await p.click('#can-vao');await cho(()=>document.body.dataset.che==='phong');await yen();await p.waitForTimeout(1800);await chup('3-khach');
await p.click('#gio [data-g=toi]');await p.waitForTimeout(1600);await chup('4-khach-toi');ok('đổi sang tối',await p.evaluate(()=>__x.X.s.gio==='toi'));
await p.click('#tiep');await p.waitForTimeout(900);await chup('5-dang-di');await yen();ok('sang hiên',(await p.textContent('#phong-ten')).startsWith('Hiên'));
await p.click('#gio [data-g=sang]');await p.click('#cham [data-d=bep]');await cho(()=>document.querySelector('#phong-ten').textContent.startsWith('Bếp'));await yen();await p.waitForTimeout(1200);await chup('6-bep');
const nut=await p.evaluate(()=>[...document.querySelectorAll('#nut .di')].map(e=>e.dataset.d));ok('bếp có nút '+nut,nut.length===2);
const y0=await p.evaluate(()=>__x.X.s.yaw);await p.mouse.move(700,300);await p.waitForTimeout(400);ok('di chuột không xoay ảnh',Math.abs(await p.evaluate(()=>__x.X.s.yaw)-y0)<.01);
await p.mouse.move(200,350);await p.mouse.down();await p.mouse.move(330,360,{steps:5});await p.mouse.up();await p.waitForTimeout(300);ok('kéo thì xoay',Math.abs(await p.evaluate(()=>__x.X.s.yaw)-y0)>3);
}if(phan==='2'){await p.goto(`http://localhost:${process.env.CONG||8124}/#khach`);await cho(()=>window.__x?.st.che==='phong');await yen()}
if(phan!=='1'){for(const d of ['ngu1','ngu2','tam','sanh']){await p.click(`#cham [data-d=${d}]`);await cho(d=>__x.st.phong===d&&!__x.X.s.dang&&!document.body.hasAttribute('data-di'),d);await p.waitForTimeout(900);await chup('7-'+d)}ok('đi hết các phòng',true);
await p.click('#hen-mo');await p.click('#don button');ok('nhắc nhập tên',(await p.textContent('#loi')).length>5);await p.fill('#ho-ten','Lan');await p.fill('#dt','0901234567');await chup('8-hen');await p.click('#don button');ok('soạn tin hẹn',/Lan.*căn 1801/.test(await p.textContent('#tin-chu')));await p.click('#hen-dong');
await p.click('#logo');await cho(()=>document.body.dataset.che==='cao');
const anh=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=2000;c.height=1000;const x=c.getContext('2d');for(let i=0;i<20;i++){x.fillStyle=`hsl(${i*18} 60% 55%)`;x.fillRect(i*100,0,100,1000)}return c.toDataURL('image/jpeg').split(',')[1]});
await p.setInputFiles('#tep-anh',{name:'a.jpg',mimeType:'image/jpeg',buffer:Buffer.from(anh,'base64')});await cho(()=>document.body.dataset.che==='thu');ok('mở ảnh 360 của người xem',true);await p.waitForTimeout(700);await chup('9-thu');
const nhoChu=await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<13&&!/SCRIPT|STYLE/.test(e.tagName)).length);ok('không có chữ dưới 13px',nhoChu===0);
await p.setViewportSize({width:320,height:640});await p.waitForTimeout(300);ok('320px không tràn',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
}
ok('không lỗi: '+loi.slice(0,3).join(' | '),!loi.length);await b.close();process.exit(sai?1:0)})().catch(e=>{console.error('HỎNG',e.message.slice(0,400));process.exit(1)});
