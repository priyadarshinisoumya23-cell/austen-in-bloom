// Head gardener. Decides what grows where and lays down every stroke.
import { hex, rnd, rr, pick, gauss, noise2, clamp, smooth } from './paint'
import { Strokes } from './strokes'
import { height, pathDist, pondAt, WATER_Y } from './land'

const H = (...a) => a.map(hex)
const DEEP = H('#2c4743', '#34534a', '#3d5a55', '#4a5a72', '#415f4c')
const MID = H('#596C59', '#6b8560', '#7b9468', '#6f8f7c', '#88a06c')
const LIGHT = H('#B8C5A5', '#c9d296', '#dcdb9e', '#a9bd84', '#e8e2ac')
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
const jig = (c, k = 0.06) => c.map((v) => v + (rnd() - 0.5) * k)
const leafCol = (l) => jig(l < 0.36 ? pick(DEEP) : l < 0.68 ? pick(MID) : pick(LIGHT), 0.07)
const SUN = [0.62, 0.62, 0.48]

const ROSES = [
  H('#c9788a', '#dd9aa2', '#f2c6c2', '#f8e2d8'),
  H('#b98a86', '#D9B7B0', '#ecd2c8', '#f8ece0'),
  H('#a4485e', '#c26274', '#dc8d93', '#f0bdb5'),
  H('#d9c3a0', '#ecdcc0', '#f7eedc', '#fffaf0'),
]

export function plant() {
  const S = new Strokes()

  const rose = (x, y, z, r, pal, from = 0.62, sway = 0.02) => {
    S.add(x, y, z, r * 2, r * 1.8, rr(0, 6), jig(pal[0]), { mark: 2, from, sway })
    S.add(x + r * 0.16, y + r * 0.2, z + 0.03, r * 1.5, r * 1.35, rr(0, 6), jig(pal[1], 0.04), { mark: 2, from: from + 0.02, sway })
    S.add(x + r * 0.22, y + r * 0.3, z + 0.06, r, r * 0.75, rr(0, 6), jig(pal[2], 0.04), { mark: 1, from: from + 0.04, sway })
    S.add(x + r * 0.1, y + r * 0.22, z + 0.09, r * 0.55, r * 0.35, rr(0, 6), jig(pal[rnd() < 0.4 ? 0 : 3], 0.04), { mark: 1, from: from + 0.05, sway })
  }

  // A cloud of leaves: strokes on the skin of an ellipsoid, lit from the upper right.
  const cloud = (cx, cy, cz, rx, ry, rz, n, size, { from = 0.35, sway = 0.04, tint, tk = 0, lift = 0 } = {}) => {
    for (let i = 0; i < n; i++) {
      const u = rr(-1, 1), th = rr(0, 6.283), k = Math.sqrt(1 - u * u)
      const nx = k * Math.cos(th), ny = u, nz = k * Math.sin(th)
      const rad = 0.62 + 0.42 * Math.sqrt(rnd())
      let l = 0.42 + 0.42 * (nx * SUN[0] + ny * SUN[1] + nz * SUN[2]) + gauss() * 0.22 + lift
      let c = leafCol(clamp(l))
      if (tint) c = mix(c, tint, tk * rr(0.5, 1))
      S.add(cx + nx * rx * rad, cy + ny * ry * rad, cz + nz * rz * rad, size * rr(0.7, 1.5), size * rr(0.35, 0.62), rr(-0.9, 0.9) + (rnd() < 0.3 ? 1.5 : 0), c, { mark: pick([0, 1, 1, 3]), from, sway })
    }
  }

  // --- Ground -------------------------------------------------------------
  const shadeSpots = [[-11, 22, 7], [12, 20, 7], [-14, 6, 8], [15, 2, 7], [-12, -8, 6], [13, -14, 6], [-16, 34, 7], [16, 33, 7]]
  const ground = (x, z, sc, from) => {
    const pd = pathDist(x, z), p = pondAt(x, z)
    if (p < 0.97) return
    const y = height(x, z) + rr(0.02, 0.07)
    if (pd < 1.25 + 0.25 * noise2(x * 2, z * 2)) return
    let l = 0.6 + 0.35 * (noise2(x * 0.22 + 4, z * 0.35) - 0.5) + gauss() * 0.16
    for (const [a, b, r] of shadeSpots) l -= 0.34 * (1 - smooth(r * 0.5, r * 1.15, Math.hypot(x - a, (z - b) * 1.2))) * (0.6 + 0.6 * noise2(x * 1.3, z * 1.3))
    const c = l < 0.3 ? jig(pick(H('#46614f', '#53698a', '#4f6d58', '#5c6f86')), 0.05) : leafCol(clamp(l + 0.04))
    S.add(x, y, z, sc * rr(0.8, 1.6), sc * rr(0.28, 0.5), gauss() * 0.5, c, { kind: 1, mark: pick([0, 0, 1]), from })
  }
  for (let i = 0; i < 15000; i++) { const z = rr(-16, 38); ground(gauss() * 24, z, 0.62, 0.3) }
  for (let i = 0; i < 9000; i++) { const z = rr(-82, -14); ground(gauss() * 46, z, 1.7, 0.24) }
  for (let i = 0; i < 2600; i++) ground(rr(-70, 70), rr(-60, 30), 2.4, 0.22)

  // The path: pale stone in sun, violet in shade
  const STONE = H('#e9dfc9', '#dccfb4', '#D9C8A4', '#f2ead9', '#cdbfb4', '#c8bcc4')
  const SHADE = H('#a59fb0', '#9c98a6', '#b3a8ac', '#a7a695')
  // a first broad layer of warm ground, then the stones
  for (let i = 0; i < 7000; i++) {
    const z = rr(-9, 42), x = rr(-3, 14)
    if (pathDist(x, z) > 1.12) continue
    const dark = noise2(x * 0.9 + 3, z * 0.55) > 0.6
    S.add(x, height(x, z) + rr(0.0, 0.03), z, rr(0.8, 1.5), rr(0.4, 0.6), gauss() * 0.3, jig(hex(dark ? pick(['#a7a0a6', '#b1a59f']) : pick(['#d3c5a6', '#cdbda0', '#d6c9b3'])), 0.03), { kind: 1, mark: 0, from: 0.33 })
  }
  for (let i = 0; i < 17000; i++) {
    const far = rnd() < 0.3
    const z = far ? rr(-72, -16) : rr(-9, 42), x = far ? rr(-2.8, 2.8) : rr(-3, 14)
    if (pathDist(x, z) > 1.2 + 0.2 * noise2(x * 2, z * 2)) continue
    const dark = noise2(x * 0.9 + 3, z * 0.55) + gauss() * 0.16 > 0.63
    const k = far ? 1.6 : 1
    S.add(x, height(x, z) + rr(0.03, 0.08), z, rr(0.35, 0.85) * k, rr(0.18, 0.32) * k, gauss() * 0.45, jig(pick(dark ? SHADE : STONE), 0.05), { kind: 1, mark: pick([0, 1, 1]), from: 0.36 })
  }

  // --- Distance: hills and parkland woods ----------------------------------
  for (let k = 0; k < 4; k++) {
    const z = -135 + k * 13
    for (let i = 0; i < 900; i++) {
      const x = rr(-125, 125)
      const top = 9 - k * 1.2 + 9 * noise2(x * 0.018 + k * 7, k) + 2 * noise2(x * 0.1, k + 3)
      const y = rr(-1, 1) * 0.5 * top + top * 0.5
      const t = y / top
      S.add(x, y, z, rr(4, 9), rr(1.4, 2.8), gauss() * 0.35, jig(mix(pick(H('#6d8a92', '#7c94a0', '#6f8a7c')), pick(H('#A8B9B0', '#b9c5b2', '#b3b3c4')), clamp(t + gauss() * 0.3)), 0.04), { from: 0.08 + k * 0.03 })
    }
  }
  const wood = (x, z, s, from = 0.2) => {
    const y = height(x, z)
    cloud(x, y + 4.4 * s, z, 4 * s, 4.2 * s, 3.4 * s, 130, 1.5 * s, { from, sway: 0.05 })
    cloud(x + 1.6 * s, y + 6 * s, z + 1, 2.6 * s, 2.4 * s, 2.4 * s, 60, 1.2 * s, { from: from + 0.05, sway: 0.06, lift: 0.12 })
  }
  for (const sgn of [-1, 1]) for (let i = 0; i < 11; i++) wood(sgn * (33 + (i % 3) * 7 + rr(-2, 2)), -88 + i * 7.5, rr(1.1, 1.8))
  for (let i = 0; i < 9; i++) wood(-52 + i * 13, -97 + rr(-3, 3), rr(1.5, 2.1), 0.14)

  // Clipped yews lining the drive, and a hedge each side
  for (let i = 0; i < 7; i++) for (const sgn of [-1, 1]) {
    const z = -24 - i * 7, x = sgn * 6.4, y = height(x, z)
    for (let j = 0; j < 330; j++) {
      const t = 1 - Math.sqrt(rnd()), a = rr(0, 6.283), r = 1.2 * (1 - t) + 0.08
      const l = 0.36 + 0.3 * Math.cos(a - 0.6) + gauss() * 0.14
      S.add(x + Math.cos(a) * r, y + t * 3.6, z + Math.sin(a) * r, rr(0.35, 0.6), rr(0.2, 0.34), 1.5 + gauss() * 0.7, leafCol(clamp(l)), { mark: 1, from: 0.3 })
    }
  }

  // --- Near trees -----------------------------------------------------------
  const tree = (x, z, s, n = 620) => {
    const y = height(x, z)
    const blobs = [[0, 6.4, 0, 2.7], [-2.1, 5.2, 0.5, 2], [2.1, 5.5, 0.2, 2.1], [0.6, 8.1, -0.4, 1.9], [-1.2, 7.4, 0.8, 1.7], [1.8, 4.2, 1.1, 1.4]]
    for (const [a, b, c, r] of blobs) cloud(x + a * s, y + b * s, z + c * s, r * s, r * 0.82 * s, r * s, (n / 2.6) | 0, 0.56 * s, { from: 0.4, sway: 0.07 })
  }
  tree(-12.5, 21, 1.15); tree(13.5, 18.5, 1.2); tree(-19, 33, 1.4, 500); tree(19, 31, 1.45, 500)
  tree(-21, 8, 1.5); tree(22, 5, 1.5); tree(17.5, -15, 1.3, 480); tree(-27, -8, 1.7, 480); tree(29, -9, 1.7, 480)

  // Weeping willows over the pond
  const willow = (x, z, s) => {
    const y = height(x, z)
    cloud(x, y + 7.2 * s, z, 3 * s, 1.5 * s, 2.8 * s, 260, 0.8 * s, { from: 0.42, sway: 0.06, tint: hex('#cfd29a'), tk: 0.3 })
    for (let i = 0; i < 150; i++) {
      const a = rr(0, 6.283), r = rr(0.5, 1) ** 0.6 * 3.9 * s, top = y + (7.4 - r * 0.28) * s, len = rr(3.2, 6.4) * s
      const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r
      const face = Math.cos(a - 0.65)
      for (let k = 0; k < len; k += 0.62) {
        const yy = top - k
        if (yy < WATER_Y + 0.15) break
        const l = 0.5 + 0.26 * face - k * 0.018 + gauss() * 0.16
        S.add(px + Math.cos(a) * k * 0.07, yy, pz + Math.sin(a) * k * 0.07, rr(0.7, 1.15), rr(0.1, 0.2), 1.57 + gauss() * 0.16, mix(leafCol(clamp(l)), hex('#b9c48a'), 0.25), { mark: pick([0, 3]), from: 0.45, sway: 0.05 + k * 0.02 })
      }
    }
  }
  willow(-11.8, -5.5, 1); willow(12.8, -11, 0.92)

  // --- Rose walk -------------------------------------------------------------
  const bush = (x, z, r, pal, n = 10) => {
    const y = height(x, z)
    cloud(x, y + r * 0.72, z, r, r * 0.8, r, (210 * r) | 0, 0.23, { from: 0.5, sway: 0.025 })
    for (let i = 0; i < n; i++) {
      const a = rr(0, 6.283), e = rr(0.05, 1.3)
      rose(x + Math.cos(a) * Math.cos(e) * r * 1.04, y + r * 0.72 + Math.sin(e) * r * 0.86, z + Math.sin(a) * Math.cos(e) * r * 1.04, rr(0.1, 0.2), pal)
    }
  }
  const pathX = (z) => { let b = 0, bd = 9; for (let x = -3; x < 3; x += 0.1) { const d = pathDist(x, z); if (d < bd) { bd = d; b = x } } return b }
  for (let z = 34; z > 11; z -= 1.55) {
    const px = pathX(z)
    for (const sgn of [-1, 1]) {
      if (z < 14.6) continue
      bush(px + sgn * rr(2.2, 2.6), z + rr(-0.4, 0.4), rr(0.62, 0.95), pick(ROSES), 13)
      if (rnd() < 0.8) bush(px + sgn * rr(3.9, 4.8), z + rr(-0.6, 0.6), rr(0.9, 1.35), pick(ROSES), 13)
    }
  }
  // The rose arch
  const AZ = 16, AX = pathX(16)
  for (let i = 0; i < 2600; i++) {
    const t = rnd(), R = 2.15
    let x, y
    if (t < 0.28) { x = -R; y = (t / 0.28) * 2.3 } else if (t > 0.72) { x = R; y = ((1 - t) / 0.28) * 2.3 } else { const a = Math.PI * (1 - (t - 0.28) / 0.44); x = Math.cos(a) * R; y = 2.3 + Math.sin(a) * 1.75 }
    const thick = 0.34
    const ox = gauss() * thick, oy = gauss() * thick, oz = gauss() * 0.55
    const l = 0.46 + ox * 0.5 + oy * 0.6 + oz * 0.3 + gauss() * 0.16
    if (i % 12) S.add(AX + x + ox, y + oy, AZ + oz, rr(0.18, 0.36), rr(0.09, 0.16), rr(-1.5, 1.5), leafCol(clamp(l)), { mark: pick([1, 3]), from: 0.52, sway: 0.02 })
    else rose(AX + x + ox * 1.2, y + oy * 1.2, AZ + oz + 0.25, rr(0.11, 0.2), pick([ROSES[0], ROSES[1], ROSES[3]]))
  }

  // Spires: foxglove, delphinium, lavender
  const spire = (x, z, h, w, cols, from = 0.6) => {
    const y = height(x, z)
    S.add(x, y + h * 0.4, z, h * 0.9, 0.05, 1.57, pick(MID), { from: 0.5, sway: 0.03 })
    const n = Math.max(6, (h * 13) | 0)
    for (let i = 0; i < n; i++) {
      const t = i / n, k = 1 - t * 0.75
      S.add(x + gauss() * w * k, y + h * (0.36 + 0.66 * t), z + gauss() * w * k, 0.17 * k + 0.05, 0.12 * k + 0.04, rr(0.6, 2.4), jig(mix(pick(cols), [1, 0.97, 0.94], rnd() * 0.25), 0.07), { mark: 1, from, sway: 0.03 + t * 0.03 })
    }
  }
  const FOX = H('#b982a4', '#cf9fb8', '#e3c3d0', '#a87098'), DEL = H('#7486b4', '#8fa3c8', '#6a75a6', '#aab8d6'), LAV = H('#8f86b4', '#a79cc6', '#7d7aa8', '#bdb3d2')
  for (let i = 0; i < 150; i++) {
    const z = rr(11, 35), sgn = rnd() < 0.5 ? -1 : 1, x = pathX(z) + sgn * rr(3, 7.5)
    const k = noise2(x * 0.35 + 20, z * 0.35)
    if (k < 0.46) spire(x, z, rr(1.1, 1.75), 0.1, FOX); else if (k < 0.66) spire(x, z, rr(1.2, 1.9), 0.11, DEL)
  }
  for (let i = 0; i < 260; i++) {
    const z = rr(11.5, 36), sgn = rnd() < 0.5 ? -1 : 1
    spire(pathX(z) + sgn * rr(1.35, 1.75), z, rr(0.4, 0.62), 0.05, LAV)
  }

  // The specimens a visitor can pick, grown a little larger so they can be found
  rose(AX + 2.3, 1.45, AZ + 0.7, 0.34, ROSES[0]); rose(AX + 2.62, 1.05, AZ + 0.6, 0.24, ROSES[0])
  for (let i = 0; i < 10; i++) S.add(AX + 2.4 + gauss() * 0.4, 1.2 + gauss() * 0.4, AZ + 0.45, 0.4, 0.2, rr(-1, 1), leafCol(0.5), { mark: 3, from: 0.52 })
  spire(2.1, 21.6, 1.75, 0.13, FOX); spire(2.4, 21.5, 1.45, 0.12, FOX); spire(1.85, 21.4, 1.3, 0.11, FOX)
  bush(-3.3, 13, 1, ROSES[1], 13); bush(-4.6, 11.8, 1.2, ROSES[3], 13); bush(3.4, 13.6, 0.9, ROSES[0], 12)

  // Meadow: grass blades and loose flowers everywhere else
  const MEAD = H('#f6f1e2', '#e8c9c4', '#d88f8c', '#efdf9d', '#b4add0', '#f1d8cf', '#c9d4e0')
  for (let i = 0; i < 13000; i++) {
    const x = gauss() * 20, z = rr(-15, 37), p = pondAt(x, z)
    if (p < 1.04 || pathDist(x, z) < 1.45) continue
    const y = height(x, z), bank = p < 1.25
    if (i % 4) S.add(x, y + 0.16, z, rr(0.3, bank ? 0.95 : 0.6), rr(0.04, 0.09), 1.57 + gauss() * 0.5, leafCol(clamp(0.58 + gauss() * 0.3)), { mark: 3, from: 0.5, sway: 0.03 })
    else if (noise2(x * 0.3, z * 0.3 + 8) > 0.42) S.add(x, y + rr(0.2, 0.5), z, rr(0.1, 0.2), rr(0.08, 0.15), rr(0, 3), jig(pick(MEAD), 0.05), { mark: pick([1, 2]), from: 0.62, sway: 0.03 })
  }
  for (let i = 0; i < 1500; i++) {
    const x = gauss() * 34, z = rr(-60, -17)
    if (Math.abs(x) < 8) continue
    S.add(x, height(x, z) + 0.3, z, rr(0.3, 0.55), rr(0.2, 0.36), rr(0, 3), jig(pick(MEAD), 0.05), { mark: 1, from: 0.45 })
  }

  // --- The pond ----------------------------------------------------------------
  const IRIS = H('#6e6aa8', '#8d85c2', '#b0a6d8', '#5a5a96', '#d9cfe8')
  const iris = (x, z, s = 1) => {
    const y = Math.max(height(x, z), WATER_Y)
    for (let i = 0; i < 9; i++) S.add(x + gauss() * 0.22, y + 0.42 * s, z + gauss() * 0.2, rr(0.8, 1.25) * s, rr(0.06, 0.1), 1.57 + gauss() * 0.34, leafCol(clamp(0.45 + gauss() * 0.3)), { mark: 3, from: 0.55, sway: 0.03 })
    for (let i = 0; i < 3; i++) {
      const fx = x + gauss() * 0.28, fy = y + rr(0.9, 1.25) * s, fz = z + gauss() * 0.2
      S.add(fx, fy + 0.09, fz, 0.22, 0.15, 1.5, jig(IRIS[2]), { mark: 2, from: 0.66, sway: 0.04 })
      S.add(fx - 0.1, fy - 0.03, fz + 0.03, 0.22, 0.12, 0.8, jig(pick(IRIS)), { mark: 3, from: 0.67, sway: 0.04 })
      S.add(fx + 0.1, fy - 0.03, fz + 0.03, 0.22, 0.12, 2.3, jig(pick(IRIS)), { mark: 3, from: 0.67, sway: 0.04 })
      S.add(fx, fy, fz + 0.05, 0.07, 0.04, 1.5, hex('#ecd27a'), { mark: 1, from: 0.7, sway: 0.04 })
    }
  }
  for (let i = 0; i < 190; i++) {
    const a = rr(0, 6.283), k = rr(0.98, 1.12)
    const x = Math.cos(a) * 9.6 * k, z = -3 + Math.sin(a) * 10.2 * k, p = pondAt(x, z)
    if (p < 0.95 || p > 1.2 || pathDist(x, z) < 1.1) continue
    if (z > 5 && x > -3.4 && x < 4.2) continue // keep the view over the water open
    iris(x, z, rr(0.85, 1.15))
  }
  iris(2.6, 6.9, 1.25); iris(2.95, 6.8, 1.15)
  const PAD = H('#6f8f74', '#88a67c', '#a4b98a', '#5d7f74', '#7f9c9a', '#b9c69a')
  const LILY = [H('#e3a5b4', '#f2c9cf', '#fbe6e2'), H('#f0e6d8', '#fbf6ea', '#fffdf6'), H('#d88aa4', '#ebb3c0', '#f8dcdc')]
  const rafts = [[-4.6, 3.4, 1.6], [2.6, 2.2, 1.5], [-1.2, -0.6, 1.7], [5.6, -2.2, 1.5], [-5.8, -2.6, 1.5], [0.8, -4.6, 1.6], [-3, -9.6, 1.6], [4.2, -9.4, 1.5], [5.2, 2.8, 1.1]]
  const blooms = []
  for (const [rx, rz, r] of rafts) {
    for (let i = 0; i < 46; i++) {
      const a = rr(0, 6.283), k = Math.sqrt(rnd()) * r
      const x = rx + Math.cos(a) * k * 1.65, z = rz + Math.sin(a) * k * 0.75
      if (pondAt(x, z) > 0.93) continue
      const s2 = rr(0.42, 0.82)
      S.add(x, WATER_Y + 0.02 + rnd() * 0.03, z, s2, s2 * 0.78, gauss() * 0.5, jig(pick(PAD), 0.06), { kind: 1, mark: 2, from: 0.5 })
      if (i % 3 === 0) S.add(x + 0.05, WATER_Y + 0.06, z + 0.02, s2 * 0.55, s2 * 0.22, gauss() * 0.6, jig(pick(LIGHT), 0.05), { kind: 1, mark: 1, from: 0.55 })
      if (i % 7 === 0) blooms.push([x, z])
    }
  }
  const lily = (x, z, s2, pal) => {
    const y = WATER_Y + 0.1
    for (let i = 0; i < 7; i++) { const a = -0.15 + (i / 6) * 3.44; S.add(x + Math.cos(a) * 0.13 * s2, y + 0.02 + Math.sin(a) * 0.1 * s2, z, 0.3 * s2, 0.13 * s2, a, jig(pal[0], 0.05), { mark: 3, from: 0.66 }) }
    for (let i = 0; i < 5; i++) { const a = 0.35 + (i / 4) * 2.45; S.add(x + Math.cos(a) * 0.07 * s2, y + 0.04 + Math.sin(a) * 0.09 * s2, z + 0.05, 0.25 * s2, 0.12 * s2, a, jig(pal[i & 1 ? 1 : 2], 0.04), { mark: 3, from: 0.69 }) }
    S.add(x, y + 0.06 * s2, z + 0.08, 0.1 * s2, 0.06 * s2, 0, hex('#f0d488'), { mark: 1, from: 0.72 })
  }
  blooms.forEach(([x, z]) => lily(x, z, rr(0.9, 1.35), pick(LILY)))
  lily(-0.6, 3.4, 1.9, LILY[0]) // the one for the journal

  // Wisteria trailing over the bridge (after Monet, who did the same at Giverny)
  const WIS = H('#9a90c6', '#b3a9d8', '#cdc4e6', '#8279b2', '#dcd3ea')
  for (let i = 0; i < 120; i++) {
    const x = rr(-8.4, 8.4), y = 0.35 + 2.1 * (1 - (x / 8.6) ** 2) + 1.15
    if (noise2(x * 0.9 + 5, 2) < 0.4 && Math.abs(x) > 1.2) continue
    const z = -7 + pick([-0.95, 0.98]) + gauss() * 0.1
    for (let k = 0; k < 4; k++) S.add(x + gauss() * 0.3, y + 0.1 + gauss() * 0.15, z, rr(0.25, 0.45), rr(0.12, 0.2), rr(-1, 1), leafCol(clamp(0.55 + gauss() * 0.3)), { mark: 3, from: 0.58, sway: 0.02 })
    const L = rr(0.4, 0.95)
    for (let k = 0; k < 9; k++) { const t = k / 9; S.add(x + gauss() * 0.1 * (1 - t), y - t * L, z + 0.06, 0.16 * (1 - t * 0.5), 0.12 * (1 - t * 0.5), rr(0, 3), jig(pick(WIS), 0.05), { mark: 1, from: 0.66, sway: 0.02 + t * 0.03 }) }
  }

  // Ivy and border shrubs at the foot of the house
  for (let i = 0; i < 26; i++) { const x = -27 + i * 2.15; if (Math.abs(x) > 5) cloud(x, height(x, -71) + 0.9, -71 + rr(-0.6, 0.6), 1.4, 1.1, 1, 34, 0.85, { from: 0.36 }) }
  for (const sgn of [-1, 1]) cloud(sgn * 22.5, 6.5, -73.2, 2.6, 4.6, 0.4, 150, 0.8, { from: 0.4 })

  return S.mesh()
}

export const FLOWERS = {
  rose: [2.3, 1.5, 16.9],
  foxglove: [2.1, 1.25, 21.7],
  waterlily: [-0.6, 0.05, 3.4],
  iris: [2.6, 1.3, 7],
  wisteria: [-1.6, 3.1, -6],
}
