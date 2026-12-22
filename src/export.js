// Sample the same textile for fitted looks, flat PNGs and GLB exports.
// The lookbook visits only visible texels and never changes state.palette.
function printSampler(im,scheme) {
  const p=DATA.palettes[scheme];
  const w=im.width,h=im.height,source=im.pixels;
  const ramp1=ramp(p),ground=rgb(p.ground),edge=rgb(p.edge),trim=rgb(p.trim);
  let row=-1,v,wave,stripe;
  return function sample(i,j,color,b){
      if(j!==row){
        row=j;v=(j+.5)/h;wave=1.1*Math.sin(v*5);
        stripe=Math.abs(v-.008)<.0014||Math.abs(v-.065)<.002||Math.abs(v-.95)<.0025||Math.abs(v-.984)<.0015;
      }
      const u=(i+.5)/w,t=source[j*w+i],s=Math.round(t*1023/255)*3;
      const fade=clip((v-.072-.082*(1+Math.sin(6.2831853*(u-.5)+wave)))/.25,0,1),a=fade*fade*(3-2*fade);
      const seam=Math.min(u,1-u),side=Math.abs(Math.abs(u-.5)-.25);
      let fixed=null;
      if(v<.069||v>.944)fixed=ground;
      if(Math.abs(v-.055)<.004||Math.abs(v-.969)<.006)fixed=trim;
      if(stripe)fixed=edge;
      if(v>.749&&seam<.007)fixed=Math.abs(seam-.005)<.0008?edge:ground;
      if(v<.35&&seam<.0023)fixed=seam<.0008?edge:trim;
      if(side<.0012)fixed=ground;
      const stitch=((Math.abs(v-.015)<.00065||Math.abs(v-.058)<.0007||Math.abs(v-.991)<.0007)&&u*265%1<.65)||
                   (Math.abs(side-.0026)<.00052&&v*150%1<.67);
      for(let c=0;c<3;c++){
         const val=fixed?fixed[c]:ground[c]*(1-a)+ramp1[s+c]*a;
         color[b+c]=stitch?val*.56+edge[c]*.44:val;
      }
      color[b+3]=255;
  }
}
function bakeFrame(frame,scheme) {
  const im=fieldImage(frame),{width:w,height:h}=im,sample=printSampler(im,scheme);
  const cv=document.createElement("canvas");cv.width=w;cv.height=h;
  const ctx=cv.getContext("2d"),tex=ctx.createImageData(w,h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)sample(i,j,tex.data,4*(j*w+i));
  ctx.putImageData(tex,0,0);
  return new Promise((resolve,reject)=>cv.toBlob(blob=>blob?resolve(blob):reject(Error(tr("纹理编码失败|Texture encoding failed"))),"image/png"));
}
async function exportPose(){
 const button=$('pose'),scheme=state.palette,frame=state.frame;
 button.disabled=true;announce(tr('正在烘焙印花…|Baking the print…'));
 try{
   const pos=cloth.pos.slice(),norm=cloth.normal.slice(),index=cloth.indices.slice();
   const image=new Uint8Array(await (await bakeFrame(frame,scheme)).arrayBuffer());
   const mins=[Infinity,Infinity,Infinity],maxs=[-Infinity,-Infinity,-Infinity];
   for(let i=0;i<pos.length;i++){const j=i%3;mins[j]=Math.min(pos[i],mins[j]);maxs[j]=Math.max(pos[i],maxs[j])}
   const pack=n=>(n+3)&~3;
   const arrays=[pos,norm,surfaceUV,index,image];
   let offset=0;
   const views=arrays.map((a,i)=>{
     const v={buffer:0,byteOffset:offset,byteLength:a.byteLength};
     if(i<4)v.target=i===3?34963:34962;
     offset+=pack(a.byteLength);return v;
   });
   const items=[
      {bufferView:0,componentType:5126,count:pos.length/3,type:'VEC3',min:mins,max:maxs},
      {bufferView:1,componentType:5126,count:pos.length/3,type:'VEC3'},
      {bufferView:2,componentType:5126,count:pos.length/3,type:'VEC2'},
      {bufferView:3,componentType:5123,count:index.length,type:'SCALAR'}];
   const doc={asset:{version:'2.0',generator:'Turing Atelier',copyright:DATA.credit},
      scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],meshes:[{primitives:[{attributes:{POSITION:0,NORMAL:1,TEXCOORD_0:2},indices:3,material:0}]}],
      buffers:[{byteLength:offset}],bufferViews:views,accessors:items,images:[{bufferView:4,mimeType:'image/png'}],
      samplers:[{wrapS:33071,wrapT:33071}],textures:[{source:0,sampler:0}],
      materials:[{name:DATA.palettes[scheme].en,doubleSided:true,pbrMetallicRoughness:{baseColorTexture:{index:0},metallicFactor:0,roughnessFactor:[.38,.86,.21][state.finish]}}],
      extras:{model:live.model,seed:live.seed,density:live.density,method:DATA.method,time:DATA.times[frame],units:'m'}};
   const json=new TextEncoder().encode(JSON.stringify(doc)),js=pack(json.length);
   const bytes=new Uint8Array(28+js+offset),layout=new DataView(bytes.buffer);
   const put=(where,value)=>layout.setUint32(where,value,true);
   put(0,0x46546c67);put(4,2);put(8,bytes.length);put(12,js);put(16,0x4e4f534a);
   bytes.fill(32,20,20+js);bytes.set(json,20);put(20+js,offset);put(24+js,0x004e4942);
   arrays.forEach((a,i)=>bytes.set(new Uint8Array(a.buffer,a.byteOffset,a.byteLength),28+js+views[i].byteOffset));
   const url=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}));
   const a=document.createElement('a');a.download=fileTag()+'.glb';
   a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
   announce(tr('已导出裙装造型|3D garment exported'))
 }catch(e){announce(e.message)}
 finally{button.disabled=false}
}
$('pose').onclick=exportPose;

