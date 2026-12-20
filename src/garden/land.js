// The lie of the land: where the ground rises, where the path runs, where the pond sits.
import { clamp, noise2, smooth } from './paint'

export const POND = { x: 0, z: -3, rx: 9.6, rz: 10.2 }
export const WATER_Y = -0.22

// < 1 inside the water, > 1 on the bank
export const pondAt = (x, z) => {
  const a = Math.atan2(z - POND.z, x - POND.x)
  const wob = 1 + 0.07 * Math.sin(a * 3 + 0.6) + 0.05 * Math.sin(a * 5 + 2)
  return Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz) / wob
}

const way = [[0.4, 46], [0.2, 36], [-0.9, 29], [0.7, 22], [0, 15.5], [1.2, 11.6], [6, 8.8], [10.4, 3.5], [11.6, -3], [10.6, -7.2]]
const drive = [[0, -18], [0, -70]]
const seg = (pts, x, z) => {
  let d = 1e9
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1]
    const t = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2))
    d = Math.min(d, Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)))
  }
  return d
}
export const pathDist = (x, z) => Math.min(seg(way, x, z), z < -15 ? seg(drive, x, z) - 1.2 : 99)

export const height = (x, z) => {
  const p = pondAt(x, z)
  const dip = -1.1 * (1 - smooth(0.86, 1.1, p))
  const side = smooth(7, 34, Math.abs(x)) * (1.1 + 2.2 * noise2(x * 0.05 + 9, z * 0.05 + 3))
  const rise = smooth(-18, -70, z) * 2.2
  return dip + side * smooth(1, 1.9, p) + rise + 0.12 * (noise2(x * 0.4, z * 0.4) - 0.5)
}
