"""Optional browser smoke test. Run after node apps/build.mjs."""
import json
import os
from pathlib import Path
from xml.etree import ElementTree
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for width in [320, 768, 1366]:
        page = browser.new_page(viewport={"width": width, "height": 900})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(Path("workbench.html").resolve().as_uri()+"#observatory")
        page.wait_for_selector("#canvas svg", timeout=5000)
        assert page.evaluate("document.documentElement.scrollWidth") <= width
        assert page.locator("#view").input_value() == "context"
        page.select_option("#view", "detail/close")
        assert page.locator("polyline").count() == 3
        page.click("#back")
        assert page.locator("#view").input_value() == "context"
        page.select_option("#lang", "ES")
        assert page.inner_text("#run") == "Analizar"
        original = page.input_value("#source")
        page.fill("#source", "\n".join(line for line in original.splitlines()
                                      if not line.startswith("link send ")))
        assert page.is_disabled("#json")
        page.click("#run")
        assert "MISSING_BOUNDARY" in page.inner_text("#issues")
        page.click("#issues button")
        assert page.evaluate("document.activeElement.id") == "source"
        assert page.evaluate("source.value.slice(source.selectionStart,source.selectionEnd)") == "flow"
        page.fill("#source", original.replace("Sky log", "<script>test</script>"))
        page.click("#run")
        assert not page.inner_text("#issues")
        assert page.locator("svg script").count() == 0
        for key in ["json", "svg", "save"]:
            with page.expect_download() as event:
                page.click("#"+key)
            data = event.value.path().read_text(encoding="utf-8")
            if key == "json":
                assert len(json.loads(data)["matrix"]) == 2
            elif key == "svg":
                assert ElementTree.fromstring(data).tag.endswith("svg")
            else:
                assert data == page.input_value("#source")
        page.once("dialog", lambda dialog: dialog.dismiss())
        page.click("#demo")
        assert "Sky log" not in page.input_value("#source")
        assert "<script>test" in page.input_value("#source")
        page.once("dialog", lambda dialog: dialog.accept())
        page.click("#demo")
        assert page.input_value("#source") == Path("examples/review50.dfd").read_text(encoding="utf-8")
        page.click("#run")
        page.select_option("#view", "preliminary")
        page.click("#fit")
        assert page.evaluate("canvas.scrollWidth <= canvas.clientWidth + 1")
        assert page.evaluate("canvas.scrollHeight <= canvas.clientHeight + 1")
        page.fill("#find", "event17")
        page.click("#locate")
        assert "4/200" in page.inner_text("#scope")
        assert page.locator("polyline:not([opacity])").count() == 4
        page.fill("#find", "f68")
        page.press("#find", "Enter")
        assert "1/200" in page.inner_text("#scope")
        assert page.locator("polyline").count() == 200
        with page.expect_download() as event:
            page.click("#svg")
        svg = ElementTree.fromstring(event.value.path().read_text(encoding="utf-8"))
        routes = [el for el in svg if el.tag.endswith("polyline")]
        assert len(routes) == 200 and all("opacity" not in el.attrib for el in routes)
        assert {r.attrib["data-ref"] for r in routes} == {f"f{i}" for i in range(200)}
        page.click("#clear")
        assert page.locator("polyline[opacity]").count() == 0
        assert page.evaluate("document.documentElement.scrollWidth") <= width
        def export(key):
            with page.expect_download() as download:
                page.click("#"+key)
            return download.value.path().read_text(encoding="utf-8")

        canonical = export("json")
        with page.expect_popup() as opened:
            page.click("#a4")
        preview = opened.value
        assert preview.locator("main svg").count() == 1
        assert "pt" in preview.inner_text("header")
        assert preview.locator("main svg polyline").count() == 200
        preview.close()
        assert canonical == export("json")
        page.check("#aliases")
        page.click("#wide")
        assert page.locator("[data-instance]").count() == 250
        assert page.locator("rect[data-block]").count() == 50
        assert "193" in page.inner_text("#legend")
        def font_px():
            return round(page.evaluate("document.querySelector('svg text').getScreenCTM().a * 13"), 2)
        nav_px = font_px()
        page.click("#fit")
        fit_px = font_px()
        assert fit_px < nav_px and nav_px >= 11
        print(width, "font px navigation / overview", nav_px, fit_px)
        page.click("#nextCell")
        counter = page.inner_text("#counter")
        page.click("#detail")
        assert page.input_value("#view").startswith("event/")
        page.click("#back")
        assert page.inner_text("#counter") == counter
        page.fill("#find", "store0")
        page.click("#locate")
        assert page.locator('path[data-instance][data-ref="store0"]:not([opacity])').count() == 20
        assert page.locator('polyline:not([opacity])').count() == 20
        assert export("json") == canonical
        graphic = ElementTree.fromstring(export("svg"))
        symbols = [e for e in graphic if e.get("data-kind") in ("entity", "store")]
        marks = [e for e in graphic if e.tag.endswith("path") and "l16 16" in e.get("d", "")]
        assert len(marks) == len(symbols) - len({e.get("data-ref") for e in symbols}) > 0
        instances = {e.get("data-instance"):e.get("data-ref") for e in graphic if e.get("data-instance")}
        lines = [e for e in graphic if e.tag.endswith("polyline")]
        flows = {f["id"]:f for f in json.loads(canonical)["views"]["preliminary"]["flows"]}
        assert len(lines) == len(flows) == 200 and len(instances) == 250
        assert set(flows) == {e.get("data-ref") for e in lines}
        for line in lines:
            edge = flows[line.get("data-ref")]
            assert instances[line.get("data-from")] == edge["source"]
            assert instances[line.get("data-to")] == edge["target"]
            assert line.get("opacity") is None
        page.uncheck("#aliases")
        assert page.locator("[data-instance]").count() == 57
        page.click("#wide")
        page.once("dialog", lambda dialog: dialog.accept())
        page.click("#design")
        assert "pipeline" in page.inner_text("#data")
        page.select_option("#view", "review")
        assert "evaluator" in page.inner_text("#data")
        page.fill("#source", page.input_value("#source").replace("Before today", "Today"))
        page.click("#run")
        assert "DUPLICATE_CONDITION" in page.inner_text("#issues")
        assert "Bloqueado" in page.inner_text("#scope")
        page.fill("#source", Path("examples/water.dfd").read_text(encoding="utf-8"))
        page.click("#run")
        page.select_option("#view", "evidence")
        assert "batch@" in page.inner_text("#data")
        page.locator("#data button").first.click()
        assert page.evaluate("source.value.slice(source.selectionStart,source.selectionEnd)").startswith("transform daily ")
        page.fill("#source", Path("examples/detail50.dfd").read_text(encoding="utf-8"))
        page.click("#run")
        page.select_option("#view", "detail/cycle")
        page.check("#aliases")
        assert page.locator("polyline").count() == 249
        assert page.locator("[data-instance]").count() == 250
        graphic = ElementTree.fromstring(export("svg"))
        lines = [e for e in graphic if e.tag.endswith("polyline")]
        assert len(lines) == 249
        assert len({e.get("data-ref") for e in lines}) == 249
        assert len([e for e in lines if e.get("data-ref").startswith("chain")]) == 49
        page.once("dialog", lambda dialog: dialog.accept())
        page.click("#fresh")
        sample = page.input_value("#source")
        modified = sample.replace("Seed desk", "🌱 Semillas <script>window.injected=true</script>")
        page.fill("#source", modified)
        assert "sin guardar" in page.inner_text("#fileState")
        page.press("#source", "Control+z")
        assert page.input_value("#source") == sample
        page.click("#redo")
        assert page.input_value("#source") == modified
        page.press("#source", "Control+Enter")
        assert not page.evaluate("Boolean(window.injected)")
        assert page.locator("svg script").count() == 0
        assert json.loads(export("json"))["ir"]["system"].startswith("🌱")
        svg = ElementTree.fromstring(export("svg"))
        assert not any(e.tag.endswith("script") for e in svg.iter())
        with page.expect_download() as download:
            page.press("#source", "Control+s")
        saved = download.value.path().read_bytes()
        assert saved.decode() == modified
        page.click("#fresh")
        def load_file(data):
            with page.expect_file_chooser() as chooser:
                page.click("#open")
            chooser.value.set_files({"name":"project.dfd","mimeType":"text/plain","buffer":data})
        load_file(saved)
        page.wait_for_function("source.value.includes('Semillas')")
        assert page.input_value("#source") == modified
        page.fill("#source", "system \"bad")
        page.click("#run")
        assert "LEX" in page.inner_text("#issues")
        page.once("dialog",lambda d:d.dismiss())
        load_file(saved)
        page.wait_for_timeout(100)
        assert page.input_value("#source") == "system \"bad"
        for data in [b'\xff', b'x'*262145, b'x'*1048577]:
            page.click("#run")
            load_file(data)
            page.wait_for_function("document.querySelector('#status').textContent.includes('UTF-8')")
            assert page.input_value("#source") == "system \"bad"
        page.once("dialog",lambda d:d.accept())
        page.focus("#tutorial")
        page.keyboard.press("Enter")
        assert page.input_value("#source") == Path("examples/supplies.dfd").read_text(encoding="utf-8")
        assert page.is_disabled("#mmd")
        order = ["matrix","context","event/register","preliminary","abstract","detail/planning","dictionary","modules"]
        for index, key in enumerate(order):
            if index:
                page.press("#next","Enter")
            assert page.input_value("#view") == key
            assert str(index+1)+" / 8" in page.inner_text("#stepText")
            assert page.evaluate("document.documentElement.scrollWidth") <= width
            if key in order[1:6]:
                assert page.locator("ellipse[data-instance]").count()
                diagram = ElementTree.fromstring(export("svg"))
                descriptions = [e.text for e in diagram if e.tag.endswith("desc")]
                assert len(descriptions) == 1 and "=" in descriptions[0]
                for tag in ("ellipse","rect","path","polygon","polyline","text"):
                    assert len(diagram.findall("{*}"+tag)) == page.locator("#canvas svg "+tag).count()
                assert page.evaluate("""() => {
                  const nodes=new Map([...canvas.querySelectorAll('[data-instance]')].map(n=>[n.dataset.instance,n]))
                  for(const n of nodes.values()){
                    if(n.dataset.kind==='entity' && !n.matches('rect[rx="0"]'))return false
                    if(n.dataset.kind==='store' && !n.matches('path[fill="none"]'))return false
                  }
                  for(const edge of canvas.querySelectorAll('polyline')){
                    for(const [id,i] of [[edge.dataset.from,0],[edge.dataset.to,edge.points.length-1]]){
                      const n=nodes.get(id),p=edge.points[i],b=n.getBBox()
                      const x=2*(p.x-b.x)/b.width-1,y=2*(p.y-b.y)/b.height-1
                      if(Math.abs((n.matches('ellipse')?x*x+y*y:Math.abs(x))-1)>.001)return false
                    }
                  }
                  return true
                }""")
            if key in ["context","modules"]:
                assert export("mmd") == Path("tests/snapshots/"+key+".mmd").read_text(encoding="utf-8")
            if key == "detail/planning":
                assert page.locator("polyline").count() == 4
                if width == 1366:
                    assert page.evaluate("canvas.scrollWidth <= canvas.clientWidth+1")
            if key == "dictionary":
                assert page.is_disabled("#mmd")
        page.click("#stop")
        page.fill("#source", Path("examples/supplies-incomplete.dfd").read_text(encoding="utf-8"))
        page.click("#run")
        assert page.is_disabled("#mmd")
        assert "MISSING_BOUNDARY" in page.inner_text("#issues")
        page.fill("#source","")
        assert "vacía" in page.inner_text("#status")
        assert not errors, errors
        print(width, "OK")
        page.close()
    browser.close()
