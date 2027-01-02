// Embed the optional local PDF tools in a separate, self-contained editor.
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
const read=p=>readFileSync(p,'utf8')
const modules=['pdfjs-dist/build/pdf.min.mjs','pdfjs-dist/build/pdf.worker.min.mjs','pdf-lib/dist/pdf-lib.esm.min.js']
const data=modules.map(p=>readFileSync('node_modules/'+p).toString('base64'))
const licenses=['pdfjs-dist/LICENSE','pdf-lib/LICENSE.md','@pdf-lib/standard-fonts/LICENSE.md','@pdf-lib/upng/LICENSE','pako/LICENSE','tslib/LICENSE.txt']
const notices=read('LICENSE')+'\n'+licenses.map(p=>p+'\n'+read('node_modules/'+p)).join('\n\n')
const code=read('apps/web/pdf.mjs')
if(/<\/script/i.test(code))throw Error('Script boundary')
const html=read('workbench.html')
  .replace('<meta charset="utf-8">',`<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; connect-src 'none'; script-src 'unsafe-inline' blob:; style-src 'unsafe-inline'; img-src data: blob:; font-src data: blob:; worker-src blob:; base-uri 'none'; form-action 'none'">`)
  .replace('<button id="named"', '<button id="compose" disabled>Insertar en PDF</button><button id="named"')
  .replace("['json','mmd','svg','named'", "['compose','json','mmd','svg','named'")
  .replace("if(g?.flows.some(f=>f.label)) $('a4').disabled=true",m=>m+"\n  $('compose').disabled=!paper?.ok")
  .replace('</header>',()=>'</header>'+read('apps/web/taller.html')+'<div id="workspace">')
  .replace('</main>', '</main></div>')
  .replace('</main></div>',()=>'</main></div>'+read('apps/web/pdf.html'))
  .replace('</script></html>',()=>'\nconst pdfAssets='+JSON.stringify(data)+'\nconst notices='+JSON.stringify(notices).replaceAll('<','\\u003c')+'\n'+code+'\nconst dental='+JSON.stringify(read('examples/odontologia.dfd'))+'\n'+read('apps/web/taller.mjs')+'\n</script></html>')
if(!html.includes('const pdfAssets=')||!html.includes('id="compose"'))throw Error('Missing integration point')
mkdirSync('out',{recursive:true})
writeFileSync('out/DFDForge-PDF.html',html)
