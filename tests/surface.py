from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROMIUM'])
 p=b.new_page(offline=True,viewport={'width':1440,'height':960})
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
 for mode in ['dark','light']:
  if mode=='light':p.click('#fgTheme')
  v=p.input_value('#view')
  for state in ['panel','libre']:
   p.wait_for_timeout(350)
   assert c.bounding_box()==dict(x=0,y=60,width=1440,height=900)
   assert p.locator('.fg-nav').bounding_box()['height']==60
   assert p.input_value('#view')==v and p.is_visible('#view')
   assert p.is_visible('#fgSource')==(state=='panel')
   assert p.evaluate("document.documentElement.scrollHeight===innerHeight")
   shot('Borde-'+mode+'-'+state)
   old=cam()
   p.mouse.move(630,360)
   p.mouse.down()
   p.mouse.move(800,420,steps=4)
   p.mouse.up()
   assert abs(cam()[0]-old[0]-170)<1
   p.mouse.wheel(0,-180)
   p.wait_for_timeout(150)
   assert cam()[2]>old[2]
   p.click('#fit')
   p.click('#fgCode')
 assert not errors,errors
 print('Surface OK')
 b.close()
