// Ryan and the giant head. Both come from Easy3DCharacter2000's human base (MakeHuman, CC0): its body, skeleton, skin weights, curls and facial units.
// The clothes are shells lifted off that body; their cut, stripes, lapels and buttons are drawn by the shaders below, in the body's rest pose, in metres.
const V3=THREE.Vector3,Quat=THREE.Quaternion;
const ease=(a,b,r,dt)=>a+(b-a)*(1-Math.exp(-r*dt)),mix=(a,b,t)=>a+(b-a)*t,wrap=a=>{a%=6.28318;return a>3.14159?a-6.28318:a<-3.14159?a+6.28318:a};
const hex=c=>new THREE.Color(c).convertSRGBToLinear();
const bytes=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
function unpack(o){
  const q=new Uint16Array(bytes(o.pos)),p=new Float32Array(q.length);for(let i=0;i<q.length;i++)p[i]=o.lo[i%3]+q[i]*o.s;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const ix=bytes(o.idx);g.setIndex(new THREE.BufferAttribute(o.big?new Uint32Array(ix):new Uint16Array(ix),1));
  const n=new Int8Array(bytes(o.nor)),nf=new Float32Array(n.length);for(let i=0;i<n.length;i++)nf[i]=n[i]/127;g.setAttribute('normal',new THREE.BufferAttribute(nf,3));
  if(o.col){const c=new Uint8Array(bytes(o.col)),f=new Float32Array(c.length);for(let i=0;i<c.length;i++)f[i]=Math.pow(c[i]/255,2.2);g.setAttribute('color',new THREE.BufferAttribute(f,3))}
  if(o.si){g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint16Array(new Uint8Array(bytes(o.si))),4));const w=new Float32Array(new Uint8Array(bytes(o.sw)));for(let i=0;i<w.length;i+=4){const t=w[i]+w[i+1]+w[i+2]+w[i+3]||1;for(let k=0;k<4;k++)w[i+k]/=t}g.setAttribute('skinWeight',new THREE.BufferAttribute(w,4))}
  if(o.morph){g.morphTargetsRelative=true;g.morphAttributes.position=[];g.morphAttributes.normal=[];g.names=Object.keys(o.morph);const tmp=new THREE.BufferGeometry();tmp.setIndex(g.index);const base=(()=>{tmp.setAttribute('position',g.attributes.position);tmp.computeVertexNormals();return tmp.attributes.normal.array.slice()})();
    for(const k of g.names){const m=o.morph[k],d=new Int16Array(bytes(m.d)),f=new Float32Array(d.length),w=new Float32Array(d.length);for(let i=0;i<d.length;i++){f[i]=d[i]*m.s;w[i]=p[i]+f[i]}g.morphAttributes.position.push(new THREE.BufferAttribute(f,3));
      tmp.setAttribute('position',new THREE.BufferAttribute(w,3));tmp.deleteAttribute('normal');tmp.computeVertexNormals();const nn=tmp.attributes.normal.array,dn=new Float32Array(nn.length);for(let i=0;i<nn.length;i++)dn[i]=nn[i]-base[i];g.morphAttributes.normal.push(new THREE.BufferAttribute(dn,3))}}
  return g;
}
const CLOTH_NOISE=`float ch(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float cn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(ch(i),ch(i+vec3(1,0,0)),f.x),mix(ch(i+vec3(0,1,0)),ch(i+vec3(1,1,0)),f.x),f.y),mix(mix(ch(i+vec3(0,0,1)),ch(i+vec3(1,0,1)),f.x),mix(ch(i+vec3(0,1,1)),ch(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
function hairPlanes(D){                                       // the outlines of the curls, cut from the pictures and set through the head at four angles
  const S=D.photo.S,y0=(D.photo.foot-20)*S,y1=(D.photo.foot-157)*S,p=[],n=[],a=[],ix=[],si=[],sw=[],hb=D.joints.findIndex(j=>j.name==='Head');
  [0,1.571].forEach(t=>{const b=p.length/3,c=Math.cos(t),s=Math.sin(t);for(const u of [-1,1])for(const y of [y1,y0]){p.push(u*.152*c+.004*c,y,u*.152*s-.013);n.push(0,.9,.35);a.push(u,t);si.push(hb,0,0,0);sw.push(1,0,0,0)}ix.push(b,b+2,b+1,b+1,b+2,b+3)});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('slab',new THREE.Float32BufferAttribute(a,2));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));g.setIndex(ix);return g;
}
// Ryan's own four reference pictures (front, back, both sides) are projected onto a body built from their outlines.
function photoMaterial(D,tex,mask,reg){
  const F=D.photo,t=F.tiles,W={front:470,back:482,right:197,left:197,right2:197,left2:197},morph=reg===7,rough={1:.86,2:.88,3:.86,4:.86,5:.34,6:.62,7:.62,8:.72,9:.75}[reg];
  const m=new THREE.MeshStandardMaterial({skinning:true,morphTargets:morph,morphNormals:morph,roughness:rough,metalness:0,side:THREE.DoubleSide,envMapIntensity:reg===5?.35:.35});
  const view=(n,flip,axis,cx)=>`vec2 at_${n}(vec3 p){float x=clamp(${cx.toFixed(1)}${flip}p.${axis}/${F.S},${(t[n][1]+1.5).toFixed(1)},${(t[n][1]+W[n]-1.5).toFixed(1)});float y=${F.foot.toFixed(1)}-p.y/${F.S};return vec2((${t[n][0].toFixed(1)}+(x-${t[n][1].toFixed(1)})*2.)/${F.w.toFixed(1)},1.-(y-${F.Y0.toFixed(1)})*2./${F.h.toFixed(1)});}\n`;
  const c=F.cx,views=view('front','+','x',c.front)+view('back','-','x',c.back)+view('right','+','z',c.right)+view('left','-','z',c.left)+view('right2','+','z',c.right)+view('left2','-','z',c.left);
  const sd=reg===1||reg===2?'2':'';
  m.onBeforeCompile=s=>{s.uniforms.uPhoto={value:tex};s.uniforms.uHair={value:mask};
    s.vertexShader='varying vec3 vRest,vRN;varying vec2 vSlab;'+(reg===9?'':'attribute vec3 rest,restN;')+(reg===9?'attribute vec2 slab;':'')+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRest='+(reg===9?'position':'rest')+';vRN='+(reg===9?'normal':'restN')+';vSlab='+(reg===9?'slab':'vec2(0.)')+';');
    s.fragmentShader='varying vec3 vRest,vRN;varying vec2 vSlab;uniform sampler2D uPhoto,uHair;\n'+CLOTH_NOISE+views+s.fragmentShader.replace('#include <color_fragment>',reg===9?`\n#define HM(f) texture2D(uHair,vec2(f.x,1.-(1.-f.y)*${(F.h/320).toFixed(4)})).r\nvec3 p=vRest;float u=vSlab.x*.152;vec2 fa,fb;vec3 q=vec3(u+.004,p.y,0.),z=vec3(0.,p.y,u-.013);if(vSlab.y<.1||vSlab.y>2.){fa=at_back(q);fb=at_back(q);}else{fa=at_right(z);fb=at_left(z);}if(vSlab.y>.5&&vSlab.y<1.)fa=fb=at_back(vec3(-u*.97,p.y,0.));vec2 f=gl_FrontFacing?fa:fb;if(HM(f)<.6||(vSlab.y>.1&&p.z>.035)||(p.y<1.80&&p.z>-.03&&abs(p.x)<.078))discard;diffuseColor.rgb=sRGBToLinear(vec4(texture2D(uPhoto,f).rgb,1.)).rgb*.74;`:reg===6?`vec3 hc=vec3(.385,.190,.122)*(.86+.22*cn(vRest*90.))*(.93+.12*cn(vRest*700.));diffuseColor.rgb=mix(hc,hc*vec3(1.02,.80,.76),smoothstep(.45,.7,cn(vRest*45.)));`:`
vec3 p=vRest,n=normalize(vRN);vec2 h=n.xz/max(.12,length(n.xz));float wf=pow(max(h.y,0.),3.)+.002,wb=pow(max(-h.y,0.),3.)+.001,wl=pow(max(h.x,0.),3.),wr=pow(max(-h.x,0.),3.);${reg===8?'wf=pow(wf,2.6)+1e-4;wb=pow(wb,2.6)+1e-4;wl=pow(wl,2.6);wr=pow(wr,2.6);':''}
${reg===2||reg===3||reg===4?'float outw=step(0.,h.x*p.x);wl*=outw;wr*=outw;':''}${reg===3||reg===4?'wf*=1.6;wb*=1.6;':''}${reg===7?'wf=pow(max(h.y,0.),1.4)*3.*smoothstep(-.01,.05,p.z)+.002;wl*=1.-smoothstep(.62,.35,abs(h.x));wr*=1.-smoothstep(.62,.35,abs(h.x));':''}${reg===1?'float up=smoothstep(1.53,1.56,p.y);wf*=1.+2.*step(.03,p.z)*step(abs(p.x),.064);':''}
${reg===8?`#define HM(f) texture2D(uHair,vec2(f(p).x,1.-(1.-f(p).y)*${(F.h/320).toFixed(4)})).r\nfloat w0=wf+wb+wl+wr;vec4 hs=vec4(HM(at_front),HM(at_back),HM(at_left),HM(at_right)),ws=vec4(wf,wb,wl,wr);vec4 us=hs*step(.10,ws/w0);float hk=max(max(us.x,us.y),max(us.z,us.w));wf*=hs.x;wb*=hs.y;wl*=hs.z;wr*=hs.w;w0=0.;if(hk<(p.y>1.885?.10:p.z<-.044?.0:.5))discard;if(wf+wb+wl+wr<.02)wb+=.02;`:''}
vec4 tx=texture2D(uPhoto,at_front(p))*wf+texture2D(uPhoto,at_back(p))*wb+${reg===1?'mix(texture2D(uPhoto,at_left2(p)),texture2D(uPhoto,at_left(p)),up)*wl+mix(texture2D(uPhoto,at_right2(p)),texture2D(uPhoto,at_right(p)),up)*wr':`texture2D(uPhoto,at_left${sd}(p))*wl+texture2D(uPhoto,at_right${sd}(p))*wr`};diffuseColor.rgb=sRGBToLinear(vec4(tx.rgb/(wf+wb+wl+wr),1.)).rgb;${reg===1?'vec3 sk0=tx.rgb/(wf+wb+wl+wr);if(p.y>1.578&&sk0.g>sk0.r*.665&&sk0.r>.34&&sk0.b<sk0.g*.95&&abs(p.x)<.078)discard;':''}diffuseColor.rgb*=${({5:'.32',8:'.78',9:'.74',7:'.60'})[reg]||'.62'}${reg===7?'*(1.-.34*smoothstep(.55,1.,abs(h.x))*smoothstep(1.80,1.74,p.y))':''};${reg===7?`{float ax=abs(p.x-.004);float hol=exp(-pow((ax-.046)/.017,2.)-pow((p.y-1.712)/.028,2.))*smoothstep(-.01,.04,p.z);float lm=dot(diffuseColor.rgb,vec3(.3,.6,.1));float sk=smoothstep(.02,.06,lm)*smoothstep(1.86,1.80,p.y);diffuseColor.rgb*=1.+.55*hol*sk;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.30,1.04,.90),sk);diffuseColor.rgb*=mix(vec3(1.),vec3(1.10,.95,.93),sk*exp(-pow((ax-.040)/.017,2.)-pow((p.y-1.728)/.016,2.)));}`:''}${reg===1||reg===3||reg===4?'if(!gl_FrontFacing)diffuseColor.rgb=vec3(.006);':''}
`);
    if(reg!==6&&reg<8)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`{float w=${reg===7?'cn(vRest*620.)*.00010':'(cn(vRest*vec3(900.,900.,900.))*.00022+cn(vRest*vec3(21.,13.,21.))*.0030)'};vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition),ka=cross(b,normal),kb=cross(normal,a);float dt=dot(a,ka);float fd=1.-smoothstep(2.,9.,length(vViewPosition));normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(w)*ka+dFdy(w)*kb)*fd);}`)};
  if(reg>=7){if(reg===9)m.side=THREE.DoubleSide;const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_begin>',`normal=normalize(mix(normal,vec3(0.,.25,.97),${reg>=8?'.5':'.38'}));\n#include <lights_fragment_begin>`)}}   // the pictures already hold the fine shading
  m.customProgramCacheKey=()=>'photo'+reg;return m;
}
function fillOut(k,g){
  const p=g.attributes.position,n=g.attributes.normal,N=p.count,ga=(x,c,r)=>Math.exp(-((x-c)*(x-c))/(r*r)),old=p.array.slice(),on=n.array.slice();
  g.setAttribute('rest',new THREE.BufferAttribute(old,3));g.setAttribute('restN',new THREE.BufferAttribute(on,3));
  const t=new THREE.BufferGeometry();t.setIndex(g.index);t.setAttribute('position',new THREE.BufferAttribute(old,3));t.computeVertexNormals();const n0=t.attributes.normal.array.slice();
  const w=p.array;
  if(k.startsWith('hand')){                                   // soften the tendons before adding flesh
    const ix=g.index.array,s=new Float32Array(N*3),c=new Float32Array(N);for(let q=0;q<5;q++){s.fill(0);c.fill(0);for(let i=0;i<ix.length;i+=3)for(let a=0;a<3;a++){const u=ix[i+a],v=ix[i+(a+1)%3];for(let d=0;d<3;d++){s[u*3+d]+=w[v*3+d];s[v*3+d]+=w[u*3+d]}c[u]++;c[v]++}for(let i=0;i<N;i++)if(c[i]>4&&old[i*3+1]>.90)for(let d=0;d<3;d++)w[i*3+d]+=.45*(s[i*3+d]/c[i]-w[i*3+d])}}
  for(let i=0;i<N;i++){const x=old[i*3],y=old[i*3+1],z=old[i*3+2],a=Math.abs(x-(k==='head'?.004:0));let o=0,dx=0,dy=0,dz=0;
    if(k==='head'){const f=ss(-.02,.03,z);
      o=f*(.0074*ga(a,.047,.017)*ga(y,1.716,.024)+.0028*ga(a,.032,.014)*ga(y,1.722,.020)+.0036*ga(a,.050,.018)*ga(y,1.688,.018)+.0024*ga(a,.060,.016)*ga(y,1.795,.022))+.0030*ga(y,1.640,.026)*ss(-.09,-.02,z)}
    else if(k.startsWith('hand')){const h=ss(.945,.985,y);o=mix(.0026,.0034,h)}
    else if(k==='jacket'){o=.0085*(1-ss(1.47,1.56,y));dz=z>0?.0075*ga(y,1.36,.13):-.004*ga(y,1.42,.12)}
    else if(k.startsWith('sleeve')){o=.0072*(1-.45*ss(1.12,1.02,y))}
    else if(k.startsWith('leg'))o=mix(.0025,.0085,ss(.18,.62,y));
    w[i*3]+=on[i*3]*o+dx;w[i*3+1]+=on[i*3+1]*o+dy;w[i*3+2]+=on[i*3+2]*o+dz}
  p.needsUpdate=true;t.setAttribute('position',p);t.deleteAttribute('normal');t.computeVertexNormals();const n1=t.attributes.normal.array,out=new Float32Array(N*3);for(let i=0;i<N;i++){const v=[0,1,2].map(d=>on[i*3+d]+n1[i*3+d]-n0[i*3+d]),l=Math.hypot(...v)||1;for(let d=0;d<3;d++)out[i*3+d]=v[d]/l}g.setAttribute('normal',new THREE.BufferAttribute(out,3));return g;
}
function buildRyan(D,tex,mask){
  const bones=[],by={},rest={};D.joints.forEach(j=>{const b=new THREE.Bone(),p=D.joints.findIndex(k=>k.id===j.parent);b.name=j.name;by[j.name]=b;rest[j.name]=j.pos;if(p>=0){const q=D.joints[p].pos;b.position.set(j.pos[0]-q[0],j.pos[1]-q[1],j.pos[2]-q[2]);bones[p].add(b)}else b.position.fromArray(j.pos);bones.push(b)});
  const root=new THREE.Group();root.add(bones[0]);root.updateMatrixWorld(true);const sk=new THREE.Skeleton(bones),I=new THREE.Matrix4(),mats={};
  const put=(g,m)=>{const s=new THREE.SkinnedMesh(g,m);s.bind(sk,I);s.frustumCulled=false;s.castShadow=s.receiveShadow=true;root.add(s);return s};
  let bg,body;for(const k of ['jacket','sleeve.L','sleeve.R','hand.L','hand.R','leg.L','leg.R','shoe.L','shoe.R','head','hair']){const g=fillOut(k,unpack(D[k])),r=D[k].reg,m=put(g,mats[r]=mats[r]||photoMaterial(D,tex,mask,r));if(k==='head'){bg=g;body=m}if(k==='hair')put(hairPlanes(D),photoMaterial(D,tex,mask,9))}
  const hp=rest.Head,pin=m=>{m.position.set(-hp[0],-hp[1],-hp[2]);m.castShadow=true;by.Head.add(m);return m};
  // aviators, laid over the ones in the picture
  const S=D.photo.S,X0=(509.5-D.photo.cx.front)*S,Y0=(D.photo.foot-97.5)*S,Z0=(556-D.photo.cx.right)*S,G=new THREE.Group(),wire=new THREE.MeshStandardMaterial({color:hex('#7c6f5c'),metalness:.95,roughness:.3,envMapIntensity:1}),glass=new THREE.MeshStandardMaterial({color:0x020202,metalness:0,roughness:.1,envMapIntensity:.7,side:THREE.DoubleSide});
  const lens0=[[-15.2,8.6],[-12,11.6],[-5,12.8],[4,12.6],[11,11],[15.4,7.6],[16.4,1.5],[15,-6],[10.5,-12.2],[3.5,-15.2],[-3.5,-14],[-9.5,-8.5],[-13.5,-1.5]],lens=lens0.map(([x,y])=>[x*.965,y*.95]);   // outline in picture px, outer side positive
  for(const m of [1,-1]){const c=[X0+m*20.4*S,Y0],pts=new THREE.CatmullRomCurve3(lens.map(([x,y])=>new V3(m*x*S,y*S,-.0085*Math.pow((x+15)/31,2)-(y<0?.0045*Math.pow(-y/15,2):0))),true).getPoints(64).slice(0,64),cv=new THREE.CatmullRomCurve3(pts,true),tb=new THREE.Mesh(new THREE.TubeGeometry(cv,96,.0009,6,true),wire);tb.position.set(c[0],c[1],Z0);G.add(tb);
    const lp=[0,0,.0012],li=[];pts.forEach(q=>lp.push(q.x,q.y,q.z));for(let i=0;i<64;i++)li.push(0,i+1,(i+1)%64+1);const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));lg.setIndex(li);lg.computeVertexNormals();const l=new THREE.Mesh(lg,glass);l.position.copy(tb.position);G.add(l);
    G.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(X0+m*36*S,Y0+4.5*S,Z0-.009),new V3(X0+m*39*S,Y0+4.8*S,Z0-.016),new V3(X0+m*39.5*S,Y0+4.8*S,Z0-.07),new V3(X0+m*39*S,Y0+3*S,Z0-.10)]),20,.0010,6),wire))}
  for(const [y,z] of [[11.4,.0015],[5.2,.003]])G.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(X0-6.2*S,Y0+y*S,Z0-.001),new V3(X0,Y0+(y+.5)*S,Z0+z),new V3(X0+6.2*S,Y0+y*S,Z0-.001)]),10,.0009,6),wire));pin(G);

  const leg=s=>{const h=rest['Hip'+s],k=rest['Knee'+s],a=rest['Ankle'+s],d1=[k[1]-h[1],k[2]-h[2]],d2=[a[1]-k[1],a[2]-k[2]];return{s,hip:h,ank:a,l1:Math.hypot(...d1),l2:Math.hypot(...d2),a1:Math.atan2(d1[1],d1[0]),a2:Math.atan2(d2[1],d2[0]),dx:a[0]-h[0]}},L=[leg('.L'),leg('.R')];
  for(const g of L)by['Hip'+g.s].rotation.order='ZXY';for(const s of ['.L','.R']){by['Shoulder'+s].rotation.order='XZY'}
  const morph=k=>bg.names.indexOf(k);
  // two-bone reach: put a wrist at a point given relative to the chest, elbow swung toward a direction
  const rv=(a,b)=>new V3(rest[b][0]-rest[a][0],rest[b][1]-rest[a][1],rest[b][2]-rest[a][2]),tw=new V3(),pl=new V3(),d1=new V3(),d2=new V3(),qp=new Quat(),qs=new Quat(),qe=new Quat(),qt=new Quat(),AX=new V3();
  const seg={'.L':[rv('Shoulder.L','Elbow.L'),rv('Elbow.L','Wrist.L')],'.R':[rv('Shoulder.R','Elbow.R'),rv('Elbow.R','Wrist.R')]};
  const tA_=new V3(),hF=new V3(),hN=new V3(),hB=new V3(),mA=new THREE.Matrix4(),qh=new Quat(),qr={},sideOf={'.L':1,'.R':-1},ax0={};
  for(const q of ['.L','.R']){const f=rv('Wrist'+q,'MiddleTip'+q).normalize(),t=rv('Wrist'+q,'Thumb2'+q);t.addScaledVector(f,-t.dot(f)).normalize();const n=new V3().crossVectors(f,t).multiplyScalar(sideOf[q]),b=new V3().crossVectors(f,n);qr[q]=new Quat().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f,n,b)).invert();ax0[q]=seg[q][1].clone().normalize()}
  const reach=(s,G)=>{const w=G.w,S=by['Shoulder'+s],E=by['Elbow'+s],W_=by['Wrist'+s],[a0,b0]=seg[s],l1=a0.length(),l2=b0.length(),C=by.Chest,cr=rest.Chest,we=1-Math.pow(1-Math.min(1,w),2);   // the elbow folds first, so the arm is never raised straight
    tw.set(G.p[0]-cr[0],rest['Shoulder'+s][1]+G.p[1]-cr[1],G.p[2]+rest['Shoulder'+s][2]-cr[2]);C.localToWorld(tw);S.parent.updateMatrixWorld(true);S.parent.worldToLocal(tw);tw.sub(S.position);
    const D=Math.min(tw.length(),(l1+l2)*.97);tw.normalize();pl.fromArray(G.e);pl.addScaledVector(tw,-pl.dot(tw)).normalize();const c=(l1*l1+D*D-l2*l2)/(2*l1*D),q=Math.sqrt(Math.max(0,1-c*c));
    d1.copy(tw).multiplyScalar(c*l1).addScaledVector(pl,q*l1);d2.copy(tw).multiplyScalar(D).sub(d1).normalize();d1.normalize();qs.setFromUnitVectors(tA_.copy(a0).normalize(),d1);qt.copy(qs).invert();d2.applyQuaternion(qt);qe.setFromUnitVectors(ax0[s],d2);
    // turn the hand: its turn about the forearm is shared with the forearm, the way a real one is
    hF.fromArray(G.F).normalize();hN.fromArray(G.N);hN.addScaledVector(hF,-hN.dot(hF)).normalize();hB.crossVectors(hF,hN);qh.setFromRotationMatrix(mA.makeBasis(hF,hN,hB)).multiply(qr[s]);        // in the chest's frame
    qp.copy(S.parent.quaternion).multiply(qs).multiply(qe).invert().multiply(qh);const k=ax0[s],dot=qp.x*k.x+qp.y*k.y+qp.z*k.z;let an=2*Math.atan2(dot,qp.w);if(an>Math.PI)an-=2*Math.PI;if(an<-Math.PI)an+=2*Math.PI;qt.setFromAxisAngle(k,an*.62);qe.multiply(qt);qp.premultiply(qt.invert());
    S.quaternion.slerp(qs,w);E.quaternion.slerp(qe,we);W_.quaternion.slerp(qp,w);S.updateMatrixWorld(true)};
  // fingers: curl is how far they close, spread is how far they part, thumb how far it folds in
  const FG=['Index','Middle','Ring','Pinky'],own=[.25,.06,-.11,-.22],hold={'.L':[.30,.12,.25],'.R':[.30,.12,.25]};
  const fingers=(s,c,sp,th)=>{const m=sideOf[s];FG.forEach((f,i)=>{const k=c*(1+.16*i),a=own[i]*(1-sp);by[f+'1'+s].rotation.set(a,0,-m*k*.75);by[f+'2'+s].rotation.set(0,0,-m*k*1.05);by[f+'3'+s].rotation.set(0,0,-m*k*.7)});by['Thumb1'+s].rotation.set(th*.35,m*-th*.5,-m*th*.35);by['Thumb2'+s].rotation.set(th*.5,0,-m*th*.2);by['Thumb3'+s].rotation.set(th*.5,0,0)};
  return{root,by,body,rest,morph,fingers,ph:0,speed:0,x:0,z:0,yaw:0,look:0,lookY:0,talk:0,smile:0,gest:0,y:0,act:{up:0,turn:0,tilt:0,heart:0,clasp:0,open:0,guard:0,lean:0,gape:0,breath:0,wave:0},wv:0,
    pose(dt,t,groundAt){
      const v=Math.abs(this.speed),dir=this.speed<0?-1:1,A=this.act,act=Math.min(1,v/.9),run=ss(2.4,4.2,v),f=.62+.27*v,S=v/f*(1-.15*run),duty=mix(.62,.46,run);this.ph+=dt*f*act*dir;const cy=this.ph*6.28318;
      const gy=groundAt(this.x,this.z);this.y=ease(this.y,gy,14,dt);const bob=(-Math.cos(cy*2)*(.018+.02*run)-.012-.03*run)*act;
      root.position.set(this.x,this.y+bob,this.z);root.rotation.y=this.yaw;const br=Math.sin(t*(1.6+1.1*A.breath))*(.012+.026*A.breath);
      by.Hips.rotation.set(.02*act+.12*run,Math.sin(cy)*.09*act,Math.cos(cy)*.035*act);by.Spine.rotation.set(.015*act+br*.4-.10*A.lean-.03*A.up,-Math.sin(cy)*.07*act,-Math.cos(cy)*.03*act);by.Chest.rotation.set(-br-.02-.12*A.lean-.05*A.up+.10*A.clasp,-Math.sin(cy)*.09*act+A.turn*.22,0);
      {const L=this.look+A.up*.34+A.lean*.10,Y=this.lookY+A.turn*.75;by.Neck.rotation.set(-L*.4,Y*.4+Math.sin(cy)*.03*act,A.tilt*.4);by.Head.rotation.set(-L*.6-.02*act,Y*.6+Math.sin(cy)*.03*act,Math.sin(t*.5)*.015+A.tilt*.6)}
      root.updateMatrixWorld(true);const fw=[Math.sin(this.yaw),Math.cos(this.yaw)],T=new V3();
      L.forEach((g,i)=>{const p=((this.ph+(i?.5:0))%1+1)%1;let sz,lift=0,m=0;if(p<duty){const u=p/duty;sz=S*duty*(.5-u);m=ss(.6,1,u)*.55*act-(1-ss(0,.14,u))*.25*act}else{const u=(p-duty)/(1-duty),e=u*u*(3-2*u);sz=S*duty*(-.5+e);lift=(Math.sin(Math.PI*Math.pow(u,.75))*(.07+.14*run)+.06*(1-u)*(1-u))*act;m=(.55*(1-u)+.55*Math.sin(Math.PI*u)*(.4+run)-.25*u)*act}
        if(p<duty&&m>0)lift=.13*Math.sin(m)*.75;const lx=g.ank[0]*mix(.80,.60,act),lz=g.ank[2]+sz,X=this.x+fw[0]*lz+fw[1]*lx,Zz=this.z+fw[1]*lz-fw[0]*lx;T.set(X,mix(gy,groundAt(X,Zz),1)+g.ank[1]+lift,Zz);by.Hips.worldToLocal(T);const o=by['Hip'+g.s].position,dx=T.x-o.x,dy=T.y-o.y,dz=T.z-o.z,ay=-Math.hypot(dx,dy);let D2=Math.min(Math.hypot(ay,dz),(g.l1+g.l2)*.9992);
        const al=Math.atan2(dz,ay),q=Math.acos(Math.max(-1,Math.min(1,(g.l1*g.l1+D2*D2-g.l2*g.l2)/(2*g.l1*D2)))),f1=al-q,ky=g.l1*Math.cos(f1),kz=g.l1*Math.sin(f1),f2=Math.atan2(D2*Math.sin(al)-kz,D2*Math.cos(al)-ky),t1=wrap(f1-g.a1),t2=wrap(f2-g.a2-t1);
        by['Hip'+g.s].rotation.set(t1,0,Math.atan2(dx,-dy)-Math.atan2(g.dx,g.l1+g.l2));by['Knee'+g.s].rotation.x=t2;by['Ankle'+g.s].rotation.x=wrap(m-t1-t2);by['Toe'+g.s].rotation.x=-Math.max(0,m)*.7;
        const side=i?-1:1,sw=-Math.cos(cy+(i?Math.PI:0))*act,ge=this.gest,gs=Math.sin(t*1.7+i)*.08;
        by['Shoulder'+g.s].rotation.set(-sw*(.42+.35*run)*(1-ge)-ge*(.24+gs),0,-side*(.27-.05*run-ge*.12+br));by['Elbow'+g.s].rotation.set(-.16-.75*run-Math.max(0,sw)*.28-ge*(.82+gs*1.5),-side*ge*.25,-side*(.03-ge*.1));by['Wrist'+g.s].rotation.set(-.05,side*-ge*.7,0);by['Clavicle'+g.s].rotation.z=side*.04*Math.sin(t*1.6)});
      this.arms(t,dt);
      const w=body.morphTargetInfluences;w[morph('talk')]=this.talk;w[morph('smile')]=this.smile;w[morph('talk')]=Math.max(this.talk,A.gape*.8);
    },
    // hands placed where the feeling puts them: on the heart, held together, half open, thrown up in alarm, raised in one great wave
    arms(t,dt){
      const A=this.act,wt=A.wave;this.wv=wt>.02?this.wv+dt:0;root.updateMatrixWorld(true);const sh=.5+.5*Math.sin(t*9.3)*.12*A.breath;
      const tr=Math.sin(t*7.1)*.004*A.breath,sweep=Math.sin(Math.max(0,this.wv-1.5)*1.75)*ss(1.4,2.4,this.wv);
      for(const [s,m] of [['.L',1],['.R',-1]]){
        const goals=[];                                        // w weight; p wrist in metres from the middle of the shoulder line; e elbow; F fingers; N palm; h curl, spread, thumb
        if(A.clasp>.01)goals.push({w:A.clasp,p:[m*.062,-.415+tr,(m>0?.225:.200)+.085*Math.max(0,-A.lean)+.05*Math.max(0,-A.up)],e:[m*.9,-.5,-.45],F:[-m*.62,-.72,.18],N:[-m*.25,-.10,-1],h:[.32,.05,.3]});
        if(A.open>.01)goals.push({w:A.open,p:[m*(.36+.02*Math.sin(t*.7+m)),-.37+.015*Math.sin(t*.9+m*2),.20],e:[m*.45,-.8,-.55],F:[m*.38,-.42,.80],N:[-m*.35,.62,.62],h:[.26,.35,.2]});
        if(A.heart>.01&&m<0)goals.push({w:A.heart,p:[-.055,-.205+tr,.170],e:[-.85,-.75,.0],F:[.86,.50,.02],N:[-.10,.05,-1],h:[.13,.12,.15]});
        if(A.guard>.01)goals.push({w:A.guard,p:[m*(.18+(m>0?.03:0)),(m>0?-.13:-.06),.30],e:[m*.75,-.9,-.1],F:[-m*.12,.95,.10],N:[-m*.12,.05,1],h:[.20,.55,.05]});
        // the great wave: elbow out and bent, forearm upright, open palm toward her, the forearm swinging slowly from side to side
        if(wt>.01&&m<0){const w=ss(0,.22,wt),u=ss(.12,.55,wt),v=ss(.42,.96,wt),f=.05+.26*sweep*v,L=(a,b,c)=>mix(mix(a,b,u),c,v);
          goals.push({w,p:[L(-.055,-.225,-.345+.285*Math.sin(f)),L(-.205,-.035,.135+.285*Math.cos(f)),L(.170,.205,.06)],e:[-1,L(-.75,-.95,-.10),-.05],F:[L(.86,.10,Math.sin(f*1.25)),L(.50,1,Math.cos(f)),.02],N:[L(-.10,.35,.05),L(.05,.05,.22),L(-1,.25,1)],h:[.12,.45,.0]})}
        const H=hold[s],T=[.30,.12,.25];for(const G of goals){reach(s,G);for(let i=0;i<3;i++)T[i]=mix(T[i],G.h[i],G.w)}
        for(let i=0;i<3;i++)H[i]=ease(H[i],T[i],8,dt);fingers(s,...H)}
    }};
}

// ---------- the giant ----------
// brows, eye make-up and lips, drawn in the head's own rest pose (metres; ax is the distance from the middle)
const PAINT=`vec3 mk=vec3(0.);if(vRest.z>.06&&vRest.y>1.505&&vRest.y<1.62&&ax<.066)mk=texture2D(uPaint,vec2(ax/.066,(vRest.y-1.505)/.115)).rgb;mk*=skinP;float lipM=mk.r;
gc=mix(gc,mix(vec3(.026,.120,.47),vec3(.115,.028,.095),warm),lipM*.85);
gc=mix(gc,mix(vec3(.010,.035,.20),vec3(.05,.015,.07),warm),mk.b*.74);
gc=mix(gc,mix(vec3(.004,.016,.085),vec3(.018,.008,.022),warm),min(1.,mk.g*1.4)*.84);`;
function buildGiant(D,U){
  const g=unpack(D),part=new Uint8Array(bytes(D.part)),turn=new Uint8Array(bytes(D.turn)),n=part.length,si=new Uint16Array(n*4),sw=new Float32Array(n*4),pt=new Float32Array(n);
  for(let i=0;i<n;i++){const t=turn[i]/255;si[i*4+1]=1;sw[i*4]=1-t;sw[i*4+1]=t;pt[i]=part[i]}
  g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));g.setAttribute('part',new THREE.BufferAttribute(pt,1));g.setAttribute('ao',new THREE.BufferAttribute(new Uint8Array(bytes(D.ao)),1,true));g.computeVertexNormals();
  const m=new THREE.MeshStandardMaterial({color:0xffffff,skinning:true,morphTargets:true,morphNormals:true,roughness:.44,metalness:.06,side:THREE.DoubleSide,envMapIntensity:.55});
  const im=new Image(),pt2=new THREE.Texture(im);pt2.anisotropy=8;im.onload=()=>{pt2.needsUpdate=true};im.src=D.paint.img;
  const uShut={value:new THREE.Vector2()},uBare={value:0};m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.uniforms.uPaint={value:pt2};s.uniforms.uShut=uShut;s.uniforms.uBare=uBare;
    s.vertexShader='attribute float part,ao;varying float vPart,vAo;varying vec3 vRest,vWorldP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;vPart=part;vAo=ao;').replace('#include <project_vertex>','#include <project_vertex>\nvWorldP=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader='varying float vPart,vAo;varying vec3 vRest,vWorldP;uniform sampler2D uPaint;\n'+CLOTH_NOISE+SKY_GLSL()+`
uniform vec2 uShut;uniform float uBare;
vec2 cell(vec3 p){vec3 b=floor(p),f=fract(p);float a=9.,c=9.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){vec3 g=vec3(i,j,k),o=vec3(ch(b+g),ch(b+g+7.7),ch(b+g+15.3)),r=g+o-f;float d=dot(r,r);if(d<a){c=a;a=d;}else if(d<c)c=d;}return sqrt(vec2(a,c));}
float gH(vec3 p){                                            // carved relief: cracks on scalp and cheek, a maze on the brow, combed grooves on nape and neck
 float n=cn(p*22.),h=0.;float nape=max(smoothstep(1.500,1.470,p.y+.050*smoothstep(.03,.075,p.z)),smoothstep(.0,-.055,p.z)*smoothstep(1.66,1.58,p.y));float gr=abs(fract((p.y*1.+.012*sin(atan(p.x,p.z)*5.+n*5.)+.006*n)*95.)-.5);h-=nape*smoothstep(.27,.12,gr)*1.3;
 float scalpM=max(smoothstep(1.618,1.688,p.y+.05*(n-.5)),smoothstep(.05,.0,p.z)*smoothstep(1.52,1.56,p.y))*(1.-nape);float ch1=smoothstep(.052,.074,abs(p.x)+.02*(n-.5))*smoothstep(.10,.055,p.z)*smoothstep(1.598,1.555,p.y+.02*(n-.5))*smoothstep(1.462,1.485,p.y)*(1.-nape);
 vec2 c=cell(p*vec3(74.,86.,74.)+n*1.4);float cm=max(scalpM,ch1*.9)*smoothstep(.02,.40,max(scalpM,ch1)+.7*(cn(p*31.+5.)-.5));float cr=smoothstep(.085*cm+.001,.012*cm,c.y-c.x)*step(.04,cm);h-=cr*(.26+.24*cm);
 float mz=smoothstep(1.625,1.645,p.y)*smoothstep(.06,.1,p.z);float mzl=abs(fract(cn(p*vec3(60.,44.,60.))*3.2)-.5);h-=0.*mzl*mz;return h;}
`+s.fragmentShader
     .replace('#include <color_fragment>',`float gh=gH(vRest);float warm=uDeep,ax=abs(vRest.x),face=smoothstep(.03,.075,vRest.z)*smoothstep(1.475,1.50,vRest.y);float skinP=1.-step(.5,vPart),tooth=step(.5,vPart)*step(vPart,1.5);
vec3 gc=mix(mix(vec3(.031,.200,.52),vec3(.010,.075,.37),smoothstep(-.02,.09,-vRest.z+.03)),mix(vec3(.098,.072,.215),vec3(.045,.032,.13),smoothstep(1.62,1.44,vRest.y)),warm);
gc*=1.-.88*clamp(-gh,0.,1.);float lidS=vRest.x>0.?uShut.x:uShut.y;vec2 cq=(vec2(ax,vRest.y)-vec2(.0155,1.5795))/vec2(.0085,.0060);float cor=lidS*exp(-dot(cq,cq))*face;
float blush=exp(-dot((vec2(ax,vRest.y)-vec2(.047,1.556))*vec2(38.,55.),(vec2(ax,vRest.y)-vec2(.047,1.556))*vec2(38.,55.)))*face;gc=mix(gc,mix(vec3(.10,.17,.62),vec3(.19,.075,.17),warm),blush*mix(.32,.27,warm));
`+PAINT+`
gc=mix(gc,mix(vec3(.46,.64,.78),vec3(.66,.58,.54),warm)*(1.-.72*smoothstep(.007,.021,ax))*mix(.72,1.,smoothstep(1.512,1.524,vRest.y))*mix(.035,1.,uBare),tooth);if(vPart>1.5)gc=mix(vec3(.008,.030,.13),vec3(.030,.014,.045),warm);
float back=smoothstep(.02,-.03,vRest.z)*smoothstep(1.60,1.63,vRest.y+.03*cn(vRest*16.))*skinP;float hole=step(.5,back)*step(-.35,gh);if(hole>.5)discard;
vec3 inner=vec3(0.);if(!gl_FrontFacing&&vPart<.5&&vRest.z<.05){gc=vec3(.002,.004,.02);vec3 q=normalize(vRest-vec3(0.,1.62,.03));float st=step(.985,ch(floor(q*46.)));inner=vec3(.5,.75,1.)*st+vec3(.05,.10,.35)*cn(q*5.)+vec3(.5,.25,.06)*warm*pow(cn(q*7.),3.);}
float occ=mix(1.,vAo,skinP);occ=smoothstep(.12,.95,occ);gc*=mix(mix(vec3(.10,.20,.46),vec3(.24,.14,.40),warm),vec3(1.),occ);
gc*=1.-.75*cor;diffuseColor.rgb=gc;`)
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness;roughnessFactor=mix(roughnessFactor,.40,lipM*skinP);roughnessFactor=mix(roughnessFactor,.22,tooth);')
     .replace('#include <normal_fragment_maps>',`{vec3 ga=dFdx(-vViewPosition),gb=dFdy(-vViewPosition),gk=cross(gb,normal),gl=cross(normal,ga);float gd=dot(ga,gk);normal=normalize(abs(gd)*normal-sign(gd)*(dFdx(gh)*gk+dFdy(gh)*gl)*.45);}`)
     .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
{vec3 wn=inverseTransformDirection(normal,viewMatrix),wv=normalize(cameraPosition-vWorldP);                       // a portrait light of her own: broad and soft from the upper left, cool fill, bright edge
reflectedLight.directDiffuse*=.42;reflectedLight.indirectDiffuse*=.55;reflectedLight.indirectSpecular*=.6;reflectedLight.directSpecular*=.55;
vec3 kd=normalize(vec3(-.50,.55,.72));float k=clamp(dot(wn,kd)*.70+.30,0.,1.);k*=k;float f=clamp(dot(wn,normalize(vec3(.75,.05,.6)))*.5+.5,0.,1.);
reflectedLight.directDiffuse+=diffuseColor.rgb*(mix(vec3(1.18,1.26,1.30),vec3(1.95,1.45,1.12),uDeep)*k+mix(vec3(.10,.22,.34),vec3(.30,.18,.42),uDeep)*f*f);
float ed=pow(1.-clamp(dot(wn,wv),0.,1.),3.5)*smoothstep(-.1,.8,wn.x+.35*wn.y);reflectedLight.directSpecular+=mix(vec3(.10,.42,.62),vec3(.85,.42,.18),uDeep)*ed*.38*smoothstep(.2,.8,vAo);float ff=smoothstep(.066,.088,vRest.z)*smoothstep(1.485,1.505,vRest.y)*skinP;float gz=mix(1.,smoothstep(.10,.55,dot(wn,wv)),ff);gz*=1.-.95*min(1.,cor*1.4);reflectedLight.directSpecular*=gz;reflectedLight.indirectSpecular*=mix(1.,gz,.8);}`)
     .replace('#include <emissivemap_fragment>',`vec3 wr=mat3(.80,.36,-.48,-.60,.48,-.64,0.,.80,.60)*vRest;wr+=.012*vec3(cn(wr*34.),cn(wr*34.+9.),cn(wr*34.+21.));float calm=1.-smoothstep(.035,.075,vRest.z)*smoothstep(1.655,1.632,vRest.y)*smoothstep(1.47,1.49,vRest.y);float win=smoothstep(.47,.68,cn(wr*17.+vec3(uTime*.02,40.,3.))*.75+cn(wr*39.)*.25)*skinP*calm*(1.-.5*uDeep)*step(-.3,gh)*smoothstep(1.47,1.5,vRest.y);float cw=cn(vRest*vec3(26.,34.,26.)+vec3(uTime*.03,0.,0.))*.6+cn(vRest*vec3(60.,75.,60.)+vec3(uTime*.05,2.,0.))*.4;vec3 sk=mix(mix(vec3(.01,.20,.80),vec3(.50,1.,.95),smoothstep(.42,.72,cw)),mix(vec3(.09,.03,.22),vec3(.95,.48,.14),smoothstep(.45,.8,cw)),uDeep);
diffuseColor.rgb*=1.-win*.72;totalEmissiveRadiance+=sk*win*.52*(1.-.45*uDeep)+inner;`)
     .replace('#include <tonemapping_fragment>',`if(vPart>1.5)gl_FragColor.rgb*=.30;if(tooth<.5){float L=(1.-.55*cor)*dot(gl_FragColor.rgb,vec3(.18,.52,.30));L*=mix(.62,1.75,uDeep);L*=.70+.55*smoothstep(.10,.55,L);                                   // the painting's own scale of blues, shadow to light
vec3 d1=mix(vec3(.003,.014,.055),vec3(.006,.095,.44),smoothstep(.0,.17,L));d1=mix(d1,vec3(.030,.32,.80),smoothstep(.13,.36,L));d1=mix(d1,vec3(.22,.74,1.02),smoothstep(.32,.66,L));d1=mix(d1,vec3(.80,1.18,1.25),smoothstep(.62,1.15,L));
vec3 n1=mix(vec3(.008,.004,.022),vec3(.060,.030,.17),smoothstep(.0,.10,L));n1=mix(n1,vec3(.24,.135,.42),smoothstep(.08,.26,L));n1=mix(n1,vec3(.72,.44,.58),smoothstep(.24,.55,L));n1=mix(n1,vec3(1.2,.86,.66),smoothstep(.5,1.,L));
gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(d1,n1,uDeep),mix(.86,.62,uDeep));gl_FragColor.rgb*=mix(vec3(1.),mix(vec3(.50,.62,.86),vec3(.92,.58,.72),uDeep),lipM*.75)*mix(vec3(1.),vec3(.35,.45,.62),mk.g*.7);}
#include <tonemapping_fragment>`)
     .replace('#include <fog_fragment>',THREE.ShaderChunk.fog_fragment.replace('fogColor, fogFactor','fogColor, fogFactor*.5'))};
  const root=new THREE.Group(),b0=new THREE.Bone(),b1=new THREE.Bone(),J=D.joints,piv=[0,J.Neck[1]+.02,J.Neck[2]+.012];b0.add(b1);b1.position.set(...piv);b1.rotation.order='YXZ';root.add(b0);root.updateMatrixWorld(true);
  const mesh=new THREE.SkinnedMesh(g,m);mesh.bind(new THREE.Skeleton([b0,b1]),new THREE.Matrix4());mesh.frustumCulled=false;mesh.castShadow=false;root.add(mesh);
  const eyes=D.eyes.map(e=>{const R=e.r*.985,q=new THREE.SphereGeometry(R,64,48);q.rotateX(Math.PI/2);const em=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.12,envMapIntensity:.35});
    em.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='varying vec3 vE,vEw;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\nvE=position/${R.toFixed(6)};vEw=(modelMatrix*vec4(position,1.)).xyz;`);
      s.fragmentShader='varying vec3 vE,vEw;uniform float uDeep;\n'+CLOTH_NOISE+s.fragmentShader.replace('#include <color_fragment>',`float a=acos(clamp(normalize(vE).z,-1.,1.)),an=atan(vE.y,vE.x),ir=.575,pu=.265,k=clamp((a-pu)/(ir-pu),0.,1.);
float fib=cn(vec3(cos(an)*14.,sin(an)*14.,k*1.6))*.6+cn(vec3(cos(an)*34.,sin(an)*34.,k*2.5+4.))*.4;vec3 dk=mix(vec3(.006,.030,.16),vec3(.05,.018,.045),uDeep),li=mix(vec3(.026,.160,.46),vec3(.30,.115,.035),uDeep);
vec3 iris=mix(dk,li,smoothstep(.25,.8,fib)*(.35+.65*smoothstep(.55,-.9,vE.y/sin(ir)))*(1.-.55*k));iris+=li*.6*exp(-pow((k-.16)/.10,2.));iris*=1.-.88*smoothstep(.70,1.,k);iris*=smoothstep(-.02,.10,k)*.95+.05;
vec3 scl=mix(vec3(.30,.47,.64),vec3(.44,.36,.42),uDeep);scl=mix(scl,scl*vec3(.45,.55,.75),smoothstep(.75,1.25,a));vec3 ec=mix(iris,scl,smoothstep(ir-.02,ir+.035,a));ec*=mix(.34,1.,smoothstep(.36,.08,vE.y));diffuseColor.rgb=ec*diffuse;`)
      .replace('#include <emissivemap_fragment>',`vec3 ev=normalize(cameraPosition-vEw),en=inverseTransformDirection(normal,viewMatrix),eh=normalize(ev+normalize(vec3(-.55,.62,.62)));float c1=smoothstep(.9770,.9825,dot(en,eh));eh=normalize(ev+normalize(vec3(.55,-.35,.75)));float c2=smoothstep(.975,1.,dot(en,eh));totalEmissiveRadiance+=vec3(2.3,2.4,2.5)*c1+mix(vec3(.10,.26,.34),vec3(.40,.22,.10),uDeep)*c2*.80;totalEmissiveRadiance*=diffuse*diffuse;`)};
    const o=new THREE.Mesh(q,em);o.position.set(e.c[0]-piv[0],e.c[1]-piv[1],e.c[2]-piv[2]);o.rotation.order='YXZ';b1.add(o);return o});
  const id=k=>g.names.indexOf(k),st={yaw:-1.35,pitch:.05,smile:.12,wL:0,wR:0,brow:0,sad:0,ex:0,ey:0};
  const aim={x:0,y:0,z:0,follow:0,yaw:-1.35,pitch:.04,smile:.12,brow:0,sad:0,rate:.9,muse:0,hold:false};let wink=null,blink=3;const T=new V3(),E=new V3();
  // her sorrow: the eyes lift, the head follows them to the sky, a breath in, a long breath out, and back to the horizon
  const mu={t:0,n:0,amt:0,y:0,p:0,done:false},SKY=[[-.20,-.25],[.10,-.35],[-.40,-.27],[.05,-.31]],CYC=12.5;let sig=null;const out={a:0,i:0};
  const NB=54,bp=new Float32Array(NB*4);for(let i=0;i<NB;i++){const r=k=>{const v=Math.sin((i+1)*12.9898*k)*43758.5453;return v-Math.floor(v)};bp.set([r(1),r(2.3),r(3.7),r(5.1)],i*4)}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(NB*3),3));bg.setAttribute('r',new THREE.BufferAttribute(bp,4));const bu={uAge:{value:99},uO:{value:new V3()},uD:{value:new V3(0,0,1)},uH:{value:700},uDeep:U.uDeep};
  const mist=new THREE.Points(bg,new THREE.ShaderMaterial({uniforms:bu,transparent:true,depthWrite:false,vertexShader:`attribute vec4 r;uniform float uAge,uH;uniform vec3 uO,uD;varying float vA;void main(){float t=uAge-r.x*2.1,l=3.2+r.y*1.6,k=clamp(t/l,0.,1.);float d=(1.-exp(-1.1*max(t,0.)))*(9.+r.y*8.);vec3 s=vec3(r.z-.5,r.w-.5,fract(r.z*7.3)-.5);vec3 p=uO+uD*d+s*(.8+d*.42)+vec3(0.,1.5*k*k,0.);vA=step(0.,t)*smoothstep(0.,.14,k)*pow(1.-k,1.6);vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(400.,(1.8+d*.55)*uH*projectionMatrix[1][1]*.5/max(1.,-v.z));}`,
    fragmentShader:`uniform float uDeep;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-d*d*3.2)-.04;if(a<=0.||vA<=0.)discard;gl_FragColor=vec4(mix(vec3(.80,.96,1.),vec3(.88,.74,.92),uDeep),a*vA*.13);}`}));mist.frustumCulled=false;mist.visible=false;mist.onBeforeRender=r=>{bu.uH.value=r.domElement.height};
  const bo=new V3(),bd=new V3(),breathAt=k=>{bo.set(0,1.5225-b1.position.y,.163-b1.position.z).applyMatrix4(b1.matrixWorld);bd.set(0,-.30,1).transformDirection(b1.matrixWorld);bu.uO.value.lerp(bo,k);bu.uD.value.lerp(bd,k).normalize()};
  const api={root,mesh,st,aim,mist,out,mu,onsigh:null,sigh(){if(!sig)sig={t:0,b:0}},muse(p){mu.t=p*CYC;mu.done=p>.44},still(){sig=null;out.a=out.i=0;bu.uAge.value=99;mist.visible=false},head:b1,names:g.names,
    wink(side='L',len=1.5){wink={side,t:0,len}},rest(len=2.6){wink={side:'both',t:0,len}},get winking(){return!!wink},
    update(dt,t){
      T.set(aim.x,aim.y,aim.z);root.updateMatrixWorld(true);const L=root.worldToLocal(T.clone()).sub(b1.position);const ty=Math.atan2(L.x,L.z),tp=-Math.atan2(L.y-.12,Math.hypot(L.x,L.z));
      const Y=mix(aim.yaw,ty*.86,aim.follow),P=mix(aim.pitch,tp*.62,aim.follow);
      mu.amt=ease(mu.amt,aim.muse*(1-aim.follow),1.2,dt);if(!aim.hold)mu.t+=dt;if(mu.t>=CYC){mu.t-=CYC;mu.n++;mu.done=false}const mq=mu.t/CYC,mk=aim.hold?1:ss(.10,.30,mq)*(1-ss(.80,.98,mq)),me_=aim.hold?1:ss(.05,.14,mq)*(1-ss(.74,.84,mq)),sk=SKY[mu.n%SKY.length];if(mq>.44&&!mu.done&&!aim.hold){mu.done=true;if(aim.muse>.5&&aim.follow<.3)api.sigh()}
      if(sig){sig.t+=dt;const q=sig.t;out.i=ss(0,1.25,q)*(1-ss(1.35,2.5,q));out.a=ss(1.3,1.9,q)*(1-ss(2.7,4.3,q));if(q>1.35&&!sig.b){sig.b=1;b1.updateMatrixWorld(true);breathAt(1);bu.uAge.value=0;mist.visible=true;api.onsigh&&api.onsigh()}if(q>4.4){sig=null;out.a=out.i=0}}
      if(mist.visible){bu.uAge.value+=dt;if(bu.uAge.value<3)breathAt(1-Math.exp(-3*dt));if(bu.uAge.value>7.2)mist.visible=false}
      mu.y=sk[0]*mk*mu.amt;mu.p=sk[1]*mk*mu.amt-.055*out.i+.085*out.a;mu.ey=((sk[0]>0?.09:-.20)*me_*(1-.55*mk))*mu.amt;mu.ep=(-.20*me_*(1-.45*mk))*mu.amt+.10*out.a*(1-aim.follow);st.yaw=ease(st.yaw,Y+mu.y+.018*Math.sin(t*.4),aim.rate,dt);st.pitch=ease(st.pitch,P*mix(1.,.72,aim.follow)+mu.p+.02*aim.follow+.01*Math.sin(t*.31),aim.rate,dt);st.smile=ease(st.smile,aim.smile,1.4,dt);st.brow=ease(st.brow,aim.brow*(1-aim.sad),2,dt);st.sad=ease(st.sad,aim.sad,1.1,dt);
      const roll=(wink&&wink.side!=='both'?(wink.side==='L'?1:-1)*.075*Math.sin(Math.PI*Math.min(1,wink.t/wink.len)):0)+(.055+.045*st.sad)*aim.follow+.012*Math.sin(t*.27);st.roll=ease(st.roll||0,roll,3,dt);b1.rotation.set(st.pitch,st.yaw,st.roll);b1.updateMatrixWorld(true);
      let w=0;if(wink){wink.t+=dt;const u=wink.t/wink.len;w=ss(0,.32,u)*(1-ss(.6,1,u));if(u>=1){st.wL=st.wR=0;wink=null}else if(wink.side==='both'){st.wL=st.wR=w*.94}else st['w'+wink.side]=w}
      blink-=dt;let bl=0;const lid=.30*out.a+.05*out.i*0;if(blink<.34&&!wink)bl=Math.sin(Math.PI*Math.max(0,blink)/.34);if(blink<=0)blink=3.5+Math.random()*4;
      const h=mesh.morphTargetInfluences;{const o=ss(.62,1,st.smile);h[id('smile')]=o;h[id('soft')]=Math.min(1,st.smile/.62)*(1-o)}h[id('winkL')]=Math.max(st.wL,bl,lid);h[id('winkR')]=Math.max(st.wR,bl,lid);h[id('brows')]=st.brow*(1-w*.5);h[id('talk')]=.20*out.a;uBare.value=h[id('smile')];if(st.smile<.05)h[id('soft')]=0;h[id('sad')]=st.sad;
      eyes.forEach(o=>{E.copy(T);b1.worldToLocal(E);E.x-=o.position.x*.12;E.y-=o.position.y;E.z-=o.position.z;let a=Math.atan2(E.x,E.z),b=-Math.atan2(E.y,Math.hypot(E.x,E.z));const k=aim.follow;a=Math.max(-.55,Math.min(.55,a))*k;b=Math.max(-.3,Math.min(.42,b))*k;a+=mu.ey;b+=mu.ep;o.rotation.y=ease(o.rotation.y,a,7,dt);o.rotation.x=ease(o.rotation.x,b,7,dt)});const shut=[Math.max(st.wL,bl,lid),Math.max(st.wR,bl,lid)];uShut.value.set(shut[0],shut[1]);eyes.forEach((o,i)=>{o.scale.setScalar(1-.17*shut[i]);const q=1-.93*ss(.55,.95,shut[i]);o.material.color.setScalar(q)});
    }};
  return api;
}
