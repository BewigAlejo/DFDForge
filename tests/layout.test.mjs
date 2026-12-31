import {layout,measure} from '../packages/layout.mjs'
import {sample} from '../benchmarks/cases.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
for(const n of [0,30,40,50,100]) test('GEO '+(n||'K3,3'),()=>{
  const graph=sample(n), result=layout(graph)
  assert.equal(result.routes.length,n?4*n:9)
  for(const key of ['nodeHits','labelHits','shared','boxHits']) assert.equal(result.metrics[key],0)
  assert.ok(result.metrics.crossings<=layout(graph,true).metrics.crossings)
  if(!n) assert.ok(result.metrics.crossings>0)
  assert.deepEqual(layout({nodes:graph.nodes.reverse(),flows:graph.flows.reverse()}),result)
})
test('collision counters detect injected faults',()=>{
  const g=layout(sample(0)), r=g.routes[0]
  const x=r.labelBox.x, y=r.labelBox.y+24
  g.nodes.push({id:'obstacle',x:x+1,y:y-5,w:50,h:10})
  r.labelBox.y=y-2
  const m=measure(g)
  assert.ok(m.nodeHits&&m.labelHits&&m.boxHits)
})

test('GEO-04 distinguish crossings, overlaps, endpoints and self intersections',()=>{
  const metric=(...paths)=>measure({nodes:[],routes:paths.map((points,i)=>({
    id:String(i),points,labelBox:{x:200+i*10,y:200,w:5,h:5}
  }))})
  const line=[[0,0],[10,0]]
  assert.equal(metric(line,[[10,0],[10,8]]).crossings,0)
  assert.equal(metric(line,[[5,0],[5,8]]).crossings,0)
  assert.equal(metric(line,[[5,0],[12,0]]).shared,1)
  assert.equal(metric(line,[[5,0],[12,0]]).crossings,0)
  assert.equal(metric([...line,[10,2],[5,2],[5,-1]]).crossings,0)
  const double=metric(line,[[2,-1],[2,1],[8,1],[8,-1]])
  assert.equal(double.crossings,2)
  assert.equal(double.crossingPairs,1)
})
test('GEO-05 star, disconnected, parallel and odd cycle',()=>{
  for(const connections of [['ab','ac','ad'],['ab','cd'],['ab','ba','ab'],['ab','bc','ca']]){
    const g={nodes:[...'abcde'].map(id=>({id})),flows:connections.map(([source,target],i)=>({id:'r'+i,source,target}))}
    const before=structuredClone(g)
    const r=layout(g)
    assert.deepEqual(g,before)
    assert.equal(r.nodes.length,5)
    assert.deepEqual(r.routes.map(e=>e.id).sort(),g.flows.map(e=>e.id))
    for(const key of ['shared','nodeHits','labelHits','boxHits']) assert.equal(r.metrics[key],0)
    if(!connections.includes('ca')) assert.equal(r.metrics.crossings,0)
    for(const e of r.routes) for(const [id,[x,y]] of [[e.source,e.points[0]],[e.target,e.points.at(-1)]]){
      const box=r.nodes.find(n=>n.id===id)
      assert.ok((x===box.x||x===box.x+box.w)&&y>box.y&&y<box.y+box.h)
    }
  }
})

import {readFileSync} from 'node:fs'
import {analyze} from '../packages/views.mjs'
import {legacy} from '../packages/layout.mjs'
test('GEO-05 real DSL, unchanged benchmark and crossing regression',()=>{
  const {views,diagnostics}=analyze(readFileSync('examples/review50.dfd','utf8'))
  assert.deepEqual(diagnostics,[])
  const graph=views.preliminary
  assert.deepEqual(graph.flows.map(({id,source,target,term})=>({id,source,target,term})),sample(50).flows)
  assert.equal(legacy(graph).metrics.crossings,8561)
  assert.ok(layout(graph).metrics.crossings<=1585)
})
