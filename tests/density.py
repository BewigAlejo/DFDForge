from pathlib import Path
from playwright.sync_api import sync_playwright
import os,pymupdf as fitz
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROMIUM'])
 p=b.new_page(offline=True,viewport={'width':1400,'height':970})
 errors=[]
 p.on("pageerror",lambda e:errors.append(str(e)))
 p.on("dialog",lambda d:d.accept())
 p.goto(Path('out/DFDForge-PDF.html').resolve().as_uri())
 p.set_default_timeout(18000)

 p.click('#purchases')
 p.select_option('#view','preliminary')
 p.click('#visual summary')
 p.check('#compactSheet')
 assert p.is_enabled('#compose') and not p.is_visible('#paperNotice')
 assert p.locator('#canvas [data-flow]').count()==28
 assert p.locator('#canvas [data-code]').count()==40
 assert p.evaluate("""()=>{
   const svg=document.querySelector('#canvas svg')
   const codes=new Map(Array.from(svg.querySelectorAll('[data-code]'),n=>[n.dataset.code,n.textContent]))
   return [...svg.querySelectorAll('[data-flow]')].every(e=>{
     if(![...svg.querySelectorAll('[data-label]')].some(t=>t.dataset.label===e.dataset.flow&&codes.get(e.dataset.flow)===t.textContent))return false
     const len=e.getTotalLength()
     for(let i=0;i<len;i+=.2){
       const pt=e.getPointAtLength(i)
       for(const n of svg.querySelectorAll('[data-ref]')){
         const box=n.getBBox()
         if(n.dataset.ref!==e.dataset.source&&n.dataset.ref!==e.dataset.target&&pt.x>box.x&&pt.x<box.x+box.width&&pt.y>box.y&&pt.y<box.y+box.height)return false
       }
     }
     return true
   })
 }""")
 names=p.locator('#canvas [data-name]').all_text_contents()
 with p.expect_popup() as popup:p.click('#named')
 page=popup.value
 data=page.pdf(prefer_css_page_size=True,print_background=True)
 page.close()
 p.click('#compose')
 with fitz.open() as d:
  d.new_page()
  p.set_input_files('#pdfFile',{'name':'base.pdf','mimeType':'application/pdf','buffer':d.tobytes()})
 p.select_option('#pdfMode','after')
 p.locator('#pdfSave:enabled').wait_for()
 with p.expect_download() as dl:p.click('#pdfSave')
 for i,payload in enumerate([data,dl.value.path().read_bytes()]):
  with fitz.open(stream=payload,filetype='pdf') as doc:
   assert len(doc)==i+1
   pg=doc[i]
   size=min(s['size'] for b1 in pg.get_text('dict')['blocks'] for l in b1['lines'] for s in l['spans'])
   margin=min(min(x,y,pg.rect.width-u,pg.rect.height-v) for _,(x,y,u,v),*_ in pg.get_bboxlog())*25.4/72
   words=[fitz.Rect(w[:4]) for w in pg.get_text('words')]
   collisions=sum(w.intersects(z) for j,w in enumerate(words) for z in words[:j])
   missing=[name for name in names if name not in pg.get_text()]
   print(i,pg.rect,size,margin,collisions,missing)
   assert size>=9 and margin>=9.94 and not collisions and not missing and not pg.get_images()
   if not i:
    pg.get_pixmap(matrix=fitz.Matrix(2,2)).save('out/Compras-A4-ref.png')
    Path('out/Compras-A4-ref.pdf').write_bytes(data)
 p.click('#pdfClose')
 p.uncheck('#compactSheet')
 for count in [30,40,50]:
  if count==30:p.click('#libraryCase')
  else:
   path=Path(f'out/business/biblioteca-{count}.dfd')
   p.set_input_files('#file',path)
   p.wait_for_function("s=>document.querySelector('#source').value===s",arg=path.read_text(encoding='utf8'))
  for key in ['preliminary','abstract']:
   p.select_option('#view',key)
   assert p.is_disabled('#compose')
   print(count,key,p.locator('#paperNotice p').first.inner_text())
  p.select_option('#view','preliminary')
  p.check('#sectorView')
  print(count,p.inner_text('#legend'))
  assert p.is_disabled('#compose') and p.is_disabled('#named')
  edges=p.locator('#canvas [data-flow]').evaluate_all('ls=>ls.map(l=>[l.dataset.flow,l.dataset.source,l.dataset.target])')
  assert len(set(map(tuple,edges)))==len(edges)=={30:151,40:199,50:251}[count]
  p.select_option('#focusSector',index=2)
  p.uncheck('#sectorView')
 assert not errors,errors
 b.close()