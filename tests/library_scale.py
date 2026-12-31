"""Run node benchmarks/library.mjs first. Keep larger cases separate from the starter."""
from pathlib import Path
import json
import os
import pymupdf
from playwright.sync_api import sync_playwright

out = Path("out/business")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for size, flows in [(40, 199), (50, 251)]:
        page = browser.new_page()
        page.context.set_offline(True)
        page.set_default_timeout(10000)
        page.goto(Path("workbench.html").resolve().as_uri())
        path = out / f"biblioteca-{size}.dfd"
        page.set_input_files("#file", path)
        page.wait_for_function("s=>document.querySelector('#source').value===s", arg=path.read_text(encoding="utf-8"))
        with page.expect_download() as event:
            page.click("#json")
        model = json.loads(event.value.path().read_text(encoding="utf-8"))
        assert len(model["matrix"]) == size and not model["diagnostics"]
        assert len(model["views"]["preliminary"]["flows"]) == flows
        page.select_option("#view","context")
        with page.expect_popup() as opened:
            page.click("#named")
        context = opened.value
        path = out / f"biblioteca-{size}-context.pdf"
        context.pdf(path=path, prefer_css_page_size=True, print_background=True)
        graph = model["views"]["context"]
        actual = context.locator("[data-flow]").evaluate_all("els=>els.map(e=>[e.dataset.flow,e.dataset.source,e.dataset.target])")
        assert sorted(actual)==sorted([f["id"],f["source"],f["target"]] for f in graph["flows"])
        assert context.locator("[data-ref]").count()==len(graph["nodes"])
        with pymupdf.open(path) as doc:
            assert len(doc)==1
            sheet = doc[0]
            assert all(abs(a*25.4/72-b)<.5 for a,b in zip(sheet.rect[2:],(210,297)))
            assert sheet.get_drawings() and not sheet.get_images()
            text = " ".join(sheet.get_text().split())
            assert all(f["label"] in text for f in graph["flows"])
            words = [pymupdf.Rect(w[:4]) for w in sheet.get_text("words")]
            assert not any(w.intersects(v) for j,w in enumerate(words) for v in words[:j])
            size_pt = min(s["size"] for b in sheet.get_text("dict")["blocks"] for l in b["lines"] for s in l["spans"])
            margin = min(min(x,y,sheet.rect.width-u,sheet.rect.height-v)
                         for _,(x,y,u,v),*_ in sheet.get_bboxlog())*25.4/72
            assert size_pt>=9 and margin>=9.95
            print(size,"portrait",size_pt,margin)
            sheet.get_pixmap().save(path.with_suffix(".png"))
        context.close()
        for key in ["preliminary", "abstract"]:
            page.select_option("#view",key)
            assert page.is_visible("#paperNotice")
            print(size, key, page.locator("#paperNotice").evaluate("e=>e.firstChild.textContent"), flush=True)
        with page.expect_popup() as popup:
            page.click("#eventBook")
        preview = popup.value
        path = out / f"biblioteca-{size}-eventos.pdf"
        preview.pdf(path=path,prefer_css_page_size=True,print_background=True)
        events = [g for key,g in model["views"].items() if key.startswith("event/")]
        with pymupdf.open(path) as doc:
            assert len(doc)==size==len(events)
            for i,graph in enumerate(events):
                sheet = doc[i]
                assert sheet.get_drawings() and not sheet.get_images()
                assert all(abs(a*25.4/72-b)<.5 for a,b in zip(sheet.rect[2:],(297,210)))
                text = " ".join(sheet.get_text().split())
                assert all(f["label"] in text for f in graph["flows"]), i
                assert min(s["size"] for b in sheet.get_text("dict")["blocks"] for l in b["lines"] for s in l["spans"])>=9
                words = [pymupdf.Rect(w[:4]) for w in sheet.get_text("words")]
                assert not any(w.intersects(v) for j,w in enumerate(words) for v in words[:j])
        print(size, "OK", flush=True)
        page.context.close()
    browser.close()
