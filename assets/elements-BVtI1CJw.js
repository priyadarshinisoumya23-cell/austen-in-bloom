import{Aa as e,J as t,Jr as n,Oo as r,Sr as i,bo as a,fn as o,g as s,m as c,o as l,ot as u,q as d,qr as f,s as p,u as m,un as h,uo as g,va as _,xo as v,xr as y}from"./index-ambhbUPn.js";import{d as b,u as x}from"./buildings-BpHqYCE7.js";var S=class e extends i{constructor(t,n={}){super(t),this.isReflector=!0,this.type=`Reflector`,this.forceUpdate=!1,this._reflectionCameras=new WeakMap;let i=this,s=n.color===void 0?new u(8355711):new u(n.color),c=n.textureWidth||512,l=n.textureHeight||512,d=n.clipBias||0,p=n.shader||e.ReflectorShader,m=n.multisample===void 0?4:n.multisample,h=new f,b=new a,x=new a,S=new a,C=new y,w=new a(0,0,-1),T=new v,E=new a,D=new a,O=new v,k=new y,A=new r(c,l,{samples:m,type:o}),j=new _({name:p.name===void 0?`unspecified`:p.name,uniforms:g.clone(p.uniforms),fragmentShader:p.fragmentShader,vertexShader:p.vertexShader});j.uniforms.tDiffuse.value=A.texture,j.uniforms.color.value=s,j.uniforms.textureMatrix.value=k,this.material=j,this.onBeforeRender=function(e,t,n){let r=this.getReflectionCamera(n);if(x.setFromMatrixPosition(i.matrixWorld),S.setFromMatrixPosition(n.matrixWorld),C.extractRotation(i.matrixWorld),b.set(0,0,1),b.applyMatrix4(C),E.subVectors(x,S),E.dot(b)>0&&this.forceUpdate===!1)return;E.reflect(b).negate(),E.add(x),C.extractRotation(n.matrixWorld),w.set(0,0,-1),w.applyMatrix4(C),w.add(S),D.subVectors(x,w),D.reflect(b).negate(),D.add(x),r.position.copy(E),r.up.set(0,1,0),r.up.applyMatrix4(C),r.up.reflect(b),r.lookAt(D),r.far=n.far,r.updateMatrixWorld(),r.projectionMatrix.copy(n.projectionMatrix),r.projectionMatrix.elements[8]*=-1,r.projectionMatrix.elements[12]*=-1,k.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),k.multiply(r.projectionMatrix),k.multiply(r.matrixWorldInverse),k.multiply(i.matrixWorld),h.setFromNormalAndCoplanarPoint(b,x),h.applyMatrix4(r.matrixWorldInverse),T.set(h.normal.x,h.normal.y,h.normal.z,h.constant);let a=r.projectionMatrix;r.isOrthographicCamera?(O.x=(Math.sign(T.x)+a.elements[8])/a.elements[0],O.y=(Math.sign(T.y)+a.elements[9])/a.elements[5],O.z=-n.far,O.w=1):(O.x=(Math.sign(T.x)+a.elements[8])/a.elements[0],O.y=(Math.sign(T.y)+a.elements[9])/a.elements[5],O.z=-1,O.w=(1+a.elements[10])/a.elements[14]),T.multiplyScalar(2/T.dot(O)),a.elements[2]=T.x,a.elements[6]=T.y,r.isOrthographicCamera?(a.elements[10]=T.z-d,a.elements[14]=T.w-1):(a.elements[10]=T.z+1-d,a.elements[14]=T.w),i.visible=!1;let o=e.getRenderTarget(),s=e.xr.enabled,c=e.shadowMap.autoUpdate;e.xr.enabled=!1,e.shadowMap.autoUpdate=!1,e.setRenderTarget(A),e.state.buffers.depth.setMask(!0),e.autoClear===!1&&e.clear(),e.render(t,r),e.xr.enabled=s,e.shadowMap.autoUpdate=c,e.setRenderTarget(o);let l=n.viewport;l!==void 0&&e.state.viewport(l),i.visible=!0,this.forceUpdate=!1},this.getRenderTarget=function(){return A},this.dispose=function(){A.dispose(),i.material.dispose()},this.getReflectionCamera=function(e){let t=this._reflectionCameras.get(e);return t===void 0&&(t=e.clone(),this._reflectionCameras.set(e,t)),t}}};S.ReflectorShader={name:`ReflectorShader`,uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},vertexShader:`
		uniform mat4 textureMatrix;
		varying vec4 vUv;

		#include <common>
		#include <logdepthbuf_pars_vertex>

		void main() {

			vUv = textureMatrix * vec4( position, 1.0 );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

			#include <logdepthbuf_vertex>

		}`,fragmentShader:`
		uniform vec3 color;
		uniform sampler2D tDiffuse;
		varying vec4 vUv;

		#include <logdepthbuf_pars_fragment>

		float blendOverlay( float base, float blend ) {

			return( base < 0.5 ? ( 2.0 * base * blend ) : ( 1.0 - 2.0 * ( 1.0 - base ) * ( 1.0 - blend ) ) );

		}

		vec3 blendOverlay( vec3 base, vec3 blend ) {

			return vec3( blendOverlay( base.r, blend.r ), blendOverlay( base.g, blend.g ), blendOverlay( base.b, blend.b ) );

		}

		void main() {

			#include <logdepthbuf_fragment>

			vec4 base = texture2DProj( tDiffuse, vUv );
			gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>

		}`};var C={value:Array.from({length:4},()=>new a(0,0,-99))};function w(){let t=new _({uniforms:p,side:1,depthWrite:!1,vertexShader:`varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,fragmentShader:l+`
      varying vec3 vP;
      vec3 paint(vec2 p){
        float e=p.y;
        vec3 c=mix(vec3(.945,.895,.81),vec3(.90,.895,.84),smoothstep(.0,.14,e));
        c=mix(c,vec3(.765,.85,.865),smoothstep(.10,.36,e));
        c=mix(c,vec3(.56,.70,.78),smoothstep(.3,.85,e));
        float cl=fbm(vec2(p.x*2.2+uTime*.006,e*6.5)+fbm(p*3.)*1.2);
        vec3 cloud=mix(vec3(.915,.82,.82),vec3(.99,.965,.90),smoothstep(.42,.68,cl+.12*e));
        c=mix(c,cloud,smoothstep(.40,.62,cl)*.85*smoothstep(.02,.16,e));
        c=mix(c,vec3(.80,.78,.84),smoothstep(.36,.24,cl)*.35);
        float sun=length((p-vec2(.62,.40))*vec2(1.,1.2));
        c=mix(c,vec3(1.,.945,.80),exp(-sun*sun*5.)*.8);
        return c;
      }
      void main(){
        vec3 d=normalize(vP); vec2 p=vec2(atan(d.x,-d.z),d.y);
        vec3 c=vec3(0.); float w=0.;
        // three passes of overlapping dabs, each dab one flat colour
        for(int i=0;i<3;i++){
          float k=float(i), a=.25-.3*k; mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));
          vec2 q=R*p*vec2(9.+3.*k,30.+9.*k)+k*7.3; q.x+=hash(vec2(floor(q.y),k))*3.;
          vec2 id=floor(q), f=fract(q);
          vec2 at=transpose(R)*((id+.5-k*7.3-vec2(hash(vec2(id.y,k))*3.,0.))/vec2(9.+3.*k,30.+9.*k));
          float h=hash(id+k*31.);
          float edge=smoothstep(0.,.2,f.y)*smoothstep(1.,.8,f.y)*smoothstep(0.,.14,f.x)*smoothstep(1.,.86,f.x);
          float b=noise(vec2(q.x*1.2,q.y*9.));
          float ww=(.15+edge)*(.4+h); c+=ww*(paint(at+(h-.5)*.02)+(h-.5)*.05+(b-.5)*.06); w+=ww;
        }
        c=grade(c/w);
        float n=noise(p*vec2(5.,16.))*.6+noise(p*vec2(16.,60.))*.4;
        float r=smoothstep(n,n+.12,uReveal*3.2-.1);
        vec3 canvas=vec3(.929,.91,.851);
        gl_FragColor=vec4(mix(canvas,c,r),1.);
      }`}),n=new i(new e(230,40,24),t);return n.renderOrder=-10,n.frustumCulled=!1,n.onBeforeRender=()=>{},n}function T(){let e=new S(new n(x.rx*2.5,x.rz*2.5),{textureWidth:640,textureHeight:640,clipBias:.002,multisample:2,shader:{name:`PaintedWater`,uniforms:{tDiffuse:{value:null},textureMatrix:{value:null},color:{value:null}},vertexShader:l+`
        uniform mat4 textureMatrix; varying vec4 vR; varying vec3 vW;
        void main(){ vR=textureMatrix*vec4(position,1.); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,fragmentShader:l+`
        uniform sampler2D tDiffuse; uniform vec3 uRip[4]; varying vec4 vR; varying vec3 vW;
        vec3 dab(vec2 p,float k,vec2 bend){
          float row=floor(p.y*(3.4+k)+k*.5);
          vec2 q=vec2(p.x*(.8+.35*k)+hash(vec2(row,k))*9.+uTime*.05*(hash(vec2(k,row))-.5),p.y*(3.4+k)+k*.5);
          vec2 id=vec2(floor(q.x),row); float h=hash(id+k*13.), h2=hash(id.yx+k*5.);
          float t=sin(uTime*(.5+h*.7)+h2*6.28);
          vec2 o=vec2((h-.5)*.030+t*.005,(h2-.5)*.07+t*.012)+bend;
          vec3 r=texture2D(tDiffuse,vR.xy/vR.w+o).rgb;
          float b=noise(vec2(q.x*1.5,q.y*7.));
          r*=.9+.16*b; r+=(h-.5)*.05;
          r=mix(r,vec3(.93,.90,.86),step(.955,h)*.5);
          r=mix(r,vec3(.66,.64,.80),step(h2,.14)*.34);
          return r;
        }
        void main(){
          if(uReveal<1. && noise(vW.xz*vec2(.5,2.))>(uReveal-.42)*5.) discard;
          vec2 p=vW.xz, bend=vec2(0.); float ring=0.;
          for(int i=0;i<4;i++){ float a=uTime-uRip[i].z; if(a<0.||a>5.) continue;
            float d=distance(p,uRip[i].xy), w=sin((d-a*1.5)*9.)*exp(-pow((d-a*1.5)*1.7,2.))*exp(-a*.75); bend+=w*.035; ring+=w; }
          float n=noise(p*vec2(1.3,5.)+uTime*.08);
          vec3 c=mix(dab(p,0.,bend),dab(p+vec2(.4,.13),1.,bend),smoothstep(.35,.65,n));
          vec3 V=normalize(cameraPosition-vW); float fr=pow(1.-clamp(V.y,0.,1.),2.2);
          vec3 deep=mix(vec3(.30,.43,.45),vec3(.42,.46,.60),noise(p*.35+4.));
          c=mix(deep,c*vec3(.94,.97,1.),clamp(.42+.6*fr,0.,.95));
          c+=ring*.22;
          gl_FragColor=vec4(c,1.);
        }`}});return Object.assign(e.material.uniforms,p,{uRip:C}),e.rotation.x=-Math.PI/2,e.position.set(x.x,b,x.z),e}function E(){let e=new h,t=new _({uniforms:p,transparent:!0,depthWrite:!1,blending:2,side:2,vertexShader:`varying vec2 v; varying float vX; void main(){ v=uv; vec4 w=modelMatrix*vec4(position,1.); vX=w.x+w.z; gl_Position=projectionMatrix*viewMatrix*w; }`,fragmentShader:l+`varying vec2 v; varying float vX; void main(){
      float a=pow(sin(v.x*3.1416),2.)*smoothstep(0.,.35,v.y)*smoothstep(1.,.6,v.y)*(.6+.4*sin(uTime*.35+vX));
      gl_FragColor=vec4(vec3(1.,.92,.72)*a*.06*smoothstep(.8,1.,uReveal)*(1.-.5*uMood.z),1.); }`});for(let[r,a,o]of[[8,12,2.2],[5.5,9,1.4],[10,5,2.6],[6.5,1,1.8],[11,21,2],[3.5,-2,1.3]]){let s=new i(new n(o,15),t);s.position.set(r,5.6,a),s.rotation.z=-.62,e.add(s)}return e}function D(){let e=new h,t=new _({uniforms:p,transparent:!0,depthWrite:!1,side:2,vertexShader:`varying vec2 v; varying vec3 vP; void main(){ v=uv; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,fragmentShader:l+`varying vec2 v; varying vec3 vP; void main(){
      float n=fbm(vec2(vP.x*.16+uTime*.05+vP.z,vP.y*.55)); float a=smoothstep(.36,.72,n)*smoothstep(0.,.18,v.y)*smoothstep(1.,.3,v.y)*smoothstep(0.,.2,v.x)*smoothstep(1.,.8,v.x);
      gl_FragColor=vec4(grade(vec3(.97,.95,.90)),a*.42*smoothstep(.75,1.,uReveal)*smoothstep(1.5,6.,distance(vP,cameraPosition))); }`});for(let[r,a,o,s]of[[-1,.9,34,2.6],[-12.5,1.5,60,4],[-30,2.6,90,5],[-52,3.4,110,6]]){let c=new i(new n(o,s),t);c.position.set(0,a,r),c.renderOrder=5,e.add(c)}return e}var O=(e,n,r)=>{let i=e*n,a=new Float32Array(i*12),o=new Float32Array(i*16),s=new Float32Array(i*12),c=[];for(let e=0;e<i;e++){let{A:t,C:n}=r(e);[[0,-1],[1,-1],[1,1],[0,1]].forEach(([r,i],c)=>{a.set([r,i,0],(e*4+c)*3),o.set(t,(e*4+c)*4),s.set(n,(e*4+c)*3)}),c.push(e*4,e*4+1,e*4+2,e*4,e*4+2,e*4+3)}let l=new t;return l.setAttribute(`position`,new d(a,3)),l.setAttribute(`a`,new d(o,4)),l.setAttribute(`c`,new d(s,3)),l.setIndex(c),l};function k(){let e=[[-1.6,1.8,27],[1.8,2.3,24],[-2.2,2.1,21],[2.6,1.7,19],[2.9,2,14],[-2.6,2.2,13.4],[.6,2.9,17],[-3,1.3,7.6],[1.6,1.1,5.2],[4,1.4,4],[-1,1.5,1],[3.6,3.6,-5],[-3,4.6,-16],[3,5,-24],[-2.4,5,-30],[2.7,1.5,28.6]],t=[`#f4ead2`,`#e5b9a6`,`#8fa6c9`,`#ecd48e`,`#c9b3d6`].map(m),n,r,a=O(e.length,2,i=>{i%2==0&&(n=s(0,50),r=t[i/2%5]);let a=e[i>>1];return{A:[a[0],a[1],a[2],(i%2?-1:1)*(1+n)],C:r}}),o=new _({uniforms:p,side:2,vertexShader:l+`
      attribute vec4 a; attribute vec3 c; varying vec2 v; varying vec3 vC; varying float vD;
      vec3 path(float t,float s){ return vec3(sin(t*.31+s)*1.5+sin(t*.83+s*2.)*.5, sin(t*.57+s*3.)*.45+sin(t*1.9+s)*.14, cos(t*.27+s*1.7)*1.3+sin(t*.71+s)*.4); }
      void main(){
        float s=abs(a.w)-1., sd=sign(a.w), t=uTime+s*3.;
        vec3 o=a.xyz+path(t,s), dir=normalize(path(t+.15,s)-path(t,s)); dir.y*=.35; dir=normalize(dir);
        vec3 side=normalize(cross(dir,vec3(0,1,0))), up=cross(side,dir);
        float rest=smoothstep(.3,.9,sin(t*.4+s)); float fl=mix(.15+1.15*abs(sin(t*9.+s)),.5,rest*.8);
        float size=.15*smoothstep(.82,1.,uReveal);
        vec3 w=o+size*(position.x*(side*sd*cos(fl)+up*sin(fl))+position.y*.9*dir);
        v=position.xy; vC=c; vec4 mv=viewMatrix*vec4(w,1.); vD=length(mv.xyz); gl_Position=projectionMatrix*mv;
      }`,fragmentShader:l+`
      varying vec2 v; varying vec3 vC; varying float vD;
      void main(){
        float f=length((v-vec2(.46,.34))*mat2(.9,-.42,.42,.9)/vec2(.54,.46)), h=length((v-vec2(.36,-.42))/vec2(.38,.42));
        float d=min(f,h); if(d>1.&&!(v.x<.07&&abs(v.y)<.5)) discard;
        vec3 c=mix(vC*1.08,vC*.55+vec3(.02,.02,.06),smoothstep(.66,.92,d));
        c=mix(c,vec3(.99,.96,.88),.5*smoothstep(.35,.1,d)); if(v.x<.07) c=vec3(.28,.25,.26);
        gl_FragColor=vec4(grade(haze(c,vD)),1.);
      }`}),c=new i(a,o);return c.frustumCulled=!1,c}function A(){let e=[`#f3cfc9`,`#f8e6dc`,`#e3a9ac`,`#fbf4e6`].map(m),t=O(130,1,()=>({A:[s(-7,7),s(0,7),s(-10,32),s(0,40)],C:c(e)})),n=new _({uniforms:p,side:2,vertexShader:l+`
      attribute vec4 a; attribute vec3 c; varying vec2 v; varying vec3 vC; varying float vD;
      void main(){ float t=uTime*.28; vec3 p=a.xyz; p.y=mod(a.y-t*(.8+.4*fract(a.w)),7.)-.2; p.x+=sin(uTime*.5+a.w)*.6; p.z+=cos(uTime*.4+a.w*2.)*.5;
        float r=uTime*.8+a.w; vec2 q=(position.xy-vec2(.5,0.))*vec2(.12,.045)*smoothstep(.85,1.,uReveal);
        q.y*=.35+.65*abs(sin(r*1.3)); q=mat2(cos(r),sin(r),-sin(r),cos(r))*q;
        vec4 mv=viewMatrix*vec4(p,1.); q*=smoothstep(.8,2.,-mv.z); mv.xy+=q; v=position.xy; vC=c; vD=-mv.z; gl_Position=projectionMatrix*mv; }`,fragmentShader:l+`varying vec2 v; varying vec3 vC; varying float vD; void main(){ if(length((v-vec2(.5,0.))*vec2(2.,1.))>1.) discard; gl_FragColor=vec4(grade(haze(vC*(.92+.1*v.y),vD)),1.); }`}),r=new i(t,n);return r.frustumCulled=!1,r}export{w as a,E as i,D as n,T as o,A as r,C as s,k as t};