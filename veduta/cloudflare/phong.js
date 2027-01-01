// Phòng kinh doanh trên Cloudflare: mỗi phòng là một Durable Object, tự ngủ khi không ai bấm và tự xoá sau 30 ngày không dùng.
// Mã phòng là 20 ký tự đầu của sha256(mã quản lý), nên ai cầm mã quản lý mới là trưởng phòng, không cần đăng ký.
import { DurableObject } from 'cloudflare:workers';
import crypto from 'node:crypto';
import * as L from './luat-giu.js';
import { CAN } from './du-an.js';
import { taoLoi } from './loi-kho.mjs';
const sha = x => crypto.createHash('sha256').update(x).digest('hex'), HET = 30 * 864e5, MANH = 15e5, TEP = 25e6;
const tra = (m, d, h = {}) => new Response(typeof d === 'string' ? d : JSON.stringify(d), { status: m, headers: { 'content-type': 'application/json', 'x-content-type-options': 'nosniff', 'cache-control': 'no-store', ...h } });
/** Đọc thân yêu cầu, quá cỡ thì bỏ. */
async function than(q, max) { if (+q.headers.get('content-length') > max) return null; const c = []; let n = 0; if (q.body) for await (const d of q.body) { n += d.length; if (n > max) return null; c.push(d); } const b = new Uint8Array(n); n = 0; for (const d of c) { b.set(d, n); n += d.length; } return b; }
const json = b => { try { return JSON.parse(new TextDecoder().decode(b)); } catch { return null; } };
export class Phong extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.kho = ctx.storage; this.nhip = new Map(); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    ctx.blockConcurrencyWhile(async () => {
      const o = {}, xep = {}; for (const [k, v] of await this.kho.list({ prefix: 'o:' })) o[k.slice(2)] = v; for (const [k, v] of await this.kho.list({ prefix: 'm:' })) xep[k.slice(2)] = v;
      this.o = o; this.maNv = xep.nv || {}; this.cdt = xep.cdt || ''; this.dung = xep.dung || 0; this.hen = await this.kho.getAlarm(); this.muoi = xep.muoi || ''; this.ten = xep.ten || '';
      this.dungLoi();
    });
  }
  dungLoi() {
    this.loi = taoLoi({ o: this.o, maNv: this.maNv, L, CAN, crypto, MUOI: this.muoi, toiDa: 2000, nkToiDa: 800, laTruong: x => !!x && sha(x).slice(0, 20) === this.ten, laCdt: x => !!this.cdt && sha(x) === this.cdt,
      phat: (k, v) => { this.o[k] = v; this.kho.put('o:' + k, v); for (const w of this.ctx.getWebSockets()) { const x = this.loi.choXem(w.deserializeAttachment().vai, k, v); if (x) try { w.send(JSON.stringify({ k: x[0], v: x[1] })); } catch { } } if (k.startsWith('can-')) this.datHen(); },
      xoa: k => { delete this.o[k]; this.kho.delete('o:' + k); }, luuMa: () => this.kho.put('m:nv', this.maNv), ngat: id => { for (const w of this.ctx.getWebSockets()) if (w.deserializeAttachment().id === id) try { w.close(4001, 'doi ma'); } catch { } } });
  }
  /** Báo thức cho căn sắp hết giờ, hoặc ngày dọn phòng bỏ trống. */
  datHen() { let g = this.dung + HET; for (const k in this.o) if (k.startsWith('can-') && this.o[k].tt === 'giu' && this.o[k].het > 0) g = Math.min(g, this.o[k].het); g = Math.max(Date.now() + 50, g); if (this.hen !== g) { this.hen = g; this.kho.setAlarm(g); } }
  async alarm() { this.hen = null; this.loi.nhaHet(); if (Date.now() >= this.dung + HET) { for (const w of this.ctx.getWebSockets()) w.close(4000, 'het han'); await this.kho.deleteAll(); for (const k in this.o) delete this.o[k]; for (const k in this.maNv) delete this.maNv[k]; this.muoi = this.cdt = ''; this.dung = 0; return; } this.datHen(); }
  /** Mỗi địa chỉ tối đa 240 yêu cầu trong 10 giây. */
  qua(ip) { const l = Date.now(), x = this.nhip.get(ip); if (!x || l - x.l > 1e4) { if (this.nhip.size > 500) this.nhip.clear(); this.nhip.set(ip, { l, n: 1 }); return false; } return ++x.n > 240; }
  async fetch(q) {
    const u = new URL(q.url), ten = u.searchParams.get('p'), noi = q.headers.get('upgrade') === 'websocket'; if (this.qua(q.headers.get('cf-connecting-ip') || '')) return tra(429, {}); this.ten ||= ten;
    const khoa = noi ? (q.headers.get('sec-websocket-protocol') || '').split(',').map(x => x.trim()).find(x => /^k-/.test(x))?.slice(2) || '' : q.headers.get('x-khoa') || '', ai = this.loi.aiGoi(khoa);
    if (ai.vai === 'truong' && !this.muoi) { this.muoi = crypto.randomBytes(16).toString('hex'); this.cdt = sha(sha('cdt:' + khoa).slice(0, 24)); this.kho.put({ 'm:muoi': this.muoi, 'm:cdt': this.cdt, 'm:ten': this.ten }); this.dungLoi(); }
    if (!this.muoi) return tra(404, {}, { 'x-phong': 'chua-mo' }); // phòng chỉ có khi trưởng phòng đã vào; mã bịa không tạo ra gì
    if (Date.now() - this.dung > 36e5) { this.dung = Date.now(); this.kho.put('m:dung', this.dung); this.datHen(); }
    if (u.pathname === '/api/nghe') { if (!noi) return tra(426, {}); if (this.ctx.getWebSockets().length > 200) return tra(503, {}); const [a, b] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(b); b.serializeAttachment({ vai: ai.vai, id: ai.id }); return new Response(null, { status: 101, webSocket: a, headers: { 'sec-websocket-protocol': 'veduta' } }); }
    if (u.pathname === '/api/kho' && q.method === 'GET') { this.loi.nhaHet(); return tra(200, this.loi.doc(ai.vai), { 'x-vai': ai.vai, 'x-nv': ai.id, 'x-gio': String(Date.now()) }); }
    if (u.pathname === '/api/kho' && q.method === 'POST') { const b = await than(q, this.loi.laDoi(ai) ? 6e5 : 2e4); return b ? tra(...this.loi.ghi(ai, json(b))) : tra(413, {}); }
    if (u.pathname === '/api/nv' && q.method === 'POST') { const b = await than(q, 2e3); return b ? tra(...this.loi.doiNv(ai, json(b))) : tra(413, {}); }
    if (u.pathname === '/api/tep' && q.method === 'POST') {
      if (ai.vai !== 'truong') return tra(403, {}); const b = await than(q, TEP); if (!b) return tra(413, {}); if (b.length && new TextDecoder('latin1').decode(b.subarray(0, 4)) !== 'glTF') return tra(400, {});
      await this.kho.delete([...(await this.kho.list({ prefix: 'tep:' })).keys()]); for (let i = 0; i * MANH < b.length; i++) this.kho.put('tep:' + String(i).padStart(3, '0'), b.slice(i * MANH, (i + 1) * MANH)); return tra(200, {});
    }
    if (u.pathname === '/api/tep') { const m = [...(await this.kho.list({ prefix: 'tep:' })).values()]; return m.length ? new Response(new Blob(m), { headers: { 'content-type': 'model/gltf-binary', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } }) : tra(404, {}); }
    return tra(404, {});
  }
  webSocketMessage() { } // máy khách chỉ nghe; mọi việc ghi đi qua /api/kho
  webSocketClose(w, m) { try { w.close(m === 1005 || m === 1006 ? 1000 : m); } catch { } }
}
export default { fetch: () => new Response('', { status: 404 }) };
