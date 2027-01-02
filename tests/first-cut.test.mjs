import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {analyze} from '../packages/views.mjs'
import {firstCut} from '../packages/structure.mjs'
const read=n=>readFileSync('examples/'+n+'.dfd','utf8')
test('Only a declared decision can suggest a selector',()=>{
 const source=read('devoluciones')
 const plan=firstCut(analyze(source),'devolver')
 assert.deepEqual(plan.errors,[])
 assert.equal(plan.accepted,false)
 assert.equal(plan.root,'verificar')
 assert.equal(plan.pairs.length,2)
 assert.equal(plan.boundary.length,5)
 assert.equal(plan.rows.filter(x=>x.condition).length,2)
 const model=analyze(source.split('dispatch')[0])
 assert(firstCut(model,'devolver').errors.length)
 const modules=[['verificar',{parent:''}],['acreditar',{parent:'verificar'}],['observar',{parent:'verificar'}]]
 assert.deepEqual(firstCut(model,'devolver',{modules}).errors,[])
 modules[1][1].parent='observar'
 modules[2][1].parent='acreditar'
 assert(firstCut(model,'devolver',{modules}).errors.some(x=>x.includes('Ciclo')))
})
test('Proposals preserve multiplicity until a match is explicit',()=>{
 const model=analyze(read('informe')),before=JSON.stringify(model)
 const plan=firstCut(model,'informar')
 assert.deepEqual(plan.matches,[['lineas','emitir']])
 const merged=firstCut(model,'informar',{bindings:plan.matches})
 assert.equal(merged.pairs.length,3)
 assert.equal(merged.pairs.find(p=>p.ref==='insumos').direction,'sube')
 assert.equal(merged.pairs.find(p=>p.ref==='emitir').linked,'lineas')
 assert.equal(JSON.stringify(model),before)
})
test('Explicit control, data modification, cluster boundary and broken DFD',()=>{
 const model=analyze(read('informe'))
 const {pairs}=firstCut(model,'informar')
 const custom=firstCut(model,'informar',{couples:[[pairs[0].key,{type:'control'}],[pairs[1].key,{type:'modificada'}]]})
 assert.deepEqual(custom.pairs.slice(0,2).map(p=>p.type),['control','modificada'])
 assert(firstCut(model,'informar',{modules:[['calcular',{group:'x'}]]}).errors.length)
 assert(firstCut(analyze(read('informe').replace(/^link informe.*$/m,'')),'informar').errors.length)
})

test('Trace five modules, explicit repetition and shared contracts',()=>{
 const m=analyze(read('reposicion'))
 const d={modules:[['consultar',{repeat:'quedan artículos',reuse:'consulta'}]]}
 const p=firstCut(m,'informar',d)
 assert.deepEqual(p.errors,[])
 assert.equal(p.rows.length,5)
 assert.equal(p.trace.length,4)
 assert.equal(p.boundary.length,4)
 assert.equal(p.rows.find(r=>r.id==='consultar').level,2)
 d.couples=[[p.pairs[0].key,{type:'control'}],[p.pairs[1].key,{type:'modificada'}]]
 const q=firstCut(m,'informar',d)
 assert.deepEqual(q.pairs.slice(0,2).map(x=>x.type),['control','modificada'])
 d.modules.push(['buscar',{reuse:'consulta'}])
 assert(firstCut(m,'informar',d).errors.some(s=>s.includes('incompatibles')))
})
