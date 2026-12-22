'use strict';
const boot=JSON.parse($('saved').textContent),defaultLang=document.documentElement.lang;
let lang=boot?.lang||defaultLang,tab='studio';
const tr=s=>String(s).split('|')[lang==='zh'?0:1]||String(s).split('|')[0];
const set=(id,s)=>$(id).textContent=tr(s);
function markup(){
 document.documentElement.lang=lang;
 document.title=tr("纹序 · 点云反应扩散斑图的艺术|Turing Atelier · Reaction–Diffusion on Point Clouds");
 for(let e of all('[data-t]'))e.textContent=tr(e.dataset.t);
 for(let e of all('[data-icon]')){if(e.querySelector(':scope > svg.icon'))continue;e.insertAdjacentHTML('afterbegin',ico(e.dataset.icon))}
 for(let e of all('[data-tip]')){e.setAttribute('aria-label',tr(e.dataset.tip));if(e.id!=='canvas')e.title=tr(e.dataset.tip)}
}
let notification;
function announce(s){clearTimeout(notification);$('notice').textContent=s;$('notice').hidden=false;notification=setTimeout(()=>$('notice').hidden=true,3300)}
function showTip(s){$('tipText').textContent=s||tr('拖动裙面拉扯  ·  拖动空白处旋转  ·  滚轮缩放|Pull fabric  ·  Drag background to orbit  ·  Scroll to zoom')}
function fill(el){el.style.setProperty('--fill',100*(+el.value-Number(el.min))/(+el.max-Number(el.min))+'%')}
function on(b,v){b.classList.toggle('on',v);b.setAttribute('aria-pressed',v)}
function safe(s){const x=document.createElement('span');x.textContent=s;return x.innerHTML}
function encode(a){
 const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';
 for(let i=0;i<u.length;i+=24576)s+=btoa(String.fromCharCode(...u.subarray(i,i+24576)));
 return s
}
const baseStyle={shape:0,model:'brussel',seed:3071,density:1};
if(boot?.custom)SKIRTS.push(boot.custom);
let live=boot?.live||{...baseStyle},draft={...live};
const DATA={palettes:PAL},state={palette:0,mode:0,finish:0,frame:0,yaw:.33,pitch:.13,zoom:1,playing:false,spinning:false,...boot?.state};
let cloth,points,surfaceUV,lastField,movie,end,version=0,worker=null,progress=0;
const models={
 brussel:['Brusselator','晕环与斑点|Halo spots','∂ₜu = Dᵤ Δₛu + A − (B+1)u + u²v\n∂ₜv = Dᵥ Δₛv + Bu − u²v'],
 schnak:['Schnakenberg','点状聚集|Clustered spots','∂ₜu = Dᵤ Δₛu + a − u + u²v\n∂ₜv = Dᵥ Δₛv + b − u²v'],
 gray:['Gray–Scott','分叉与迷宫|Branching labyrinths','∂ₜu = Dᵤ Δₛu − uv² + F(1−u)\n∂ₜv = Dᵥ Δₛv + uv² − (F+k)v']
};
function install(spec,field){
 live={...spec};draft={...spec};const g=SKIRTS[live.shape];
 Object.assign(DATA,g,field);DATA.method=field.method||'Closest point / IMEX FFT';
 cloth=new Cloth(new Float32Array(unpack(g.nodes).buffer),g.w,g.h,g.vent);
 surfaceUV=new Float32Array(cloth.count*2);
 for(let y=0;y<=cloth.h;y++)for(let x=0;x<=cloth.w;x++){let i=(y*cloth.stride+x)*2;surfaceUV[i]=x/cloth.w;surfaceUV[i+1]=y/cloth.h}
 points=new Points();lastField=unpack(DATA.field);movie=unpack(DATA.movie);
 end=DATA.times.length-1;state.frame=end;version++;
 $('time').max=end;
}
install(live,boot?.field||REFERENCE);
if(boot){
 const v=boot.pose;if(v){cloth.pos.set(new Float32Array(unpack(v.pos).buffer));cloth.prev.set(cloth.pos);cloth.normals();cloth.waist=v.waist;cloth.pin=v.pin}
 state.frame=boot.state.frame;
 for(const [k,v] of Object.entries(boot.controls))$(k).value=v;
 $('keep').checked=!!cloth.pin;$('stage').classList.toggle('dark',boot.dark)
}
let canvas=$('canvas'),render,fast=true,pending=false,active=0,previous=0,elapsed=0,frameStart=0,moved=false;
try{render=gpu(canvas)}
catch(e){fast=false;const c=canvas.cloneNode(false);canvas.replaceWith(c);canvas=c;render=software(canvas)}
function basis(){
 const s=Math.sin(state.yaw),c=Math.cos(state.yaw),p=Math.sin(state.pitch),q=Math.cos(state.pitch);
 return [c,-s*p,s*q,0,q,p,-s,-c*p,c*q]
}
function fit(w,h){return Math.min(w/.575,h/.722)*state.zoom}
function request(){if(!pending&&tab==='studio'){pending=true;requestAnimationFrame(draw)}}
function animate(seconds=2.1){active=performance.now()+seconds*1000;request()}
function draw(tm){
 pending=false;if(tab!=='studio'||!canvas.width||!canvas.height)return;
 const delta=Math.min(54,Math.max(0,tm-previous));previous=tm;
 if(state.spinning)state.yaw+=delta*.00048;
 if(state.playing&&tm-frameStart>230){
   frameStart=tm;seek(Math.min(end,state.frame+1));if(state.frame===end)play(false)
 }
 if(active>tm||cloth.hold||cloth.wind>0){
   elapsed+=delta*.001;let count=0;
   while(elapsed>=1/90&&count++<4){cloth.step(1/90);elapsed-=1/90}
   if(elapsed>2/90)elapsed=0;cloth.normals()
 }
 const scale=fit(canvas.width,canvas.height);render(basis(),scale);
 const drop=$('shadow');
 const floor=-cloth.rest[3*(cloth.count-1)+1];
 drop.style.bottom=(100*(1-(canvas.clientHeight*0.5+floor*fit(canvas.clientWidth,canvas.clientHeight)/state.zoom)/$('stage').clientHeight)-5.2-100*$("viewport").offsetTop/$('stage').clientHeight)+'%';
 drop.style.transform='scale('+state.zoom+',1) translateY('+((state.zoom-1)*480)+'%)';
 drop.style.opacity=state.zoom>1.28?0:1;
 $('stage').classList.toggle('magnified',state.zoom>1.28);
 if(active>tm||cloth.hold||cloth.wind>0||state.playing||state.spinning)request()
}
function size(){
 if(tab!=='studio')return;
 const r=$("viewport").getBoundingClientRect(),ratio=fast?Math.min(2,Math.max(1.25,devicePixelRatio)):1;
 canvas.width=Math.round(r.width*ratio);canvas.height=Math.round(r.height*ratio);request()
}
function seek(i){
 state.frame=i;$('time').value=i;fill($('time'));$('counter').textContent=String(i+1).padStart(2,'0')+' / '+(end+1);
 $('time').title='t = '+Number(DATA.times[i].toFixed(4));request()
}
function play(v){
 if(v&&state.frame===end)seek(0);state.playing=v;frameStart=performance.now();$('play').innerHTML=ico(v?'pause':'play');request()
}
function spin(v){state.spinning=v;on($('rotate'),v);request()}
function view(y,p=.10){spin(false);state.yaw=y;state.pitch=p;state.zoom=1;request()}
function controls(run=true){
 for(const k of ['soft','wind','area']){$(k+'Out').value=k==='area'?(+$(k).value/10).toFixed(1)+' cm':$(k).value+'%';fill($(k))}
 cloth.soft=+$('soft').value/100;cloth.wind=+$('wind').value/100;on($('breeze'),cloth.wind>0);if(run)animate()
}
let windLevel=42;
for(const k of ['soft','wind','area'])$(k).oninput=()=>{if(+$('wind').value)windLevel=+$('wind').value;controls()};
$('breeze').onclick=()=>{$('wind').value=cloth.wind?0:windLevel;controls()};
$('rotate').onclick=()=>spin(!state.spinning);$('play').onclick=()=>play(!state.playing);
$('time').oninput=e=>{play(false);seek(+e.target.value)};
$('zoomIn').onclick=()=>zoom(state.zoom*1.17);$('zoomOut').onclick=()=>zoom(state.zoom/1.17);
$('expand').onclick=()=>{$('studio').classList.toggle('focus');on($('expand'),$('studio').classList.contains('focus'));size()};
$('dark').onclick=()=>on($('dark'),$('stage').classList.toggle('dark'));
$('back').onclick=()=>view(Math.cos(state.yaw)<0?0:Math.PI,.075);
function release(){cloth.release();cloth.pin=null;$('keep').checked=false;showTip();animate(2.9)}
$('keep').onchange=()=>{if(!$('keep').checked)release()};$('release').onclick=release;
function restore(){
 cloth.reset();$('wind').value=0;$('keep').checked=false;controls(false);elapsed=0;active=0;$('handle').hidden=true;showTip();view(.33,.13)
}
$('restore').onclick=restore;
function choose(i){
 state.palette=i;const p=PAL[i],g=SKIRTS[live.shape];
 const label=lang==='zh'?p.name:p.en;
 $('name').textContent=label;$('subtitle').textContent=lang==='zh'?p.en:g.en+'  /  '+models[live.model][0];
 $('edition').textContent='Nº 0'+(i+1)+'    ·    '+(lang==='zh'?g.custom?'本地导入':g.zh+' 系列':'TEXTILE STUDY');
 $('palName').textContent=label;
 $('chips').innerHTML=[p.ground,p.trim,p.colors[3],p.edge].map(c=>'<i style="background:'+c+'"></i>').join('');
 [...$('swatches').children].forEach((e,k)=>on(e,i===k));request()
}
function showMode(i){
 state.mode=i;all('[data-mode]').forEach(b=>on(b,+b.dataset.mode===i));
 $('scaleKey').hidden=i!==2;
 $('fieldRange').textContent='u    '+Number(DATA.low.toFixed(3))+'  —  '+Number(DATA.high.toFixed(3));request()
}
function finishStyle(i){state.finish=i;all('[data-f]').forEach(b=>on(b,+b.dataset.f===i));request()}
all('[data-f]').forEach(b=>b.onclick=()=>finishStyle(+b.dataset.f));
all('[data-mode]').forEach(b=>b.onclick=()=>{showMode(+b.dataset.mode);if(state.mode===1)announce(tr('显示采样点 |Visible points ')+(points.x.length/3).toLocaleString('en-US'))});
function swatches(){
 const buf=unpack(REFERENCE.field),w=REFERENCE.tw;
 $('swatches').replaceChildren();
 for(const [i,p] of PAL.entries()){
    const c=document.createElement('canvas');c.width=196;c.height=166;
    const g=c.getContext('2d'),im=g.createImageData(c.width,c.height),L=ramp(p);
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
       const k=(y*c.width+x)*4,off=Math.round(buf[(y+784+39*i)*w+x+857+43*i]*1023/255)*3;
       for(let j=0;j<3;j++)im.data[k+j]=L[off+j];im.data[k+3]=255
    }
    g.putImageData(im,0,0);const el=document.createElement('button');
    el.style.backgroundImage='url('+c.toDataURL()+')';el.title=lang==='zh'?p.name:p.en;
    el.setAttribute('aria-label',el.title);el.onclick=()=>choose(i);$('swatches').append(el)
 }
}
function dirty(){return Object.keys(baseStyle).some(k=>live[k]!==draft[k])}
function defaultJob(s){return Object.keys(baseStyle).every(k=>s[k]===baseStyle[k])}
function note(){
 const u=dirty();$('panel').classList.toggle('pending',u);
 set('runText',worker?tr('计算中 |Computing ')+progress+'%   '+tr('· 取消|· Cancel'):'生成并渲染|Simulate & render');
 $('run').style.setProperty('--p',progress+'%');
 set('runNote',worker?'正在求解裙面上的反应扩散方程|Solving on the skirt surface':u?'参数待应用，画布仍显示上一次结果|New parameters · Render to apply':defaultJob(live)?'原始案例 · 320 万点高精度计算|Original study · 3.2M-point simulation':'计算完成 · 可拖动裙面或导出作品|Ready · Pull the fabric or export');
}
function updateSelect(){
 const g=SKIRTS[draft.shape];$('shapeIcon').innerHTML=g.custom?glyph(-1):glyph(draft.shape);
 $('shapeName').textContent=g[lang];$('shapeName').title=g[lang];$('count').textContent=g.count.toLocaleString('en-US')+tr(' 源点| source points');
 $('modelName').textContent=models[draft.model][0];$('modelDesc').textContent=tr(models[draft.model][1]);$('modelIcon').innerHTML=cells(draft.model);
 $('density').value=Math.round(draft.density*100);$('densityOut').value=draft.density.toFixed(2)+'×';fill($('density'));
 $('seed').value=draft.seed;note()
}
function menu(id,source,entries,select){
 const root=$(id);root.replaceChildren();
 for(const [key,icon,name,sub,sel] of entries){
   const b=document.createElement('button');b.innerHTML='<i>'+icon+'</i><span><strong>'+safe(name)+'</strong><small>'+safe(sub)+'</small></span>';
   b.classList.toggle('on',sel);b.onclick=()=>{hidePop();select(key);updateSelect()};root.append(b)
 }
 pop(id,source,true)
}
$('garment').onclick=()=>menu('shapes','garment',SKIRTS.map((g,i)=>[i,glyph(g.custom?-1:i),g[lang],g.count.toLocaleString('en-US')+tr(' 点| points'),draft.shape===i]),i=>draft.shape=i);
$('reaction').onclick=()=>menu('models','reaction',Object.entries(models).map(([k,v])=>[k,cells(k),v[0],tr(v[1]),draft.model===k]),k=>draft.model=k);
$('density').oninput=e=>{draft.density=Number(e.target.value)/100;$('densityOut').value=draft.density.toFixed(2)+'×';fill(e.target);note()};
$('seed').oninput=e=>{draft.seed=clip(Math.round(+e.target.value||1),1,999999);note()};
$('seed').onchange=()=>{$('seed').value=draft.seed};
$('dice').onclick=()=>{draft.seed=1+Math.floor(Math.random()*999999);updateSelect()};
let currentPop=null;
function hidePop(){if(currentPop){currentPop.hidePopover();currentPop=null}}
function pop(id,anchor,full=false){
 const p=$(id),again=currentPop===p;hidePop();if(again)return;
 const b=$(anchor).getBoundingClientRect();
 if(full)p.style.width=Math.max(b.width,255)+'px';
 p.showPopover();currentPop=p;
 p.style.top=(b.bottom+8+p.offsetHeight<innerHeight?b.bottom+8:Math.max(8,b.top-8-p.offsetHeight))+'px';
 p.style.left=clip(full?b.left:b.right-p.offsetWidth,7,innerWidth-p.offsetWidth-7)+'px'
}
$('tune').onclick=()=>pop('tuning','tune');$('export').onclick=()=>pop('outputs','export');
document.addEventListener('pointerdown',e=>{if(currentPop&&!currentPop.contains(e.target)&&!e.target.closest('#garment,#reaction,#tune,#export'))hidePop()});
$('outputs').addEventListener('click',hidePop);all('[data-hide]').forEach(b=>b.onclick=hidePop);
window.addEventListener('resize',hidePop);$('panel').addEventListener('scroll',hidePop);
window.addEventListener('keydown',e=>{if(e.key==='Escape'){hidePop();$('studio').classList.remove('focus');on($('expand'),false)}});
function dialog(html,cls=''){
 hidePop();$('dialog').className=cls;$('inside').innerHTML=html;$('dialog').showModal()
}
$('dialog').addEventListener('close',()=>{$('inside').replaceChildren()});
$('dialog').onclick=e=>{if(e.target===$('dialog')){let b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close()}};
$('close').onclick=()=>$('dialog').close();

function solvePayload(r,g){
 const fw=r.fw||g.w+1,fh=r.fh||g.h+1;
 const n=r.frames.length-1,d=fw*fh,arr=new Uint8Array(n*d);
 for(let t=0;t<n;t++){
   const a=r.frames[t];
   if(a.length!==d)throw Error('Frame size mismatch');
   for(let j=0;j<d;j++)arr[d*t+j]=clip(Math.round(255*a[j]),0,255)
 }
 let field=r.field,tw=r.tw,th=r.th;
 if(!field){
   tw=1536;th=1024;field=new Uint8Array(tw*th);
   for(let i=0;i<th;i++){
     const y=i*(g.h)/(th-1),j=Math.min(g.h-1,Math.floor(y)),b=y-j;
     for(let k=0;k<tw;k++){
       const x=k*g.w/(tw-1),f=Math.min(g.w-1,Math.floor(x)),a=x-f,idx=j*(g.w+1)+f;
       const l0=r.values[idx]*(1-a)+r.values[idx+1]*a,l1=r.values[idx+g.w+1]*(1-a)+r.values[idx+g.w+2]*a;
       field[i*tw+k]=clip(Math.round(255*(l0*(1-b)+l1*b)),0,255)
     }
   }
 }
 if(!n||tw*th!==field.length||r.times.length!==n+1||!Number.isFinite(r.low+r.high))throw Error('Invalid solver output');
 return {movie:encode(arr),times:Array.from(r.times),fw,fh,field:encode(field),tw,th,method:r.method,high:r.high,low:r.low}
}
function stop(){
 if(worker)worker.terminate();worker=null;progress=0;note();$('run').classList.remove('busy');
 for(const e of all('#garment,#reaction,#density,#seed,#upload,#dice'))e.disabled=false
}
function complete(spec,field){
 stop();play(false);install(spec,field);seek(end);controls(false);view(.33,.13);choose(state.palette);showTip();updateSelect();$('keep').checked=false;
 showMode(state.mode);announce(tr('渲染完成 · 可播放斑图演化|Ready · Play the pattern evolution'))
 if(tab==='gallery'&&fitting)gallery();
}
function runJob(){
 if(worker){stop();return}
 const spec={...draft},g=SKIRTS[spec.shape];
 if(defaultJob(spec)){complete(spec,REFERENCE);return}
 const src=$('solver').textContent+'\nonmessage=async e=>{try{let data=await solveRD(e.data,p=>postMessage({progress:p}));postMessage({data})}catch(e){postMessage({error:String(e)})}}';
 const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
 worker=new Worker(url);URL.revokeObjectURL(url);
 $('run').classList.add('busy');for(const e of all('#garment,#reaction,#density,#seed,#upload,#dice'))e.disabled=true;
 progress=0;note();
 function failure(s){stop();announce(tr('计算未完成 · |Computation failed · ')+s)}
 worker.onerror=e=>failure(e.message);
 worker.onmessage=({data:d})=>{
   if(d.error)return failure(d.error);
   if(d.progress!==undefined){progress=Math.round(d.progress*100);note();return}
   try{complete(spec,solvePayload(d.data,g))}catch(e){failure(e.message)}
 };
 worker.postMessage({...spec,smoothMovie:true,nodes:new Float32Array(unpack(g.nodes).buffer),w:g.w,h:g.h,vent:g.vent})
}
$('run').onclick=runJob;
$('reset').onclick=()=>{stop();$('soft').value=72;$('area').value=49;windLevel=42;install(baseStyle,REFERENCE);play(false);choose(0);showMode(0);finishStyle(0);seek(end);updateSelect();$('stage').classList.remove('dark');on($('dark'),false);restore()};
$('math').onclick=()=>{
 const m=models[draft.model];
 dialog('<h2>'+m[0]+'</h2><p class="formula">'+m[2]+'</p><p>'+tr('u、v 是两种组分的浓度，Δₛ 表示沿裙面扩散。密度控制斑纹的特征尺度，改变种子可在同一版型上生成新的分布。显示时使用归一化后的 u。|The fields u and v are concentrations. Δₛ describes diffusion along the cloth. Density controls pattern scale and the seed changes the initial perturbation. Colors follow normalized u.')+'</p><p>'+tr(defaultJob(draft)?'这组默认参数回放原案例的高精度计算。扩散步在三维网格上使用最近点延拓与半隐式傅里叶求解，A = 3，B = 9.42。|This preset replays the original high-resolution run using closest-point extension and a semi-implicit Fourier scheme in a 3D grid. A = 3, B = 9.42.':'交互计算使用从点云拟合的裙面，在局部网格上按空间距离计算扩散。腰口、下摆和开衩采用无通量边界。|Live runs approximate diffusion using spatial distances on the fitted skirt surface. The waist, hem and vent have no-flux boundaries.')+'</p>')
};
$('upload').onclick=()=>{
 dialog('<h2>'+tr('导入裙装点云|Import a skirt cloud')+'</h2><p>'+tr('请选择单条裙子的外层表面，移除人台、内衬和背景。腰头朝上，文件只在本机处理。|Use the outer surface of one skirt, waistband up. Remove the mannequin, lining and background. Files stay on this device.')+'</p>'+
 '<div class="row"><label for="axis">'+tr('竖直方向|Up axis')+'</label><select id="axis"><option value="auto">'+tr('自动判断|Auto')+'</option><option value="y">+Y</option><option value="z">+Z</option><option value="x">+X</option></select></div>'+
 '<label class="drop" id="drop" for="file">'+ico('upload')+'<strong id="dropLabel">'+tr('拖入文件或点击选择|Drop a file or browse')+'</strong><small>PLY · XYZ · CSV · TXT · OBJ · NPY</small></label><input id="file" type="file" hidden accept=".xyz,.txt,.ply,.csv,.npy,.obj"><p id="error"></p><small>'+tr('导入后选择数学模型，点击“生成并渲染”。|Choose a model after import, then select Simulate & render.')+'</small>');
 const zone=$('drop'),up=$('file');
 if(!boot)zone.insertAdjacentHTML('beforebegin','<p class="samples">'+tr('样例下载|Sample files')+'  '+SKIRTS.slice(0,4).map(g=>'<a href="data/'+g.id+'.ply" download>'+safe(g[lang])+'</a>').join('  ·  ')+'</p>');
 async function readFile(f){
  if(!f||up.disabled)return;up.disabled=true;const axis=$('axis').value;
  set('dropLabel','正在拟合裙面…|Fitting the surface…');$('error').textContent='';
  try{
   const g=await importSkirt(f,axis);
   if(!up.isConnected)return;
   const sku={...g,id:'file'+SKIRTS.length,zh:f.name,en:f.name,custom:true,credit:g.credit||'User import · '+f.name};
   for(const k of ['nodes','pointXYZ','pointUV'])sku[k]=encode(g[k]);
   SKIRTS.push(sku);draft.shape=SKIRTS.length-1;updateSelect();$('dialog').close();announce(tr('点云已读取，请生成并渲染。|Cloud loaded. Select Simulate & render.'))
  }catch(e){if(up.isConnected){$('error').textContent=tr(e.message);set('dropLabel','请重新选择文件|Choose another file');up.disabled=false;up.value=''}}
 }
 up.onchange=()=>readFile(up.files[0]);zone.ondragover=e=>{e.preventDefault();zone.classList.add('drag')};zone.ondragleave=()=>zone.classList.remove('drag');
 zone.ondrop=e=>{e.preventDefault();zone.classList.remove('drag');readFile(e.dataTransfer.files[0])}
};
$('help').onclick=()=>dialog('<h2>'+tr('纹序 · 设计指南|Turing Atelier · Guide')+'</h2><p>'+tr('从裙装点云中选择版型，或点上传图标导入自己的点云。选择一种反应扩散方程，调整密度和种子，最后选材质与配色并生成。渲染完成后可在下方时间轴回放演化。|Choose a skirt or import your own cloud. Select an equation, density and seed. Pick a finish and a palette, then simulate. Scrub the timeline to see the print emerge.')+'</p><h3>'+tr('手势与微风|Gestures & breeze')+'</h3><p>'+tr('拉动布料或整个腰头。拖动时滚轮改变深度。拖动空白、按住 Shift 拖动或用鼠标右键旋转。滚轮或双指缩放。微风旁的调节按钮可以设置风力、柔软度、抓取范围和定形。|Pull the cloth or the waistband. Scroll while pulling to change depth. Drag the background, Shift-drag or right-drag to orbit. Scroll or pinch to zoom. Open the sliders next to Breeze to change wind, softness, grip or pin a fold.')+'</p><h3>'+tr('数据与方法|Data & method')+'</h3><p>'+tr('原始一步裙案例使用最近点延拓和傅里叶方法。交互重算使用点云重建裙面的离散扩散算子，两者的细节会有差异。点云视图与 PLY 下载使用显示样本。|The pencil-skirt reference uses closest-point extension and Fourier stepping. Live runs use a discrete diffusion operator on a fitted surface and can differ in detail. Point view and PLY export use display samples.')+'</p><p>'+safe(DATA.credit)+'</p><p>Macdonald, Merriman & Ruuth (2013). <a target="_blank" rel="noopener" href="https://doi.org/10.1073/pnas.1221408110">Simple computation of reaction–diffusion processes on point clouds.</a></p><p>'+tr('导出的独立网页保留当前作品和交互，画册与影片随工作室提供。|The exported HTML retains the interactive study. The lookbook and films are included with the studio.')+'</p>');
function fileTag(){return 'Turing-'+DATA.id+'-'+live.model+'-'+(state.palette+1)+'-'+state.frame}
function download(blob,name){
 const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),45000)
}
$('save').onclick=()=>{
 const out=document.createElement('canvas'),ctx=out.getContext('2d');
 out.width=canvas.width;out.height=canvas.height;
 ctx.fillStyle=$('stage').classList.contains('dark')?'#22332e':'#f5f4ec';ctx.fillRect(0,0,out.width,out.height);
 render(basis(),fit(canvas.width,canvas.height));ctx.drawImage(canvas,0,0);
 out.toBlob(b=>download(b,fileTag()+'.png'))
};
$('print').onclick=async()=>download(await bakeFrame(state.frame,state.palette),fileTag()+'-map.png');
$('cloudOut').onclick=()=>{
 points.update();const n=points.x.length/3,raw=new Uint8Array(n*24),v=new DataView(raw.buffer),im=fieldImage(state.frame);
 const header='ply\nformat binary_little_endian 1.0\ncomment Turing Atelier / '+live.model+'\ncomment '+DATA.credit.replace(/[^ -~]/g,' ')+'\nelement vertex '+n+'\nproperty float x\nproperty float y\nproperty float z\nproperty float s\nproperty float t\nproperty float u_normalized\nend_header\n';
 for(let i=0;i<n;i++){
   const s=points.uv[2*i],t=points.uv[2*i+1],l=clip(Math.floor(s*im.width),0,im.width-1),k=clip(Math.floor(t*im.height),0,im.height-1);
   for(let j=0;j<3;j++)v.setFloat32(i*24+j*4,points.position[3*i+j],true);
   v.setFloat32(i*24+12,s,true);v.setFloat32(i*24+16,t,true);v.setFloat32(i*24+20,im.pixels[k*im.width+l]/255,true)
 }
 download(new Blob([header,raw]),fileTag()+'.ply')
};
$('offline').onclick=()=>{
 const custom=SKIRTS[live.shape].custom?SKIRTS[live.shape]:null;
 const tag={lang,live:{...live,shape:custom?initialCount:live.shape},custom,state:{...state,playing:false},
  field:defaultJob(live)?null:Object.fromEntries(['tw','th','fw','fh','times','low','high','field','movie','method'].map(k=>[k,DATA[k]])),
  pose:{pos:encode(cloth.pos),waist:cloth.waist,pin:cloth.pin},controls:{wind:$('wind').value,soft:$('soft').value,area:$('area').value},dark:$('stage').classList.contains('dark')};
 const html=originalPage.replace(/(<script type="application\/json" id="saved">)[\s\S]*?(<\/script>)/,(_,start,stop)=>start+JSON.stringify(tag).replace(/</g,'\\u003c')+stop);
 download(new Blob(['<!doctype html>\n',html],{type:'text/html;charset=utf-8'}),fileTag()+'.html')
};

