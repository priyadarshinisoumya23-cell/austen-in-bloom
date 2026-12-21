// The garden is not modelled, it is painted: tens of thousands of separate brush marks,
// each one a small quad that faces the viewer (or lies flat on the ground or water).
import * as THREE from 'three'
import { U, GLSL, rnd } from './paint'

export class Strokes {
  constructor() { this.d = [] }
  // kind: 0 faces viewer, 1 lies flat. mark: 0 stroke, 1 dab, 2 petal, 3 leaf.
  add(x, y, z, len, wid, roll, col, { kind = 0, mark = 0, sway = 0, from = 0.3 } = {}) {
    this.d.push([x, y, z, len, wid, roll, col, kind, mark, sway, from + rnd() * 0.22])
  }
  mesh() {
    // Shuffled, so drawing fewer instances thins the paint evenly instead of cutting a corner off.
    const d = this.d
    for (let i = d.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]] }
    const n = d.length
    const pos = new Float32Array(n * 3), size = new Float32Array(n * 3), misc = new Float32Array(n * 4), col = new Uint8Array(n * 3)
    d.forEach((s, i) => {
      pos.set([s[0], s[1], s[2]], i * 3)
      size.set([s[3], s[4], s[5]], i * 3)
      col.set([s[6][0] * 255, s[6][1] * 255, s[6][2] * 255].map((c) => Math.max(0, Math.min(255, c))), i * 3)
      misc.set([s[7], s[8], s[9], s[10]], i * 4)
    })
    const g = new THREE.InstancedBufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3))
    g.setIndex([0, 1, 2, 0, 2, 3])
    g.setAttribute('iPos', new THREE.InstancedBufferAttribute(pos, 3))
    g.setAttribute('iSize', new THREE.InstancedBufferAttribute(size, 3))
    g.setAttribute('iMisc', new THREE.InstancedBufferAttribute(misc, 4))
    g.setAttribute('iCol', new THREE.InstancedBufferAttribute(col, 3, true))
    g.instanceCount = n
    const uniforms = { ...U, uFat: { value: 1 } }
    const m = new THREE.ShaderMaterial({
      uniforms, side: THREE.DoubleSide, alphaToCoverage: true,
      // coverage comes from alpha, but the finished picture must stay opaque, so alpha itself is never written
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      vertexShader: GLSL + /* glsl */ `
        attribute vec3 iPos,iSize,iCol; attribute vec4 iMisc; uniform float uFat;
        varying vec2 vUv; varying vec3 vC; varying float vD;
        void main(){
          float g=smoothstep(iMisc.w,iMisc.w+.16,uReveal*1.001);
          vec3 p=iPos;
          float w=iMisc.z*uWind;
          p.x+=w*(sin(uTime*.9+p.x*.35+p.z*.5)+.4*sin(uTime*2.3+p.z*1.7+p.y));
          p.y+=w*.25*sin(uTime*1.3+p.x);
          vec2 away=p.xz-uHand.xz; float part=uHand.w*step(.001,iMisc.z)*exp(-dot(away,away)*1.5)*smoothstep(2.6,.2,abs(p.y-uHand.y)); // leaves lean aside
          p.xz+=normalize(away+.001)*part*.42; p.y-=part*.16;
          float near=smoothstep(.7,1.7,distance(cameraPosition,p));
          vec2 q=position.xy*iSize.xy*vec2(g,min(1.,g*2.))*near*uFat;
          float r=iSize.z+w*.35*sin(uTime*1.1+p.x*.7+p.z);
          q=vec2(q.x*cos(r)-q.y*sin(r),q.x*sin(r)+q.y*cos(r));
          vec4 mv;
          if(iMisc.x>.5) mv=viewMatrix*vec4(p+vec3(q.x,0.,-q.y),1.);
          else { mv=viewMatrix*vec4(p,1.); mv.xy+=q; }
          vec2 cell=vec2(mod(iMisc.y,2.),floor(iMisc.y*.5+.01));
          vUv=(cell+.01+(position.xy+.5)*.98)*.5; vC=iCol; vD=length(mv.xyz);
          gl_Position=projectionMatrix*mv;
        }`,
      fragmentShader: GLSL + /* glsl */ `
        uniform sampler2D uBrush; varying vec2 vUv; varying vec3 vC; varying float vD;
        void main(){
          vec4 t=texture2D(uBrush,vUv,-1.2);
          float a=clamp((t.r-.46)/max(fwidth(t.r),.02)+.5,0.,1.);
          if(a<.25) discard;
          vec3 c=vC*(.8+.42*t.g);
          gl_FragColor=vec4(grade(haze(c,vD)),a);
        }`,
    })
    const mesh = new THREE.Mesh(g, m)
    mesh.frustumCulled = false
    mesh.userData.total = n
    return mesh
  }
}
