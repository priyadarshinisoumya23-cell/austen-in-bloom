// Brushwork for the page itself: bare-canvas swatches, the raw edge of the picture, pressed flowers.
const R = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }

function bristles(c, x0, y, x1, h, rgb, r) {
  const n = Math.max(5, Math.round(h / 2.2))
  for (let i = 0; i < n; i++) {
    const k = r(), yy = y + (i / n - 0.5) * h
    const e = 46 * r() ** 2, s = 34 * r() ** 2, sh = (k - 0.5) * 9
    c.fillStyle = `rgba(${rgb[0] + sh},${rgb[1] + sh},${rgb[2] + sh},.96)`
    c.beginPath(); c.moveTo(x0 + s, yy); c.lineTo(x0 + s + 14, yy - h / n); c.lineTo(x1 - e - 26, yy - h / n); c.lineTo(x1 - e, yy + 0.4); c.lineTo(x1 - e - 18, yy + h / n + 0.6); c.lineTo(x0 + s + 10, yy + h / n + 0.6); c.fill()
  }
}

// Broad strokes of ground paint for text to sit on
export function swatch(seed = 4) {
  const c = document.createElement('canvas'), r = R(seed)
  c.width = 900; c.height = 760
  const x = c.getContext('2d')
  for (let y = 34; y < 735; y += 21) {
    const edge = Math.min(1, (y - 20) / 95, (745 - y) / 95)
    bristles(x, 12 + (1 - edge) * 150 * r() + r() * 30, y, 888 - (1 - edge) * 380 * r() - r() * 44, 34, [240, 235, 220], r)
  }
  return c.toDataURL('image/png')
}

// The unpainted margin of the canvas: loose strokes of ground colour along each edge
export function drawEdge(c) {
  const w = (c.width = innerWidth), h = (c.height = innerHeight), x = c.getContext('2d'), r = R(9), k = Math.min(1, 0.45 + w / 2000)
  const side = (len, ox, oy, rot) => {
    x.save(); x.translate(ox, oy); x.rotate(rot)
    for (let i = -120; i < len; i += 46) {
      const L = 130 + r() * 260, deep = r() ** 2.2 * 26 * k
      bristles(x, i, deep, i + L, 22 * k, [239, 234, 220], r)
      bristles(x, i, 0, i + L, 20 * k, [239, 234, 220], r)
    }
    x.restore()
  }
  side(w, w, h, Math.PI); side(h, 0, h, -Math.PI / 2); side(h, w, 0, Math.PI / 2)
}

function dab(c, x, y, len, wid, rot, col, r) {
  c.save(); c.translate(x, y); c.rotate(rot)
  c.beginPath(); c.moveTo(-len / 2, 0); c.bezierCurveTo(-len / 3, -wid * 0.72, len / 3, -wid * 0.66, len / 2, 0); c.bezierCurveTo(len / 3, wid * 0.66, -len / 3, wid * 0.72, -len / 2, 0)
  c.fillStyle = col; c.fill(); c.clip()
  for (let i = 0; i < 9; i++) { c.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,.2)' : 'rgba(50,40,70,.12)'; c.lineWidth = 0.6 + r() * 1.6; const yy = (r() - 0.5) * wid; c.beginPath(); c.moveTo(-len / 2, yy * 0.5); c.quadraticCurveTo(0, yy * 1.3, len / 2, yy * 0.5); c.stroke() }
  c.restore()
}

export function pressFlower(cv, id) {
  const c = cv.getContext('2d'), r = R(21), P = (a) => a[(r() * a.length) | 0]
  cv.width = 320; cv.height = 400; c.lineCap = 'round'
  const G = ['#596C59', '#6f8a63', '#88a06c', '#4c6657'], pi = Math.PI
  const D = (...a) => dab(c, ...a, r)
  const stem = (x0, y0, cx, cy, x1, y1, w = 5) => { for (let i = 0; i < 4; i++) { c.strokeStyle = G[i]; c.lineWidth = w - i; c.beginPath(); c.moveTo(x0 + i, y0); c.quadraticCurveTo(cx + i, cy, x1, y1); c.stroke() } }
  if (id === 'rose') {
    stem(176, 385, 150, 290, 160, 170)
    for (const [x, y, a] of [[118, 290, 0.5], [206, 262, -0.6], [122, 232, 0.9], [204, 330, -0.35]]) { D(x, y, 92, 44, a, P(G)); D(x, y, 70, 4, a, '#c9d296') }
    const C = ['#b9677b', '#c9788a', '#dd9aa2', '#e9b3b3', '#f2c6c2']
    for (let k = 0; k < 4; k++) for (let i = 0; i < 9 - k * 2; i++) { const a = (i / (9 - k * 2)) * 2 * pi + k * 0.5, d = 56 - k * 16; D(158 + Math.cos(a) * d, 122 + Math.sin(a) * d * 0.9, 74 - k * 13, 46 - k * 8, a + pi / 2, C[(k + (i % 2)) % 5]) }
    D(156, 118, 24, 15, 0.6, '#a4485e'); D(162, 124, 20, 9, 2, '#f2c6c2')
  } else if (id === 'foxglove') {
    stem(160, 390, 168, 220, 156, 30, 6)
    for (const [x, y, a] of [[112, 350, 0.35], [212, 342, -0.4], [128, 318, 0.75]]) D(x, y, 116, 42, a, P(G))
    for (let i = 0; i < 17; i++) { const t = i / 16, s = i % 2 ? 1 : -1, w = 50 - t * 34, y = 285 - t * 250, x = 160 + s * (w * 0.62); D(x, y, w * 1.25, w * 0.74, s > 0 ? 0.6 : pi - 0.6, P(['#b982a4', '#a87098', '#cf9fb8'])); if (t < 0.75) { D(x + s * w * 0.4, y + w * 0.3, w * 0.5, w * 0.42, 0.2, '#ecd3de'); D(x + s * w * 0.42, y + w * 0.32, 5, 4, 0, '#7d4a6e') } }
  } else if (id === 'iris') {
    stem(160, 390, 154, 280, 160, 170, 7)
    for (const [x, y, l, a] of [[110, 280, 230, -1.25 - 0.5], [128, 300, 190, -1.45], [206, 290, 210, -1.35], [226, 312, 170, -1.15]]) D(x, y, l, 24, a, P(G))
    for (const [x, y, l, w, a, k] of [[126, 92, 112, 58, 1.2, '#b0a6d8'], [194, 92, 112, 58, 1.95, '#a296cf'], [160, 82, 110, 54, 1.57, '#c6bde6'], [98, 168, 112, 60, 2.6, '#6e6aa8'], [222, 168, 112, 60, 0.55, '#6e6aa8'], [160, 192, 116, 64, 1.57, '#5a5a96']]) D(x, y, l, w, a, k)
    for (const [x, y, a] of [[112, 160, 2.6], [208, 160, 0.55], [160, 170, 1.57]]) D(x, y, 46, 12, a, '#ecd27a')
  } else if (id === 'waterlily') {
    for (let i = 0; i < 9; i++) D(160 + (r() - 0.5) * 30, 262 + i * 9, 270 - i * 12, 34, (r() - 0.5) * 0.12, P(['#88a67c', '#6f8f74', '#a4b98a', '#7f9c9a']))
    for (let k = 0; k < 3; k++) { const n = 9 - k * 2; for (let i = 0; i < n; i++) { const a = pi + (i / (n - 1)) * pi, d = 70 - k * 15; D(160 + Math.cos(a) * d * 1.15, 232 + Math.sin(a) * d * 0.95, 112 - k * 16, 36, a, ['#e3a5b4', '#f2c9cf', '#fbe6e2'][k]) } }
    for (let i = 0; i < 7; i++) D(142 + i * 6, 214 - Math.sin((i / 6) * pi) * 8, 22, 5, -1.57 + (i - 3) * 0.14, '#ecc766')
  } else {
    stem(60, 30, 150, 22, 270, 44, 8)
    for (const [x, y, a] of [[84, 66, 0.9], [112, 50, 0.4], [236, 70, 2.2], [262, 78, 1.3], [60, 74, 1.6], [206, 52, 2.7]]) D(x, y, 78, 26, a, P(G))
    for (const [cx, L, s] of [[160, 320, 1], [86, 210, 0.7], [236, 190, 0.66]]) for (let i = 0; i < 84 * s; i++) { const t = i / (84 * s), w = 46 * s * (1 - t * 0.85); D(cx + (r() - 0.5) * 2 * w, 52 + t * L, 25 * (1 - t * 0.45), 17 * (1 - t * 0.4), r() * 3, P(['#9a90c6', '#b3a9d8', '#cdc4e6', '#8279b2', '#dcd3ea'])) }
  }
}
