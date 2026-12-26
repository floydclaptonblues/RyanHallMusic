// The blue world and the deep end of time. The walk runs down -Z; uDeep goes 0 to 1 as one becomes the other.
const START=118,END=-52,GIANT={x:0,y:-3,z:-120,s:222};
const U={uTime:{value:0},uDeep:{value:0},uVoid:{value:0},uRide:{value:0}};
const middle=z=>7*Math.sin((z-START)*.037)*ss(START,START-30,z)*ss(END-4,END+38,z);
const SKY_GLSL=()=>VOID_GLSL+`uniform float uTime,uDeep,uVoid;const vec3 HD=normalize(vec3(-150.,128.,-430.));
float sh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453);}
float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sh(i),sh(i+vec2(1,0)),f.x),mix(sh(i+vec2(0,1)),sh(i+vec2(1,1)),f.x),f.y);}
float sf(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*sn(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}
vec3 clouds(vec3 c,float az,float h,float pane){vec2 u=vec2(az*2.1,h*4.6)+pane*vec2(3.7,1.3)+vec2(uTime*.004,0.);float big=sf(u*1.25+sf(u*2.1)*.55);float band=smoothstep(.62,.05,h);float cl=smoothstep(.50,.74,big+.10*band-.02+pane*.10);float lit=sf(u*1.25+vec2(.09,-.14)+sf(u*2.1)*.55);
 vec3 cc=mix(vec3(.018,.27,.76),vec3(.42,.98,.92),smoothstep(-.10,.12,big-lit+.03));return mix(c,cc,cl*.92);}
vec3 dreamSky(vec3 d){
 float az=atan(d.x,-d.z),h=max(0.,d.y);float pane=0.;
 vec3 c=mix(vec3(.05,.52,.80),vec3(.006,.17,.74),smoothstep(.0,.30,h));c=mix(c,vec3(.002,.055,.60),smoothstep(.25,.85,h));c=mix(c,mix(vec3(.30,.92,.86),vec3(.02,.38,.85),smoothstep(0.,.6,h)),pane*.8);
 vec3 r=clouds(c,az,h,pane);if(az>2.4)r=mix(r,clouds(c,az-6.28318,h,pane),smoothstep(2.4,3.14159,az));return r;}                                     // the two ends of the sky are blended where they meet
vec3 deepSky(vec3 d){
 float h=max(0.,d.y);vec3 c=mix(vec3(.050,.022,.085),vec3(.004,.004,.020),smoothstep(0.,.55,h));vec2 u=vec2(atan(d.x,-d.z)*1.6,d.y*3.);float a=atan(d.y-.36,d.x),r=length(vec2(d.x,d.y-.36));
 float sw=sf(vec2(cos(a+log(r+.05)*2.2),sin(a+log(r+.05)*2.2))*1.7+vec2(log(r+.05)*1.6-uTime*.012,3.));c+=vec3(.55,.24,.05)*pow(sw,3.2)*exp(-r*1.5)*1.7*step(d.z,.2);c+=vec3(.16,.06,.34)*pow(vf(d*3.6+4.)*1.05,2.2);c+=vec3(.62,.27,.06)*exp(-h*15.)*.42;
 vec3 g=floor(d*150.);float s=fract(sin(dot(g,vec3(12.98,78.23,37.71)))*43758.5);float s2=fract(s*91.7);vec3 f=fract(d*150.)-.5;c+=step(.985,s)*smoothstep(.42,.05,length(f))*(.35+.65*sin(uTime*(1.+s2*2.)+s2*40.)*.5+.3)*mix(vec3(.7,.8,1.),vec3(1.,.8,.5),s2)*1.3;return c;}
vec3 skyWalk(vec3 d){                                       // the night opens behind the giant and spreads outward
 float q=acos(clamp(dot(d,normalize(vec3(0.,.22,-1.))),-1.,1.))/3.14159;float e=smoothstep(q-.10,q+.10,uDeep*1.32-.12+.16*(sf(d.xy*4.+d.z*3.)-.5));vec3 a=dreamSky(d);if(e<=0.)return a;vec3 b=deepSky(d);return mix(a,b,e)+vec3(1.,.55,.18)*e*(1.-e)*.9;}
vec3 skyColor(vec3 d){                                       // then the blue void opens around the hole and takes the rest
 if(uVoid<=0.)return skyWalk(d);float q=acos(clamp(dot(d,HD),-1.,1.))/3.14159;float e=smoothstep(q-.05,q+.05,uVoid*1.24-.10+.12*(sf(d.xy*5.+d.z*4.)-.5)*step(uVoid,.999));if(e>=1.)return voidSky(d);return mix(skyWalk(d),voidSky(d),e)+vec3(.25,.80,1.)*e*(1.-e)*1.5;}
`;
const hgt=(()=>{const n=makeNoise(77),n2=makeNoise(12);return{n,n2,
  at(x,z){const e=Math.abs(x-middle(z)),plaza=5*Math.exp(-(((z-62)/9)**2))+8*Math.exp(-(((z-END+4)/13)**2))+3*Math.exp(-(((z-START-3)/10)**2)),w=3.1+plaza+.8*n(z*.12,3);const ends=ss(END-20,END-9,z)*(1-ss(START+8,START+17,z));
    let h=1.25+.22*n(x*.23,z*.23)*ss(0,3,e)+.05*n(x*.9,z*.9);const k=ss(w,w+3.6,e);h+=k*(n2(x*.33,z*.33)*1.5+.5*n2(x*.9,z*.9))*(1-ss(w+3,w+8,e));h=mix(h,-4,ss(w+1.6,w+8,e));return mix(-4,h,ends)},
  half(z){return 2.7+5*Math.exp(-(((z-62)/9)**2))+7*Math.exp(-(((z-END+4)/13)**2))+3*Math.exp(-(((z-START-3)/10)**2))}}})();
const ground=(x,z)=>hgt.at(x,z);

// stone that is blue and olive in the dream and obsidian with gold veins in the deep; the change follows the walk
function stone(col,rough=.9){
  const m=new THREE.MeshStandardMaterial({color:hex(col),roughness:rough,envMapIntensity:.5,vertexColors:false});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvW=(modelMatrix*wq).xyz;');
    s.fragmentShader='varying vec3 vW;uniform float uDeep,uTime;\n'+CLOTH_NOISE+s.fragmentShader.replace('#include <color_fragment>',`float n1=cn(vW*.22),n3=cn(vW*1.7),n4=cn(vW*7.),n5=cn(vW*26.);float strata=cn(vec3(vW.x*.3,vW.y*2.3+n3*1.6,vW.z*.3));
float dz=smoothstep(12.,-22.,vW.z+9.*(n1-.5));dz=max(dz,smoothstep(-60.,-90.,vW.z))*smoothstep(.02,.45,uDeep);float nearF=1./(1.+length(vViewPosition)*.035);
vec3 a=diffuseColor.rgb*(.42+.55*strata+.35*n3)*(.72+.35*n4+.25*n5);a=mix(a,vec3(.075,.10,.085)*(.5+n3),smoothstep(.35,.85,cn(vW*.13+n3*.5+n4*.2))*.55);
float v=smoothstep(.030,.0,abs(cn(vW*.9+n3*.9)-.5))*smoothstep(.35,.6,n1);vec3 b=vec3(.020,.017,.030)*(.5+n3+.5*n4);
diffuseColor.rgb=mix(a,b,dz);float gold=v*dz;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.5+.25*n4,dz);')
     .replace('#include <normal_fragment_maps>',`{float w=(n3*.35+n4*.10*nearF+n5*.022*nearF*nearF+strata*.25*nearF);vec3 ga=dFdx(-vViewPosition),gb=dFdy(-vViewPosition),gk=cross(gb,normal),gl=cross(normal,ga);float gd=dot(ga,gk);normal=normalize(abs(gd)*normal-sign(gd)*(dFdx(w)*gk+dFdy(w)*gl)*.55);}`)
     .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.,.50,.12)*gold*(.55+.3*sin(uTime*.8+vW.z*.4));')};
  m.customProgramCacheKey=()=>'stone';return m;
}
function rockGeo(seed,jag,sx,sy,sz){const n=makeNoise(seed),g=new THREE.SphereGeometry(1,40,28),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+jag*(n(x*1.7+z,y*1.7+5)+.5*n(x*4+3,y*4+z*3)+.25*n(x*9,z*9+y*7));p.setXYZ(i,x*k*sx,y*k*sy,z*k*sz)}g.computeVertexNormals();return g}
function spireGeo(seed){                                     // a cluster of tilted crystal blades, broken at the tips
  const r=rng(seed),n=makeNoise(seed),p=[],ix=[],SEG=28,H=22;
  for(let b=0;b<6;b++){const h=b?.35+r()*.5:1,w=(b?.22:.34)*(.7+r()*.5),fl=.42+r()*.3,ang=r()*3.14,ox=b?(r()-.5)*1.3:0,oz=b?(r()-.5)*.9:0,lx=.18+r()*.22+ox*.12,lz=(r()-.5)*.2,k=5+(r()*3|0),ph=r()*6,cut=.10+r()*.25,o=p.length/3;
    for(let i=0;i<=H;i++){const t=i/H,ledge=.06*Math.sign(n(t*9+b,3.3)),taper=Math.pow(1-t,.62)*(1+ledge)+.015;
      for(let j=0;j<=SEG;j++){const a=j/SEG*6.28318,f=Math.cos(3.14159/k)/Math.cos(((a+ph)%(6.28318/k))-3.14159/k),q=w*taper*f*(1+.13*n(Math.cos(a)*3+b,Math.sin(a)*3+t*7)),x=Math.cos(a)*q,z=Math.sin(a)*q*fl,y=h*t-(t>.9?cut*x:0)+.02*n(a*3,t*20);p.push(ox+(x*Math.cos(ang)-z*Math.sin(ang))*3.4+lx*3*t*t,y,oz+(x*Math.sin(ang)+z*Math.cos(ang))*3.4+lz*3*t*t);if(i<H&&j<SEG){const e=o+i*(SEG+1)+j;ix.push(e,e+SEG+1,e+1,e+1,e+SEG+1,e+SEG+2)}}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
function sprinkle(scene,geo,mat,list,cast=true){const m=new THREE.InstancedMesh(geo,mat,list.length),M=new THREE.Matrix4(),q=new Quat(),e=new THREE.Euler();list.forEach((a,i)=>{e.set(a.rx||0,a.ry||0,a.rz||0);m.setMatrixAt(i,M.compose(new V3(a.x,a.y,a.z),q.setFromEuler(e),new V3(a.s,a.sy||a.s,a.s)))});m.castShadow=cast;m.receiveShadow=true;m.frustumCulled=false;scene.add(m);return m}

function buildWorld(scene,renderer){
  const r=rng(31),W={spin:[],float:[],clocks:[],icons:[]};
  const dome=new THREE.Mesh(new THREE.SphereGeometry(4000,48,32),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 vD;\n'+SKY_GLSL()+'void main(){gl_FragColor=vec4(skyColor(normalize(vD)),1.);\n#include <encodings_fragment>\n}'}));dome.renderOrder=-10;scene.add(dome);W.dome=dome;
  scene.fog=new THREE.FogExp2(0x3aa0e0,.0016);
  const key=new THREE.DirectionalLight(0xffffff,2.6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);const sc=key.shadow.camera;sc.left=sc.bottom=-24;sc.right=sc.top=24;sc.near=5;sc.far=160;key.shadow.bias=-.0003;key.shadow.normalBias=.03;scene.add(key,key.target);
  const rim=new THREE.DirectionalLight(0xffb060,0);rim.position.set(20,50,-120);scene.add(rim);const hemi=new THREE.HemisphereLight(0x8fd0ff,0x12306a,.75);scene.add(hemi);const face=new THREE.PointLight(0xffe2c0,0,9,2);scene.add(face);Object.assign(W,{key,rim,hemi,face});
  // the way itself
  {const NX=150,NZ=460,g=new THREE.PlaneGeometry(56,212,NX,NZ);g.rotateX(-Math.PI/2);g.translate(0,0,(START+END)/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,ground(p.getX(i),p.getZ(i)));g.computeVertexNormals();const m=new THREE.Mesh(g,stone('#36587f'));m.receiveShadow=true;scene.add(m)}
  const side=(z,d)=>{const s=r()<.5?-1:1;return middle(z)+s*(hgt.half(z)+d)};
  const RK=[rockGeo(3,.30,1.15,.75,1),rockGeo(8,.36,1,.9,1.1)],mats=[stone('#3d6290'),stone('#24489c')];
  RK.forEach((g,k)=>{const L=[];for(let i=0;i<150;i++){const z=END-14+r()*(START-END+28),d=1.2+r()*7,x=side(z,d),s=.25+r()*r()*2.4;L.push({x,y:Math.max(-.8,ground(x,z))+s*.1,z,s,ry:r()*6.3,rx:r()*.6})}for(let i=0;i<70;i++){const a=r()*3.14159,R=30+r()*34;L.push({x:GIANT.x+Math.cos(a)*R*(r()<.5?-1:1),y:-.5+r()*1.5,z:GIANT.z+10+Math.sin(a)*R*.55,s:2+r()*6.5,ry:r()*6})}sprinkle(scene,g,mats[k],L)});
  const SP=[spireGeo(5),spireGeo(21),spireGeo(40)],sm=stone('#16369a',.75);
  SP.forEach((g,k)=>{const L=[];for(let i=0;i<9;i++){const z=START-18-r()*150,x=side(z,9+r()*26),h=6+r()*17;L.push({x,y:-3,z,s:h*.24,sy:h,ry:r()*6.3})}
    for(let i=0;i<8;i++){const h=30+r()*62,a=.2+i*.16;L.push({x:58+i*13+r()*10,y:-5,z:GIANT.z-20-r()*50+i*4,s:h*.21,sy:h,ry:r()*.9-.3})}for(let i=0;i<4;i++){const h=18+r()*26;L.push({x:-62-i*22-r()*12,y:-5,z:GIANT.z-30-r()*50,s:h*.25,sy:h,ry:2.6+r()})}sprinkle(scene,g,sm,L,k===0)});
  // round blue moons, on the rocks and in the air
  const moon=new THREE.MeshStandardMaterial({color:hex('#2f86f0'),roughness:.42,envMapIntensity:.8}),ball=new THREE.SphereGeometry(1,48,32);
  for(let i=0;i<34;i++){const z=START+4-r()*166,d=1.5+r()*9,x=side(z,d),s=.25+r()*r()*1.7,m=new THREE.Mesh(ball,moon);const air=i%3===0;m.position.set(x,air?4+r()*13:Math.max(-.5,ground(x,z))+s*.8,z);m.scale.setScalar(s);m.castShadow=true;scene.add(m);if(air)W.float.push({m,y:m.position.y,p:r()*6,a:.5+r()})}
  for(const [x,y,z,s] of [[44,50,-60,5],[52,9,-70,7],[63,16,-84,9],[-52,30,-30,3.4],[40,5,-62,4.5]]){const m=new THREE.Mesh(ball,moon);m.position.set(x,y,z);m.scale.setScalar(s);scene.add(m);W.float.push({m,y,p:x,a:1.4})}
  // the great curling wave of cloth
  {const C=new THREE.CatmullRomCurve3([[76,-8,-112],[94,18,-120],[112,58,-130],[100,100,-134],[64,120,-124],[24,116,-108],[-8,101,-94],[-32,86,-84]].map(a=>new V3(...a))),NU=170,NV=70,p=[],c=[],ix=[],T=new V3(),nn=makeNoise(9),A=hex('#1d5fd0'),B=hex('#2f7f8a'),D=hex('#7fe0f0'),K=hex('#0a2a86'),q=new THREE.Color();
    for(let i=0;i<=NU;i++){const u=i/NU,P=C.getPoint(u);C.getTangent(u,T);const side=new V3(.15,.1,1).cross(T).normalize(),up=new V3().crossVectors(T,side).normalize(),w=(20*ss(0,.18,u)+7)*Math.pow(1-u,.62)+.05;
      for(let j=0;j<=NV;j++){const v=j/NV*2-1,fold=Math.sin(v*17+u*5+3*nn(u*3,v*2))*(.055+.03*u),cup=.72*v*v;const o=P.clone().addScaledVector(side,v*w).addScaledVector(up,(cup+fold)*w*.55);p.push(o.x,o.y,o.z);const k=.5+.5*Math.sin(v*17+u*5+3*nn(u*3,v*2));q.copy(K).lerp(A,k).lerp(B,ss(-.2,.5,Math.sin(v*4+u*7))*.6).lerp(D,ss(.72,1,Math.abs(v))*.55*k);c.push(q.r,q.g,q.b);if(i<NU&&j<NV){const a=i*(NV+1)+j;ix.push(a,a+NV+1,a+1,a+1,a+NV+1,a+NV+2)}}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.55,envMapIntensity:.7});W.cloth=m;scene.add(new THREE.Mesh(g,m))}
  // little ships on the far water
  {const sail=new THREE.MeshStandardMaterial({color:hex('#12307c'),side:THREE.DoubleSide,roughness:1});for(let i=0;i<4;i++){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,3.4,.4,0,.4,8,0, -.4,.4,0,-2.6,.6,0,-.2,6.4,0, -3,-.4,0,3.6,-.4,0,2.4,-1.4,0, -3,-.4,0,2.4,-1.4,0,-2.2,-1.4,0],3));g.computeVertexNormals();const m=new THREE.Mesh(g,sail);m.position.set(-120-i*26,1,-130-i*17);m.scale.setScalar(1.4+.3*i);scene.add(m);W.float.push({m,y:1,p:i,a:.25})}}
  // clocks, gears and rings of the deep end of time
  const gold=new THREE.MeshStandardMaterial({color:hex('#d9983a'),metalness:.9,roughness:.32,envMapIntensity:1.3,emissive:hex('#5a2c06'),emissiveIntensity:.7}),dark=new THREE.MeshStandardMaterial({color:hex('#171126'),roughness:.35,metalness:.3}),ivory=new THREE.MeshStandardMaterial({color:hex('#c9b68c'),roughness:.6});
  const clock=(x,z,R,tilt,yaw,sink)=>{const g=new THREE.Group(),add=(q,m)=>{const e=new THREE.Mesh(q,m);e.castShadow=e.receiveShadow=true;g.add(e);return e};add(new THREE.CylinderGeometry(R,R,R*.12,64),ivory).rotation.x=Math.PI/2;add(new THREE.TorusGeometry(R,R*.085,14,72),gold);for(let i=0;i<12;i++){const a=i/12*6.283,e=add(new THREE.BoxGeometry(R*.045*(i%3?1:1.7),R*(i%3?.13:.21),R*.03),dark);e.position.set(Math.sin(a)*R*.8,Math.cos(a)*R*.8,R*.07);e.rotation.z=-a}
    [[.52,.055,-.06],[.76,.035,.31]].forEach(([l,w,v],i)=>{const h=new THREE.Group(),e=new THREE.Mesh(new THREE.BoxGeometry(R*w,R*l,R*.025),dark);e.position.y=R*l*.42;h.add(e);h.position.z=R*(.09+i*.02);h.rotation.z=r()*6;g.add(h);W.spin.push({o:h,v})});add(new THREE.SphereGeometry(R*.05,16,12),gold).position.z=R*.1;g.position.set(x,Math.max(-1,ground(x,z))+R*sink,z);g.rotation.set(tilt,yaw,r()*.5-.25);g.userData={y:g.position.y,R};W.clocks.push(g);scene.add(g);return g};
  for(const [z,d,R,t,y,s] of [[4,3.4,1.5,-.25,.5,.72],[-8,-4.6,2.4,-.3,-.35,.55],[-21,5.4,3.4,-.2,-.5,.5],[-30,-4.4,1.3,-.5,.6,.6],[-43,-10.5,4.6,-.16,.55,.48],[-46,11.5,3.8,-.22,-.6,.5]])clock(middle(z)+d+Math.sign(d)*.6,z,R,t,y,s);
  const halo=new THREE.Group();halo.position.set(0,44,GIANT.z-34);scene.add(halo);W.halo=halo;const hm=new THREE.MeshBasicMaterial({color:0xffa23c,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false,fog:false,toneMapped:false});W.hm=hm;
  [[58,1,60],[74,1.6,12],[92,.8,96]].forEach(([R,w,n],i)=>{const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.RingGeometry(R,R+w*.5,160),hm),new THREE.Mesh(new THREE.RingGeometry(R+w*5.4,R+w*5.8,160),hm));for(let k=0;k<n;k++){const a=k/n*6.283,m=new THREE.Mesh(new THREE.PlaneGeometry(w*.7*(k%5&&n>12?1:1.6),w*4*(k%5&&n>12?.5:1)),hm);m.position.set(Math.sin(a)*(R+w*3),Math.cos(a)*(R+w*3),0);m.rotation.z=-a;g.add(m)}halo.add(g);W.spin.push({o:g,v:[.02,-.035,.012][i]})});
  // things he makes: guitar, book, gear, microphone
  const ex=(s,d=.09)=>{const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:3,curveSegments:20});g.center();return g},icon=(geos,x,y,z,s)=>{const o=new THREE.Group();for(const g of geos)o.add(new THREE.Mesh(g,gold));o.position.set(x,y,z);o.scale.setScalar(s);scene.add(o);W.icons.push({o,y,s,p:r()*6})};
  {const b=new THREE.Shape();b.moveTo(0,-.95);b.bezierCurveTo(.75,-.95,.72,-.3,.38,-.12);b.bezierCurveTo(.3,-.02,.5,.42,.13,.42);b.lineTo(.06,.42);b.lineTo(.055,1.55);b.lineTo(.12,1.62);b.lineTo(.1,1.95);b.lineTo(-.1,1.95);b.lineTo(-.12,1.62);b.lineTo(-.055,1.55);b.lineTo(-.06,.42);b.lineTo(-.13,.42);b.bezierCurveTo(-.5,.42,-.3,-.02,-.38,-.12);b.bezierCurveTo(-.72,-.3,-.75,-.95,0,-.95);const h=new THREE.Path();h.absarc(0,-.2,.14,0,6.3,true);b.holes.push(h);icon([ex(b)],middle(-4)+7,6.2,-6,1.15)}
  {const l=s=>{const b=new THREE.Shape();b.moveTo(0,-.6);b.quadraticCurveTo(s*.45,-.45,s*.95,-.62);b.lineTo(s*.95,.6);b.quadraticCurveTo(s*.45,.78,0,.6);return ex(b,.06)},a=l(1),b=l(-1);a.translate(.5,0,0);b.translate(-.5,0,0);icon([a,b],middle(-16)-7,7,-17,1.1)}
  {const b=new THREE.Shape();for(let i=0;i<48;i++){const a=i/48*6.283,R=(i%4<2)?1:.8;b[i?'lineTo':'moveTo'](Math.cos(a)*R,Math.sin(a)*R)}const h=new THREE.Path();h.absarc(0,0,.36,0,6.3,true);b.holes.push(h);icon([ex(b,.2)],middle(-27)+8,7.4,-28,1.1)}
  {const a=new THREE.SphereGeometry(.36,24,16),b=new THREE.CylinderGeometry(.2,.12,1.3,20),c=new THREE.TorusGeometry(.33,.05,10,30);a.translate(0,.75,0);c.rotateX(1.57);c.translate(0,.55,0);icon([a,b,c],middle(-38)-8.5,7,-37,1.2)}
  // golden dust that drifts toward the giant
  {const n=1500,p=new Float32Array(n*3),s=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=(r()-.5)*70;p[i*3+1]=r()*26;p[i*3+2]=30-r()*120;s[i]=r()}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('seed',new THREE.BufferAttribute(s,1));
    const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'attribute float seed;uniform float uTime,uDeep;varying float vA;void main(){vec3 p=position;p.z=30.-mod(30.-p.z+uTime*(1.+seed*2.),120.);p.y+=sin(uTime*.5+seed*40.)*1.2;p.x+=sin(uTime*.3+seed*70.)*1.5;vec4 v=modelViewMatrix*vec4(p,1.);vA=uDeep*smoothstep(22.,-5.,p.z)*(.35+.65*sin(uTime*1.7+seed*90.)*.5+.3);gl_PointSize=clamp((26.+50.*seed)/max(1.,-v.z),1.,9.);gl_Position=projectionMatrix*v;}',fragmentShader:'varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.68,.28,vA*smoothstep(.5,.0,d));}'}));m.frustumCulled=false;scene.add(m)}
  // mirror sea
  {const S=256,n=makeNoise(5),h=new Float32Array(S*S),o=new Uint8Array(S*S*4);for(let j=0;j<S;j++)for(let i=0;i<S;i++)h[j*S+i]=fbm(n,i/S,j/S,5,5,1);for(let j=0;j<S;j++)for(let i=0;i<S;i++){const k=j*S+i,x=(h[j*S+(i+1)%S]-h[j*S+(i+S-1)%S])*5,y=(h[(j+1)%S*S+i]-h[(j+S-1)%S*S+i])*5,l=Math.hypot(x,y,1);o.set([128-127*x/l,128-127*y/l,128+127/l,255],k*4)}
    const t=new THREE.DataTexture(o,S,S,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
    W.sea=new THREE.Water(new THREE.PlaneGeometry(6000,6000),{textureWidth:640,textureHeight:640,waterNormals:t,sunDirection:new V3(.3,.6,.5),sunColor:0xffffff,waterColor:0x0b4fb0,distortionScale:1.6,fog:true});W.sea.rotation.x=-Math.PI/2;W.sea.material.uniforms.size.value=2.2;scene.add(W.sea)}
  const pm=new THREE.PMREMGenerator(renderer),envs=[0,1,2].map(v=>{const s=new THREE.Scene(),d=dome.clone();s.add(d);const old=U.uDeep.value;U.uDeep.value=Math.min(1,v);U.uVoid.value=v>1?1:0;const t=pm.fromScene(s,0,1,5000);U.uDeep.value=old;U.uVoid.value=0;return t.texture});W.envs=envs;
  const c0=new THREE.Color(),mixc=(a,b,t)=>c0.set(a).lerp(new THREE.Color(b),t);
  W.update=(dt,t,deep,p)=>{U.uTime.value=t;U.uDeep.value=deep;scene.environment=envs[deep>.5?1:0];const d2=ss(.15,.9,deep);
    key.color.copy(mixc('#f2fbff','#ffd9a8',d2));key.intensity=mix(2.5,1.15,d2);key.target.position.set(p.x,1,p.z);key.position.set(p.x-22,46,p.z+44);rim.intensity=1.15*d2;hemi.intensity=mix(.7,.36,d2);hemi.color.copy(mixc('#8fd0ff','#7a5fb8',d2));hemi.groundColor.copy(mixc('#12306a','#1a0e22',d2));face.intensity=.95+.05*d2;
    scene.fog.color.copy(mixc('#2f9fe6','#150b20',d2));scene.fog.density=mix(.0014,.0024,d2);W.sea.material.uniforms.time.value=t*.35;W.sea.material.uniforms.waterColor.value.copy(mixc('#0b56b8','#05040e',d2));W.sea.material.uniforms.sunColor.value.copy(mixc('#ffffff','#ff9c40',d2)).multiplyScalar(mix(.55,.35,d2));
    hm.opacity=.62*ss(.45,1,deep);W.cloth.color.copy(mixc('#ffffff','#8a5fa0',d2*.75));dome.position.x=0;
    for(const s of W.spin)s.o.rotation.z+=s.v*dt;for(const f of W.float)f.m.position.y=f.y+Math.sin(t*.5+f.p)*f.a*.35;for(const k of W.icons){k.o.rotation.y=t*.35+k.p;k.o.position.y=k.y+Math.sin(t*.7+k.p)*.35;k.o.scale.setScalar(Math.max(.001,k.s*ss(.12,.6,deep)))}const up=ss(.08,.7,deep);if(!W.free)for(const c of W.clocks){c.visible=up>0;c.position.y=c.userData.y-(1-up)*c.userData.R*2.6}};
  return W;
}
