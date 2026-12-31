import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {lex,parse,compile} from '../packages/compiler.mjs'
const path='examples/observatory.dfd', source=readFileSync(path,'utf8')
test('CMP-01 tokens, CRLF, Unicode and AST',()=>{
  assert.equal(lex('system "Órbita #1" # x')[1].value,'Órbita #1')
  assert.equal(parse(source.replaceAll('\n','\r\n')).ast.length,22)
  assert.equal(compile(source).ir.flows.length,7)
  assert.equal(compile(source).ir.modules.length,1)
})
for(const [code,text,column] of [
  ['LEX','system "test',8],['SYNTAX','flow x',7],['STATEMENT','constructor',1],
  ['LIMIT','a'.repeat(262145),1],['DUPLICATE','term star = text',6],
  ['REFERENCE','term x = list absent',15],['CYCLIC_TYPE','term x = list x',6],
  ['ARITY','term x = choice star',10],['ENDPOINT','flow x submit -> close : star',8],
  ['TRIGGER','event x on save "test"',12]
]) test('CMP-02/03 '+code,()=>{
  const result=compile(source+text)
  assert.equal(result.ir,null)
  const d=result.diagnostics[0]
  assert.deepEqual([d.code,d.column],[code,column])
  if(code==='DUPLICATE') assert.equal(d.related.line,5)
})
test('CLI JSON and statuses',()=>{
  for(const [file,status] of [[path,0],['README.md',1],['missing.dfd',2]]){
    const r=spawnSync(process.execPath,['apps/cli.mjs',file])
    assert.equal(r.status,status)
    if(status!==2) assert.equal(Boolean(JSON.parse(r.stdout).ir),!status)
  }
})
