// Software rasterizer for browsers with hardware acceleration disabled.
function software(canvas){
 const ctx=canvas.getContext("2d");
 let img,depth,scheme=-1,L,ground,edge;
 let screen=new Float32Array(0);
 return (r,scale)=>{
   const w=canvas.width,h=canvas.height;if(screen.length<Math.max(cloth.pos.length,points.x.length))screen=new Float32Array(Math.max(cloth.pos.length,points.x.length));
   if(!img||img.width!==w||img.height!==h){
      img=ctx.createImageData(w,h);depth=new Float32Array(w*h)
   }
   if(state.palette!==scheme){
     scheme=state.palette;const p=DATA.palettes[scheme];L=ramp(p);ground=rgb(p.ground);edge=rgb(p.edge);
   }
   depth.fill(-Infinity);img.data.fill(0);
   const im=fieldImage(state.frame),dst=img.data,arr=im.pixels,sw=im.width,sh=im.height;
   const point=state.mode===1;
   if(point)points.update();
   const input=point?points.position:cloth.pos,norm=point?points.n:cloth.normal;
   const uv=point?points.uv:surfaceUV;
   function pixel(i,u,v,light){
      const k=(clip((v*sh)|0,0,sh-1)*sw+clip((u*sw)|0,0,sw-1));
      const t=arr[k]/255;
      if(state.mode===2){
        dst[4*i]=light*(50+201*t*t);dst[4*i+1]=light*(35+t*191);
        dst[4*i+2]=light*(80+74*Math.sin(t*3.1416));dst[4*i+3]=255;return;
      }
      const id=Math.round(1023*t)*3;
      let f=clip((v-.072-.082*(1+Math.sin(6.283*(u-.5)+1.1*Math.sin(5*v))))/.25,0,1);
      f=f*f*(3-2*f);
      if(v<.069||v>.944)f=0;
      const line=Math.abs(v-.065)<.0023||Math.abs(v-.95)<.0025||Math.abs(v-.984)<.0016||Math.abs(v-.008)<.0014;
      for(let j=0;j<3;j++)dst[4*i+j]=(line?edge[j]:ground[j]*(1-f)+L[id+j]*f)*light;
      dst[4*i+3]=255;
   }
   for(let j=0;j<input.length;j+=3){
      const x=input[j],y=input[j+1],z=input[j+2];
      screen[j]=w/2+scale*(x*r[0]+z*r[6]);
      screen[j+1]=h/2-scale*(x*r[1]+y*r[4]+z*r[7]);
      screen[j+2]=x*r[2]+y*r[5]+z*r[8];
   }
   const brightness=j=>{
     const x=norm[j],y=norm[j+1],z=norm[j+2],nz=x*r[2]+y*r[5]+z*r[8];
     if(nz<0&&!point)return .28;
     return (state.finish===1?.50:state.finish===2?.67:.56)+.43*Math.max(0,-.49*(x*r[0]+z*r[6])+.62*(x*r[1]+y*r[4]+z*r[7])+.65*nz)+.11*Math.abs(nz)
   };
   if(point){
     const rad=Math.max(1,Math.round(scale*.00148));
     for(let i=0,j=0;i<input.length;i+=3,j+=2){
       const x=Math.round(screen[i]),y=Math.round(screen[i+1]),z=screen[i+2];
       const light=brightness(i);
       for(let b=-rad;b<=rad;b++)for(let a=-rad;a<=rad;a++){
         if(a*a+b*b>rad*rad||x+a<0||y+b<0||x+a>=w||y+b>=h)continue;
         const idx=(y+b)*w+x+a;if(z<=depth[idx])continue;
         depth[idx]=z;pixel(idx,uv[j],uv[j+1],light);
       }
     }
   }else{
     const ids=cloth.indices;
     for(let f=0;f<ids.length;f+=3){
       const a=3*ids[f],b=3*ids[f+1],c=3*ids[f+2];
       const x=screen[a],y=screen[a+1],bx=screen[b]-x,by=screen[b+1]-y,cx=screen[c]-x,cy=screen[c+1]-y;
       const det=bx*cy-by*cx;if(Math.abs(det)<.0001)continue;
       const i1=Math.max(0,Math.floor(x+Math.min(0,bx,cx))),i2=Math.min(w-1,Math.ceil(x+Math.max(0,bx,cx)));
       const j1=Math.max(0,Math.floor(y+Math.min(0,by,cy))),j2=Math.min(h-1,Math.ceil(y+Math.max(0,by,cy)));
       const l=brightness(a),m=brightness(b),n=brightness(c),A=2*ids[f],B=2*ids[f+1],C=2*ids[f+2];
       for(let iy=j1;iy<=j2;iy++)for(let ix=i1;ix<=i2;ix++){
          const q=((ix-x)*cy-(iy-y)*cx)/det,t=((iy-y)*bx-(ix-x)*by)/det,s=1-q-t;
          if(q<0||s<0||t<0)continue;
          const i=iy*w+ix,z=s*screen[a+2]+q*screen[b+2]+t*screen[c+2];
          if(z<=depth[i])continue;
          depth[i]=z;
          pixel(i,uv[A]*s+uv[B]*q+uv[C]*t,uv[A+1]*s+uv[B+1]*q+uv[C+1]*t,l*s+m*q+n*t);
       }
     }
   }
   ctx.putImageData(img,0,0);
 }
}

