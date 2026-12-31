import {namedPlan,lanePlan} from '../packages/named.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {analyze,reviewNames} from '../packages/views.mjs'
import {ringPlan} from '../packages/rings.mjs'
import {toMermaid} from '../packages/mermaid.mjs'

const source=name=>readFileSync('examples/'+name+'.dfd','utf8')
for(const [name,count,total,external] of [['mantenimiento',3,14,6],['compras',6,28,12],['biblioteca',30,151,57]]){
  test('IS01-03 '+name+' verifies all business projections and CLI',()=>{
    const text=source(name),r=analyze(text),{ir,views}=r
    assert.deepEqual([r.diagnostics,r.checks,r.names],[[],[],[]])
    assert.equal(r.matrix.length,count)
    assert.equal(new Set(ir.nodes.filter(n=>n.kind==='event').map(n=>n.label)).size,count)
    assert.equal(views.preliminary.flows.length,total)
    assert.equal(views.context.flows.length,external)
    assert.equal(r.flowIndex.length,total)
    assert.equal(new Set(ir.terms.map(t=>t.id)).size,ir.terms.length)
    const entered=new Set(), roles=new Set(ir.nodes.filter(n=>n.kind==='entity').map(n=>n.id))
    const stores=new Set(ir.nodes.filter(n=>n.kind==='store').map(n=>n.id))
    let modify=0, aggregate=0,multi=0
    for(const e of r.matrix){
      const flows=views['event/'+e.id].flows
      assert.ok(flows.length>=3)
      const reads=flows.filter(f=>stores.has(f.source)),writes=flows.filter(f=>stores.has(f.target))
      if(reads.some(f=>writes.some(w=>w.target===f.source)))modify++
      if(reads.length>=2&&writes.length)multi++
      if(reads.length>=2&&!writes.length&&flows.some(f=>roles.has(f.target)))aggregate++
      for(const f of flows){
        assert.ok(f.label&&ir.terms.some(t=>t.id===f.term))
        assert.ok(!entered.has(f.id));entered.add(f.id)
        const peer=views.context.flows.find(x=>x.id===f.id)
        assert.equal(!!peer,roles.has(f.source)||roles.has(f.target))
        if(peer)assert.deepEqual([peer.term,peer.label,peer.source,peer.target],[f.term,f.label,roles.has(f.source)?f.source:'@system',roles.has(f.target)?f.target:'@system'])
      }
    }
    assert.ok(multi&&modify&&aggregate)
    assert.equal(entered.size,total)
    for(const g of ir.groups){
      const detail=views['group/'+g.id]
      const inside=new Set(g.members)
      const visible=detail.flows.filter(f=>views.abstract.nodes.some(n=>n.id===f.source||n.id===f.target))
      assert.deepEqual(visible.map(f=>[f.id,inside.has(f.source)?g.id:f.source,inside.has(f.target)?g.id:f.target,f.term]),
        views.abstract.flows.filter(f=>f.source===g.id||f.target===g.id).map(f=>[f.id,f.source,f.target,f.term]))
      for(const id of g.members)assert.ok(r.numbers[id].startsWith(r.numbers[g.id]+'.'))
    }
    for(const step of ir.nodes.filter(n=>n.kind==='step'))assert.ok(r.numbers[step.id].startsWith(r.numbers[step.parent]+'.'))
    assert.ok(toMermaid(r,'context').includes(views.context.flows[0].label))
    const cli=spawnSync(process.execPath,['apps/cli.mjs','-'],{input:text,encoding:'utf8',maxBuffer:4e6})
    assert.equal(cli.status,0)
    assert.deepEqual(JSON.parse(cli.stdout).matrix,r.matrix)
  })
}
test('IS02 naming reviews and hard errors stay separate',()=>{
  const s=source('compras')
  const bad=analyze(s.replace('Registrar artículo','Alta').replace('datos de artículo','Registrar artículo').replace('"Artículos"','"Artículo"').replace('"Comprador"','"Compradores"'))
  assert.deepEqual(new Set(bad.names.map(n=>n.rule)),new Set(['ACTION_OBJECT','NOMINAL_FLOW','ROLE_SINGULAR','STORE_PLURAL']))
  assert.ok(bad.ir)
  assert.deepEqual(reviewNames({nodes:[{kind:'event',label:'Register order'},{kind:'store',label:'Orders'},{kind:'entity',label:'Buyer'}],groups:[],flows:[{label:'order request'}]}),[])
  assert.ok(analyze(s.replace('link det_mov_solicitar_1','# removed')).diagnostics.some(d=>d.code==='MISSING_BOUNDARY'))
  assert.ok(analyze(s.replace('comprador -> catalogar','solicitar -> catalogar')).diagnostics.some(d=>d.code==='ENDPOINT'))
})
test('IS05 bipartite controls count flows, not events',()=>{
  for(const [a,b,minimum] of [[3,3,1],[10,3,4],[10,4,8],[10,5,12]]){
    const nodes=[],flows=[]
    for(let i=0;i<a;i++)nodes.push({kind:'event',id:'p'+i})
    for(let j=0;j<b;j++){
      nodes.push({kind:'entity',id:'t'+j})
      for(let i=0;i<a;i++)flows.push({source:'t'+j,target:'p'+i,id:'link_'+i+'_'+j,term:'message'})
    }
    assert.equal(Math.ceil((flows.length+4)/2)-nodes.length,minimum)
    const named=namedPlan({nodes:nodes.map(n=>({...n,label:n.id})),flows},{},(s,size)=>s.length*size*.6)
    assert.equal(named.bound,minimum)
    assert.ok(!named.ok||named.copies>=minimum)
    const p=ringPlan({nodes,flows},true)
    assert.ok(!p.ok||p.copies>=minimum)
  }
})

test('IS08 renamed data on an unchanged typed boundary breaks balance',()=>{
  const text=source('compras').replace(/(link det_mov_solicitar_1 .*?)"solicitud de compra"/,'$1"solicitud de devolución"')
  const codes=analyze(text).diagnostics.map(d=>d.code)
  assert.ok(codes.includes('MISSING_BOUNDARY')&&codes.includes('EXTRA_BOUNDARY'))
})

test('IS10 document lane capacity and preserve occurrence identity',()=>{
  for(const [name,key,copies,units] of [
    ['compras','preliminary',4],['compras','abstract',2],['compras','group/compras',2],
    ['biblioteca','context',0],['biblioteca','preliminary',null,104],['biblioteca','abstract',null,91]
  ]){
    const {views,numbers}=analyze(source(name)),g=views[key]
    const p=lanePlan(g,numbers,(t,s)=>t.length*s*.43,{ok:false})
    if(units){
      assert.equal(p.ok,false)
      assert.equal(p.units,units)
      const stores=g.nodes.filter(n=>n.kind==='store').map(n=>n.id)
      const count=g.flows.filter(f=>stores.includes(f.source)||stores.includes(f.target)).length
      assert.ok(count*9*25.4/72>277)
      continue
    }
    assert.ok(p.ok,key)
    assert.equal(p.copies,copies)
    assert.equal(p.shapes.filter(s=>s.copy).length,copies)
    assert.deepEqual(new Set(p.records.map(r=>r.f)),new Set(g.flows))
    for(const {u,v,label} of p.records){
      assert.equal(u.y,v.y)
      assert.ok(Math.abs(u.x-v.x)>label.w*2+5)
    }
  }
})
