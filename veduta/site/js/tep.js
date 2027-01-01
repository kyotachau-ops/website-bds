// File toà nhà đang dùng (file mẫu hoặc file riêng của dự án) và việc tô màu căn theo kho chung. Không cần thư viện 3D.
const nguon = new Map(); export const tep = u => { if (!nguon.has(u)) nguon.set(u, fetch(u).then(r => { if (!r.ok) throw Error('Không tải được ' + u); return r.json(); }).then(d => new Response(new Blob([Uint8Array.from(atob(d[0].goi), x => x.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())); return nguon.get(u); };
export const TOA_MAU = 'tep/toa-nha.json', tepMau = () => tep(TOA_MAU).then(b => b.slice(0)); let dangDung = null; export const khiDoi = new Set();
/** Đổi file toà nhà cho mọi sa bàn đang mở. null = về file mẫu. File riêng được giữ lại trong trình duyệt này. */
const tuKho = (viec, v) => new Promise((ok, loi) => { const m = indexedDB.open('lien-mach', 1); m.onupgradeneeded = () => m.result.createObjectStore('tep'); m.onerror = loi; m.onsuccess = () => { const g = m.result.transaction('tep', viec === 'get' ? 'readonly' : 'readwrite').objectStore('tep'), r = viec === 'get' ? g.get('toa') : v ? g.put(v, 'toa') : g.delete('toa'); r.onsuccess = () => ok(r.result); r.onerror = loi; }; });
export async function dungTep(buf, luu = true) { dangDung = buf; if (luu) await tuKho('put', buf).catch(() => { }); const b = buf || await tep(TOA_MAU); khiDoi.forEach(f => f(b)); }
const riengTruoc = tuKho('get').then(b => { if (b instanceof ArrayBuffer) dangDung = b; }).catch(() => { });
export const layTep = theo => Promise.race([riengTruoc, new Promise(r => setTimeout(r, 1500))]).then(() => theo && dangDung || tep(TOA_MAU));
/** File riêng của dự án, nếu có. */
export const tepRieng = () => Promise.race([riengTruoc, new Promise(r => setTimeout(r, 1500))]).then(() => dangDung);
/** Giữ màu các căn trên mô hình luôn khớp kho chung. */
export function noiMau(sb, kho, can) { const tat = () => sb.cans.forEach((_, ma) => { const c = can(kho, ma); c && sb.mau(ma, c.tt); }); sb.sanSang.then(tat); const doi = () => sb.sanSang.then(tat); const lai = () => { setTimeout(doi, 400); setTimeout(doi, 2500); }; khiDoi.add(lai); const t0 = kho.nghe((k) => { if (k === 'bang') return doi(); if (k.startsWith('can-')) { const c = can(kho, k.slice(4)); c && sb.mau(c.ma, c.tt, 1); } }); return () => { t0(); khiDoi.delete(lai); }; }
