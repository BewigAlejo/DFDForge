import os
from pathlib import Path
import pymupdf
from playwright.sync_api import sync_playwright

def crosses(a, b):
    def side(p, q, r):
        return (q[0]-p[0])*(r[1]-p[1]) - (q[1]-p[1])*(r[0]-p[0])
    return (side(*a,b[0])*side(*a,b[1]) < 0 and
            side(*b,a[0])*side(*b,a[1]) < 0)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page = browser.new_page()
    for n in (30, 40, 50):
        path = Path(f'out/rings-{n}.html').resolve()
        page.goto(path.as_uri())
        assert page.locator('[data-flow]').count() == 5*n//2
        assert page.locator('ellipse').count() == n
        assert page.evaluate('''Array.from(document.querySelectorAll('g g text')).every(
            t=>t.getComputedTextLength()<=5.6 && t.getBBox().height<=4)''')
        # Compare actual rendered shaft endpoints across distinct flow paths.
        lines = page.evaluate('''Array.from(document.querySelectorAll('[data-flow]'), p=>{
            const point = s => {
                const q = p.getPointAtLength(s).matrixTransform(p.getCTM())
                return [q.x, q.y]
            }
            return [point(0), point(p.getTotalLength()-2*(p.dataset.flow.startsWith("c")?Math.hypot(1,.6):Math.hypot(1,1.6)))]
        })''')
        count = sum(crosses(line, other) for i,line in enumerate(lines) for other in lines[:i])
        assert count == 0, (n, count)
        pdf = path.with_suffix('.pdf')
        page.pdf(path=pdf, prefer_css_page_size=True, print_background=True)
        with pymupdf.open(pdf) as doc:
            assert len(doc) == 1
            sheet = doc[0]
            assert all(abs(a*25.4/72-b)<0.5 for a,b in zip(sheet.rect[2:],(297,210)))
            assert sheet.get_drawings() and not sheet.get_images()
            assert len(sheet.get_text('words')) >= 5*n
            spans = [s for b in sheet.get_text('dict')['blocks'] for l in b['lines'] for s in l['spans']]
            size = min(s['size'] for s in spans)
            bounds = [r for _, r, *_ in sheet.get_bboxlog()]
            margin = min(min(x,y,sheet.rect.width-u,sheet.rect.height-v) for x,y,u,v in bounds)*25.4/72
            print(n, 'min pt',round(size,2),'margin mm',round(margin,2),'crossings',count)
            assert size >= 9 and margin >= 10
            page.screenshot(path=str(path.with_suffix('.screen.png')),full_page=True)
            sheet.get_pixmap(matrix=pymupdf.Matrix(0.65,0.65)).save(path.with_suffix('.png'))
    browser.close()
