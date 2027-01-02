from playwright.sync_api import sync_playwright
from pathlib import Path
import os,pymupdf as fitz
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROMIUM'])
 p=b.new_page(offline=True,viewport={'width':1510,'height':1100})
 errors=[]
 p.on("pageerror",lambda e:errors.append(str(e)))
 p.on("dialog",lambda d:d.accept())
 p.goto(Path('out/DFDForge-Forest.html').resolve().as_uri())
 p.set_default_timeout(5000)
 p.click('#fgStudio')
 p.locator('#fgSource details:has(#maintenance)>summary').first.click()
 p.click('#maintenance')
 p.select_option('#view','preliminary')
 p.set_default_timeout(15000)
 def check(count):
  radii=p.locator('#canvas [data-ref]').evaluate_all("els=>els.map(e=>{let b=e.getBBox(),s=e.ownerSVGElement.viewBox.baseVal;return [e.dataset.kind,Math.hypot(b.x+b.width/2-s.width/2,b.y+b.height/2-s.height/2-4)]})")
  values=[]
  for kind in ['store','event','entity']:
   rs=[v for k,v in radii if k==kind]
   assert max(rs)-min(rs)<.001
   values.append(rs[0])
  assert values[0]<values[1]<values[2]
  assert p.locator('#canvas [data-flow]').count()==count
  assert p.evaluate("""()=>{
   const svg=document.querySelector('#canvas svg')
   return [...svg.querySelectorAll('[data-flow]')].every(e=>{
    const len=e.getTotalLength()
    for(let i=0;i<len;i+=.3){
      const pt=e.getPointAtLength(i)
      for(const n of svg.querySelectorAll('[data-ref]')){
       const b=n.getBBox()
       if(n.dataset.ref!==e.dataset.source&&n.dataset.ref!==e.dataset.target&&pt.x>b.x&&pt.x<b.x+b.width&&pt.y>b.y&&pt.y<b.y+b.height)return false
      }
    }return true
   })
  }""")
  print(count,values)
 check(14)
 p.click('#visual summary')
 p.check('#dragMode')
 p.click('#black')
 assert p.locator('#canvas [data-flow]').evaluate_all("els=>els.every(e=>e.getAttribute('stroke')==='#000000')")
 p.click('#defaults')
 p.locator('#inks input').first.evaluate("e=>{e.value='#8f189c';e.dispatchEvent(new Event('change'))}")
 p.screenshot(path='out/Paleta-anillos.png')
 target=p.locator('#canvas ellipse').first
 def x():return float(target.get_attribute('cx'))
 before=x()
 target.scroll_into_view_if_needed()
 box=target.bounding_box()
 a,bx=box['x']+box['width']/2,box['y']+box['height']/2
 p.mouse.move(a,bx)
 p.mouse.down()
 p.mouse.move(a+10,bx-4,steps=6)
 p.mouse.up()
 after=x()
 print(before,after,p.inner_text('#legend'),p.inner_text('#paperNotice'))
 assert after>before and p.is_enabled('#compose')
 p.click('#extraTools>summary')
 p.check('#printColor')
 p.click('#extraTools>summary')
 with p.expect_download() as svg:p.click('#exportDfd')
 xml=svg.value.path().read_text(encoding='utf8')
 assert str(after) in xml and '#8f189c' in xml
 p.click('#compose')
 with fitz.open() as doc:
  doc.new_page()
  p.set_input_files('#pdfFile',{'name':'base.pdf','mimeType':'application/pdf','buffer':doc.tobytes()})
 p.select_option('#pdfMode','after')
 p.locator('#pdfSave:enabled').wait_for()
 with p.expect_download() as pdf:p.click('#pdfSave')
 with fitz.open(pdf.value.path(),filetype='pdf') as doc:
  pg=doc[1]
  assert any(d['color'] and abs(d['color'][0]-143/255)<.002 for d in pg.get_drawings())
  assert not pg.get_images()
 p.click('#pdfClose')
 if not p.is_visible('#posBack'):p.click('#visual > summary')
 p.click('#posBack')
 assert x()==before
 p.click('#posNext')
 assert x()==after
 p.screenshot(path='out/Manual-anillos.png')
 p.click('#fgProject>summary')
 with p.expect_download() as dl:p.click('#projectSave')
 project=dl.value.path()
 p.reload()
 p.click('#fgStudio')
 p.set_input_files('#projectInput',project)
 p.wait_for_function("()=>document.querySelector('#source').value.includes('Mantenimiento')")
 p.select_option('#view','preliminary')
 assert abs(x()-after)<.001
 assert p.locator('#canvas [stroke="#8f189c"]').count()
 assert p.is_checked('#printColor')
 # A harmless change must not clear the manual layout or its export settings.
 p.fill('#source',p.input_value('#source')+'\n')
 p.wait_for_selector('#exportDfd:enabled')
 assert p.input_value('#view')=='preliminary'
 assert abs(x()-after)<.001 and p.is_checked('#printColor')

 p.locator('#reviewBox > summary').click()
 p.fill('#source',p.input_value('#source').replace('aviso de avería','aviso de falla',1))
 p.click('#run')
 print(p.inner_text('#pending'),p.inner_text('#tree')[:200])
 p.get_by_text('Proponer en detalle',exact=False).click()
 assert p.input_value('#source').count('aviso de falla')==2
 assert 'Corregir errores' not in p.inner_text('#status')
 p.locator('#changes article button').nth(1).click()

 p.click('#run')
 assert 'rechazada' in p.inner_text('#changes')
 assert not errors,errors
 print('Studio OK')
 b.close()
