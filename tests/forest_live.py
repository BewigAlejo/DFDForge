from playwright.sync_api import sync_playwright
import os,pymupdf as fitz
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROMIUM'])
 p=b.new_page(offline=True,viewport={'width':1440,'height':960})
 p.set_default_timeout(5500)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(Path('out/DFDForge-Forest.html').resolve().as_uri())
 p.click('#fgStudio')
 p.wait_for_timeout(300)
 assert p.locator('#fgSource').bounding_box()['width']/1440<.32
 c=p.locator('#canvas')
 fitted=c.get_attribute('data-camera')
 p.click('#more')
 initial=c.get_attribute('data-camera')
 c.focus()
 c.press('ArrowRight')
 p.wait_for_timeout(250)
 assert c.get_attribute('data-camera')!=initial
 p.click('#fit')
 assert c.get_attribute('data-camera')==fitted
 p.click('#fgFull')
 p.wait_for_function('()=>!!document.fullscreenElement')
 p.click('#fgFull')
 p.wait_for_function('()=>!document.fullscreenElement')
 src=p.input_value('#source')
 p.fill('#source',src+'\nerror_de_prueba')
 p.wait_for_timeout(1100)
 print(p.inner_text('#status'))
 assert 'Corregir' in p.inner_text('#status')
 p.fill('#source',src)
 p.wait_for_timeout(1000)
 assert p.is_enabled('#exportDfd')
 p.click('#compose')
 with fitz.open() as d:
  d.new_page().insert_text((35,70),'Registro de compras')
  p.set_input_files('#pdfFile',{'name':'Documentacion.pdf','mimeType':'application/pdf','buffer':d.tobytes()})
 p.wait_for_selector('#pdfSave:enabled')
 w=p.locator('.fg-surface').bounding_box()['width']
 for btn in p.locator('.fg-side').all():btn.click()
 assert p.locator('.fg-surface').bounding_box()['width']>w
 for btn in p.locator('.fg-side').all():btn.click()
 p.click('#pdfClose')
 p.click('#fgBrand')
 p.locator('#fgFaq').scroll_into_view_if_needed()
 assert p.locator('#fgFaq details>summary:visible').count()==10
 p.screenshot(path='out/Live-FAQ.png')
 assert not errors,errors
 print('Live OK')
 b.close()
