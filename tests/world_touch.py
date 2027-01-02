from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROMIUM'])
 p=b.new_page(offline=True,has_touch=True,is_mobile=True,viewport={'width':390,'height':844})
 p.set_default_timeout(4000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('dialog',lambda d:d.accept())
 p.goto(Path('out/DFDForge-Forest.html').resolve().as_uri())
 p.click('#fgStudio')
 p.wait_for_timeout(340)
 print(errors)
 c=p.locator('#canvas')
 def cam():return list(map(float,c.get_attribute('data-camera').split(',')))
 def shot(n):p.screenshot(path='out/World-'+n+'.png')
 client=p.context.new_cdp_session(p)
 def touch(event,coords):
  client.send('Input.dispatchTouchEvent',{'type':'touch'+event,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(coords)]})
 def pinch():
  initial=cam()
  touch('Start',[(147,635),(237,635)])
  touch('Move',[(97,635),(287,635)])
  touch('End',[])
  p.wait_for_timeout(160)
  assert cam()[2]>initial[2]*1.8,(cam(),initial)
  touch('Start',[(171,672)])
  touch('Move',[(248,601)])
  touch('End',[])
  p.wait_for_timeout(160)
  assert cam()[0]!=initial[0]
  p.click('#fit')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 for mode in ['dark','light']:
  if mode=='light':p.click('#fgTheme')
  pinch()
  shot('Movil-'+mode)
 assert not errors,errors
 print('Touch OK')
 b.close()
