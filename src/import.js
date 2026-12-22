/* Browser-only local skirt import. Coordinates are never sent off the device.
   Each altitude is represented by a single radial section. The orientation and
   point UVs match the winding of the authored pencil-skirt cloth cage. */
async function importSkirt(file, axis='auto'){
 const fail=text=>{throw new Error(text)};
 const broken=()=>fail('点云头部、列名或数据长度有误。|Check the cloud header, coordinate columns and file length.');
 const sparse=()=>fail('需要完整的环形裙面，至少 96 个三维点。请检查竖直方向。|Use a complete skirt shell with at least 96 3D points. Check the up axis.');
 if(!file || !file.size)broken();
 if(file.size>256*1024*1024)fail('文件超过 256 MiB，请先降采样。|File exceeds 256 MiB. Please subsample first.');
 const format=(file.name||'').split('.').pop().toLowerCase();
 const cap=160000, flat=new Float64Array(cap*3);
 let count=0,skipped=0,seed=70254211,credit='';
 function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 function put(x,y,z){
  if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z)){skipped++;return}
  const i=count<cap?count:Math.floor(random()*(count+1));count++;
  if(i<cap){flat[3*i]=x;flat[3*i+1]=y;flat[3*i+2]=z}
 }
 const buf=await file.arrayBuffer(),bytes=new Uint8Array(buf),dv=new DataView(buf),dec=new TextDecoder();
 const scalar={
   char:['getInt8',1],uchar:['getUint8',1],short:['getInt16',2],ushort:['getUint16',2],
   int:['getInt32',4],uint:['getUint32',4],float:['getFloat32',4],double:['getFloat64',8]
 };
 for(const [a,b] of Object.entries({float32:'float',float64:'double',uint8:'uchar',uint16:'ushort',uint32:'uint',int8:'char',int16:'short',int32:'int',f4:'float',f8:'double',i1:'char',u1:'uchar',i2:'short',u2:'ushort',i4:'int',u4:'uint'}))scalar[a]=scalar[b];
 // Decode line blocks so text files do not need a second, full UTF-16 copy.
 async function lines(offset,callback){
  let tail='';
  for(let i=offset;i<bytes.length;i+=1048576){
   const hi=Math.min(bytes.length,i+1048576);
   const block=tail+dec.decode(bytes.subarray(i,hi),{stream:hi!==bytes.length});
   const rows=block.split(/\r?\n|\r/);
   tail=hi===bytes.length?'':rows.pop();
   for(const row of rows){if(callback(row)===false)return}
   if(tail.length>2097152)broken();
   if((i-offset)%4194304===0)await new Promise(r=>setTimeout(r,0));
  }
 }
 if(format==='ply'){
   const pre=dec.decode(bytes.subarray(0,Math.min(65536,bytes.length)));
   const end=/^end_header[ \t]*(?:\r\n|\n|\r)/im.exec(pre);
   if(!end || !/^ply\s/i.test(pre))broken();
   const start=new TextEncoder().encode(pre.slice(0,end.index+end[0].length)).length;
   const creditLine=pre.slice(0,end.index).match(/^comment[ \t]+([^\r\n]{1,720}(?:creativecommons\.org|CC BY)[^\r\n]{1,720})$/im);
   if(creditLine)credit=creditLine[1].trim();
   let fields=[],inVertex=false,kind='',n=-1,stride=0;
   for(const s of pre.slice(0,end.index).trim().split(/[\r\n]+/)){
     const [op,name,v]=s.trim().toLowerCase().split(/\s+/);
     if(op==='format')kind=name;
     if(op==='element'){
       if(n<0 && name!=='vertex' && +v>0)broken();
       inVertex=name==='vertex';if(inVertex)n=Number(v)
     }
     if(op==='property'&&inVertex){
       if(!Array.isArray(scalar[name]))fail('PLY 顶点只支持标量属性。|Use only scalar properties in the PLY vertex block.');
       fields.push({label:v,offset:stride,get:scalar[name][0]});stride+=scalar[name][1]
     }
   }
   const [a,b,c]=['x','y','z'].map(k=>fields.findIndex(f=>f.label===k));
   if(!Number.isSafeInteger(n)||n<1||Math.min(a,b,c)<0)broken();
   if(kind==='ascii'){
     let seen=0;
     await lines(start,s=>{if(!s.trim())return;
       const r=s.trim().split(/\s+/);put(Number(r[a]),Number(r[b]),Number(r[c]));
       if(++seen===n)return false
     });
     if(seen!==n)broken();
   }else if(kind==='binary_little_endian'||kind==='binary_big_endian'){
     if(n*stride>bytes.length-start)broken();
     const le=kind==='binary_little_endian';
     const reader=index=>{const f=fields[index],get=dv[f.get].bind(dv);return pos=>get(pos+f.offset,le)};
     const x=reader(a),y=reader(b),z=reader(c);
     for(let i=0,t=start;i<n;i++,t+=stride)put(x(t),y(t),z(t))
   }else broken();
 }else if(format==='npy'){
   if(bytes.length<12||bytes[0]!==147||dec.decode(bytes.subarray(1,6))!=='NUMPY'||![1,2,3].includes(bytes[6]))broken();
   const offset=bytes[6]===1?10:12,hlen=offset===10?dv.getUint16(8,true):dv.getUint32(8,true),start=offset+hlen;
   if(hlen>65536||start>bytes.length)broken();
   const h=dec.decode(bytes.subarray(offset,start));
   const dtype=h.match(/["']descr["']\s*:\s*["']([<>=|]?)(\w+)["']/);
   const shape=h.match(/["']shape["']\s*:\s*\(\s*(\d+)\s*,\s*(\d+)\s*,?\s*\)/);
   if(!shape||+shape[2]<3||!dtype||!/^(?:f[48]|[iu][124])$/.test(dtype[2]))fail('NPY 需要数值矩阵 N × 3 或更多列，前三列为 XYZ。|NPY needs an N × 3 or wider numeric array with XYZ first.');
   const [getter,size]=scalar[dtype[2]],get=dv[getter].bind(dv),le=dtype[1]!=='>';
   const n=Number(shape[1]),cols=Number(shape[2]);
   if(!Number.isSafeInteger(n*cols)||n*cols*size>bytes.length-start)broken();
   const fort=/["']fortran_order["']\s*:\s*True/.test(h),step=(fort?1:cols)*size,off=(fort?n:1)*size;
   for(let i=0,t=start;i<n;i++,t+=step)put(get(t,le),get(t+off,le),get(t+off*2,le));
 }else if(['txt','xyz','csv','obj','pts'].includes(format)){
   let first=true,ids=[0,1,2];
   await lines(0,line=>{
     let s=line.trim();if(!s||s.startsWith('#')||s.startsWith('//'))return;
     if(format==='obj'){
       if(!/^v\s/.test(s))return;
       s=s.slice(1).trim()
     }
     const row=s.replace(/"/g,'').split(/[\s,;]+/,Math.max(8,...ids)+1);
     if(first){
       if(row.length===1&&/^\d+$/.test(row[0]))return;
       first=false;
       const title=row.map(x=>x.toLowerCase());
       const mapped=['x','y','z'].map(x=>title.findIndex(name=>name===x||name==='pos_'+x));
       if(Math.min(...mapped)>=0){ids=mapped;return}
     }
     put(+row[ids[0]],+row[ids[1]],+row[ids[2]])
   });
 }else fail('请选择 PLY、XYZ、CSV、TXT、OBJ 或 NPY 文件。|Choose a PLY, XYZ, CSV, TXT, OBJ or NPY file.');
 if(skipped>Math.max(4,count*.25))broken();
 if(count<96)sparse();
 const n=Math.min(count,cap),order={x:[1,0,2],y:[0,1,2],z:[0,2,1]};
 const middle=[],range=[];
 for(let k=0;k<3;k++){
   const t=new Float64Array(n);
   for(let i=0;i<n;i++)t[i]=flat[3*i+k];
   t.sort();const drop=Math.floor(n*.001);
   const a=t[drop],b=t[n-1-drop];
   middle[k]=(a+b)*.5;range[k]=b-a;
   if(!(range[k]>0&&Number.isFinite(range[k])))sparse()
 }
 // Prefer an up axis whose transverse slices are closed, thin rings over a
 // broad height interval. This also handles wide mini skirts and tall skirts.
 function score(name){
   const [a,b,c]=order[name],cells=new Float64Array(8*16*3);
   let used=0,average=0;
   for(let i=0;i<n;i+=Math.max(1,Math.floor(n/30000))){
     const x=(flat[3*i+a]-middle[a])/range[a],y=(flat[3*i+b]-middle[b])/range[b],z=(flat[3*i+c]-middle[c])/range[c];
     if(Math.max(Math.abs(x),Math.abs(y),Math.abs(z))>.517)continue;
     const r=Math.sqrt(x*x+z*z);
     const j=(Math.min(7,Math.max(0,Math.floor((.5-y)*8)))*16+(Math.floor((Math.atan2(x,z)/Math.PI+1)*8)%16))*3;
     cells[j]++;cells[j+1]+=r;cells[j+2]+=r*r;used++;average+=r;
   }
   let sq=0,occupied=0;
   for(let j=0;j<cells.length;j+=3){
     const m=cells[j];if(!m)continue;occupied++;
     sq+=cells[j+2]-cells[j+1]**2/m
   }
   return occupied/128+average/Math.max(1,used)-4*Math.sqrt(Math.max(0,sq/Math.max(1,used)))+(name==='y'?.017:0);
 }
 if(axis==='auto')axis=['y','z','x'].map(a=>[a,score(a)]).sort((a,b)=>b[1]-a[1])[0][0];
 if(!Object.hasOwn(order,axis))broken();
 const [ax,ay,az]=order[axis],factor=Math.min(.49/range[ax],.60/range[ay],.45/range[az]);
 if(!Number.isFinite(factor)||Math.min(...range)*factor<.015)sparse();
 const w=96,h=64,twopi=2*Math.PI,top=new Float64Array(w).fill(-Infinity),bot=new Float64Array(w).fill(Infinity);
 const samples=new Float32Array(3*n),uv=new Float32Array(2*n);
 let m=0;
 for(let j=0;j<n;j++){
   const x=(flat[3*j+ax]-middle[ax])*factor,y=(flat[3*j+ay]-middle[ay])*factor,z=(flat[3*j+az]-middle[az])*factor*(axis==='y'?1:-1);
   if(Math.abs(x)>range[ax]*factor*.55||Math.abs(y)>range[ay]*factor*.54||Math.abs(z)>range[az]*factor*.55)continue;
   const u=.5+Math.atan2(x,z)/twopi,i=Math.round(u*w)%w;
   top[i]=Math.max(top[i],y);bot[i]=Math.min(bot[i],y);
   uv[2*m]=u;samples[m*3]=x;samples[m*3+1]=y;samples[m*3+2]=z;m++;
 }
 if(m<96)sparse();
 const height=range[ay]*factor;
 const closed=Array.from(top).filter((t,i)=>t-bot[i]>height*.26).length;
 if(closed<Math.min(60,Math.floor(m/10)))sparse();
 function edge(arr,k,d){
   let value=0,weight=0;
   for(let t=-4;t<=4;t++){
     const j=(k+t+w)%w;const f=Math.exp(-.21*t*t);
     if(Number.isFinite(arr[j])){value+=arr[j]*f;weight+=f}
   }
   const p=weight?value/weight:d;
   const amount=Math.min(.84,Math.max(0,(m-2400)/20000));
   return d+amount*(p-d)
 }
 const rowHi=top.map((q,i)=>edge(top,i,height*.5)),rowLo=bot.map((q,i)=>edge(bot,i,-height*.5));
 for(let i=0;i<w;i++)if(rowHi[i]-rowLo[i]<height*.15)sparse();
 const ncell=w*(h+1),radii=new Float64Array(ncell),totals=new Float64Array(ncell);
 for(let j=0;j<m;j++){
   const u=uv[j*2],i=Math.round(u*w)%w;
   const v=Math.min(1,Math.max(0,(rowHi[i]-samples[j*3+1])/(rowHi[i]-rowLo[i])));
   const k=i+Math.round(v*h)*w;
   const r=Math.hypot(samples[3*j],samples[3*j+2]);
   // Slight outward bias suppresses secondary lining points.
   radii[k]+=r*r*r;totals[k]+=r*r;uv[j*2+1]=v
 }
 // Normalized separable smoothing (periodic in angle, clamped in height).
 const passes=Math.min(19,Math.max(1,Math.ceil(10500/m)));
 function smooth(a){
    const temp=new Float64Array(a.length);
    for(let pass=0;pass<passes;pass++){
     for(let j=0;j<ncell;j++){
       const i=j%w;
       temp[j]=.64*a[j]+.18*(a[i===0?j+w-1:j-1]+a[i===w-1?j-w+1:j+1]);
     }
     for(let j=0;j<ncell;j++)a[j]=.5*temp[j]+.25*(temp[j<w?j:j-w]+temp[j>=ncell-w?j:j+w]);
    }
 }
 smooth(radii);smooth(totals);
 for(let j=0;j<ncell;j++)if(totals[j]>0)radii[j]/=totals[j];
 // Fill sparse holes by propagating only from occupied neighbours.
 for(let pass=0;pass<44;pass++){
    const ids=[],vals=[];
    for(let j=0;j<ncell;j++){
      if(totals[j])continue;
      const i=j%w;let sum=0,num=0;
      for(const q of [i===0?j+w-1:j-1,i===w-1?j-w+1:j+1,j+w,j-w])if(totals[q]){sum+=radii[q];num++}
      if(num){ids.push(j);vals.push(sum/num)}
    }
    if(!ids.length)break;
    ids.forEach((id,k)=>{radii[id]=vals[k];totals[id]=1})
 }
 const nodes=new Float32Array((w+1)*(h+1)*3);
 for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
    const k=i%w,rad=radii[j*w+k],ang=(k/w-.5)*twopi;
    if(!Number.isFinite(rad)||rad<1.e-5)sparse();
    const q=3*(j*(w+1)+i);
    nodes[q]=Math.sin(ang)*rad;nodes[q+1]=rowHi[k]+(rowLo[k]-rowHi[k])*j/h;nodes[q+2]=Math.cos(ang)*rad
 }
 const nt=Math.min(30000,m),pointUV=new Float32Array(nt*2),pointXYZ=new Float32Array(nt*3);
 for(let i=0;i<nt;i++){
    const j=Math.floor((i+random())*m/nt);
    pointUV.set(uv.subarray(j*2,j*2+2),i*2);
    pointXYZ.set(samples.subarray(j*3,j*3+3),i*3)
 }
 return {nodes,w,h,vent:.75,pointUV,pointXYZ,count,axis,credit};
}
