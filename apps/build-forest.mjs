// Assemble an optional local entry point without changing the stable PDF build.
import {readFileSync,writeFileSync} from 'node:fs'
const read=p=>readFileSync(p,'utf8')
const part=file=>read('apps/forest/'+file)
const tokens=JSON.parse(part('tokens.json'))
const css=Object.entries(tokens).map(([mode,values])=>
  (mode==='dark'?':root':'[data-forest="light"]')+'{'+Object.entries(values).map(([k,v])=>'--fg-'+k+':'+v).join(';')+'}'
).join('\n')
const logo=part('nodes.svg').trim()
let fonts='',licenses=''
for(const [family,weights] of [['IBM Plex Sans',[400,500,600]],['JetBrains Mono',[400,500]]]){
  const pkg=family.toLowerCase().replaceAll(' ','-')
  const path='node_modules/@fontsource/'+pkg
  licenses+=family+'\n'+read(path+'/LICENSE')+'\n'
  for(const weight of weights){
    const data=readFileSync(path+'/files/'+pkg+'-latin-'+weight+'-normal.woff2').toString('base64')
    fonts+='@font-face{font-family:"'+family+'";src:url(data:font/woff2;base64,'+data+') format("woff2");font-weight:'+weight+';font-display:swap}'
  }
}
if(licenses.includes('-->'))throw Error('Unsafe license delimiter')
const html=read('out/DFDForge-PDF.html')
  .replace('<title>DFDForge</title>',()=>'<title>DFDForge</title><link rel="icon" href="data:image/svg+xml,'+encodeURIComponent(logo.replace('currentColor',tokens.dark['accent-readable']))+'">')
  .replace('<header>',()=>'<!--'+licenses+'--><style>'+fonts+css+part('home.css')+'</style>'+part('home.html').replace('<!--nodes-->',logo)+'<div id="engine"><header>')
  .replace('</main></div>', '</main></div></div>')
  .replace('</script></html>',()=>'\n'+part('home.mjs')+'\n'+part('workspace.mjs')+'\n'+part('world.mjs')+'\n</script></html>')
const styled=html
  .replace(/<article>\s*<details open><summary>Lenguaje completo/,match=>part('ai.html')+match)
  .replace("/* embedded-guide */''",()=>JSON.stringify(read('docs/DFDForge-AI-Guide.md')).replaceAll('<','\\u003c'))
  .replace('</dialog>',()=>'</dialog><style>'+part('workspace.css')+'</style>')
if(!styled.includes('id="assembly"')||!styled.includes('function forestWorkspace'))throw Error('Missing workspaces')
if(!html.includes('id="engine"')||!html.includes('function forestHome'))throw Error('Integration point missing')
writeFileSync('out/DFDForge-Forest.html',styled)
