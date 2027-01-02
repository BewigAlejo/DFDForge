from pathlib import Path
import re,subprocess
import os,pymupdf as fitz
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROMIUM'])
 p=b.new_page(offline=True,viewport={'width':1440,'height':960})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('dialog',lambda d:d.accept())
 p.goto(Path('out/DFDForge-Forest.html').resolve().as_uri())
 p.set_default_timeout(12000)

 def capture(name):
  p.wait_for_timeout(340)
  p.screenshot(path='out/'+name+'.png')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),name
 def svg():
  with p.expect_download() as dl:p.click('#exportDfd')
  return dl.value.path().read_text('utf8')
 def mono(s):
  return {x.lower() for x in re.findall(r'(?:fill|stroke)="(#[0-9a-fA-F]+)"',s)}<={'#fff','#ffffff','#000000','#000'}
 def savepdf():
  p.wait_for_selector('#pdfSave:enabled')
  with p.expect_download() as dl:p.click('#pdfSave')
  return fitz.open(stream=dl.value.path().read_bytes(),filetype='pdf')
 def details(selector):
  if not p.locator(selector).evaluate('d=>d.open'):p.locator(selector+'>summary').click()
 def loadpdf():
  with fitz.open() as doc:
   for title in ['Recepción de mercadería','Control de existencias','Anexo de compras']:
    pg=doc.new_page(width=842,height=595)
    pg.insert_text((45,58),title,fontsize=22)
    pg.insert_text((45,96),'Abastecimiento de sucursales',fontsize=14)
   p.set_input_files('#pdfFile',{'name':'Compras.pdf','mimeType':'application/pdf','buffer':doc.tobytes()})
  p.wait_for_selector('#pdfSave:enabled')
 for mode in ['dark','light']:
  if mode=='light':p.click('#fgTheme')
  capture('Inicio-'+mode)
  p.click('#fgStudio')
  p.wait_for_timeout(360)
  capture('Studio-'+mode)
  divider=p.locator('.fg-divider')
  start=int(divider.get_attribute('aria-valuenow'))
  divider.press('ArrowRight')
  assert int(divider.get_attribute('aria-valuenow'))==start+2
  assert divider.evaluate("e=>e.matches(':focus-visible') && getComputedStyle(e).outlineStyle!='none'")
  divider.press('ArrowLeft')
  project=p.locator('#fgProject>summary')
  project.press('Enter')
  project.press('Escape')
  assert project.evaluate('e=>!e.parentElement.open && document.activeElement===e')
  original=svg()
  assert mono(original)
  print(mode,'SVG mono',original.count('data-flow='))
  details('#extraTools')
  with p.expect_download() as image:p.click('#png')
  pix=fitz.Pixmap(image.value.path().read_bytes())
  rgb=pix.samples
  assert rgb[0::pix.n]==rgb[1::pix.n]==rgb[2::pix.n]
  details('#extraTools')
  with p.expect_popup() as tab:p.click('#named')
  page=tab.value
  assert mono(page.locator('svg').evaluate('s=>s.outerHTML'))
  page.close()
  p.click('#compose')
  loadpdf()
  p.select_option('#pdfMode','after')
  p.wait_for_selector('#pdfSave:enabled')
  p.evaluate("document.getElementById('assembly').scrollTop=0")
  capture('PDF-'+mode)
  doc=savepdf()
  assert len(doc)==4 and 'Registrar recepción' in doc[1].get_text() and not doc[1].get_images()
  assert all(len(set(color))<=1 for d in doc[1].get_drawings() for color in [d['color'],d['fill']] if color)
  assert 'Control de existencias' in doc[2].get_text()
  p.click('#pdfRelease')
  p.click('#pdfClose')
  p.click('#fgBrand')
 p.click('#fgTheme')
 for mode in ['dark','light']:
  if mode=='light':p.click('#fgTheme')
  p.set_viewport_size({'width':390,'height':844})
  capture('Inicio-movil-'+mode)
  p.click('#fgStudio')
  capture('Studio-movil-'+mode)
  p.click('#fgCode')
  assert p.is_visible('#source')
  p.click('#fgCode')
  p.click('#compose')
  loadpdf()
  p.get_by_role('button',name='Edición',exact=True).click()
  p.select_option('#pdfMode','after')
  p.wait_for_selector('#pdfSave:enabled')
  p.get_by_text('Hoja',exact=True).click()
  p.locator('#assembly').evaluate('d=>d.scrollTop=0')
  capture('PDF-movil-'+mode)
  p.get_by_role('button',name='Páginas',exact=True).click()
  assert p.locator('#miniatures button').count()==3
  p.click('#pdfRelease')
  p.click('#pdfClose')
  p.click('#fgBrand')
 assert not errors,errors
 b.close()
 print('Journey OK')

with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROMIUM'])
 p=b.new_page(offline=True,viewport={'width':1440,'height':960})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('dialog',lambda d:d.accept())
 p.goto(Path('out/DFDForge-Forest.html').resolve().as_uri())
 p.set_default_timeout(6000)

 p.click('#fgFaq details:nth-of-type(2) summary')
 p.click('#toAi')
 assert p.is_visible('#getAi') and p.locator('#getAi').count()==1
 assert p.locator('#fgFaq details').count()==10
 with p.expect_download() as dl:p.click('#getAi')
 guide=Path('docs/DFDForge-AI-Guide.md').read_bytes()
 assert dl.value.suggested_filename=='DFDForge-AI-Guide.md'
 assert dl.value.path().read_bytes()==guide
 examples=re.findall(r'```dfd\n(.*?)```',guide.decode(),re.S)
 assert len(examples)==2
 for block in examples:
  r=subprocess.run(['node','apps/cli.mjs','-'],input=block.encode(),capture_output=True)
  assert r.returncode==0,r.stderr
 print('Guide OK',len(guide))
 p.screenshot(path='out/Guia-IA-local.png')
 print(errors)
 assert not errors
 b.close()
