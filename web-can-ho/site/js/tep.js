// Đọc tệp dùng chung: gói dữ liệu gzip + base64 nằm trong .json, và ảnh.
export const Tep = new URL('../tep/', import.meta.url).href;
export const anh = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Không tải được ảnh ' + u)); i.src = u; });
const giai = async chu => { const u = Uint8Array.from(atob(chu), c => c.charCodeAt(0)); return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))); };
export async function docGoi(ten) { const r = await fetch(Tep + ten); if (!r.ok) throw new Error('Không tải được ' + ten); return (await giai((await r.json()).gz)).json(); }
export async function docKhoi(ten) { const r = await fetch(Tep + ten); if (!r.ok) throw new Error('Không tải được ' + ten); const j = await r.json(); return { idx: j.idx, buf: new Uint8Array(await (await giai(j.gz)).arrayBuffer()) }; }
