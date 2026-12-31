import {toMermaid} from '../packages/mermaid.mjs'
import {readFileSync} from 'node:fs'
import {analyze} from '../packages/views.mjs'
const [, ,path,format,key]=process.argv
if(!path||(format&&(format!=='--mermaid'||!key))){console.error('Usage: node apps/cli.mjs FILE_OR_- [--mermaid VIEW]');process.exit(2)}
let source
try{source=readFileSync(path==='-'?0:path,'utf8')}catch{console.error('Cannot read input');process.exit(2)}
const result=analyze(source)
if(format){
  try{process.stdout.write(toMermaid(result,key))}
  catch(error){console.error(error.message); process.exitCode=1}
}else console.log(JSON.stringify(result,null,2))
if(result.diagnostics.some(d=>d.severity==='error')) process.exitCode=1
