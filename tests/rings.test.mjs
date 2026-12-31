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
  assert.equal(p.shapes.filter(n=>n.copy).length,5)
  assert.equal(p.routes.length,g.flows.length)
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
