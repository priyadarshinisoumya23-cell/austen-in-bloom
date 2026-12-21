// What happens when you reach out and touch something in a room.
import * as THREE from 'three'
import { LU } from './roomkit'
import { U } from '../garden/paint'
import { note, puff, swish } from '../audio'

const inv = new THREE.Matrix4(), ray = new THREE.Ray(), b3 = new THREE.Box3(), p = new THREE.Vector3(), c = new THREE.Vector3(), h = new THREE.Vector3()
const SCALE = [0, 2, 4, 5, 7, 9, 11], white = (i) => 48 + 12 * Math.floor(i / 7) + SCALE[i % 7], PLUCK = [50, 54, 57, 62, 64, 66, 69, 74, 76, 78, 81, 86, 90]

// The nearest touchable thing along a ray, with where it was touched in its own space
export function reach(room, from, far = 15) {
  let best = null, d = far
  for (const t of room.touch) {
    const [x, y, z, a, b, e] = t.box || t.hit; ray.copy(from)
    if (t.inv) { t.inv.updateWorldMatrix(true, false); ray.applyMatrix4(inv.copy(t.inv.matrixWorld).invert()) }
    if (!ray.intersectBox(b3.set(c.set(x - a, y - b, z - e), h.set(x + a, y + b, z + e)), p)) continue
    const q = p.distanceTo(ray.origin), bias = t.kind === 'curtain' ? q + 1.2 : q; if (bias < d) { d = bias; best = { t, x: p.x } }
  }
  return best
}
const lit = (room, t) => t.flames.some((i) => room.want[i])
export function label(room, { t }) {
  if (t.label) return t.label
  switch (t.kind) {
    case 'candle': return lit(room, t) ? 'Blow out the candle' : 'Light the candle'
    case 'lights': return lit(room, t) ? 'Put out the chandelier' : 'Light the chandelier'
    case 'fire': return lit(room, t) ? 'Let the fire die down' : 'Light the fire'
    case 'curtain': return t.shade.want ? 'Open the curtains' : 'Draw the curtains'
    case 'drawer': return t.want ? 'Close the drawer' : 'Open the drawer'
    case 'secret': return 'Try the drawer'
    case 'globe': return 'Spin the globe'
    case 'keys': return 'Play'
    default: return 'Pluck the strings'
  }
}
// Returns true for things that go on being played while the pointer slides over them
export function touch(room, hit, ctx) {
  const { t, x } = hit
  if (t.act) t.act()
  else if (t.flames) { const on = lit(room, t) ? 0 : 1; t.flames.forEach((i, k) => setTimeout(() => { room.want[i] = on }, k * 45)); ctx.sound(() => puff()) }
  else if (t.kind === 'curtain') { t.shade.want = t.shade.want ? 0 : 1; ctx.sound(swish) }
  else if (t.kind === 'drawer') { t.want = t.want ? 0 : 1; ctx.sound(swish) }
  else if (t.kind === 'secret') ctx.visit(t.visit)
  else if (t.kind === 'globe') { t.spin = 7; ctx.sound(swish) }
  else {
    const list = t.keys || t.strings, w = t.keys ? [-0.583, 0.053] : [-0.3075, 0.055], i = Math.max(0, Math.min(list.length - 1, Math.floor((x - w[0]) / w[1])))
    if (t.last !== i) { t.last = i; list[i].userData.hit = 1; ctx.sound(() => note(t.keys ? white(i) : PLUCK[i], t.keys ? 0.16 : 0.1)) }
    return true
  }
  return false
}
// Keeps everything moving towards where it has been asked to be
export function settle(room, base, dt, t, opened) {
  const k = 1 - Math.exp(-dt * 4)
  if (room.lit) {
    const a = room.kit.fire.userData.a; let moved = false
    room.lit.forEach((v, i) => { const n = v + (room.want[i] - v) * k; if (Math.abs(n - v) > 0.0005) { room.lit[i] = n; a.array[i * 4 + 3] = room.size[i] * n; moved = true } })
    if (moved) a.needsUpdate = true
    room.feeds.forEach((f, i) => { if (f.length) LU.uPow.value[i] = base[i] * f.reduce((s, j) => s + room.lit[j], 0) / f.length })
  }
  let shut = 0
  const shades = room.kit?.shades || []
  if (shades.length) {
    for (const s of shades) { s.shut += (s.want - s.shut) * (1 - Math.exp(-dt * 2.6)); shut += s.shut; for (const m of s.halves) { const o = m.userData; m.scale[o.ax] = 1 + (s.full - 1) * s.shut; m.position[o.ax === 'x' ? 'z' : 'x'] = o.out * 0.12 * s.shut } }
    const open = 1 - 0.86 * (shut / shades.length); LU.uOpen.value = open * open; LU.uWinCol.value.set(...(room.light.winCol || [0.8, 0.88, 0.86])).multiplyScalar(open)
  } else LU.uOpen.value = 1
  const light = room.outdoors || !room.lit ? 1 : 0.3 + 0.7 * ((room.lit.reduce((s, v) => s + v, 0) / room.lit.length) * (room.day ? 0.35 : 0.85) + (1 - shut / Math.max(1, shades.length)) * (room.day ? 0.65 : 0.15))
  U.uGlow.value = light
  for (const q of room.touch) {
    if (q.mesh && q.rest !== undefined) { if (q.kind === 'secret') q.want = opened ? 1 : 0; q.open += (q.want - q.open) * k; q.mesh.position.z = q.rest + q.open * 0.27 }
    if (q.kind === 'globe') { q.spin *= Math.exp(-dt * 0.75); q.mesh.rotation.y += q.spin * dt }
    for (const m of q.keys || q.strings || []) { const u = m.userData; if (!u.hit) continue; u.hit = u.hit < 0.01 ? 0 : u.hit * Math.exp(-dt * (q.keys ? 7 : 2.4)); if (q.keys) m.rotation.x = u.hit * 0.16; else m.position.z = Math.sin(t * 55) * 0.012 * u.hit }
  }
}
