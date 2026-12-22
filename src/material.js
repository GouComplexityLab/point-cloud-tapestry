const VERTEX=`
attribute vec3 pos,normal;
attribute vec2 uv;
uniform mat3 mat;
uniform vec3 extent;
uniform float radius;
varying vec3 N;
varying vec2 uv0;
void main(){
 vec3 pt=mat*pos;
 gl_Position=vec4(pt*extent,1.);
 gl_PointSize=radius;
 N=mat*normal;
 uv0=uv;
}`;
const FRAGMENT=`
precision highp float;
uniform sampler2D field, ramp;
uniform vec3 ground,edge,trim;
uniform int mode; uniform float finish;
uniform float reveal;
varying vec3 N;
varying vec2 uv0;
float sq(float t){return t*t;}
float line(float t,float q,float w){return 1.-smoothstep(w*.66,w*1.3,abs(t-q));}
void main(){
 if(mode==1 && length(gl_PointCoord-vec2(.5))>.497)discard;
 float u=uv0.x,v=uv0.y,a=6.2831853*(u-.5);
 // During a filmed turn both passes use the same deformed material coordinates.
 float band=2.;
 if(reveal>=0.){
   float seam=-.115+1.23*reveal+.038*sin(2.*a+6.*reveal)+.016*sin(4.*a-4.*reveal);
   band=v-seam;
   if((mode==1 && band<0.) || (mode==0 && band>0.))discard;
 }
 float t=texture2D(field,uv0).r;
 if(mode==2){
    vec3 c=mix(vec3(.145,.117,.316),vec3(.027,.606,.542),smoothstep(.01,.62,t));
    c=mix(c,vec3(1.,.867,.370),smoothstep(.51,1.,t));
    gl_FragColor=vec4(c*(.71+.29*abs(normalize(N).z)),1.);return;
 }
 float alpha=smoothstep(0.,1.,(v-.072-.082*(1.+sin(a+1.1*sin(v*5.))))/.25);
 vec3 base=mix(ground,texture2D(ramp,vec2(t,.5)).rgb,alpha);
 if(v<.069 || v>.944)base=ground;
 base=mix(base,trim,max(line(v,.055,.004),line(v,.969,.006)));
 float piping=max(max(line(v,.008,.0014),line(v,.065,.002)),max(line(v,.95,.0025),line(v,.984,.0015)));
 base=mix(base,edge,piping);
 float seam=min(u,1.-u),side=abs(abs(u-.5)-.25);
 if(v>.749 && seam<.007)base=mix(ground,edge,line(seam,.005,.0008));
 if(v<.35 && seam<.0023)base=mix(trim,edge*.8,line(seam,0.,.0008));
 if(side<.0012)base=ground;
 if((max(line(v,.015,.00075),max(line(v,.058,.00075),line(v,.991,.00075)))>.42 && fract(u*265.)<.65) ||
    (line(side,.0026,.00052)>.52 && fract(v*150.)<.67))base=mix(base,edge,.44);
 vec3 n=normalize(N);
 bool back=n.z<0.;
 if(back)n=-n;
 vec3 light=normalize(vec3(-.69,.78,.71));
 vec3 light2=normalize(vec3(.92,.45,-.29));
 float L=max(dot(light,n),0.),rim=max(0.,dot(light2,n));
 float shine=pow(max(0.,dot(n,normalize(light+vec3(0.,0.,1.)))),21.);
 float fresnel=pow(1.-max(0.,n.z),3.);
 float spec=.108*shine+.085*fresnel+.043*rim+.06*piping*L;
 if(finish>.5 && finish<1.5)spec=.013*shine+.027*fresnel+.018*rim+.04*piping*L;
 if(finish>1.5)spec=.21*pow(shine,1.42)+.15*fresnel+.089*rim+.081*piping*L;
 float weave=sin(6.283*(612.*u+75.*v))*cos(6.283*(v*547.));
 float noise=fract(sin(dot(floor(uv0*vec2(1350.,880.)),vec2(23.123,87.124)))*1356.1);
 float strength=.49+.56*L+.34*rim+.08*(n.y+.25);
 vec3 col=base*strength+spec*(finish>1.5 ? mix(vec3(.79,1.,.96),vec3(1.,.72,.89),n.x*.5+.5) : vec3(.96,1.,1.));
 col*=.94+.06*smoothstep(.0,.18,v);
 col*=1.+.021*weave+.024*(noise-.5);
 if(back && mode!=1)col=col*.34;
 if(reveal>=0.){
   float halo=1.-smoothstep(.001,.025,abs(band));
   col=mix(col,vec3(1.,.84,.42),.45*halo+.55*(1.-smoothstep(.0005,.003,abs(band))));
 }
 gl_FragColor=vec4(col,1.);
}`;

function unpack(s){const str=atob(s),a=new Uint8Array(str.length);for(let j=0;j<str.length;j++)a[j]=str.charCodeAt(j);return a}
const rgb=s=>s.slice(1).match(/../g).map(q=>parseInt(q,16));
const clip=(x,l,h)=>Math.max(l,Math.min(h,x));
function ramp(p){
 const colors=p.colors.map(rgb), out=new Uint8Array(1024*3);
 let i=0;
 for(let k=0;k<1024;k++){
   const t=k/1023;
   while(t>p.stops[i+1]&&i+2<colors.length)i++;
   let f=(t-p.stops[i])/(p.stops[i+1]-p.stops[i]);
   for(let c=0;c<3;c++)out[k*3+c]=Math.round(colors[i][c]*(1-f)+colors[i+1][c]*f)
 }
 return out
}
function fieldImage(frame){
  return frame===DATA.times.length-1?{pixels:lastField,width:DATA.tw,height:DATA.th}:
      {pixels:movie.subarray(frame*DATA.fw*DATA.fh,(frame+1)*DATA.fw*DATA.fh),width:DATA.fw,height:DATA.fh};
}
// Material-point rendering uses original UV samples and their residual offset
// from the coarser deformation cage. Point locations follow triangle motion.
class Points {
 constructor(){
  this.uv=new Float32Array(unpack(DATA.pointUV).buffer);
  this.x=new Float32Array(unpack(DATA.pointXYZ).buffer);
  this.position=this.x.slice();this.n=new Float32Array(this.x.length);
  this.ids=new Uint16Array(this.x.length);this.weights=new Float32Array(this.x.length);
  for(let i=0;i<this.uv.length/2;i++){
    const x=cloth.w*this.uv[i*2],y=cloth.h*this.uv[i*2+1],a=Math.min(cloth.w-1,Math.floor(x)),b=Math.min(cloth.h-1,Math.floor(y)),idx=a+b*cloth.stride,dx=x-a,dy=y-b,rev=dx+dy>1;
    this.ids[i*3]=(rev?idx+cloth.stride+1:idx)*3;this.ids[i*3+1]=(idx+1)*3;this.ids[i*3+2]=(idx+cloth.stride)*3;
    this.weights[i*3]=Math.abs(1-dx-dy);this.weights[i*3+1]=rev?1-dy:dx;this.weights[i*3+2]=rev?1-dx:dy;
  }
 }
 update(){
   const n=cloth.normal,p=cloth.pos,q=cloth.rest;
   for(let i=0;i<this.x.length;i+=3){
     const a=this.ids[i],b=this.ids[i+1],c=this.ids[i+2],l=this.weights[i],m=this.weights[i+1],r=this.weights[i+2];
     for(let j=0;j<3;j++){
       this.position[i+j]=this.x[i+j]+l*(p[a+j]-q[a+j])+m*(p[b+j]-q[b+j])+r*(p[c+j]-q[c+j]);
       this.n[i+j]=l*n[a+j]+m*n[b+j]+r*n[c+j];
     }
   }
 }
}
function gpu(canvas){
 const gl=canvas.getContext("webgl",{alpha:true,antialias:true,preserveDrawingBuffer:true});
 if(!gl)throw Error("WebGL unavailable");
 const prog=gl.createProgram();
 function compile(kind,source){
   const shader=gl.createShader(kind);
   gl.shaderSource(shader,source);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   gl.attachShader(prog,shader)
 }
 compile(gl.VERTEX_SHADER,VERTEX);compile(gl.FRAGMENT_SHADER,FRAGMENT);gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 function attribute(name,n){
   const loc=gl.getAttribLocation(prog,name),buf=gl.createBuffer();
   gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,0,0);
   return data=>{gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW)};
 }
 const position=attribute("pos",3),normal=attribute("normal",3),uv=attribute("uv",2);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,cloth.indices,gl.STATIC_DRAW);
 const loc=name=>gl.getUniformLocation(prog,name);
 function texture(i,name,kind){
   gl.activeTexture(gl.TEXTURE0+i);
   const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
   gl.uniform1i(loc(name),i);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
   for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
   for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
   return (data,w,h)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texImage2D(gl.TEXTURE_2D,0,kind,w,h,0,kind,gl.UNSIGNED_BYTE,data)};
 }
 const setField=texture(0,"field",gl.LUMINANCE),setRamp=texture(1,"ramp",gl.RGB);
 const rot=loc('mat'),size=loc('extent'),radius=loc('radius'),modeID=loc('mode');
 let frame=-1,scheme=-1,mode=-1,stamp=-1;
 const finishID=loc('finish'),revealID=loc('reveal');
 return (r,scale,reveal=-1)=>{
   const w=canvas.width,h=canvas.height;
   if(stamp!==version){stamp=version;frame=-1;mode=-1;scheme=-1;}
   gl.uniform1f(finishID,state.finish);gl.uniform1f(revealID,reveal);
   gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniformMatrix3fv(rot,false,r);gl.uniform3f(size,scale*2/w,scale*2/h,-1.2);
   gl.uniform1f(radius,Math.max(1.3,scale*(reveal>=0 ? .00314 : .00352)));
   if(frame!==state.frame){
      frame=state.frame;const d=fieldImage(frame);setField(d.pixels,d.width,d.height);
   }
   if(scheme!==state.palette){
      scheme=state.palette;const p=DATA.palettes[scheme];setRamp(ramp(p),1024,1);
      for(const key of ["ground","edge","trim"])gl.uniform3fv(loc(key),rgb(p[key]).map(v=>v/255));
   }
   function pass(next){
    if(mode!==next){
      mode=next;gl.uniform1i(modeID,mode);uv(mode===1?points.uv:surfaceUV);
    }
    if(mode===1){
      points.update();position(points.position);normal(points.n);
      gl.drawArrays(gl.POINTS,0,points.position.length/3);
   }else{
      position(cloth.pos);normal(cloth.normal);
      gl.drawElements(gl.TRIANGLES,cloth.indices.length,gl.UNSIGNED_SHORT,0)
    }
   }
   if(reveal<0)pass(state.mode);
   else {
     if(reveal>0)pass(0);
     if(reveal<1)pass(1);
   }
 }
}

