import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { U, makeBrush } from '../garden/paint'
import { LU, setLight } from './roomkit'
import { getRoom } from './rooms3d'
import { walk } from '../walk'
import { roam, onControl } from '../roam'
import { goOutside } from '../hour'
import { ripples } from '../garden/elements'
import { label, reach, settle, touch } from './touch'

// One canvas for every room in both houses and the gallery. `active` is the discovery you have stepped towards.
function Scene({ id, active, pins, onReady, onStruggle, reduced, side, edge, tip, ctx, opened }) {
  const { camera, size, setDpr } = useThree()
  const st = useRef({ mx: 0, my: 0, x: 0, y: 0, n: 0, sum: 0, c: 0, level: 0, pos: new THREE.Vector3(), look: new THREE.Vector3(), off: 0, id: null })
  const v = useMemo(() => ({ a: new THREE.Vector3(), b: new THREE.Vector3(), q: new THREE.Vector3() }), [])
  const room = useMemo(() => {
    U.uBrush.value ??= makeBrush(); U.uReveal.value = 1; U.uWind.value = reduced ? 0 : 1; LU.uDim.value = 1
    const r = getRoom(id); U.uMood.value.set(...(r.mood || [0, 0, 0])); U.uMoon.value.set(...(r.moon || [0.12, 0.145])); setLight(r.light); st.current.n = 0; st.current.base = [...LU.uPow.value]; roam.stop(); return r
  }, [id, reduced])
  useEffect(() => { goOutside(!!room.outdoors) }, [room])
  useEffect(() => () => { U.uGlow.value = 1; U.uMood.value.set(0, 0, 0); goOutside(false); roam.scene(false); U.uHand.value.w = 0; document.documentElement.classList.remove('touching') }, [])
  // reaching for things
  const live = useRef({}); live.current = { room, ctx, active }
  useEffect(() => {
    const s = st.current, ray = new THREE.Raycaster(); s.ray = ray
    const aim = (e) => { ray.setFromCamera({ x: (e.clientX / innerWidth) * 2 - 1, y: 1 - (e.clientY / innerHeight) * 2 }, camera); return live.current.active != null ? null : reach(live.current.room, ray.ray) }
    const move = (e) => {
      s.mouse = e.pointerType === 'mouse'; s.over = onControl(e) ? null : e; s.seen = performance.now()
      if (roam.hold) { const h = aim(e); if (h && h.t === roam.hold) touch(live.current.room, h, live.current.ctx); else if (!h) roam.hold.last = null }
    }
    const down = (e) => { s.at = onControl(e) ? null : [e.clientX, e.clientY]; if (!s.at) return; const h = aim(e); if (h && (h.t.keys || h.t.strings)) { h.t.last = null; roam.hold = h.t; touch(live.current.room, h, live.current.ctx); s.at = null } splash(e, true) }
    const up = (e) => { if (roam.hold) { roam.hold = null; return } if (!s.at || Math.hypot(e.clientX - s.at[0], e.clientY - s.at[1]) > 8) return; s.at = null; const h = aim(e); if (h) touch(live.current.room, h, live.current.ctx) }
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3()
    const splash = (e) => { const w = live.current.room.water; if (!w || reduced || onControl(e) || U.uTime.value - (s.rip || -9) < 0.3) return; aim(e); plane.constant = -w.y; if (ray.ray.intersectPlane(plane, hit) && w.has(hit.x, hit.z) && hit.distanceTo(camera.position) < 26) { ripples.value[(s.r = ((s.r || 0) + 1) % 4)].set(hit.x, hit.z, U.uTime.value); s.rip = U.uTime.value } }
    const key = (e) => { if (e.code !== 'KeyE' || !roam.on) return; ray.setFromCamera({ x: 0, y: 0 }, camera); const h = reach(live.current.room, ray.ray, 4); if (h) { h.t.last = null; touch(live.current.room, h, live.current.ctx) } }
    addEventListener('pointermove', move); addEventListener('pointermove', splash); addEventListener('pointerdown', down); addEventListener('pointerup', up); addEventListener('keydown', key)
    return () => { removeEventListener('pointermove', move); removeEventListener('pointermove', splash); removeEventListener('pointerdown', down); removeEventListener('pointerup', up); removeEventListener('keydown', key) }
  }, [camera, reduced])
  useEffect(() => {
    const s = st.current, move = (e) => { if (e.pointerType === 'mouse') { s.mx = (e.clientX / innerWidth) * 2 - 1; s.my = (e.clientY / innerHeight) * 2 - 1 } else if (s.drag) { s.mx = Math.max(-1.4, Math.min(1.4, s.mx - ((e.clientX - s.drag[0]) / innerWidth) * 2.4)); s.my = Math.max(-1, Math.min(1, s.my - ((e.clientY - s.drag[1]) / innerHeight) * 1.6)); s.drag = [e.clientX, e.clientY] } }
    const down = (e) => { if (e.pointerType !== 'mouse') s.drag = [e.clientX, e.clientY] }, up = () => { s.drag = null }
    addEventListener('pointermove', move); addEventListener('pointerdown', down); addEventListener('pointerup', up); addEventListener('pointercancel', up)
    return () => { removeEventListener('pointermove', move); removeEventListener('pointerdown', down); removeEventListener('pointerup', up); removeEventListener('pointercancel', up) }
  }, [])
  useFrame((_, raw) => {
    const s = st.current, dt = Math.min(raw, 0.05), still = !!walk.still, spot = active != null ? room.spots[active] : null
    if (++s.n === 3) { onReady(id); roam.scene(true) }
    if (spot && roam.on) roam.stop()
    settle(room, s.base, still ? 9 : raw, U.uTime.value, opened)
    if (still) U.uTime.value = 6; else if (!reduced) U.uTime.value += dt
    const a = size.width / size.height, tall = a < 0.85, fov = tall ? 66 : a < 1.25 ? 56 : 48
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix() }
    v.a.set(...(spot ? spot.from : room.cam.pos)); v.b.set(...(spot ? spot.at : room.cam.look))
    if (spot?.wide && tall) v.a.sub(v.b).multiplyScalar(1.72).add(v.b) // a narrow screen has to stand further off to see a whole picture
    const fresh = s.id !== id; if (fresh) { s.id = id; s.pos.copy(v.a); s.look.copy(v.b); s.x = s.y = s.mx = s.my = 0; if (!still && !reduced && !spot) s.pos.z += room.outdoors ? 2.5 : 0.9 }
    const e = still || reduced ? 1 : 1 - Math.exp(-dt * 2.1); s.pos.lerp(v.a, e); s.look.lerp(v.b, e)
    const k = 1 - Math.exp(-dt * 3.4), amt = reduced ? 0 : spot ? 0.22 : 1; s.x += (s.mx - s.x) * k; s.y += (s.my - s.y) * k
    camera.position.copy(s.pos); const far = s.pos.distanceTo(s.look), pan = (tall ? 1.5 : 1) * room.cam.pan * amt
    v.q.copy(s.look).sub(s.pos); const yaw = -s.x * (pan / (room.outdoors ? 4.2 : 1.15)) * 0.62; v.q.applyAxisAngle(camera.up, yaw); v.q.y -= s.y * far * 0.1 * amt; camera.lookAt(v.a.copy(s.pos).add(v.q))
    // make room for the words: to one side on a wide screen, at the foot on a narrow one
    const hang = !!spot?.wide, want = spot && (side || hang) ? 1 : 0; s.off += (want - s.off) * (still ? 1 : 1 - Math.exp(-dt * 3))
    if (s.off > 0.002) camera.setViewOffset(size.width, size.height, hang || tall || a < 1.1 ? 0 : s.off * Math.min(0.2, 230 / size.width) * size.width, (hang ? 0.07 : tall || a < 1.1 ? 0.2 : 0) * s.off * size.height, size.width, size.height); else if (camera.view?.enabled) camera.clearViewOffset()
    if (roam.on) { // on foot
      if (roam.fresh) { camera.clearViewOffset(); camera.updateMatrixWorld() }
      roam.move(dt, camera, room.land, room.outdoors ? 3.3 : 2.1); camera.getWorldDirection(v.b); s.pos.copy(camera.position); s.look.copy(s.pos).addScaledVector(v.b, 4); s.x = s.y = s.mx = s.my = 0
    }
    const hand = U.uHand.value; if (room.outdoors) { hand.x += (camera.position.x - hand.x) * 0.2; hand.z += (camera.position.z - hand.z) * 0.2; hand.y = camera.position.y - 1.1; hand.w += ((roam.on ? 1 : 0) - hand.w) * 0.08 } else hand.w = 0
    camera.updateMatrixWorld()
    // what is within reach, named beside the pointer (or, on foot with the keys, in the middle of the view)
    if (tip?.current && s.n % 3 === 0) {
      const keys = roam.on && (!s.over || performance.now() - s.seen > 2500), e = s.over; let h = null
      if (active == null && s.ray && (keys || (e && s.mouse))) { s.ray.setFromCamera(keys ? { x: 0, y: 0 } : { x: (e.clientX / innerWidth) * 2 - 1, y: 1 - (e.clientY / innerHeight) * 2 }, camera); h = reach(room, s.ray.ray, keys ? 4 : 15) }
      const el = tip.current; el.style.visibility = h && !roam.drag ? 'visible' : 'hidden'; document.documentElement.classList.toggle('touching', !!h && !keys)
      if (h) { const text = (keys ? 'E: ' : '') + label(room, h); if (el.textContent !== text) el.textContent = text; el.style.transform = keys ? `translate(${size.width / 2}px,${size.height * 0.6}px) translate(-50%,0)` : `translate(${Math.min(e.clientX + 18, size.width - el.offsetWidth - 12)}px,${e.clientY + 20}px)` }
    }
    room.sky?.position.copy(camera.position); room.tick?.(U.uTime.value, camera.position, dt)
    const put = []
    for (const [key, el] of Object.entries(pins.current)) {
      if (!el) continue; const p = room.spots[key]; if (!p) { el.style.visibility = 'hidden'; continue }
      v.q.set(...p.at).project(camera); let on = v.q.z < 1 && Math.abs(v.q.x) < 0.96 && Math.abs(v.q.y) < 0.93
      if (edge && !roam.on) { // discoveries out of view wait at the edge of the screen, so none can be missed
        if (v.q.z > 1) { v.q.x = -Math.sign(v.q.x || 1) * 2; v.q.y = 0 }
        const m = 1 - Math.min(0.55, (el.offsetWidth / 2 + 14) / (size.width / 2)); v.q.x = Math.max(-m, Math.min(m, v.q.x)); v.q.y = Math.max(-0.68, Math.min(0.78, v.q.y)); on = true
      }
      el.style.visibility = on ? 'visible' : 'hidden'; if (!on) continue
      const X = ((v.q.x + 1) / 2) * size.width; let Y = ((1 - v.q.y) / 2) * size.height
      if (edge && !roam.on) { const W = el.offsetWidth; for (let k = 0; k < 4; k++) for (const o of put) if (Math.abs(o[0] - X) < (o[2] + W) / 2 && Math.abs(o[1] - Y) < 58) Y = o[1] + 58; put.push([X, Y, W]) }
      el.style.transform = `translate(${X}px,${Y}px) translate(-50%,-24px)`
    }
    if (!still && s.n > 12 && raw < 2 && document.visibilityState === 'visible') { s.sum += raw; s.c++; if (s.sum > 1.4 && s.c > 3) { const g = s.sum / s.c; s.sum = s.c = 0; if (g > 0.026 && s.level < 3) setDpr([1.1, 0.85, 0.65][s.level++]); else if (s.level === 3) { s.bad = g > 0.14 ? (s.bad || 0) + 1 : 0; if (s.bad > 2) onStruggle() } } }
  })
  return <><primitive object={room.g} key={id} />{!reduced && !room.outdoors && <Sparkles key={`${id}s`} count={90} scale={[6, 3, 6]} position={[0, 1.8, 0]} size={1.5} speed={0.2} opacity={0.5} color="#ffe6b4" />}</>
}

export default function RoomScene(props) {
  return (
    <Canvas className="painting" aria-hidden="true" flat linear frameloop={walk.still ? 'demand' : 'always'} dpr={[1, 1.6]} gl={{ antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!walk.still }} camera={{ fov: 48, near: 0.05, far: 500 }} onCreated={({ gl, invalidate }) => { gl.setClearColor('#2a211c'); walk.invalidate = invalidate }}>
      <Scene {...props} />
    </Canvas>
  )
}
