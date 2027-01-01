// Kho chung: một bảng khoá -> giá trị mà 3D, web khách, máy của sale và màn hình lớn cùng đọc, cùng ghi.
// Khoá: can-<mã> (xem luat-giu.js) · nv-<id> chuyên viên · nk-<id> nhật ký · quydinh {phut} · man {che, ma, phong, ...} · khach-<id> {...} · hen-<id> {...}. Bản ghi mới hơn (t) thắng.
// Ba đường truyền, có đường nào dùng đường đó: các tab cùng máy, máy chủ riêng (may-chu.js), và dữ liệu chung của trang trên claude.ai.
import { datBang, dongHo, bayGio } from './chung.js';
import { hetGio } from './luat-giu.js';
// ---- phòng riêng: trên link công khai (trang có thẻ veduta:phong) mỗi người mở bàn chuyên viên có một phòng của mình; mã phòng nằm ở ?p= nên link nào gửi đi cũng vào đúng phòng
const COPHONG = !self.claude && !!document.querySelector('meta[name="veduta:phong"]'), nho = (k, v) => { try { return v === undefined ? localStorage.getItem(k) || '' : localStorage.setItem(k, v); } catch { return ''; } };
const sha = async x => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(x)))].map(b => b.toString(16).padStart(2, '0')).join('');
const moi24 = () => [...crypto.getRandomValues(new Uint8Array(24))].map(b => 'abcdefghjkmnpqrstuvwxyz23456789x'[b & 31]).join(''), laPhong = x => /^[0-9a-f]{20}$/.test(x || '');
export const canPhong = () => COPHONG && !phong && /^#\/?(sale|ghep|pitch)\b/.test(location.hash);
/** Mở một phòng mới cho máy này rồi vào lại trang. */
export async function phongMoi() { const k = moi24(), p = (await sha(k)).slice(0, 20); nho('lien-mach-khoa:' + p, k); nho('veduta-phong', p); return p; }
let phong = ''; if (COPHONG) { const u = new URL(location.href), p = u.searchParams.get('p'); phong = laPhong(p) ? p : laPhong(nho('veduta-phong')) ? nho('veduta-phong') : ''; if (canPhong()) phong = await phongMoi(); if (phong && phong !== p) { u.searchParams.set('p', phong); history.replaceState(history.state, '', u); } }
/** Địa chỉ của máy chủ, kèm mã phòng nếu có. */
export const api_ = t => 'api/' + t + (phong ? '?p=' + phong : '');
const o = {}, tai = new Set(), id = Math.random().toString(36).slice(2, 9), LUU = 'lien-mach-1' + (phong && ':' + phong), KHOA = 'lien-mach-khoa' + (phong && ':' + phong);
let duong = 'may'; const ngheDuong = new Set();
const moi = (k, v) => v && typeof v === 'object' && +v.t > (+o[k]?.t || 0) && +v.t < Date.now() + 864e5;
function nhan(k, v, tu) { if (typeof k !== 'string' || !/^[a-z]+(-[\w]{1,24})?$/.test(k) || !moi(k, v)) return false; o[k] = v; if (k === 'bang') datBang(v.ds); for (const f of tai) f(k, v, tu); return true; }
/** Căn hết giờ giữ thì báo cho màn hình vẽ lại, đúng một lần; chỉ chạy khi có người nghe. */
function canhGio(lay, phat, con) { const da = {}; let h = 0; return () => { h ||= setInterval(() => { if (!con()) { clearInterval(h); h = 0; return; } const luc = bayGio(), q = lay(); for (const k in q) if (k.startsWith('can-') && hetGio(q[k], luc) && da[k] !== q[k].het) { da[k] = q[k].het; phat(k, q[k]); } }, 1000); }; }
const canh = canhGio(() => o, (k, v) => { for (const f of tai) f(k, v, 'gio'); }, () => tai.size);
const doiDuong = d => { duong = d; ngheDuong.forEach(f => f(d)); };

// ---- cùng máy
let kenh = null, hen = 0; const luu = () => { clearTimeout(hen); hen = setTimeout(() => { try { localStorage.setItem(LUU, JSON.stringify(o)); } catch { } }, 300); };
try { for (const [k, v] of Object.entries(JSON.parse(localStorage.getItem(LUU) || '{}'))) nhan(k, v, 'luu'); } catch { }
try { kenh = new BroadcastChannel(LUU); kenh.onmessage = e => { const d = e.data; if (d?.hoi) { for (const [k, v] of Object.entries(o)) kenh.postMessage({ k, v }); } else if (d && nhan(d.k, d.v, 'tab')) luu(); }; kenh.postMessage({ hoi: 1 }); } catch { }

// ---- gửi đi xa: mỗi khoá một lượt đang chạy, chỉ giữ bản mới nhất
let gui = null; const cho = new Map(), dang = new Set();
async function day(k) { if (!gui || dang.has(k) || !cho.has(k)) return; dang.add(k); const v = cho.get(k); cho.delete(k); try { await gui(k, v); } catch (e) { if (e?.message === 'trung') { api.trung?.(k); } else if (!cho.has(k) && (v._lan = (v._lan || 0) + 1) < 4) { await new Promise(r => setTimeout(r, 900 * v._lan)); if (!cho.has(k) && o[k]?.t === v.t) cho.set(k, v); } else api.loi?.(k); } finally { dang.delete(k); } day(k); }

const api = {
  id, lay: k => o[k], tat: () => ({ ...o }), get duong() { return duong; },
  loc: p => Object.entries(o).filter(([k, v]) => k.startsWith(p) && !v.xoa).map(([k, v]) => [k.slice(p.length), v]),
  nghe(f) { tai.add(f); canh(); return () => tai.delete(f); }, ngheDuong(f) { ngheDuong.add(f); f(duong); return () => ngheDuong.delete(f); },
  dat(k, v) { v = { ...v, t: Math.max(Date.now(), (+o[k]?.t || 0) + 1) }; if (!nhan(k, v, 'day')) return; luu(); kenh?.postMessage({ k, v }); cho.set(k, v); day(k); },
  sua(k, v) { const { t, ...cu } = o[k] || {}; api.dat(k, { ...cu, ...v }); },
};
export const kho = api;

// ---- máy chủ riêng
export const khoaSale = { get v() { return nho(KHOA); }, set v(x) { nho(KHOA, x); } };
/** Link đăng nhập: #sale-<mã> cho chuyên viên và trưởng phòng, #baocao-<mã> cho chủ đầu tư. Cất mã vào máy rồi xoá khỏi thanh địa chỉ. */
export function nhanMa() { const m = !self.claude && /^#(sale|baocao)-([a-z0-9]{12}|[a-z0-9]{24})$/.exec(location.hash); if (!m) return false; khoaSale.v = m[2]; history.replaceState(null, '', '#' + m[1]); return true; }
nhanMa();
async function dongBo() {
  const r = await fetch(api_('kho'), { cache: 'no-store', headers: { 'x-khoa': khoaSale.v } }); if (!r.ok || !/json/.test(r.headers.get('content-type') || '')) return false;
  const vai = r.headers.get('x-vai') || '', nv = r.headers.get('x-nv') || ''; if (api.maychu && (vai !== api.vai || nv !== api.nv)) { location.reload(); return false; } // mã vừa bị ngừng hoặc đổi
  api.maychu = true; api.vai = vai; api.nv = nv; if (phong && vai === 'truong') api.cdt ||= (await sha('cdt:' + khoaSale.v)).slice(0, 24); const gio = +r.headers.get('x-gio'); if (gio) dongHo.lech = gio - Date.now();
  const ds = await r.json(), ban = k => cho.has(k) || dang.has(k), doi = /^(truong|sale)$/.test(vai); for (const k of Object.keys(o)) if ((doi ? /^(can|nk|nv|khach|hen)-/ : /^(can|nk|nv)-/).test(k) && !(k in ds) && !ban(k)) { delete o[k]; tai.forEach(f => f(k, {}, 'xa')); } // máy chủ là bản đúng: bỏ phần còn sót trong máy
  for (const [k, v] of Object.entries(ds)) { if (k.startsWith('can-') && !ban(k) && o[k]?.t !== v.t) delete o[k]; nhan(k, v, 'xa'); } return true;
}
async function mayChu() {
  if (COPHONG && !phong) return false; if (!await dongBo()) return false;
  gui = async (k, v) => { const { _lan, ...d } = v, x = await fetch(api_('kho'), { method: 'POST', headers: { 'content-type': 'application/json', 'x-khoa': khoaSale.v }, body: JSON.stringify({ k, v: d }) }); if (x.status === 409) { const m = await x.json(); if (m?.v) { o[k] = { t: 0 }; nhan(k, m.v, 'xa'); } throw Error('trung'); } if (x.status === 403) { const m = await x.json().catch(() => ({})); if (k.startsWith('can-')) { o[k] = { t: 0 }; nhan(k, m.v || { t: 1 }, 'xa'); luu(); } api.khoa?.(m.ly); return; } if (!x.ok) throw Error(x.status); };
  if (phong) { noiPhong(); [...cho.keys()].forEach(day); return true; }
  const s = new EventSource('api/nghe?khoa=' + encodeURIComponent(khoaSale.v)); s.onmessage = e => { const { k, v } = JSON.parse(e.data); if (nhan(k, v, 'xa')) luu(); }; let lan = 0; s.onopen = () => { doiDuong('xa'); if (lan++) dongBo().catch(() => { }); }; s.onerror = () => doiDuong('cho'); [...cho.keys()].forEach(day); return true;
}
/** Nghe phòng qua WebSocket: đứt thì tự nối lại, nối lại xong thì lấy bản mới nhất. */
function noiPhong() {
  let w = null, lan = 0, hen = 0, song = 0; const k = khoaSale.v.replace(/[^\w]/g, '');
  const noi = () => { clearTimeout(hen); hen = 0; if (w && w.readyState < 2) return; const s = w = new WebSocket(new URL(api_('nghe'), location.href.replace(/^http/, 'ws')), ['veduta', 'k-' + k]); song = Date.now();
    s.onopen = () => { lan = 0; song = Date.now(); doiDuong('xa'); dongBo().catch(() => { }); }; s.onmessage = e => { song = Date.now(); if (e.data === 'pong') return; const { k, v } = JSON.parse(e.data); if (nhan(k, v, 'xa')) luu(); };
    s.onclose = e => { if (s !== w) return; w = null; doiDuong('cho'); if (e.code === 4001) return location.reload(); hen ||= setTimeout(noi, Math.min(15e3, 600 * 2 ** lan++) * (.7 + Math.random() * .6)); }; };
  const thuc = () => { if (document.hidden) return; if (w && Date.now() - song > 5e4) { const s = w; w = null; s.close(); doiDuong('cho'); } if (!w) { lan = 0; noi(); } else if (w.readyState === 1) w.send('ping'); };
  noi(); setInterval(() => { if (w?.readyState === 1) { if (Date.now() - song > 7e4) thuc(); else w.send('ping'); } }, 25e3); addEventListener('online', thuc); document.addEventListener('visibilitychange', thuc);
}
// ---- dữ liệu chung của trang trên claude.ai
async function trang() {
  const db = await self.claude?.use?.('db'); if (!db) return false; const c = db.collection('kho'), rieng = db.collection('khach'), kin = /^(khach|hen|nk|nv)-/; // thông tin khách và đội bán ở ngăn riêng, mỗi người một tờ: chỉ chính họ, chủ trang và người có quyền sửa đọc được
  api.vai = 'trang'; let to = null, so = null; const ghiRieng = async (k, v) => { if (!to) { const n = await self.claude.use('user'), i = n && await n.id(); if (!i) throw Error('chưa đăng nhập'); to = rieng.doc(i); } if (!so) { const s = await to.get(); so = { ...(s.exists ? s.data().o : {}) }; } so[k] = v; const cu = Object.keys(so).filter(x => x.startsWith('nk-')).sort((a, b) => so[a].luc - so[b].luc); while (cu.length > 300) delete so[cu.shift()]; await to.set({ o: { ...so } }); };
  let hang = Promise.resolve(); const xepHang = (k, v) => hang = hang.catch(() => { }).then(() => ghiRieng(k, v)); // một lượt ghi mỗi lúc
  const doc = s => { for (const d of s.docs) if (nhan(d.id, d.data(), 'xa')) luu(); };
  c.onSnapshot(s => { if (duong !== 'xa') { gui = async (k, v) => { const { _lan, ...d } = v; await (kin.test(k) ? xepHang(k, d) : c.doc(k).set(d)); }; doiDuong('xa'); [...cho.keys()].forEach(day); } doc(s); }, () => doiDuong('may')); rieng.onSnapshot(s => { for (const d of s.docs) for (const [k, v] of Object.entries(d.data().o || {})) if (kin.test(k) && nhan(k, v, 'xa')) luu(); }, () => { }); return true;
}
(async () => { try { if (self.claude) await trang(); else await mayChu(); } catch { } })();
/** Kho tách riêng cho phần trình diễn trên trang giới thiệu: không đụng dữ liệu thật. */
export function khoThu() { const q = {}, n = new Set(), canh = canhGio(() => q, (k, v) => n.forEach(f => f(k, v)), () => n.size); return { id: 'thu', lay: k => q[k], tat: () => ({ ...q }), duong: 'thu', loc: p => Object.entries(q).filter(([k, v]) => k.startsWith(p) && !v.xoa).map(([k, v]) => [k.slice(p.length), v]), nghe(f) { n.add(f); canh(); return () => n.delete(f); }, ngheDuong(f) { f('thu'); return () => { }; }, dat(k, v) { q[k] = { ...v, t: Date.now() }; n.forEach(f => f(k, q[k])); }, sua(k, v) { this.dat(k, { ...q[k], ...v }); } }; }
/** Gửi file 3D lên máy chủ riêng cho mọi máy dùng chung. */
export async function guiTep(buf) { if (self.claude || duong !== 'xa') return false; const r = await fetch(api_('tep'), { method: 'POST', headers: { 'x-khoa': khoaSale.v, 'content-type': 'model/gltf-binary' }, body: buf }); if (r.ok) api.dat('tep', { luc: Date.now() }); return r.ok; }
