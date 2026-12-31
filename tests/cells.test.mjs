import test from 'node:test'
import assert from 'node:assert/strict'
import {eventCells,measure} from '../packages/layout.mjs'
import {topology} from '../benchmarks/topologies.mjs'
import {readFileSync} from 'node:fs'
import {analyze} from '../packages/views.mjs'

function checkCells(g){
  const before=structuredClone(g)
  const r=eventCells(g)
  assert.deepEqual(g,before)
  assert.deepEqual(r,eventCells({nodes:[...g.nodes].reverse(),flows:[...g.flows].reverse()}))
  assert.deepEqual(r.routes.map(e=>e.id).sort(),g.flows.map(e=>e.id).sort())
  assert.equal(r.nodes.length-r.copies,g.nodes.length)
  const byInstance=new Map(r.nodes.map(n=>[n.instance,n]))
  assert.equal(byInstance.size,r.nodes.length)
  for(const n of g.nodes){
    const all=r.nodes.filter(v=>v.id===n.id)
    assert.ok(all.length)
    if(n.kind==='event')assert.equal(all.length,1)
    for(const [i,v] of all.entries()){
      assert.equal(v.ordinal,i+1)
      assert.equal(v.total,all.length)
    }
  }
  for(const e of r.routes){
    const original=g.flows.find(f=>f.id===e.id)
    for(const key of ['id','source','target','term'])assert.equal(e[key],original[key])
    for(const [id,ref,point] of [[e.source,e.fromInstance,e.points[0]],[e.target,e.toInstance,e.points.at(-1)]]){
      const v=byInstance.get(ref)
      assert.equal(v.id,id)
      assert.ok((point[0]===v.x||point[0]===v.x+v.w)&&point[1]>v.y&&point[1]<v.y+v.h)
    }
  }
  for(const key of ['nodeHits','labelHits','shared','boxHits','crossings'])assert.equal(r.metrics[key],0)
  return r
}
for(const kind of ['corpus','chain','star','shared','nonplanar'])
  test('GEO-06 '+kind,()=>checkCells(topology(kind,kind==='nonplanar'?0:50)))
test('GEO-06 direct links use complete fallback',()=>{
  const r=eventCells(topology('direct',30))
  assert.equal(r.fallback,'nonlocal link')
  assert.equal(r.routes.length,29)
  assert.equal(r.copies,0)
})
test('GEO-06 canonical balance and occurrences',()=>{
  const result=analyze(readFileSync('examples/review50.dfd','utf8'))
  const json=JSON.stringify(result)
  const r=checkCells(result.views.preliminary)
  assert.equal(JSON.stringify(result),json)
  assert.equal(r.copies,193)
  const edge=r.routes[0]
  const duplicate=r.nodes.find(n=>n.id===edge.source&&n.instance!==edge.fromInstance)
  duplicate.x=edge.points[0][0]+1
  duplicate.y=edge.points[0][1]-10
  assert.ok(measure(r).nodeHits)
})

import {hybrid} from '../packages/layout.mjs'
test('GEO-08 50-step balanced detail with direct channels',()=>{
  const result=analyze(readFileSync('examples/detail50.dfd','utf8'))
  assert.deepEqual(result.diagnostics,[])
  const graph=result.views['detail/cycle']
  const before=structuredClone(graph)
  const r=hybrid(graph)
  assert.deepEqual(graph,before)
  assert.equal(r.copies,193)
  assert.equal(r.nodes.filter(n=>n.kind==='step').length,50)
  assert.equal(r.routes.length,249)
  assert.equal(new Set(r.routes.map(e=>e.id)).size,249)
  for(const k of ['nodeHits','boxHits','labelHits','shared','crossings'])assert.equal(r.metrics[k],0)
  assert.equal(r.routes.filter(e=>e.id.startsWith('chain')).length,49)
})
test('GEO-08 direct routing never permits asynchronous flow syntax',()=>{
  const r=analyze(readFileSync('examples/review50.dfd','utf8')+'flow bad event0 -> event1 : observation\n')
  assert.ok(r.diagnostics.some(d=>d.code==='ENDPOINT'))
})
