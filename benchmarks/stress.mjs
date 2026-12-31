import {ringPlan} from '../packages/rings.mjs'
import {layout} from '../packages/layout.mjs'
import assert from 'node:assert/strict'
import {writeFileSync,mkdirSync} from 'node:fs'

mkdirSync('out',{recursive:true})
for(const n of [30,40,50]){
  const nodes=[],flows=[]
  for(let i=0;i<3;i++){
    nodes.push({id:'t'+i,kind:'entity',label:['Estacion meteorologica','Unidad de telemetria','Centro de mantenimiento'][i]})
    nodes.push({id:'d'+i,kind:'store',label:['Historial de mediciones','Registro de incidencias','Catalogo de instrumentos'][i]})
  }
  const link=(source,target,term)=>flows.push({id:'F'+flows.length,source,target,term})
  for(let i=0;i<n;i++){
    const id='p'+i
    nodes.push({id,kind:'event',label:'Validar lectura del instrumento '+(i+1)})
    link('t'+i%3,id,'Medicion con sello de tiempo')
    link('d'+(i+1)%3,id,'Parametros de calibracion')
    link(id,'d'+i%3,'Lectura validada y normalizada')
    link(id,'p'+(i+7)%n,'Resumen del intervalo anterior')
    if(i%2===0)link(id,'p'+(i+1),'Alerta de desviacion')
  }
  const g={nodes,flows},copy=structuredClone(g),drawing=layout(g)
  assert.deepEqual(g,copy)
  assert.deepEqual(drawing.routes.map(r=>r.id).sort(),flows.map(f=>f.id).sort())
  const pt=13*Math.min(277/drawing.width,190/drawing.height)*72/25.4
  const rings=ringPlan(g)
  assert.equal(rings.ok,false)
  assert.match(rings.reason,/Legend/)
  const external=ringPlan(g,true)
  assert.equal(external.ok,false)
  assert.equal(external.attempted,flows.length)
  const paired={nodes:[{id:'sensor',kind:'entity'},{id:'log',kind:'store'}],flows:[]}
  for(let i=0;i<n;i++){
    const id='p'+i
    paired.nodes.push({id,kind:'event'})
    paired.flows.push({id:'a'+i,source:'sensor',target:id},{id:'b'+i,source:id,target:'log'})
    if(i%2===0)paired.flows.push({id:'c'+i,source:id,target:'p'+(i+1)})
  }
  const compact=ringPlan(paired,true)
  for(const [input,plan] of [[paired,compact],[g,external]]){
    assert.equal(plan.attempted,input.flows.length)
    assert.equal(plan.portLoads.reduce((sum,[,load])=>sum+load,0),2*input.flows.length)
    assert.equal(plan.copies,0)
    assert.equal(plan.ok,false)
    assert.equal(plan.canonical,input.nodes.length)
    console.log(JSON.stringify({n,flows:plan.attempted,canonical:plan.canonical,visual:plan.visual,
      copies:plan.copies,maxLoad:plan.maxLoad,boxes:plan.symbolPairs,chords:plan.chords,outside:plan.outside}))
  }
  const result={n,pairedAttempt:compact,denseAttempt:external,symbolPairs:external.symbolPairs,chords:external.chords,flows:flows.length,pt,metrics:drawing.metrics,ringFailure:rings.reason}
  console.log(result)
  writeFileSync('out/stress-'+n+'.json',JSON.stringify({g,result},null,2))
}
