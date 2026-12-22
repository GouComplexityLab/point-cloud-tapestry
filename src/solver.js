/* Interactive surface reaction–diffusion solver, independent of DOM and WebGL.
   Input positions are a structured point sampling of the recovered cloth.
   Distances are measured on the 3-D sample graph, never in a rendered image.
   A regularized, symmetric finite-volume flux approximates the surface
   Laplacian. This is a browser discretization, not the reference 3-D FFT run. */
'use strict';
function solveRD({nodes,w,h,vent,model,density=1,seed=3071,smoothMovie=true},onProgress=()=>{}) {
  const presets={
    brussel:{du:3.18,dv:3.18/0.42,t:23,step:.024},
    schnak:{du:.49,dv:6.86,t:85,step:.029},
    gray:{du:.143,dv:.0715,t:1600,step:1}
  };
  const cfg=presets[model];
  if(!cfg || !Number.isFinite(+density) || density<.65 || density>1.55 ||
     !Number.isInteger(w) || !Number.isInteger(h) || w<4 || h<4 || w*h>24000 ||
     nodes.length!==3*(w+1)*(h+1) || !nodes.every(Number.isFinite))throw Error('Invalid surface or parameters');
  const W=2*w,H=2*h,stride=W+1,n=stride*(H+1),start=Math.round(H*vent);
  const xyz=new Float32Array(3*n),axisX=new Float32Array(n),axisY=new Float32Array(n);
  // Each split edge inherits its physical length from the supplied positions.
  for(let y=0;y<=H;y++)for(let x=0;x<=W;x++){
    let p=(y*stride+x)*3, k=(Math.floor(y/2)*(w+1)+Math.floor(x/2))*3;
    let dx=(x%2)*3,dy=(y%2)*(w+1)*3;
    for(let c=0;c<3;c++,k++)xyz[p+c]=.25*(nodes[k]+nodes[k+dx]+nodes[k+dy]+nodes[k+dx+dy]);
  }
  const length=(i,j)=>{
    const k=i*3,l=j*3;
    return Math.hypot(xyz[k]-xyz[l],xyz[k+1]-xyz[l+1],xyz[k+2]-xyz[l+2]);
  };
  let average=0,den=0;
  // Graph topology follows the finished garment. Keep opposite sides of
  // the open slit separate even when they happen to be close in space.
  const node=(x,y)=>y*stride+(x===W&&y<=start?0:x);
  for(let y=0;y<=H;y++)for(let x=0;x<=W;x++){
    const i=y*stride+x;
    if(x<W){average+=axisX[i]=length(i,i+1);den++}
    if(y<H){average+=axisY[i]=length(i,i+stride);den++}
  }
  average/=den;
  if(!(average>1e-10))throw Error('Degenerate surface');
  const mass=new Float32Array(n), wx=new Float32Array(n), wy=new Float32Array(n);
  const safe=d=>Math.min(2.4,Math.max(.60,d/average));
  for(let y=0;y<=H;y++)for(let x=0;x<=W;x++){
    const i=y*stride+x;
    if(x<W)wx[i]=safe(axisX[i]);
    if(y<H)wy[i]=safe(axisY[i]);
  }
  const edges=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=y*stride+x, a=node(x,y),b=node(x+1,y),c=node(x,y+1),d=node(x+1,y+1);
    const sx=(wx[i]+wx[i+stride])*.5,sy=(wy[i]+wy[i+1])*.5;
    // Lumped area and half-face conductances, using the two local
    // material directions. Boundaries have no outgoing flux.
    const q=sx*sy*.25, ax=sy/(2*sx),ay=sx/(2*sy);
    mass[a]+=q;mass[b]+=q;mass[c]+=q;mass[d]+=q;
    edges.push(a,b,ax,c,d,ax,a,c,ay,b,d,ay);
  }
  const ids=new Int32Array(5*n),rates=new Float32Array(5*n),degrees=new Uint8Array(n);
  for(let j=0;j<ids.length;j++)ids[j]=Math.floor(j/5);
  function add(i,j,r){
    let slot=5*i;
    while(slot<5*i+degrees[i]&&ids[slot]!==j)slot++;
    if(slot===5*i+degrees[i]){degrees[i]++;ids[slot]=j}
    rates[slot]+=r;
  }
  for(let k=0;k<edges.length;k+=3){
    const a=edges[k],b=edges[k+1],v=edges[k+2];
    add(a,b,v);add(b,a,v)
  }
  // At most one vertex has valence 5, at the split. Restrict the minimum
  // control volume to avoid extreme time steps on noisy imported sections.
  let maxRate=0;
  for(let i=0;i<n;i++){
    let sum=0;
    for(let j=5*i;j<5*i+5;j++)sum+=rates[j];
    if(!sum)continue;
    mass[i]=Math.max(mass[i],sum/5.65);
    maxRate=Math.max(maxRate,sum/mass[i]);
    for(let j=5*i;j<5*i+5;j++)rates[j]/=mass[i]
  }
  const Du=cfg.du/density**2,Dv=cfg.dv/density**2;
  const intervals=20;
  const stable=Math.min(cfg.step,.94/(maxRate*Math.max(Du,Dv)));
  const batch=Math.ceil(cfg.t/(stable*intervals)),dt=cfg.t/(batch*intervals);
  const kU=dt*Du,kV=dt*Dv;
  let z=(seed|0)^0x1bf5bd23;
  function rand(){
    z=(Math.imul(1664525,z)+1013904223)>>>0;
    return z/4294967296;
  }
  let u=new Float32Array(n),v=new Float32Array(n),unew=u.slice(),vnew=v.slice();
  for(let i=0;i<n;i++){
    let eps=2*rand()-1;
    if(model==='brussel'){u[i]=3+.20*eps;v[i]=9.42/3-.10*eps}
    else if(model==='schnak'){u[i]=1+.11*eps;v[i]=.9-.055*eps}
    else{u[i]=1;v[i]=0}
  }
  // Gray–Scott uses finite perturbations instead of linear instability
  // around (1,0). Only the initial concentration is seeded.
  if(model==='gray'){
    for(let j=0;j<Math.ceil(W*H*density*density/145);j++){
      const x=Math.floor(rand()*W),y=Math.floor(rand()*H),r=(2.+3*rand())/density;
      for(let dy=-Math.ceil(r);dy<=r;dy++)for(let dx=-Math.ceil(r);dx<=r;dx++){
        const a=x+dx,b=y+dy;
        if(dx*dx+dy*dy>r*r || b<0 || b>H || (b>start&&(a<0||a>W)))continue;
        const i=node(b<=start?(a+W)%W:a,b);
        u[i]=.48+.06*rand();v[i]=.25+.08*rand()
      }
    }
  }
  const frames=[],times=[],raw=smoothMovie?[]:null;
  function record(t){
    for(let j=0;j<=start;j++)u[j*stride+W]=u[j*stride];
    const f=new Float32Array((w+1)*(h+1));
    for(let y=0;y<=h;y++)for(let x=0;x<=w;x++)f[y*(w+1)+x]=u[2*(y*stride+x)];
    frames.push(f);times.push(t);
    if(raw)raw.push(u.slice());
  }
  record(0);onProgress(.025);
  const kind=model==='brussel'?0:model==='schnak'?1:2;
  const F=.035,K=.059;
  for(let s=1;s<=intervals;s++){
    for(let rep=0;rep<batch;rep++){
      for(let i=0,q=0;i<n;i++,q+=5){
        const a=u[i],b=v[i];
        let ru,rv;
        if(kind===0){
          const p=a*a*b;
          ru=3-10.42*a+p;rv=9.42*a-p
        }else if(kind===1){
          const p=a*a*b;
          ru=.1-a+p;rv=.9-p
        }else{
          const p=a*b*b;
          ru=F*(1-a)-p;rv=p-(F+K)*b
        }
        const w0=rates[q],w1=rates[q+1],w2=rates[q+2],w3=rates[q+3];
        const i0=ids[q],i1=ids[q+1],i2=ids[q+2],i3=ids[q+3];
        let lapU=w0*(u[i0]-a)+w1*(u[i1]-a)+w2*(u[i2]-a)+w3*(u[i3]-a);
        let lapV=w0*(v[i0]-b)+w1*(v[i1]-b)+w2*(v[i2]-b)+w3*(v[i3]-b);
        if(degrees[i]===5){lapU+=rates[q+4]*(u[ids[q+4]]-a);lapV+=rates[q+4]*(v[ids[q+4]]-b)}
        unew[i]=a+dt*ru+kU*lapU;
        vnew[i]=b+dt*rv+kV*lapV;
      }
      let tmp=u;u=unew;unew=tmp;
      tmp=v;v=vnew;vnew=tmp;
    }
    record(s*cfg.t/intervals);onProgress(.025+.93*s/intervals)
  }
  const sorted=u.slice().sort();
  const low=sorted[Math.floor(.015*n)],high=sorted[Math.floor(.985*n)];
  if(!Number.isFinite(sorted[0]+sorted[n-1])||high-low<1.e-6)throw Error('RD field out of range');
  const normalize=v=>Math.min(1,Math.max(0,(v-low)/(high-low)));
  for(const f of frames)for(let j=0;j<f.length;j++)f[j]=normalize(f[j]);
  // Separable cubic upsampling with texel-centre alignment for print export.
  const tw=1536,th=1024;
  function cubic(a,b,c,d,t){return b+.5*t*((c-a)+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))}
  function resample(src,width,height,bytes){
    const dest=bytes?new Uint8Array(width*height):new Float32Array(width*height);
    const temp=new Float32Array(width*(H+1));
    for(let y=0;y<=H;y++)for(let x=0;x<width;x++){
      const r=(x+.5)*W/width,ix=Math.floor(r),q=y*stride+ix;
      const left=ix===0?(y<=start?q+W-1:q):q-1;
      const right=ix===W-1?(y<=start?q-W+2:q+1):q+2;
      temp[y*width+x]=cubic(src[left],src[q],src[q+1],src[right],r-ix)
    }
    for(let y=0;y<height;y++){
      const r=(y+.5)*H/height,iy=Math.floor(r),t=r-iy;
      const row0=Math.max(0,iy-1)*width,row1=iy*width,row2=row1+width,row3=Math.min(H,iy+2)*width;
      for(let x=0;x<width;x++){
        const s=normalize(cubic(temp[row0+x],temp[row1+x],temp[row2+x],temp[row3+x],t));
        dest[y*width+x]=bytes?Math.round(255*s):s
      }
    }
    return dest;
  }
  const field=resample(u,tw,th,true),fw=raw?384:w+1,fh=raw?256:h+1;
  const movie=raw?raw.map(src=>resample(src,fw,fh,false)):frames;
  onProgress(1);
  return {values:frames[intervals],frames:movie,fw,fh,times,low,high,method:'3D surface flux · explicit Euler',tw,th,field,
          steps:batch*intervals,dt,Du,Dv,spacing:average};
}
