from pathlib import Path
from playwright.sync_api import sync_playwright
import os,pymupdf as fitz
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROMIUM'])
 p=b.new_page(offline=True,viewport={'width':1400,'height':970})
 errors=[]
 p.on("pageerror",lambda e:errors.append(str(e)))
 p.on("dialog",lambda d:d.accept())
 p.goto(Path('out/DFDForge-Forest.html').resolve().as_uri())
 p.set_default_timeout(10000)

 requests=[]
 p.on('request',lambda r:requests.append(r.url) if r.url.startswith(('https:','http:')) else None)
 p.emulate_media(reduced_motion='reduce')
 p.evaluate('document.fonts.ready')
 assert p.evaluate("document.fonts.check('600 14px IBM Plex Sans') && document.fonts.check('400 14px JetBrains Mono')")
 assert p.locator('#fgTools button').count()==9
 assert len(set(p.locator('#fgTools path').evaluate_all("ns=>ns.map(n=>n.getAttribute('d'))")))==9
 for mode in ['dark','light']:
  if mode=='light':
   p.click('#fgTheme')
   p.reload()
  assert p.locator('html').get_attribute('data-forest')==mode
  for w,h in [(1440,1090),(390,844),(320,740)]:
   p.set_viewport_size({'width':w,'height':h})
   p.evaluate('document.fonts.ready')
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(mode,w)
   assert p.locator('#forest button,#forest .fg-nav a').evaluate_all("ns=>ns.every(n=>n.offsetHeight>=44&&n.offsetWidth>=44&&getComputedStyle(n).transitionDuration==='0s')")
   if w!=320:p.screenshot(path=f'out/Forest-{mode}-{w}.png',full_page=True)
 p.set_viewport_size({'width':1440,'height':950})
 p.fill('#fgSearch','JERARQUIA')
 assert p.locator('#fgTools button').count()==1
 p.locator('#fgFilters button').nth(1).click()
 assert p.locator('#fgTools button').count()==0
 p.click('#fgClear')
 p.locator('#fgSearch').focus()
 p.keyboard.press('Tab')
 assert p.evaluate('document.activeElement.id')=='fgClear'
 p.click('#fgStudio')
 assert p.is_visible('#source')
 initial=p.input_value('#source')
 p.click('#fgTheme')
 p.click('#fgBrand')
 for key in ['context','event/','preliminary','abstract','dictionary']:
  p.locator(f'[data-tool="{key}"]').press('Enter')
  print(key,p.input_value('#view'),p.inner_text('#fgStatus'),errors)
  assert p.is_visible('#workspace') and p.input_value('#view').startswith(key)
  p.click('#fgBrand')
 p.click('#fgDocs')
 assert p.is_visible('#learn')
 p.locator('details:has(#lessonReport) > summary').last.click()
 p.click('#lessonReport')
 p.click('#fgBrand')
 for key in ['detail/','control']:
  p.locator(f'[data-tool="{key}"]').click()
  assert p.input_value('#view').startswith('detail/')
  if key=='control':assert p.is_visible('#controlChart')
  p.click('#fgBrand')
 p.click('#fgPdf')
 assert p.is_visible('#pdfFile')
 p.click('#pdfClose')
 p.click('[data-tool="pages"]')
 assert p.locator('#copySheet').evaluate("b=>b.closest('details').open")
 with fitz.open() as doc:
  doc.new_page().insert_text((50,100),'Control de pedidos')
  p.set_input_files('#pdfFile',{'name':'compras.pdf','mimeType':'application/pdf','buffer':doc.tobytes()})
 p.wait_for_selector('#pdfSave:enabled')
 assert p.is_visible('#copySheet')
 p.click('#copySheet')
 p.wait_for_selector('#pdfSave:enabled')
 with p.expect_download() as dl:p.click('#pdfSave')
 with fitz.open(stream=dl.value.path().read_bytes(),filetype='pdf') as doc:
  assert len(doc)==2 and all('Control de pedidos' in pg.get_text() for pg in doc)
 p.click('#pdfClose')
 p.click('#fgStudio')
 p.fill('#source',initial+'\n')
 p.click('#fgBrand')
 p.click('#fgTheme')
 p.click('#fgStudio')
 assert p.input_value('#source')==initial+'\n'
 assert not requests,requests
 assert not errors,errors
 print('Forest OK')
 b.close()
