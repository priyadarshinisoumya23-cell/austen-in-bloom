// The solid things: the house, the footbridge, tree trunks, the easel, the envelope.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { hex, noise2, rr, smooth } from './paint'
import { height, pondAt } from './land'

const tint = (g, c) => {
  g = g.index ? g.toNonIndexed() : g
  g.deleteAttribute('uv')
  const n = g.attributes.position.count, a = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) a.set(c, i * 3)
  g.setAttribute('color', new THREE.BufferAttribute(a, 3))
  return g
}
export const box = (x, y, z, w, h, d, c, rz = 0) => tint(new THREE.BoxGeometry(w, h, d).rotateZ(rz).translate(x, y, z), hex(c))
export const limb = (a, b, r0, r1, c) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), dir = vb.clone().sub(va), L = dir.length()
  const g = new THREE.CylinderGeometry(r1, r0, L, 7, 1)
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()))
  g.translate(...va.add(vb).multiplyScalar(0.5).toArray())
  return tint(g, hex(c))
}

export function groundGeometry() {
  const g = new THREE.PlaneGeometry(260, 180, 280, 220).rotateX(-Math.PI / 2).translate(0, 0, -45)
  const p = g.attributes.position, col = new Float32Array(p.count * 3)
  const A = hex('#6b8462'), B = hex('#9fb085'), M = hex('#4c5f58')
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i)
    p.setY(i, height(x, z) - 0.02)
    const k = noise2(x * 0.2, z * 0.3), w = 1 - smooth(0.9, 1.15, pondAt(x, z))
    for (let j = 0; j < 3; j++) col[i * 3 + j] = (A[j] + (B[j] - A[j]) * k) * (1 - w) + M[j] * w
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  g.computeVertexNormals()
  return g
}

export function bridgeGeometry() {
  const parts = [], R = 8.6, top = (x) => 0.3 + 2.1 * (1 - (x / R) ** 2)
  const G = ['#6f9c88', '#7fab95', '#8db7a0', '#5f8c7c']
  for (let i = 0; i < 46; i++) {
    const x = -R + ((i + 0.5) / 46) * 2 * R
    const a = Math.atan((-2 * 2.1 * x) / (R * R))
    parts.push(box(x, top(x), -7, 0.36, 0.1, 2.1, i % 3 ? '#b9b79c' : '#a6a78f', a))
    for (const z of [-8.02, -5.98]) {
      parts.push(box(x, top(x) - 0.13, z, 0.42, 0.26, 0.12, G[i % 4], a))
      parts.push(box(x, top(x) + 1.02, z, 0.42, 0.11, 0.13, G[(i + 1) % 4], a))
      parts.push(box(x, top(x) + 0.58, z, 0.42, 0.06, 0.07, G[(i + 2) % 4], a))
      if (i % 4 === 1) parts.push(box(x, top(x) + 0.5, z, 0.11, 1.08, 0.12, G[i % 3]))
    }
  }
  for (const x of [-5.2, 5.2]) for (const z of [-7.9, -6.1]) parts.push(box(x, 0, z, 0.2, 2.3, 0.2, '#57796c'))
  return mergeGeometries(parts)
}

export function houseGeometry() {
  const P = [], y0 = 1.9, zf = -74
  const ST = '#ecdfc2', ST2 = '#e2d2b1', ST3 = '#f5ecd6', SL = '#8b93a0', GL = '#7c8c9e', GL2 = '#e9cf9a'
  const block = (cx, w, h, front, d = 10) => {
    P.push(box(cx, y0 + h / 2, front - d / 2, w, h, d, ST))
    P.push(box(cx, y0 + h + 0.2, front - d / 2, w + 0.9, 0.45, d + 0.9, ST3)) // cornice
    P.push(box(cx, y0 + h + 0.85, front + 0.1, w, 0.16, 0.3, ST3))
    for (let x = -w / 2 + 0.3; x <= w / 2 - 0.2; x += 0.75) P.push(box(cx + x, y0 + h + 0.6, front + 0.1, 0.22, 0.5, 0.22, ST2))
    P.push(box(cx, y0 + 3.05, front + 0.08, w + 0.2, 0.25, 0.3, ST3))
    P.push(box(cx, y0 + h + 1, front - d / 2 - 0.8, w - 2, 1.7, d - 3, SL))
  }
  const windows = (cx, n, gap, front, rows) => {
    for (let i = 0; i < n; i++) for (const [y, h] of rows) {
      const x = cx + (i - (n - 1) / 2) * gap
      P.push(box(x, y0 + y, front + 0.06, 1.5, h + 0.4, 0.16, ST3))
      P.push(box(x, y0 + y, front + 0.12, 1.05, h, 0.16, (i * 7 + ((y * 3) | 0)) % 5 === 0 ? GL2 : GL))
      P.push(box(x, y0 + y, front + 0.21, 0.08, h, 0.04, ST3)); P.push(box(x, y0 + y, front + 0.21, 1.05, 0.08, 0.04, ST3))
      if (h > 2) P.push(box(x, y0 + y + h / 2 + 0.4, front + 0.2, 1.8, 0.2, 0.4, ST3))
    }
  }
  const R3 = [[1.5, 1.7], [5.3, 2.8], [9.3, 1.6]], R2 = [[1.5, 1.7], [5.2, 2.6]]
  for (const s of [-1, 1]) {
    block(s * 15.5, 14, 8, zf - 1.6); windows(s * 15.5, 5, 2.6, zf - 1.6, R2)
    block(s * 25.5, 7, 10.6, zf); windows(s * 25.5, 2, 2.9, zf, R3)
  }
  block(0, 19, 11.6, zf + 0.6, 12); windows(0, 7, 2.6, zf + 0.6, R3)
  // The front door, open a crack with lamplight behind it
  P.push(box(0, y0 + 5.05, zf + 0.9, 2.7, 4.3, 0.3, ST3), box(0, y0 + 4.95, zf + 1.02, 2.1, 3.9, 0.2, '#f6cf86'), box(-0.56, y0 + 4.95, zf + 1.14, 0.96, 3.9, 0.12, '#44594a'), box(0.58, y0 + 4.95, zf + 1.14, 0.92, 3.9, 0.12, '#4c6252'))
  for (const s of [-1, 1]) for (const h of [4.1, 5.9]) P.push(box(s * 0.57, y0 + h, zf + 1.22, 0.6, 1.3, 0.04, '#5d7562'))
  // Portico
  const f = zf + 3.6
  P.push(box(0, y0 + 1.5, f - 1.2, 12.4, 3, 3.6, ST2))
  for (let i = 0; i < 3; i++) P.push(box(-3.6 + i * 3.6, y0 + 1.3, f + 0.62, 1.6, 2.2, 0.12, GL))
  for (let i = 0; i < 6; i++) {
    const x = -5.4 + i * 2.16
    P.push(limb([x, y0 + 3, f], [x, y0 + 10.4, f], 0.46, 0.38, ST3))
    P.push(box(x, y0 + 10.5, f, 1.05, 0.35, 1.05, ST3)); P.push(box(x, y0 + 3.15, f, 1.05, 0.3, 1.05, ST3))
  }
  P.push(box(0, y0 + 11.2, f - 1.3, 12.8, 1.1, 3.8, ST3))
  const tri = new THREE.Shape([new THREE.Vector2(-6.9, 0), new THREE.Vector2(6.9, 0), new THREE.Vector2(0, 3)])
  P.push(tint(new THREE.ExtrudeGeometry(tri, { depth: 4, bevelEnabled: false }).translate(0, y0 + 11.75, f - 3.2), hex(ST3)))
  const tri2 = new THREE.Shape([new THREE.Vector2(-5.2, 0), new THREE.Vector2(5.2, 0), new THREE.Vector2(0, 2.2)])
  P.push(tint(new THREE.ExtrudeGeometry(tri2, { depth: 0.1, bevelEnabled: false }).translate(0, y0 + 12.1, f + 0.82), hex('#cdbd9f')))
  for (let i = 0; i < 7; i++) P.push(box(0, y0 + 2.8 - i * 0.42, f + 1 + i * 0.5, 7 + i * 0.5, 0.42, 0.6, i % 2 ? ST3 : ST2))
  for (const x of [-27, -21, -10.5, -6, 6, 10.5, 21, 27]) {
    P.push(box(x, y0 + 13.4, zf - 6, 1.5, 4.4, 1.1, ST2)); P.push(box(x, y0 + 15.7, zf - 6, 1.8, 0.35, 1.4, ST3))
  }
  return mergeGeometries(P)
}

export function trunkGeometry() {
  const P = []
  const t = (x, z, s, lean = 0) => {
    const y = height(x, z) - 0.2
    P.push(limb([x, y, z], [x + lean, y + 3 * s, z], 0.42 * s, 0.27 * s, '#6d6258'))
    P.push(limb([x + lean, y + 2.8 * s, z], [x - 1.3 * s, y + 5.4 * s, z + 0.3], 0.22 * s, 0.1 * s, '#776a60'))
    P.push(limb([x + lean, y + 2.8 * s, z], [x + 1.5 * s, y + 5.6 * s, z], 0.22 * s, 0.1 * s, '#82756a'))
    P.push(limb([x + lean, y + 2.9 * s, z], [x + 0.3 * s, y + 7 * s, z], 0.24 * s, 0.1 * s, '#776a60'))
  }
  for (const [x, z, s] of [[-12.5, 21, 1.15], [13.5, 18.5, 1.2], [-19, 33, 1.4], [19, 31, 1.45], [-21, 8, 1.5], [22, 5, 1.5], [17.5, -15, 1.3], [-27, -8, 1.7], [29, -9, 1.7], [-11.8, -5.5, 1.1], [12.8, -11, 1]]) t(x, z, s, rr(-0.4, 0.4))
  return mergeGeometries(P)
}

export function easelGeometry() {
  const W = '#8a7258', W2 = '#a1886a'
  return mergeGeometries([
    limb([-0.75, 0, 0.1], [-0.12, 2.5, -0.2], 0.04, 0.035, W), limb([0.75, 0, 0.1], [0.12, 2.5, -0.2], 0.04, 0.035, W2),
    limb([0, 0, -1], [0, 2.4, -0.25], 0.04, 0.035, W), box(0, 0.76, 0.14, 1.5, 0.07, 0.2, W2),
    box(0, 1.36, 0.14, 1.5, 1.14, 0.05, '#d9c8a4'),
  ])
}

export function envelopeGeometry() {
  const tri = (a, b, c, col) => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...a, ...b, ...c]), 3))
    g.computeVertexNormals()
    const n = new Float32Array(9); for (let i = 0; i < 3; i++) n.set(hex(col), i * 3)
    g.setAttribute('color', new THREE.BufferAttribute(n, 3))
    return g
  }
  const w = 0.5, h = 0.33, strip = (g) => { g.deleteAttribute('uv'); return g }
  const seal = tint(new THREE.CylinderGeometry(0.075, 0.085, 0.03, 18).rotateX(Math.PI / 2).translate(0, -0.03, 0.06), hex('#a34f5c'))
  const seal2 = tint(new THREE.CylinderGeometry(0.045, 0.045, 0.034, 14).rotateX(Math.PI / 2).translate(0, -0.03, 0.062), hex('#c47680'))
  return mergeGeometries([
    strip(box(0, 0, -0.012, 2 * w, 2 * h, 0.02, '#e6d9bd')),
    tri([-w, -h, 0.002], [0, 0.02, 0.03], [-w, h, 0.002], '#e9dcc0'),
    tri([w, h, 0.002], [0, 0.02, 0.03], [w, -h, 0.002], '#dccdac'),
    tri([-w, -h, 0.006], [w, -h, 0.006], [0, 0.05, 0.036], '#efe5cd'),
    tri([w, h, 0.01], [-w, h, 0.01], [0, -0.05, 0.05], '#fbf5e6'),
    seal, seal2,
  ])
}
