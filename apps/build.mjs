// Assemble only the known local modules, without external tooling.
import {readFileSync,writeFileSync} from 'node:fs'
const read=file=>readFileSync(file,'utf8')
const files=['packages/named.mjs','packages/rings.mjs','packages/compiler.mjs','packages/views.mjs','packages/layout.mjs','packages/mermaid.mjs','apps/web/editor.mjs']
const example=file=>JSON.stringify(read('examples/'+file+'.dfd')).replaceAll('<','\\u003c')
const code=files.map(read).join('\n').replace(/^import .*$/gm,'')
  .replace(/^export /gm,'').replace(/^const suppliesText=await .*$/m,()=> 'const suppliesText='+example('supplies'))
  .replace(/^const maintenanceText=await .*$/m,()=> 'const maintenanceText='+example('mantenimiento'))
  .replace(/^const purchaseText=await .*$/m,()=> 'const purchaseText='+example('compras'))
  .replace(/^const libraryText=await .*$/m,()=> 'const libraryText='+example('biblioteca'))
  .replace(/^const designText=await .*$/m,()=> 'const designText='+example('design'))
  .replace(/^const demoText=await .*$/m,()=> 'const demoText='+example('review50'))
  .replace(/^const initialText=await .*$/m,()=> 'const initialText='+example('observatory'))
if(/<\/script/i.test(code)) throw Error('Unsafe script terminator')
writeFileSync('workbench.html',read('apps/web/index.html').replace('<!doctype html>',()=> '<!doctype html>\n<!--\n'+read('LICENSE')+'-->').replace(
  '<script type="module" src="./editor.mjs"></script>',()=>'<script type="module">\n'+code+'\n</script>'))
