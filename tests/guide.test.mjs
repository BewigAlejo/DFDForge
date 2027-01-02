import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {compile,parse} from '../packages/compiler.mjs'

test('Workshop documents every statement accepted in the parser fixtures',()=>{
 const guide=readFileSync('apps/web/taller.html','utf8')
 const actions=readFileSync('apps/web/taller.mjs','utf8')
 const statements=new Set()
 for(const name of ['design','split','mantenimiento','informe','odontologia']){
   const {ast,diagnostics}=parse(readFileSync('examples/'+name+'.dfd','utf8'))
   assert.deepEqual(diagnostics,[])
   for(const {kind} of ast)statements.add(kind)
 }
 assert.equal(statements.size,15)
 for(const key of statements)assert.match(actions,new RegExp('\\b'+key+':'))
 for(const type of ['text','number','record campo','choice campo otro','list campo','optional campo']){
   const model=compile('system "Agenda"\nterm campo = text\nterm otro = number\nterm valor = '+type+'\nevent cerrar at "fin de mes" "Cerrar agenda"')
   assert.ok(model.ir,JSON.stringify(model.diagnostics))
   assert.ok(guide.includes('<code>'+type.split(' ')[0]+'</code>'))
 }
 for(const mode of ['on','at'])assert.ok(guide.includes('<code>'+mode+'</code>'))
})
