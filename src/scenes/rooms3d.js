// The rooms themselves. Each builder returns the furnished scene, its light, where you stand, and where each discovery is.
import * as THREE from 'three'
import { U, GLSL, hex, paintedMaterial, noise2 } from '../garden/paint'
import { Strokes } from '../garden/strokes'
import { box, limb } from '../garden/buildings'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { makeSky, makeFireflies } from '../garden/elements'
import { Workshop, R, bays, load, outlook, LU, LIGHT } from './roomkit'
import { lane, willows } from './outdoors3d'
import paintings from '../data/paintings'

function ballroom() {
  const w = new Workshop(21); w.walls({ w: 11, d: 15, h: 6, wall: '#d9cda9', dado: '#efe6cf', floor: ['#b98a58', '#8f6239'], ceil: '#efe7d3' })
  const night = outlook('night')
  for (const z of [-4.8, -0.6, 3.6]) { w.window('left', z, 1.1, 1.7, 3.8, { src: night, curtain: '#a4545a' }); w.window('right', z, 1.1, 1.7, 3.8, { src: night, curtain: '#a4545a' }) }
  for (const z of [-6.8, -2.7, 1.5]) for (const s of ['left', 'right']) { w[s](z, 3, 0.12, 0.42, 5.4, 0.22, '#f4ecd8'); w[s](z, 5.35, 0.15, 0.56, 0.26, 0.3, '#d8b565'); w[s](z, 0.25, 0.15, 0.56, 0.5, 0.3, '#f4ecd8') }
  // doors, mirrors and the musicians' platform
  w.back(0, 1.75, 0.06, 2.3, 3.5, 0.12, '#f4ecd8'); w.back(-0.53, 1.65, 0.1, 1.0, 3.2, 0.1, '#e3d7b8'); w.back(0.53, 1.65, 0.1, 1.0, 3.2, 0.1, '#e3d7b8'); for (const s of [-1, 1]) for (const y of [0.85, 2.3]) w.back(s * 0.53, y, 0.16, 0.7, y > 1 ? 1.5 : 0.9, 0.03, '#f0e7cf'); w.back(0, 3.6, 0.12, 2.7, 0.22, 0.26, '#d8b565')
  for (const s of [-1, 1]) { w.back(s * 3.2, 2.9, 0.06, 1.9, 3.2, 0.1, '#d8b565'); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 2.96), new THREE.ShaderMaterial({ uniforms: { ...U, ...LU }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: GLSL + 'uniform float uDim; varying vec2 v; void main(){ vec3 c=mix(vec3(.44,.33,.22),vec3(.95,.82,.58),smoothstep(.1,.95,v.y)); c+=vec3(1.,.82,.5)*exp(-length((v-vec2(.5,.74))*vec2(1.6,3.))*4.)*(.9+.08*sin(uTime*5.)); c*=.9+.2*noise(v*vec2(6.,30.)); gl_FragColor=vec4(c*uDim*smoothstep(-.25,1.,uGlow)*.82,1.); }' })); w.hang(m, 'back', s * 3.2, 2.9, 0.13); w.candle(s * 2.2, 1.0, -7.1, 0.3); w.box(s * 3.2, 0.9, -7.1, 2.4, 0.07, 0.5, '#e9dcc0').box(s * 3.2, 0.45, -7.15, 2.2, 0.86, 0.34, '#d8c59c'); w.candle(s * 4.2, 0.94, -7.1, 0.3); w.flowers(s * 3.2, 0.94, -7.05, 1.15, 16) }
  for (const z of [-4.2, 0.4]) w.chandelier(0, 4.0, z, 6, 1.05, 12)
  w.harp(-4.1, -5.2, 0.5); w.piano(4.0, -5.0, -0.5); for (const [x, z, a] of [[-4.6, 1.5, 1.57], [-4.6, -2.7, 1.57], [4.6, 1.5, -1.57], [4.6, -2.7, -1.57]]) w.chair(x, z, a, '#a4545a')
  const g = w.finish()
  // the dancers: cut-out figures that always face you, with a faint reflection in the polished floor
  const mat = (src, mirror) => new THREE.ShaderMaterial({ uniforms: { ...U, ...LU, t: { value: load(src) }, uFlip: { value: 1 } }, transparent: true, depthWrite: !mirror, depthTest: !mirror, side: THREE.DoubleSide, vertexShader: 'varying vec2 v; varying vec3 vW; uniform float uFlip; void main(){ v=uv; if(uFlip<0.) v.x=1.-v.x; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: GLSL + LIGHT + `uniform sampler2D t; varying vec2 v; varying vec3 vW; void main(){ vec4 c=texture2D(t,v); if(c.a<.04) discard; vec3 l=lit(vec3(vW.x,abs(vW.y),vW.z),vec3(0.,.3,.95)); gl_FragColor=vec4(c.rgb*(l*1.05+.16)/(1.+.22*l),c.a*${mirror ? '.17*smoothstep(0.,.75,v.y)' : '.97'}); }` })
  const figs = []
  for (let i = 0; i < 8; i++) { const lady = i < 4, src = `images/dancers/${lady ? 'lady' : 'gent'}-${(i % 4) + 1}.webp`, geo = new THREE.PlaneGeometry(1.02, 1.85).translate(0, 0.9, 0); const a = new THREE.Mesh(geo, mat(src)), b = new THREE.Mesh(geo, mat(src, true)); b.scale.y = -1; a.renderOrder = 3; b.renderOrder = 2; g.add(b, a); figs.push([a, b]) }
  const tick = (t, cam) => figs.forEach(([a, b], i) => { // a longways country dance: meet, turn, part
    const k = i % 4, lady = i < 4, u = t * 0.42 + k * 0.8, meet = 0.5 + 0.5 * Math.cos(u), turn = u * 0.5 + (lady ? 0 : Math.PI), rad = 0.48 + meet * 0.75, x = Math.cos(turn) * rad * (1 + meet * 0.2), z = -4.4 + k * 1.75 + Math.sin(turn) * rad * 0.42, y = Math.abs(Math.sin(t * 2.6 + k)) * 0.035
    a.position.set(x, y, z); b.position.set(x, -y, z); a.rotation.y = b.rotation.y = Math.atan2(cam.x - x, cam.z - z); const f = (Math.cos(turn) < 0) === lady ? 1 : -1; a.material.uniforms.uFlip.value = b.material.uniforms.uFlip.value = f })
  return { g, tick, light: { lamps: [[0, 4.1, -4.2, 11], [0, 4.1, 0.4, 11], [-3.2, 1.4, -6.8, 2.2], [3.2, 1.4, -6.8, 2.2]], win: [0, 3, 8], winCol: [0.35, 0.36, 0.5], amb: [0.3, 0.25, 0.22] }, cam: { pos: [0, 1.95, 6.9], look: [0, 2.1, -4], pan: 0.5 },
    spots: { dance: { at: [0, 0.95, 1.2], from: [0.9, 1.7, 3.4] }, harp: { at: [-4.1, 1.6, -5.2], from: [-2.2, 1.6, -2.4] }, doors: { at: [0, 3.3, -7.3], from: [0, 1.9, -3.6] }, pianokey: { at: [4.35, 0.98, -4.75], from: [2.9, 1.6, -2.9] } } }
}

function pictures() {
  const w = new Workshop(33); w.walls({ w: 9, d: 8, h: 4.3, wall: '#9fb0a4', dado: '#ece3cd', floor: 'boards' })
  w.hearth('back', 0, { w: 2.1, h: 1.4 }); w.picture('back', 0, 2.75, 1.25, 1.6, 'images/portraits/darcy.webp', { oval: true })
  w.candle(-0.95, 1.48, -3.78); w.candle(0.95, 1.48, -3.78); w.flowers(0.55, 1.48, -3.8, 0.6, 9)
  const P = (n) => `images/portraits/${n}.webp`
  ;[[-1.9, 2.5, 'elizabeth'], [-2.75, 2.5, 'jane'], [-2.32, 1.62, 'bingley'], [1.9, 2.5, 'georgiana'], [2.75, 2.5, 'lady-catherine']].forEach(([a, y, n]) => w.picture('back', a, y, 0.56, 0.7, P(n), { oval: true }))
  w.picture('back', 2.32, 1.62, 0.62, 0.62 * 0.75, 'images/paintings/lily-pond.webp'); w.picture('back', -3.75, 2.2, 0.8, 1.05, 'images/pride/07.webp'); w.picture('back', 3.75, 2.2, 0.8, 1.05, 'images/pride/11.webp')
  w.window('left', -0.8, 0.5, 1.5, 3.1, { src: 'images/paintings/golden-lawn.webp', curtain: '#b58f86', crop: [0.3, 0.05, 0.4, 0.9] }); w.window('left', 1.7, 0.5, 1.5, 3.1, { src: 'images/paintings/golden-lawn.webp', curtain: '#b58f86', crop: [0.55, 0.05, 0.4, 0.9] })
  w.picture('right', -1.4, 2.3, 1.5, 1.07, 'images/paintings/lavender-evening.webp'); w.piano(3.2, -1.0, -1.0); w.harp(3.7, 1.2, -0.9); w.sofa(-2.3, -1.1, 0.75, 1.9, '#8e9f86'); w.chair(1.35, -1.9, -0.6, '#b58f86'); w.round(-1.0, -2.0, 0.34, 0.66); w.flowers(-1.0, 0.68, -2.0, 0.95, 16); w.rug(0, -0.6, 2.7, 1.9, ['#6f7f68', '#c9b79a', '#9a6a66', '#dcc79a'])
  w.shaft(-2.7, 1.9, -0.8, 1.1, 4.6, 0.95, Math.PI / 2); w.shaft(-2.7, 1.9, 1.7, 1.1, 4.6, 0.95, Math.PI / 2)
  return { g: w.finish(), light: { lamps: [[0, 0.75, -3.3, 3.2], [-0.95, 1.8, -3.6, 0.6], [0.95, 1.8, -3.6, 0.6]], win: [-3.8, 2.3, 0.4], winCol: [1.5, 1.42, 1.15], amb: [0.36, 0.345, 0.32] }, cam: { pos: [0, 1.75, 3.7], look: [0, 1.85, -3], pan: 0.62 },
    spots: { shades: { at: [-2.32, 2.2, -3.9], from: [-1.9, 2.0, -1.6] }, portrait: { at: [0, 2.6, -3.9], from: [0, 2.1, -1.2] }, piano: { at: [3.1, 1.15, -0.95], from: [1.2, 1.6, 0.6] }, view: { at: [-4.3, 1.9, -0.8], from: [-1.6, 1.7, 0.2] } } }
}

function study() {
  const w = new Workshop(45); w.walls({ w: 7.6, d: 7, h: 4.1, wall: '#58685a', dado: '#6a4630', trim: '#7d5336', floor: 'boards', ceil: '#d8ccb0', gilt: true, panel: false })
  bays(-3.7, -1.45, w.back, w.r, 3.6); bays(1.45, 3.7, w.back, w.r, 3.6); bays(-3.3, 0.6, w.right, w.r, 3.6)
  w.window('back', 0, 0.75, 1.5, 2.9, { src: outlook('night'), curtain: '#6d3f3c' }); w.hearth('left', -0.9, { w: 1.9, h: 1.3, stone: '#d9cdb4' }); w.picture('left', -0.9, 2.55, 1.5, 1.07, 'images/paintings/turner-shipwreck.webp'); w.candle(-3.5, 1.38, -1.6); w.candle(-3.5, 1.38, -0.2); w.picture('left', 1.5, 2.1, 0.5, 0.62, 'images/portraits/georgiana.webp', { oval: true })
  // the desk
  const D = '#6b3f28'; w.box(0.2, 0.78, -0.7, 2.1, 0.06, 1.05, '#7d4d32').box(0.2, 0.812, -0.7, 1.8, 0.006, 0.8, '#4f6350'); for (const s of [-1, 1]) { w.box(0.2 + s * 0.74, 0.39, -0.7, 0.54, 0.76, 0.92, D); for (const y of [0.2, 0.42, 0.62]) { const m = w.moving(0.2 + s * 0.74, y, -0.235, 0, (q) => q.box(0, 0, 0, 0.46, 0.17, 0.02, '#80502f').ball(0, 0, 0.022, 0.018, '#d8b565').box(0, -0.06, -0.2, 0.42, 0.01, 0.38, '#a5764f').box(-0.21, -0.01, -0.2, 0.012, 0.11, 0.38, '#8d5f3d').box(0.21, -0.01, -0.2, 0.012, 0.11, 0.38, '#8d5f3d').box(0.04, -0.045, -0.16, 0.24, 0.012, 0.2, '#f3e8cd', 0.95)); w.touch.push({ kind: 'drawer', mesh: m, rest: -0.235, box: [0.2 + s * 0.74, y, -0.2, 0.24, 0.095, 0.12], open: 0, want: 0 }) } } { const m = w.moving(0.2, 0.68, -0.28, 0, (q) => q.box(0, 0, 0, 0.9, 0.13, 0.05, '#80502f').ball(0, 0, 0.03, 0.018, '#d8b565').box(0, -0.05, -0.2, 0.84, 0.01, 0.36, '#a5764f').box(0.05, -0.035, -0.15, 0.3, 0.02, 0.22, '#f3e8cd').box(-0.2, -0.033, -0.14, 0.22, 0.02, 0.2, '#efe2c2')); w.touch.push({ kind: 'secret', visit: 'drawer', mesh: m, rest: -0.28, box: [0.2, 0.68, -0.25, 0.45, 0.07, 0.1], open: 0, want: 0 }) } w.pool(0.2, -0.7, 3.2, 2.2)
  w.candle(1.02, 0.815, -0.95, 0.34); w.candle(-0.66, 0.815, -1.0, 0.28); w.box(0.12, 0.821, -0.55, 0.26, 0.004, 0.34, '#f6ecd2').box(0.36, 0.825, -0.5, 0.25, 0.004, 0.33, '#f1e5c6').box(-0.35, 0.85, -0.6, 0.24, 0.07, 0.32, '#5a3346').box(-0.34, 0.905, -0.6, 0.22, 0.05, 0.29, '#8a6a3c'); w.limb([0.76, 0.815, -0.62], [0.76, 0.88, -0.62], 0.035, 0.03, '#2f2a35').limb([0.76, 0.87, -0.62], [0.88, 1.12, -0.7], 0.004, 0.012, '#f4efe4')
  w.chair(0.2, -1.75, 0, '#6d3f3c'); w.sofa(-2.2, 1.2, 1.1, 1.5, '#6d3f3c'); w.limb([2.35, 0, 0.9], [2.35, 0.62, 0.9], 0.2, 0.05, '#6b4029'); { const m = w.moving(2.35, 0.95, 0.9, 0, (q) => { q.ball(0, 0, 0, 0.31, '#8ba3a0'); for (let i = 0; i < 11; i++) { const a = i * 2.4, b = (i / 10 - 0.5) * 1.9; q.ball(Math.cos(a) * Math.cos(b) * 0.25, Math.sin(b) * 0.25, Math.sin(a) * Math.cos(b) * 0.25, 0.085, i % 2 ? '#c8b27c' : '#b09a6a') } }); w.touch.push({ kind: 'globe', mesh: m, spin: 0, box: [2.35, 0.95, 0.9, 0.34, 0.34, 0.34] }) } w.geo(new THREE.TorusGeometry(0.36, 0.014, 8, 40).rotateY(0.6).translate(2.35, 0.95, 0.9), '#d8b565'); w.pool(2.35, 0.9, 1.1, 1.1)
  w.rug(0, 0.2, 2.5, 1.7, ['#6b3d3c', '#a98a62', '#3f5146', '#c9ab6c'])
  return { g: w.finish(), light: { lamps: [[-3.3, 0.7, -0.9, 4.2], [1.02, 1.3, -0.85, 1.4], [-0.66, 1.25, -0.9, 1.2], [0, 3.4, 1.5, 1.2]], win: [0, 2.4, -3], winCol: [0.34, 0.42, 0.62], amb: [0.2, 0.18, 0.18] }, cam: { pos: [0, 1.75, 3.2], look: [0, 1.35, -2], pan: 0.6 },
    spots: { letter: { at: [0.2, 0.86, -0.55], from: [0.15, 1.6, 0.75] }, drawer: { at: [0.2, 0.68, -0.22], from: [0.3, 1.05, 0.95] }, shelves: { at: [2.5, 2.1, -3.1], from: [1.3, 1.9, -0.6] }, globe: { at: [2.35, 1.0, 0.95], from: [1.3, 1.5, 2.3] } } }
}

function beams(w, W, D, h) { for (let i = 0; i < 4; i++) w.box(0, h - 0.1, -D / 2 + (i + 0.5) * (D / 4), W, 0.16, 0.17, '#6a4c38'); w.box(0, h - 0.16, 0, 0.2, 0.2, D, '#5d4231') }

function parlour() {
  const w = new Workshop(57); w.walls({ w: 6.6, d: 6, h: 2.95, wall: '#ddd6ce', dado: '#c9c6bd', trim: '#eee8dc', dadoH: 0.8, floor: 'boards', ceil: '#e8e2d6', gilt: false, panel: false }); beams(w, 6.6, 6, 2.95)
  w.window('back', -0.5, 0.85, 1.5, 1.55, { src: 'images/sense/03.webp', arch: false, curtain: '#b7a3bd', nx: 4, crop: [0.1, 0.22, 0.8, 0.42] }); w.flowers(-0.95, 0.88, -2.82, 0.5, 9); w.flowers(0.05, 0.88, -2.82, 0.42, 7)
  w.hearth('right', -0.8, { w: 1.55, h: 1.1, stone: '#b6aba0' }); w.candle(3.02, 1.18, -1.35, 0.2); w.flowers(3.0, 1.18, -0.35, 0.5, 8); w.picture('right', -0.8, 1.85, 0.95, 0.68, 'images/paintings/lavender-evening.webp', { bar: 0.05 })
  const P = (n) => `images/portraits/${n}.webp`
  ;[[1.05, 2.0, 'elinor'], [1.62, 2.0, 'marianne'], [2.19, 2.0, 'margaret'], [1.05, 1.28, 'edward'], [1.62, 1.28, 'willoughby'], [2.19, 1.28, 'brandon']].forEach(([a, y, n]) => w.picture('back', a, y, 0.4, 0.5, P(n), { oval: true }))
  w.piano(-2.65, -0.7, Math.PI / 2, '#8a5a3c'); [[-1.6, 1.95, 'images/sense/10.webp', 0.36, 0.48], [-1.1, 1.75, 'images/sense/03.webp', 0.3, 0.4], [-0.62, 2.0, 'images/paintings/lily-pond.webp', 0.5, 0.36], [0.0, 1.8, 'images/sense/01.webp', 0.33, 0.44]].forEach(([a, y, s, W, H]) => w.picture('left', a, y, W, H, s, { gilt: '#f2ead8', bar: 0.035 }))
  w.round(0.1, -0.55, 0.52, 0.7, '#7a4b30', '#f1eadb'); w.flowers(0.1, 0.72, -0.72, 0.6, 9); for (const [x, z] of [[-0.18, -0.35], [0.36, -0.38]]) w.limb([x, 0.725, z], [x, 0.735, z], 0.07, 0.075, '#f7f3ea').limb([x, 0.735, z], [x, 0.785, z], 0.025, 0.042, '#f2e9e6'); w.ball(0.1, 0.79, -0.22, 0.068, '#e4d3d6', 0.85).limb([0.16, 0.79, -0.22], [0.23, 0.83, -0.2], 0.014, 0.009, '#e4d3d6').ball(0.1, 0.856, -0.22, 0.014, '#b98aa0')
  w.chair(-0.75, -0.75, 1.2, '#b7a3bd'); w.chair(0.98, -0.75, -1.2, '#a9b5a0'); w.sofa(1.7, 1.0, -1.1, 1.5, '#a9b5a0'); w.rug(0, -0.2, 2.1, 1.5, ['#9a8fa8', '#d8c6c4', '#8a9a80', '#e2d6bd']); w.shaft(-0.5, 1.35, -1.7, 1.2, 3, 1.0)
  // a row of pots by the door, one of them not quite straight
  for (const [x, c] of [[-2.9, '#a9674a'], [-2.55, '#b4745a'], [-2.2, '#9c5f46']]) { w.limb([x, 0, -2.6], [x, 0.22, -2.6], 0.08, 0.12, c); w.flowers(x, 0.2, -2.6, 0.7, 6, false) }
  return { g: w.finish(), light: { lamps: [[2.9, 0.6, -0.8, 2.4], [3.0, 1.5, -1.35, 0.4]], win: [-0.5, 1.7, -2.4], winCol: [1.25, 1.18, 1.1], amb: [0.45, 0.43, 0.45] }, cam: { pos: [0, 1.6, 2.75], look: [0, 1.3, -2], pan: 0.6 },
    spots: { piano: { at: [-2.5, 1.0, -0.7], from: [-0.9, 1.5, 0.4] }, drawings: { at: [-3.2, 1.9, -0.9], from: [-1.35, 1.75, -0.2] }, shades: { at: [1.62, 1.65, -2.9], from: [1.35, 1.65, -0.9] }, tea: { at: [0.1, 0.85, -0.35], from: [0.1, 1.35, 0.95] }, pots: { at: [-2.55, 0.3, -2.5], from: [-1.7, 1.1, -0.9] } } }
}

function elinor() {
  const w = new Workshop(69); w.walls({ w: 5.4, d: 5.2, h: 2.75, wall: '#b4b8c0', dado: '#bdbcc0', trim: '#e6e1dc', dadoH: 0.75, floor: 'boards', ceil: '#dcd8d6', gilt: false, panel: false }); beams(w, 5.4, 5.2, 2.75)
  w.window('back', 0, 0.95, 1.55, 1.4, { src: outlook('rain'), arch: false, curtain: '#8f86a8', nx: 4 }); bays(1.5, 2.6, w.back, w.r, 2.3); bays(-2.2, -0.2, w.right, w.r, 2.3)
  w.table(0, -1.85, 1.9, 0.8, 0.76, '#8a5a3c'); w.candle(-0.8, 0.785, -1.95, 0.28); w.candle(2.1, 0.6, 0.9, 0.22); w.round(2.1, 0.9, 0.26, 0.58)
  // drawing board, paints, brushes, and a box with a lock
  const board = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.38), new THREE.MeshBasicMaterial({ map: load('images/sense/10.webp'), color: 0xcfcad2 })); board.material.map.repeat.set(1, 0.57); board.material.map.offset.set(0, 0.2); board.position.set(-0.12, 0.935, -1.79); board.rotation.x = -0.85; w.group.add(board)
  w.turned(-0.12, -1.8, 0, (q) => { q.geo(new THREE.BoxGeometry(0.58, 0.46, 0.02).rotateX(-0.85).translate(0, 0.918, 0), '#b08d62') }); for (let i = 0; i < 6; i++) w.limb([0.32 + (i % 3) * 0.07, 0.785, -1.72 + (i > 2 ? 0.08 : 0)], [0.32 + (i % 3) * 0.07, 0.8, -1.72 + (i > 2 ? 0.08 : 0)], 0.026, 0.026, ['#8f82b8', '#c98a98', '#7f9560', '#d8bd72', '#6a86a8', '#a8674e'][i]); w.limb([-0.5, 0.785, -1.65], [-0.5, 0.87, -1.65], 0.035, 0.04, '#dfe3e2'); for (const d of [-0.03, 0, 0.035]) w.limb([-0.5, 0.82, -1.65], [-0.5 + d, 1.02, -1.67 + d * 0.4], 0.005, 0.004, '#a07a54')
  w.box(0.72, 0.85, -1.9, 0.36, 0.14, 0.24, '#6b3f28').box(0.72, 0.925, -1.9, 0.37, 0.02, 0.25, '#80502f').box(0.72, 0.87, -1.775, 0.05, 0.05, 0.012, '#d8b565')
  w.chair(-1.35, -1.15, 2.5, '#8f86a8'); w.sofa(-1.9, 0.3, 1.35, 1.45, '#a39ab4'); w.picture('left', 0.2, 1.75, 0.75, 1.0, 'images/sense/05.webp', { bar: 0.05 }); w.picture('back', -1.75, 1.7, 0.42, 0.52, 'images/portraits/edward.webp', { oval: true }); w.flowers(2.12, 0.6, 0.78, 0.5, 8); w.rug(0, -0.1, 1.8, 1.25, ['#857c9c', '#cbbfca', '#7f8f80', '#dcd0bd']); w.box(0.3, 0.79, -1.55, 0.12, 0.012, 0.09, '#f3ead6').geo(new THREE.TorusGeometry(0.02, 0.005, 8, 24).rotateX(1.2).translate(0.3, 0.81, -1.55), '#e0bd66')
  return { g: w.finish(), light: { lamps: [[-0.8, 1.2, -1.85, 1.3], [2.1, 0.95, 0.85, 0.9]], win: [0, 1.7, -2], winCol: [0.86, 0.92, 1.02], amb: [0.31, 0.31, 0.35] }, cam: { pos: [0, 1.55, 2.35], look: [0, 1.2, -2], pan: 0.6 },
    spots: { drawing: { at: [-0.2, 1.12, -1.75], from: [-0.15, 1.45, -0.75] }, ring: { at: [0.3, 0.8, -1.5], from: [0.36, 1.2, -0.9] }, box: { at: [0.78, 1.02, -1.8], from: [0.75, 1.25, -0.95] }, books: { at: [2.05, 1.6, -2.4], from: [1.1, 1.55, -0.5] } } }
}

function meadow() {
  const S = new Strokes(), r = R(101), rr = (a, b) => a + (b - a) * r(), g = new THREE.Group(), pk = (a) => a[(r() * a.length) | 0], gs = () => (r() + r() + r() - 1.5) / 1.5
  const H = (x, z) => 0.9 * Math.sin(x * 0.07 + 1) + 0.5 * Math.sin(z * 0.11) + Math.max(0, -z - 14) * 0.17 * (0.65 + 0.35 * Math.sin(x * 0.05 + 0.8)) + noise2(x * 0.3, z * 0.3) * 0.25 - 0.9
  const GR = ['#4a5f4a', '#5f7a55', '#7f9560', '#a3b274', '#c6c98c', '#6c7a78'].map(hex), FL = ['#a597cc', '#c3b3dd', '#d79fb4', '#efd3d8', '#f7eee0', '#8f86bd', '#e9d58f', '#c9798f'].map(hex)
  const base = new THREE.PlaneGeometry(150, 110, 120, 90).rotateX(-Math.PI / 2).translate(0, 0, -40), bp = base.attributes.position, bc = new Float32Array(bp.count * 3); for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), z = bp.getZ(i); bp.setY(i, H(x, z) - 0.04); bc.set(noise2(x * 0.15, z * 0.2) > 0.5 ? GR[2] : GR[1], i * 3) } base.setAttribute('color', new THREE.BufferAttribute(bc, 3)); base.computeVertexNormals(); g.add(new THREE.Mesh(base, paintedMaterial({ from: 0 })))
  const o = { from: 0 }
  for (let i = 0; i < 13000; i++) { const n = r() ** 1.7, z = 8 - n * 62, x = gs() * (8 + n * 46), k = 0.5 + n * 2.6; S.add(x, H(x, z) + 0.03 + r() * 0.04, z, k * rr(0.6, 1.5), k * rr(0.2, 0.4), gs() * 0.5, pk(GR), { ...o, kind: 1, mark: pk([0, 0, 1]) }) }
  for (let i = 0; i < 12000; i++) { const z = 7 - r() ** 1.4 * 26, x = gs() * 17, p = Math.abs(x - 1.2 * Math.sin(z * 0.2)) < 0.75, y = H(x, z); if (p) continue; S.add(x, y + 0.2, z, rr(0.35, 0.85), rr(0.03, 0.07), 1.57 + gs() * 0.45, pk(GR), { ...o, mark: 3, sway: 0.05 }) }
  for (let i = 0; i < 9000; i++) { const z = 7 - r() ** 1.3 * 40, x = gs() * 26; if (Math.abs(x - 1.2 * Math.sin(z * 0.2)) < 0.8) continue; const d = noise2(x * 0.28 + 4, z * 0.28); if (d < 0.38) continue; const c = FL[((d * 14 + r() * 2.2) | 0) % 8], s = rr(0.09, 0.17); S.add(x, H(x, z) + rr(0.25, 0.75), z, s, s * 0.8, r() * 3, c, { ...o, mark: pk([1, 2]), sway: 0.06 }) }
  for (let i = 0; i < 1500; i++) { const z = 7 - r() * 45, x = 1.2 * Math.sin(z * 0.2) + gs() * 0.75; S.add(x, H(x, z) + 0.06, z, rr(0.4, 0.8), rr(0.18, 0.3), gs() * 0.4, pk(['#d9cba9', '#e8dcc0', '#bfb2b4', '#cbb994'].map(hex)), { ...o, kind: 1, mark: 1 }) }
  // willow on the left, oaks on the far hill, hills beyond
  const wx = -5.2, wz = -5, wy = H(wx, wz); for (let i = 0; i < 210; i++) { const a = r() * 6.28, q = rr(0.4, 1) ** 0.6 * 3.5, top = wy + 6.6 - q * 0.3, L = rr(2.8, 5.6), f = Math.cos(a - 0.6); for (let k = 0; k < L; k += 0.5) S.add(wx + Math.cos(a) * (q + k * 0.07), top - k, wz + Math.sin(a) * (q + k * 0.07), rr(0.6, 1), rr(0.08, 0.17), 1.57 + gs() * 0.16, pk(f > 0.1 ? ['#a9b97a', '#c6cf92', '#8fa468', '#dcdba6'].map(hex) : ['#56705a', '#6d8660', '#5c6f7c', '#8fa468'].map(hex)), { ...o, mark: pk([0, 3]), sway: 0.06 + k * 0.03 }) }
  const oak = (x, z, s) => { const y = H(x, z); for (let i = 0; i < 260; i++) { const a = r() * 6.28, u = rr(-1, 1), k = Math.sqrt(1 - u * u), l = Math.cos(a - 0.6) * k * 0.5 + u * 0.5 + gs() * 0.3; S.add(x + Math.cos(a) * k * 2.6 * s, y + (3.4 + u * 1.9) * s, z + Math.sin(a) * k * 2.2 * s, rr(0.6, 1.2) * s, rr(0.3, 0.55) * s, gs(), l > 0.25 ? pk(GR.slice(3, 5)) : l > -0.2 ? GR[2] : pk([GR[0], GR[5]]), { ...o, mark: 1, sway: 0.05 }) } return limb([x, y - 0.2, z], [x, y + 2.4 * s, z], 0.32 * s, 0.2 * s, '#6d6258') }
  const solid = [limb([wx, wy - 0.2, wz], [wx + 0.3, wy + 4.6, wz], 0.36, 0.2, '#6d6258'), oak(11, -17, 1.3), oak(-17, -26, 1.6), oak(19, -33, 1.8), oak(4, -44, 1.5), oak(7, -45.5, 1.7)]
  for (let k = 0; k < 3; k++) for (let i = 0; i < 520; i++) { const x = rr(-95, 95), top = 10 - k * 2.4 + 8 * noise2(x * 0.02 + k * 5, k), y = r() * top; S.add(x, y, -100 + k * 13, rr(4, 9), rr(1.3, 2.6), gs() * 0.3, pk(['#93a2b0', '#a6afb8', '#b0abc2', '#9fb0a6'].map(hex)), o) }
  // the cottage, down in the valley
  const cx = -8.5, cz = -27, cy = H(cx, cz) - 0.1; solid.push(box(cx, cy + 1.1, cz, 5, 2.3, 2.6, '#efe6d2'), box(cx, cy + 2.6, cz + 0.65, 5.4, 0.16, 1.9, '#8d7468'), box(cx, cy + 2.95, cz, 5.2, 0.7, 1.4, '#8d7468'), box(cx - 1.9, cy + 3.5, cz, 0.45, 1.3, 0.5, '#b08d7a'), box(cx + 1.9, cy + 3.5, cz, 0.45, 1.3, 0.5, '#b08d7a'), box(cx, cy + 0.7, cz + 1.33, 0.6, 1.4, 0.06, '#6d7a86')); for (const a of [-1.8, -0.9, 0.9, 1.8]) for (const b of [0.8, 1.75]) solid.push(box(cx + a, cy + b, cz + 1.33, 0.5, 0.55, 0.06, '#76889a'))
  // things left in the grass: a book, a straw hat, a shawl
  const bx = 1.5, bz = 2.5, by = H(bx, bz) + 0.12; solid.push(box(bx, by, bz, 0.34, 0.05, 0.26, '#75505a'), box(bx - 0.08, by + 0.045, bz, 0.17, 0.02, 0.24, '#f6eed9', 0.12), box(bx + 0.08, by + 0.045, bz, 0.17, 0.02, 0.24, '#f3e9d0', -0.12)); const tint = (geo, c) => { const q = geo.toNonIndexed(); q.deleteAttribute('uv'); q.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: q.attributes.position.count }, () => hex(c)).flat(), 3)); return q }
  solid.push(tint(new THREE.CylinderGeometry(0.27, 0.28, 0.02, 28).translate(bx + 0.62, by, bz - 0.25), '#d9bd84'), tint(new THREE.CylinderGeometry(0.12, 0.14, 0.12, 22).translate(bx + 0.62, by + 0.06, bz - 0.25), '#e3ca94'), tint(new THREE.CylinderGeometry(0.143, 0.146, 0.035, 22).translate(bx + 0.62, by + 0.03, bz - 0.25), '#8f86b4'))
  g.add(new THREE.Mesh(mergeGeometries(solid), paintedMaterial({ from: 0, grain: 1.2 }))); const sky = makeSky(); g.add(sky, S.mesh(), makeFireflies([-11, 11], [0.2, 2.6], [-22, 6], 90))
  return { g, sky, outdoors: true, land: { ground: H, blocked: (x, z) => Math.abs(x) > 30 || z > 9 || z < -46 || Math.hypot(x - wx, z - wz) < 0.8 || (Math.abs(x - cx) < 3.1 && Math.abs(z - cz) < 2) }, moon: [0.22, 0.33], mood: [0, 0, 0.42], light: {}, cam: { pos: [0.6, 1.5, 6.6], look: [0, 1.9, -8], pan: 2.2 },
    spots: { hill: { at: [4.6, H(5.5, -44) + 3.2, -44], from: [1.1, 2.1, 0.5] }, willow: { at: [-4.6, 2.7, -3.4], from: [-1.6, 1.9, 2.2] }, poems: { at: [1.6, by + 0.3, 2.5], from: [1.1, 1.3, 4.4] }, cottage: { at: [cx, cy + 2.6, cz + 1.4], from: [-1.6, 2.4, -3] } } }
}

function gallery() {
  const N = paintings.length, per = Math.ceil((N - 1) / 2), D = per * 3.1 + 4.2, w = new Workshop(83); w.walls({ w: 7.6, d: D, h: 4.9, wall: '#efe6d1', dado: '#e4d8bd', trim: '#f8f1e2', dadoH: 0.9, floor: 'boards', panel: false, ceil: '#f4eddc' })
  const spots = {}, Z = D / 2
  paintings.forEach((p, i) => {
    const last = i === N - 1, side = last ? 'back' : i % 2 ? 'right' : 'left', a = last ? 0 : -Z + 2.6 + (per - 1 - (i >> 1)) * 3.1 + 0.4, ar = p.w / p.h, W = last ? 2.2 : Math.min(2.0, 1.65 * ar), H = W / ar, y = 2.35
    w.picture(side, a, y, W, H, p.src, { bar: 0.15 }); w[side](a, y - H / 2 - 0.42, 0.04, 0.62, 0.15, 0.03, '#d8b565'); w[side](a, y + H / 2 + 0.36, 0.14, W * 0.6, 0.045, 0.06, '#c9a352')
    const back = Math.max(W / 1.15, H / 0.9) + 1.5, X = 3.8
    spots[i] = last ? { wide: true, at: [0, y, -Z], from: [0, 2.05, -Z + back + 0.6] } : { wide: true, at: [side === 'left' ? -X : X, y, a], from: [side === 'left' ? -X + back : X - back, 2.05, a + 0.12] }
  })
  for (let i = 0; i < per; i++) { const z = -Z + 2.6 + i * 3.1 + 0.4 + 1.55; if (z < Z - 0.8) for (const s of ['left', 'right']) w.window(s, z, 1.0, 0.82, 3.2, { src: 'images/paintings/lily-pond.webp', nx: 2, crop: s === 'left' ? [0.05, 0.1, 0.28, 0.85] : [0.6, 0.1, 0.28, 0.85] }) }
  for (let i = 0; i < per; i++) { const z = -Z + 2.6 + i * 3.1 + 1.95; w.shaft(-2.2, 1.9, z, 0.7, 4.4, 0.9, Math.PI / 2) }
  for (const s of [-1, 1]) { w.limb([s * 2.4, 0, -Z + 1], [s * 2.4, 1.0, -Z + 1], 0.2, 0.17, '#ded2b8').box(s * 2.4, 1.02, -Z + 1, 0.46, 0.06, 0.46, '#f0e7d2'); w.flowers(s * 2.4, 1.05, -Z + 1, 1.7, 26) }
  for (let z = -Z + 4.2; z < Z - 2.5; z += 4.6) { w.box(0, 0.42, z, 0.62, 0.12, 1.7, '#8e9f86').box(0, 0.33, z, 0.56, 0.08, 1.6, '#8a5a3a'); for (const a of [-1, 1]) for (const b of [-1, 1]) w.limb([a * 0.24, 0.3, z + b * 0.72], [a * 0.25, 0, z + b * 0.74], 0.03, 0.018, '#6b4029'); w.pool(0, z, 1.4, 2.4) }
  w.box(0, 0.012, 0, 1.7, 0.012, D - 1.6, '#8c5a5c').box(0, 0.016, 0, 1.5, 0.012, D - 1.8, '#a5716d')
  return { g: w.finish(), light: { lamps: [[0, 3.0, -Z * 0.55, 2.6], [0, 3.0, Z * 0.25, 2.2]], win: [0, 2.6, 0], winCol: [1.1, 1.08, 0.98], amb: [0.6, 0.585, 0.54] }, cam: { pos: [0, 1.95, Z - 0.7], look: [0, 1.95, -Z], pan: 0.9 }, spots }
}

// On foot indoors: stay inside the walls and walk round the furniture
const indoors = (kit) => { const [w, d] = kit.dim, things = (kit.pools || []).filter((p) => p[1] < 0.1); return { ground: () => 0, blocked: (x, z) => Math.abs(x) > w / 2 - 0.55 || Math.abs(z) > d / 2 - 0.55 || things.some(([a, , b, p, q]) => ((x - a) / (p * 0.34)) ** 2 + ((z - b) / (q * 0.36)) ** 2 < 1) } }
const builders = { ballroom, pictures, study, parlour, elinor, meadow, lane, willows, gallery }, built = {}
export const getRoom = (id) => (built[id] ??= furnish(builders[id]()))
function furnish(r) {
  const kit = r.g.userData.kit; r.touch = kit?.touch || r.touch || []; r.day = (r.light?.winCol?.[0] || 0) > 0.8; r.land ??= kit && indoors(kit); r.kit = kit
  if (kit?.fire) { // which flames feed which lamp
    r.lit = kit.flames.map(() => 1); r.want = kit.flames.map(() => 1); r.size = kit.flames.map((f) => f[3])
    r.feeds = (r.light.lamps || []).map(([x, y, z]) => kit.flames.map((f, i) => (Math.hypot(f[0] - x, (f[1] - y) * 0.7, f[2] - z) < 1.5 ? i : -1)).filter((i) => i >= 0))
  }
  return r
}
