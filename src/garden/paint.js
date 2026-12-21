// Everything the painted world shares: uniforms, GLSL helpers and the brush itself.
import * as THREE from 'three'

// We mix colour by eye, in sRGB, the way the palette was specified.
THREE.ColorManagement.enabled = false

export const U = {
  uTime: { value: 0 },
  uReveal: { value: 0 }, // 0 = bare canvas, 1 = finished painting
  uMood: { value: new THREE.Vector3(0, 0, 0) }, // x Pride & Prejudice, y Elinor, z Marianne
  uSky: { value: new THREE.Vector2(0, 0) }, // x sunset, y moonlight
  uGlow: { value: 1 }, // falls as the candles in a room are put out
  uMoon: { value: new THREE.Vector2(0.12, 0.145) }, // where the moon stands
  uHand: { value: new THREE.Vector4(0, -99, 0, 0) }, // where a hand or a passer-by parts the leaves
  uBrush: { value: null },
  uWind: { value: 1 },
}

export const GLSL = /* glsl */ `
uniform float uTime, uReveal, uWind;
uniform vec3 uMood; uniform vec2 uSky; uniform vec2 uMoon; uniform float uGlow; uniform vec4 uHand;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+17.1; a*=.5; } return s; }
// The hour: a warm glaze at sunset, a blue one under the moon.
vec3 hour(vec3 c){
  float l=dot(c,vec3(.3,.59,.11));
  vec3 dusk=mix(c,c*c*(3.-2.*c),.35)*vec3(1.10,.86,.74)+vec3(.05,.01,.035);
  vec3 moon=mix(c,vec3(l),.5)*vec3(.40,.49,.72); moon=moon*(.54+.58*l)+vec3(.012,.02,.05);
  return mix(mix(c,dusk,uSky.x),moon,uSky.y);
}
// The light of each novel, applied as a glaze over the whole canvas.
vec3 mood(vec3 c){
  float l=dot(c,vec3(.3,.59,.11));
  float green=clamp((c.g-max(c.r,c.b))*5.,0.,1.);
  vec3 gold=mix(c,c*vec3(1.1,1.03,.82)+vec3(.03,.02,0.),.95);
  vec3 sage=mix(vec3(l),c,.5)*vec3(.97,1.03,.95)+vec3(.02,.025,.015);
  vec3 lav=mix(c,vec3(l)*vec3(1.0,.86,1.12)+vec3(.05,.0,.06),.5+.2*green);
  lav=mix(lav,lav*lav*(3.-2.*lav),.45);
  return c+(gold-c)*uMood.x+(sage-c)*uMood.y+(lav-c)*uMood.z;
}
vec3 grade(vec3 c){ return hour(mood(c))*uGlow; }
vec3 haze(vec3 c,float d){
  float f=1.-exp(-pow(d*.0078,1.5));
  return mix(c,vec3(.885,.885,.835),f);
}
`

export const hex = (h) => {
  const n = parseInt(h.slice(1), 16)
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

// Seeded random, so the garden is planted the same way every visit.
let s = 1813
export const rnd = () => {
  s = (s + 0x6d2b79f5) | 0
  let t = Math.imul(s ^ (s >>> 15), 1 | s)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
export const rr = (a, b) => a + (b - a) * rnd()
export const pick = (a) => a[(rnd() * a.length) | 0]
export const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

// Value noise for planting decisions
const h2 = (x, y) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return n - Math.floor(n)
}
export const noise2 = (x, y) => {
  const i = Math.floor(x), j = Math.floor(y)
  let f = x - i, g = y - j
  f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g)
  return (h2(i, j) * (1 - f) + h2(i + 1, j) * f) * (1 - g) + (h2(i, j + 1) * (1 - f) + h2(i + 1, j + 1) * f) * g
}

// Four brush marks in one texture: long stroke, short dab, petal, leaf.
// Red holds the shape, green holds the ridges the bristles leave in the paint.
export function makeBrush() {
  const N = 256, W = N * 2
  const data = new Uint8Array(W * W * 4)
  const n1 = (x, k) => noise2(x, k * 17.3)
  for (let v = 0; v < 4; v++) {
    const ox = (v & 1) * N, oy = (v >> 1) * N
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = (i / (N - 1)) * 2 - 1, y = (j / (N - 1)) * 2 - 1
      let a = 0, g = 0.5
      if (v === 0) {
        const yy = y + 0.1 * Math.sin(x * 2.2)
        const b = n1(yy * 15 + 40, 1)
        const l = -0.93 + 0.42 * n1(yy * 9 + 9, 2) ** 1.5, r = 0.95 - 0.6 * n1(yy * 12 + 5, 3) ** 1.4
        const edge = 0.78 + 0.12 * n1(x * 4 + 8, 4)
        a = Math.min((x - l) * 12, (r - x) * 9, (edge - Math.abs(yy)) * 9)
        if (x > 0.2 && b < 0.3) a -= (x - 0.2) * 2.2
        g = 0.25 + 0.6 * b + 0.16 * n1(yy * 40, 5)
      } else if (v === 1) {
        const yy = y + 0.28 * x * x - 0.12
        const b = n1(yy * 10 + 60, 6)
        const r = Math.sqrt((x / (0.86 + 0.1 * b)) ** 2 + (yy / 0.62) ** 2)
        a = (0.98 - r) * 7
        g = 0.28 + 0.5 * b + 0.22 * (0.5 - yy)
      } else if (v === 2) {
        const th = Math.atan2(y, x), rad = Math.hypot(x, y)
        const R = 0.78 + 0.1 * Math.sin(th * 3 + 1) + 0.07 * Math.sin(th * 5 + 2.4)
        a = (R - rad) * 8
        g = 0.4 + 0.34 * n1(rad * 7 + th * 0.9 + 20, 7) - 0.2 * y
      } else {
        const t = (x + 1) / 2
        const w = 0.62 * Math.sin(Math.PI * Math.pow(t, 0.8)) ** 0.8
        const yy = y - 0.12 * Math.sin(x * 2)
        a = Math.min((w - Math.abs(yy)) * 9, (0.96 - Math.abs(x)) * 9)
        g = 0.3 + 0.45 * n1(yy * 12 + 70, 8) + (yy < 0 ? 0.18 : 0)
      }
      const p = ((oy + j) * W + ox + i) * 4
      data[p] = clamp(a * 0.5 + 0.5) * 255 * (Math.max(Math.abs(x), Math.abs(y)) > 0.985 ? 0 : 1)
      data[p + 1] = clamp(g) * 255
      data[p + 3] = 255
    }
  }
  const t = new THREE.DataTexture(data, W, W)
  t.generateMipmaps = true
  t.minFilter = THREE.LinearMipmapLinearFilter
  t.magFilter = THREE.LinearFilter
  t.anisotropy = 4
  t.needsUpdate = true
  return t
}

// Solid things (house, bridge, trunks, envelope) wear this: flat light, visible brushwork.
export function paintedMaterial(extra = {}) {
  const uniforms = { ...U, uFrom: { value: extra.from ?? 0.3 }, uGrain: { value: extra.grain ?? 1 } }
  return new THREE.ShaderMaterial({
    uniforms, side: THREE.DoubleSide, vertexColors: true,
    vertexShader: GLSL + /* glsl */ `
      varying vec3 vC,vW,vN; varying float vD;
      void main(){ vC=color; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal);
        vec4 mv=viewMatrix*w; vD=length(mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: GLSL + /* glsl */ `
      uniform float uFrom,uGrain; varying vec3 vC,vW,vN; varying float vD;
      void main(){
        vec2 q=abs(vN.y)>.7?vW.xz:(abs(vN.x)>.7?vW.zy:vW.xy);
        float big=noise(q*.5*uGrain+3.), st=noise(q*vec2(1.4,7.)*uGrain+big*3.), st2=noise(q.yx*vec2(1.1,9.)*uGrain+9.);
        if(uReveal<1. && big*.6+st*.4 > (uReveal-uFrom)*5.) discard;
        float li=dot(normalize(vN),normalize(vec3(.62,.62,.5)));
        vec3 c=vC*mix(vec3(.66,.68,.84),vec3(1.07,1.03,.96),smoothstep(-.35,.75,li));
        c*=.9+.16*st+.08*st2; c=mix(c,c.gbr,.07*(big-.5));
        vec3 o=grade(haze(c,vD));
        // windows are the only blue-grey or lamp-yellow things in the garden, so they can light themselves at dusk
        float pane=max(step(.1175,vC.b-vC.r),step(.9,vC.r)*step(.78,vC.g)*step(vC.b,.62));
        o=mix(o,vec3(1.,.77,.42)*(.78+.2*big+.12*st),pane*clamp(uSky.x*.62+uSky.y*.96,0.,1.));
        gl_FragColor=vec4(o,1.);
      }`,
  })
}
