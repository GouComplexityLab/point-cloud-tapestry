from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
D=Path(__file__).resolve().parents[1]
def openpage(b,lang='zh',w=1440,h=900):
 p=b.new_page(viewport=dict(width=w,height=h),accept_downloads=True)
 p.on('pageerror',lambda e:print('ERROR',e,flush=True))
 p.on('console',lambda e:print(e.type,e.text[:200]) if e.type=='error' else None)
 p.goto(next(D.glob('*'+('中文工作室' if lang=='zh' else 'English')+'.html')).as_uri())
 p.wait_for_function('document.getElementById("name").textContent.length>0',timeout=6000)
 return p
def ss(p,name):
 dest=D/'docs/images' if name in ('desktop','english','fit','fit-zh','gallery','cinema','mobile') else D/'tests'
 p.wait_for_timeout(320);p.screenshot(path=str(dest/(name+'.jpg')),quality=94)
if __name__=='__main__':
 with sync_playwright() as a:
  b=a.chromium.launch(channel='msedge',headless=True,args=['--allow-file-access-from-files','--enable-unsafe-swiftshader'])
  p=openpage(b)
  print(p.evaluate("()=>[fast,DATA.tw,DATA.th,document.getElementById('panel').scrollHeight]"))
  ss(p,'desktop')
  if '--all' in sys.argv:
   for n,label in [(1,'points'),(2,'field'),(0,'fabric')]:
    p.locator('[data-mode="'+str(n)+'"]').click()
    p.wait_for_selector('#notice',state='hidden')
    p.wait_for_timeout(300)
    p.screenshot(path=str(D/'docs/images'/(label+'.jpg')),quality=96,
                 clip=dict(x=289,y=92,width=464,height=680))
  p.locator('#lang').click();p.set_viewport_size({'width':1280,'height':720});ss(p,'english')
  if '--all' in sys.argv:
   p.locator('[data-tab=gallery]').click();ss(p,'gallery')
   p.locator('#try').click()
   p.set_viewport_size({'width':1440,'height':920})
   for name in ['fit','fit-zh']:
    p.wait_for_selector('#board[data-ready="true"]')
    p.wait_for_function("Array.from(document.querySelectorAll('.lineup img')).every(i=>i.naturalWidth===1536)")
    ss(p,name)
    p.locator('#lang').click()
   p.set_viewport_size({'width':1280,'height':720})
   p.locator('[data-tab=cinema]').click()
   p.wait_for_function("document.querySelector('#screen').duration===39")
   p.wait_for_timeout(1400);ss(p,'cinema')
   p.locator('[data-tab=studio]').click();p.locator('#lang').click()
   p.set_viewport_size({'width':390,'height':844});ss(p,'mobile')
  b.close()
