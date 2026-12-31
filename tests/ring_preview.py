"""Exercise the editor entry point and the renderer separately."""
from pathlib import Path
import os
import json
import pymupdf
from playwright.sync_api import sync_playwright

out = Path('out')
out.mkdir(exist_ok=True)


def verify(page, name, count):
    assert page.locator('svg [data-flow]').count() == count
    pdf = out / (name + '.pdf')
    page.pdf(path=pdf, prefer_css_page_size=True, print_background=True)
    with pymupdf.open(pdf) as doc:
        assert len(doc) == 1
        sheet = doc[0]
        assert sheet.get_drawings() and not sheet.get_images()
        assert all(abs(a*25.4/72-b)<.5 for a,b in zip(sheet.rect[2:],(297,210)))
        lines = [line for block in sheet.get_text('dict')['blocks'] for line in block['lines']]
        size = min(s['size'] for line in lines for s in line['spans'])
        margin = min(min(x,y,sheet.rect.width-u,sheet.rect.height-v)
                     for _,(x,y,u,v),*_ in sheet.get_bboxlog())*25.4/72
        words = [pymupdf.Rect(w[:4]) for w in sheet.get_text('words')]
        clashes = sum(a.intersects(b) for i,a in enumerate(words) for b in words[:i])
        print(name, size, margin, clashes)
        assert margin >= 10 and size >= 9 and not clashes
        sheet.get_pixmap(matrix=pymupdf.Matrix(2,2) if name=='shared-preview' else pymupdf.Matrix(.9,.9)).save(pdf.with_suffix('.png'))


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page = browser.new_page()
    page.set_default_timeout(6000)
    page.goto(Path('workbench.html').resolve().as_uri())
    source = Path('examples/channels.dfd').read_text(encoding='utf8')
    page.fill('#source', source)
    page.click('#run')
    page.select_option('#view','preliminary')
    messages = []
    def dismiss(dialog):
        messages.append(dialog.message)
        dialog.dismiss()
    page.on('dialog', dismiss)
    with page.expect_popup() as opened:
        page.click('#rings')
    preview = opened.value
    verify(preview, 'channels-editor', 7)
    assert page.input_value('#source') == source
    # Test a mixed graph at the renderer boundary, independently of parser policy.
    module = Path('packages/rings.mjs').read_text(encoding='utf8').replace('export function','function')
    preview.add_script_tag(content=module)
    preview.evaluate("""()=>{
      const nodes=['station','archive','record','compare','publish'].map((id,i)=>({
        id,kind:['entity','store'][i]||'event',
        label:['Weather station','Reading history','Record measurement','Compare readings','Publish summary'][i]}))
      const flows=[[0,2,'input'],[1,2,'previous'],[2,1,'save'],[1,3,'recent'],[3,1,'result'],
                   [1,4,'latest'],[4,0,'output'],[2,3,'check'],[3,4,'send']].map(([a,b,id],i)=>({
        id,source:nodes[a].id,target:nodes[b].id,term:[4,5,6,8].includes(i)?'report':'reading'}))
      document.querySelector('main').replaceChildren(ringSvg(ringPlan({nodes,flows})))
    }""")
    verify(preview, 'channels-mixed', 9)
    # 10 processes, 6 shared nodes and 20 flows fit in two columns.
    model = ['system "Sensors"', 'store d "Log"', 'term sample = text']
    model += [f'entity t{i} "Sensor {i}"' for i in range(5)]
    model += [f'event p{i} on a{i} "Read {i}"' for i in range(10)]
    model += [f'flow a{i} t{i%5} -> p{i} : sample' for i in range(10)]
    model += [f'flow b{i} p{i} -> d : sample' for i in range(10)]
    page.fill('#source',chr(10).join(model))
    page.click('#run')
    page.select_option('#view','preliminary')
    with page.expect_popup() as compact:
        page.click('#rings')
    assert compact.value.locator('text[data-right]').count() == 36
    assert compact.value.locator('[data-ref]').count() == 16
    assert compact.value.locator('[data-kind=store]').count() == 1
    assert compact.value.locator('[data-kind=entity]').count() == 5
    assert compact.value.locator('[data-copy=true]').count() == 0
    verify(compact.value,'shared-preview',20)
    with page.expect_popup() as separate:
        page.click('#references')
    external = separate.value
    verify(external,'external-36',20)
    with external.expect_download() as download:
        external.click('#saveReferences')
    download.value.save_as(out / 'references.json')
    refs = json.loads((out / 'references.json').read_text(encoding='utf8'))
    assert len({n['code'] for n in refs['nodes']}) == len({n['id'] for n in refs['nodes']}) == 16
    assert len({f['code'] for f in refs['flows']}) == len({f['id'] for f in refs['flows']}) == 20
    for i in range(10):
        for key,src,dst in [('a',f't{i%5}',f'p{i}'),('b',f'p{i}','d')]:
            row = next(f for f in refs['flows'] if f['id']==key+str(i))
            assert (row['source'],row['target'],row['term']) == (src,dst,'sample')
            assert external.locator('svg text').all_text_contents().count(row['code']) == 1
    for n in refs['nodes']:
        assert n['code'] in external.locator('svg text').all_text_contents()
        assert n['label'] in chr(10).join(model)
    page.fill('#source',chr(10).join(model).replace('Read 0','Large measurement label '*4))
    page.click('#run')
    with page.expect_popup() as long_entry:
        page.click('#rings')
    assert long_entry.value.locator('main').count() == 0
    assert 'A4' in long_entry.value.inner_text('header')
    page.fill('#source',Path('examples/shared-station.dfd').read_text(encoding='utf8'))
    page.click('#run')
    page.select_option('#view','preliminary')
    with page.expect_popup() as station:
        page.click('#rings')
    sheet = station.value
    assert sheet.locator('[data-kind=store]').count() == 1
    assert sheet.locator('[data-kind=entity]').count() == 1
    assert sheet.locator('[data-kind=event]').count() == 10
    assert sheet.locator('[data-copy=true]').count() == 0
    verify(sheet,'station-preview',20)
    page.fill('#source',Path('examples/review50.dfd').read_text(encoding='utf8'))
    page.click('#run')
    page.select_option('#view','preliminary')
    page.click('#rings')
    assert any('68 rows' in m for m in messages), messages
    browser.close()
