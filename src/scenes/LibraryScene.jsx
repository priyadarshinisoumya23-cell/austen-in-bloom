import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import gsap from 'gsap'
import { U, GLSL, hex, makeBrush } from '../garden/paint'
import { R, LU, setLight, roomMaterial, Pile, GOLD, OAK2, bays, coverMaterial, makeFlames } from './roomkit'
import { Strokes } from '../garden/strokes'
import { box, limb } from '../garden/buildings'
import { asset } from '../components/covers'
import { walk } from '../walk'


function buildRoom() {
  const r = R(77), P = new Pile()
  const back = (a, y, o, w, h, d, c, s) => P.add(a, y, -4 + o, w, h, d, c, s), right = (a, y, o, w, h, d, c, s) => P.add(4.7 - o, y, a, d, h, w, c, s), left = (a, y, o, w, h, d, c, s) => P.add(-4.7 + o, y, a, d, h, w, c, s)
  for (const [a, b, put] of [[-4.6, -1.5, back], [1.5, 4.6, back], [-3.5, 3.6, right], [-3.5, -2.1, left], [0.35, 3.6, left]]) bays(a, b, put, r)
  const WALL = hex('#8d9b7f'), CREAM = hex('#e6d9bd'), FLOOR = [hex('#7a5136'), hex('#6b452d'), hex('#86593a')]
  P.add(0, 4.75, -4.02, 9.6, 1.2, 0.05, WALL); P.add(-1.32, 2.3, -4.02, 0.5, 4.6, 0.06, WALL); P.add(1.32, 2.3, -4.02, 0.5, 4.6, 0.06, WALL); P.add(0, 0.28, -3.98, 2.6, 0.56, 0.12, CREAM); P.add(0, 4.5, -4.0, 2.3, 0.9, 0.05, WALL)
  P.add(-4.72, 2.5, 0, 0.05, 5.4, 9, WALL); P.add(4.72, 2.5, 0, 0.05, 5.4, 9, WALL); P.add(0, 5.3, 0, 9.6, 0.1, 9.6, hex('#d9ccb0')); P.add(0, 5.05, -3.85, 9.6, 0.28, 0.3, CREAM)
  for (let i = 0; i < 48; i++) for (let k = 0; k < 4; k++) P.add(-4.7 + i * 0.2, -0.05, -3 + k * 2.6 + (i % 3) * 0.8, 0.196, 0.1, 2.59, FLOOR[(r() * 3) | 0], 0.85 + r() * 0.3)
  // the hearth, left
  const M = hex('#efe6d2'), M2 = hex('#d9cdb2')
  P.add(-4.52, 0.75, -1.75, 0.4, 1.5, 0.3, M); P.add(-4.52, 0.75, -0.05, 0.4, 1.5, 0.3, M); P.add(-4.5, 1.6, -0.9, 0.46, 0.34, 2.06, M); P.add(-4.44, 1.82, -0.9, 0.62, 0.09, 2.3, M2); P.add(-4.66, 0.65, -0.9, 0.06, 1.3, 1.5, hex('#1a1210')); P.add(-4.4, 0.03, -0.9, 0.9, 0.07, 2, M2)
  P.add(-4.64, 2.82, -0.9, 0.08, 1.56, 1.26, GOLD); P.add(-4.61, 2.82, -0.9, 0.08, 1.44, 1.14, hex('#8b6a35'))
  // the table
  const T = hex('#7a4b30'), T2 = hex('#8f5b3a')
  P.add(0, 0.86, 0.5, 3.1, 0.07, 1.36, T2); P.add(0, 0.79, 0.5, 2.9, 0.1, 1.2, T); P.add(0, 0.792, 1.108, 2.9, 0.012, 0.01, GOLD)
  // things lying about on it
  P.add(-1.2, 0.93, 0.02, 0.3, 0.06, 0.22, hex('#75505a')); P.add(-1.18, 0.985, 0.02, 0.27, 0.05, 0.2, hex('#6d7248')); P.add(1.22, 0.93, 0.05, 0.3, 0.065, 0.22, hex('#394a52'))
  const extra = []
  for (const [x, z] of [[-1.36, 0], [1.36, 0], [-1.36, 1], [1.36, 1]]) extra.push(limb([x, 0.76, z], [x, 0.42, z], 0.075, 0.05, '#6b4029'), limb([x, 0.44, z], [x, 0, z], 0.05, 0.034, '#6b4029'))
  // ladder
  for (const z of [0.2, 0.68]) extra.push(limb([3.35, 0, z], [4.15, 4.1, z], 0.035, 0.03, '#8a6040'))
  for (let i = 1; i < 11; i++) { const t = i / 11; extra.push(limb([3.35 + 0.8 * t, 4.1 * t, 0.2], [3.35 + 0.8 * t, 4.1 * t, 0.68], 0.018, 0.018, '#a07a54')) }
  // candlesticks and chandelier
  for (const x of [-1.28, 1.28]) extra.push(limb([x, 0.9, 0.5], [x, 0.93, 0.5], 0.085, 0.06, '#c9a352'), limb([x, 0.92, 0.5], [x, 1.16, 0.5], 0.017, 0.022, '#d6b264'), limb([x, 1.15, 0.5], [x, 1.18, 0.5], 0.05, 0.05, '#c9a352'), limb([x, 1.17, 0.5], [x, 1.36, 0.5], 0.018, 0.016, '#f4ead2'))
  extra.push(limb([0, 5.2, -1.2], [0, 3.5, -1.2], 0.014, 0.014, '#b08a48'), limb([0, 3.5, -1.2], [0, 3.1, -1.2], 0.05, 0.09, '#c9a352'))
  const flames = [[-1.28, 1.41, 0.5, 0.1], [1.28, 1.41, 0.5, 0.1]]
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + 0.2, x = Math.cos(a) * 0.72, z = -1.2 + Math.sin(a) * 0.72; extra.push(limb([0, 3.14, -1.2], [x * 0.6, 3.05, -1.2 + (z + 1.2) * 0.6], 0.014, 0.014, '#c9a352'), limb([x * 0.6, 3.05, -1.2 + (z + 1.2) * 0.6], [x, 3.22, z], 0.014, 0.012, '#d6b264'), limb([x, 3.22, z], [x, 3.4, z], 0.018, 0.016, '#f4ead2')); flames.push([x, 3.45, z, 0.085]) }
  for (let i = 0; i < 7; i++) flames.push([-4.42, 0.2 + r() * 0.16, -1.35 + i * 0.15, 0.3 + r() * 0.22])
  for (let i = 0; i < 3; i++) extra.push(limb([-4.35, 0.12 + i * 0.06, -1.4], [-4.4, 0.14 + i * 0.05, -0.4], 0.055, 0.05, '#4a2c1e'))
  // window bars and curtains
  for (const x of [-0.95, -0.32, 0.32, 0.95]) extra.push(box(x, 2.1, -3.93, 0.045, 3.1, 0.06, '#efe6d2'))
  for (let y = 0.62; y < 3.6; y += 0.6) extra.push(box(0, y, -3.93, 1.95, 0.035, 0.05, '#efe6d2'))
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = s * (0.92 + i * 0.062), top = 4.15; extra.push(limb([x - s * 0.03, top, -3.72], [x + s * 0.02, 1.5, -3.7 + (i % 2) * 0.05], 0.05, 0.05, i % 2 ? '#b98f8c' : '#a57a7a'), limb([x + s * 0.02, 1.5, -3.7 + (i % 2) * 0.05], [x + s * (0.1 - i * 0.02), 0.05, -3.68], 0.055, 0.05, i % 2 ? '#b98f8c' : '#a57a7a')) }
  extra.push(box(0, 4.2, -3.68, 3.2, 0.3, 0.16, '#b98f8c'), box(0, 4.37, -3.66, 3.3, 0.06, 0.2, '#d0a95a'), box(0, 4.04, -3.6, 3.2, 0.03, 0.03, '#d0a95a'))
  // book rests
  for (const x of [-0.5, 0.5]) extra.push(box(x, 0.935, 0.93, 0.5, 0.05, 0.06, '#5a3a26'), limb([x, 0.9, 0.36], [x, 1.5, 0.46], 0.025, 0.02, '#5a3a26'))
  // rug
  const rug = new THREE.RingGeometry(0.01, 1, 72, 26).toNonIndexed().rotateX(-Math.PI / 2).scale(2.9, 1, 1.9).translate(0, 0.012, 0.6); rug.deleteAttribute('uv')
  const pos = rug.attributes.position, rc = new Float32Array(pos.count * 3), RC = ['#7c4a50', '#b98f86', '#5d6b50', '#c9b187'].map(hex)
  for (let i = 0; i < pos.count; i += 3) { const x = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 8.7, z = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2) - 1.8) / 5.7, q = Math.hypot(x, z), a = Math.atan2(z, x); const c = q > 0.93 ? RC[3] : q > 0.86 ? RC[2] : q > 0.82 ? RC[3] : q > 0.6 ? (Math.sin(a * 18) * Math.sin(q * 60) > 0.2 ? RC[1] : RC[0]) : q > 0.57 ? RC[3] : Math.sin(a * 8 + q * 20) > 0.3 ? RC[0] : RC[2]; for (let k = 0; k < 3; k++) rc.set(c, (i + k) * 3) }
  rug.setAttribute('color', new THREE.BufferAttribute(rc, 3)); extra.push(rug)
  // candle wax, paper, quill on the table
  const papers = []; for (const [x, z, a] of [[0.05, 0.86, 0.3], [-0.06, 0.94, -0.2]]) { const g = new THREE.PlaneGeometry(0.22, 0.3).toNonIndexed().rotateX(-Math.PI / 2).rotateY(a).translate(x, 0.9 + papers.length * 0.003, z); g.deleteAttribute('uv'); g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => hex('#f3e8cd')).flat(), 3)); papers.push(g) }
  return { geo: mergeGeometries([P.geometry(), ...extra, ...papers]), flames }
}

function buildFlowers() {
  // the same brushstrokes as the garden, brought indoors
  const S = new Strokes(), r = R(5), G = ['#3c5540', '#58724e', '#7f9560', '#a9b77c'].map(hex), F = [['#b4566a', '#d98f9b', '#f2c9c6'], ['#d9b7b0', '#f0d9cc', '#fbf1e4'], ['#8f82b8', '#b7aad6', '#dcd3ea']].map((a) => a.map(hex))
  const bunch = (x, y, z, s, n) => {
    for (let i = 0; i < n * 5; i++) { const a = r() * 6.28, q = r() ** 0.5; S.add(x + Math.cos(a) * q * 0.2 * s, y + (r() * 0.28 - 0.06) * s, z + Math.sin(a) * q * 0.13 * s, 0.13 * s, 0.05 * s, r() * 3, G[(r() * 4) | 0], { mark: 3, from: 0, sway: 0.002 }) }
    for (let i = 0; i < n; i++) { const a = r() * 6.28, q = r() ** 0.5, p = F[(r() * 3) | 0], px = x + Math.cos(a) * q * 0.2 * s, py = y + (0.1 + r() * 0.2) * s * (1.1 - q * 0.5), pz = z + 0.08 * s + Math.sin(a) * 0.08 * s, k = (0.07 + r() * 0.05) * s; p.forEach((c, j) => S.add(px + j * 0.006, py + j * 0.008, pz + j * 0.012, k * (1.1 - j * 0.3), k * (1 - j * 0.3), r() * 6, c, { mark: j ? 1 : 2, from: 0, sway: 0.002 })) }
  }
  bunch(0, 1.16, 0.18, 1.15, 26); bunch(-4.36, 2.02, -0.1, 0.9, 14); bunch(-4.36, 2.02, -1.7, 0.9, 14)
  return S.mesh()
}

const BW = 0.62, BH = 0.868, BD = 0.1
const REST = { pride: { p: [-0.47, 1.335, 0.72], r: [-0.3, 0.16, 0] }, sense: { p: [0.47, 1.335, 0.72], r: [-0.3, -0.16, 0] } }

function Book({ id, bound, hot, pins, opening, onArrive, size, reduced }) {
  const g = useRef(), st = useRef({ lift: 0, tx: 0, ty: 0, k: 0 })
  const parts = useMemo(() => {
    const front = coverMaterial(bound.cover, bound.foil), spine = coverMaterial(bound.spine, bound.foil, true), side = roomMaterial(6)
    const e = bound.edge, body = mergeGeometries([box(0, 0, -BD / 2, BW, BH, 0.012, e), box(0, 0, BD / 2 - 0.007, BW, BH, 0.012, e), box(-BW / 2 + 0.004, 0, 0, 0.01, BH, BD, e), box(0.006, 0, 0, BW - 0.03, BH - 0.03, BD - 0.02, '#eadfc2')])
    return { front, spine, side, body }
  }, [bound])
  const { camera } = useThree()
  const v = useMemo(() => ({ a: new THREE.Vector3(), q: new THREE.Quaternion(), e: new THREE.Euler(), p: new THREE.Vector3() }), [])

  useEffect(() => { // fly to the reader, or back to the table
    const s = st.current, go = opening?.id === id
    if (go) gsap.to(s, { k: 1, duration: reduced ? 0 : 1.35, ease: 'power2.inOut', onComplete: onArrive })
    else gsap.to(s, { k: 0, duration: reduced ? 0 : 1.2, ease: 'power2.inOut' })
  }, [opening?.id, id])

  useFrame((_, dt) => {
    const s = st.current, o = g.current, on = hot.current === id && !opening, e = 1 - Math.exp(-Math.min(dt, 0.05) * 7), R0 = REST[id]
    s.lift += ((on ? 1 : 0) - s.lift) * e; s.tx += ((on ? LU.uGlint.value.x : 0) - s.tx) * e; s.ty += ((on ? LU.uGlint.value.y : 0) - s.ty) * e
    o.position.set(R0.p[0], R0.p[1] + s.lift * 0.075, R0.p[2] + s.lift * 0.13)
    v.e.set(R0.r[0] + s.lift * 0.16 - s.ty * 0.14, R0.r[1] * (1 - s.lift * 0.5) + s.tx * 0.2, s.lift * (id === 'pride' ? 0.015 : -0.015)); o.quaternion.setFromEuler(v.e)
    if (s.k > 0.001) {
      const px = opening?.height || size.height * 0.76, dist = (BH * size.height) / px / (2 * Math.tan((camera.fov * Math.PI) / 360)) + BD / 2
      camera.getWorldDirection(v.a); v.p.copy(camera.position).addScaledVector(v.a, dist); o.position.lerp(v.p, s.k); o.position.y += Math.sin(s.k * Math.PI) * 0.12; o.quaternion.slerp(v.q.copy(camera.quaternion), s.k)
    }
    parts.front.uniforms.uHot.value = s.lift; parts.front.uniforms.uFace.value = s.k ** 3
    o.visible = !(opening?.id === id && opening.arrived)
    const el = pins.current[id]
    if (el) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; o.updateMatrixWorld(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.p.set((a * BW) / 2, (b * BH) / 2, BD / 2).applyMatrix4(o.matrixWorld).project(camera); const X = ((v.p.x + 1) / 2) * size.width, Y = ((1 - v.p.y) / 2) * size.height; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y) } Object.assign(el.style, { transform: `translate(${x0}px,${y0}px)`, width: `${x1 - x0}px`, height: `${y1 - y0}px` }) }
  })
  return (
    <group ref={g}>
      <mesh geometry={parts.body} material={parts.side} />
      <mesh position={[0, 0, BD / 2 + 0.001]} material={parts.front}><planeGeometry args={[BW, BH]} /></mesh>
      <mesh position={[-BW / 2 - 0.0015, 0, 0]} rotation={[0, -Math.PI / 2, 0]} material={parts.spine}><planeGeometry args={[BD, BH]} /></mesh>
    </group>
  )
}

let roomCache
function Room({ onReady, onStruggle, reduced, opening, ...rest }) {
  const { camera, size, setDpr } = useThree(), st = useRef({ n: 0, mx: 0, my: 0, x: 0, y: 0, dolly: reduced || walk.still ? 1 : 0, level: 0, sum: 0, c: 0 })
  const w = useMemo(() => {
    U.uBrush.value ??= makeBrush(); U.uReveal.value = 1; U.uMood.value.set(0, 0, 0); U.uWind.value = reduced ? 0 : 1
    roomCache ??= buildRoom()
    setLight({ lamps: [[-1.28, 1.42, 0.5, 0.85], [1.28, 1.42, 0.5, 0.85], [-4.1, 0.75, -0.9, 3.6], [0, 3.35, -1.2, 3.1]] })
    const fl = makeFlames(roomCache.flames)
    const load = (p) => new THREE.TextureLoader().load(asset(p), () => walk.invalidate?.())
    const arch = new THREE.Shape(); arch.moveTo(-0.98, 0.56); arch.lineTo(0.98, 0.56); arch.lineTo(0.98, 3.2); arch.absarc(0, 3.2, 0.98, 0, Math.PI); arch.closePath()
    const view = new THREE.Mesh(new THREE.ShapeGeometry(arch, 24), new THREE.ShaderMaterial({ uniforms: { ...U, ...LU, t: { value: load('images/backgrounds/library-window.webp') } }, vertexShader: 'varying vec2 v; void main(){ v=vec2((position.x+1.8)/3.6+.0,(position.y-.3)/3.9); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D t; uniform float uDim; varying vec2 v; void main(){ vec3 c=texture2D(t,v).rgb; c=mix(c,vec3(1.,.97,.88),.2+.2*v.y); gl_FragColor=vec4(c*1.08*(.4+.6*uDim),1.); }' }))
    view.position.z = -3.985
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.3), coverMaterial(document.createElement('canvas'), document.createElement('canvas'), true)); pic.material.uniforms.t.value = load('images/paintings/rose-arch.webp'); pic.rotation.y = Math.PI / 2; pic.position.set(-4.56, 2.82, -0.9)
    const shaft = new THREE.ShaderMaterial({ uniforms: { ...U, ...LU }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: GLSL + 'uniform float uDim; varying vec2 v; void main(){ float a=pow(sin(v.x*3.1416),1.5)*smoothstep(0.,.5,v.y)*(.8+.2*sin(uTime*.3)); gl_FragColor=vec4(vec3(1.,.93,.76)*a*.115*uDim,1.); }' })
    const shafts = new THREE.Group(); for (const x of [-0.62, 0, 0.62]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 5.2), shaft); m.position.set(x * 1.5, 1.75, -1.75); m.rotation.set(0.98, 0, 0); shafts.add(m) }
    // shadow pools under table and books
    const sh = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; void main(){ gl_FragColor=vec4(.06,.03,.03,.62*smoothstep(.5,.12,length(v))); }' })
    const pool = (x, y, z, a, b) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(a, b), sh); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); return m }
    const g = new THREE.Group(); g.add(new THREE.Mesh(roomCache.geo, roomMaterial()), view, pic, buildFlowers(), pool(0, 0.02, 0.6, 4.4, 2.6), pool(-0.47, 0.899, 0.78, 0.95, 0.6), pool(0.47, 0.899, 0.78, 0.95, 0.6), shafts, fl)
    return g
  }, [reduced])

  useEffect(() => {
    const move = (e) => { st.current.mx = (e.clientX / innerWidth) * 2 - 1; st.current.my = (e.clientY / innerHeight) * 2 - 1 }
    addEventListener('pointermove', move); return () => removeEventListener('pointermove', move)
  }, [])
  useEffect(() => { gsap.to(LU.uDim, { value: opening ? 0.46 : 1, duration: reduced ? 0 : 1.1 }) }, [!!opening])

  useFrame((_, raw) => {
    const s = st.current, dt = Math.min(raw, 0.05)
    if (++s.n === 3) { onReady(); if (s.dolly === 0) gsap.to(s, { dolly: 1, duration: 3.4, ease: 'power2.out' }) }
    if (walk.still) U.uTime.value = 4; else if (!reduced) U.uTime.value += dt
    const e = 1 - Math.exp(-dt * 3); s.x += (s.mx - s.x) * e; s.y += (s.my - s.y) * e
    LU.uGlint.value.set(s.mx, -s.my)
    const a = size.width / size.height, tall = a < 0.8, fov = tall ? 56 : a < 1.25 ? 48 : 42, k = reduced ? 0 : 1
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix() }
    const z = (tall ? 4.35 : a < 1.25 ? 4.2 : 3.7) + (1 - s.dolly) * 2.1
    camera.position.set(s.x * 0.22 * k, (tall ? 1.95 : 1.78) - s.y * 0.08 * k + (1 - s.dolly) * 0.25, z); camera.lookAt(s.x * 0.06 * k, tall ? 1.35 : 1.42, 0)
    if (!walk.still && s.n > 12 && raw < 2 && document.visibilityState === 'visible') {
      s.sum += raw; s.c++
      if (s.sum > 1.4 && s.c > 3) { const avg = s.sum / s.c; s.sum = s.c = 0; if (avg > 0.026 && s.level < 3) setDpr([1.1, 0.85, 0.65][s.level++]); else if (s.level === 3) { s.bad = avg > 0.14 ? (s.bad || 0) + 1 : 0; if (s.bad > 2) onStruggle() } }
    }
  })
  return (
    <>
      <primitive object={w} />
      {!reduced && <Sparkles count={110} scale={[6, 3, 5]} position={[0, 1.9, 0]} size={1.6} speed={0.22} opacity={0.55} color="#ffe2a6" />}
      {['pride', 'sense'].map((id) => <Book key={id} id={id} {...rest} bound={rest.bound[id]} opening={opening} size={size} reduced={reduced} />)}
    </>
  )
}

export default function LibraryScene(props) {
  return (
    <Canvas className="painting" aria-hidden="true" flat linear frameloop={walk.still ? 'demand' : 'always'} dpr={[1, 1.75]} gl={{ antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!walk.still }} camera={{ fov: 42, near: 0.05, far: 60 }} onCreated={({ gl, invalidate }) => { gl.setClearColor('#2a1d18'); walk.invalidate = invalidate }}>
      <Room {...props} />
    </Canvas>
  )
}
