// Runs the scene: her far-off gaze, the walk, the meeting, his line, then the void and the way back in.
{
const $=id=>document.getElementById(id),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const say=async(t,p)=>{$('loadText').textContent=t;$('loadBar').style.width=p+'%';await new Promise(r=>setTimeout(r,16))};
const CUT={look:7.7,rise:14.5,open:20.6,fall:28.0,last:36.0};             // the finale's camera changes, in seconds after he arrives
const PULL=CUT.last+5.4,DARK=[PULL+3.6,PULL+7],VOICE=DARK[1]-.5,BOX=VOICE+12;       // the camera leaves, the scene goes dark, then the far-off voice
const MEET=9.2,GAZE=-.70;                                                 // before his line: the beasts leap together, and only then does she look at him
const PACE=1.90,LEVEL=.85;                                                 // the walk is paced so the leap lands on the song's lift at 10:30, and the four beasts on the one at 10:52
const T0=13.03,T1=104.42,WALK0=42;                                         // when the walk begins and ends, in seconds of the film, and where on the way it begins
// how he walks: [second of the film, metres a second before scaling]. He stops, starts again, is startled, and slows to a procession.
const GAIT=[[13,0],[14.6,1.3],[17.2,1.2],[18.7,0],[21,0],[22.4,.8],[25,1.3],[29,1.35],[30.8,.55],[32.4,.5],[34.5,1.25],[39.8,1.4],[41.3,0],[43.2,0],[44.6,.7],[46.5,1.4],[51.2,1.5],[51.75,.2],[52.0,-1.05],[52.7,-.7],[53.2,0],[55.8,0],[57.4,.8],[60,1.4],[65,1.25],[67,.45],[69,.5],[71,1.2],[77,1.3],[84,1.1],[92,.95],[96.5,.7],[98.4,0],[100.8,0],[102,.55],[104.5,.4]];
// what he feels on the way: [second, what changes]. Each stays until the next.
const FEEL=[[13,{up:.25,breath:.3,gape:0}],[17.4,{up:.9,lean:.35,gape:.75}],[20.6,{up:.75,lean:.1,gape:.35}],[23.5,{gape:.15,up:.55,open:.25}],[26.2,{turn:.75,up:.5,tilt:-.10,gape:.45,open:0}],[28.6,{turn:-.7,tilt:.16,gape:.25}],[30.8,{turn:.1,up:.75,tilt:.20,gape:.1,smile:.55}],[33,{tilt:0,up:.6,smile:.75,turn:0}],
 [36.5,{smile:.3,up:.7,breath:.55}],[40.6,{up:1,lean:.25,gape:.6,heart:0,open:.45}],[43.4,{lean:0,open:0,clasp:.75,gape:.1}],[47,{clasp:.2,turn:.25}],[49.6,{clasp:0,turn:0}],
 [51.72,{guard:1,lean:1,gape:1,up:.35,turn:.35,breath:1,smile:0,snap:1}],[53.6,{guard:.45,lean:.5,up:.8,gape:.8}],[54.9,{guard:0,heart:1,lean:.15,gape:.35,smile:.8,turn:.6}],[57.4,{smile:.95,gape:.1,turn:.55,breath:.7}],[59.6,{heart:.0,turn:-.2,up:.6,smile:.6}],
 [62.5,{up:1,open:.8,gape:.55,turn:.55}],[65.4,{turn:-.6,up:1}],[68.2,{turn:0,gape:.3,open:.4,smile:.4}],[70.4,{open:0,heart:1,up:.75,breath:.9,smile:.55,gape:.25}],[73.4,{turn:.3,tilt:.08}],[75.4,{turn:-.15,smile:.75,tilt:0}],
 [78.6,{heart:.2,open:.55,up:.9,gape:.35,turn:0,smile:.35}],[84,{open:.2,clasp:.4,gape:.1}],[89,{clasp:1,open:0,heart:0,up:.75,breath:.8,smile:.25}],[97.6,{up:-1.7,lean:-.7,clasp:1}],[100.6,{up:1,lean:0,gape:.35}]];

async function start(kept){
  if(!window.THREE||!THREE.Water){$('loadText').textContent='The 3D engine did not load. Check your connection, then reload.';return}
  let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){$('loadText').textContent='This browser has 3D graphics (WebGL) turned off, so the scene cannot be drawn.';return}
  renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const view=$('view'),el=renderer.domElement;view.prepend(el);const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(45,1,.12,9000);
  // sound files are brought into memory first: the page's host refuses to stream them straight from a file
  const tune={got:0,all:9541089},bring=async(f,id,see)=>{const r=await fetch(f);if(!r.ok)throw new Error(f+' did not load');const parts=[],rd=r.body&&r.body.getReader?r.body.getReader():null;if(rd)for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);if(see)see.got+=value.length}else parts.push(await r.arrayBuffer());const e=$(id);e.src=URL.createObjectURL(new Blob(parts,{type:'audio/mpeg'}));e.load()};
  const voiceIn=bring('voice.mp3','voice').catch(e=>console.warn(e)),songIn=bring('song.mp3','song',tune).then(()=>{tune.ok=true},e=>{tune.bad=true;console.warn(e)});
  await say('Waking the giant…',12);const get=async f=>{const r=await fetch(f);if(!r.ok)throw new Error(f+' did not load');return r.json()};const gd=await get('giant.json');
  await say('Getting dressed…',35);const rd=await get('ryan.json'),TL=new THREE.TextureLoader(),pic=u=>new Promise((a,b)=>TL.load(u,a,null,()=>b(new Error(u+' did not load')))),photo=await pic('ryan.jpg'),curls=await pic('ryan-hair.png');photo.anisotropy=8;
  await say('Painting the sky…',55);const W=buildWorld(scene,renderer);await say('Filling the sea…',62);const Z=buildVoid(scene,renderer,U,W,{plesio:await get('plesio.json'),narc:await get('narcissus.json')});
  await say('Carving the face…',75);const giant=buildGiant(gd,U);giant.root.scale.setScalar(GIANT.s);giant.root.position.set(GIANT.x,GIANT.y-1.415*GIANT.s,GIANT.z);scene.add(giant.root);scene.add(giant.mist);giant.onsigh=()=>Z.sound?.sigh(.5);
  await say('Combing the curls…',88);const me=buildRyan(rd,photo,curls);scene.add(me.root);let ride=null,rideP=null;const loadRide=()=>rideP=rideP||get('ptero.json').then(D=>ride=buildRide({scene,cam,me,giant,W,Z,S,K,U,D,faceAt})).catch(e=>{rideP=null;throw e});
  const voice=$('voice'),dark=$('dark');

  const S={mode:'title',t:0,film:true,yaw:0,pitch:.13,dist:4.6,cut:0,deep:0,wall:0,winkAt:0,said:-1,fi:0,endCam:0,leapt:0,clk:0,sync:false,duck:1},K={};let T=0,paused=false;
  const place=()=>{Object.assign(me,{x:middle(WALK0),z:WALK0,yaw:Math.PI,speed:0,ph:0,look:0,lookY:0,talk:0,smile:0,gest:0});me.y=ground(me.x,me.z)};place();
  if(kept&&Number.isFinite(kept.z)){me.z=kept.z;me.x=kept.x;S.mode='walk';S.film=!!kept.film}
  window.claude?.hot?.snapshot?.(()=>S.mode==='walk'||S.mode==='roam'?{x:me.x,z:me.z,film:S.film}:{});
  const prog=()=>Math.max(0,Math.min(1,(WALK0-me.z)/(WALK0-END)));
  // in the film the walk keeps to the song: how far along he should be at each second
  const lane=(()=>{const v=t=>{for(let i=1;i<GAIT.length;i++)if(t<=GAIT[i][0]){const[a,x]=GAIT[i-1],[b,y]=GAIT[i],f=(t-a)/(b-a);return x+(y-x)*f*f*(3-2*f)}return 0},D=[0],h=1/60;for(let t=T0;t<T1;t+=h)D.push(D[D.length-1]+v(t)*h);const k=(WALK0-END-.88)/D[D.length-1];return{v:t=>v(t)*k,d:t=>D[Math.max(0,Math.min(D.length-1,Math.round((t-T0)/h)))]*k}})();
  const timed=()=>S.sync&&S.film&&S.mode==='walk',at=()=>timed()?Math.max(0,Math.min(1,(S.clk-T0)/(T1-T0))):prog();
  const want={up:0,turn:0,tilt:0,heart:0,clasp:0,open:0,guard:0,lean:0,gape:0,breath:0,wave:0,smile:.12};
  const feel=(dt,o,rate=2.2)=>{const A=me.act;for(const k in A)A[k]=ease(A[k],o[k]||0,k==='guard'&&o[k]>A[k]?9:k==='lean'&&o[k]>.8?8:k==='clasp'||k==='heart'||k==='open'?1.9:k==='wave'?1.15:rate,dt)};
  const head=new V3(),faceAt=()=>{giant.root.updateMatrixWorld(true);return head.set(0,.15,.09).applyMatrix4(giant.head.matrixWorld)};
  const pos=new V3(),tgt=new V3(),cp=new V3(0,6,60),ct=new V3(),tmp=new V3();let fov=45;
  // a camera with weight: it keeps its momentum, so it eases into and out of every move. After a cut it is already travelling with the shot.
  const vp=new V3(),vt=new V3(),lp=new V3(),lt=new V3(),mv=new V3();let vf=0,fresh=0;
  const glide=(x,v,p,w,dt)=>{const e=Math.exp(-w*dt);for(const a of ['x','y','z']){const d=x[a]-p[a],m=(v[a]+w*d)*dt;x[a]=p[a]+(d+m)*e;v[a]=(v[a]-w*m)*e}};
  const setCam=(p,t,f,k,dt)=>{if(dt<=0)return;const w=2*k;
    if(S.cut){cp.copy(p);ct.copy(t);fov=f;vp.set(0,0,0);vt.set(0,0,0);vf=0;S.cut=0;fresh=1}
    else{if(fresh){fresh=0;vp.copy(p).sub(lp).multiplyScalar(1/dt);vt.copy(t).sub(lt).multiplyScalar(1/dt);if(vp.length()>26)vp.setLength(26);if(vt.length()>30)vt.setLength(30)}glide(cp,vp,p,w,dt);glide(ct,vt,t,w,dt);const e=Math.exp(-w*dt),d=fov-f,m=(vf+w*d)*dt;fov=f+(d+m)*e;vf=(vf-w*m)*e}
    lp.copy(p);lt.copy(t)};
  const wide=()=>cam.aspect<.9?1.5:1;                        // tall phones need a longer lens throw

  function cameraWalk(dt){
    const s=at(),fx=Math.sin(me.yaw),fz=Math.cos(me.yaw),y=me.y;
    if(!S.film){const cy=Math.cos(S.pitch);pos.set(me.x+Math.sin(S.yaw)*cy*S.dist,y+1.45+Math.sin(S.pitch)*S.dist,me.z+Math.cos(S.yaw)*cy*S.dist);for(let f=1;f>.3;f-=.1){let hit=false;for(const c of W.clocks)if(c.visible&&pos.distanceTo(c.position)<c.userData.R*1.12+.4)hit=true;if(!hit)break;pos.set(me.x+Math.sin(S.yaw)*cy*S.dist*(f-.1),y+1.45+Math.sin(S.pitch)*S.dist*(f-.1),me.z+Math.cos(S.yaw)*cy*S.dist*(f-.1))}pos.y=Math.max(pos.y,ground(pos.x,pos.z)+.35,.4);tgt.set(me.x-Math.sin(S.yaw)*1.2,y+1.55,me.z-Math.cos(S.yaw)*1.2);setCam(pos,tgt,52,9,dt);return}
    const shot=s<.13?0:s<.24?1:s<.405?2:s<.52?3:s<.62?4:s<.71?5:s<.84?6:s<.912?7:8;if(shot!==S.shot){if(shot!==0)S.cut=1;S.shot=shot;S.st=0;S.from=0;S.q3=null;if([0,2,4,6].includes(shot))S.winkAt=T+(shot===0?5:2.6)}S.st+=dt;const q=S.st;
    if(shot===0){pos.set(me.x+.9,y+1.95,me.z+4.6);tgt.set(me.x*.6,y+4.2,me.z-14);setCam(pos,tgt,44,2.2,dt)}
    else if(shot===1){pos.set(me.x-1.5+q*.12,y+1.25,me.z-4.3);tgt.set(me.x,y+1.32,me.z);setCam(pos,tgt,36,4,dt)}
    else if(shot===2){pos.set(me.x+1.05,y+.55,me.z+2.7);const f=faceAt();tgt.copy(f).lerp(tmp.set(me.x,y+1.6,me.z),.0);tgt.set(mix(me.x,f.x,.35),y+9,me.z-26);setCam(pos,tgt,47,3,dt)}
    else if(shot===3){pos.set(me.x-3.6-q*.06,y+1.75,me.z+4.6);if(q>1.3){S.q3=S.q3||pos.clone();pos.copy(S.q3)}tgt.set(me.x+4.6,y+3.9,me.z-8.5);setCam(pos,tgt,54*(cam.aspect<.9?1.2:1),3,dt)}
    else if(shot===4){pos.set(me.x-1.0,y+2.05-q*.03,me.z+3.3);tgt.set(me.x*.5,y+7.5,me.z-22);setCam(pos,tgt,50,3,dt)}
    else if(shot===5){pos.set(me.x+.85,y+1.6,me.z-2.15);tgt.set(me.x-.12,y+1.55,me.z);setCam(pos,tgt,32,6,dt)}
    else if(shot===6){const zc=me.z+8.2;pos.set(middle(zc)-.5,y+1.25+2.1*ss(0,11,q),zc);tgt.set(me.x*.4,y+7.6,me.z-24);setCam(pos,tgt,56,2.2,dt)}
    else if(shot===8){const a=me.yaw-.38;pos.set(me.x+Math.sin(a)*(2.35-q*.05),y+1.22,me.z+Math.cos(a)*(2.35-q*.05));tgt.set(me.x+.04,y+1.46,me.z);setCam(pos,tgt,37*wide(),5,dt)}
    else{pos.set(me.x-.7,y+2.0+q*.12,me.z+4.4+q*.18);tgt.set(0,y+19+q*.7,GIANT.z+22);setCam(pos,tgt,60,2.5,dt)}
  }
  function walk(dt){
    let f=0,r=0;const free=S.mode==='roam';if(K.KeyW||K.ArrowUp)f++;if(K.KeyS||K.ArrowDown)f--;if(K.KeyD||K.ArrowRight)r++;if(K.KeyA||K.ArrowLeft)r--;if(stick){f-=stick.dy;r+=stick.dx}
    if((f||r)&&S.film){S.film=false;S.sync=false;S.yaw=me.yaw+Math.PI;S.pitch=.14;sync()}
    if(S.film&&!free){const zt=me.z-2.4,xt=middle(zt),d=wrap(Math.atan2(xt-me.x,zt-me.z)-me.yaw);me.yaw+=d*Math.min(1,dt*3);const left=me.z-END;if(timed()){const go=lane.v(S.clk)+Math.max(-.35,Math.min(.35,(lane.d(S.clk)-(WALK0-me.z))*.9));me.speed=ease(me.speed,go/Math.max(.7,Math.cos(me.yaw-Math.PI)),9,dt)}else me.speed=ease(me.speed,Math.min(1.35,.35+left*.55),1.6,dt)}
    else{const l=Math.min(1,Math.hypot(f,r)),run=K.ShiftLeft||K.ShiftRight;if(l>.08){const a=S.yaw+Math.PI+Math.atan2(-r,f);me.yaw+=wrap(a-me.yaw)*Math.min(1,dt*7)}me.speed=ease(me.speed,l>.08?l*(run?4.6:2):0,5,dt);if(me.speed<.03)me.speed=0}
    me.x+=Math.sin(me.yaw)*me.speed*dt;me.z+=Math.cos(me.yaw)*me.speed*dt;me.z=Math.max(END-3,Math.min(START+3,me.z));const m=middle(me.z),w=hgt.half(me.z)-.3;me.x=Math.max(m-w,Math.min(m+w,me.x));
    if(!free&&(timed()?S.clk>=T1:me.z<END+.9)){S.mode='end';S.t=-MEET;S.leapt=0;S.said=-1;S.film=true;S.shot=null;S.cut=1;sync()}
  }
  function glances(dt){                                      // while he walks she never looks at him; if he stays afterwards, she sometimes does
    const g=giant.aim,s=prog();S.wall-=dt;if(!S.film&&S.wall<=0){S.wall=11+Math.random()*7;S.winkAt=T+2.2}
    const due=S.winkAt-T,near=due<2.8&&due>-3.6;g.x=me.x;g.y=me.y+1.6;g.z=me.z;g.rate=.9;
    if(S.mode==='walk'){g.follow=ease(g.follow,0,1.6,dt);g.muse=1;g.hold=false;g.yaw=GAZE+.05*Math.sin(T*.11);g.pitch=-.03;g.smile=.03;g.sad=.22;g.brow=0}          // she is watching the far edge of space and does not see him
    else{g.muse=near?0:1;g.hold=false;g.follow=ease(g.follow,near?1:.12,1.6,dt);g.yaw=.30*Math.sin(T*.13)-.12;g.pitch=.05+.13*s;g.smile=near?.34:.10;g.sad=.6;g.brow=0}
    if(S.mode==='roam'&&due<=0&&due>-.2&&!giant.winking&&S.lastWink!==S.winkAt){S.lastWink=S.winkAt;giant.wink('L',1.9)}
    me.look=ease(me.look,near?.30+.35*s:.05+.12*s,2,dt);me.lookY=ease(me.lookY,near?Math.max(-.5,Math.min(.5,wrap(Math.atan2(GIANT.x-me.x,GIANT.z-me.z)-me.yaw))):0,2,dt);
    if(S.mode==='walk'){const tt=timed()?S.clk:T0+prog()*(T1-T0);if(tt<(S.ft||0)||S.fi===0){Object.assign(want,{up:0,turn:0,tilt:0,heart:0,clasp:0,open:0,guard:0,lean:0,gape:0,breath:0,wave:0,smile:.12});S.fi=0}S.ft=tt;while(S.fi<FEEL.length&&tt>=FEEL[S.fi][0])Object.assign(want,FEEL[S.fi++][1]);const w=S.film?1:.35;const o={};for(const k in want)o[k]=want[k]*(k==='guard'||k==='smile'?1:w);feel(dt,o);me.look=ease(me.look,.05,2,dt);me.lookY=ease(me.lookY,0,2,dt);me.smile=ease(me.smile,want.smile,2,dt)}
    else{feel(dt,{up:near?.4:.15,breath:.2});me.smile=ease(me.smile,near?.8:.12,2,dt)}}
  function opening(dt){
    const g=giant.aim,t=S.t,f=faceAt();
    if(S.mode==='title'){g.follow=0;g.muse=.6;g.hold=false;g.rate=.9;g.yaw=-1.32;g.pitch=-.02;g.smile=.03;g.sad=.22;g.brow=0;const a=-.10+.06*Math.sin(T*.12);pos.set(f.x+Math.sin(a)*128*wide(),17+Math.sin(T*.2),f.z+Math.cos(a)*128*wide());tgt.set(f.x-14/wide(),f.y-6,f.z-10);setCam(pos,tgt,42,1.2,dt);return}
    if(t<8.6){g.follow=0;g.muse=1;g.hold=false;g.rate=.75;g.yaw=mix(-1.32,GAZE,ss(.6,5,t));g.pitch=-.03;g.smile=.03;g.sad=.22;g.brow=0;const k=ss(0,5,t),a=mix(-.08,.10,k),d=mix(130,146,k)*wide();pos.set(f.x+Math.sin(a)*d,mix(17.5,31,k),f.z+Math.cos(a)*d);tgt.set(f.x,f.y-1.5,f.z);setCam(pos,tgt,25,1.4,dt)}
    else{vp.copy(cp);vt.copy(ct);vf=0;fresh=0;const u=(t-8.6)/4.4,e=u*u*(3-2*Math.min(1,u));g.follow=0;g.yaw=GAZE;S.p0=S.p0||cp.clone();S.t0=S.t0||ct.clone();const q=Math.min(1,e);tmp.set(me.x+.9,me.y+1.95,me.z+4.6);cp.lerpVectors(S.p0,tmp,q);cp.y+=Math.sin(q*Math.PI)*7;tmp.set(me.x*.6,me.y+4.2,me.z-14);ct.lerpVectors(S.t0,tmp,ss(0,1,q));fov=mix(25,44,q);vp.subVectors(cp,vp).multiplyScalar(1/Math.max(dt,.001));vt.subVectors(ct,vt).multiplyScalar(1/Math.max(dt,.001));lp.copy(cp);lt.copy(ct);if(u>=1){S.mode='walk';S.shot=0;S.st=0;S.from=1;S.winkAt=T+5.5;S.p0=S.t0=null;sync()}}
  }
  // the sea is not empty: one beside him in the blue, two ahead of him in the night, and now and then while he lingers
  function beasts(dt){
    if(S.mode==='walk'){const p=at();if(!Z.walk1&&p>.418&&p<.6){Z.walk1=1;const z=me.z-14,x=me.x+16;Z.send(0,{x,z,wait:.5,dur:8.4,yaw:Math.atan2(me.x-6-x,me.z-1-z),lean:.05});S.see={x,z,t:T+1.6,e:T+8}}
      if(0){Z.walk2=1;for(const [i,x,dz,w] of [[1,-17,-27,.9],[2,18,-31,2.1]]){const z=me.z+dz,X=middle(z)+x;Z.send(i,{x:X,z,wait:w,dur:8.8,yaw:Math.atan2(me.x-X,me.z-z),lean:x>0?-.12:.12})}S.see={x:middle(me.z)-14,z:me.z-26,t:T+2,e:T+6.5}}
      if(0){me.lookY=ease(me.lookY,Math.max(-1.1,Math.min(1.1,wrap(Math.atan2(S.see.x-me.x,S.see.z-me.z)-me.yaw))),4,dt);me.look=ease(me.look,.42,3,dt)}}
    else if(S.mode==='roam'){Z.next-=dt;if(Z.next<0){Z.next=11+Math.random()*9;const b=Z.beasts.findIndex(q=>!q.on);if(b>=0){const s=Math.random()<.5?-1:1,z=me.z-14-Math.random()*22,x=middle(z)+s*(24+Math.random()*8);Z.send(b,{x,z,dur:9,yaw:Math.atan2(me.x-x,me.z-z)})}}}
  }
  function finale(dt){
    const t=S.t,g=giant.aim,y=me.y;const hx=GIANT.x-me.x;me.speed=ease(me.speed,0,3,dt);me.yaw+=wrap(Math.atan2(hx,GIANT.z-me.z)-me.yaw)*Math.min(1,dt*2);me.x+=Math.sin(me.yaw)*me.speed*dt;me.z+=Math.cos(me.yaw)*me.speed*dt;
    const up=ss(CUT.open+1.5,CUT.open+3.5,t)*(1-ss(CUT.last-1,CUT.last+1.2,t));g.x=mix(me.x,HOLE.x,up*.42);g.y=mix(y+1.5,HOLE.y*.8,up*.6);g.z=mix(me.z,-40,up);const m=t+MEET,bye=t>PULL+2.2;
    g.follow=ease(g.follow,m<3.3||bye?0:1,m<3.3?1.6:bye?.7:1.5,dt);g.rate=m<3.3?.9:bye?.55:t<0?1.35:.9;g.muse=m<3.3||bye?1:0;g.hold=m<3.3;g.yaw=GAZE;g.pitch=-.03;g.brow=0;if(m>2.9&&!S.s1){S.s1=1;giant.sigh()}if(t>PULL+1.2&&!S.s2){S.s2=1;giant.muse(.5);giant.sigh()}g.smile=m<6.1?.03:t>CUT.rise&&t<CUT.last?.10:t>8.5&&t<CUT.rise?.58:.47;g.sad=m<3.6?.22:t>CUT.rise&&t<CUT.last?.5:1;
    if(m>=1.5&&!S.leapt){S.leapt=1;const tall=cam.aspect<.9,z=-66,X=tall?12:16.5;for(const [i,x] of [[0,-X],[1,X]])Z.send(i,{x,z,wait:0,dur:11.2,jump:12,yaw:Math.atan2(me.x-x,me.z-z+14),lean:-.12,mirror:x<0,loud:.9})}me.look=ease(me.look,t<0?.62:t>2.4&&t<CUT.look?.36:.6,1.4,dt);me.lookY=ease(me.lookY,0,2,dt);
    if(t>=VOICE&&!S.voice){S.voice=1;voice.currentTime=0;voice.volume=1;voice.muted=false;voice.play().catch(()=>{})}if(S.voice===1&&voice.currentTime>0)S.t=Math.max(t,VOICE+voice.currentTime);const vt=S.voice===1?S.t-VOICE:-1;
    S.night=ss(DARK[0],DARK[1],t);dark.style.opacity=S.night*.93;
    me.talk=ease(me.talk,0,8,dt);me.gest=ease(me.gest,0,3,dt);me.smile=ease(me.smile,m<4?0:t<1?.35:t<14?.6:.35,1.4,dt);
    // startled by the leap; then he looks, looks down, looks again, and raises his arm
    feel(dt,m<1.75?{up:1,clasp:.6,gape:.35,breath:.9}:m<3.4?{guard:1,lean:1,gape:1,up:.5,breath:1}:m<5.6?{guard:.15,lean:.3,up:1,gape:.8,breath:1,heart:.7}:t<.5?{up:1,heart:1,gape:.2,breath:.8}:t<1.5?{up:-1.0,heart:1,breath:.7,tilt:.06}:t<2.9?{up:1,heart:1,breath:.7}:t<12.6?{up:.95,wave:1,breath:.5}:t<CUT.open?{up:1,heart:1,gape:t>CUT.rise-.2?.6:0,lean:t>CUT.rise?.5:0,breath:.7}:{up:1,open:.5,gape:.4,breath:.5});
    if(S.stage<1&&t>=CUT.rise-.9){S.stage=1;const at=(i,x,z,w,dur,lean)=>Z.send(i,{x,z,wait:w,dur,yaw:Math.atan2(me.x-x,me.z-z+14),lean,loud:.8});const tall=cam.aspect<.9;at(0,tall?-9.5:-17,tall?-73:-63,.9,9.2,.10);at(1,tall?10:18,tall?-75:-65,1.7,9,-.10);at(2,-35,-88,2.6,9.4,.12);at(3,36,-92,3.4,9,-.12)}
    if(S.stage<2&&t>=CUT.open){S.stage=2;Z.start();W.free=true}
    if(S.stage<3&&t>=CUT.open+3.6){S.stage=3;[[-22,-78,0,0],[24,-84,.9,1],[-40,-96,1.9,-1],[38,-104,2.8,.5]].forEach(([x,z,w,q],i)=>Z.send(i,{mode:'leap',x,z,wait:w,s:q}))}
    Z.quiet=t>DARK[0];
    W.sea.visible=!(t>=CUT.fall&&t<CUT.last);
    const cutTo=n=>{if(S.endCam!==n){S.endCam=n;S.cut=1;S.st=0}S.st+=dt},q=S.st;
    if(m<5.4){cutTo(8);const sh=.10*Math.exp(-Math.abs(m-2.3)*1.5)*Math.sin(t*41);pos.set(me.x+3.2-m*.12,y+2.9+sh*.3,me.z+(cam.aspect<.9?34:20)-m*.5);tgt.set(sh*.4-(cam.aspect<.9?5:0),y+16.5,GIANT.z+24);setCam(pos,tgt,57*(cam.aspect<.9?1.2:1),2,dt)}
    else if(t<0){cutTo(9);const f=faceAt();pos.set(f.x*.4+3-S.st*.35,y+10,me.z+58-S.st*.8);tgt.set(f.x*.8,f.y-10,f.z);setCam(pos,tgt,29*wide(),1.5,dt)}
    else if(t<3.0){cutTo(1);const a=me.yaw+.50;pos.set(me.x+Math.sin(a)*(1.55-S.st*.04),y+1.58,me.z+Math.cos(a)*(1.55-S.st*.04));tgt.set(me.x-.03,y+1.68,me.z);setCam(pos,tgt,31*wide(),3,dt)}
    else if(t<CUT.look){cutTo(2);pos.set(me.x+1.75+S.st*.03,y+.72,me.z+2.9+S.st*.08);tgt.set(me.x+.75,y+7.0,me.z-13);setCam(pos,tgt,62*(cam.aspect<.9?1.2:1),3,dt)}
    else if(t<10){cutTo(10);const a=me.yaw+.42;pos.set(me.x+Math.sin(a)*(3.3-S.st*.10),y+1.35,me.z+Math.cos(a)*(3.3-S.st*.10));tgt.set(me.x-.10,y+1.72,me.z);setCam(pos,tgt,38*wide(),3,dt)}
    else if(t<CUT.rise){cutTo(3);const f=faceAt();pos.set(f.x*.4+2-S.st*.3,y+11,me.z+54-S.st*.9);tgt.set(f.x*.85,f.y-9,f.z);setCam(pos,tgt,27*wide(),1.5,dt);if(t>11.0&&S.play!==3){S.play=3;giant.wink('L',2.1)}}
    else if(t<CUT.open){cutTo(4);const k=t-CUT.rise,sh=.14*Math.exp(-Math.abs(k-1.2)*1.4)*Math.sin(t*41);pos.set(me.x+1.5+k*.35,y+2.6+k*.3+sh*.3,me.z+17-k*.6);tgt.set(sh*.4,y+17+k*.3,-84);setCam(pos,tgt,62*(cam.aspect<.9?1.25:1),3,dt)}
    else if(t<CUT.fall){cutTo(5);const k=t-CUT.open;pos.set(me.x-6-k*.3,y+8+k*1.9,me.z+58-k*1.2);tgt.set(-34-k*3.4,50+k*3.6,GIANT.z-20);setCam(pos,tgt,54*(cam.aspect<.9?1.25:1),1.6,dt)}
    else if(t<CUT.last){cutTo(6);const k=t-CUT.fall,a=.62-k*.055,R=258-k*13;pos.set(HOLE.x+Math.sin(a)*R,HOLE.y+46-k*3.4,HOLE.z+Math.cos(a)*R);tgt.set(HOLE.x+6,HOLE.y-4,HOLE.z);setCam(pos,tgt,46*(cam.aspect<.9?1.3:1),2.2,dt)}
    else if(t<PULL){cutTo(7);pos.set(me.x-9-S.st*.2,y+7,me.z+66);const f=faceAt();tgt.set(f.x*.5-17,f.y*.98,f.z);setCam(pos,tgt,40*wide(),1.5,dt);if(t>CUT.last+2.4&&S.play!==4){S.play=4;giant.rest(2.8)}}
    else{cutTo(7);const u=ss(PULL,PULL+10.5,t);pos.set(me.x-10-2*u,y+7+18*u,me.z+66+50*u);tgt.set(-20-22*u,44+16*u,GIANT.z);setCam(pos,tgt,mix(40*wide(),56,Math.min(1,u*2)),1.1,dt);if(t>BOX&&!S.done){S.done=1;Z.loop=true;$('fin').hidden=false}}
  }
  // ---------- his song, from 8:44 on ----------
  const song=$('song');let route=null;
  const startSong=()=>{if(!tune.ok||song.ended)return;S.want=true;try{const at=Math.min(S.clk,(song.duration||504)-1);if(Math.abs(song.currentTime-at)>1.5&&song.paused)song.currentTime=at}catch(_){}song.play()?.then?.(()=>{S.want=false},()=>{})};     // joins at the right bar if it arrives late
  const playSong=()=>{S.want=true;S.clk=0;try{song.currentTime=0}catch(_){}setLevel(0);startSong()};
  for(const k of ['pointerup','keyup'])addEventListener(k,()=>{if(S.want&&!paused&&song.paused)startSong()});                              // if the browser refused to play, the next touch or key starts it
  const setLevel=v=>{v=Math.max(0,Math.min(1,v));if(route)route.gain.value=v;else{song.volume=v;if(v>.1&&Math.abs(song.volume-v)>.05&&Z.sound&&self.origin!=='null'){try{const c=Z.sound.c;route=c.createGain();c.createMediaElementSource(song).connect(route);route.connect(c.destination);route.gain.value=v}catch(_){route=null}}}};       // some phones ignore volume, so there the level goes through the sound engine
  const mixSong=dt=>{const quiet=S.mode==='end'&&S.t>DARK[0]+1&&S.t<BOX;S.duck=ease(S.duck,quiet?.28:1,1.1,dt);if(!song.paused)setLevel(LEVEL*S.duck*Math.min(1,song.currentTime/.3))};
  const pace=()=>{if(!S.sync||S.voice||song.paused||song.ended||song.currentTime<.2)return 1;return 1+Math.max(-.2,Math.min(.3,(song.currentTime-S.clk)*.6))};                    // the picture keeps time with the music
  $('music').onclick=()=>{if(song.paused&&!song.ended&&!paused){song.muted=false;startSong()}else song.muted=!song.muted;for(const k of ['music','music2'])$(k).setAttribute('aria-pressed',!song.muted)};
  let away=false;document.addEventListener('visibilitychange',()=>{if(document.hidden){away=!song.paused;song.pause()}else if(away&&!paused){away=false;song.play()?.catch?.(()=>{})}});
  // ---------- input ----------
  let drag=null,stick=null;const sync=()=>{$('panel').hidden=!(S.mode==='walk'||S.mode==='roam');$('auto').setAttribute('aria-pressed',S.film);$('manual').setAttribute('aria-pressed',!S.film);$('auto').disabled=S.mode==='roam';$('title').hidden=S.mode!=='title';$('ride').hidden=$('flap').hidden=S.mode!=='ride';$('fly2').hidden=S.mode!=='roam';if(S.mode==='ride')$('fin').hidden=true};
  const reset=m=>{S.cut=1;if(ride?.on)ride.stop();if(ride)ride.fade=0;place();Object.assign(S,{mode:m,t:0,film:true,w0:0,p0:null,t0:null,shot:null,play:0,done:0,endCam:0,said:-1,cut:1});S.fi=0;S.ft=0;for(const k in me.act)me.act[k]=0;me.wv=0;S.stage=0;S.leapt=0;S.s1=S.s2=0;giant.still();giant.muse(.18);Z.reset();W.free=false;Z.quiet=false;W.sea.visible=true;voice.pause();S.voice=0;dark.style.opacity=0;$('words').classList.remove('far');$('words').textContent='';$('words').classList.remove('on');$('fin').hidden=true;me.talk=me.gest=0;S.clk=0;S.duck=1;S.sync=m==='open';if(m==='open'){playSong();voice.muted=true;voice.play()?.then?.(()=>{if(!S.voice){voice.pause();voice.currentTime=0}voice.muted=false}).catch(()=>{voice.muted=false});if(!Z.sound)Z.sound=makeSound();Z.sound?.c.resume?.();giant.st.yaw=-1.32;giant.aim.follow=0}sync()};
  $('begin').onclick=()=>{reset('open');S.cut=0};$('again').onclick=()=>reset('open');$('restart').onclick=()=>reset('open');
  $('stay').onclick=()=>{Z.loop=true;Z.quiet=false;W.sea.visible=true;$('fin').hidden=true;S.mode='roam';S.film=false;voice.pause();dark.style.opacity=0;$('words').classList.remove('on','far');S.yaw=me.yaw+Math.PI;S.pitch=-.05;S.dist=5;S.wall=4;me.gest=me.talk=0;sync()};
  const fly=async()=>{const b=$('fly');b.disabled=true;b.textContent='Calling it down…';try{await loadRide()}catch(e){b.disabled=false;b.textContent='It did not come. Try again';return}b.disabled=false;b.textContent='Ride a Pteranodon through space';Z.loop=true;Z.quiet=false;W.sea.visible=true;voice.pause();$('words').classList.remove('on','far');me.gest=me.talk=0;S.film=false;S.sync=false;S.mode='ride';S.t=0;dark.style.opacity=1;ride.start();$('eyes').setAttribute('aria-pressed',false);sync()};
  const land=()=>{if(!ride?.on)return;ride.stop();S.mode='roam';S.film=false;S.yaw=me.yaw+Math.PI;S.pitch=-.05;S.dist=5;S.wall=4;S.cut=1;cam.fov=0;sync()};
  $('fly').onclick=$('fly2').onclick=fly;$('land').onclick=land;const eyes=()=>{if(ride?.on){ride.eyes=!ride.eyes;ride.first=true;ride.look=[0,0];$('eyes').setAttribute('aria-pressed',ride.eyes)}};$('eyes').onclick=eyes;$('music2').onclick=()=>$('music').click();
  {const h=v=>e=>{e.preventDefault();e.stopPropagation();if(ride)ride.flap=v};$('flap').addEventListener('pointerdown',h(true));for(const k of ['pointerup','pointercancel','pointerleave'])$('flap').addEventListener(k,h(false));$('flap').addEventListener('contextmenu',e=>e.preventDefault())}
  $('auto').onclick=()=>{S.film=true;S.shot=null;S.cut=1;sync()};$('manual').onclick=()=>{S.film=false;S.sync=false;S.yaw=me.yaw+Math.PI;S.pitch=.14;sync()};
  addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.target.tagName==='BUTTON'&&(e.code==='Enter'||e.code==='Space'))return;K[e.code]=true;if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();if(e.repeat)return;if(e.code==='KeyP'){paused=!paused;S.mode==='end'&&S.voice===1&&(paused?voice.pause():voice.ended||voice.play());paused?Z.sound?.c.suspend():Z.sound?.c.resume();if(paused){S.held=!song.paused;song.pause()}else if(S.held){S.held=false;song.play()?.catch?.(()=>{})}}if(e.code==='KeyM')$('music').click();if(e.code==='KeyC'&&S.mode==='walk')$(S.film?'manual':'auto').click();if(e.code==='KeyC'&&S.mode==='ride')eyes();if(e.code==='KeyH')document.body.classList.toggle('bare')});
  addEventListener('keyup',e=>K[e.code]=false);addEventListener('blur',()=>{for(const k in K)K[k]=false});
  el.addEventListener('pointerdown',e=>{document.activeElement?.blur?.();if(e.pointerType==='touch'&&e.clientX<innerWidth*.42&&!stick){stick={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};$('stick').style.cssText=`left:${e.clientX}px;top:${e.clientY}px`;$('stick').hidden=!(S.mode==='walk'||S.mode==='roam'||S.mode==='ride')}else if(!drag)drag={id:e.pointerId,x:e.clientX,y:e.clientY};try{el.setPointerCapture(e.pointerId)}catch(_){}});
  el.addEventListener('pointermove',e=>{if(stick&&e.pointerId===stick.id){const dx=e.clientX-stick.x,dy=e.clientY-stick.y,l=Math.max(1,Math.hypot(dx,dy)/52);stick.dx=dx/l/52;stick.dy=dy/l/52;$('nub').style.transform=`translate(${dx/l}px,${dy/l}px)`}else if(drag&&e.pointerId===drag.id){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(S.mode==='walk'&&S.film){if(Math.hypot(dx,dy)<8)return;$('manual').click()}if(S.mode==='ride'){drag.x=e.clientX;drag.y=e.clientY;if(ride){ride.look[0]-=dx*.006;ride.look[1]=Math.max(-1.3,Math.min(1.3,ride.look[1]-dy*.005));ride.idle=0}return}drag.x=e.clientX;drag.y=e.clientY;S.yaw-=dx*.005;S.pitch=Math.max(-.32,Math.min(1.1,S.pitch+dy*.004))}});
  const up=e=>{if(stick&&e.pointerId===stick.id){stick=null;$('stick').hidden=true;$('nub').style.transform=''}if(drag&&e.pointerId===drag.id)drag=null};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{e.preventDefault();if(S.mode==='ride'){ride.dist=Math.max(.65,Math.min(3,ride.dist*Math.exp(e.deltaY*.001)));return}S.dist=Math.max(2,Math.min(14,S.dist*Math.exp(e.deltaY*.001)))},{passive:false});

  // ---------- run ----------
  let scale=Math.min(devicePixelRatio||1,1.6),avg=16,fr=0;const size=()=>{const b=view.getBoundingClientRect();renderer.setPixelRatio(scale);renderer.setSize(Math.max(1,b.width),Math.max(1,b.height),false);cam.aspect=b.width/Math.max(1,b.height);cam.updateProjectionMatrix()};const ro=new ResizeObserver(size);ro.observe(view);size();
  function step(dt){
    T+=dt;S.t+=dt;S.clk+=dt;mixSong(dt);if(S.mode==='title'||S.mode==='open')opening(dt);else if(S.mode==='end'){finale(dt);if(S.stage>=2&&!rideP)loadRide().catch(()=>{})}else if(S.mode==='ride'){if(ride.stick=stick,ride.step(dt,T),1);cp.copy(ride.camera(dt,cam.aspect))}else{walk(dt);if(S.mode!=='end'){glances(dt);cameraWalk(dt)}}
    const want=S.mode==='title'||S.mode==='open'?0:ss(.36,.80,prog());if(S.mode==='ride')S.deep=1;else S.deep=S.mode==='open'&&S.t<.1?0:ease(S.deep,want,1.5,dt);
    if(S.mode!=='ride')me.pose(dt,T,ground);giant.update(dt,T);W.update(dt,T,S.deep,me);Z.cam=cp;Z.update(dt,T,S.deep,me);beasts(dt);if(ride&&(ride.on||ride.fade>0)){if(!ride.on)ride.fade=Math.max(0,ride.fade-dt*1.2);dark.style.opacity=ride.fade}if(S.mode==='ride')return ride.light();W.face.position.set(me.x+Math.sin(me.yaw+.5)*1.5,me.y+2.2,me.z+Math.cos(me.yaw+.5)*1.5)}
  function draw(){if(S.mode==='ride'){renderer.render(scene,cam);return}const h=S.mode==='walk'&&!S.film||calm?0:.008;cam.position.set(cp.x,cp.y+h*Math.sin(T*1.3),cp.z);cam.lookAt(ct);if(Math.abs(cam.fov-fov)>.01){cam.fov=fov;cam.updateProjectionMatrix()}W.dome.position.set(cam.position.x,0,cam.position.z);renderer.render(scene,cam)}
  S.cut=1;step(.001);for(let i=0;i<40;i++)step(.05);S.cut=1;step(.001);
  for(let i=0;i<300&&!tune.ok&&!tune.bad;i++){await say('Tuning up your song… '+Math.min(99,Math.round(tune.got/tune.all*100))+'%',90+9*Math.min(1,tune.got/tune.all));await new Promise(r=>setTimeout(r,85))}
  songIn.then(()=>{if(tune.ok&&S.want)startSong()});
  $('loading').hidden=true;sync();let last=performance.now();window.Deep={get ride(){return ride},Z,W,S,me,giant,cam,scene,step,draw,renderer,reset,prog,sync,K,stop:false,setScale(s){scale=s;size()}};
  const loop=n=>{requestAnimationFrame(loop);if(window.Deep.stop)return;const ms=n-last;last=n;if(!paused){let left=Math.max(0,Math.min(.5,ms/1000))*pace();while(left>1e-5){const d=Math.min(.05,left);step(d);left-=d}}draw();if(ms<250&&ms>0){avg+=(ms-avg)*.05;if(++fr>50&&avg>30&&scale>.6){scale=Math.max(.6,scale*.85);size();fr=0}}};requestAnimationFrame(loop);
}
const boot=k=>start(k).catch(e=>{console.error(e);$('loadText').textContent='The scene could not be built: '+e.message});
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data||{});
}
