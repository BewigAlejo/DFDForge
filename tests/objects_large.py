from pathlib import Path
import time,tempfile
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
 p.set_default_timeout(35000)

 if forest:p.click('#fgPdf')
 else:
  p.click('#pdfTab')
  p.click('#objects summary')
  p.locator('details:has(#copySheet) summary').first.click()
 def ready():
  p.wait_for_selector('#pdfSave:enabled')
 def download():
  with p.expect_download() as d:p.click('#pdfSave')
  return fitz.open(stream=d.value.path().read_bytes(),filetype='pdf')
 with tempfile.TemporaryDirectory() as folder:
  for count,font in [(12,'cour'),(20,'tibo')]:
   path=Path(folder)/'catalogo.pdf'
   with fitz.open() as d:
    for i in range(count):
     page=d.new_page(width=842,height=595)
     page.insert_text((40,35),'Relevamiento de equipos',fontsize=14,fontname=font)
     plate=fitz.Pixmap(fitz.csRGB,1400,1200,bytes([90+i,155,190])*1680000,False)
     page.insert_image(fitz.Rect(40,50,590,545),pixmap=plate,rotate=90 if not i else 0)
     if i==1:page.set_rotation(90)
    d.save(path,deflate=False)
    print(path.stat().st_size,d.xref_stream(page.get_contents()[0])[:100])
   start=time.monotonic()
   p.set_input_files('#pdfFile',path)
   ready()
   if forest and not p.is_visible('#objectPick'):p.click('#objects summary')
   assert p.locator('#objectPick option').count()==2,p.inner_text('#objectInfo')
   p.fill('#objectText','Equipos')
   p.click('#objectReplace')
   ready()
   p.select_option('#objectPick','1')
   pix=fitz.Pixmap(fitz.csRGB,fitz.IRect(0,0,40,40),False)
   pix.set_rect(pix.irect,(19,139,106))
   p.set_input_files('#objectImage',{'name':'placa.png','mimeType':'image/png','buffer':pix.tobytes('png')})
   p.click('#objectReplace')
   ready()
   print('dos cambios',round(time.monotonic()-start,2))
   p.select_option('#layer','note')
   for i,s in enumerate(['Control','Aprobado']):
    p.fill('#note',s)
    p.wait_for_selector('#pdfPin:enabled')
    if forest and not p.is_visible('#pdfY'):p.locator('#pdfY').evaluate("e=>e.closest('details').open=true")
    p.fill('#pdfY',str(100+i*18))
    p.locator('#pdfY').press('Tab')
    p.wait_for_timeout(400)
    p.wait_for_selector('#pdfPin:enabled')
    p.click('#pdfPin')
    p.locator('#pinCount').filter(has_text=str(i+1)).wait_for()
    ready()
    if i==0:p.select_option('#layer','note')
   out=download()
   print(out[0].get_text(),out[0].get_pixmap().pixel(320,100))
   assert all(t in out[0].get_text() for t in ['Equipos','Control','Aprobado'])
   assert 'Relevamiento' not in out[0].get_text()
   assert out[0].get_pixmap().pixel(320,100)==(19,139,106)
   with fitz.open(path) as original:
    for i in range(1,count):
     assert out[i].rect==original[i].rect and out[i].rotation==original[i].rotation
     assert out[i].get_text()==original[i].get_text()
     assert out[i].get_pixmap().samples==original[i].get_pixmap().samples
   p.click('#pdfUndo')
   ready()
   assert p.input_value('#layer')=='note'
   p.click('#pdfRedo')
   ready()
   assert p.input_value('#layer')=='none'
   if count==20:p.screenshot(path='out/Edicion-100MB.png')
   p.click('#pdfRelease')
 assert not errors,errors
 b.close()
