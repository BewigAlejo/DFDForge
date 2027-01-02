"""Offline Chrome tests. Optional --large needs psutil for process RSS."""
import os,sys,time,tempfile
from pathlib import Path
import pymupdf as fitz
from playwright.sync_api import sync_playwright

out=Path('out')
def fixture(path,count):
    with fitz.open() as d:
        for i in range(count):
            page=d.new_page(width=842,height=595)
            page.insert_text((20,24),f"Inspección de equipos / sector {i+1}",fontsize=13)
            # Distinct uncompressed RGB survey plates, 5.04 MB per sheet.
            if count>=12:
                plate=fitz.Pixmap(fitz.csRGB,1400,1200,bytes([90+i,155,190])*1680000,False)
                page.insert_image(fitz.Rect(40,50,590,545),pixmap=plate)
            page.draw_line((20,32),(812,32),color=(0,.4,.35))
        d.save(path,deflate=False)

with sync_playwright() as pw,tempfile.TemporaryDirectory() as folder:
    b=pw.chromium.launch(executable_path=os.environ['CHROMIUM'])
    p=b.new_page(offline=True,viewport={'width':1440,'height':1000})
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('dialog',lambda d:d.accept())
    p.goto((out/'DFDForge-PDF.html').resolve().as_uri())
    p.click('#learnTab')
    assert p.locator('#grammar code').count()==15
    p.click('#dental')
    assert p.input_value('#view')=='event/reservar'
    assert p.locator('#canvas [data-flow]').count()==5
    assert p.locator('#canvas ellipse').evaluate('e=>e.rx.baseVal.value===e.ry.baseVal.value')
    assert p.locator('#canvas path[data-flow]').count()>0
    p.click('#extraTools summary')
    with p.expect_download() as dl:p.get_by_text('PNG',exact=True).click()
    assert dl.value.path().read_bytes()[:4]==b'\x89PNG'
    p.click('#compose')
    p.set_default_timeout(15000)
    def ready():
        p.locator('#pdfSave:enabled').wait_for()
    def save():
        ready()
        with p.expect_download() as dl:p.click('#pdfSave')
        return fitz.open(dl.value.path(),filetype='pdf')
    path=Path(folder)/'report.pdf'
    fixture(path,3)
    p.set_input_files('#pdfFile',path)
    ready()
    p.locator('#assembly summary').filter(has_text='Páginas y contenido').click()
    p.screenshot(path=out/'taller-pdf-v1.png')
    p.select_option('#layer','none')
    ready()
    p.click('#copySheet')
    with save() as doc:
        assert len(doc)==4 and doc[0].get_text()==doc[1].get_text()
    p.click('#rotateSheet')
    with save() as doc:
        assert doc[1].rotation==90 and doc[0].rotation==0
    p.click('#dropSheet')
    with save() as doc:assert len(doc)==3
    p.click('#pdfUndo')
    with save() as doc:assert len(doc)==4 and doc[1].rotation==90
    p.select_option('#layer','note')
    p.fill('#note','Control de turnos')
    with save() as doc:
        assert 'Control de turnos' in doc[1].get_text() and 'Control de turnos' not in doc[0].get_text()
    p.select_option('#layer','image')
    p.set_input_files('#bitmap',out/'taller-pdf-v1.png')
    with save() as doc:assert doc[1].get_images() and not doc[0].get_images()
    p.click('#pdfRelease')
    assert p.is_disabled('#pdfSave')
    p.set_viewport_size({'width':375,'height':812})
    p.click('#pdfClose')
    p.click('#learnTab')
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    p.click('#createTab')
    p.click('#compose')
    if '--large' in sys.argv:
        import psutil
        root=psutil.Process()
        def ram():
            return sum(c.memory_info().rss for c in root.children(recursive=True) if c.is_running())//1000000
        for count in (12,20):
            path=Path(folder)/f'{count}.pdf'
            fixture(path,count)
            p.evaluate('window.t=performance.now();window.gap=0;window.tick=setInterval(()=>{let n=performance.now();gap=Math.max(gap,n-t);t=n},25)')
            start=time.monotonic()
            before=peak=ram()
            p.set_input_files('#pdfFile',path)
            while p.is_disabled('#pdfSave'):
                peak=max(peak,ram())
                assert time.monotonic()-start<90,p.inner_text('#pdfState')
                p.wait_for_timeout(100)
            print(path.stat().st_size,round(time.monotonic()-start,2),before,peak,p.evaluate('clearInterval(tick);gap'),flush=True)
            with save() as doc,fitz.open(path) as original:
                assert len(doc)==count and doc[-1].get_pixmap().samples==original[-1].get_pixmap().samples
                assert 'Reservar turno' in doc[0].get_text()
            p.click('#pdfRelease')
    p.click('#pdfClose')
    p.click('#wizard summary')
    p.fill('#requestName','consulta de "manuales"')
    p.click('#eventForm button')
    assert p.input_value('#view')=='event/consultar'
    p.fill('#source','incompleto')
    p.click('#pdfTab')
    assert p.input_value('#layer')=='none'
    p.set_input_files('#pdfFile',Path(folder)/'report.pdf')
    with save() as doc:assert len(doc)==3 and 'Consultar disponibilidad' not in doc[0].get_text()
    assert not errors,errors
    b.close()
    print('Taller OK')
