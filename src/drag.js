function zoom(z){state.zoom=clip(z,.52,3.15);request()}
const pointers=new Map();
const distance=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
let gesture=null;
function screen(e){
 const rect=canvas.getBoundingClientRect();
 const scale=fit(rect.width,rect.height);
 return [(e.clientX-rect.left-rect.width/2)/scale,(rect.height/2-(e.clientY-rect.top))/scale]
}
function pull(){
 const [x,y,z]=[gesture.dx,gesture.dy,gesture.z+.28*Math.hypot(gesture.dx,gesture.dy)],R=gesture.R;
 cloth.move([R[0]*x+R[1]*y+R[2]*z,R[4]*y+R[5]*z,R[6]*x+R[7]*y+R[8]*z]);
 animate()
}
function showHandle(e){
 const r=canvas.getBoundingClientRect(),h=$('handle');
 h.hidden=false;h.style.left=e.clientX-r.left+'px';h.style.top=e.clientY-r.top+'px'
}
canvas.onpointerdown=e=>{
 if(e.button!==0&&e.button!==2)return;
 e.preventDefault();canvas.setPointerCapture(e.pointerId);spin(false);
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.classList.add("drag");
 if(pointers.size>1){
    cloth.release();$('handle').hidden=true;gesture={kind:'zoom'};animate();return
 }
 const [x,y]=screen(e),R=basis(),id=(e.shiftKey||e.button===2)?null:cloth.pick(x,y,R);
 if(id!==null){
    cloth.grab(id,+$('area').value/1000);
    gesture={kind:'pull',start:[x,y],R,dx:0,dy:0,z:0};moved=false;
    showHandle(e);animate();
    showTip(cloth.hold.belt?tr("拖动腰头，移动整条裙子|Drag the waistband to move the skirt"):tr("滚轮调整抓取深度，松手回弹|Scroll for depth · Release to let go"));
 }else gesture={kind:'orbit'}
};
canvas.onpointermove=e=>{
 const old=pointers.get(e.pointerId);
 if(!old||!gesture)return;
 const before=pointers.size===2?distance():0;
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(before>0){zoom(state.zoom*distance()/before);return}
 if(gesture.kind==='pull'){
    const [x,y]=screen(e);
    gesture.dx=x-gesture.start[0];gesture.dy=y-gesture.start[1];
    if(Math.abs(gesture.dx)+Math.abs(gesture.dy)>.003)moved=true;
    showHandle(e);pull()
 }else if(gesture.kind==='orbit'){
    state.yaw-=(e.clientX-old.x)*.009;
    state.pitch=clip(state.pitch+(e.clientY-old.y)*.007,-1.25,1.25);request()
 }
};
function finish(e){
 if(!pointers.delete(e.pointerId))return;
 if(gesture?.kind==='pull'){
   cloth.release($('keep').checked&&moved);$('handle').hidden=true;
   showTip(cloth.pin?tr("造型已固定 · 点击调节菜单松开|Pinned · Release in fabric controls"):null);
   animate(3.4);
 }
 if(!pointers.size){gesture=null;canvas.classList.remove('drag')}
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=finish;
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onwheel=e=>{
 e.preventDefault();
 if(gesture?.kind==='pull'){gesture.z=clip(gesture.z-e.deltaY*.00051,-.13,.19);moved=true;pull()}
 else zoom(state.zoom*Math.exp(-e.deltaY*.0011))
};
window.addEventListener('keydown',e=>{
 if(tab!=='studio'||$('dialog').open||e.target.matches('input,select,button,a'))return;
 if(e.key===' '){e.preventDefault();play(!state.playing)}
 if(e.key==='Escape'&&!currentPop&&!$('studio').classList.contains('focus'))release();
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){state.yaw+=e.key==='ArrowLeft'?-.16:.16;request()}
});
