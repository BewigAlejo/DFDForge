import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {analyze} from '../packages/views.mjs'
import {snapshot,decide,proposals,repairs,rootsFor} from '../packages/revision.mjs'

const source=readFileSync('examples/mantenimiento.dfd','utf8')
const model=analyze(source),base=snapshot(model.views)
test('Stable root inherited through explosion, never by a shared store',()=>{
 const roots=rootsFor(model.ir)
 assert.equal(roots.get('revisar_abrir'),'operacion')
 assert(!roots.has('ordenes'))
})
test('External rename and unambiguous repair, rejections persist, stale decisions fail',()=>{
 const next=analyze(source.replace('aviso de avería','aviso de falla'))
 const state=snapshot(next.views),diff=proposals(base,state)
 assert.equal(diff.length,5)
 assert.deepEqual(repairs(base,next.ir).map(f=>f.link),['det_mov_abrir_1'])
 const rejected=decide({base,log:[]},state,diff[0],false)
 assert.equal(proposals(base,state,rejected.log)[0].status,'rechazada')
 const accepted=decide(rejected,state,diff[0],true)
 assert.equal(proposals(accepted.base,state).length,4)
 assert.throws(()=>decide(accepted,state,diff[0],true))
 assert.equal(proposals(base,base).length,0)
})
test('Read, write, reversal, removal, homonym and hidden store changes remain separate',()=>{
 const modified=structuredClone(base)
 const g=modified.preliminary
 const a=g['f:mov_abrir_2'],b=g['f:mov_abrir_3']
 a[3]=b[3]
 ;[b[0],b[1]]=[b[1],b[0]]
 delete g['f:mov_cerrar_1']
 g['f:new']=[...a]
 assert.equal(proposals(base,modified)[0].rows.length,4)
 const ungrouped=analyze(source.replace(/^group .*$/gm,'')+'\ngroup total "Supervisar órdenes" "Mismo fin" abrir cerrar analizar')
 assert(proposals(base,snapshot(ungrouped.views)).some(c=>c.key==='abstract'&&c.rows.some(r=>r.id==='n:ordenes')))
})
