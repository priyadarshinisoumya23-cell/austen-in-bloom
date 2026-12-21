// Walking about by yourself: WASD or arrow keys, drag to look, or the thumb pad on a touch screen.
import { useSyncExternalStore } from 'react'
import * as THREE from 'three'
import { reduced } from './walk'

const DIRS = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'tl', ArrowRight: 'tr', ShiftLeft: 'run', ShiftRight: 'run' }
const subs = new Set(), tell = () => subs.forEach((f) => f())
const dir = new THREE.Vector3(), eu = new THREE.Euler(0, 0, 0, 'YXZ')
export const roam = {
  on: false, ready: false, keys: new Set(), stick: [0, 0], yaw: 0, pitch: 0, pos: new THREE.Vector3(), v: [0, 0], step: 0, drag: null, used: false,
  start() { if (!this.ready || this.on) return; this.on = true; this.fresh = true; this.v = [0, 0]; tell() },
  stop() { if (!this.on) return; this.on = false; this.keys.clear(); this.stick = [0, 0]; this.drag = null; tell() },
  scene(ok) { this.ready = ok; if (!ok) this.stop(); tell() },
  // step to the nearest open ground if we start inside a chair or against a wall
  clear(land) { const p = this.pos, x = p.x, z = p.z; for (let r = 0; r < 12; r += 0.15) for (let a = 0; a < 6.28; a += 0.4) { const X = x + Math.sin(a) * r, Z = z - Math.cos(a) * r; if (!land.blocked(X, Z)) { p.x = X; p.z = Z; return } } },
  // land: { ground(x, z), blocked(x, z) } in metres
  move(dt, camera, land, pace = 2.2) {
    if (this.fresh) { this.fresh = false; this.pos.copy(camera.position); this.clear(land); this.slide = camera.position.clone().sub(this.pos); camera.getWorldDirection(dir); this.yaw = Math.atan2(-dir.x, -dir.z); this.pitch = Math.asin(Math.max(-0.6, Math.min(0.6, dir.y))) }
    const k = this.keys, has = (a) => (k.has(a) ? 1 : 0), go = [has('r') - has('l') + this.stick[0], has('f') - has('b') - this.stick[1]], len = Math.hypot(...go)
    this.yaw += (has('tl') - has('tr')) * 1.7 * dt
    const sp = pace * (has('run') ? 1.9 : 1) / Math.max(1, len), e = 1 - Math.exp(-dt * 9)
    const wx = (Math.cos(this.yaw) * go[0] - Math.sin(this.yaw) * go[1]) * sp, wz = (-Math.sin(this.yaw) * go[0] - Math.cos(this.yaw) * go[1]) * sp
    this.v[0] += (wx - this.v[0]) * e; this.v[1] += (wz - this.v[1]) * e
    const p = this.pos, x = p.x + this.v[0] * dt, z = p.z + this.v[1] * dt
    if (!land.blocked(x, p.z)) p.x = x; else this.v[0] = 0
    if (!land.blocked(p.x, z)) p.z = z; else this.v[1] = 0
    const moving = Math.hypot(...this.v); this.step += moving * dt * 2.6; if (moving > 0.3) this.used = true
    p.y += (land.ground(p.x, p.z) + 1.64 - p.y) * (1 - Math.exp(-dt * 6))
    this.slide.multiplyScalar(Math.exp(-dt * 4)); camera.position.copy(p).add(this.slide); if (!reduced) camera.position.y += Math.sin(this.step * 2) * 0.022 * Math.min(1, moving / 2)
    camera.quaternion.setFromEuler(eu.set(this.pitch, this.yaw, 0))
  },
}
export const useRoam = () => { useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => `${roam.on}${roam.ready}`); return roam }

const busy = (e) => e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select') || document.querySelector('dialog[open], .reader, .found')
addEventListener('keydown', (e) => {
  const d = DIRS[e.code]; if (!roam.ready || busy(e)) return
  if (e.key === 'Escape' && roam.on) return roam.stop()
  if (!d) return
  if (!roam.on) { if (!/^Key/.test(e.code)) return; roam.start() }
  roam.keys.add(d); e.preventDefault()
})
addEventListener('keyup', (e) => roam.keys.delete(DIRS[e.code]))
addEventListener('blur', () => roam.keys.clear())
// anything that is not a control can be dragged to look around
export const onControl = (e) => e.target.closest?.('button, a, input, dialog, .found, .reader, .thumb')
addEventListener('pointerdown', (e) => { if (roam.on && !roam.drag && !roam.hold && !onControl(e)) roam.drag = [e.pointerId, e.clientX, e.clientY] })
addEventListener('pointermove', (e) => { const d = roam.drag; if (!d || d[0] !== e.pointerId || roam.hold) return; const k = e.pointerType === 'mouse' ? 0.0032 : 0.0052; roam.yaw += (e.clientX - d[1]) * k; roam.pitch = Math.max(-0.95, Math.min(0.95, roam.pitch + (e.clientY - d[2]) * k)); d[1] = e.clientX; d[2] = e.clientY })
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { if (roam.drag?.[0] === e.pointerId) roam.drag = null })
