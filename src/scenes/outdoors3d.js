// Out of doors: the lane by Longbourn and the Willow Garden at Barton, painted in the same strokes as the garden.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { hex, paintedMaterial, noise2, smooth, clamp } from '../garden/paint'
import { Strokes } from '../garden/strokes'
import { box, limb } from '../garden/buildings'
import { makeSky, makeWater } from '../garden/elements'
import { R } from './roomkit'

const GREENS = ['#465c48', '#5c7852', '#7c955b', '#a2b16e', '#cbcc8a', '#677673'].map(hex)
const o = { from: 0 }

// Brushes, trees and creatures that both places use. H(x, z) is the height of the ground.
function ground(seed, H) {
  const r = R(seed), S = new Strokes(), solid = [], g = new THREE.Group()
  const rr = (a, b) => a + (b - a) * r(), pk = (a) => a[(r() * a.length) | 0], gs = () => (r() + r() + r() - 1.5) / 1.5
  const shape = (geo, c) => { const q = geo.index ? geo.toNonIndexed() : geo; q.deleteAttribute('uv'); const n = q.attributes.position.count, k = hex(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(k, i * 3); q.setAttribute('color', new THREE.BufferAttribute(a, 3)); return q }
  const ball = (x, y, z, a, b, c, col) => shape(new THREE.SphereGeometry(1, 16, 11).scale(a, b, c).translate(x, y, z), col)
  const w = {
    r, S, solid, g, rr, pk, gs, shape, ball,
    land(pick) { const b = new THREE.PlaneGeometry(170, 130, 190, 150).rotateX(-Math.PI / 2).translate(0, 0, -50), p = b.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, H(x, z) - 0.04); c.set(pick(x, z), i * 3) } b.setAttribute('color', new THREE.BufferAttribute(c, 3)); b.computeVertexNormals(); g.add(new THREE.Mesh(b, paintedMaterial({ from: 0 }))) },
    turf(n, pick, ok) { for (let i = 0; i < n; i++) { const t = r() ** 1.7, z = 9 - t * 70, x = gs() * (9 + t * 52), k = 0.5 + t * 2.7; if (ok && !ok(x, z)) continue; S.add(x, H(x, z) + 0.03 + r() * 0.04, z, k * rr(0.6, 1.5), k * rr(0.2, 0.42), gs() * 0.45, pick(x, z), { ...o, kind: 1, mark: pk([0, 0, 1]) }) } },
    blades(n, spread, far, ok, tall = 1) { for (let i = 0; i < n; i++) { const z = 8 - r() ** 1.4 * far, x = gs() * spread; if (!ok(x, z)) continue; S.add(x, H(x, z) + 0.17 * tall, z, rr(0.3, 0.7) * tall, rr(0.03, 0.07), 1.57 + gs() * 0.45, pk(GREENS), { ...o, mark: 3, sway: 0.045 }) } },
    blooms(n, spread, far, cols, ok, lim = 0.45) { const C = cols.map(hex); for (let i = 0; i < n; i++) { const z = 8 - r() ** 1.3 * far, x = gs() * spread, d = noise2(x * 0.28 + seed, z * 0.28); if (d < lim || !ok(x, z)) continue; const s = rr(0.08, 0.16); S.add(x, H(x, z) + rr(0.2, 0.55), z, s, s * 0.8, r() * 3, C[((d * 13 + r() * 2) | 0) % C.length], { ...o, mark: pk([1, 2]), sway: 0.05 }) } },
    tree(x, z, s, cols = GREENS, n = 420) { const y = H(x, z); solid.push(limb([x, y - 0.3, z], [x, y + 2.8 * s, z], 0.34 * s, 0.2 * s, '#6d6258')); for (const [a, b, q] of [[-0.9, 4, 1.5], [1, 3.9, 1.5], [0, 5.1, 1.7], [0.2, 3.4, 1.4]]) { solid.push(limb([x, y + 2 * s, z], [x + a * s, y + b * s, z], 0.16 * s, 0.06 * s, '#776a60')); for (let i = 0; i < n / 4; i++) { const t = r() * 6.28, u = rr(-1, 1), k = Math.sqrt(1 - u * u), d = 0.6 + 0.45 * r() ** 0.5, l = Math.cos(t - 0.6) * k * 0.5 + u * 0.55 + gs() * 0.3; S.add(x + (a + Math.cos(t) * k * q * d) * s, y + (b + u * q * 0.85 * d) * s, z + Math.sin(t) * k * q * d * s, rr(0.4, 0.8) * s, rr(0.2, 0.36) * s, gs(), l > 0.3 ? pk([cols[3], cols[4]]) : l > -0.15 ? cols[2] : pk([cols[0], cols[1], cols[5]]), { ...o, mark: pk([1, 1, 3]), sway: 0.05 }) } } },
    willow(x, z, s, floor = -9) { const y = H(x, z); solid.push(limb([x, y - 0.3, z], [x + 0.3 * s, y + 3 * s, z], 0.42 * s, 0.26 * s, '#6a5f56'), limb([x + 0.3 * s, y + 2.8 * s, z], [x - 1.2 * s, y + 5.6 * s, z + 0.3], 0.2 * s, 0.1 * s, '#776a60'), limb([x + 0.3 * s, y + 2.8 * s, z], [x + 1.5 * s, y + 5.7 * s, z], 0.2 * s, 0.1 * s, '#776a60')); const L1 = ['#b5c27e', '#d0d598', '#9ab06c', '#e2deaa'].map(hex), L2 = ['#56705a', '#6d8660', '#5f727a', '#8fa468'].map(hex); for (let i = 0; i < 190 * s; i++) { const a = r() * 6.28, q = rr(0.3, 1) ** 0.6 * 3.4 * s, top = y + (7 - q * 0.28 / s) * s, len = rr(3.2, 6.6) * s, f = Math.cos(a - 0.6); for (let k = 0; k < len; k += 0.55) { const yy = top - k; if (yy < Math.max(floor, H(x + Math.cos(a) * q, z + Math.sin(a) * q)) + 0.25) break; S.add(x + Math.cos(a) * (q + k * 0.07), yy, z + Math.sin(a) * (q + k * 0.07), rr(0.6, 1.05), rr(0.08, 0.17), 1.57 + gs() * 0.15, pk(f > 0.05 ? L1 : L2), { ...o, mark: pk([0, 3]), sway: 0.05 + k * 0.025 }) } } for (let i = 0; i < 150 * s; i++) { const a = r() * 6.28, q = r() ** 0.5 * 3 * s; S.add(x + Math.cos(a) * q, y + (6.4 + (1 - (q / (3 * s)) ** 2) * 1.2 + gs() * 0.3) * s, z + Math.sin(a) * q, rr(0.5, 0.9) * s, rr(0.2, 0.34) * s, gs(), pk(Math.cos(a - 0.6) > 0 ? L1 : L2), { ...o, mark: 1, sway: 0.05 }) } },
    hedge(pts, h = 1.1, n = 26, fl = ['#f4ece0', '#e8c3c4', '#d79aa6']) { const F = fl.map(hex); for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az); for (let k = 0; k < L * n; k++) { const t = r(), x = ax + (bx - ax) * t + gs() * 0.45, z = az + (bz - az) * t + gs() * 0.45, v = r() ** 0.8, y = H(x, z) + v * h; S.add(x, y, z, rr(0.22, 0.5), rr(0.12, 0.24), gs() * 1.4, v + gs() * 0.3 > 0.6 ? pk([GREENS[3], GREENS[4]]) : pk([GREENS[0], GREENS[1], GREENS[2]]), { ...o, mark: pk([1, 3]), sway: 0.015 }); if (r() < 0.13) S.add(x, y + 0.08, z + 0.2, rr(0.08, 0.15), rr(0.07, 0.12), r() * 3, pk(F), { ...o, mark: 2, sway: 0.015 }) } } },
    hills(z0, base, cols) { const C = cols.map(hex); for (let k = 0; k < 3; k++) for (let i = 0; i < 560; i++) { const x = rr(-110, 110), top = base - k * 2.2 + 8 * noise2(x * 0.02 + k * 5 + seed, k); S.add(x, r() * top, z0 + k * 13, rr(4, 9), rr(1.3, 2.6), gs() * 0.25, pk(C), o) } },
    finish(tick) { g.add(new THREE.Mesh(mergeGeometries(solid), paintedMaterial({ from: 0, grain: 1.2 })), S.mesh()); const sky = makeSky(); g.add(sky); return { g, sky, outdoors: true, light: {}, tick } },
  }
  return w
}
const ROSY = ['#8c6f62', '#b0684e', '#bb7a5c', '#a5624b']

export function lane() {
  const mid = (z) => -2.1 + 1.5 * Math.sin(z * 0.13 + 0.4), WY = -0.62, BZ = -7
  const path = (x, z) => (z > BZ ? Math.abs(x - (1.9 + 0.55 * Math.sin(z * 0.35))) : Math.abs(z - BZ) < 1.2 && x < 2.2 ? 0 : 9) // near bank, then left over the bridge
  const road = (x, z) => Math.min(path(x, z), x > 1.4 && z <= BZ + 1 ? Math.abs(z - (BZ - (x - 1.9) * 1.55)) * 0.55 : 9)
  const H = (x, z) => { const s = Math.abs(x - mid(z)), base = 0.35 * Math.sin(x * 0.09 + 0.5) + 0.2 * noise2(x * 0.3, z * 0.3) + smooth(-16, -70, z) * 6.5 * (0.6 + 0.5 * noise2(x * 0.03 + 2, z * 0.02)); return base - 1.55 * (1 - smooth(1.5, 2.7, s)) * smooth(-64, -50, z) }
  const w = ground(207, H), { rr, pk, gs, solid, S, r, ball } = w
  const FIELD = [['#7c955b', '#a2b16e', '#5c7852'], ['#d9c27c', '#e6d594', '#c7a964'], ['#93a866', '#b9c47c', '#6f8a58'], ['#c0b27a', '#a59a68', '#d4c68e']].map((a) => a.map(hex))
  const field = (x, z) => (z > -15 ? FIELD[0] : FIELD[Math.abs((Math.floor((x + z * 0.25) / 15) * 7 + Math.floor(z / 12) * 3)) % 4])
  const dry = (x, z) => Math.abs(x - mid(z)) > 2.05 || z < -60
  w.land((x, z) => (dry(x, z) ? field(x, z)[0] : hex('#5a5f52'))); w.turf(16000, (x, z) => pk(field(x, z)), dry); const open = (x, z) => dry(x, z) && road(x, z) > 0.95
  w.blades(10000, 15, 28, open); w.blooms(6500, 19, 30, ['#f5efe0', '#e9cf7c', '#d98a86', '#f3d8d0', '#b9a8d6', '#c9596a'], open)
  for (let i = 0; i < 4600; i++) { const z = 9 - r() * 17, x = 1.9 + 0.55 * Math.sin(z * 0.35) + gs() * 0.95; if (dry(x, z) && ((x - 1.95) / 0.95) ** 2 + ((z - 1.9) / 0.5) ** 2 > 1) S.add(x, H(x, z) + 0.06 + r() * 0.03, z, rr(0.4, 0.95), rr(0.18, 0.32), gs() * 0.4, hex(pk(['#dcc9a2', '#cbb68d', '#e7d8b6', '#b9a99c', '#c9b594'])), { ...o, kind: 1, mark: pk([0, 1]) }) }
  for (let i = 0; i < 2600; i++) { const x = 1.6 + r() * 15, z = BZ - (x - 1.9) * 1.55 + gs() * 1.2; S.add(x, H(x, z) + 0.07, z, rr(0.6, 1.3), rr(0.2, 0.36), gs() * 0.4, hex(pk(['#dcc9a2', '#cbb68d', '#e7d8b6'])), { ...o, kind: 1, mark: 0 }) }
  // the puddle she did not go round
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 36).scale(0.75, 0.4, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xc3d3d4 })); puddle.position.set(1.95, H(1.95, 1.9) + 0.07, 1.9); w.g.add(puddle)
  // reeds and the stream
  for (let i = 0; i < 1500; i++) { const z = 8 - r() * 34, s = pk([-1, 1]), x = mid(z) + s * rr(1.95, 2.45); S.add(x, Math.max(WY, H(x, z)) + 0.28, z, rr(0.5, 1), rr(0.04, 0.08), 1.57 + gs() * 0.3, pk(GREENS), { ...o, mark: 3, sway: 0.04 }) }
  const water = makeWater(); water.position.set(-2, WY, -24); water.scale.set(0.55, 2.6, 1); w.g.add(water)
  // a humped stone bridge, one arch
  const B0 = mid(BZ), STONE = ['#c9bda6', '#b5a996', '#d8ccb4', '#a79e90', '#c2b29a']
  for (let i = 0; i < 46; i++) { const u = (i + 0.5) / 23 - 1, x = B0 + u * 4.6, top = 0.42 + 0.95 * (1 - u * u), in_ = Math.abs(u * 4.6) < 1.75, under = in_ ? WY - 0.1 + Math.sqrt(1.75 ** 2 - (u * 4.6) ** 2) * 0.86 : -1.6, h = top - under; for (let k = 0, n = Math.max(1, Math.round(h / 0.3)); k < n; k++) solid.push(box(x, under + (h * (k + 0.5)) / n, BZ, 0.205, h / n - 0.012, 2.3, pk(STONE))); for (const s of [-1, 1]) { solid.push(box(x, top + 0.24, BZ + s * 1.08, 0.205, 0.48, 0.2, pk(STONE)), box(x, top + 0.51, BZ + s * 1.08, 0.215, 0.09, 0.3, '#ddd2bc')) } }
  for (let i = 0; i < 15; i++) { const t = ((i + 0.5) / 15) * Math.PI; solid.push(box(B0 + Math.cos(t) * 1.86, WY - 0.1 + Math.sin(t) * 1.64, BZ + 1.18, 0.3, 0.3, 0.08, i % 2 ? '#e2d7c0' : '#cfc3ab', t - Math.PI / 2)) }
  // Longbourn: brick, comfortable, full of daughters
  const hx = 11.5, hz = -25, hy = H(hx, hz) - 0.2; solid.push(box(hx, hy + 2.6, hz, 9.4, 5.2, 5, '#b9795b'), box(hx, hy + 5.3, hz, 9.9, 0.22, 5.5, '#f0e6d2'), box(hx, hy + 5.85, hz, 9.2, 0.9, 4.4, '#7c6f70'), box(hx, hy + 6.5, hz, 8, 0.5, 2.6, '#746769'), box(hx, hy + 2.72, hz + 2.55, 9.4, 0.12, 0.08, '#e9dcc4'))
  for (const s of [-3.9, 3.9]) solid.push(box(hx + s, hy + 7.1, hz, 0.8, 1.9, 0.9, '#a5684e'), box(hx + s, hy + 8.1, hz, 1, 0.16, 1.1, '#e9dcc4'))
  for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) { const x = hx + (i - 2) * 1.78, y = hy + (k ? 4 : 1.45); if (i === 2 && !k) { solid.push(box(x, hy + 1.25, hz + 2.56, 1.1, 2.4, 0.1, '#f3ead8'), box(x, hy + 1.12, hz + 2.62, 0.78, 2.1, 0.1, '#4a5f50'), box(x, hy + 2.6, hz + 2.8, 1.6, 0.16, 0.6, '#f3ead8')); continue } solid.push(box(x, y, hz + 2.56, 0.98, 1.6, 0.08, '#f3ead8'), box(x, y, hz + 2.6, 0.78, 1.4, 0.08, (i + k) % 3 ? '#6f7f8e' : '#f0d79a'), box(x, y, hz + 2.65, 0.06, 1.4, 0.04, '#f3ead8'), box(x, y, hz + 2.65, 0.78, 0.06, 0.04, '#f3ead8')) }
  w.hedge([[hx - 6.5, hz + 5.6], [hx - 1.2, hz + 5.2]], 1.2, 40); w.hedge([[hx + 1.4, hz + 5.2], [hx + 8, hz + 5]], 1.2, 40)
  // Meryton church over the fields
  const cx = -12.5, cz = -46, cy = H(cx, cz) - 0.3; solid.push(box(cx, cy + 3.4, cz, 2.6, 6.8, 2.6, '#c9bfae'), box(cx + 4.6, cy + 1.8, cz, 7, 3.6, 3, '#c2b7a5'), box(cx + 4.6, cy + 4, cz, 7.2, 0.9, 2, '#857a7c'), w.shape(new THREE.ConeGeometry(1.9, 6.2, 4).rotateY(Math.PI / 4).translate(cx, cy + 9.9, cz), '#8d8488')); for (const [a, b] of [[8, 3], [11, -2], [-6, 1], [14, 4]]) { const x = cx + a * 1.3, z = cz + b, y = H(x, z); solid.push(box(x, y + 1.2, z, 3, 2.6, 2.4, pk(['#e4d8c2', '#c79a80', '#d9c9ae'])), box(x, y + 2.9, z, 3.2, 0.9, 1.5, '#8a7069')) }
  for (const [x, z, s] of [[-8.5, -13, 1.15], [6.2, -16, 1.05], [20, -22, 1.6], [4.2, -33, 1.5], [-21, -37, 1.4], [-26, -30, 1.8], [17, -38, 1.7], [-12, -58, 1.8], [2, -60, 1.9], [26, -52, 2]]) w.tree(x, z, s)
  w.hedge([[4.6, 8], [4.9, 2.6]], 1.25, 60); w.hedge([[5.1, 0.2], [5.4, -8], [9, -13]], 1.2, 46); w.hedge([[-9, -10], [-24, -17]], 1.1, 24); w.hedge([[-30, -34], [2, -37]], 1.3, 14); w.hedge([[20, -44], [-4, -50]], 1.4, 12)
  // the stile in the hedge
  const sy = H(4.9, 1.4); for (const z of [0.5, 2.3]) solid.push(limb([4.75, sy - 0.2, z], [4.75, sy + 1.35, z], 0.075, 0.065, '#8a735c')); for (const y of [0.45, 0.82, 1.16]) solid.push(limb([4.75, sy + y, 0.4], [4.75, sy + y, 2.4], 0.045, 0.045, '#9b836a')); solid.push(box(4.62, sy + 0.34, 1.4, 1.1, 0.07, 0.3, '#a38b70'), box(4.3, sy + 0.14, 1.4, 0.12, 0.34, 0.24, '#8a735c'))
  // sheep
  for (let i = 0; i < 22; i++) { const x = i < 9 ? rr(-14, -6) : rr(-24, -3), z = i < 9 ? rr(-20, -13) : rr(-34, -20), y = H(x, z), f = pk([-1, 1]); if (Math.abs(x - mid(z)) < 3) continue; solid.push(ball(x + f * 0.5, y + 0.62, z, 0.15, 0.13, 0.12, '#4d4440')); for (const a of [-0.24, 0.24]) for (const b of [-0.1, 0.1]) solid.push(limb([x + a, y + 0.35, z + b], [x + a, y, z + b], 0.03, 0.025, '#4d4440')); for (let k = 0; k < 26; k++) { const t = r() * 6.28, q = r() ** 0.5; S.add(x + Math.cos(t) * q * 0.42, y + 0.55 + Math.sin(t) * q * 0.25, z + 0.06 + r() * 0.1, rr(0.16, 0.28), rr(0.12, 0.2), r() * 3, Math.sin(t) * q > -0.2 ? hex(pk(['#fbf6ea', '#f1e9d8'])) : hex('#c3bab2'), { ...o, mark: 1 }) } }
  w.hills(-104, 11, ['#9bb0ae', '#aab9ac', '#b9c0a8', '#a3afb8'])
  return { ...w.finish(), mood: [0.45, 0, 0], cam: { pos: [1.7, 1.75, 7.4], look: [0.3, 1.1, -10], pan: 1.9 }, spots: {
    stile: { at: [4.7, sy + 1.2, 1.4], from: [2.2, 1.8, 4.6] }, puddle: { at: [1.95, H(1.95, 1.9) + 0.1, 1.9], from: [1.4, 2.1, 5] }, bridge: { at: [B0, 1.5, BZ + 1.1], from: [0.5, 1.5, 0.6] }, house: { at: [hx, hy + 4.6, hz + 2.6], from: [5.8, 2.7, -10.5] }, church: { at: [cx, cy + 7.6, cz], from: [-3.8, 3.6, -20] } } }
}

export function willows() {
  const WY = -0.42, PX = 0.4, PZ = -8.5
  const pond = (x, z) => { const a = Math.atan2(z - PZ, x - PX); return Math.hypot((x - PX) / 9.4, (z - PZ) / 8) / (1 + 0.07 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5)) }
  const H = (x, z) => { const p = pond(x, z); return -1.2 * (1 - smooth(0.86, 1.1, p)) + smooth(1, 2.6, p) * (0.5 * noise2(x * 0.12, z * 0.12) + 0.5) + smooth(-24, -70, z) * 4 + 0.14 * noise2(x * 0.5, z * 0.5) }
  const w = ground(311, H), { rr, pk, gs, solid, S, r, ball } = w, walk = (x, z) => Math.abs(pond(x, z) - 1.24)
  const dry = (x, z) => pond(x, z) > 1.0, open = (x, z) => pond(x, z) > 1.06 && walk(x, z) > 0.075 && !(Math.abs(x - 0.6) < 0.8 && z > 1.2)
  w.land((x, z) => (dry(x, z) ? GREENS[noise2(x * 0.2, z * 0.2) > 0.5 ? 2 : 1] : hex('#4c5f58'))); w.turf(13000, () => pk(GREENS), dry); w.blades(9500, 14, 30, open); w.blooms(7000, 16, 30, ['#c3b3dd', '#f5eee2', '#a597cc', '#e6c4cc', '#8f86bd', '#efe0a6'], open, 0.5)
  for (let i = 0; i < 5200; i++) { const a = r() * 6.28, q = 1.24 + gs() * 0.07, x = PX + Math.cos(a) * 9.4 * q, z = PZ + Math.sin(a) * 8 * q; if (walk(x, z) < 0.08) S.add(x, H(x, z) + 0.06 + r() * 0.03, z, rr(0.35, 0.8), rr(0.16, 0.3), gs() * 0.5, hex(pk(['#dccfb0', '#c9bda6', '#ebe0c6', '#b5adb6'])), { ...o, kind: 1, mark: 1 }) }
  for (let i = 0; i < 1100; i++) { const z = 8.5 - r() * 7.5, x = 0.6 + gs() * 0.7; S.add(x, H(x, z) + 0.07, z, rr(0.35, 0.8), rr(0.16, 0.3), gs() * 0.5, hex(pk(['#dccfb0', '#c9bda6', '#ebe0c6', '#b5adb6'])), { ...o, kind: 1, mark: 1 }) }
  const water = makeWater(); water.position.set(PX, WY, PZ); water.scale.set(0.98, 0.84, 1); w.g.add(water)
  for (const [x, z, s] of [[-8.6, -3.4, 1.05], [9.6, -5.5, 1.0], [-7.2, -16.5, 1.15], [7.6, -17, 1.25], [0.4, -20.5, 1.1], [-15, -10, 1.2], [16.5, -13, 1.3]]) w.willow(x, z, s, WY)
  for (const [x, z, s] of [[-20, -26, 1.7], [20, -27, 1.8], [-9, -32, 1.8], [10, -34, 1.9], [0, -40, 2]]) w.tree(x, z, s)
  // irises round the edge, pads and lilies on the water
  const IR = ['#6e6aa8', '#8d85c2', '#b0a6d8', '#d9cfe8'].map(hex)
  for (let i = 0; i < 150; i++) { const a = r() * 6.28, k = rr(0.99, 1.09), x = PX + Math.cos(a) * 9.4 * k, z = PZ + Math.sin(a) * 8 * k, p = pond(x, z); if (p < 0.95 || p > 1.14 || (z > -2.5 && x > -2.6 && x < 4.4)) continue; const y = Math.max(WY, H(x, z)); for (let j = 0; j < 8; j++) S.add(x + gs() * 0.2, y + 0.42, z + gs() * 0.2, rr(0.8, 1.2), rr(0.06, 0.1), 1.57 + gs() * 0.32, pk(GREENS), { ...o, mark: 3, sway: 0.03 }); for (let j = 0; j < 3; j++) { const fx = x + gs() * 0.28, fy = y + rr(0.85, 1.2), c = pk(IR); S.add(fx, fy + 0.08, z, 0.21, 0.15, 1.5, IR[2], { ...o, mark: 2, sway: 0.04 }); for (const d of [-1, 1]) S.add(fx + d * 0.1, fy - 0.03, z + 0.03, 0.21, 0.12, d < 0 ? 0.8 : 2.3, c, { ...o, mark: 3, sway: 0.04 }) } }
  const PAD = ['#6f8f74', '#88a67c', '#a4b98a', '#7f9c9a', '#b9c69a'].map(hex)
  for (const [a, b, q] of [[-4.2, -4.4, 1.4], [4.6, -5.2, 1.3], [-1.4, -10, 1.6], [4.4, -12, 1.5], [-5, -11.5, 1.4], [1.6, -14, 1.3]]) for (let i = 0; i < 36; i++) { const t = r() * 6.28, k = r() ** 0.5 * q, x = a + Math.cos(t) * k * 1.6, z = b + Math.sin(t) * k * 0.8; if (pond(x, z) > 0.92) continue; const s = rr(0.4, 0.78); S.add(x, WY + 0.02 + r() * 0.03, z, s, s * 0.78, gs(), pk(PAD), { ...o, kind: 1, mark: 2 }); if (i % 7 === 0) for (let j = 0; j < 9; j++) { const u = (j / 8) * 3.14; S.add(x + Math.cos(u) * 0.12, WY + 0.14 + Math.sin(u) * 0.09, z + 0.02, 0.28, 0.12, u, hex(pk(['#fbf3ea', '#f2c9cf', '#e6d6ee'])), { ...o, mark: 3 }) } }
  // a rowing boat tied up by the bank, with a parasol left in it
  const boat = [], bw = (x0, y0, z0, x1, y1, z1, a, b, c) => boat.push(limb([x0, y0, z0], [x1, y1, z1], a, b, c)), rib = (t) => Math.sin(Math.PI * clamp(t, 0.03, 0.97)) ** 0.6
  for (let k = 0; k < 5; k++) for (const s of [-1, 1]) for (let i = 0; i < 14; i++) { const f = (j) => { const t = j / 14, q = rib(t) * (0.3 + k * 0.075); return [(t - 0.5) * 3.2, 0.02 + k * 0.095 + (Math.abs(t - 0.5) * 2) ** 3 * 0.2, s * q] }; bw(...f(i), ...f(i + 1), 0.055, 0.055, k === 4 ? '#f3ead8' : k % 2 ? '#8fa08a' : '#9dae97') }
  for (const x of [-0.7, 0.1, 0.9]) boat.push(box(x, 0.28, 0, 0.26, 0.04, 1.02, '#a5825f')); boat.push(box(0, 0.06, 0, 2.5, 0.05, 0.62, '#8a6b4e')); bw(-1.2, 0.45, 0.3, 1.2, 0.5, 0.46, 0.022, 0.022, '#c2a27c'); boat.push(box(1.35, 0.52, 0.47, 0.5, 0.03, 0.14, '#c2a27c'))
  boat.push(w.shape(new THREE.ConeGeometry(0.55, 0.32, 14, 1, true).rotateZ(1.15).translate(-0.62, 0.72, -0.1), '#d9b7c6')); bw(-0.9, 0.82, -0.1, 0.02, 0.36, -0.06, 0.014, 0.014, '#7d5a40')
  const bg = new THREE.Group(); bg.add(new THREE.Mesh(mergeGeometries(boat), paintedMaterial({ from: 0, grain: 2 }))); bg.position.set(3.1, WY - 0.06, -3.0); bg.rotation.y = -0.28; w.g.add(bg)
  // the stone bench
  const bx = -3.3, bz = 1.4, by = H(bx, bz); for (const s of [-0.6, 0.6]) solid.push(box(bx + s, by + 0.22, bz, 0.2, 0.46, 0.42, '#bdb4a6')); solid.push(box(bx, by + 0.49, bz, 1.75, 0.1, 0.55, '#d9d0bf'), box(bx, by + 0.86, bz - 0.22, 1.7, 0.5, 0.09, '#cdc3b1'), box(bx, by + 1.14, bz - 0.22, 1.1, 0.1, 0.11, '#d9d0bf'), box(bx + 0.4, by + 0.565, bz + 0.04, 0.34, 0.05, 0.25, '#6d7248'), box(bx + 0.4, by + 0.6, bz + 0.04, 0.3, 0.03, 0.22, '#f5ecd6'), ball(bx - 0.45, by + 0.6, bz + 0.05, 0.2, 0.08, 0.16, '#b7a3cd'))
  // an urn of roses at the turn of the path
  const ux = 5.6, uz = 1.9, uy = H(ux, uz); solid.push(box(ux, uy + 0.3, uz, 0.62, 0.62, 0.62, '#cdc3b1'), box(ux, uy + 0.64, uz, 0.74, 0.08, 0.74, '#ddd4c2'), limb([ux, uy + 0.66, uz], [ux, uy + 0.84, uz], 0.2, 0.1, '#cdc3b1'), limb([ux, uy + 0.82, uz], [ux, uy + 1.2, uz], 0.14, 0.36, '#d9d0bf')); for (let i = 0; i < 130; i++) { const a = r() * 6.28, q = r() ** 0.5 * 0.5; S.add(ux + Math.cos(a) * q, uy + 1.28 + r() * 0.42 * (1 - q), uz + Math.sin(a) * q, rr(0.14, 0.26), rr(0.09, 0.15), r() * 3, i % 3 ? pk(GREENS) : hex(pk(['#f2c9c6', '#d98f9b', '#fbf1e4', '#c3b3dd'])), { ...o, mark: i % 3 ? 3 : 2, sway: 0.01 }) }
  // two swans, always within sight of one another
  const swans = [0, 1].map((i) => { const W = '#fbf7ee', q = [ball(0, 0.16, 0, 0.5, 0.2, 0.27, W), ball(-0.34, 0.26, 0, 0.3, 0.14, 0.2, '#efe8dc'), ball(0.02, 0.28, 0.16, 0.36, 0.14, 0.08, '#ffffff'), ball(0.02, 0.28, -0.16, 0.36, 0.14, 0.08, '#f3ede2')], N = [[0.4, 0.2], [0.55, 0.4], [0.5, 0.62], [0.44, 0.82], [0.54, 0.97], [0.66, 0.95]]; for (let k = 0; k < 5; k++) q.push(limb([...N[k], 0], [...N[k + 1], 0], 0.085 - k * 0.006, 0.08 - k * 0.006, W)); q.push(ball(0.67, 0.95, 0, 0.1, 0.075, 0.07, W), limb([0.73, 0.94, 0], [0.88, 0.89, 0], 0.035, 0.016, '#d98c4a'), ball(0.74, 0.965, 0, 0.03, 0.026, 0.03, '#2f2a2c')); const m = new THREE.Mesh(mergeGeometries(q), paintedMaterial({ from: 0, grain: 3 })); m.scale.setScalar(i ? 0.92 : 1.05); w.g.add(m); return m })
  w.hills(-100, 9, ['#a3abc0', '#b4b3c6', '#a9b6b0', '#bdbfb6'])
  const tick = (t) => { swans.forEach((m, i) => { const u = t * 0.07 + 1.9 - i * 0.26, f = (v) => [PX - 0.4 + Math.cos(v) * 3.9, PZ + 1.4 + Math.sin(v) * 2.5 + i * 0.5], [x, z] = f(u), [x2, z2] = f(u + 0.02); m.position.set(x, WY - 0.02 + Math.sin(t * 1.1 + i) * 0.012, z); m.rotation.y = Math.atan2(-(z2 - z), x2 - x) }); bg.position.y = WY - 0.06 + Math.sin(t * 0.8) * 0.018; bg.rotation.z = Math.sin(t * 0.63) * 0.012 }
  return { ...w.finish(tick), mood: [0.1, 0.45, 0.25], cam: { pos: [0.5, 1.75, 6.8], look: [0.2, 1.2, -9], pan: 2 }, spots: {
    swans: { at: [-1.6, WY + 1.1, -5.6], from: [-0.4, 1.4, 1.2] }, boat: { at: [3.0, WY + 0.75, -2.9], from: [1.6, 1.5, 1.2] }, bench: { at: [bx, by + 0.95, bz], from: [-1.4, 1.5, 4.4] }, willow: { at: [8.2, 2.7, -4.2], from: [4.2, 1.9, 2.4] } } }
}
