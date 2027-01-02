from pathlib import Path
from playwright.sync_api import sync_playwright
import os,pymupdf as fitz
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROMIUM'])
 p=b.new_page(offline=True,viewport={'width':1400,'height':970})
 errors=[]
 p.on("pageerror",lambda e:errors.append(str(e)))
 p.on("dialog",lambda d:(print(d.message),d.accept()))
 p.goto(Path('out/DFDForge-PDF.html').resolve().as_uri())
 p.set_default_timeout(10000)

 for n,total in [(30,151),(40,199),(50,251)]:
  if n==30:p.click('#libraryCase')
  else:
   path=Path(f'out/business/biblioteca-{n}.dfd')
   p.set_input_files('#file',path)
   p.wait_for_function("s=>document.querySelector('#source').value===s",arg=path.read_text(encoding='utf8'))
  p.select_option('#view','preliminary')
  print(n,p.locator('#paperNotice p').first.inner_text())
  with p.expect_popup() as tab:p.click('#sectorBook')
  page=tab.value
  print(page.inner_text('header'),errors)
  ids=page.locator('[data-flow]').evaluate_all('els=>els.map(e=>e.dataset.flow)')
  assert len(set(ids))==len(ids)==total
  data=page.pdf(prefer_css_page_size=True,print_background=True)
  Path(f'out/Sectores-{n}.pdf').write_bytes(data)
  doc=fitz.open(stream=data,filetype='pdf')
  index=(total+29)//30
  assert len(doc)==page.locator('main').count()
  text=' '.join(pg.get_text() for pg in list(doc)[:index])
  assert all(i in text for i in ids)
  sizes=[s['size'] for pg in doc for b1 in pg.get_text('dict')['blocks'] for l in b1.get('lines',[]) for s in l['spans']]
  print('hojas',len(doc),'índice',index,'mínimo',min(sizes))
  assert min(min(x,y,pg.rect.width-r,pg.rect.height-btm) for pg in doc for x,y,r,btm,*_ in pg.get_text('words'))*25.4/72>=9.95
  assert min(sizes)>=9 and all(not pg.get_images() and abs(pg.rect.width-842)<1 for pg in doc)
  if n==30:doc[index].get_pixmap(matrix=fitz.Matrix(2,2)).save('out/Sector-impreso.png')
  page.close()
 assert not errors,errors
 b.close()
