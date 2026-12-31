"""Exercise the editor entry point and the renderer separately."""
from pathlib import Path
import os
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
        sheet.get_pixmap(matrix=pymupdf.Matrix(.9,.9)).save(pdf.with_suffix('.png'))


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
    page.fill('#source',Path('examples/review50.dfd').read_text(encoding='utf8'))
    page.click('#run')
    page.select_option('#view','preliminary')
    page.click('#rings')
    assert any('34 rows' in m for m in messages), messages
    browser.close()
