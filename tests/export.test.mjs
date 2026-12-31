import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {analyze} from '../packages/views.mjs'
import {toMermaid,mermaidText} from '../packages/mermaid.mjs'
import {sample} from '../benchmarks/cases.mjs'
import {eventCells} from '../packages/layout.mjs'

const read=path=>readFileSync(path,'utf8')
const text=read('examples/supplies.dfd')
const model=analyze(text)
test('EXP-01 snapshots, CLI and canonical directions',()=>{
  assert.deepEqual(model.diagnostics,[])
  for(const key of ['context','modules']){
    const expected=read('tests/snapshots/'+key+'.mmd')
    assert.equal(toMermaid(model,key),expected)
    const r=spawnSync(process.execPath,['apps/cli.mjs','-','--mermaid',key],{input:text})
    assert.equal(r.status,0)
    assert.equal(r.stdout.toString(),expected)
  }
  for(const [key,g] of Object.entries(model.views)){
    const lines=toMermaid(model,key).trimEnd().split('\n')
    assert.equal(lines.length,g.nodes.length+g.flows.length+2)
    const node=id=>lines.find(line=>line.includes(' / '+id+' / ')).trim().match(/^n\d+/)[0]
    for(const f of g.flows){
      assert.ok(lines.includes('  '+node(f.source)+' -->|"'+f.id+' / '+f.term+'"| '+node(f.target)))
    }
  }
})
test('EXP-02 labels round-trip without directives or HTML',()=>{
  const input='💧 ~2A~ %%{init}%% " | <script>\nclick end 🧪'
  const output=mermaidText(input)
  assert.doesNotMatch(output,/[<>\n"|%{}]/)
  assert.equal(output.replace(/~([0-9A-F]+)~/g,(_,n)=>String.fromCodePoint(parseInt(n,16))),input)
  const hostile=analyze(text.replace('Campus supply desk',JSON.stringify(input).slice(1,-1)))
  assert.ok(toMermaid(hostile,'context').includes(output))
})
test('EXP-02 invalid model and non-graph rejection',()=>{
  for(const key of ['matrix','__proto__','missing'])assert.throws(()=>toMermaid(model,key),/GRAPH_REQUIRED/)
  const broken=read('examples/supplies-incomplete.dfd')
  assert.ok(analyze(broken).diagnostics.some(d=>d.code==='MISSING_BOUNDARY'))
  const r=spawnSync(process.execPath,['apps/cli.mjs','-','--mermaid','context'],{input:broken})
  assert.equal(r.status,1)
  assert.equal(r.stdout.length,0)
})
test('QA-01 missing system, wrong references, cycle, forward definitions',()=>{
  for(const [src,code] of [['','SYSTEM'],['system "Only"','EVENT'],[text+'term a = list b\nterm b = optional a','CYCLIC_TYPE'],
    [text.replace('planner publisher summary','planner publisher workshop'),'REFERENCE']]){
    const r=analyze(src)
    assert.equal(r.ir,null)
    assert.ok(r.diagnostics.some(d=>d.code===code))
  }
  const reversed=analyze(text.trim().split('\n').reverse().join('\n'))
  for(const key of Object.keys(model.views))assert.equal(toMermaid(reversed,key),toMermaid(model,key))
})
test('QA-01 200 events, deterministic canonical export and cell coverage',()=>{
  const g=sample(200)
  const lines=['system "Bench"','entity in "A"','entity out "B"','term observation = text']
  for(let i=0;i<5;i++)lines.push('store store'+i+' "Store"')
  for(let i=0;i<200;i++)lines.push('event event'+i+' on f'+(4*i)+' "Capture"')
  for(const f of g.flows)lines.push('flow '+f.id+' '+f.source+' -> '+f.target+' : observation')
  const start=performance.now(),r=analyze(lines.join('\n'))
  assert.deepEqual(r.diagnostics,[])
  const code=toMermaid(r,'preliminary')
  assert.equal(code.split('-->').length-1,800)
  assert.equal(code,toMermaid(r,'preliminary'))
  const visual=eventCells(r.views.preliminary)
  assert.equal(visual.routes.length,800)
  assert.equal(visual.metrics.nodeHits,0)
  console.log('200 events · analyze + two exports + cell geometry ms',Math.round(performance.now()-start))
})
