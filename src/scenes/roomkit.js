// Joinery shared by every indoor scene: candlelight, painted wood, shelves, windows, frames and furniture.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { U, GLSL, hex } from '../garden/paint'
import { Strokes } from '../garden/strokes'
import { limb } from '../garden/buildings'
import { asset } from '../components/covers'
import { walk } from '../walk'

export const R = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
const v3 = (a) => new THREE.Vector3(...a)
export const LU = { uDim: { value: 1 }, uLamp: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, uPow: { value: [0, 0, 0, 0] }, uWin: { value: new THREE.Vector3() }, uWinCol: { value: new THREE.Vector3() }, uAmb: { value: new THREE.Vector3() }, uGlint: { value: new THREE.Vector2() }, uOpen: { value: 1 } }
// Up to four lamps [x, y, z, strength], one window, and the light that is everywhere
export function setLight({ lamps = [], win = [0, 2.5, -3.6], winCol = [0.8, 0.88, 0.86], amb = [0.27, 0.235, 0.235] }) {
  for (let i = 0; i < 4; i++) { const l = lamps[i]; LU.uLamp.value[i].set(...(l ? l.slice(0, 3) : [0, -50, 0])); LU.uPow.value[i] = l ? l[3] : 0 }
  LU.uWin.value.copy(v3(win)); LU.uWinCol.value.copy(v3(winCol)); LU.uAmb.value.copy(v3(amb))
}

export const LIGHT = /* glsl */ `
uniform vec3 uLamp[4]; uniform float uPow[4]; uniform float uDim; uniform vec3 uWin,uWinCol,uAmb;
vec3 lit(vec3 p,vec3 n){
  vec3 s=uAmb;
  for(int i=0;i<4;i++){ vec3 d=uLamp[i]-p; float r=length(d); float k=uPow[i];
    float f=1.+.06*sin(uTime*(7.+float(i)*2.3))+.05*sin(uTime*(13.1+float(i)));
    s+=vec3(1.,.70,.40)*k*f*(.28+.72*max(dot(n,d/r),0.))/(1.+r*r*1.15); }
  vec3 w=uWin-p; float wl=length(w); s+=uWinCol*(.22+.78*max(dot(n,w/wl),0.))*3.4/(2.2+wl*wl);
  return s*uDim;
}`
export function roomMaterial(grain = 1) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, ...LU }, vertexColors: true, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vC,vW,vN; void main(){ vC=color; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: GLSL + LIGHT + /* glsl */ `varying vec3 vC,vW,vN;
      void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec2 q=abs(n.y)>.7?vW.xz:(abs(n.x)>.7?vW.zy:vW.xy); q*=${grain.toFixed(1)};
        float b=noise(q*2.+3.), st=noise(q.yx*vec2(3.,26.)+b*4.), st2=noise(q*vec2(5.,34.)+9.);
        float mx=max(vC.r,max(vC.g,vC.b)), wood=smoothstep(.30,.50,(mx-min(vC.r,min(vC.g,vC.b)))/(mx+.01)); // grain on timber, a soft brush on plaster
        float pl=noise(q*vec2(2.2,3.4)+b*2.)*.6+noise(q*vec2(7.,9.))*.4; vec3 c=vC*mix(.93+.12*pl,.80+.26*st+.16*st2,wood)*lit(vW,n); c=mix(c,c*vec3(1.04,.98,1.08),b-.5);
        c=c/(1.+.25*c)*1.18; gl_FragColor=vec4(c,1.); }`,
  })
}

// Fast box pile for thousands of shelf books
export class Pile {
  constructor() { this.p = []; this.n = []; this.c = [] }
  add(cx, cy, cz, w, h, d, col, shade = 1) {
    const x = w / 2, y = h / 2, z = d / 2
    const F = [[[-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z], [0, 0, 1]], [[x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z], [1, 0, 0]], [[-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z], [-1, 0, 0]], [[-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z], [0, 1, 0]], [[-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z], [0, -1, 0]]]
    for (const [a, b, c, e, n] of F) for (const v of [a, b, c, a, c, e]) { this.p.push(v[0] + cx, v[1] + cy, v[2] + cz); this.n.push(...n); this.c.push(col[0] * shade, col[1] * shade, col[2] * shade) }
  }
  geometry() { const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', this.p], ['normal', this.n], ['color', this.c]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)); return g }
}

const SPINES = ['#6b3a2e', '#7d4a34', '#4f5a3a', '#6d7248', '#394a52', '#5a3346', '#8a6a3c', '#a08a5c', '#43342c', '#75505a', '#8d7f9a', '#b9a883', '#4d5f58', '#92533f'].map(hex)
export const GOLD = hex('#d8b565'), OAK = hex('#6a442c'), OAK2 = hex('#7d5336'), DARK = hex('#2a1b15')

  // shelves along a wall: `put` maps (along, height, out) onto that wall
export const bays = (from, to, put, r, top = 4.3) => {
  const n = Math.round((to - from) / 1.12), bw = (to - from) / n
  for (let b = 0; b <= n; b++) put(from + b * bw, top / 2, 0.2, 0.09, top, 0.44, OAK2)
  for (let b = 0; b < n; b++) {
    const l = from + b * bw + 0.05, w = bw - 0.1
    put(l + w / 2, top / 2, 0.02, w, top, 0.04, DARK)
    for (let k = 0, y = 0.12; k < 11; k++) {
      const gap = k === 0 ? 0.62 : 0.37
      put(l + w / 2, y, 0.2, w, 0.035, 0.4, OAK)
      if (y + gap < top) for (let x = l + 0.012; x < l + w - 0.03;) {
        if (r() < 0.035) { x += 0.07 + r() * 0.12; continue }
        const t = 0.024 + r() * 0.042, h = Math.min(gap - 0.05, 0.2 + r() * 0.11 + (k === 0 ? 0.2 : 0)), d = 0.2 + r() * 0.07, c = SPINES[(r() * SPINES.length) | 0], o = 0.04 + d / 2 + r() * 0.03
        { put(x + t / 2, y + 0.018 + h / 2, o + 0.06, t * 0.94, h, d, c, 0.8 + r() * 0.45); if (r() < 0.6) for (const q of [0.17, 0.8]) put(x + t / 2, y + 0.018 + h * q, o + 0.06, t * 0.95, 0.008, d + 0.004, GOLD) }
        x += t
      }
      y += gap
    }
  }
  put((from + to) / 2, top + 0.1, 0.24, to - from + 0.16, 0.22, 0.56, OAK2); put((from + to) / 2, top + 0.02, 0.27, to - from + 0.1, 0.04, 0.6, GOLD)
}

const coverVertex = `varying vec2 v; varying vec3 vW,vN; void main(){ v=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`
export function coverMaterial(canvas, foil, plain) {
  const tx = (c) => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t }
  return new THREE.ShaderMaterial({
    uniforms: { ...U, ...LU, t: { value: tx(canvas) }, f: { value: tx(foil) }, uHot: { value: 0 }, uFace: { value: 0 } }, vertexShader: coverVertex,
    fragmentShader: GLSL + LIGHT + /* glsl */ `uniform sampler2D t,f; uniform float uHot,uFace; uniform vec2 uGlint; varying vec2 v; varying vec3 vW,vN;
      void main(){ vec3 n=normalize(vN), c=texture2D(t,v).rgb; float g=${plain ? '0.' : 'texture2D(f,v).a'};
        vec3 l=lit(vW,n)*1.5+.14*uDim; l=l/(1.+.28*l)*1.12; vec3 o=c*mix(l,vec3(1.),uFace);
        vec3 V=normalize(cameraPosition-vW), m=normalize(n+vec3(noise(v*90.)-.5,noise(v*90.+7.)-.5,0.)*.22); float s=0.;
        for(int i=0;i<2;i++){ vec3 H=normalize(normalize(uLamp[i]+vec3(uGlint.x*1.4,uGlint.y*.6+.5,1.3)-vW)+V); s+=pow(max(dot(m,H),0.),46.); }
        float sweep=exp(-pow((v.x+v.y*.55-fract(uTime*.16)*2.6+.4)*7.,2.));
        o+=g*vec3(1.,.83,.5)*(s*.9+sweep*(.28+.55*uHot))*mix(1.,.0,uFace); o+=vec3(1.,.88,.66)*uHot*.07*(1.-uFace);
        gl_FragColor=vec4(o,1.); }`,
  })
}

export function makeFlames(flames) {
  const flame = new THREE.ShaderMaterial({
    uniforms: { ...U, ...LU }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 a; varying vec2 v; varying float s; void main(){ v=position.xy; s=a.x*7.+a.z*13.; vec4 m=viewMatrix*vec4(a.xyz,1.); m.xy+=position.xy*a.w*2.4; gl_Position=projectionMatrix*m; }`,
    fragmentShader: GLSL + `uniform float uDim; varying vec2 v; varying float s; void main(){ vec2 p=v; p.x+=sin(uTime*6.+s+p.y*4.)*.05*(p.y+.5); float w=.17*smoothstep(-.42,-.2,p.y)*(1.-smoothstep(-.15,.62,p.y)); float c=smoothstep(w+.05,w-.08,abs(p.x)); float g=exp(-dot(v,v)*5.5)*(.34+.05*sin(uTime*11.+s)); g*=1.-smoothstep(.7,1.,length(v)); gl_FragColor=vec4((c*vec3(1.,.86,.55)+g*vec3(1.,.6,.25))*uDim,1.); }`,
  })
  const fg = new THREE.InstancedBufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); fg.setIndex([0, 1, 2, 0, 2, 3]); fg.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array(flames.flat()), 4)); fg.instanceCount = flames.length
  const fl = new THREE.Mesh(fg, flame); fl.frustumCulled = false
  fl.userData.a = fg.attributes.a
  return fl
}

// ---- a small workshop for furnishing rooms -------------------------------------------------
export class Workshop {
  constructor(seed) { this.P = new Pile(); this.x = []; this.flames = []; this.touch = []; this.shades = []; this.group = new THREE.Group(); this.r = R(seed); this.S = null }
  limb(...a) { this.x.push(limb(...a)); return this }
  box(x, y, z, w, h, d, c, s) { this.P.add(x, y, z, w, h, d, typeof c === 'string' ? hex(c) : c, s); return this }
  geo(g, c) { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const n = g.attributes.position.count, k = hex(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(k, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); this.x.push(g); return this }
  ball(x, y, z, r, c, sy = 1) { return this.geo(new THREE.SphereGeometry(r, 18, 12).scale(1, sy, 1).translate(x, y, z), c) }
  // `put(along, height, out, width, height, depth, colour)` for each wall
  walls({ w, d, h, wall, dado = '#e6dcc4', trim = '#f3ead4', dadoH = 0.95, floor = 'boards', ceil = '#e9e0cc', panel = true, gilt = true }) {
    this.dim = [w, d]; const X = w / 2, Z = d / 2, c = (k) => (typeof k === 'string' ? hex(k) : k)
    this.back = (a, y, o, W, H, D, k, s) => this.P.add(a, y, -Z + o, W, H, D, c(k), s); this.left = (a, y, o, W, H, D, k, s) => this.P.add(-X + o, y, a, D, H, W, c(k), s); this.right = (a, y, o, W, H, D, k, s) => this.P.add(X - o, y, a, D, H, W, c(k), s)
    for (const [put, L] of [[this.back, w], [this.left, d], [this.right, d]]) {
      put(0, h / 2, -0.03, L, h, 0.06, wall); put(0, dadoH / 2, 0.01, L, dadoH, 0.06, dado); put(0, dadoH, 0.05, L, 0.055, 0.1, trim); put(0, 0.09, 0.05, L, 0.18, 0.08, trim); put(0, h - 0.13, 0.1, L, 0.26, 0.24, trim); if (gilt) put(0, h - 0.29, 0.08, L, 0.035, 0.17, GOLD)
      if (panel) { const n = Math.round(L / 1.5), q = L / n; for (let i = 0; i < n; i++) { const m = -L / 2 + q * (i + 0.5), pw = q - 0.3; for (const [y, H] of [[dadoH * 0.54, dadoH * 0.5], [(dadoH + h - 0.35) / 2 + 0.03, h - dadoH - 0.75]]) { const t = gilt && H > 1 ? GOLD : trim; put(m, y + H / 2, 0.03, pw, 0.028, 0.035, t); put(m, y - H / 2, 0.03, pw, 0.028, 0.035, t); put(m - pw / 2, y, 0.03, 0.028, H, 0.035, t); put(m + pw / 2, y, 0.03, 0.028, H, 0.035, t) } } }
    }
    this.P.add(0, h + 0.05, 0, w, 0.1, d, c(ceil))
    if (floor === 'boards') for (let i = 0; i < w / 0.2; i++) for (let k = 0; k < d / 2.2 + 2; k++) this.P.add(-X + 0.1 + i * 0.2, -0.05, -Z - 1.4 + k * 2.2 + (i % 3) * 0.7, 0.196, 0.1, 2.19, [hex('#7a5136'), hex('#6b452d'), hex('#86593a')][(this.r() * 3) | 0], 0.85 + this.r() * 0.3)
    else for (let i = 0; i < w / 0.62; i++) for (let k = 0; k < d / 0.62; k++) this.P.add(-X + 0.31 + i * 0.62, -0.05, -Z + 0.31 + k * 0.62, 0.614, 0.1, 0.614, hex((i + k) % 2 ? floor[0] : floor[1]), 0.92 + this.r() * 0.14)
    return this
  }
  // which: 'back' | 'left' | 'right'
  hang(obj, which, a, y, out) { // place a thing flat on a wall
    const e = { back: this.back, left: this.left, right: this.right }, probe = new Pile(), keep = this.P; this.P = probe; e[which](a, y, out, 0.001, 0.001, 0.001, GOLD); this.P = keep
    obj.position.set(probe.p[0], y, probe.p[2]); obj.rotation.y = which === 'back' ? 0 : which === 'left' ? Math.PI / 2 : -Math.PI / 2; this.group.add(obj); return obj
  }
  window(which, a, y0, w, h, { src, arch = true, curtain, nx = 3, crop = [0, 0, 1, 1] }) {
    const put = this[which], s = new THREE.Shape(), rise = arch ? w / 2 : 0, H = h - rise
    s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, H); if (arch) s.absarc(0, H, w / 2, 0, Math.PI); else s.lineTo(-w / 2, H); s.closePath()
    const tex = typeof src === 'string' ? load(src) : new THREE.CanvasTexture(src)
    const m = new THREE.ShaderMaterial({ uniforms: { ...U, ...LU, t: { value: tex }, k: { value: new THREE.Vector4(...crop) } }, vertexShader: `varying vec2 v; uniform vec4 k; void main(){ vec2 q=vec2(position.x/${w.toFixed(3)}+.5,position.y/${h.toFixed(3)}); v=k.xy+q*k.zw; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: 'uniform sampler2D t; uniform float uDim; varying vec2 v; void main(){ gl_FragColor=vec4(texture2D(t,v).rgb*(.35+.65*uDim),1.); }' })
    const pane = this.hang(new THREE.Mesh(new THREE.ShapeGeometry(s, 20), m), which, a, y0, 0.045), F = '#f3ead6'
    for (let i = 0; i <= nx; i++) { const u = i / nx - 0.5, top = arch ? H + Math.sqrt(Math.max(0, (w / 2) ** 2 - (u * w) ** 2)) : h; put(a + u * w, y0 + top / 2, 0.07, i % nx ? 0.035 : 0.085, top, 0.05, F) }
    for (let y = 0; y <= H + 0.01; y += H / Math.round(H / 0.55)) put(a, y0 + y, 0.07, w, y ? 0.03 : 0.08, 0.05, F)
    if (!arch) put(a, y0 + h, 0.07, w + 0.12, 0.09, 0.06, F); else for (let i = 0; i < 64; i++) { const t = ((i + 0.5) / 64) * Math.PI; put(a + Math.cos(t) * (w / 2 + 0.03), y0 + H + Math.sin(t) * (w / 2 + 0.03), 0.07, 0.085, 0.085, 0.07, F) }
    put(a, y0 - 0.06, 0.12, w + 0.3, 0.06, 0.26, F)
    if (curtain) { const top = y0 + h + 0.2, keep = this.P, halves = []; for (const sg of [-1, 1]) { this.P = new Pile(); const put = this[which]; for (let i = 0; i < 8; i++) { const c = hex(curtain).map((q) => q * (i % 2 ? 1 : 0.84)), u = a + sg * (w / 2 - 0.04 + i * 0.055); put(u, (top + y0 + 0.9) / 2, 0.15 + (i % 2) * 0.03, 0.06, top - y0 - 0.9, 0.07, c); put(u + sg * (0.04 - i * 0.012), (y0 + 0.9 + 0.04) / 2, 0.15 + (i % 2) * 0.03, 0.06, y0 + 0.86, 0.07, c) } // each curtain is hung from its outer edge, so it can be drawn
      const edge = a + sg * (w / 2 + 0.4), m = new THREE.Mesh(this.P.geometry(), roomMaterial()), ax = which === 'back' ? 'x' : 'z'; m.geometry.translate(ax === 'x' ? -edge : 0, 0, ax === 'x' ? 0 : -edge); m.position[ax] = edge; Object.assign(m.userData, { ax, out: which === 'right' ? -1 : 1 }); this.group.add(m); halves.push(m) }
      this.P = keep; const at = pane.position, shade = { halves, shut: 0, want: 0, full: (w / 2 + 0.42) / 0.42 }; this.shades.push(shade); this.touch.push({ kind: 'curtain', shade, box: [at.x, y0 + h / 2, at.z, which === 'back' ? w / 2 + 0.4 : 0.35, h / 2 + 0.2, which === 'back' ? 0.35 : w / 2 + 0.4] }); put(a, top + 0.04, 0.2, w + 0.95, 0.24, 0.2, hex(curtain)); put(a, top + 0.18, 0.2, w + 1.02, 0.045, 0.24, GOLD) }
    return pane
  }
  picture(which, a, y, w, h, src, { oval = false, gilt = GOLD, bar = 0.08 } = {}) {
    const put = this[which]
    if (oval) { const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.1, 10, 48).scale(w / 2 + 0.02, h / 2 + 0.02, Math.max(w, h) * 0.35), roomMaterial(4)), n = ring.geometry.attributes.position.count; ring.geometry.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => GOLD).flat(), 3)); this.hang(ring, which, a, y, 0.035) }
    else { put(a, y, 0.03, w + bar * 2, h + bar * 2, 0.06, gilt); put(a, y, 0.045, w + bar * 0.9, h + bar * 0.9, 0.06, hex('#8a6a32')) }
    const g = oval ? new THREE.CircleGeometry(1, 48).scale(w / 2, h / 2, 1) : new THREE.PlaneGeometry(w, h), m = coverMaterial(document.createElement('canvas'), document.createElement('canvas'), true); m.uniforms.t.value = load(src)
    return this.hang(new THREE.Mesh(g, m), which, a, y, 0.08)
  }
  hearth(which, a, { w = 1.9, h = 1.35, stone = '#efe6d2' } = {}) {
    const p = this[which]; p(a, h / 2, 0.04, w, h, 0.08, stone); for (const s of [-1, 1]) p(a + s * (w / 2 - 0.16), h / 2, 0.16, 0.32, h, 0.3, stone); p(a, h - 0.14, 0.17, w, 0.28, 0.34, stone); p(a, h + 0.04, 0.22, w + 0.24, 0.08, 0.46, '#f8f0de'); p(a, (h - 0.28) / 2, 0.1, w - 0.64, h - 0.28, 0.06, '#17100e'); p(a, 0.03, 0.4, w + 0.2, 0.06, 0.8, '#cfc2a6')
    const at = this.hang(new THREE.Object3D(), which, a, 0, 0.3).position.clone(), dx = which === 'back' ? 1 : 0, dz = which === 'back' ? 0 : 1
    this.touch.push({ kind: 'fire', box: [at.x, 0.5, at.z, dx * (w / 2 - 0.3) + 0.2, 0.5, dz * (w / 2 - 0.3) + 0.2], flames: [0, 1, 2, 3, 4, 5, 6].map((i) => this.flames.length + i) })
    for (let i = 0; i < 7; i++) { const t = (i / 6 - 0.5) * (w - 0.95); this.flames.push([at.x + dx * t, 0.22 + this.r() * 0.14, at.z + dz * t, 0.26 + this.r() * 0.2]) }
    for (let i = 0; i < 3; i++) this.limb([at.x - dx * 0.4, 0.12 + i * 0.06, at.z - dz * 0.4], [at.x + dx * 0.4, 0.14 + i * 0.05, at.z + dz * 0.4], 0.05, 0.045, '#4a2c1e')
    return at
  }
  candle(x, y, z, h = 0.26) { this.touch.push({ kind: 'candle', box: [x, y + h * 0.62, z, 0.11, h * 0.62, 0.11], flames: [this.flames.length] }); this.limb([x, y, z], [x, y + 0.02, z], 0.07, 0.05, '#c9a352').limb([x, y + 0.02, z], [x, y + h * 0.55, z], 0.013, 0.018, '#d6b264').limb([x, y + h * 0.5, z], [x, y + h, z], 0.015, 0.014, '#f4ead2'); this.flames.push([x, y + h + 0.045, z, 0.085]) }
  chandelier(x, y, z, top, rad = 0.85, n = 10) {
    const first = this.flames.length
    this.limb([x, top, z], [x, y + 0.6, z], 0.016, 0.016, '#b08a48').limb([x, y + 0.6, z], [x, y - 0.1, z], 0.05, 0.11, '#c9a352').ball(x, y - 0.18, z, 0.1, '#e6cd8c')
    for (const [R0, N, up] of [[rad, n, 0], [rad * 0.55, Math.round(n * 0.6), 0.42]]) for (let i = 0; i < N; i++) { const a = (i / N) * 6.283, px = x + Math.cos(a) * R0, pz = z + Math.sin(a) * R0, b = y + up; this.limb([x, b - 0.04, z], [x + Math.cos(a) * R0 * 0.6, b - 0.14, z + Math.sin(a) * R0 * 0.6], 0.013, 0.013, '#c9a352').limb([x + Math.cos(a) * R0 * 0.6, b - 0.14, z + Math.sin(a) * R0 * 0.6], [px, b, pz], 0.013, 0.013, '#d6b264').limb([px, b, pz], [px, b + 0.17, pz], 0.017, 0.015, '#f4ead2').ball(x + Math.cos(a + 0.2) * R0 * 0.8, b - 0.2, z + Math.sin(a + 0.2) * R0 * 0.8, 0.022, '#f6efdc', 1.7); this.flames.push([px, b + 0.22, pz, 0.085]) }
    this.touch.push({ kind: 'lights', box: [x, y + 0.2, z, rad, 0.55, rad], flames: this.flames.slice(first).map((_, i) => first + i) })
  }
  // things that move by themselves: built in their own little workshop, then hinged at (x, y, z)
  moving(x, y, z, ry, build) { const w = new Workshop(9); build(w); const m = new THREE.Mesh(w.solid(), roomMaterial()); m.position.set(x, y, z); m.rotation.y = ry; this.group.add(m); return m }
  table(x, z, w, d, h = 0.74, c = '#7a4b30') { this.box(x, h, z, w, 0.05, d, c).box(x, h - 0.07, z, w - 0.14, 0.09, d - 0.14, c, 0.85); for (const a of [-1, 1]) for (const b of [-1, 1]) this.limb([x + a * (w / 2 - 0.1), h - 0.05, z + b * (d / 2 - 0.1)], [x + a * (w / 2 - 0.1), 0, z + b * (d / 2 - 0.1)], 0.034, 0.02, c); this.pool(x, z, w * 1.5, d * 1.8) }
  round(x, z, rad, h = 0.72, c = '#7a4b30', cloth) { this.geo(new THREE.CylinderGeometry(rad, rad, 0.04, 36).translate(x, h, z), cloth || c); if (cloth) this.geo(new THREE.CylinderGeometry(rad * 1.005, rad * 1.14, h * 0.5, 22, 1, true).translate(x, h * 0.75, z), cloth); this.limb([x, h, z], [x, 0.2, z], 0.05, 0.07, c); for (let i = 0; i < 3; i++) { const a = i * 2.09 + 0.5; this.limb([x, 0.22, z], [x + Math.cos(a) * rad * 0.75, 0.02, z + Math.sin(a) * rad * 0.75], 0.04, 0.025, c) } this.pool(x, z, rad * 3.2, rad * 3) }
  turned(x, z, ry, build) { const w = new Workshop(9); build(w); const g = w.solid(); g.rotateY(ry).translate(x, 0, z); this.x.push(g) }
  chair(x, z, ry, c = '#8f7a72') { this.turned(x, z, ry, (w) => { w.box(0, 0.46, 0, 0.54, 0.12, 0.5, c); for (const s of [-1, 1]) w.limb([s * 0.23, 0.42, 0.2], [s * 0.25, 0, 0.22], 0.026, 0.018, '#6b4029').limb([s * 0.23, 0.42, -0.2], [s * 0.25, 0, -0.27], 0.026, 0.018, '#6b4029').limb([s * 0.24, 0.5, -0.22], [s * 0.23, 1.02, -0.3], 0.024, 0.018, '#7d4f33'); w.box(0, 0.8, -0.265, 0.42, 0.42, 0.05, c).box(0, 1.03, -0.3, 0.5, 0.05, 0.05, '#7d4f33') }); this.pool(x, z, 1, 1) }
  sofa(x, z, ry, w = 1.9, c = '#a48a86') { this.turned(x, z, ry, (q) => { q.box(0, 0.36, 0, w, 0.2, 0.68, c).box(0, 0.5, 0.02, w - 0.2, 0.13, 0.6, c, 1.1).box(0, 0.78, -0.3, w, 0.56, 0.12, c, 0.95).box(0, 1.08, -0.3, w, 0.05, 0.14, '#8a5a3a'); for (const s of [-1, 1]) q.box(s * (w / 2 - 0.04), 0.62, 0.02, 0.12, 0.32, 0.62, c, 0.9).limb([s * (w / 2 - 0.1), 0.28, 0.26], [s * (w / 2 - 0.1), 0, 0.28], 0.035, 0.02, '#6b4029').limb([s * (w / 2 - 0.1), 0.28, -0.26], [s * (w / 2 - 0.1), 0, -0.28], 0.035, 0.02, '#6b4029') }); this.pool(x, z, w * 1.3, 1.5) }
  piano(x, z, ry, c = '#7a4a2e') { const ks = new THREE.Group(); ks.position.set(x, 0, z); ks.rotation.y = ry; this.group.add(ks); const keys = Array.from({ length: 22 }, (_, i) => { const m = this.moving(0, 0, 0, 0, (q) => q.box(0, 0, 0.075, 0.051, 0.05, 0.15, '#f7f0df')); m.position.set(-0.557 + i * 0.053, 0.83, 0.255); ks.add(m); return m }); this.touch.push({ kind: 'keys', inv: ks, keys, hit: [0, 0.84, 0.33, 0.6, 0.09, 0.12] }); this.turned(x, z, ry, (q) => { q.box(0, 0.78, 0, 1.62, 0.24, 0.6, c).box(0, 0.76, 0.33, 1.62, 0.08, 0.18, c, 0.85); for (let i = 0; i < 22; i++) if (i % 7 !== 2 && i % 7 !== 6) q.box(-0.57 + i * 0.053, 0.862, 0.3, 0.022, 0.02, 0.09, '#1d1719'); q.box(0, 0.91, -0.03, 1.62, 0.03, 0.54, '#8d5a39').box(0, 1.1, -0.08, 0.62, 0.34, 0.025, '#8d5a39').box(-0.1, 1.1, -0.06, 0.2, 0.27, 0.012, '#f6eed9').box(0.12, 1.1, -0.06, 0.2, 0.27, 0.012, '#f2e8d0').box(0, 0.72, 0.3, 1.6, 0.015, 0.02, GOLD); for (const a of [-1, 1]) for (const b of [-1, 1]) q.limb([a * 0.72, 0.68, b * 0.22], [a * 0.72, 0, b * 0.22], 0.045, 0.024, c); q.box(0, 0.46, 0.82, 0.62, 0.09, 0.32, '#8c5560'); for (const a of [-1, 1]) q.limb([a * 0.25, 0.42, 0.82], [a * 0.27, 0, 0.82], 0.03, 0.02, c) }); this.pool(x, z, 2.4, 1.8) }
  harp(x, z, ry) { const hs = new THREE.Group(); hs.position.set(x, 0, z); hs.rotation.y = ry; this.group.add(hs); const strings = Array.from({ length: 13 }, (_, i) => { const t = i / 12, xx = -0.28 + t * 0.66, q = new Workshop(9); q.limb([0, 0.18, 0], [0, 0.9 + 0.78 * Math.sin(t * 1.5), 0], 0.004, 0.004, '#fbf3df'); const m = new THREE.Mesh(q.solid(), roomMaterial()); m.position.x = xx; hs.add(m); return m }); this.touch.push({ kind: 'harp', inv: hs, strings, hit: [0.05, 0.95, 0, 0.36, 0.75, 0.16] }); this.turned(x, z, ry, (q) => { const A = [[-0.36, 0.2], [-0.33, 0.8], [-0.2, 1.3], [0.02, 1.62], [0.3, 1.72], [0.46, 1.6]]; q.limb([0.46, 0.15, 0], [0.46, 1.68, 0], 0.045, 0.04, '#d8b565').limb([-0.36, 0.2, 0], [0.5, 0.12, 0], 0.07, 0.07, '#c39a4a'); for (let i = 0; i < 5; i++) q.limb([...A[i], 0], [...A[i + 1], 0], 0.07, 0.065, '#e6c46c'); q.ball(0.46, 1.76, 0, 0.07, '#e6cd8c') }); this.pool(x, z, 1.3, 1) }
  rug(x, z, a, b, cols) { const g = new THREE.RingGeometry(0.01, 1, 64, 24).toNonIndexed().rotateX(-Math.PI / 2); g.deleteAttribute('uv'); const p = g.attributes.position, c = new Float32Array(p.count * 3), C = cols.map(hex); for (let i = 0; i < p.count; i += 3) { const X = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, Z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3, q = Math.hypot(X, Z), t = Math.atan2(Z, X), k = q > 0.94 ? C[3] : q > 0.86 ? C[2] : q > 0.82 ? C[3] : q > 0.58 ? (Math.sin(t * 16) * Math.sin(q * 50) > 0.15 ? C[1] : C[0]) : q > 0.54 ? C[3] : Math.cos(t * 6) * (1 - q) > 0.25 ? C[2] : C[0]; for (let j = 0; j < 3; j++) c.set(k, (i + j) * 3) } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.scale(a, 1, b).translate(x, 0.014, z); this.x.push(g) }
  flowers(x, y, z, s = 1, n = 18, pots = true) {
    this.S ??= new Strokes(); const r = this.r, G = ['#3c5540', '#58724e', '#7f9560', '#a9b77c'].map(hex), F = [['#b4566a', '#d98f9b', '#f2c9c6'], ['#d9b7b0', '#f0d9cc', '#fbf1e4'], ['#8f82b8', '#b7aad6', '#dcd3ea']].map((a) => a.map(hex))
    if (pots) this.limb([x, y, z], [x, y + 0.12 * s, z], 0.05 * s, 0.09 * s, '#e9e6dc').limb([x, y + 0.12 * s, z], [x, y + 0.24 * s, z], 0.09 * s, 0.05 * s, '#dfe3e2'); const b = y + (pots ? 0.32 * s : 0)
    for (let i = 0; i < n * 5; i++) { const a = r() * 6.28, q = r() ** 0.5; this.S.add(x + Math.cos(a) * q * 0.2 * s, b + (r() * 0.28 - 0.06) * s, z + Math.sin(a) * q * 0.15 * s, 0.13 * s, 0.05 * s, r() * 3, G[(r() * 4) | 0], { mark: 3, from: 0, sway: 0.002 }) }
    for (let i = 0; i < n; i++) { const a = r() * 6.28, q = r() ** 0.5, p = F[(r() * 3) | 0], px = x + Math.cos(a) * q * 0.2 * s, py = b + (0.1 + r() * 0.2) * s * (1.1 - q * 0.5), pz = z + 0.08 * s + Math.sin(a) * 0.08 * s, k = (0.07 + r() * 0.05) * s; p.forEach((c, j) => this.S.add(px + j * 0.006, py + j * 0.008, pz + j * 0.012, k * (1.1 - j * 0.3), k * (1 - j * 0.3), r() * 6, c, { mark: j ? 1 : 2, from: 0, sway: 0.002 })) }
  }
  pool(x, z, a, b, y = 0.02) { (this.pools ??= []).push([x, y, z, a, b]) }
  shaft(x, y, z, w, l, rx, ry = 0) {
    const m = new THREE.ShaderMaterial({ uniforms: { ...U, ...LU }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: GLSL + 'uniform float uDim,uOpen; varying vec2 v; void main(){ float a=uOpen*pow(sin(v.x*3.1416),1.5)*smoothstep(0.,.5,v.y)*(.8+.2*sin(uTime*.3)); gl_FragColor=vec4(vec3(1.,.93,.76)*a*.1*uDim,1.); }' })
    const q = new THREE.Mesh(new THREE.PlaneGeometry(w, l), m), h = new THREE.Group(); q.rotation.x = rx; h.position.set(x, y, z); h.rotation.y = ry; h.add(q); this.group.add(h)
  }
  solid() { return mergeGeometries([this.P.geometry(), ...this.x].filter((g) => g.attributes.position.count)) }
  finish() {
    this.group.userData.kit = this
    this.group.add(new THREE.Mesh(this.solid(), roomMaterial())); if (this.flames.length) this.group.add((this.fire = makeFlames(this.flames))); if (this.S) this.group.add(this.S.mesh())
    const sh = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; void main(){ gl_FragColor=vec4(.06,.03,.03,.5*smoothstep(.5,.1,length(v))); }' })
    for (const [x, y, z, a, b] of this.pools || []) { const m = new THREE.Mesh(new THREE.PlaneGeometry(a, b), sh); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); this.group.add(m) }
    return this.group
  }
}
export const load = (p) => new THREE.TextureLoader().load(asset(p), () => walk.invalidate?.())

// Views for windows that look on to night or rain, painted on the spot
export function outlook(kind) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), r = R(kind === 'night' ? 12 : 31); c.width = 360; c.height = 620
  const g = x.createLinearGradient(0, 0, 0, 620); (kind === 'night' ? ['#1a2745', '#3a4c78', '#7f86a8'] : ['#75848f', '#a9b4b8', '#7f8f80']).forEach((k, i) => g.addColorStop(i / 2, k)); x.fillStyle = g; x.fillRect(0, 0, 360, 620)
  for (let i = 0; i < 420; i++) { x.fillStyle = `rgba(${kind === 'night' ? '190,200,235' : '235,240,240'},${r() * 0.09})`; x.beginPath(); x.ellipse(r() * 360, r() * 420, 14 + r() * 40, 3 + r() * 6, -0.2, 0, 7); x.fill() }
  if (kind === 'night') { for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,250,230,${0.3 + r() * 0.6})`; x.fillRect(r() * 360, r() * 300, 2, 2) } const m = x.createRadialGradient(250, 130, 4, 250, 130, 120); m.addColorStop(0, 'rgba(255,250,225,.95)'); m.addColorStop(0.2, 'rgba(240,238,230,.45)'); m.addColorStop(1, 'rgba(220,225,245,0)'); x.fillStyle = m; x.fillRect(0, 0, 360, 400); x.fillStyle = '#fdf8e6'; x.beginPath(); x.arc(250, 130, 24, 0, 7); x.fill() }
  const T = kind === 'night' ? ['#101a2c', '#1b2a42', '#2c3e5c'] : ['#4d5f5e', '#647872', '#87978c']
  for (let i = 0; i < 620; i++) { const a = r() * 360, b = 400 + Math.abs(a - 180) * -0.35 + r() * 230; x.fillStyle = T[(r() * 3) | 0]; x.beginPath(); x.ellipse(a, b, 6 + r() * 16, 4 + r() * 8, r() * 3, 0, 7); x.fill() }
  if (kind !== 'night') for (let i = 0; i < 260; i++) { x.strokeStyle = `rgba(240,246,248,${0.2 + r() * 0.4})`; x.lineWidth = 1 + r() * 1.5; const a = r() * 360, b = r() * 620; x.beginPath(); x.moveTo(a, b); x.lineTo(a + 3, b + 10 + r() * 46); x.stroke() }
  return c
}
