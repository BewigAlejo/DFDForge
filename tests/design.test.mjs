import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {analyze} from '../packages/views.mjs'
const source=readFileSync('examples/design.dfd','utf8')
test('DES-01/02 explicit evidence',()=>{
  const r=analyze(source)
  assert.deepEqual(r.diagnostics,[])
  assert.equal(r.design.status,'review')
  assert.deepEqual(r.decisions.map(d=>d.kind),['transform','dispatch','branch','branch'])
  assert.equal(r.design.modules[0].fanOut,1)
  assert.equal(r.design.modules[1].fanOut,0)
})
for(const [from,to,code] of [
  ['decode compare format','decode format compare','DESIGN_LINK'],
  ['lookup recent','lookup decode','DESIGN_SCOPE'],
  ['"Before today"','"Today"','DUPLICATE_CONDITION'],
  [/branch prior.*/,'','BRANCH_COUNT'],
  [/link exit.*/,'','MISSING_BOUNDARY'],
  ['compare format "The','compare decode "The','DISTINCT_STEPS']
]) test('DES-04 '+code,()=>{
  const r=analyze(source.replace(from,to))
  assert.equal(r.design.status,'blocked')
  assert.ok(r.diagnostics.some(d=>d.code===code&&d.line>0))
})
test('DES-03 no inferred calls or patterns',()=>{
  const r=analyze(source.replace(/^(call|transform|dispatch|branch) .*/gm,''))
  assert.deepEqual(r.decisions,[])
  assert.deepEqual(r.calls,[])
  assert.equal(r.design.modules[0].fanOut,0)
  assert.equal(analyze(source.replace('evaluator writer','writer writer')).ir,null)
})
test('DES-04 CLI refuses imbalanced design',()=>{
  const proc=spawnSync(process.execPath,['apps/cli.mjs','-'],{input:source.replace(/link exit.*/,'')})
  assert.equal(proc.status,1)
  assert.equal(JSON.parse(proc.stdout).design.status,'blocked')
})
