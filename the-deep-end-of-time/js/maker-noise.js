// Random numbers, tiling gradient noise and fractal noise, unchanged from Easy3DMaker2000.
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function makeNoise(seed){
  const r=rng(seed),q=[...Array(256).keys()];
  for(let i=255;i>0;i--){const j=Math.floor(r()*(i+1));[q[i],q[j]]=[q[j],q[i]]}
  const p=new Uint8Array(512);for(let i=0;i<512;i++)p[i]=q[i&255];
  const G=[[1,1],[-1,1],[1,-1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]],d=(h,a,b)=>{const g=G[h&7];return g[0]*a+g[1]*b};
  return (x,y,per)=>{
    let X=Math.floor(x),Y=Math.floor(y);x-=X;y-=Y;let X1=X+1,Y1=Y+1;
    if(per){X=((X%per)+per)%per;Y=((Y%per)+per)%per;X1=(X+1)%per;Y1=(Y+1)%per}
    X&=255;Y&=255;X1&=255;Y1&=255;
    const u=x*x*x*(x*(x*6-15)+10),v=y*y*y*(y*(y*6-15)+10);
    const aa=p[p[X]+Y],ab=p[p[X]+Y1],ba=p[p[X1]+Y],bb=p[p[X1]+Y1];
    const l1=d(aa,x,y)+(d(ba,x-1,y)-d(aa,x,y))*u,l2=d(ab,x,y-1)+(d(bb,x-1,y-1)-d(ab,x,y-1))*u;
    return l1+(l2-l1)*v;
  };
}
const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
// periodic fractal noise over a W×H canvas (tiles in x always, in y when tileY)
function fbm(n,u,v,f0,oct,tileY){let f=f0,a=1,s=0,m=0;for(let o=0;o<oct;o++){s+=n(u*f,tileY?v*f:v*f*.5,f)*a;m+=a;a*=.5;f*=2}return s/m}

