// The end of time, and what comes out of the water on the way there.
// Plesiosaurs at twice life size, his marble Narcissus many times over, falling columns and clocks, and the black hole from Easy3DMaker2000.
const HOLE=new V3(-150,150,-440),HOLE_RS=11,HOLE_N=new V3(.30,.86,.42).normalize();
const VOID_GLSL=`uniform float uRide;float vh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(vh(i),vh(i+vec3(1,0,0)),f.x),mix(vh(i+vec3(0,1,0)),vh(i+vec3(1,1,0)),f.x),f.y),mix(mix(vh(i+vec3(0,0,1)),vh(i+vec3(1,0,1)),f.x),mix(vh(i+vec3(0,1,1)),vh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float vf(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.07+7.3;a*=.5;}return s;}
vec3 voidSky(vec3 d){                                        // a blue with nothing in it but light and stars
 float w=vf(d*2.2),m=vf(d*3.1+w*1.9),h=clamp(mix(d.y,abs(d.y),uRide),0.,1.);vec3 c=mix(vec3(.004,.050,.30),vec3(.001,.012,.115),smoothstep(0.,.75,h));c+=vec3(.004,.16,.62)*pow(m,3.)*1.9;c+=vec3(.05,.50,.75)*pow(max(0.,1.-abs(m-.5)*5.5),5.)*.20*w;c+=vec3(.02,.20,.50)*exp(-h*9.)*.55*(1.-uRide*.8);
 for(int l=0;l<2;l++){float s=l==0?95.:210.;vec3 p=d*s,g=floor(p);float k=vh(g);if(k>.955){vec3 q=g+.25+.5*vec3(vh(g+1.3),vh(g+2.7),vh(g+4.1));float e=length(p-q);c+=mix(vec3(.55,.8,1.),vec3(1.,.93,.8),vh(g+9.))*(k-.955)/.045*exp(-e*e*(l==0?26.:34.))*(l==0?1.5:.8);}}
 return c;}
`;
const LOOK=(()=>{const m=new THREE.Matrix4();return m})();

// ---------- the animal ----------
function plesioMaterial(U){
  const m=new THREE.MeshStandardMaterial({skinning:true,roughness:.42,metalness:0,envMapIntensity:.75});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='attribute float part,ao;varying float vP,vA;varying vec3 vR,vWp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position;vP=part;vA=ao;').replace('#include <project_vertex>','#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader='varying float vP,vA;varying vec3 vR,vWp;uniform float uDeep,uTime,uVoid;\n'+CLOTH_NOISE+s.fragmentShader.replace('#include <color_fragment>',`float big=cn(vR*vec3(1.5,2.6,2.6)+3.),mid=cn(vR*7.),fin=cn(vR*vec3(34.,46.,46.)),pore=cn(vR*110.);float side=vR.y+.10*(big-.5)*2.+.04*(mid-.5);
float belly=smoothstep(.02,-.20,side)*(1.-smoothstep(.75,1.25,abs(vR.z)));vec3 back=mix(vec3(.006,.036,.090),vec3(.012,.080,.165),mid),spot=vec3(.004,.020,.060);
vec3 c=mix(back,spot,smoothstep(.52,.66,cn(vR*vec3(2.6,4.5,4.5)+cn(vR*5.)*1.2)));c=mix(c,vec3(.17,.36,.46)*(.75+.40*mid)*(.70+.30*smoothstep(-.35,.35,sin(vR.x*26.+mid*2.))),belly);c*=.86+.20*fin;c*=mix(.30,1.,max(smoothstep(.10,.85,vA),step(1.5,vP)));
float mouth=step(.5,vP)*step(vP,1.5),tooth=step(1.5,vP)*step(vP,2.5),eyeP=step(2.5,vP);c=mix(c,mix(vec3(.36,.035,.085),vec3(.10,.008,.03),smoothstep(6.9,6.4,vR.x))*(.7+.5*fin),mouth);c=mix(c,vec3(.72,.70,.58)*(.45+.55*smoothstep(0.,.05,abs(vR.y)-.02)),tooth);
float ex=length(vR.xy-vec2(6.71,.112));vec3 ec=mix(vec3(1.,.55,.05),vec3(.55,.12,.0),smoothstep(.012,.032,ex));ec*=smoothstep(.0045,.0075,abs(vR.x-6.71)*(1.+smoothstep(.0,.02,abs(vR.y-.112))*.8));ec=mix(ec,vec3(.01),smoothstep(.032,.038,ex));c=mix(c,ec,eyeP);diffuseColor.rgb=c;
float glow=(1.-mouth-tooth-eyeP)*smoothstep(.70,.80,cn(vR*vec3(5.,11.,11.)))*smoothstep(-.10,.10,vR.y)*smoothstep(1.4,.6,abs(vR.z));`)
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness+.22*(mid-.5),.12,eyeP);roughnessFactor=mix(roughnessFactor,.25,mouth+tooth);')
     .replace('#include <normal_fragment_maps>',`{float hq=(fin*.55*smoothstep(60.,12.,length(vViewPosition))+pore*.2*smoothstep(22.,6.,length(vViewPosition))+mid*.6)*.016*(1.-eyeP-tooth);vec3 ga=dFdx(-vViewPosition),gb=dFdy(-vViewPosition),gk=cross(gb,normal),gl=cross(normal,ga);float gd=dot(ga,gk);normal=normalize(abs(gd)*normal-sign(gd)*(dFdx(hq)*gk+dFdy(hq)*gl)*3.);}`)
     .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=ec*eyeP*(.55+.9*uDeep);totalEmissiveRadiance+=mix(vec3(.02,.55,.85),vec3(.55,.30,.95),uDeep*(1.-uVoid))*glow*(.10+.75*uDeep)*(.7+.3*sin(uTime*2.3+vR.x*3.));
{vec3 wn=inverseTransformDirection(normal,viewMatrix),wv=normalize(cameraPosition-vWp);float ed=pow(1.-clamp(dot(wn,wv),0.,1.),3.);totalEmissiveRadiance+=mix(vec3(.05,.34,.52),mix(vec3(.52,.24,.42),vec3(.04,.30,.62),uVoid),uDeep)*ed*.55*vA;}`)};
  return m;
}
class Plesio{
  constructor(D,geo,mat,scene){
    this.D=D;this.S=2;const n=D.spine.length;this.n=n;this.bones=[];const inv=[],add=(x,y,z)=>{const b=new THREE.Bone();b.matrixAutoUpdate=false;this.bones.push(b);inv.push(new THREE.Matrix4().makeTranslation(-x,-y,-z))};
    for(const x of D.spine)add(x,0,0);add(D.spine[n-1],0,0);add(D.hinge[0],D.hinge[1],0);this.fp=[];for(const f of D.flip)for(const s of [1,-1]){add(f[0],f[1],f[2]*s);this.fp.push([f[0],f[1],f[2]*s,s])}
    this.mesh=new THREE.SkinnedMesh(geo,mat);const root=new THREE.Group();for(const b of this.bones)root.add(b);root.add(this.mesh);this.mesh.bind(new THREE.Skeleton(this.bones,inv),new THREE.Matrix4());this.mesh.frustumCulled=false;this.mesh.castShadow=false;this.root=root;root.visible=false;scene.add(root);
    this.pt=[];this.tn=[];this.up=[];this.sc=[];for(let i=0;i<=n;i++){this.pt.push(new V3());this.tn.push(new V3());this.up.push(new V3());this.sc.push(this.S)}this.head=new V3();this.jaw=0;this.flap=0;this.on=false;
  }
  // centreline and frames (index n is the head) to bone matrices
  apply(){
    const n=this.n,b=new V3(),M=new THREE.Matrix4();const fr=(i,out)=>{const T=this.tn[i],u=this.up[i];b.crossVectors(T,u).normalize();const s=this.sc[i];return out.makeBasis(tA.copy(T).multiplyScalar(s),tB.copy(u).multiplyScalar(s),tC.copy(b).multiplyScalar(s)).setPosition(this.pt[i])};
    for(let i=0;i<=n;i++)fr(i,this.bones[i].matrix);
    const hx=this.D.spine[n-1],J=this.bones[n+1].matrix;J.copy(this.bones[n].matrix).multiply(M.makeTranslation(this.D.hinge[0]-hx,this.D.hinge[1],0)).multiply(M.makeRotationZ(-this.jaw));
    this.fp.forEach(([x,y,z,s],k)=>{let i=0;while(i<n-2&&this.D.spine[i+1]<x)i++;const f=(x-this.D.spine[i])/(this.D.spine[i+1]-this.D.spine[i]);const m=this.bones[n+2+k].matrix;m.copy(this.bones[f<.5?i:i+1].matrix);const X=this.D.spine[f<.5?i:i+1];const w=Math.sin(this.flap-(k>1?1.3:0))*.5-(this.droop||0);m.multiply(M.makeTranslation(x-X,y,z)).multiply(M.makeRotationX(-w*s)).multiply(M.makeRotationZ(.22*Math.cos(this.flap-(k>1?1.3:0))))});
    this.head.set(.8,.05,0).applyMatrix4(this.bones[n].matrix);
  }
  // lay the spine out from the hips by angle (radians above the horizontal) and sideways turn
  spine(px,py,pz,yaw,angle,turn){
    const X=this.D.spine,n=this.n,S=this.S;let o=0;while(X[o]<0)o++;const dir=(x,T,u)=>{const a=angle(x),w=yaw+turn(x),h=Math.cos(a);T.set(Math.sin(w)*h,Math.sin(a),Math.cos(w)*h);u.set(-Math.sin(w)*Math.sin(a),h,-Math.cos(w)*Math.sin(a))};
    this.pt[o].set(px,py,pz);for(let i=o+1;i<n;i++){dir((X[i]+X[i-1])/2,tA,tB);this.pt[i].copy(this.pt[i-1]).addScaledVector(tA,(X[i]-X[i-1])*S)}for(let i=o-1;i>=0;i--){dir((X[i]+X[i+1])/2,tA,tB);this.pt[i].copy(this.pt[i+1]).addScaledVector(tA,-(X[i+1]-X[i])*S)}
    for(let i=0;i<n;i++){dir(X[i],this.tn[i],this.up[i]);this.sc[i]=S}dir(6.8,this.tn[n],this.up[n]);this.pt[n].copy(this.pt[n-1]);this.sc[n]=S;
  }
  // up out of the sea, tower over him, roar, and go back under
  tower(t,o){
    const D=o.dur,q=Math.min(1,t/1.35),k=1-Math.pow(1-q,2.3),out=Math.max(0,(t-(D-2.1))/2.1);let y=mix(-17,o.jump||6.2,k);y=mix(y,1.4+.35*Math.sin(t*1.5),ss(1.15,2.7,t));y-=22*out*out+ss(D-3,D-2.1,t)*-1.2;
    const a=ss(.85,2.5,t),b=ss(D-2.9,D-1.1,t),ro=ss(2.4,2.9,t)*(1-ss(4.7,5.4,t)),wave=Math.sin(t*1.25);
    const key=(K,x)=>{for(let i=1;i<K.length;i++)if(x<=K[i][0]){const f=(x-K[i-1][0])/(K[i][0]-K[i-1][0]);return mix(K[i-1][1],K[i][1],f*f*(3-2*f))}return K[K.length-1][1]};
    const TW=[[-3.6,38],[-1.2,70],[1,80],[2.4,102-6*ro],[3.7,103+4*wave-16*ro],[4.9,66-20*ro],[5.7,24],[6.05,4],[6.8,-14+30*ro]],DV=[[-3.6,88],[0,78],[1.8,46],[3.4,-14],[5,-58],[6.8,-80]];
    const ang=x=>mix(mix(87,key(TW,x),a),key(DV,x),b)*.0174533,tr=x=>{const w=Math.max(0,(x+1)/7);return .15*Math.sin(t*1.05-x*.45)*w*a+.10*ro*Math.sin(t*13)*ss(4.6,6.6,x)+(o.lean||0)*w*a},trm=o.mirror?x=>-tr(x):tr;
    this.jaw=.05+.62*ro+.10*(1-a);this.flap=t*(t<1.6?7:2.1);this.droop=.30*a;this.spine(o.x,y,o.z,o.yaw,ang,trm);this.apply();
  }
  // out of the sea and away through the void along a curve
  leap(t,c){
    const X=this.D.spine,n=this.n,S=this.S,hs=20*t+2.5*t*t,ref=c.ref;let far=0;for(let i=0;i<=n;i++){const s=hs-(X[n-1]-X[Math.min(i,n-1)])*S,u=Math.max(0,Math.min(1,s/c.len)),p=this.pt[i],T=this.tn[i];c.curve.getPointAt(u,p);c.curve.getTangentAt(u,T);if(s<0)p.addScaledVector(T,s);tA.copy(ref).addScaledVector(T,-ref.dot(T)).normalize();this.up[i].copy(tA);const w=Math.min(1,s/60);if(w>0){p.addScaledVector(tA,Math.sin(s*.16-t*2.2)*1.3*w);tB.copy(T).addScaledVector(tA,Math.cos(s*.16-t*2.2)*.21*w).normalize();T.copy(tB);this.up[i].copy(ref).addScaledVector(T,-ref.dot(T)).normalize()}
      const d=p.distanceTo(HOLE),k=ss(24,95,d);this.sc[i]=S*Math.max(.001,k)}
    this.pt[n].copy(this.pt[n-1]);this.jaw=.12+.40*ss(.3,1,t)*(1-ss(2.4,3.6,t));this.flap=t*3.3;this.droop=0;this.apply();return hs>=c.len+4;
  }
}
const tA=new V3(),tB=new V3(),tC=new V3();

// ---------- water thrown into the air ----------
class Splash{
  constructor(scene,U){
    const N=5200,r=rng(11),a=new Float32Array(N*4),b=new Float32Array(N*4);for(let i=0;i<N;i++){const mist=i%14===0,drip=!mist&&i%3===0;a.set([r()*6.2832,mist?1.5+r()*3.5:drip?.2+r()*.7:1+r()*r()*8,mist?3+r()*7:drip?0:6+Math.pow(r(),.7)*15,drip?.5+r()*3.6:r()*(mist?.9:.55)],i*4);b.set([mist?2.4+r()*3:.05+r()*r()*.34,mist?1:0,drip?1+r()*11:0,r()],i*4)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));g.setAttribute('a',new THREE.BufferAttribute(a,4));g.setAttribute('b',new THREE.BufferAttribute(b,4));
    this.u={uAge:{value:99},uPow:{value:1},uH:{value:700},uDeep:U.uDeep,uVoid:U.uVoid};
    this.pts=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,vertexShader:`attribute vec4 a,b;uniform float uAge,uPow,uH;varying float vA,vM,vS;void main(){float t=max(0.,uAge-a.w),dr=step(.001,b.z);float rad=(1.7+a.y*t*exp(-.16*t))*mix(1.,uPow,.5);float y=mix(.1+a.z*uPow*t-6.2*t*t,b.z*uPow-6.2*t*t,dr);if(b.y>.5)y=.6+a.z*t*exp(-.55*t);vec3 p=vec3(cos(a.x)*rad,y,sin(a.x)*rad);vec4 v=modelViewMatrix*vec4(p,1.);
vM=b.y;vS=b.w;vA=step(.001,uAge-a.w)*step(0.,y)*(b.y>.5?.05*smoothstep(0.,.35,t)*smoothstep(3.2,.6,t):smoothstep(4.6,3.2,uAge));gl_PointSize=clamp(b.x*(b.y>.5?1.+t*.7:1.)*projectionMatrix[1][1]*uH*.5/max(.5,-v.z),1.,b.y>.5?420.:46.);gl_Position=projectionMatrix*v;}`,
      fragmentShader:`varying float vA,vM,vS;uniform float uDeep,uVoid;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);float k=vM>.5?pow(max(0.,1.-d*2.),1.6):smoothstep(.5,.18,d);vec3 c=mix(vec3(.72,.93,1.),mix(vec3(.62,.46,.80),vec3(.35,.72,1.),uVoid),uDeep);c*=mix(.72,1.12,vS)*(vM>.5?1.:.8+.6*smoothstep(.35,.0,length(q+vec2(.12,.14))));gl_FragColor=vec4(c,vA*k*(vM>.5?1.:.85));}`}));
    this.ring=new THREE.Mesh(new THREE.PlaneGeometry(64,64).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:CLOTH_NOISE+`varying vec2 v;uniform float uAge,uPow,uDeep,uVoid;void main(){float r=length(v),t=uAge,R=2.+7.5*pow(t,.72);float n=cn(vec3(v*1.1,t*.5)),m=cn(vec3(v*3.7,t*.8+4.));float f=smoothstep(R+1.2,R-1.,r+n*2.2)*(smoothstep(R-7.,R-.8,r)*.9+.45*smoothstep(4.,1.,r-2.));f*=smoothstep(.38,.66,n*.55+m*.5);for(int i=1;i<4;i++){float q=R-float(i)*3.4;f+=.16*smoothstep(.55,.0,abs(r-q-n))*step(0.,q);}f*=smoothstep(7.,2.5,t)*smoothstep(32.,24.,r)*smoothstep(0.,.15,t);gl_FragColor=vec4(mix(vec3(.75,.95,1.),mix(vec3(.55,.42,.75),vec3(.30,.66,1.),uVoid),uDeep),f*.85);}`}));
    this.ring.position.y=.09;this.g=new THREE.Group();this.g.add(this.pts,this.ring);this.pts.frustumCulled=false;this.pts.renderOrder=4;this.ring.renderOrder=3;this.g.visible=false;scene.add(this.g)}
  go(x,z,p){this.g.position.set(x,0,z);this.u.uAge.value=0;this.u.uPow.value=p;this.g.visible=true}
  tick(dt,H){if(!this.g.visible)return;this.u.uAge.value+=dt;this.u.uH.value=H;if(this.u.uAge.value>7)this.g.visible=false}
}

// ---------- marble ----------
const VEIN=`varying vec3 vOb;float hh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float nn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n`;
function marble(o,k=9){                                       // the same old marble as in Paradise 404: grey veins, brown weather in the deep places
  const m=new THREE.MeshStandardMaterial({color:hex('#e6dfd2'),roughness:.46,envMapIntensity:.42,...o});
  m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vOb;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOb=position;');s.fragmentShader=VEIN+s.fragmentShader.replace('#include <map_fragment>',`float oc=1.;\n#ifdef USE_MAP\noc=texture2D(map,vUv).r;oc*=oc;\n#endif\n{vec3 q=vOb*${k.toFixed(1)};float w=nn(q)*2.+nn(q*2.3)+nn(q*5.)*.5;float v=1.-smoothstep(.0,.16,abs(sin(dot(q,vec3(.78,1.44,.2))+w*2.6)));diffuseColor.rgb*=mix(vec3(1.),vec3(.50,.55,.66),v*.42);diffuseColor.rgb*=mix(vec3(.17,.14,.13),vec3(1.),smoothstep(.02,.52,oc));diffuseColor.rgb*=.90+.14*nn(q*4.2);}`).replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=diffuseColor.rgb*vec3(.008,.022,.05);`)};
  m.customProgramCacheKey=()=>'marble'+k+(o.map?1:0);return m;
}
function join(list){const P=[],N=[],C=[];for(let [g,c] of list){g=g.index?g.toNonIndexed():g;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);if(c)for(let i=0;i<g.attributes.position.count;i++)C.push(c.r,c.g,c.b)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));if(C.length)g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g}
function columnGeo(cut,seed){                                 // fluted, with a scrolled capital, about 9 m of it; cut leaves it broken
  const SEG=120,H=cut||7.7,n=makeNoise(seed),ys=[0,.02,.25,.5,.75,.98,1],p=[],ix=[];
  ys.forEach(t=>{for(let j=0;j<=SEG;j++){const a=j/SEG*6.28318,fl=(t>.01&&(cut||t<.99))?1-.085*Math.pow(Math.abs(Math.sin(a*10)),.7):.93,r=(.56-.085*t*(cut?cut/7.7:1))*fl,jag=cut&&t===1?.55*n(Math.cos(a)*2+3,Math.sin(a)*2)+.25*n(Math.cos(a)*7,Math.sin(a)*7):0;p.push(Math.cos(a)*r,.55+H*t+jag,Math.sin(a)*r)}});for(let i=0;i<ys.length-1;i++)for(let j=0;j<SEG;j++){const a=i*(SEG+1)+j;ix.push(a,a+SEG+1,a+1,a+1,a+SEG+1,a+SEG+2)}
  const sh=new THREE.BufferGeometry();sh.setAttribute('position',new THREE.Float32BufferAttribute(p,3));sh.setIndex(ix);sh.computeVertexNormals();const at=(g,x,y,z)=>{g.translate(x,y,z);return g},L=[[sh]];
  L.push([at(new THREE.BoxGeometry(1.5,.22,1.5),0,.11,0)],[at(new THREE.TorusGeometry(.60,.10,10,40).rotateX(1.5708),0,.31,0)],[at(new THREE.TorusGeometry(.56,.07,10,40).rotateX(1.5708),0,.48,0)]);
  if(cut){const c=new THREE.CircleGeometry(.46,40).rotateX(-1.5708),q=c.attributes.position;for(let i=0;i<q.count;i++)q.setY(i,.5+H+.45*n(q.getX(i)*4+3,q.getZ(i)*4));c.computeVertexNormals();L.push([c])}
  else{const y=.55+H;L.push([at(new THREE.TorusGeometry(.48,.055,8,40).rotateX(1.5708),0,y-.05,0)],[at(new THREE.CylinderGeometry(.60,.47,.24,40),0,y+.10,0)],[at(new THREE.BoxGeometry(1.42,.15,1.18),0,y+.40,0)],[at(new THREE.BoxGeometry(1.30,.16,.92),0,y+.26,0)]);for(const x of [-.60,.60]){L.push([at(new THREE.CylinderGeometry(.24,.24,.96,28).rotateX(1.5708),x,y+.09,0)]);for(const z of [-.49,.49])L.push([at(new THREE.TorusGeometry(.20,.04,8,28),x,y+.09,z)],[at(new THREE.TorusGeometry(.105,.032,8,24),x,y+.09,z)],[at(new THREE.SphereGeometry(.05,12,8),x,y+.09,z)])}}
  const g=join(L);g.translate(0,-(.55+H/2),0);return g;
}
function clockGeo(){const R=1,c=s=>hex(s),G=c('#d9983a'),K=c('#171126'),I=c('#c9b68c'),L=[[new THREE.CylinderGeometry(R,R,.12,56).rotateX(1.5708),I],[new THREE.TorusGeometry(R,.085,12,64),G],[new THREE.SphereGeometry(.06,14,10).translate(0,0,.08),G]];for(const z of [.07,-.07]){for(let i=0;i<12;i++)L.push([new THREE.BoxGeometry(i%3?.045:.075,i%3?.13:.21,.03).translate(0,.8,z).rotateZ(-i/12*6.2832),K]);L.push([new THREE.BoxGeometry(.055,.52,.025).translate(0,.22,z*1.25).rotateZ(1.05*Math.sign(z)),K],[new THREE.BoxGeometry(.035,.76,.025).translate(0,.32,z*1.4).rotateZ(-.62*Math.sign(z)),K])}return join(L)}

// ---------- the whole thing ----------
function buildVoid(scene,renderer,U,W,A){
  const V={on:false,void:0,t:0,events:[]},r=rng(404),TL=new THREE.TextureLoader();
  // the black hole: his, from Easy3DMaker2000, looking out on this scene's void
  const bh=Easy3DBlackHole.create(THREE,{rs:1,diskTemp:4700,diskOut:13,exposure:1.5,gain:1.5,diskOpacity:2.6,fade:.55,speed:22,stars:0});bh.uniforms.uR.value=24;bh.uniforms.uRide=U.uRide;bh.mesh.geometry.dispose();bh.mesh.geometry=new THREE.SphereGeometry(24,48,24);bh.object.position.copy(HOLE);bh.object.quaternion.setFromUnitVectors(new V3(0,1,0),HOLE_N);bh.object.visible=false;bh.mesh.renderOrder=2;scene.add(bh.object);V.bh=bh;
  // plesiosaurs
  const pg=unpack(A.plesio);pg.setAttribute('part',new THREE.BufferAttribute(new Float32Array(new Uint8Array(bytes(A.plesio.part))),1));pg.setAttribute('ao',new THREE.BufferAttribute(new Uint8Array(bytes(A.plesio.ao)),1,true));const pm=plesioMaterial(U);V.beasts=[];for(let i=0;i<4;i++)V.beasts.push(new Plesio(A.plesio,pg,pm,scene));V.splashes=[];for(let i=0;i<6;i++)V.splashes.push(new Splash(scene,U));let sp=0;
  const splash=(x,z,p)=>{V.splashes[sp++%6].go(x,z,p);V.sound?.splash(p)};
  // Narcissus, many times over: body and head move apart so he can look up
  const G=d=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(bytes(d.p)),3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(bytes(d.n)),3,true));if(d.u)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(bytes(d.u)),2));if(d.i)g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(d.i)),1));return g},NN=A.narc,tx=(n,c)=>{const t=TL.load('tex/narc_'+n+'.jpg');t.anisotropy=4;return t};
  const nb=G(NN.body),nk=G(NN.neck),nh=G(NN.head),nw=G(NN.wreath);nw.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(bytes(NN.wreath.c)),3,true));const COUNT=16;const inst=(g,m,n)=>{const q=new THREE.InstancedMesh(g,m,n);q.frustumCulled=false;q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);q.visible=false;scene.add(q);return q};
  const nm=[inst(nb,marble({map:tx('body_o'),normalMap:tx('body_n')}),COUNT),inst(nk,marble({side:THREE.DoubleSide,color:hex('#d2cbbe')}),COUNT),inst(nh,marble({map:tx('head_o'),normalMap:tx('head_n')}),COUNT),inst(nw,new THREE.MeshStandardMaterial({vertexColors:true,metalness:.45,roughness:.35,envMapIntensity:1.2,side:THREE.DoubleSide}),COUNT)];
  const cg=[columnGeo(0,3),columnGeo(3.9,8)],NC=[18,12],cm=marble({color:hex('#d9dde4'),roughness:.6},1.6);const colm=cg.map((g,i)=>inst(g,cm,NC[i]));
  V.kit={nb,nk,nh,nw,nm:[...nm.map(q=>q.material)],pv:new V3(...NN.pivot),cg,cm};
  const KC=12,km=inst(clockGeo(),new THREE.MeshStandardMaterial({vertexColors:true,metalness:.35,roughness:.42,envMapIntensity:1,emissive:hex('#3a1c06'),emissiveIntensity:.5}),KC);
  // everything that falls: where it starts, when it lets go, how it turns
  const items=[],axis=()=>new V3(r()-.5,r()-.5,r()-.5).normalize(),mk=(kind,i,P,S,t0,dur,q0)=>{const o={kind,i,P0:P.clone(),P:P.clone(),S,t0,dur,ax:axis(),w:.12+r()*.45,free:P.y>0&&kind!=='own'&&kind!=='col0'||kind==='col0'&&i>=12,q0:q0||new Quat(),ph:r()*6.3,n:0};items.push(o);return o};
  const yq=a=>new Quat().setFromAxisAngle(new V3(0,1,0),a);
  // a colonnade stands in the sea on both sides of the last stretch
  for(let i=0;i<12;i++){const s=i%2?1:-1,k=i>>1,z=6-k*17-r()*4;mk('col0',i,new V3(s*(s<0?35+k*2.6+r()*3:28+k*2.6+r()*3),13,z),4.1+r()*.5,3.6+k*.5+r()*1.2+(s>0?.3:0),11+r()*3,yq(r()*3)).stand=1}
  const shell=k=>{const a=(k==null?r():(k+r()*.06))*2.0-.62,R=215+r()*150;return new V3(HOLE.x+Math.sin(a)*R,HOLE.y-55+r()*125,HOLE.z+Math.cos(a)*R)};
  const ring=(a,R,y)=>new V3(GIANT.x+Math.cos(a)*R,y,GIANT.z-10+Math.sin(a)*R*.8);
  for(let i=12;i<18;i++)mk('col0',i,shell(),2.6+r()*1.8,.6+r()*5,10+r()*4);for(let i=0;i<12;i++)mk('col1',i,i%2?shell():ring(3.3+r()*1.3,70+r()*90,-22),2.2+r()*2.2,1+r()*6.5,10+r()*4);
  for(let i=0;i<COUNT;i++){const a=-.15-(i+.5)/COUNT*2.84,R=62+r()*70;if(i%4===3)mk('narc',i,ring(3.25+r()*1.2,62+r()*60,-30),26+r()*10,3+r()*3,11+r()*3,yq(r()*6.3));else mk('narc',i,shell(i/COUNT),24+r()*13,.3+r()*6.2,10.5+r()*4,yq(r()*6.3))}
  for(let i=0;i<KC;i++)mk('clock',i,i%3?shell():ring(3.3+r()*1.2,75+r()*70,-18),5+r()*7,.5+r()*7,10+r()*5);
  W.clocks.forEach((g,i)=>{const o=mk('own',i,g.position,1,2.8+i*.5,11+i*.3,g.quaternion.clone());o.g=g});
  const Mx=new THREE.Matrix4(),Rm=new THREE.Matrix4(),St=new THREE.Matrix4(),Hm=new THREE.Matrix4(),q=new Quat(),q2=new Quat(),e=new THREE.Euler(),d0=new V3(),nv=new V3(),pv=new V3(...NN.pivot),one=new V3(1,1,1),sv=new V3(),dd=new V3();
  const fall=(o,tau,out)=>{                                  // a shrinking spiral that flattens into the plane of the disk
    d0.copy(o.P0).sub(HOLE);const R0=d0.length(),f=1-Math.pow(tau,2.1),rr=Math.max(.001,f),ang=Math.min(7,2.3*(1/Math.sqrt(rr+.02)-.990));const h=d0.dot(HOLE_N);nv.copy(HOLE_N).multiplyScalar(h);d0.sub(nv).applyAxisAngle(HOLE_N,ang);const fl=1-ss(.35,.93,tau);d0.addScaledVector(HOLE_N,h*fl);d0.setLength(R0*rr);return out.copy(HOLE).add(d0)};
  const place=(o,t,rise,T)=>{
    let tau=(t-o.t0)/o.dur;if(V.void<=0||t<0)tau=0;if(tau>1&&(V.loop||V.t<20)){o.n++;o.t0=t+r()*2;const a=r()*6.283,R=330+r()*130;o.P0.set(HOLE.x+Math.cos(a)*R,HOLE.y+(r()-.35)*160,HOLE.z+Math.sin(a)*R*.6+60);tau=0}const gone=tau>=1;tau=Math.max(0,Math.min(1,tau));fall(o,tau,o.P);
    let S=o.S;const d=o.P.distanceTo(HOLE);if(o.stand&&!o.n){o.P.y-=(1-rise)*44;S*=rise>0?1:0}else if(tau<=0)S=0;if(o.n||o.free)S*=ss(0,.12,tau);const near=ss(27,80,d);S*=gone?0:Math.max(0,near);if(V.cam&&!o.stand&&V.on)S*=ss(16,62,o.P.distanceTo(V.cam));const age=Math.max(0,t-o.t0);
    q.setFromAxisAngle(o.ax,(o.stand?ss(0,2.5,age):1)*o.w*age).multiply(o.q0);if(o.kind==='own'){if(tau<=0)return;o.g.visible=!gone;o.g.position.copy(o.P);o.g.quaternion.copy(q);o.g.scale.setScalar(Math.max(.001,S*mix(1,3.2,ss(0,.45,tau))));return}
    dd.copy(HOLE).sub(o.P).normalize();const k=1.9*(1-ss(40,190,d));Mx.compose(o.P,q,sv.setScalar(Math.max(.0001,S)));if(k>.01){const a=[dd.x,dd.y,dd.z];St.set(1+k*a[0]*a[0],k*a[0]*a[1],k*a[0]*a[2],0,k*a[1]*a[0],1+k*a[1]*a[1],k*a[1]*a[2],0,k*a[2]*a[0],k*a[2]*a[1],1+k*a[2]*a[2],0,0,0,0,1);Mx.setPosition(0,0,0).premultiply(St);Mx.setPosition(o.P)}   // tides: drawn out toward the hole
    if(o.kind==='narc'){Rm.makeTranslation(0,-.42,0);Mx.multiply(Rm);nm[0].setMatrixAt(o.i,Mx);nm[1].setMatrixAt(o.i,Mx);const l=.5+.5*Math.sin(T*.8+o.ph),b=.5+.5*Math.sin(T*.37+o.ph*2);Hm.compose(pv,q2.setFromEuler(e.set(-.46*l,-.25*l+.18*b,.10*b)),one);Mx.multiply(Hm);nm[2].setMatrixAt(o.i,Mx);nm[3].setMatrixAt(o.i,Mx)}
    else if(o.kind==='clock')km.setMatrixAt(o.i,Mx);else colm[o.kind==='col0'?0:1].setMatrixAt(o.i,Mx)};
  // how the big ones leave
  const paths=[];const path=(x,z,s)=>{const c=new THREE.CatmullRomCurve3([new V3(x,-46,z+3),new V3(x,-14,z+1),new V3(x,22,z-3),new V3(x*.95-6,60,z-24),new V3(x*.55-38,104,z-95),new V3(-118+s*34,146+s*16,-262),new V3(HOLE.x+62,HOLE.y+22,-352),new V3(HOLE.x+38,HOLE.y-10,-455),new V3(HOLE.x-34,HOLE.y-6,-462),new V3(HOLE.x-14,HOLE.y+3,-428),HOLE.clone()]);c.arcLengthDivisions=500;return{curve:c,len:c.getLength(),ref:new V3(.12,1,.85).normalize()}};
  V.send=(i,o)=>{const b=V.beasts[i];Object.assign(b,{on:true,t:-(o.wait||0),o,mode:o.mode||'tower',hit:0,dive:0,roared:0});if(b.mode==='leap')b.path=path(o.x,o.z,o.s||0)};
  V.reset=()=>{V.on=false;V.t=0;V.void=0;V.loop=false;V.walk1=V.walk2=0;V.next=9;for(const b of V.beasts){b.on=false;b.root.visible=false}for(const s of V.splashes)s.g.visible=false;for(const o of items){if(o.n||o.moved){o.n=0;o.P0.copy(o.H);o.t0=o.T;o.moved=0}if(o.kind==='own'){o.g.position.copy(o.H);o.g.quaternion.copy(o.q0);o.g.scale.setScalar(1)}}U.uVoid.value=0};
  for(const o of items){o.H=o.P0.clone();o.T=o.t0}
  V.start=()=>{V.on=true;V.t=0};
  const Hpx=()=>renderer.domElement.height;
  V.update=(dt,T,deep,me)=>{
    const rise=ss(.55,.98,deep);if(V.on)V.t+=dt;V.void=V.on?ss(0,5.5,V.t):0;U.uVoid.value=V.void;const h=Hpx();for(const s of V.splashes)s.tick(dt,h);
    for(const b of V.beasts){if(!b.on)continue;b.t+=dt;if(b.t<0)continue;b.root.visible=true;const o=b.o;
      if(b.mode==='leap'){const end=b.leap(b.t,b.path);if(!b.hit&&b.head.y>-.5){b.hit=1;splash(o.x,o.z,1.15);V.sound?.roar(.9)}if(end){b.on=false;b.root.visible=false}continue}
      b.tower(b.t,o);if(!b.hit&&b.head.y>-.8){b.hit=1;splash(o.x,o.z,1)}if(!b.roared&&b.t>2.35){b.roared=1;V.sound?.roar(o.loud||1)}if(!b.dive&&b.t>o.dur-1.35){b.dive=1;splash(b.head.x*.5+o.x*.5,b.head.z*.5+o.z*.5,.72)}if(b.t>o.dur){b.on=false;b.root.visible=false}}
    const show=rise>0||V.on;for(const m of [...nm,km])m.visible=V.on;for(const m of colm)m.visible=show;if(show){for(const o of items)place(o,V.on?V.t:-1,rise,T);for(const m of [...nm,...colm,km])m.instanceMatrix.needsUpdate=true}
    const open=V.on?ss(1.2,6.5,V.t):0;bh.object.visible=open>.002;bh.object.scale.setScalar(Math.max(.01,HOLE_RS*open));bh.setTime(T);
    if(V.void>0){const v=V.void;scene.fog.color.lerp(FC,v);scene.fog.density=mix(scene.fog.density,.00055,v);const u=W.sea.material.uniforms;u.waterColor.value.lerp(WC,v);W.hm.opacity*=1-v;W.key.color.lerp(KC1,v);W.key.intensity=mix(W.key.intensity,1.55,v);W.hemi.color.lerp(HC,v);W.hemi.intensity=mix(W.hemi.intensity,.34,v);W.rim.color.setHex(0xffb060).lerp(RC,v);W.rim.intensity=mix(W.rim.intensity,1.7,v);W.rim.position.set(mix(20,-60,v),mix(50,60,v),mix(-120,-176,v));if(v>.5)scene.environment=W.envs[2];}
    V.sound?.hum(V.on?ss(0,7,V.t)*(V.quiet?.15:1):0);
  };
  const FC=hex('#0a3fae'),WC=hex('#021a66'),KC1=hex('#cfe4ff'),HC=hex('#5fa4ff'),RC=hex('#ffd7a0');
  return V;
}

// ---------- sound, made on the spot ----------
function makeSound(){
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;let c;try{c=new AC()}catch(e){return null}const out=c.createGain(),lim=c.createDynamicsCompressor();out.gain.value=.55;out.connect(lim);lim.connect(c.destination);
  const nb=c.createBuffer(1,c.sampleRate*3,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const ir=c.createBuffer(2,c.sampleRate*3.5,c.sampleRate);for(let k=0;k<2;k++){const q=ir.getChannelData(k);let l=0;for(let i=0;i<q.length;i++){l+=((Math.random()*2-1)-l)*.35;q[i]=l*Math.exp(-i/c.sampleRate*1.7)}}const rv=c.createConvolver();rv.buffer=ir;const wet=c.createGain();wet.gain.value=.75;rv.connect(wet);wet.connect(out);
  const noise=()=>{const s=c.createBufferSource();s.buffer=nb;s.loop=true;s.loopStart=0;s.start(0,Math.random()*2);return s},fil=(t,f,q=1)=>{const b=c.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;return b},env=(g,t,pts)=>{g.gain.setValueAtTime(.0001,t);for(const [a,v] of pts)g.gain.linearRampToValueAtTime(Math.max(.0001,v),t+a)};
  const S={c,splash(p){const t=c.currentTime+.01,n=noise(),f=fil('lowpass',5200),g=c.createGain();f.frequency.setValueAtTime(700,t);f.frequency.linearRampToValueAtTime(6200,t+.35);f.frequency.exponentialRampToValueAtTime(600,t+3.6);env(g,t,[[.06,.75*p],[.7,.42*p],[2,.16*p],[4,0]]);n.connect(f);f.connect(g);g.connect(out);g.connect(rv);n.stop(t+4.2);const o=c.createOscillator(),q=c.createGain();o.frequency.setValueAtTime(74,t);o.frequency.exponentialRampToValueAtTime(26,t+1.1);env(q,t,[[.03,.9*p],[1.3,0]]);o.connect(q);q.connect(out);o.start(t);o.stop(t+1.5)},
    roar(p){const t=c.currentTime+.01,D=2.5,mixg=c.createGain(),sh=c.createWaveShaper(),k=new Float32Array(512);for(let i=0;i<512;i++){const x=i/256-1;k[i]=Math.tanh(x*3.2)}sh.curve=k;for(const [f,g] of [[52,.5],[78.6,.34],[104.7,.22]]){const o=c.createOscillator(),a=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*.75,t);o.frequency.linearRampToValueAtTime(f*1.42,t+.45);o.frequency.linearRampToValueAtTime(f*1.2,t+1.5);o.frequency.exponentialRampToValueAtTime(f*.55,t+D);a.gain.value=g;o.connect(a);a.connect(mixg);o.start(t);o.stop(t+D+.1)}
      const n=noise(),na=c.createGain();na.gain.value=.55;n.connect(na);na.connect(mixg);n.stop(t+D);const am=c.createOscillator(),ag=c.createGain();am.frequency.setValueAtTime(23,t);am.frequency.linearRampToValueAtTime(31,t+D);ag.gain.value=.45;am.connect(ag);ag.connect(mixg.gain);am.start(t);am.stop(t+D);mixg.connect(sh);const g=c.createGain();env(g,t,[[.18,.75*p],[.6,.95*p],[1.6,.6*p],[D,0]]);for(const [f,q,a] of [[240,3,1],[620,4,.8],[1350,5,.35],[2600,3,.12]]){const b=fil('bandpass',f,q),x=c.createGain();b.frequency.setValueAtTime(f*.8,t);b.frequency.linearRampToValueAtTime(f*1.3,t+.5);b.frequency.linearRampToValueAtTime(f*.7,t+D);x.gain.value=a;sh.connect(b);b.connect(x);x.connect(g)}g.connect(out);g.connect(rv)},
    sigh(p){const t=c.currentTime+.01,n=noise(),m=c.createGain();env(m,t,[[.35,.55*p],[.9,.60*p],[1.7,.30*p],[2.9,0]]);for(const [f,q,a] of [[430,2.2,1],[980,3,.45],[2300,2.5,.16]]){const b=fil('bandpass',f*1.18,q),x=c.createGain();b.frequency.setValueAtTime(f*1.18,t);b.frequency.linearRampToValueAtTime(f*.70,t+2.7);x.gain.value=a;n.connect(b);b.connect(x);x.connect(m)}m.connect(out);m.connect(rv);n.stop(t+3.1)},
    hum(v){if(!S.h){if(v<=0)return;const g=c.createGain();g.gain.value=0;for(const [f,a] of [[32.7,.5],[49.2,.32],[65.6,.18],[98.6,.05]]){const o=c.createOscillator(),q=c.createGain();o.frequency.value=f;q.gain.value=a;o.connect(q);q.connect(g);o.start()}const n=noise(),f=fil('bandpass',180,.7),q=c.createGain();q.gain.value=.35;n.connect(f);f.connect(q);q.connect(g);g.connect(out);S.h=g}S.h.gain.setTargetAtTime(v*.42,c.currentTime,.6)}};
  return S;
}
