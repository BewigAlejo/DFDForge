"""Offline acceptance checks. Each tested view is opened through the editor."""
import json
import os
from pathlib import Path
from xml.etree import ElementTree

import pymupdf
from playwright.sync_api import sync_playwright

OUT = Path("out/business")
OUT.mkdir(exist_ok=True, parents=True)
URL = Path("workbench.html").resolve().as_uri()
CASES = {"maintenance": ("mantenimiento", 3, 14),
         "purchases": ("compras", 6, 28),
         "libraryCase": ("biblioteca", 30, 151)}


def export(page, key):
    # Keep scripted bursts below the browser's download rate limit.
    page.wait_for_timeout(180)
    with page.expect_download() as event:
        page.click("#" + key)
    return event.value.path().read_text(encoding="utf-8")


def crossing(a, b):
    def side(x, y, z):
        return (y[0]-x[0])*(z[1]-x[1])-(y[1]-x[1])*(z[0]-x[0])
    return side(*a,b[0])*side(*a,b[1]) < 0 and side(*b,a[0])*side(*b,a[1]) < 0


def measure(page, graph, path):
    svg = page.locator("main svg")
    assert svg.count() == 1, path
    lines = svg.locator("[data-flow]").evaluate_all("""els=>els.map(e=>[
      e.dataset.flow,e.dataset.source,e.dataset.target,
      [e.x1.baseVal.value,e.y1.baseVal.value],[e.x2.baseVal.value,e.y2.baseVal.value]])""")
    actual = sorted(row[:3] for row in lines)
    expected = sorted([f["id"],f["source"],f["target"]] for f in graph["flows"])
    captions=svg.locator("[data-label]").evaluate_all("""els=>els.map(e=>[e.dataset.label,e.textContent])""")
    for flow in graph["flows"]:
        assert " ".join(t for k,t in captions if k==flow["id"])==flow["label"],flow
    assert actual == expected, (path,actual,expected)
    crossings = sum(crossing(r[3:],s[3:]) for i,r in enumerate(lines) for s in lines[:i])
    assert crossings == 0, path
    refs = svg.locator("[data-ref]").evaluate_all("els=>els.map(e=>e.dataset.ref)")
    assert set(refs) == {n["id"] for n in graph["nodes"]}
    visible = svg.locator("[data-label]").evaluate_all("""els=>{
      const out = Object.create(null)
      for(const e of els)(out[e.dataset.label]??=[]).push(e.textContent)
      return out
    }""")
    for item in graph["flows"] + graph["nodes"]:
        assert item["label"] in " ".join(visible[item["id"]]), (path,item)
    page.pdf(path=path, prefer_css_page_size=True, print_background=True)
    with pymupdf.open(path) as doc:
        assert len(doc)==1
        sheet=doc[0]
        assert all(abs(a*25.4/72-b)<.5 for a,b in zip(sheet.rect[2:],(297,210)))
        assert sheet.get_drawings() and not sheet.get_images()
        spans = [s for b in sheet.get_text("dict")["blocks"] for line in b["lines"] for s in line["spans"]]
        size=min(s["size"] for s in spans)
        margin=min(min(x,y,sheet.rect.width-u,sheet.rect.height-v)
                   for _,(x,y,u,v),*_ in sheet.get_bboxlog())*25.4/72
        words=[pymupdf.Rect(w[:4]) for w in sheet.get_text("words")]
        collisions=sum(a.intersects(b) for i,a in enumerate(words) for b in words[:i])
        assert size>=9 and margin>=9.95 and not collisions,(path,size,margin,collisions)
        sheet.get_pixmap(matrix=pymupdf.Matrix(1.5,1.5)).save(path.with_suffix(".png"))
    return dict(crossings=crossings, word_overlaps=collisions, copies=len(refs)-len(set(refs)),
                min_pt=round(size,2),margin_mm=round(margin,2))


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    rows=[]
    for width in (1366,768,320):
        errors=[]
        page=browser.new_page(viewport={"width":width,"height":900})
        page.set_default_timeout(25000)
        page.on("pageerror",lambda e:errors.append(str(e)))
        external=[]
        page.on("request",lambda req:external.append(req.url) if req.url.startswith(("http:","https:")) else None)
        page.context.set_offline(True)
        page.goto(URL)
        assert page.input_value("#view")=="event/recibir"
        for button,(case,events,flows) in CASES.items():
            page.click("#"+button)
            assert page.evaluate("document.documentElement.scrollWidth")<=width
            assert not page.inner_text("#issues")
            page.screenshot(path=OUT/f"{case}-{width}.png")
            model=json.loads(export(page,"json"))
            assert not model["names"] and not model["diagnostics"]
            assert len(model["matrix"])==events and len(model["views"]["preliminary"]["flows"])==flows
            assert "flowchart LR" in export(page,"mmd")
            diagram=ElementTree.fromstring(export(page,"svg"))
            assert diagram.tag.endswith("svg")
            assert diagram.findall('.//*[@data-flow]')
            text=page.input_value("#source")
            assert text==Path("examples",case+".dfd").read_text(encoding="utf-8")
            if width==1366:
                with page.expect_popup() as book:
                    page.click("#eventBook")
                preview=book.value
                assert preview.locator("main").count()==events
                order=[g for k,g in model["views"].items() if k.startswith("event/")]
                pdf=OUT/(case+"-eventos.pdf")
                preview.pdf(path=pdf,prefer_css_page_size=True,print_background=True)
                with pymupdf.open(pdf) as doc:
                    assert len(doc)==events
                    for i,graph in enumerate(order):
                        sheet=doc[i]
                        assert sheet.get_drawings() and not sheet.get_images()
                        assert all(abs(a*25.4/72-b)<.5 for a,b in zip(sheet.rect[2:],(297,210)))
                        actual=preview.locator("main").nth(i).locator("[data-flow]").evaluate_all("els=>els.map(e=>e.dataset.flow)")
                        assert sorted(actual)==sorted(f["id"] for f in graph["flows"])
                        body=" ".join(sheet.get_text().split())
                        assert all(f["label"] in body for f in graph["flows"]), (case,i,body)
                preview.close()
                for key,g in model["views"].items():
                    if key=="modules":
                        continue
                    page.select_option("#view",key)
                    row=dict(case=case,view=key,nodes=len(g["nodes"]),flows=len(g["flows"]))
                    if page.is_visible("#paperNotice"):
                        row.update(ok=False,reason=page.locator("#paperNotice").evaluate("e=>e.firstChild.textContent"))
                        assert page.locator("#canvas svg polyline").count()==len(g["flows"])
                        assert page.is_disabled("#a4")
                        if key=="preliminary":
                            with page.expect_popup() as book:
                                page.click("#groupBook")
                            preview=book.value
                            path=OUT/"biblioteca-grupos.pdf"
                            preview.pdf(path=path,prefer_css_page_size=True,print_background=True)
                            groups=[v for k,v in model["views"].items() if k.startswith("group/")]
                            with pymupdf.open(path) as doc:
                                assert len(doc)==len(groups)==6
                                for i,group in enumerate(groups):
                                    sheet=doc[i]
                                    assert sheet.get_drawings() and not sheet.get_images()
                                    assert all(abs(a*25.4/72-b)<.5 for a,b in zip(sheet.rect[2:],(297,210)))
                                    printed=" ".join(sheet.get_text().split())
                                    assert all(f["label"] in printed for f in group["flows"]), i
                            preview.close()
                            assert page.is_visible("#paperNotice")
                        if key.startswith("group/"):
                            page.locator("#paperNotice button").first.click()
                            assert page.input_value("#view").startswith("event/")
                        assert case=="biblioteca" and key in ("abstract","preliminary"),row
                    else:
                        with page.expect_popup() as opened:
                            page.click("#named")
                        preview=opened.value
                        row.update(ok=True,**measure(preview,g,OUT/(case+"-"+key.replace("/","-")+".pdf")))
                        preview.close()
                    rows.append(row)
                    (OUT/"views.json").write_text(json.dumps(rows,indent=2,ensure_ascii=False),encoding="utf-8")
                print(case, sum(r["ok"] for r in rows if r["case"]==case), "accepted",flush=True)
                for key in ("matrix","dictionary","flowIndex","names","structure","checks","group/"+model["ir"]["groups"][0]["id"]):
                    page.select_option("#view",key)
                    assert page.locator("#data table").count()==1
            # Edit one human caption, save the DSL, and reopen through the file input.
            title=model["ir"]["system"]
            edited=text.replace(title,title+" regional",1)
            page.fill("#source",edited)
            assert page.is_disabled("#named") and page.is_disabled("#eventBook")
            page.click("#run")
            before=json.loads(export(page,"json"))
            saved=export(page,"save")
            assert saved==edited
            page.click("#"+button)
            assert page.input_value("#source")!=edited
            page.set_input_files("#file",{"name":"roundtrip.dfd","mimeType":"text/plain","buffer":saved.encode()})
            page.wait_for_function("s=>document.getElementById('source').value===s",arg=saved)
            assert json.loads(export(page,"json"))==before
            assert before["ir"]["flows"]==model["ir"]["flows"]
            page.select_option("#lang","EN")
            assert page.inner_text("#named")=="A4 / Names"
            page.select_option("#lang","ES")
        broken=Path("examples/compras.dfd").read_text(encoding="utf-8").replace('"solicitud de compra"', '"solicitud de devolución"', 1)
        page.fill("#source",broken)
        page.click("#run")
        assert page.is_disabled("#eventBook") and page.is_disabled("#named")
        assert "MISSING_BOUNDARY" in page.inner_text("#issues")
        assert not external,external
        assert not errors,errors
        page.close()
        print(width,"OK",flush=True)
    browser.close()
