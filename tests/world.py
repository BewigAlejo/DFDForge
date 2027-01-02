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
 def drag(a,b,dx,dy):
  p.mouse.move(a,b)
  p.mouse.down()
  p.mouse.move(a+dx,b+dy,steps=6)
  p.mouse.up()
 def svg():
  with p.expect_download() as dl:p.click('#exportDfd')
  return dl.value.path().read_bytes()
 def inside():
  return c.evaluate('''el=>{
   const r=el.getBoundingClientRect()
   return [...el.querySelectorAll('[data-index],[data-label],[data-flow]')].every(n=>{
    const b=n.getBoundingClientRect()
    return b.left>=r.left&&b.right<=r.right&&b.top>=r.top&&b.bottom<=r.bottom
   })
  }''')
 before=svg()
 assert inside()
 review=p.inner_text('#pending')
 shot('Inicio')
 start=cam()
 for dx,dy in [(640,0),(-640,0),(0,380),(0,-380)]:
  a=cam()
  for j in range(6):drag(930-dx/2,580-dy/2,dx,dy)
  assert abs(cam()[0]-a[0]-6*dx)<2 and abs(cam()[1]-a[1]-6*dy)<2,cam()
 p.click('#fit')
 p.mouse.move(680,490)
 p.mouse.wheel(0,-100)
 p.wait_for_timeout(180)
 assert cam()[2]>start[2]
 assert before==svg() and review==p.inner_text('#pending')
 for axis,origin in enumerate([220,188]):
  assert abs((origin-start[axis])/start[2]-(origin-cam()[axis])/cam()[2])<1
 p.click('#fit')
 drag(600,360,310,190)
 shot('Desplazado')
 p.check('#dragMode')
 def shift(sel,dx,dy):
  t=p.locator('#canvas '+sel).first
  r=t.bounding_box()
  drag(r['x']+r['width']/2,r['y']+r['height']/2,dx,dy)
  p.wait_for_timeout(180)
  print(cam(),p.inner_text('#legend'),errors)
 shift('ellipse',-600,-402)
 p.click('#fit')
 print(p.inner_text('#paperNotice'))
 def coords():return p.locator('#canvas [data-index]').evaluate_all("els=>els.map(e=>[e.dataset.ref,e.getBBox().x,e.getBBox().y])")
 print(coords())
 assert inside() and not p.is_enabled('#compose')
 assert 'fuera de la hoja' in p.inner_text('#paperNotice')
 assert coords()[0][1]<-25 and coords()[0][2]<-25
 assert p.locator('#canvas [data-flow]').count()==6
 p.click('#less')
 shift('rect[data-index]',105,35)
 p.click('#fit')
 assert inside()
 saved=coords()
 assert saved[1][1]>140
 shot('Ajustado')
 p.click('#fgProject>summary')
 with p.expect_download() as dl:p.click('#projectSave')
 v=p.input_value('#view')
 p.reload()
 p.click('#fgStudio')
 p.set_input_files('#projectInput',dl.value.path())
 p.wait_for_timeout(480)
 p.select_option('#view',v)
 p.click('#fit')
 assert inside() and coords()==saved,(coords(),saved)
 assert not errors,errors
 print('World OK')
 b.close()
