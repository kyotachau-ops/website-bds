// node dong-goi.js <thư mục ra>: gom mọi thứ thành một thư mục chạy độc lập (site/ và may-chu.js).
const fs = require('fs'), path = require('path'), ra = process.argv[2]; if (!ra) { console.log('Cần thư mục ra: node dong-goi.js ../veduta-ban-giao'); process.exit(1); } if (fs.existsSync(ra) && fs.readdirSync(ra).length) { console.log('Thư mục ra phải trống: ' + ra); process.exit(1); }
const o = (...p) => path.join(__dirname, ...p), chep = (tu, den) => { fs.mkdirSync(path.dirname(path.join(ra, den)), { recursive: true }); fs.cpSync(tu, path.join(ra, den), { recursive: true }); };
chep(o('site'), 'site'); for (const f of ['may-chu.js', 'loi-kho.mjs', 'README.md']) chep(o(f), f);
chep(o('../vat-nang/site/js/hau-ky.js'), 'site/js/hau-ky.js');
let n = 0, b = 0; (function dem(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? dem(p) : (n++, b += fs.statSync(p).size); } })(ra); console.log(`${n} file, ${(b / 1e6).toFixed(1)} MB`);
