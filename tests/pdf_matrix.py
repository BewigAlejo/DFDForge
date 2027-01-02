"""Render every printable business projection through the optional PDF edition."""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright
import pymupdf as fitz

root=Path('out/assembly')
root.mkdir(exist_ok=True,parents=True)
with fitz.open() as doc:
    doc.new_page().insert_text((55,55),'Original')
    source=doc.tobytes()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p=browser.new_page()
    p.context.set_offline(True)
    p.set_default_timeout(9000)
    p.goto(Path('out/DFDForge-PDF.html').resolve().as_uri())
    p.click('#extraTools summary')
    # Check the explicit print alternative for oversized ring diagrams.
    p.click('#visual summary')
    p.check('#bands')
    p.click('#visual summary')
    rows=[]
    for button in ['maintenance','purchases','libraryCase']:
        p.click('#'+button)
        with p.expect_download() as download:
            p.click('#json')
        model=json.loads(download.value.path().read_text(encoding='utf8'))
        for key,graph in model['views'].items():
            if key=='modules':continue
            p.select_option('#view',key)
            if p.is_disabled('#compose'):
                assert button=='libraryCase' and key in ('abstract','preliminary')
                continue
            p.click('#compose')
            p.set_input_files('#pdfFile',{'name':'source.pdf','mimeType':'application/pdf','buffer':source})
            p.locator('#pdfSave:enabled').wait_for()
            p.select_option('#pdfMode','after')
            p.locator('#pdfSave:enabled').wait_for()
            with p.expect_download() as download:
                p.click('#pdfSave')
            with fitz.open(stream=download.value.path().read_bytes(),filetype='pdf') as d:
                assert len(d)==2 and d[0].get_text().strip()=='Original'
                sheet=d[1]
                assert not sheet.get_images() and sheet.get_drawings()
                words=[fitz.Rect(w[:4]) for w in sheet.get_text('words')]
                overlap=sum(w.intersects(v) for j,w in enumerate(words) for v in words[:j])
                size=min(s['size'] for b in sheet.get_text('dict')['blocks'] for line in b['lines'] for s in line['spans'])
                text=' '.join(sheet.get_text().split())
                missing=[f['id'] for f in graph['flows'] if f['label'] not in text]
                margin=min(min(x,y,sheet.rect.width-u,sheet.rect.height-v) for _,(x,y,u,v),*_ in sheet.get_bboxlog())*25.4/72
                row=[button,key,overlap,round(size,3),missing,round(margin,2)]
                rows.append(row)
                if overlap or size<9 or missing or margin<9.95:print(row,flush=True)
            p.click('#pdfClose')
        print(button,len(rows),flush=True)
    browser.close()
    (root/'matrix.json').write_text(json.dumps(rows,indent=2),encoding='utf8')
    assert len(rows)==63
    assert all(not o and s>=9 and not m and margin>=9.95 for _,_,o,s,m,margin in rows)
    print('63 sheets OK',min(r[3] for r in rows),min(r[-1] for r in rows))
