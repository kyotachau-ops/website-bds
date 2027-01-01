// Nhạc nền: một bản piano lặp mãi, chỉ vang khi người xem bấm bật, không ngắt khi đổi màn.
const KHOA = 'veduta-nhac', nut = document.getElementById('nhac'), chu = nut.querySelector('span'); let may = null, bat = false, nhip = 0;
const keu = () => bat && !document.hidden;
/** Lên hoặc xuống tiếng êm. iPhone không cho chỉnh âm lượng nên ở đó chỉ phát và dừng. */
function em(ms) { clearInterval(nhip); const tu = may.volume, toi = keu() ? 1 : 0, t0 = performance.now(); nhip = setInterval(() => { const p = Math.min(1, (performance.now() - t0) / ms); may.volume = tu + (toi - tu) * p; if (p === 1) { clearInterval(nhip); if (!toi) may.pause(); } }, 40); }
async function chay(ms) { may ??= Object.assign(new Audio(), { preload: 'none', loop: true, src: 'tep/nhac.mp3', volume: 0 }); if (keu()) { try { await may.play(); } catch (e) { if (e.name !== 'AbortError') { bat = false; ve(); } return; } } em(ms); }
function ve() { nut.setAttribute('aria-pressed', String(bat)); const vi = bat ? 'Tắt nhạc' : 'Bật nhạc', en = bat ? 'Music off' : 'Music on'; chu.dataset.vi = vi; chu.dataset.en = en; chu.textContent = document.documentElement.lang === 'en' ? en : vi; }
function doi(b) { bat = b; try { sessionStorage.setItem(KHOA, b ? '1' : ''); } catch { } ve(); chay(b ? 1600 : 700); }
nut.onclick = () => doi(!bat); document.addEventListener('visibilitychange', () => bat && chay(600));
/** Trang chủ thì nút đứng ở góc phải, màn trong thì nút nằm trong thanh trên cùng. */
export function nhacNoi(dau) { if (dau) { const sau = dau.querySelector(':scope>strong'); sau ? sau.after(nut) : dau.querySelector(':scope>button').before(nut); } else document.body.append(nut); }
ve(); let nho = ''; try { nho = sessionStorage.getItem(KHOA); } catch { } if (nho) addEventListener('pointerup', e => { if (!bat && !nut.contains(e.target)) doi(true); }, { once: true });
export const trangThai = () => ({ bat, chay: !!may && !may.paused, to: may?.volume || 0, luc: may?.currentTime || 0, lap: !!may?.loop });
