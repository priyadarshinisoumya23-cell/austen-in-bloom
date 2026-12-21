import{$ as e,$r as t,Do as n,Dr as r,Eo as i,Ia as a,Or as o,Po as s,S as c,b as l,ei as u,et as d,f,ft as p,g as m,gn as h,go as g,p as _,vn as v,wa as y}from"./index-DqQuD7Oa.js";import{d as b,u as x}from"./buildings-C-ymsroe.js";var S=class e extends o{constructor(a,o={}){super(a),this.isReflector=!0,this.type=`Reflector`,this.forceUpdate=!1,this._reflectionCameras=new WeakMap;let c=this,l=o.color===void 0?new p(8355711):new p(o.color),u=o.textureWidth||512,d=o.textureHeight||512,f=o.clipBias||0,m=o.shader||e.ReflectorShader,h=o.multisample===void 0?4:o.multisample,_=new t,b=new i,x=new i,S=new i,C=new r,w=new i(0,0,-1),T=new n,E=new i,D=new i,O=new n,k=new r,A=new s(u,d,{samples:h,type:v}),j=new y({name:m.name===void 0?`unspecified`:m.name,uniforms:g.clone(m.uniforms),fragmentShader:m.fragmentShader,vertexShader:m.vertexShader});j.uniforms.tDiffuse.value=A.texture,j.uniforms.color.value=l,j.uniforms.textureMatrix.value=k,this.material=j,this.onBeforeRender=function(e,t,n){let r=this.getReflectionCamera(n);if(x.setFromMatrixPosition(c.matrixWorld),S.setFromMatrixPosition(n.matrixWorld),C.extractRotation(c.matrixWorld),b.set(0,0,1),b.applyMatrix4(C),E.subVectors(x,S),E.dot(b)>0&&this.forceUpdate===!1)return;E.reflect(b).negate(),E.add(x),C.extractRotation(n.matrixWorld),w.set(0,0,-1),w.applyMatrix4(C),w.add(S),D.subVectors(x,w),D.reflect(b).negate(),D.add(x),r.position.copy(E),r.up.set(0,1,0),r.up.applyMatrix4(C),r.up.reflect(b),r.lookAt(D),r.far=n.far,r.updateMatrixWorld(),r.projectionMatrix.copy(n.projectionMatrix),r.projectionMatrix.elements[8]*=-1,r.projectionMatrix.elements[12]*=-1,k.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),k.multiply(r.projectionMatrix),k.multiply(r.matrixWorldInverse),k.multiply(c.matrixWorld),_.setFromNormalAndCoplanarPoint(b,x),_.applyMatrix4(r.matrixWorldInverse),T.set(_.normal.x,_.normal.y,_.normal.z,_.constant);let i=r.projectionMatrix;r.isOrthographicCamera?(O.x=(Math.sign(T.x)+i.elements[8])/i.elements[0],O.y=(Math.sign(T.y)+i.elements[9])/i.elements[5],O.z=-n.far,O.w=1):(O.x=(Math.sign(T.x)+i.elements[8])/i.elements[0],O.y=(Math.sign(T.y)+i.elements[9])/i.elements[5],O.z=-1,O.w=(1+i.elements[10])/i.elements[14]),T.multiplyScalar(2/T.dot(O)),i.elements[2]=T.x,i.elements[6]=T.y,r.isOrthographicCamera?(i.elements[10]=T.z-f,i.elements[14]=T.w-1):(i.elements[10]=T.z+1-f,i.elements[14]=T.w),c.visible=!1;let a=e.getRenderTarget(),o=e.xr.enabled,s=e.shadowMap.autoUpdate;e.xr.enabled=!1,e.shadowMap.autoUpdate=!1,e.setRenderTarget(A),e.state.buffers.depth.setMask(!0),e.autoClear===!1&&e.clear(),e.render(t,r),e.xr.enabled=o,e.shadowMap.autoUpdate=s,e.setRenderTarget(a);let l=n.viewport;l!==void 0&&e.state.viewport(l),c.visible=!0,this.forceUpdate=!1},this.getRenderTarget=function(){return A},this.dispose=function(){A.dispose(),c.material.dispose()},this.getReflectionCamera=function(e){let t=this._reflectionCameras.get(e);return t===void 0&&(t=e.clone(),this._reflectionCameras.set(e,t)),t}}};S.ReflectorShader={name:`ReflectorShader`,uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},vertexShader:`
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

		}`};var C={value:Array.from({length:4},()=>new i(0,0,-99))};function w(){let e=new y({uniforms:_,side:1,depthWrite:!1,vertexShader:`varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,fragmentShader:f+`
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
        // sunset
        vec3 s=mix(vec3(1.,.70,.42),vec3(.96,.56,.50),smoothstep(.0,.16,e)); s=mix(s,vec3(.72,.52,.66),smoothstep(.13,.36,e)); s=mix(s,vec3(.36,.40,.62),smoothstep(.32,.85,e));
        s=mix(s,mix(vec3(.62,.34,.46),vec3(1.,.72,.50),smoothstep(.45,.7,cl)),smoothstep(.42,.62,cl)*.75*smoothstep(.02,.14,e));
        float low=length((p-vec2(.34,.09))*vec2(1.,1.25)); s=mix(s,vec3(1.,.90,.62),exp(-low*low*11.)*.95);
        // night
        vec3 n=mix(vec3(.26,.33,.52),vec3(.13,.19,.38),smoothstep(.0,.30,e)); n=mix(n,vec3(.055,.085,.21),smoothstep(.25,.85,e));
        n=mix(n,vec3(.34,.40,.58),smoothstep(.46,.72,cl)*.5*smoothstep(.02,.2,e));
        float mo=length(p-uMoon); n+=vec3(.50,.55,.60)*exp(-mo*mo*26.)*.5;
        return mix(mix(c,s,uSky.x),n,uSky.y);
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
        c=mood(c/w);
        if(uSky.y>.01){ // stars, and a moon laid on with a small round brush
          vec2 g=p*vec2(60.,74.), i=floor(g), f=fract(g)-.5; float h=hash(i); vec2 j=vec2(hash(i+3.),hash(i+7.))-.5;
          float star=step(.90,h)*smoothstep(.15,.02,length(f-j*.6))*(.55+.45*sin(uTime*(1.+h*2.)+h*40.))*smoothstep(.05,.3,p.y);
          float m=length(p-uMoon), disc=smoothstep(.047,.041,m+.004*noise(p*90.));
          c=mix(c,vec3(1.,.97,.86)*(.9+.12*noise(p*46.)),max(star*.9*(1.-smoothstep(.2,.08,m)),disc)*uSky.y);
        }
        float n=noise(p*vec2(5.,16.))*.6+noise(p*vec2(16.,60.))*.4;
        float r=smoothstep(n,n+.12,uReveal*3.2-.1);
        vec3 canvas=vec3(.929,.91,.851);
        gl_FragColor=vec4(mix(canvas,c,r),1.);
      }`}),t=new o(new a(230,40,24),e);return t.renderOrder=-10,t.frustumCulled=!1,t.onBeforeRender=()=>{},t}function T(){let e=new S(new u(x.rx*2.5,x.rz*2.5),{textureWidth:640,textureHeight:640,clipBias:.002,multisample:2,shader:{name:`PaintedWater`,uniforms:{tDiffuse:{value:null},textureMatrix:{value:null},color:{value:null}},vertexShader:f+`
        uniform mat4 textureMatrix; varying vec4 vR; varying vec3 vW;
        void main(){ vR=textureMatrix*vec4(position,1.); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,fragmentShader:f+`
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
          r=mix(r,hour(vec3(.93,.90,.86)),step(.955,h)*.5);
          r=mix(r,hour(vec3(.66,.64,.80)),step(h2,.14)*.34);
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
          vec3 deep=hour(mix(vec3(.30,.43,.45),vec3(.42,.46,.60),noise(p*.35+4.)));
          c=mix(deep,c*vec3(.94,.97,1.),clamp(.42+.6*fr,0.,.95));
          c+=ring*.22*(1.-.5*uSky.y);
          gl_FragColor=vec4(c,1.);
        }`}});return Object.assign(e.material.uniforms,_,{uRip:C}),e.rotation.x=-Math.PI/2,e.position.set(x.x,b,x.z),e}function E(){let e=new h,t=new y({uniforms:_,transparent:!0,depthWrite:!1,blending:2,side:2,vertexShader:`varying vec2 v; varying float vX; void main(){ v=uv; vec4 w=modelMatrix*vec4(position,1.); vX=w.x+w.z; gl_Position=projectionMatrix*viewMatrix*w; }`,fragmentShader:f+`varying vec2 v; varying float vX; void main(){
      float a=pow(sin(v.x*3.1416),2.)*smoothstep(0.,.35,v.y)*smoothstep(1.,.6,v.y)*(.6+.4*sin(uTime*.35+vX));
      gl_FragColor=vec4(vec3(1.,.92,.72)*a*.06*smoothstep(.8,1.,uReveal)*(1.-.5*uMood.z)*(1.-uSky.y)*mix(vec3(1.),vec3(1.25,.72,.5),uSky.x),1.); }`});for(let[n,r,i]of[[8,12,2.2],[5.5,9,1.4],[10,5,2.6],[6.5,1,1.8],[11,21,2],[3.5,-2,1.3]]){let a=new o(new u(i,15),t);a.position.set(n,5.6,r),a.rotation.z=-.62,e.add(a)}return e}function D(){let e=new h,t=new y({uniforms:_,transparent:!0,depthWrite:!1,side:2,vertexShader:`varying vec2 v; varying vec3 vP; void main(){ v=uv; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,fragmentShader:f+`varying vec2 v; varying vec3 vP; void main(){
      float n=fbm(vec2(vP.x*.16+uTime*.05+vP.z,vP.y*.55)); float a=smoothstep(.36,.72,n)*smoothstep(0.,.18,v.y)*smoothstep(1.,.3,v.y)*smoothstep(0.,.2,v.x)*smoothstep(1.,.8,v.x);
      gl_FragColor=vec4(grade(vec3(.97,.95,.90)),a*.42*smoothstep(.75,1.,uReveal)*smoothstep(1.5,6.,distance(vP,cameraPosition))); }`});for(let[n,r,i,a]of[[-1,.9,34,2.6],[-12.5,1.5,60,4],[-30,2.6,90,5],[-52,3.4,110,6]]){let s=new o(new u(i,a),t);s.position.set(0,r,n),s.renderOrder=5,e.add(s)}return e}var O=(t,n,r)=>{let i=t*n,a=new Float32Array(i*12),o=new Float32Array(i*16),s=new Float32Array(i*12),c=[];for(let e=0;e<i;e++){let{A:t,C:n}=r(e);[[0,-1],[1,-1],[1,1],[0,1]].forEach(([r,i],c)=>{a.set([r,i,0],(e*4+c)*3),o.set(t,(e*4+c)*4),s.set(n,(e*4+c)*3)}),c.push(e*4,e*4+1,e*4+2,e*4,e*4+2,e*4+3)}let l=new d;return l.setAttribute(`position`,new e(a,3)),l.setAttribute(`a`,new e(o,4)),l.setAttribute(`c`,new e(s,3)),l.setIndex(c),l};function k(){let e=[[-1.6,1.8,27],[1.8,2.3,24],[-2.2,2.1,21],[2.6,1.7,19],[2.9,2,14],[-2.6,2.2,13.4],[.6,2.9,17],[-3,1.3,7.6],[1.6,1.1,5.2],[4,1.4,4],[-1,1.5,1],[3.6,3.6,-5],[-3,4.6,-16],[3,5,-24],[-2.4,5,-30],[2.7,1.5,28.6]],t=[`#f4ead2`,`#e5b9a6`,`#8fa6c9`,`#ecd48e`,`#c9b3d6`].map(m),n,r,i=O(e.length,2,i=>{i%2==0&&(n=c(0,50),r=t[i/2%5]);let a=e[i>>1];return{A:[a[0],a[1],a[2],(i%2?-1:1)*(1+n)],C:r}}),a=new y({uniforms:_,side:2,vertexShader:f+`
      attribute vec4 a; attribute vec3 c; varying vec2 v; varying vec3 vC; varying float vD;
      vec3 path(float t,float s){ return vec3(sin(t*.31+s)*1.5+sin(t*.83+s*2.)*.5, sin(t*.57+s*3.)*.45+sin(t*1.9+s)*.14, cos(t*.27+s*1.7)*1.3+sin(t*.71+s)*.4); }
      void main(){
        float s=abs(a.w)-1., sd=sign(a.w), t=uTime+s*3.;
        vec3 o=a.xyz+path(t,s), dir=normalize(path(t+.15,s)-path(t,s)); dir.y*=.35; dir=normalize(dir);
        vec3 side=normalize(cross(dir,vec3(0,1,0))), up=cross(side,dir);
        float rest=smoothstep(.3,.9,sin(t*.4+s)); float fl=mix(.15+1.15*abs(sin(t*9.+s)),.5,rest*.8);
        float size=.15*smoothstep(.82,1.,uReveal)*(1.-uSky.y);
        vec3 w=o+size*(position.x*(side*sd*cos(fl)+up*sin(fl))+position.y*.9*dir);
        v=position.xy; vC=c; vec4 mv=viewMatrix*vec4(w,1.); vD=length(mv.xyz); gl_Position=projectionMatrix*mv;
      }`,fragmentShader:f+`
      varying vec2 v; varying vec3 vC; varying float vD;
      void main(){
        float f=length((v-vec2(.46,.34))*mat2(.9,-.42,.42,.9)/vec2(.54,.46)), h=length((v-vec2(.36,-.42))/vec2(.38,.42));
        float d=min(f,h); if(d>1.&&!(v.x<.07&&abs(v.y)<.5)) discard;
        vec3 c=mix(vC*1.08,vC*.55+vec3(.02,.02,.06),smoothstep(.66,.92,d));
        c=mix(c,vec3(.99,.96,.88),.5*smoothstep(.35,.1,d)); if(v.x<.07) c=vec3(.28,.25,.26);
        gl_FragColor=vec4(grade(haze(c,vD)),1.);
      }`}),s=new o(i,a);return s.frustumCulled=!1,s}function A([e,t],[n,r],[i,a],s=90){let l=O(s,1,()=>({A:[c(e,t),c(n,r),c(i,a),c(0,60)],C:[1,.86,.45]})),u=new y({uniforms:_,transparent:!0,depthWrite:!1,blending:2,vertexShader:f+`attribute vec4 a; varying vec2 v; varying float b; void main(){ float s=a.w,t=uTime; vec3 p=a.xyz+vec3(sin(t*.31+s)*1.1+sin(t*.9+s*2.)*.3,sin(t*.43+s*3.)*.45,cos(t*.27+s*1.7)*1.1);
      b=smoothstep(.15,.9,sin(t*(.9+.5*fract(s))+s*5.))*uSky.y; v=vec2(position.x*2.-1.,position.y); vec4 m=viewMatrix*vec4(p,1.); m.xy+=v*.17*step(.01,uSky.y); gl_Position=projectionMatrix*m; }`,fragmentShader:`varying vec2 v; varying float b; void main(){ float d=length(v); gl_FragColor=vec4((vec3(1.,.95,.6)*smoothstep(.22,.06,d)+vec3(.85,.75,.22)*exp(-d*d*6.)*.55*smoothstep(1.,.6,d))*b,1.); }`}),d=new o(l,u);return d.frustumCulled=!1,d.renderOrder=6,d}function j(){let e=[`#f3cfc9`,`#f8e6dc`,`#e3a9ac`,`#fbf4e6`].map(m),t=O(130,1,()=>({A:[c(-7,7),c(0,7),c(-10,32),c(0,40)],C:l(e)})),n=new y({uniforms:_,side:2,vertexShader:f+`
      attribute vec4 a; attribute vec3 c; varying vec2 v; varying vec3 vC; varying float vD;
      void main(){ float t=uTime*.28; vec3 p=a.xyz; p.y=mod(a.y-t*(.8+.4*fract(a.w)),7.)-.2; p.x+=sin(uTime*.5+a.w)*.6; p.z+=cos(uTime*.4+a.w*2.)*.5;
        float r=uTime*.8+a.w; vec2 q=(position.xy-vec2(.5,0.))*vec2(.12,.045)*smoothstep(.85,1.,uReveal);
        q.y*=.35+.65*abs(sin(r*1.3)); q=mat2(cos(r),sin(r),-sin(r),cos(r))*q;
        vec4 mv=viewMatrix*vec4(p,1.); q*=smoothstep(.8,2.,-mv.z); mv.xy+=q; v=position.xy; vC=c; vD=-mv.z; gl_Position=projectionMatrix*mv; }`,fragmentShader:f+`varying vec2 v; varying vec3 vC; varying float vD; void main(){ if(length((v-vec2(.5,0.))*vec2(2.,1.))>1.) discard; gl_FragColor=vec4(grade(haze(vC*(.92+.1*v.y),vD)),1.); }`}),r=new o(t,n);return r.frustumCulled=!1,r}export{E as a,C as c,j as i,A as n,w as o,D as r,T as s,k as t};