import {readFileSync} from 'node:fs'
import {analyze} from '../packages/views.mjs'
import {eventCells} from '../packages/layout.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
const water=readFileSync('examples/water.dfd','utf8')
const station=readFileSync('examples/design.dfd','utf8')
test('DOM-01 DFD-01/02/03/04 temporal auxiliary inputs and identity',()=>{
  const r=analyze(water)
  assert.deepEqual(r.diagnostics,[])
  assert.deepEqual(r.matrix[1].support,['history','policy'])
  assert.equal(r.matrix[1].mode,'at')
  assert.deepEqual(r.views.context.flows.map(f=>f.id),['arrival','ack','policy','publish'])
  assert.equal(r.views.abstract.flows.length,4)
  const cells=eventCells(r.views.preliminary)
  assert.equal(cells.copies,1)
  assert.equal(cells.routes.length,6)
  assert.equal(cells.nodes.filter(n=>n.id==='ranger').length,1)
})
test('DOM-01 DFD-07/08/09 exact term, multiplicity, deposit warning',()=>{
  const wrong=analyze(water.replace('compose -> council : report','compose -> council : findings'))
  assert.deepEqual(wrong.diagnostics.map(d=>d.code),['MISSING_BOUNDARY','EXTRA_BOUNDARY'])
  assert.equal(wrong.design.status,'blocked')
  assert.ok(wrong.evidence.every(row=>row.diagnostics.length===2))
  const twice=analyze(water+'link repeat close compose -> council : report\n')
  assert.equal(twice.diagnostics[0].code,'EXTRA_BOUNDARY')
  const partial=analyze(water.replace(/flow history.*/,''))
  assert.ok(partial.diagnostics.some(d=>d.code==='STORE_ACCESS'&&d.severity==='warning'))
})
test('DES-05 provenance matches actual source lines, no invented links',()=>{
  const r=analyze(water)
  const rows=water.split('\n')
  for(const row of r.evidence){
    for(const entry of [row.declaration,...row.events,...row.steps,...row.references,...row.links]){
      for(const token of entry.split(' / ')){
        const [id,line]=token.split('@')
        assert.equal(rows[Number(line)-1].split(' ')[1],id)
      }
    }
  }
  assert.equal(r.evidence[0].links.length,2)
  assert.equal(r.evidence.at(-1).references.length,3)
  assert.deepEqual(r.evidence.at(-1).links,[])
  const broken=analyze(water.replace(/link batch.*/,''))
  assert.equal(broken.evidence[0].links.length,1)
  assert.match(broken.evidence[0].diagnostics[0],/^DESIGN_LINK@/)
})
test('DES-05 branch provenance and no synthetic decisions',()=>{
  const r=analyze(station)
  assert.equal(r.evidence.find(x=>x.kind==='dispatch').references.length,2)
  assert.ok(r.evidence.filter(x=>x.kind==='branch').every(x=>x.links.length===1))
  assert.deepEqual(analyze(water.split('transform daily')[0]).evidence,[])
})

const split=readFileSync('examples/split.dfd','utf8')
test('DOM-02 exact composition requires explicit mapping',()=>{
  assert.deepEqual(analyze(split).diagnostics,[])
  assert.deepEqual(analyze(split.replaceAll('species','seedKind')).diagnostics,[])
  assert.ok(analyze(split.split('split requestParts')[0]).diagnostics.some(d=>d.code==='MISSING_BOUNDARY'))
  for(const change of [
    split.replace('variety count','count variety'),
    split.replace('record species','choice species'),
    split.replace('nursery -> reserve : amount','reserve -> nursery : amount'),
    split.replace('nursery -> reserve : amount','other -> reserve : amount')+'entity other "Supplier"\n',
    split.replace('count order','count second').replace('-> reserve : amount','-> another : amount')+
      'event second at "daily" "Other"\nstep another second "Other"\n'
  ])assert.ok(analyze(change).diagnostics.some(d=>d.code==='SPLIT_MISMATCH'))
  assert.equal(analyze(split+'split duplicate incoming count variety\n').diagnostics[0].code,'SPLIT_REUSE')
})
test('DOM-02 output split and repeated terms keep multiplicity',()=>{
  const src=split.replace('flow receipt order -> nursery : response','flow receipt order -> nursery : request')
    .replace('link answer order reserve -> nursery : response','link answer order reserve -> nursery : species\nlink total order reserve -> nursery : amount')+'split receiptParts receipt answer total\n'
  assert.deepEqual(analyze(src).diagnostics,[])
  assert.deepEqual(analyze(src.replaceAll('amount','species').replace('term species = number','')).diagnostics,[])
})
test('DOM-02 review flags do not block model',()=>{
  const r=analyze(split+'step unused order "Pending"\nevent clock at "daily" "Run"\n')
  assert.deepEqual(r.diagnostics,[])
  assert.deepEqual(r.checks.map(x=>x.review),['NO_INPUT','NO_OUTPUT','NO_OUTPUT'])
})

test('DOM-03 Unicode, unsafe XML, size and reference handling',()=>{
  for(const label of ['🌱 Café','<script>alert(1)</script>','名称']){
    assert.equal(analyze(split.replace('Seed inventory',label)).ir.system,label)
  }
  for(const invalid of ['\\u0000','\\udfff','\\q']){
    assert.equal(analyze(split.replace('Seed inventory',invalid)).diagnostics[0].code,'LEX')
  }
  assert.equal(analyze(split.padEnd(262144)).diagnostics.length,0)
  assert.equal(analyze(split.padEnd(262145)).diagnostics[0].code,'LIMIT')
  assert.equal(analyze(split.replace('on incoming','on request')).diagnostics[0].code,'REFERENCE')
})
