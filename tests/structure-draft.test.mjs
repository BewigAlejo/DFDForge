import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {analyze} from '../packages/views.mjs'
import {structureDraft} from '../packages/structure.mjs'
const source=readFileSync('examples/informe.dfd','utf8')
test('Replenishment report preserves calls and traces without reversing data flow',()=>{
 const model=analyze(source),before=JSON.stringify(model)
 const draft=structureDraft(model,'informar')
 assert.equal(draft.ok,true,draft.reason)
 assert.deepEqual(draft.rows.map(r=>r.id),['reposicion','lectura','emision'])
 assert.equal(draft.rows[1].via.term,'sector')
 assert.equal(draft.choices[0].center,'calcular')
 assert.equal(JSON.stringify(model),before)
})
test('Reject disconnected roots, cycles, incomplete assignments and imbalance',()=>{
 for(const variant of [
   source.replace(/^call emitir.*$/m,''),
   source+'call ciclo emision reposicion faltantes "Inversión"',
   source.replace(/^call emitir.*$/m,'').replace(/^module emision.*$/m,''),
   source.replace(/^link informe.*$/m,'')
 ])assert.equal(structureDraft(analyze(variant),'informar').ok,false)
})
