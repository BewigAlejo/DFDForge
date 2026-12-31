import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {ringPlan} from '../packages/rings.mjs'
import {layout} from '../packages/layout.mjs'
import {analyze} from '../packages/views.mjs'

test('A4-07 repeated symbols and handoffs preserve every directed occurrence',()=>{
  const model=analyze(readFileSync('examples/channels.dfd','utf8'))
  assert.deepEqual(model.diagnostics,[])
  const g=structuredClone(model.views.preliminary)
  // Exercise routing independently of DSL restrictions on direct event links.
  g.flows.push({id:'check',source:'record',target:'compare',term:'reading'},
    {id:'send',source:'compare',target:'publish',term:'report'})
  const before=structuredClone(g)
  const p=ringPlan(g)
  console.log('mixed canonical',layout(g).metrics,'rings',p.reason||[p.crossings,p.overlaps])
  assert.equal(p.ok,true,p.reason)
  assert.equal(p.shapes.filter(n=>n.copy).length,0)
  assert.equal(p.routes.length,g.flows.length)
  assert.equal(p.maxLoad,5)
  assert.equal(p.visual,p.canonical)
  assert.equal(p.crossings+p.overlaps,0)
  for(const [id,load] of p.portLoads){
    const ports=p.routes.flatMap(r=>r.source===id?[r.u]:r.target===id?[r.v]:[])
    assert.equal(new Set(ports.map(point=>JSON.stringify(point))).size,load)
  }
  for(const f of g.flows){
    const r=p.routes.find(r=>r.flow.id===f.id)
    assert.deepEqual([r.source,r.target,r.flow.term],[f.source,f.target,f.term])
  }
  assert.deepEqual(g,before)
})
test('A4-07 reject dense projections, missing endpoints and undrawable symbols',()=>{
  const g=analyze(readFileSync('examples/review50.dfd','utf8')).views.preliminary
  assert.match(ringPlan(g).reason,/Legend/)
  const n={kind:'event',id:'p',label:'Observe'}
  assert.equal(ringPlan({nodes:[n],flows:[{id:'a',source:'p',target:'x'}]}).ok,false)
  assert.equal(ringPlan({nodes:[n,{id:'d',kind:'store'}],flows:[]}).ok,false)
})

test('A4-09 split only after measured failure, preserving all endpoint IDs',()=>{
  const nodes=[{kind:'store',id:'d'},{kind:'entity',id:'a'},{kind:'entity',id:'b'}],flows=[]
  for(let i=0;i<6;i++){
    const id='p'+i
    nodes.push({id,kind:'event'})
    flows.push({id:'i'+i,source:i===2?'a':'b',target:id},{id:'o'+i,source:id,target:'d'})
    if(i<5)flows.push({id:'h'+i,source:id,target:'p'+(i+1)})
  }
  const p=ringPlan({nodes,flows})
  assert.equal(p.ok,true,p.reason)
  assert.equal(p.copies,1)
  assert.equal(p.shapes.filter(n=>n.copy)[0].node.id,'b')
  assert.deepEqual(p.portLoads.filter(([id])=>id==='b').map(([,n])=>n),[2,3])
  assert.match(p.splitReason,/intersections/)
  assert.equal(p.routes.length,17)
  assert.equal(p.crossings+p.overlaps,0)
  assert.equal(p.references.nodes.length,9)
  for(const f of flows){
    const [r]=p.routes.filter(r=>r.flow===f)
    assert.deepEqual([r.source,r.target],[f.source,f.target])
  }
})

test('A4-09 one external and one store for a shared ten-channel model',()=>{
  const nodes=[{id:'station',kind:'entity'},{id:'log',kind:'store'}],flows=[]
  for(let i=0;i<10;i++){
    const id='p'+i
    nodes.push({id,kind:'event'})
    flows.push({id:'in'+i,source:'station',target:id},{id:'out'+i,source:id,target:'log'})
  }
  const p=ringPlan({nodes,flows})
  assert.equal(p.ok,true,p.reason)
  assert.equal(p.copies,0)
  assert.equal(p.maxLoad,10)
  assert.equal(p.routes.length,20)
  assert.deepEqual(p.portLoads.slice(-2),[['station',10],['log',10]])
})

test('A4-09 daily report reverses two ports without a copy or lost direction',()=>{
  const model=analyze(readFileSync('examples/shared-station.dfd','utf8'))
  assert.deepEqual(model.diagnostics,[])
  const g=model.views.preliminary
  const p=ringPlan(g)
  assert.equal(p.ok,true,p.reason)
  assert.equal(p.copies,0)
  for(const f of g.flows){
    const route=p.routes.find(r=>r.flow.id===f.id)
    assert.deepEqual([route.source,route.target],[f.source,f.target])
  }
})
