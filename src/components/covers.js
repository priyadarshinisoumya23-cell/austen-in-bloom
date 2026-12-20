// Binds a book: leather, gold tooling, torn parchment, the collage, and flowers pressed on top.
// The collage itself is public/images/<book>/cover.jpg, so swapping that one file re-covers the book.
import { pressFlower } from './brushwork'

export const asset = (p) => import.meta.env.BASE_URL + p
export const COVER_W = 900, COVER_H = 1260
const LEATHER = { pride: ['#6a6d42', '#4a4f2e', '#848655'], sense: ['#a592b4', '#82708f', '#c6a3ae'] }
const R = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
const loadImage = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src })
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')] }

function leather(x, w, h, id, r) {
  const [a, b, c] = LEATHER[id]
  const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, c); g.addColorStop(0.4, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, w, h)
  for (let i = 0; i < (w * h) / 130; i++) { x.fillStyle = r() < 0.55 ? `rgba(30,22,24,${r() * 0.13})` : `rgba(255,244,214,${r() * 0.1})`; x.beginPath(); x.ellipse(r() * w, r() * h, 1 + r() * 4, 1 + r() * 2.4, r() * 3, 0, 7); x.fill() }
  for (let i = 0; i < 26; i++) { const t = r() * w, u = r() * h; const k = x.createRadialGradient(t, u, 0, t, u, 60 + r() * 170); k.addColorStop(0, `rgba(30,20,24,${r() * 0.2})`); k.addColorStop(1, 'rgba(30,20,24,0)'); x.fillStyle = k; x.fillRect(0, 0, w, h) }
}

function torn(x, l, t, w, h, r, amp) {
  x.beginPath(); const st = 9
  for (let i = 0; i <= w; i += st) x[i ? 'lineTo' : 'moveTo'](l + i, t + r() * amp + Math.sin(i * 0.021) * amp * 0.7)
  for (let i = 0; i <= h; i += st) x.lineTo(l + w - r() * amp - Math.sin(i * 0.017 + 1) * amp * 0.7, t + i)
  for (let i = w; i >= 0; i -= st) x.lineTo(l + i, t + h - r() * amp - Math.sin(i * 0.019 + 2) * amp * 0.7)
  for (let i = h; i >= 0; i -= st) x.lineTo(l + r() * amp + Math.sin(i * 0.023 + 3) * amp * 0.7, t + i)
  x.closePath()
}

function tooling(f, w, h, id) {
  f.strokeStyle = f.fillStyle = '#fff'; f.lineCap = 'round'
  f.lineWidth = 7; f.strokeRect(24, 24, w - 48, h - 48); f.lineWidth = 2.4; f.strokeRect(38, 38, w - 76, h - 76); f.strokeRect(45, 45, w - 90, h - 90)
  const along = (n, put) => { for (let i = 1; i < n; i++) put(i / n, i) }
  const bud = (x, y, a) => { f.save(); f.translate(x, y); f.rotate(a); f.lineWidth = 2.2; for (const s of [-1, 1]) { f.beginPath(); f.moveTo(-15, 0); f.quadraticCurveTo(-4, s * 9, 0, 0); f.quadraticCurveTo(4, s * -9, 15, 0); f.stroke() } f.beginPath(); f.arc(0, 0, 3.4, 0, 7); f.fill(); f.restore() }
  along(22, (t) => { bud(t * w, 60, 0); bud(t * w, h - 60, 0) }); along(31, (t) => { bud(60, t * h, Math.PI / 2); bud(w - 60, t * h, Math.PI / 2) })
  for (const [cx, cy, sx, sy] of [[76, 76, 1, 1], [w - 76, 76, -1, 1], [76, h - 76, 1, -1], [w - 76, h - 76, -1, -1]]) {
    f.save(); f.translate(cx, cy); f.scale(sx, sy); f.lineWidth = 5
    for (const m of [0, 1]) { f.save(); if (m) { f.rotate(Math.PI / 2); f.scale(1, -1) } f.beginPath(); f.moveTo(0, 0); f.bezierCurveTo(50, 6, 92, 14, 118, 2); f.bezierCurveTo(140, -12, 122, -32, 106, -20); f.stroke(); f.beginPath(); f.moveTo(30, 6); f.bezierCurveTo(54, 40, 84, 40, 80, 20); f.stroke(); for (let i = 0; i < 4; i++) { f.beginPath(); f.ellipse(34 + i * 21, 20 - i * 3, 9, 4.4, 0.6, 0, 7); f.fill() } f.restore() }
    for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283 + 0.4; f.beginPath(); f.ellipse(20 + Math.cos(a) * 11, 20 + Math.sin(a) * 11, 9, 6, a, 0, 7); id === 'pride' ? f.fill() : f.stroke() }
    f.restore()
  }
}

function gild(x, foil, w, h) {
  const [c, g] = sheet(w, h); g.drawImage(foil, 0, 0); g.globalCompositeOperation = 'source-in'
  const k = g.createLinearGradient(0, 0, w, h); ['#8d6a2c', '#e6cd8c', '#a98340', '#f1dfa8', '#9a7434', '#dcbf78', '#8d6a2c'].forEach((q, i) => k.addColorStop(i / 6, q)); g.fillStyle = k; g.fillRect(0, 0, w, h)
  x.save(); x.shadowColor = 'rgba(20,12,10,.65)'; x.shadowBlur = 2; x.shadowOffsetX = -1.5; x.shadowOffsetY = -1.5; x.drawImage(c, 0, 0); x.restore()
}

const cache = {}
export function bindBook(book) { return (cache[book.id] ??= make(book)) }
async function make(book) {
  const W = COVER_W, H = COVER_H, r = R(book.id === 'pride' ? 1813 : 1811), id = book.id
  const [art] = await Promise.all([loadImage(asset(book.cover)).catch(() => null), document.fonts?.load("60px 'La Belle Aurore'"), document.fonts?.load("italic 60px 'Cormorant Garamond Variable'")])
  const [c, x] = sheet(W, H), [foil, f] = sheet(W, H)
  leather(x, W, H, id, r); tooling(f, W, H, id); gild(x, foil, W, H)

  const paper = (l, t, w, h, rot, col, write) => {
    x.save(); x.translate(l + w / 2, t + h / 2); x.rotate(rot); x.translate(-w / 2, -h / 2)
    x.shadowColor = 'rgba(24,14,12,.6)'; x.shadowBlur = 16; x.shadowOffsetX = 5; x.shadowOffsetY = 7; torn(x, 0, 0, w, h, r, 9); x.fillStyle = '#fbf3df'; x.fill(); x.shadowColor = 'transparent'
    torn(x, 4, 4, w - 8, h - 8, r, 9); x.fillStyle = col; x.fill(); x.clip()
    if (write) { x.strokeStyle = 'rgba(86,58,46,.5)'; x.lineWidth = 1.6; for (let y = 34; y < h; y += 25) { x.beginPath(); x.moveTo(18, y); for (let i = 18; i < w - 18; i += 5) x.lineTo(i, y + Math.sin(i * 0.9 + y) * 4 * r() - (r() < 0.07 ? 12 : 0)); x.stroke() } }
    x.restore()
  }
  paper(104, 112, 640, 1010, -0.035, id === 'pride' ? '#e2cfa4' : '#e3d3cf', true); paper(148, 130, 652, 1000, 0.028, id === 'pride' ? '#eddcb6' : '#ece0d6', true)

  // The collage, torn out and glued down
  const ah = 1046, ratio = art ? art.width / art.height : 0.62, aw = Math.min(690, ah * ratio), al = (W - aw) / 2, at = (H - ah) / 2
  x.save(); x.shadowColor = 'rgba(24,14,12,.7)'; x.shadowBlur = 20; x.shadowOffsetX = 6; x.shadowOffsetY = 9; torn(x, al - 9, at - 9, aw + 18, ah + 18, R(7), 10); x.fillStyle = '#fbf4e2'; x.fill(); x.restore()
  x.save(); torn(x, al, at, aw, ah, R(8), 7); x.clip()
  if (art) { const s = Math.max(aw / art.width, ah / art.height); x.drawImage(art, al + (aw - art.width * s) / 2, at + (ah - art.height * s) / 2, art.width * s, art.height * s) } else { x.fillStyle = LEATHER[id][2]; x.fillRect(al, at, aw, ah) }
  x.restore()

  // Flowers and ribbon of gold on top
  const sprig = (kind, px, py, s, rot) => { const [k] = sheet(1, 1); pressFlower(k, kind); x.save(); x.translate(px, py); x.rotate(rot); x.shadowColor = 'rgba(24,14,12,.55)'; x.shadowBlur = 12; x.shadowOffsetX = 5; x.shadowOffsetY = 7; x.drawImage(k, -160 * s, -200 * s, 320 * s, 400 * s); x.restore() }
  if (id === 'pride') { sprig('rose', 758, 1040, 0.86, 0.42); sprig('foxglove', 128, 190, 0.62, -0.5) } else { sprig('iris', 138, 1030, 0.82, -0.36); sprig('wisteria', 768, 196, 0.74, 0.2) }
  if (book.label) {
    paper(250, 1082, 430, 88, -0.03, '#f4ead2'); x.save(); x.translate(465, 1126); x.rotate(-0.03); x.fillStyle = '#4b3850'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = "italic 600 50px 'Cormorant Garamond Variable', Georgia, serif"; x.fillText(book.title, 0, 2); x.restore()
  }
  // gold thread round the collage, also catches the light
  const [tf, t] = sheet(W, H); t.strokeStyle = '#fff'; t.lineWidth = 3; t.setLineDash([15, 8]); t.strokeRect(al + 14, at + 14, aw - 28, ah - 28); gild(x, tf, W, H); f.drawImage(tf, 0, 0)
  // the groove where the board meets the spine
  const j = x.createLinearGradient(0, 0, 46, 0); j.addColorStop(0, 'rgba(20,12,14,.5)'); j.addColorStop(0.45, 'rgba(255,240,210,.14)'); j.addColorStop(0.7, 'rgba(20,12,14,.42)'); j.addColorStop(1, 'rgba(20,12,14,0)'); x.fillStyle = j; x.fillRect(0, 0, 46, H)

  const [sp, s] = sheet(150, H), [sfo, sf] = sheet(150, H)
  leather(s, 150, H, id, r); sf.fillStyle = sf.strokeStyle = '#fff'; for (const y of [60, 74, 250, 264, 990, 1004, 1180, 1194]) sf.fillRect(0, y, 150, 5)
  sf.save(); sf.translate(75, 627); sf.rotate(Math.PI / 2); sf.textAlign = 'center'; sf.textBaseline = 'middle'; sf.font = "600 70px 'Cormorant Garamond Variable', Georgia, serif"; sf.fillText(book.title, 0, 4); sf.restore(); gild(s, sfo, 150, H)
  return { cover: c, foil, spine: sp, url: c.toDataURL('image/jpeg', 0.88), edge: LEATHER[id][1] }
}

// Old paper: foxing, fibres and a little warmth at the edges
export function parchment(seed, base) {
  const r = R(seed), [c, x] = sheet(620, 860); x.fillStyle = base; x.fillRect(0, 0, 620, 860)
  for (let i = 0; i < 90; i++) { const a = r() * 620, b = r() * 860, q = 20 + r() * 150, k = x.createRadialGradient(a, b, 0, a, b, q), w = r() < 0.6; k.addColorStop(0, w ? `rgba(166,120,66,${r() * 0.075})` : `rgba(255,252,240,${r() * 0.22})`); k.addColorStop(1, 'rgba(200,160,100,0)'); x.fillStyle = k; x.fillRect(0, 0, 620, 860) }
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(110,78,48,${r() * 0.1})`; x.fillRect(r() * 620, r() * 860, 1 + r() * 5, 0.8) }
  for (let i = 0; i < 16; i++) { x.fillStyle = `rgba(140,92,48,${0.05 + r() * 0.1})`; x.beginPath(); x.arc(r() * 620, r() * 860, 1 + r() * 4, 0, 7); x.fill() }
  return c.toDataURL('image/jpeg', 0.85)
}
