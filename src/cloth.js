/* A thin, open sheet with finite rest lengths. Units are metres and seconds.
 * PBD handles stretch and shear. Multi-edge constraints and local curvature
 * regularization provide bending resistance. The hip support is a soft proxy. */
class Cloth {
  constructor(rest,w,h,vent) {
    this.w=w;this.h=h;this.stride=w+1;this.count=(w+1)*(h+1);
    this.vent=Math.round(h*vent);
    this.rest=rest;this.pos=rest.slice();this.prev=rest.slice();
    this.normal=new Float32Array(rest.length);
    this.inv=new Float32Array(this.count);
    this.rx=new Float32Array(h+1);this.rz=new Float32Array(h+1);this.cz=new Float32Array(h+1);
    this.hold=null;this.pin=null;this.soft=.71;this.wind=0;
    this.clock=0;this.waist=[0,0,0];this.wvel=[0,0,0];
    const faces=[],a=[],b=[],type=[],len=[];
    const connect=(i,j,kind)=>{
      const m=i*3,n=j*3;
      a.push(i);b.push(j);type.push(kind);
      len.push(Math.hypot(rest[m]-rest[n],rest[m+1]-rest[n+1],rest[m+2]-rest[n+2]));
    };
    for(let y=0;y<=h;y++){
      let low=Infinity,high=-Infinity;
      for(let x=0;x<=w;x++){
        const i=y*(w+1)+x;
        this.inv[i]=y<=3?0:Math.min(1,(y-3)/3);
        this.rx[y]=Math.max(this.rx[y],Math.abs(rest[3*i]));
        low=Math.min(low,rest[3*i+2]);high=Math.max(high,rest[3*i+2]);
        if(y<h&&x<w){
          faces.push(i,i+w+1,i+1,i+1,i+w+1,i+w+2);
          connect(i,i+w+2,1);connect(i+1,i+w+1,1);
        }
        if(x<w)connect(i,i+1,0);
        if(y<h)connect(i,i+w+1,0);
        if(x+2<=w)connect(i,i+2,2);
        if(y+2<=h)connect(i,i+2*(w+1),2);
        if(x+4<=w)connect(i,i+4,3);
        if(y+4<=h)connect(i,i+4*(w+1),3);
      }
      this.rz[y]=(high-low)*.5;this.cz[y]=(high+low)*.5;
      if(y<=this.vent)connect(y*(w+1)+w-1,y*(w+1)+1,2);
    }
    this.links={a:new Uint16Array(a),b:new Uint16Array(b),len:new Float32Array(len),type:new Uint8Array(type)};
    this.indices=new Uint16Array(faces);
    this.normals();
  }
  reset(){
    this.pos.set(this.rest);this.prev.set(this.rest);
    this.hold=null;this.pin=null;this.waist.fill(0);this.wvel.fill(0);
    this.clock=0;this.normals();
  }
  // Hit-test against the currently deformed triangles in an orthographic view.
  pick(x,y,R){
    const ids=this.indices,p=this.pos;
    let best=-1e10,contact=null;
    for(let f=0;f<ids.length;f+=3){
      const ia=ids[f]*3,ib=ids[f+1]*3,ic=ids[f+2]*3;
      const ax=p[ia]*R[0]+p[ia+2]*R[6],ay=p[ia]*R[1]+p[ia+1]*R[4]+p[ia+2]*R[7];
      const bx=p[ib]*R[0]+p[ib+2]*R[6]-ax,by=p[ib]*R[1]+p[ib+1]*R[4]+p[ib+2]*R[7]-ay;
      const cx=p[ic]*R[0]+p[ic+2]*R[6]-ax,cy=p[ic]*R[1]+p[ic+1]*R[4]+p[ic+2]*R[7]-ay;
      const det=bx*cy-by*cx;
      if(Math.abs(det)<1e-12)continue;
      const b=((x-ax)*cy-(y-ay)*cx)/det,c=(bx*(y-ay)-by*(x-ax))/det,a=1-b-c;
      if(a<0||b<0||c<0)continue;
      const z=(a*p[ia]+b*p[ib]+c*p[ic])*R[2]+(a*p[ia+1]+b*p[ib+1]+c*p[ic+1])*R[5]+(a*p[ia+2]+b*p[ib+2]+c*p[ic+2])*R[8];
      if(z>best){best=z;contact=(a>b?(a>c?ia:ic):(b>c?ib:ic))/3}
    }
    return contact;
  }
  grab(index,radius) {
    const x=index%this.stride, y=Math.floor(index/this.stride);
    const near=[];
    // Select a material patch. Do not catch the opposite side of the slit.
    for(let j=Math.max(4,y-9);j<=Math.min(this.h,y+9);j++)for(let i=0;i<=this.w;i++){
      let dx=Math.abs(x-i);
      if(j<=this.vent&&y<=this.vent)dx=Math.min(dx,this.w-dx);
      const d=Math.hypot((j-y)*.00938,dx*.0096);
      if(d>radius)continue;
      const m=(j*this.stride+i)*3;
      near.push([m,Math.pow(1-d/radius,2),this.pos[m],this.pos[m+1],this.pos[m+2]]);
    }
    this.pin=null;
    this.hold={index,near,belt:y<=4,shift:[0,0,0],target:[0,0,0],start:this.waist.slice(),y};
  }
  move(vec){
    const g=this.hold;if(!g)return;
    const limit=g.belt?.165:Math.min(.29,.035+g.y*.0056);
    const a=Math.min(1,limit/Math.max(1e-7,Math.hypot(...vec)));
    for(let k=0;k<3;k++)g.target[k]=a*vec[k];
  }
  release(keep=false){
    if(keep&&this.hold)this.pin=this.hold;
    this.hold=null;
  }
  seam(){
    const p=this.pos;
    for(let j=0;j<=this.vent;j++){
      const a=3*j*this.stride,b=a+3*this.w;
      for(let c=0;c<3;c++)p[a+c]=p[b+c]=.5*(p[a+c]+p[b+c]);
    }
  }
  step(dt) {
    const pos=this.pos, prev=this.prev,base=this.rest;
    const softness=this.soft,gravity=.58+softness*.54,g=this.hold||this.pin;
    const wind=this.wind,clock=this.clock+=dt;
    if(g) for(let c=0;c<3;c++){
      const diff=g.target[c]-g.shift[c];
      g.shift[c]+=Math.min(.024,Math.max(-.024,diff*.39));
    }
    for(let c=0;c<3;c++){
      if(g&&g.belt){
        this.waist[c]=g.start[c]+g.shift[c];this.wvel[c]=0;
      }else{
        this.wvel[c]=(this.wvel[c]-240*dt*this.waist[c])*.84;
        this.waist[c]+=dt*this.wvel[c];
      }
    }
    // Damped Verlet with a weak fit-to-form force. Gravity acts vertically.
    const damping=Math.exp(-(5.9-2.45*softness)*dt),dt2=dt*dt;
    for(let y=0;y<=this.h;y++){
      const v=y/this.h,fit=(210-133*softness)*(1.7-.77*v);
      const breeze=wind*(.13+.87*v*v);
      const puffX=breeze*(3.5+4.2*Math.sin(4.8*clock-5.7*v)+1.8*Math.sin(9*clock-4.2*v));
      const puffZ=breeze*(3.1*Math.cos(clock*3.57+3.8*v));
      for(let i=y*this.stride;i<(y+1)*this.stride;i++){
        const m=i*3;
        if(y<=3){for(let k=0;k<3;k++)pos[m+k]=prev[m+k]=base[m+k]+this.waist[k];continue}
        const wx=puffX+breeze*.9*Math.sin(clock*7.17+i%this.stride*.29);
        for(let k=0;k<3;k++){
          let value=pos[m+k];
          const vel=Math.max(-.024,Math.min(.024,(value-prev[m+k])*damping));
          const force=(base[m+k]+this.waist[k]*(1-v*.48)-value)*fit+(k===0?wx:k===1?-gravity:puffZ);
          pos[m+k]=value+vel+dt2*force;
          prev[m+k]=value;
        }
      }
    }
    const bend=.92-.77*softness,stiff=[.99-.21*softness,.75-.53*softness,bend*.69,bend*.43];
    const {a,b,len,type}=this.links,weight=this.inv;
    const loops=5;
    for(let k=0;k<loops;k++){
      const reverse=k%2!==0;
      for(let z=0;z<len.length;z++){
        const n=reverse?len.length-1-z:z;
        const i=a[n],j=b[n],wa=weight[i],wb=weight[j],sum=wa+wb;
        if(sum===0)continue;
        const m=i*3,t=j*3;
        const x=pos[m]-pos[t],y=pos[m+1]-pos[t+1],zz=pos[m+2]-pos[t+2];
        const d2=x*x+y*y+zz*zz;
        if(d2<1e-15)continue;
        const factor=(1-len[n]/Math.sqrt(d2))*stiff[type[n]]/sum;
        const f=wa*factor,r=wb*factor;
        pos[m]-=x*f;pos[m+1]-=y*f;pos[m+2]-=zz*f;
        pos[t]+=x*r;pos[t+1]+=y*r;pos[t+2]+=zz*r;
      }
      if(g&&!g.belt){
        for(const item of g.near){
          const amount=(.14+.60*softness)*item[1];
          for(let c=0;c<3;c++){
            const m=item[0]+c;
            pos[m]+=(item[c+2]+g.shift[c]-pos[m])*amount;
          }
        }
      }
      this.seam();
    }
    // Regularize curvature changes without damping the pre-cut pleats.
    const smooth=.162-.119*softness;
    for(let j=4;j<this.h;j++){
      const a=this.stride*3;
      for(let i=j*this.stride+1;i<(j+1)*this.stride-1;i++){
        const m=i*3;
        for(let k=m;k<m+3;k++){
          const lap=(pos[k-3]+pos[k+3]+pos[k-a]+pos[k+a])-(base[k-3]+base[k+3]+base[k-a]+base[k+a]);
          pos[k]+=smooth*(.25*lap-pos[k]+base[k]);
        }
      }
    }
    // A soft elliptical support prevents most front/back interpenetration.
    for(let j=4;j<=this.h;j++){
      const v=j/this.h, shrink=.94-.48*Math.pow(v,1.42);
      const rx=this.rx[j]*shrink,rz=this.rz[j]*shrink;
      for(let i=j*this.stride;i<(j+1)*this.stride;i++){
        const m=i*3,x=pos[m]-this.waist[0],z=pos[m+2]-this.cz[j]-this.waist[2];
        const t=x*x/(rx*rx)+z*z/(rz*rz);
        if(t<1&&t>1.e-8){
          const a=(1/Math.sqrt(t)-1)*.6;
          pos[m]+=a*x;pos[m+2]+=a*z;
        }
      }
    }
    this.seam();
  }
  normals(){
    const p=this.pos,n=this.normal,ids=this.indices;
    n.fill(0);
    for(let k=0;k<ids.length;k+=3){
      const a=3*ids[k],b=3*ids[k+1],c=3*ids[k+2];
      const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2];
      const r=p[c]-p[a],s=p[c+1]-p[a+1],t=p[c+2]-p[a+2];
      const nx=y*t-z*s,ny=z*r-x*t,nz=x*s-y*r;
      for(let u=0;u<3;u++){
        const m=3*ids[k+u];n[m]+=nx;n[m+1]+=ny;n[m+2]+=nz;
      }
    }
    for(let j=0;j<=this.vent;j++){
      const a=j*this.stride*3,b=a+3*this.w;
      for(let k=0;k<3;k++)n[a+k]=n[b+k]=n[a+k]+n[b+k];
    }
    for(let i=0;i<n.length;i+=3){
      const f=1/Math.sqrt(n[i]*n[i]+n[i+1]*n[i+1]+n[i+2]*n[i+2]+1.e-24);
      n[i]*=f;n[i+1]*=f;n[i+2]*=f;
    }
  }
}

