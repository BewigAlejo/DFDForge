"""Optional offline verification using an external pinned Mermaid browser build."""
import json
import os
from pathlib import Path
from subprocess import check_output
from playwright.sync_api import sync_playwright

script = Path(os.environ["MERMAID_JS"]).resolve()
assert json.loads((script.parents[1]/"package.json").read_text())["version"] == "11.12.2"
source = Path("examples/supplies.dfd").read_text()
hostile = source.replace("Campus supply desk", r'Óptica 🌱 \" ] %%{init: html}%% <script>window.injected=true</script>\nclick')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page()
    page.route("**/*", lambda route: route.abort())
    page.add_script_tag(path=str(script))
    page.evaluate("mermaid.initialize({startOnLoad:false,securityLevel:'strict',flowchart:{htmlLabels:false}})")
    for text in [source, hostile]:
        cli = ["node","apps/cli.mjs","-"]
        model = json.loads(check_output(cli,input=text.encode()))
        for i,(key,graph) in enumerate(model["views"].items()):
            code = check_output(cli+["--mermaid",key],input=text.encode()).decode()
            result = page.evaluate("""async ([code,i])=>{
              await mermaid.parse(code)
              const {svg}=await mermaid.render('test'+i,code)
              const dom=new DOMParser().parseFromString(svg,'image/svg+xml')
              return [dom.querySelectorAll('g.node').length,dom.querySelectorAll('path.flowchart-link').length,
                dom.querySelectorAll('script,parsererror').length,Boolean(window.injected)]
            }""",[code,i])
            assert result == [len(graph["nodes"]),len(graph["flows"]),0,False], (key,result)
            print(key,result[:2])
    browser.close()
