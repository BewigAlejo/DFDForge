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
 def export():
  with p.expect_download() as dl:p.click('#exportDfd')
  return dl.value.path().read_text('utf8')
 def color(name,value):
  p.locator('#fgInspector [name='+name+']').evaluate("(el,v)=>{el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}))}",value)
 def select(id):
  p.locator('#canvas [data-label="'+id+'"]').first.click()
  assert p.locator('#fgInspector strong').text_content()==id
 def close():p.click('#fgInspector button')
 ids=['recibir','encargado','pedidos','mov_recibir_1']
 for i,id in enumerate(ids):
  select(id)
  color('stroke','#5b227'+str(i))
  if i<2:color('fill','#eddcff')
  color('text','#4d226b')
  if not i:
   p.select_option('#fgInspector [name=font]','Georgia')
   p.check('#fgInspector [name=italic]')
   p.check('#fgInspector [name=bold]')
   p.fill('#fgInspector [name=size]','10')
   p.locator('#fgInspector [name=size]').press('Tab')
   shot('Estilo')
  close()
 assert '#5b2270' not in export()
 p.click('#extraTools>summary')
 p.check('#printColor')
 p.click('#extraTools>summary')
 xml=export()
 assert all('#5b227'+str(i) in xml for i in range(4)) and 'font-style="italic"' in xml and 'Georgia' in xml
 h=p.locator('#fgSource h2').bounding_box()
 p.mouse.move(h['x']+10,h['y']+10)
 p.mouse.down()
 p.mouse.move(1190,370,steps=7)
 p.mouse.up()
 assert p.locator('#fgSource').bounding_box()['x']>800
 p.click('#fgCode')
 assert not p.is_visible('#fgSource')
 p.click('#fgCode')
 p.click('#fgTheme')
 p.wait_for_timeout(300)
 shot('Derecha')
 p.click('#fgProject>summary')
 with p.expect_download() as dl:p.click('#projectSave')
 v=p.input_value('#view')
 p.reload()
 p.click('#fgStudio')
 assert p.locator('#fgSource').bounding_box()['x']>800
 p.set_input_files('#projectInput',dl.value.path())
 p.wait_for_timeout(500)
 p.select_option('#view',v)
 p.click('#fit')
 xml=export()
 assert all('#5b227'+str(i) in xml for i in range(4)),errors
 select('recibir')
 p.click('#styleReset')
 assert '#5b2270' not in export()
 p.locator('#fgSource h2').press('ArrowLeft')
 assert p.locator('#fgSource').bounding_box()['x']<100
 assert not errors,errors
 print('Inspector OK')
 b.close()
