import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import { U, makeBrush, paintedMaterial, smooth } from '../garden/paint'
import { plant, FLOWERS } from '../garden/planting'
import { WATER_Y, height, pondAt } from '../garden/land'
import { groundGeometry, bridgeGeometry, houseGeometry, trunkGeometry, easelGeometry, envelopeGeometry } from '../garden/buildings'
import { makeSky, makeWater, makeShafts, makeMist, makeButterflies, makePetals, makeFireflies, ripples } from '../garden/elements'
import { walk } from '../walk'
import { roam } from '../roam'
import { goOutside } from '../hour'

// Where the visitor stands and looks, every half stop along the walk.
const V = (...a) => new THREE.Vector3(...a)
const STAND = new THREE.CatmullRomCurve3([V(0, 2.5, 33), V(0.5, 2, 26.5), V(0, 1.8, 21), V(0, 1.8, 14.5), V(1.9, 1.95, 11.4), V(0.4, 5, 1), V(0, 5, -19), V(0, 5.2, -31), V(0, 6, -42)], false, 'centripetal')
const LOOK = new THREE.CatmullRomCurve3([V(0, 4.2, 0), V(0, 2.6, 8), V(0.4, 1.6, 12), V(0, 1.2, 2), V(-2.3, 0.75, -3), V(0, 3.2, -22), V(0, 8.6, -70), V(0, 10, -72), V(0, 18, -74)], false, 'centripetal')
const at = (curve, t, out) => curve.getPoint(Math.min(1, Math.max(0, t / 4)), out)
const EASEL = [-1.45, height(-1.45, 7.6), 7.6]

// Where a visitor on foot may go: not into the pond (there is a bridge), the trees, or through the house
const TREES = [[-12.5, 21], [13.5, 18.5], [-19, 33], [19, 31], [-21, 8], [22, 5], [17.5, -15], [-11.8, -5.5], [12.8, -11], [-1.45, 7.6], [-2.15, 16], [2.15, 16]]
const onBridge = (x, z) => Math.abs(x) < 8.7 && Math.abs(z + 7) < 0.82
export const LAND = {
  ground: (x, z) => (Math.abs(z + 7) < 1.05 && Math.abs(x) < 8.6 ? Math.max(height(x, z), 0.36 + 2.1 * (1 - (x / 8.6) ** 2)) : height(x, z)),
  blocked: (x, z) => (pondAt(x, z) < 1.03 && !onBridge(x, z)) || Math.abs(x) > 27 || z > 40 || z < -59 || TREES.some(([a, b], i) => Math.hypot(x - a, z - b) < (i > 8 ? 0.5 : 0.95)),
}

let worldCache
const DOOR = [new THREE.Vector3(0, 6.2, -66), new THREE.Vector3(0, 6.7, -76)]
function Scene({ onReady, onPainted, onStruggle, onDoor, pins, reduced }) {
  const { gl, scene, camera, size, setDpr } = useThree()
  const envelope = useRef()
  const st = useRef({ p: 0, mx: 0, my: 0, t: 0, warm: 0, level: 0, lastRip: 0, painted: false })

  const world = useMemo(() => {
    if (worldCache) { worldCache.easel.visible = false; U.uWind.value = reduced ? 0 : 1; return worldCache }
    U.uReveal.value = 0
    U.uBrush.value = makeBrush()
    U.uWind.value = reduced ? 0 : 1
    const g = new THREE.Group()
    const add = (geo, from, grain) => { const m = new THREE.Mesh(geo, paintedMaterial({ from, grain })); g.add(m); return m }
    const strokes = plant()
    const sky = makeSky(), water = makeWater()
    add(groundGeometry(), 0.24); add(bridgeGeometry(), 0.5, 2); add(houseGeometry(), 0.26, 0.6); add(trunkGeometry(), 0.38, 1.5)
    const easel = new THREE.Group()
    easel.add(new THREE.Mesh(easelGeometry(), paintedMaterial({ from: 0.6, grain: 2 })))
    const picture = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.02), new THREE.MeshBasicMaterial({ color: 0xf1ecdd, toneMapped: false }))
    picture.position.set(0, 1.36, 0.175)
    easel.add(picture)
    easel.position.set(...EASEL); easel.rotation.y = 0.75; easel.visible = false
    g.add(sky, strokes, water, makeShafts(), makeMist(), makeButterflies(), makePetals(), makeFireflies([-13, 13], [0.3, 2.6], [-14, 33], 110), easel)
    return (worldCache = { g, strokes, sky, water, easel, picture })
  }, [reduced])
  const letter = useMemo(() => ({ g: envelopeGeometry(), m: paintedMaterial({ from: 0.75, grain: 1.4 }) }), [])

  useEffect(() => { U.uMoon.value.set(0.12, 0.145); goOutside(true); return () => { goOutside(false); roam.scene(false); U.uHand.value.w = 0 } }, [])
  useEffect(() => {
    const move = (e) => {
      const s = st.current
      s.mx = (e.clientX / innerWidth) * 2 - 1; s.my = (e.clientY / innerHeight) * 2 - 1
      if (reduced || U.uTime.value - s.lastRip < 0.3) return
      ray.setFromCamera({ x: s.mx, y: -s.my }, camera)
      const hit = ray.ray.intersectPlane(plane, tmp)
      if (hit && pondAt(hit.x, hit.z) < 0.97 && hit.distanceTo(camera.position) < 30) {
        ripples.value[(s.n = ((s.n || 0) + 1) % 4)].set(hit.x, hit.z, U.uTime.value); s.lastRip = U.uTime.value
      }
    }
    const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -WATER_Y), tmp = new THREE.Vector3()
    addEventListener('pointermove', move); addEventListener('pointerdown', move)
    return () => { removeEventListener('pointermove', move); removeEventListener('pointerdown', move) }
  }, [camera, reduced])

  // Paint the picture on the easel from the visitor's own viewpoint, once the garden is finished.
  const paintEasel = () => {
    const rt = new THREE.WebGLRenderTarget(690, 510, { samples: 4 })
    const c = new THREE.PerspectiveCamera(44, 690 / 510, 0.1, 500)
    c.position.set(0.5, 2, 10.6); c.lookAt(0.2, 1.1, -7); c.updateMatrixWorld()
    const env = envelope.current; if (env) env.visible = false
    world.sky.position.copy(c.position); world.sky.updateMatrixWorld()
    const { x, y } = U.uSky.value; U.uSky.value.set(0, 0) // it is always the daylight picture
    gl.setRenderTarget(rt); gl.clear(); gl.render(scene, c); gl.setRenderTarget(null); U.uSky.value.set(x, y)
    if (env) env.visible = true
    world.picture.material = new THREE.MeshBasicMaterial({ map: rt.texture, toneMapped: false })
    world.easel.visible = true
  }

  const v = useMemo(() => ({ pos: V(), look: V(), q: V(), r: V() }), [])
  useFrame((_, dtRaw) => {
    const s = st.current, dt = Math.min(dtRaw, 0.05)
    s.warm++
    if (s.warm === 3) {
      onReady(world.strokes.userData.total)
      const done = () => { s.painted = true; paintEasel(); onPainted(); roam.scene(true) }
      if (reduced || walk.still || U.uReveal.value > 0.99) { U.uReveal.value = walk.still?.reveal ?? 1; done() }
      else gsap.to(U.uReveal, { value: 1, duration: 7.5, ease: 'sine.inOut', delay: 0.3, onComplete: done })
    }
    if (walk.still) U.uTime.value = 20
    else if (!reduced) U.uTime.value += dt

    const target = walk.measure()
    s.p = reduced || walk.still ? target : s.p + (target - s.p) * (1 - Math.exp(-dt * 3.2))
    walk.p = s.p
    const lv = walk.leave
    if (lv > 0) { // the flight to the front door
      s.from ??= s.p
      const t = s.from + (3.6 - s.from) * Math.min(1, lv / 0.8), k = smooth(0.62, 1, lv)
      at(STAND, t, v.pos); at(LOOK, t, v.look); v.pos.lerp(DOOR[0], k); v.look.lerp(DOOR[1], k)
    } else { s.from = null; at(STAND, s.p, v.pos); at(LOOK, s.p, v.look) }
    const tall = size.width / size.height < 0.8
    const fov = tall ? 62 : size.width / size.height < 1.2 ? 54 : 46
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix() }
    if (!reduced && !walk.still) {
      s.x = (s.x || 0) + (s.mx - (s.x || 0)) * dt * 2; s.y = (s.y || 0) + (s.my - (s.y || 0)) * dt * 2
      const intro = 1 - smooth(0, 1, U.uReveal.value)
      const far = v.pos.distanceTo(v.look)
      v.pos.x += s.x * 0.35 + Math.sin(U.uTime.value * 0.23) * 0.06
      v.pos.y += -s.y * 0.14 + Math.sin(U.uTime.value * 0.31) * 0.04
      v.pos.z += intro * 5
      v.look.x += s.x * far * 0.05; v.look.y -= s.y * far * 0.022
    }
    // On a phone the words sit at the foot of the screen, so the view slides up to clear them.
    if (tall) {
      const up = (walk.leave > 0 ? 0 : 0.17) * smooth(0.25, 1, s.p) * (1 - smooth(3.2, 4, s.p))
      camera.setViewOffset(size.width, size.height, 0, size.height * up, size.width, size.height)
    } else if (camera.view?.enabled) camera.clearViewOffset()
    camera.position.copy(v.pos); camera.lookAt(v.look)
    if (import.meta.env.DEV && window.__shot) { // used by tools/ to photograph the garden for the chapter scenes
      const q = window.__shot
      camera.clearViewOffset(); camera.fov = q.fov; camera.updateProjectionMatrix()
      camera.position.set(...q.pos); camera.lookAt(...q.look); v.pos.copy(camera.position)
      U.uMood.value.set(...(q.mood || [0, 0, 0])); world.easel.visible = false
    }
    if (roam.on && !(lv > 0)) {
      if (roam.fresh) { camera.clearViewOffset(); camera.updateMatrixWorld() }
      roam.move(dt, camera, LAND, 4.1); v.pos.copy(camera.position); s.back = 1
      const near = Math.abs(camera.position.x) < 8 && camera.position.z < -50; if (near !== s.door) { s.door = near; onDoor?.(near) }
    } else if (s.back > 0.001 && !reduced) { // drift back to the path
      s.back *= Math.exp(-dt * 2.2); camera.position.lerp(roam.pos, s.back); v.q2 ??= new THREE.Quaternion(); v.q2.setFromEuler(new THREE.Euler(roam.pitch, roam.yaw, 0, 'YXZ')); camera.quaternion.slerp(v.q2, s.back); v.pos.copy(camera.position)
    } else if (s.door) { s.door = false; onDoor?.(false) }
    // leaves part for whoever walks by, or for a hand drawn across them
    const hand = U.uHand.value
    if (roam.on) { hand.x += (camera.position.x - hand.x) * 0.2; hand.z += (camera.position.z - hand.z) * 0.2; hand.y = camera.position.y - 1.1; hand.w += (1 - hand.w) * 0.1 }
    else { camera.updateMatrixWorld(); v.r.set(s.mx, -s.my, 0.5).unproject(camera).sub(camera.position).normalize(); const reach = v.r.y < -0.02 ? Math.min(9, (camera.position.y - 0.5) / -v.r.y) : 9; v.r.multiplyScalar(reach).add(camera.position); hand.x += (v.r.x - hand.x) * 0.14; hand.y += (v.r.y - hand.y) * 0.14; hand.z += (v.r.z - hand.z) * 0.14; hand.w += ((reduced ? 0 : 0.85) - hand.w) * 0.05 }
    world.sky.position.copy(v.pos)

    const e = envelope.current
    if (e) {
      const t = U.uTime.value
      const aspect = size.width / size.height
      e.position.set(tall ? 0.42 : Math.min(1.75, 1.12 * aspect), (tall ? 1.72 : 1.78) + Math.sin(t * 0.8) * 0.05, 28.6)
      e.rotation.set(-0.08 + Math.sin(t * 0.5) * 0.05, -0.3 + Math.sin(t * 0.37) * 0.12, -0.12 + Math.sin(t * 0.6) * 0.05)
      e.scale.setScalar((walk.still?.bare ? 0 : tall ? 0.6 : Math.min(0.9, 0.55 * aspect)) * smooth(0.8, 0.95, U.uReveal.value))
    }

    camera.updateMatrixWorld()
    // Pins are real buttons that follow things in the painting.
    for (const [k, el] of Object.entries(pins.current)) {
      if (!el) continue
      const w = k === 'letter' ? e?.position : v.r.set(...FLOWERS[k])
      if (!w) continue
      const d = w.distanceTo(camera.position); v.q.copy(w).project(camera)
      const on = s.painted && v.q.z < 1 && Math.abs(v.q.x) < 0.97 && Math.abs(v.q.y) < 0.9 && d < (k === 'letter' ? 9 : 10.5) && d > 1.3
      el.style.visibility = on ? 'visible' : 'hidden'
      el.style.opacity = on ? 1 : 0
      if (on) el.style.transform = `translate(${((v.q.x + 1) / 2) * size.width}px,${((1 - v.q.y) / 2) * size.height}px) translate(-50%,-50%)`
    }

    // If a device labours, thin the paint and soften the resolution. If that is not enough, hand over to the 2D painting.
    if (!walk.still && s.warm > 12 && document.visibilityState === 'visible' && dtRaw < 2) {
      s.sum = (s.sum || 0) + dtRaw; s.n2 = (s.n2 || 0) + 1
      if (s.sum > 1.4 && s.n2 > 3) {
        const avg = s.sum / s.n2
        s.sum = s.n2 = 0
        if (avg > 0.026 && s.level < 3) {
          s.level++
          const [d, n, fat] = [[1.15, 0.85, 1.06], [0.9, 0.62, 1.2], [0.7, 0.42, 1.4]][s.level - 1]
          setDpr(Math.min(d, devicePixelRatio)); world.strokes.geometry.instanceCount = (world.strokes.userData.total * n) | 0
          world.strokes.material.uniforms.uFat.value = fat
        } else if (s.level === 3) { s.bad = avg > 0.14 ? (s.bad || 0) + 1 : 0; if (s.bad > 2) onStruggle() }
      }
    }
  })

  return (
    <>
      <primitive object={world.g} />
      <mesh ref={envelope} geometry={letter.g} material={letter.m} />
    </>
  )
}

export default function Garden(props) {
  return (
    <Canvas
      className="painting" aria-hidden="true" flat linear
      frameloop={walk.still ? 'demand' : 'always'}
      dpr={[1, 1.6]} gl={{ antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!walk.still }}
      camera={{ fov: 46, near: 0.1, far: 500 }}
      onCreated={({ gl, invalidate }) => { gl.setClearColor('#EDE8D9'); walk.invalidate = invalidate }}
    >
      <Scene {...props} />
    </Canvas>
  )
}
