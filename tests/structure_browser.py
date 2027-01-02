from pathlib import Path
from playwright.sync_api import sync_playwright
import os,pymupdf as fitz
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROMIUM'])
 p=b.new_page(offline=True,viewport={'width':1400,'height':970})
 errors=[]
 p.on("pageerror",lambda e:errors.append(str(e)))
 p.on("dialog",lambda d:d.accept())
 forest=os.getenv('DFDFORGE_FOREST')=='1'
 p.goto(Path('out/DFDForge-Forest.html' if forest else 'out/DFDForge-PDF.html').resolve().as_uri())
 p.set_default_timeout(4500)
 if forest:p.click('#fgStudio')
 p.click('#reviewBox > summary')
 p.click('#structurePanel summary')
 p.click('#reportExample')
 print(errors)
 p.click('#controlEditor details summary >> nth=0')
 p.get_by_text('Vincular lineas con emitir').click()
 p.fill('#controlEditor input[maxlength="96"] >> nth=-1','Separar acceso, cálculo y presentación del informe.')
 p.get_by_text('Confirmar diseño').click()

 assert p.locator('#controlChart [data-module]').count()==3
 assert p.locator('#controlChart [data-couple]').count()==3
 with p.expect_download() as svg:p.click('#structureSvg')
 assert 'REVISADO' in svg.value.path().read_text(encoding='utf8')
 with p.expect_popup() as tab:p.get_by_text('Imprimir / PDF',exact=True).click()
 page=tab.value
 content=page.pdf(prefer_css_page_size=True,print_background=True)
 with fitz.open(stream=content,filetype='pdf') as d:
  assert len(d)==1 and 'Calcular faltantes' in d[0].get_text() and not d[0].get_images()
  print('A4',d[0].rect)
 page.close()
 if forest:p.click('#fgProject>summary')
 with p.expect_download() as saved:p.click('#projectSave')
 p.click('#returnExample')
 assert p.locator('#controlChart [data-module]').count()==3
 assert 'Saldo suficiente' in p.inner_text('#controlChart')
 p.set_input_files('#projectInput',saved.value.path())
 p.wait_for_function("()=>document.querySelector('#source').value.includes('Control de reposición')")
 p.select_option('#view','detail/informar')
 assert 'REVISADO' in p.locator('#controlChart').text_content()
 p.set_input_files('#file','examples/reposicion.dfd')
 p.wait_for_function("()=>document.querySelector('#source').value.includes('consultarReglas')")
 p.select_option('#view','detail/informar')
 for sel in ['#reviewBox','#structurePanel']:
  if not p.locator(sel).evaluate('e=>e.open'):p.click(sel+' > summary')

 for label,value in [('Repetir mientras','queden artículos del sector'),('Implementación compartida','Consulta de saldos')]:
  if not p.locator('#controlEditor details').first.evaluate('e=>e.open'):p.click('#controlEditor details summary >> nth=0')
  inp=p.get_by_label(label).first
  inp.fill(value)
  inp.press('Tab')
 assert p.locator('#controlChart [data-module]').count()==5
 assert 'queden artículos' in p.inner_text('#controlChart')
 with p.expect_download() as dl:p.click('#structureSvg')
 assert 'Consulta de saldos' in dl.value.path().read_text('utf8')
 with p.expect_download() as js:p.get_by_text('Evidencia JSON',exact=True).click()
 import json
 assert len(json.loads(js.value.path().read_text('utf8'))['plan']['trace'])==4
 assert not errors,errors
 b.close()