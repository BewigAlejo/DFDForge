"""Test the actual self-contained PDF edition against original local documents."""
from pathlib import Path
import hashlib
import os
import pymupdf as fitz
from playwright.sync_api import sync_playwright

OUT=Path("out/assembly")
OUT.mkdir(parents=True,exist_ok=True)
source=OUT/"report.pdf"
with fitz.open() as d:
    for i,(w,h,rot) in enumerate([(595,842,0),(650,930,90),(850,650,180),(520,720,270)]):
        page=d.new_page(width=w,height=h)
        page.insert_text((45,55),f"INVENTARIO   /   0{i+1}",fontsize=14)
        page.draw_line((45,68),(w-50,68),color=(0,.45,.4),width=2)
        page.draw_rect((40,h-72,w-40,h-35),fill=(.92,.97,.99),color=None)
        page.insert_text((50,h-50),"Informe de abastecimiento",fontsize=10)
        if i==0:page.insert_text((80,390),"Contenido original para comparar",fontsize=12)
        if i==1:page.set_cropbox(fitz.Rect(17,21,w-16,h-12))
        page.set_rotation(rot)
    source.write_bytes(d.tobytes())
    (OUT/"protected.pdf").write_bytes(d.tobytes(encryption=fitz.PDF_ENCRYPT_AES_256,owner_pw="test-admin",user_pw="test-input"))
    field=fitz.Widget()
    field.field_name="Review"
    field.field_type=fitz.PDF_WIDGET_TYPE_TEXT
    field.rect=fitz.Rect(100,140,200,175)
    d[0].add_widget(field)
    (OUT/"form.pdf").write_bytes(d.tobytes())
digest=hashlib.sha256(source.read_bytes()).hexdigest()

def same(a,b):
    assert (a.rect,a.rotation,a.cropbox,a.get_text())==(b.rect,b.rotation,b.cropbox,b.get_text())
    assert a.get_pixmap().samples==b.get_pixmap().samples

def ready():
    p.locator("#pdfSave:enabled").wait_for()
    assert p.locator('#proof').evaluate("e=>e.width>100")

def save(key):
    ready()
    with p.expect_download() as dl:
        p.click('#pdfSave')
    target=OUT/(key+'.pdf')
    dl.value.save_as(target)
    return target

def diagram(page):
    text=" ".join(page.get_text().split())
    assert "Registrar recepción" in text and "constancia de recepción" in text,text[:220]
    assert len(page.get_drawings())>15 and not page.get_images()
    assert all(w in text for w in ["pedido vigente","saldo de existencias","saldo actualizado","pedido recibido","remito de entrega"])

with sync_playwright() as pw,fitz.open(source) as src:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    p=browser.new_page(viewport={"width":1366,"height":960})
    p.context.set_offline(True)
    p.set_default_timeout(10000)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.on("request",lambda req:errors.append(req.url) if req.url.startswith(("http:","https:")) else None)
    p.goto(Path('out/DFDForge-PDF.html').resolve().as_uri())
    p.click('#compose')
    (OUT/"invalid.pdf").write_bytes(b"Not a valid PDF file")
    for file in ["protected.pdf","form.pdf","invalid.pdf"]:
        p.set_input_files("#pdfFile",OUT/file)
        p.locator("#pdfState[data-error=true]").wait_for()
        assert p.is_disabled('#pdfSave')
    p.set_input_files('#pdfFile',source)
    ready()
    assert p.locator('#miniatures button').count()==4
    assert 'tapar texto' in p.inner_text('#pdfState')
    p.click('#pdfCompare')
    assert p.is_visible('#pdfOriginal') and p.is_disabled('#pdfSave')
    p.click('#pdfCompare')
    ready()
    for i in [1,2,3,4]:
        p.select_option('#pdfPage',str(i))
        ready()
        if i==2:
            p.fill('#pdfWidth','205')
            ready()
            p.fill('#pdfX','34')
            ready()
            p.fill('#pdfY','35')
            ready()
            p.screenshot(path=OUT/'editor.png')
        with fitz.open(save('page-'+str(i))) as d:
            assert len(d)==4
            for j in range(4):
                if j!=i-1:same(src[j],d[j])
                else:
                    diagram(d[j])
                    assert 'INVENTARIO' in d[j].get_text()
                    if i==2:
                        pos=d[j].search_for('Abastecimiento de sucursales')[0]*d[j].rotation_matrix
                        assert 34<pos.x0*25.4/72<40 and 35<pos.y0*25.4/72<40,pos
        print('target',i,'OK',flush=True)
    p.select_option('#pdfPage','2')
    ready()
    p.fill('#pdfX','-5')
    p.locator("#pdfState",has_text="Fuera").wait_for()
    assert p.is_disabled('#pdfSave')
    p.click('#pdfUndo')
    ready()
    p.fill('#pdfWidth','100')
    ready()
    p.fill('#pdfX','70')
    ready()
    box=p.locator("#proof").bounding_box()
    x,y=box['x']+box['width']*.4,box['y']+box['height']*.35
    p.mouse.move(x,y)
    p.mouse.down()
    p.mouse.move(x+18,y+10,steps=4)
    p.mouse.up()
    ready()
    assert float(p.input_value('#pdfX'))>70
    p.fill('#pdfAngle','20')
    p.fill('#pdfX','80')
    p.fill('#pdfY','55')
    ready()
    with fitz.open(save('rotated')) as d:
        diagram(d[1])
    p.click('#earlier')
    ready()
    with fitz.open(save('order')) as d:
        diagram(d[0])
        same(src[0],d[1])
    p.click('#pdfUndo')
    ready()
    p.click('#pdfRedo')
    ready()
    assert p.locator('#miniatures button').first.get_attribute('data-page')=='2'
    p.click('#pdfUndo')
    ready()
    for mode,index in [('before',1),('after',2)]:
        p.select_option('#pdfMode',mode)
        with fitz.open(save(mode)) as d:
            assert len(d)==5
            diagram(d[index])
            assert abs(d[index].rect.width*25.4/72-297)<.1
            for j in range(4):same(src[j],d[j+(j>=index)])
    p.click('#pdfClose')
    # A landscape report with a reserved illustration area at full print scale.
    report=OUT/"branches.pdf"
    with fitz.open() as d:
        page=d.new_page(width=920,height=710)
        page.insert_text((55,48),"ABASTECIMIENTO    /    RECEPCIONES",fontsize=15,color=(.06,.2,.32))
        page.insert_text((55,68),"Figura 1. Registro de una entrega en sucursal",fontsize=11)
        page.draw_line((55,78),(865,78),color=(.02,.42,.37),width=1.3)
        page.insert_text((55,676),"Ejemplo de informe de operaciones     /     01",fontsize=10)
        report.write_bytes(d.tobytes())
    p.click('#compose')
    p.set_input_files('#pdfFile',report)
    ready()
    p.fill('#pdfY','33')
    ready()
    assert 'tapar texto' not in p.inner_text('#pdfState')
    p.screenshot(path=OUT/'report-editor.png')
    with fitz.open(save('report-copy')) as d:
        diagram(d[0])
        assert 'Figura 1.' in d[0].get_text()
        assert min(s["size"] for b in d[0].get_text("dict")["blocks"] for l in b["lines"] for s in l["spans"])>=9
        d[0].get_pixmap().save(OUT/'report-copy.png')
    p.click('#pdfClose')
    p.set_viewport_size({"width":375,"height":812})
    p.click('#compose')
    p.set_input_files('#pdfFile',source)
    ready()
    assert p.locator('#assembly').evaluate('e=>e.scrollWidth<=e.clientWidth')
    p.click('#pdfClose')
    p.set_viewport_size({"width":1366,"height":960})
    p.click('#libraryCase')
    p.select_option('#view','preliminary')
    assert p.is_disabled('#compose')
    p.select_option('#view','context')
    assert p.is_enabled('#compose')
    p.click('#compose')
    p.set_input_files('#pdfFile',source)
    ready()
    p.select_option('#pdfMode','after')
    with fitz.open(save('library-context')) as d:
        page=d[1]
        text=" ".join(page.get_text().split())
        assert '57 flujos' in text and 'Circulación bibliotecaria' in text
        assert len(page.get_drawings())>120 and not page.get_images()
        words=[fitz.Rect(w[:4]) for w in page.get_text('words')]
        assert not any(w.intersects(v) for j,w in enumerate(words) for v in words[:j])
    p.click('#pdfClose')
    p.click('#purchases')
    p.select_option('#view','preliminary')
    assert p.is_disabled('#compose')
    p.click('#visual summary')
    p.check('#bands')
    p.click('#visual summary')
    p.click('#compose')
    p.set_input_files('#pdfFile',source)
    ready()
    p.select_option('#pdfPage','3')
    ready()
    p.select_option('#pdfMode','after')
    with fitz.open(save('purchasing-preliminary')) as d:
        page=d[3]
        text=" ".join(page.get_text().split())
        assert '28 flujos' in text and 'Diagonal' in text
        assert not page.get_images()
        words=[fitz.Rect(w[:4]) for w in page.get_text('words')]
        assert not any(w.intersects(v) for j,w in enumerate(words) for v in words[:j])
        for i in range(4):same(src[i],d[i+(i>=3)])
    p.click('#pdfClose')
    p.fill('#source',p.input_value('#source')+'\n')
    assert p.is_disabled('#compose')
    assert hashlib.sha256(source.read_bytes()).hexdigest()==digest
    assert not errors,errors
    browser.close()
    print('PDF overlay, page order, insert, undo, redo, privacy OK')
