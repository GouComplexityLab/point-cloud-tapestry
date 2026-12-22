const originalPage=document.documentElement.outerHTML,initialCount=SKIRTS.length;
const $=id=>document.getElementById(id),all=q=>Array.from(document.querySelectorAll(q)),pi=Math.PI;
const icons={
 help:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14M12 17h.01',info:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M12 16v-5M12 7h.01',
 globe:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M12 2.5 C6.5 6 6.5 18 12 21.5C17.5 18 17.5 6 12 2.5 M3 12H21',
 down:'m6 9 6 6 6-6',arrow:'M3 12h17m-6-6 6 6-6 6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'M6 6l12 12M6 18 18 6',
 save:'M12 3v12m-5-5 5 5 5-5M4 14v5q0 1 2 1h12q2 0 2-1v-5',upload:'M12 15V3M7 8l5-5 5 5M4 13v6q0 1 2 1h12q2 0 2-1v-6',
 image:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2m-2 14 6-6 4 4 3-3 5 5M15 8a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
 box:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2M3 9h18M6 6.5h.1M9 6.5h.1',
 cube:'M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5M12 12v10',
 dots:'M6 5h.1M12 3h.1M18 5h.1M6 11h.1M12 9h.1M18 11h.1M6 17h.1M12 15h.1M18 17h.1M12 21h.1',
 swatch:'M3 6l9-4 9 4-9 5zM3 11l9 5 9-5M3 16l9 5 9-5',
 reset:'M4 10A8.5 8.5 0 1 1 5 16M4 4v6h6',expand:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
 hand:'M8 12V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v6q0 8-7 8-4 0-6-3l-4-7q-1-3 2-2l3 4Z',
 play:'M7 4l12 8-12 8Z',pause:'M7 5h3v14H7ZM14 5h3v14h-3Z',orbit:'M9 6C-3 9 1 17 12 17c12 0 14-9 3-11M8 13l5 4-5 4M12 3v8',
 wind:'M3 8h10a3 3 0 1 0-3-3M2 12h17a2.5 2.5 0 1 0-2.5-3M4 16h9a2.7 2.7 0 1 1-2.7 3',
 settings:'M4 5h5m4 0h7M4 12h10m4 0h2M4 19h2m4 0h10M11 3a2 2 0 1 0 .01 0M16 10a2 2 0 1 0 .01 0M8 17a2 2 0 1 0 .01 0',
 moon:'M20.8 14A9 9 0 0 1 10 3a9 9 0 1 0 10.8 11Z',
 dice:'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3M7.5 7.5h.3M16.5 7.5h.3M12 12h.3M7.5 16.5h.3M16.5 16.5h.3',
 spark:'M10 5C9 12 8 13 2 14q7 1 8 8 1-7 8-8-7-1-8-9ZM18 2v7M14.5 5.5h7'
};
const ico=k=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="'+(['play','pause'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
$('mark').innerHTML=seq(12,i=>'<ellipse rx="6.6" ry="13.2" cy="-9.8" fill="none" stroke="#b1572b" stroke-width="1.35" transform="rotate('+i*30+')"/>')+'<circle r="3.7" fill="#a14420"/>';
$('contours').innerHTML=seq(46,i=>{
 const d=seq(241,j=>{let t=j*pi/120,r=(245+i*2.25)+22*Math.sin(5*t+.03*i)+14*Math.cos(3*t-.034*i)+7*Math.sin(9*t+.027*i);
 return (j?'L':'M')+(r*Math.cos(t)).toFixed(1)+' '+(r*Math.sin(t)).toFixed(1)});
 return '<path d="'+d+'" stroke="#ab9064" fill="none" stroke-width=".64"/>'});
function glyph(shape){
 const d=['M8 3h8q3 5 1 18H7Q5 8 8 3Zm0 2h8M9 5l-.6 3M15 5l.6 3M7 19h10','M8 3h8q1 6 5 16-9 4-18 0Q7 9 8 3ZM8 5h8m-6 1-3 14M14 6l3 14','M8 3h8l5 17-5 1-4-1-4 1-5-1ZM8 5h8m-6 1L8 21M12 6v14M14 6l2 15'][Math.min(shape,2)];
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1">'+
 (shape<0?seq(7,i=>seq(6,j=>'<circle cx="'+(6+j*2.5+(i%2)*.65)+'" cy="'+(3+i*3)+'" r=".46"/>')):'<path d="'+d+'"/>')+'</svg>'
}
function cells(k){
 const body=k==='gray'?'<path d="M4 19q-1-10 5-9t4-6M8 22c0-11 11-3 9-16M2 7q5 2 7-5M14 22q1-4 4-4t4-8" stroke-width="2.6" stroke-linecap="round" fill="none" stroke="currentColor"/>':seq(16,i=>{
 let a=i*2.4,r=2.45*Math.sqrt(i),x=(12+r*Math.sin(a)).toFixed(1),y=(12+r*Math.cos(a)).toFixed(1);
 return '<circle cx="'+x+'" cy="'+y+'" r="'+(k==='brussel'?1.1+(i%3)*.4:1.5)+'" stroke="currentColor" stroke-width="1.2" fill="'+(k==='brussel'&&i%3?'none':'currentColor')+'"/>'});
 return '<svg viewBox="0 0 24 24">'+body+'</svg>'
}
