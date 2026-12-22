const looks=[
 ['青岚|Qinglan','新中式|Modern Chinese','象牙色立领衫、垂玉耳坠与孔雀绿高跟鞋。|An ivory mandarin collar with jade drops and peacock heels.'],
 ['知夏|Zhixia','轻法式|Parisian chic','雾蓝泡袖、珍珠耳钉与奶白尖头鞋。|Mist-blue puff sleeves, pearls and ivory pumps.'],
 ['晚棠|Wantang','海派复古|Shanghai retro','酒红垂领、复古波浪卷与金色耳饰。|A wine-red draped neckline, soft waves and gold earrings.'],
 ['如澈|Ruche','都会极简|Urban minimalism','黑色无袖高领配银色耳饰与同色高跟鞋。|A black sleeveless turtleneck with sculpted silver and black heels.'],
 ['星遥|Xingyao','鎏金晚宴|Evening glamour','香槟色斜肩缎衫、水晶长耳坠与金色高跟鞋。|Champagne satin, crystal drop earrings and gold stilettos.']
];
const photo=i=>'media/look0'+(i+1)+'.png';
const palLabel=i=>lang==='zh'?PAL[i].name:PAL[i].en;
let look=0,film=0,fitting=false;
function gallery(){
 const m=looks[look],src=photo(look),g=$('gallery');
 g.innerHTML='<div class="subhead"><div><div class="over"><i></i>LOOKBOOK &nbsp; / &nbsp; 01 — 05</div><h2>'+tr('一步裙 · 五款定妆|Five ways to style a pencil skirt')+'</h2></div><div class="segment"><button id="photos">'+tr('定妆照|Portraits')+'</button><button id="try">'+tr('试穿当前印花|Try my print')+'</button></div></div><div id="board"></div><p class="caption">'+tr('AI 生成的成年虚拟模特 · 原定妆图展示一步裙搭配，印花位置为设计示意。|AI-generated adult models. Campaign images illustrate the original looks and approximate print placement.')+' &nbsp; <a href="media/credits.txt" target="_blank">'+tr('图像与授权|Credits')+'</a></p>';
 if(fitting)g.querySelector('.caption').textContent=tr('五位虚拟模特保留各自的定妆配色。印花投影在照片中的一步裙正面，仅供搭配参考。|Each model keeps her original colorway. The print follows the front of each photographed pencil skirt. This preview does not predict sizing.');
 on($('photos'),!fitting);on($('try'),fitting);
 $('photos').onclick=()=>{fitting=false;gallery()};$('try').onclick=()=>{fitting=true;gallery()};
 if(fitting){fittingRoom();return}
 $('board').innerHTML='<div class="spread"><a target="_blank" class="triptych" href="'+src+'"><img src="'+src+'" alt="'+tr(m[0])+'">'+ico('expand')+'</a><div class="lookinfo"><div class="faces">'+seq(5,i=>'<button aria-label="'+tr(looks[i][0])+'" title="'+tr(looks[i][0])+'" class="'+(i===look?'on':'')+'" style="background-image:url('+photo(i)+')" data-look="'+i+'"></button>')+'</div><div class="over">LOOK &nbsp; 0'+(look+1)+' &nbsp; / &nbsp; '+tr(m[1])+'</div><h2>'+tr(m[0])+'</h2><em>'+palLabel(look)+'</em><p>'+tr(m[2])+'</p><button class="primary" id="useLook">'+ico("swatch")+tr('在工作室打开这款配色|Open this colorway')+'</button><a class="downLink" download href="'+src+'">'+ico('save')+tr('下载定妆照|Download portrait')+'</a></div></div>';
 all('[data-look]').forEach(b=>b.onclick=()=>{look=+b.dataset.look;gallery()});
 $('useLook').onclick=()=>{choose(look);switchTab('studio')}
}
// Each outfit is a separate garment layer over the front-view photograph.
// The measured waist/hip/hem stations use pixels on the 1536 x 1024 plates.
const patterns=[
 [[327,711,823],[348,708,826],[390,691,844],[423,682,854],[462,681,857],[499,685,854],[566,698,842],[655,712,824]],
 [[336,710,828],[355,707,831],[393,689,848],[435,678,856],[467,677,857],[516,683,851],[610,702,826],[666,711,818]],
 [[341,707,830],[362,704,836],[404,683,852],[444,670,862],[477,668,864],[513,672,861],[610,693,844],[691,708,834]],
 [[331,716,831],[353,714,837],[405,696,864],[457,690,872],[494,692,869],[562,709,851],[656,728,829]],
 [[323,711,828],[344,709,831],[395,690,851],[430,681,862],[462,680,862],[496,685,857],[552,699,845],[645,719,832]]
];
function renderFitting(i,field,finish){
 const p=patterns[i],lo=p[0][0],hi=p.at(-1)[0],c=$('fit'+i),ct=c.getContext('2d');
 const {width:w,height:h}=field,sample=printSampler(field,i),ss=3;
 const layer=document.createElement('canvas');layer.width=256*ss;layer.height=412*ss;
 const cg=layer.getContext('2d'),im=cg.createImageData(layer.width,layer.height),d=im.data;
 function station(y,k){
    let j=0;while(j<p.length-2&&y>p[j+1][0])j++;
    const a=p[j],b=p[j+1],x=p[Math.max(0,j-1)],z=p[Math.min(p.length-1,j+2)],t=clip((y-a[0])/(b[0]-a[0]),0,1);
    const u=(b[k]-x[k])/(b[0]-x[0]),v=(z[k]-a[k])/(z[0]-a[0]);
    return a[k]+(b[k]-a[k])*t*t*(3-2*t)+(b[0]-a[0])*t*(1-t)*(u*(1-t)-v*t)
 }
 for(let j=0;j<layer.height;j++){
   const y=307+(j+.5)/ss;
   const l=station(y,1)-.6,r=station(y,2)+.6;
   for(let q=0;q<layer.width;q++){
     const x=640+(q+.5)/ss;if(x<l||x>r)continue;
     const t=(x-l)/(r-l),s=t*2-1;
     const waist=lo+[1,1,2,-4,-1.4][i]*s+1.4*(1-s*s);
     const hem=hi+[3*Math.sin(5*s+1.7),1.8*Math.cos(5*s),3*Math.sin(3*s),4*Math.cos(3*s),2*Math.sin(s*4)][i];
     let v=(y-waist)/(hem-waist);if(v<0||v>1||t<0)continue;
     const u=.5+Math.asin(clip(s,-1,1))/(2*pi);
     const f=4*(q+j*layer.width);
     sample(Math.floor(w*u),Math.min(h-1,Math.floor(v*h)),d,f);
     const light=.98-.43*Math.abs(s)**3+.06*Math.cos(6*s+v*3)+.039*Math.sin(v*38+s*3),spec=finish===1?0:(finish===2?29:14)*Math.exp(-((s-.45)**2)/.061);
     for(let z=0;z<3;z++)d[f+z]=d[f+z]*light+spec
   }
 }
 cg.putImageData(im,0,0);ct.imageSmoothingQuality='high';ct.drawImage(layer,128,307,256,412);
 if(i===2){ct.globalCompositeOperation='destination-out';ct.fill(new Path2D('M320 348 Q306 347 298 349 Q294 354 302 355 L315 357 L317 363 L308 366 289 378 Q286 385 295 383 L312 376 L293 387 Q290 393 298 391 L321 383 L305 393 Q302 398 311 396 L332 389 346 404 363 370 Z'))}
}
async function fittingRoom(){
 const target=$('board'),{frame,finish}=state,field=fieldImage(frame);
 target.innerHTML='<div class="lineup">'+seq(looks.length,i=>
   '<figure><div><img src="'+photo(i)+'" alt="'+tr(looks[i][0])+'"><canvas id="fit'+i+'" width="512" height="1024"></canvas></div>'+
   '<figcaption>'+tr(looks[i][0])+'<small><i style="--base:'+PAL[i].ground+';--edge:'+PAL[i].edge+'"></i>'+palLabel(i)+'</small></figcaption></figure>'
 )+'</div><div class="fitfoot"><span>'+tr('一款印花 · 五种配色|One print · Five colorways')+' &nbsp; / &nbsp; '+models[live.model][0]+' · '+tr('第 '+(frame+1)+' 帧|Frame '+(frame+1))+'</span><button id="returnDesign" class="primary">'+tr('继续设计|Back to design')+ico('arrow')+'</button></div>';
 $('returnDesign').onclick=()=>switchTab('studio');
 // Snapshot the completed field once. Look i uses the palette shown on portrait i.
 for(let i=0;i<looks.length;i++){
   await new Promise(requestAnimationFrame);
   if(!target.isConnected||tab!=='gallery')return;
   renderFitting(i,field,finish)
 }
 target.dataset.ready='true';
}
function cinema(){
 const list=[
 ['bloom-'+lang,'cover-'+lang,'一步生花|In Bloom','39 s · 1920 × 1080','横版宣传片|Campaign film'],
 ['breeze',null,'点云到布面|Points to fabric','8 s · 1080 × 1440','旋转与微风 · 无声|Spin & breeze · silent'],
 ['bloom-vertical','cover-vertical','一步生花|In Bloom','39 s · 1080 × 1920','中文竖版|Vertical · Chinese']];
 const m=list[film],video='media/'+m[0]+'.mp4',poster=m[1]?'media/'+m[1]+'.jpg':'';
 $('cinema').innerHTML='<div class="subhead"><div><div class="over"><i></i>CAMPAIGN &nbsp; / &nbsp; IN BLOOM</div><h2>'+tr('影片展映|Screening room')+'</h2></div><a class="downLink" download href="'+video+'">'+ico('save')+tr('下载影片|Download film')+'</a></div><div class="theatre"><video id="screen" playsinline controls preload="metadata" '+(poster?'poster="'+poster+'"':'')+' src="'+video+'"></video><div class="playlist">'+list.map((v,i)=>'<button data-film="'+i+'" class="'+(i===film?'on':'')+'"><em>0'+(i+1)+'</em><span><strong>'+tr(v[2])+'</strong><small>'+tr(v[4])+'</small><small>'+v[3]+'</small></span>'+ico('play')+'</button>').join('')+
 (poster?'<a class="downLink" download href="'+poster+'">'+ico('image')+tr('下载封面|Download cover')+'</a>':'')+'</div></div><p class="caption">'+tr('一步裙案例 · 二十二号苟博士出品。影片采用五位 AI 虚拟模特定妆照。|A pencil-skirt study by Dr. Gou No. 22. The campaign features five AI-generated models.')+' &nbsp; <a href="media/credits.txt" target="_blank">'+tr('影片署名与许可|Credits & license')+'</a></p>';
 all('[data-film]').forEach(b=>b.onclick=()=>{film=+b.dataset.film;cinema();$('screen').play().catch(()=>{})})
}
function switchTab(id){
 hidePop();tab=id;for(const k of ['studio','gallery','cinema'])$(k).hidden=k!==tab;
 if($('screen'))$('screen').pause();
 all('[data-tab]').forEach(b=>{b.classList.toggle('sel',b.dataset.tab===tab);b.setAttribute('aria-current',b.dataset.tab===tab?'page':'false')});
 $('export').hidden=tab!=='studio';window.scrollTo(0,0);
 if(tab==='studio'){size();request()}
 if(tab==='gallery')gallery();if(tab==='cinema')cinema()
}
function translate(){
 markup();showTip();swatches();choose(state.palette);showMode(state.mode);seek(state.frame);spin(state.spinning);
 play(state.playing);finishStyle(state.finish);updateSelect();controls(false);on($('dark'),$('stage').classList.contains('dark'));
 switchTab(tab)
}
all('[data-tab]').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
$('brand').onclick=()=>switchTab('studio');$('lang').onclick=()=>{lang=lang==='zh'?'en':'zh';translate()};
if(boot)document.querySelector('nav').hidden=true;
translate();new ResizeObserver(size).observe($('viewport'));request();

