import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {analyze} from '../packages/views.mjs'
const source=readFileSync('examples/observatory.dfd','utf8')
test('VIEW-01/02 projections',()=>{
  const {views,matrix,diagnostics}=analyze(source)
  assert.deepEqual(diagnostics,[])
  assert.deepEqual(matrix[1].support,['read'])
  assert.deepEqual(matrix[0].support,[])
  assert.deepEqual(views.context.flows.map(f=>f.id),['incoming','report'])
  assert.equal(views.preliminary.flows.length,4)
  assert.equal(views.abstract.flows.length,2)
  assert.equal(views['detail/close'].flows.length,3)
  assert.equal(views['event/close'].flows.length,2)
})
test('VIEW-02 balance counts duplicates and direction',()=>{
  const send='link send close compose -> curator : digest'
  for(const [change,expected] of [['',['MISSING_BOUNDARY']],[send+'\n'+send.replace('send','again'),['EXTRA_BOUNDARY']],
    ['link send close curator -> compose : digest',['MISSING_BOUNDARY','EXTRA_BOUNDARY']]]){
    const r=analyze(source.replace(send,change))
    assert.deepEqual(r.diagnostics.map(d=>d.code),expected)
    assert.ok(r.diagnostics[0].line)
  }
})
test('VIEW-03 explicit decisions only',()=>{
  assert.equal(analyze(source).dictionary.length,5)
  assert.equal(analyze(source).structure[0].step,'compose')
  assert.deepEqual(analyze(source.split('module ')[0]).structure,[])
})
