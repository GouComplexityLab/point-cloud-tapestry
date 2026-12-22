"""Smoke and integration tests against both local desktop pages in Chromium."""
from preview import *
from tempfile import TemporaryDirectory
from pathlib import Path
import hashlib,json,struct
errs=[];checks={}
def browser(b,lang,sz=(1366,768),file=None):
 p=b.new_page(viewport=dict(width=sz[0],height=sz[1]),accept_downloads=True)
 p.set_default_timeout(12000)
 p.on('pageerror',lambda e:(errs.append(str(e)),print("SCRIPT ERROR",e,flush=True)))
 p.on('console',lambda e:print(e.type,e.text[:260]) if e.type=='error' else None)
 def failed(r):
  if r.resource_type=='media' and r.failure=='net::ERR_ABORTED':return  # Switching films cancels buffering.
  errs.append((r.url[-70:],r.failure))
 p.on('requestfailed',failed)
 p.goto((file or next(D.glob('*'+('中文工作室' if lang=='zh' else 'English')+'.html'))).as_uri())
 p.wait_for_function('!!document.getElementById("name").textContent')
 return p
def click(sel):
 p.locator(sel).first.click()
def solve():
 click('#run')
 p.wait_for_function("!worker&&!dirty()")
 p.wait_for_timeout(120)
 assert p.evaluate("()=>cloth.pos.every(Number.isFinite) && DATA.times.length===21")
 print('computed',p.evaluate('[live,DATA.tw, DATA.fw,DATA.low,DATA.high]'),flush=True)
def nonblack():
 return p.evaluate("""()=>{draw(performance.now());let c=document.createElement('canvas');c.width=80;c.height=80;let g=c.getContext('2d');g.drawImage(canvas,0,0,80,80);let d=g.getImageData(0,0,80,80).data;return d.reduce((s,v,i)=>s+((i%4==3&&v>10)?1:0),0)}""")
def take(sel):
 click('#export')
 with p.expect_download() as d:click('#'+sel)
 rec=d.value;dest=Path(tmp)/rec.suggested_filename;rec.save_as(str(dest))
 print(sel,dest.name,dest.stat().st_size,flush=True);assert dest.stat().st_size>3000
 return dest
def checkFilm(i):
 if i:click('[data-film="'+str(i)+'"]')
 player=p.locator('#screen')
 player.evaluate("e=>{e.muted=true;e.play()}")
 p.wait_for_function('document.querySelector("video").currentTime>0.1')
 m=player.evaluate("e=>{e.pause();return [e.duration,e.videoWidth,e.videoHeight]}")
 print('film',i,m);assert abs(m[0]-(8 if i==1 else 39))<.04 and m[1]*m[2]>1200000
 return m
def fitting(lang):
 p.wait_for_selector('#board[data-ready="true"]')
 expected=['鎏金孔雀','瓷上青','绯霞','月蚀','紫晶流金'] if lang=='zh' else ['Gilded Peacock','Porcelain Blue','Crimson Haze','Lunar Eclipse','Gilded Amethyst']
 assert p.locator('.lineup small').all_text_contents()==expected
 # Check the rendered waist against each model's actual ground, including lighting.
 rows=p.evaluate("""()=>patterns.map((stations,i)=>{
   const [y,l,r]=stations[0],g=$('fit'+i).getContext('2d');
   const waist=Array.from(g.getImageData(Math.floor((l+r)/2)-512,y+12,1,1).data);
   const cloth=g.getImageData(217,450,80,140).data;
   return [waist,rgb(PAL[i].ground),cloth.reduce((n,x)=>Math.imul(n^x,16777619),1)]
 })""")
 for waist,ground,_ in rows:
  # The centered highlight at 3% down adds approximately 7.5% luminance.
  assert waist[3]==255 and max(abs(a-1.075*b) for a,b in zip(waist,ground))<4,(waist,ground)
 assert len(set(tuple(r[0]) for r in rows))==5
 return rows
with TemporaryDirectory(prefix="TuringQA") as tmp,sync_playwright() as a:
 b=a.chromium.launch(channel='msedge',headless=True,args=['--enable-unsafe-swiftshader'])
 p=browser(b,'zh')
 checks['webgl']=p.evaluate('fast')
 assert nonblack()>600
 click('#help');click('#close');click('#math');click('#close')
 click('#tune');click('#keep');click('[data-hide=tuning]')
 box=p.locator('#canvas').bounding_box()
 x=box['x']+box['width']*.55;y=box['y']+box['height']*.77
 p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+91,y-45,steps=6);p.wait_for_timeout(390);p.mouse.up();p.wait_for_timeout(310)
 checks['pulled_mm']=p.evaluate('Math.max(...cloth.pos.map((v,i)=>Math.abs(v-cloth.rest[i])))*1000')
 assert p.evaluate('!!cloth.pin') and checks['pulled_mm']>10
 ss(p,'drag');click('#restore');assert not p.evaluate('cloth.pin')
 click('#breeze');p.wait_for_timeout(510);assert p.evaluate('cloth.wind>0&&cloth.clock>0.05');click('#breeze');click('#restore')
 click('#rotate');p.wait_for_timeout(360);click('#rotate');assert p.evaluate('state.yaw>.375')
 click('#play');p.wait_for_timeout(650);click('#play');assert p.evaluate('state.frame<end')
 for mode in (1,2,0):
  click('[data-mode="'+str(mode)+'"]')
  assert nonblack()>100
 for i,key in enumerate(('gray','schnak','brussel'),start=1):
  click('#garment');p.locator('#shapes button').nth(i).click();click('#reaction');click('#models button:has-text("'+{'schnak':'Schnakenberg','gray':'Gray','brussel':'Brusselator'}[key]+'")')
  p.locator('#swatches button').nth([0,1,2,4][i]).click()
  click('[data-f="'+str(i%3)+'"]')
  solve();ss(p,'case'+str(i));assert nonblack()>220
  assert p.evaluate('live.model')==key
 click('#upload')
 p.set_input_files('#file',{'name':'bad.xyz','mimeType':'text/plain','buffer':b'0 0 1\n'})
 p.wait_for_function("document.querySelector('#error').textContent.length>0")
 p.set_input_files('#file',str(D/'data/pleats.ply'))
 p.wait_for_function('!document.querySelector("dialog").open')
 click('#dice');solve();assert p.evaluate("DATA.count===80000&&live.shape===4")
 click('#breeze');p.wait_for_timeout(330)
 for file in ['save','print','pose','cloudOut','offline']:
  r=take(file)
  if file=='pose':
   data=r.read_bytes();magic,version,n,nj=struct.unpack('<4sIII',data[:16]);assert magic==b'glTF' and version==2 and n==len(data)
   g=json.loads(data[20:20+nj]);assert g['extras']['model']=='brussel'
  checks[file]=r.stat().st_size
 new=browser(b,'zh',file=r);assert new.evaluate("live.shape==4&&cloth.wind>0&&DATA.count==80000&&state.palette===4")
 assert new.locator('nav').is_hidden()
 new.locator('#lang').click();assert new.evaluate("lang==='en'");new.close()
 click('#reset')
 click('[data-tab=gallery]')
 for i in range(5):
  click('[data-look="'+str(i)+'"]')
  p.wait_for_function('document.querySelector(".triptych img").naturalWidth===1536')
 click('#try');first=fitting('zh')
 checks['waist_rgb']=[v[:3] for v,_,_ in first]
 click('#returnDesign');p.locator('#swatches button').nth(4).click()
 click('[data-tab=gallery]');assert fitting('zh')==first
 click('#lang');assert fitting('en')==first
 click('#returnDesign');assert p.evaluate('state.palette===4')
 p.evaluate('seek(3)');click('[data-tab=gallery]')
 other=fitting('en')
 assert all(a[2]!=b[2] for a,b in zip(first,other))
 click('#lang');assert fitting('zh')==other
 click('[data-tab=cinema]')
 checks['videos']=[checkFilm(i) for i in range(3)]
 p.close()
 p=browser(b,'en',(1280,720));assert p.evaluate("lang==='en'");click('[data-tab=cinema]');checks['enVideo']=checkFilm(0)
 click('[data-tab=studio]');click('#reaction');click('#models button:has-text("Gray")');solve()
 p.set_viewport_size({'width':390,'height':844});click('#lang');assert p.evaluate("lang==='zh' && !dirty()")
 click('#breeze');assert p.evaluate('cloth.wind>0')
 for t in ('studio','gallery','cinema'):
  click('[data-tab="'+t+'"]');p.wait_for_timeout(250)
  if t=='gallery':
   click('#try');fitting('zh')
  assert p.evaluate('document.body.scrollWidth<=innerWidth'),t
 p.close();b.close()
 b=a.chromium.launch(channel='msedge',headless=True,args=['--disable-webgl'])
 p=browser(b,'en');assert not p.evaluate('fast') and nonblack()>600
 click('#breeze');p.wait_for_timeout(460);click('#breeze');ss(p,'cpu')
 checks['software']=True
 b.close()
assert not errs
(D/'tests/checks.json').write_text(json.dumps(checks,indent=2))
print('All checks passed',flush=True)
