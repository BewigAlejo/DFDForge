from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROMIUM'])
 p=b.new_page(offline=True,viewport={'width':1440,'height':990})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on("dialog",lambda d:d.accept())
 p.goto(Path('out/DFDForge-PDF.html').resolve().as_uri())
 p.set_default_timeout(2500)
 def shot(n):
  p.wait_for_timeout(250)
  p.screenshot(path='out/taller-'+n+'-v1.png')
 p.click('#maintenance')
 p.locator('#reviewBox > summary').click()
 p.fill('#source',p.input_value('#source').replace('aviso de avería','aviso de falla',1))
 p.click('#run')
 print(p.inner_text('#pending'),p.inner_text('#tree')[:200])
 p.get_by_text('Proponer en detalle',exact=False).click()
 assert p.input_value('#source').count('aviso de falla')==2
 assert 'Corregir errores' not in p.inner_text('#status')
 p.locator('#changes article button').nth(1).click()
 shot('revision')
 p.click('#run')
 assert 'rechazada' in p.inner_text('#changes')
 with p.expect_download() as dl:p.click('#projectSave')
 p.click('#purchases')
 p.locator('#reviewBox > summary').click()
 p.set_input_files('#projectInput',dl.value.path())
 p.wait_for_timeout(300)
 assert 'rechazada' in p.inner_text('#changes')
 while p.locator('#changes button').count():p.locator('#changes button').first.click()
 p.click('#undoDecision')
 assert '1 nivel' in p.inner_text('#pending')
 p.click('#structurePanel summary')
 p.click('#reportExample')
 assert p.locator('#draft b').count()==3
 assert 'obtener (sector)' in p.inner_text('#draft')
 assert not errors,errors
 b.close()