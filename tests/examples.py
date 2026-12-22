"""Reproduce example exports through the two local UI entry points."""
from preview import *
out=D/'examples'
out.mkdir(exist_ok=True)
with sync_playwright() as engine:
 b=engine.chromium.launch(channel='msedge',headless=True,args=['--enable-unsafe-swiftshader'])
 for lang,label in [('zh','一步裙·鎏金孔雀'),('en','Porcelain-Air')]:
  p=openpage(b,lang,1600,1000)
  if lang=='en':
   p.click('#garment')
   p.locator('#shapes button').nth(1).click()
   p.click('#reaction')
   p.locator('#models button').nth(2).click()
   p.locator('#swatches button').nth(1).click()
   p.locator('[data-f="1"]').click()
   p.locator('#seed').fill('1049')
   p.locator('#density').evaluate('e=>{ e.value=125; e.dispatchEvent(new Event("input")) }')
   p.locator('#run').click()
   p.wait_for_function('!worker && !dirty()')
   assert p.evaluate('live.shape===1&&live.seed===1049&&live.model==="gray"&&state.palette===1')
  p.evaluate("""()=>{ $('wind').value=34; $('soft').value=88; controls(); }""")
  p.wait_for_timeout(900)
  for action,suffix in [('pose','.glb'),('save','.png'),('offline','.html')]:
   if action=='offline': p.locator('#rotate').click()
   p.click('#export')
   with p.expect_download() as dl:p.click('#'+action)
   dl.value.save_as(str(out/(label+suffix)))
  p.close()
  p=b.new_page()
  p.goto((out/(label+'.html')).as_uri())
  p.wait_for_function('state.spinning&&cloth.wind>0&&cloth.clock>0.08',timeout=6000)
  print(label,p.evaluate('[live,state.palette,state.spinning,cloth.wind,DATA.tw]'))
  p.close()
 b.close()
