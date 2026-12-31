import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {analyze} from '../packages/views.mjs'
import assert from 'node:assert/strict'

// [id, process, role, input caption, fields, read stores, writes, result, fields]
const acquisitions=[
 ['proponer','Proponer adquisición','socio','sugerencia bibliográfica','carnet isbn titulo autor','socios obras','propuestas:propuesta recibida','acuse de sugerencia','propuesta estado'],
 ['evaluar','Evaluar demanda','director','criterios de selección','propuesta desde hasta','propuestas reservas ejemplares','propuestas:dictamen de selección','informe de demanda','propuesta cantidad estado motivo'],
 ['presupuestar','Asignar presupuesto','director','partida anual','partida monto fecha','partidas','partidas:crédito habilitado','saldo de partida','partida saldo'],
 ['cotizar','Registrar cotización','proveedor','oferta editorial','propuesta proveedor_id importe vencimiento','propuestas','ofertas:oferta registrada','acuse de oferta','oferta estado'],
 ['comparar','Comparar ofertas','comprador','parámetros de compra','propuesta partida fecha','ofertas propuestas partidas','','cuadro comparativo','propuesta oferta importe saldo'],
 ['ordenar','Emitir orden de compra','comprador','adjudicación de oferta','oferta partida cantidad','ofertas partidas','ordenes:orden emitida,partidas:crédito comprometido','constancia de orden','orden importe estado'],
 ['despachar','Confirmar despacho','proveedor','guía de envío','orden referencia fecha','ordenes','ordenes:envío en tránsito','acuse de despacho','orden referencia estado'],
 ['recepcionar','Cotejar entrega','bibliotecario','remito editorial','orden referencia cantidad','ordenes ofertas','ordenes:entrega cotejada','diferencia de entrega','orden cantidad motivo'],
 ['reclamar','Reclamar faltantes','comprador','detalle de faltantes','orden cantidad motivo','ordenes','reclamos:reclamo abierto','número de reclamo','reclamo estado'],
 ['ejecucion','Informar ejecución presupuestaria','director','período fiscal','partida desde hasta','partidas ordenes reclamos','','informe de ejecución','partida total saldo cantidad']
]
const preservation=[
 ['inspeccionar','Inspeccionar ejemplar','bibliotecario','hallazgo de deterioro','inventario motivo fecha','ejemplares prestamos','danos:daño identificado','parte de inspección','dano estado'],
 ['aislar','Aislar ejemplar','conservador','orden de aislamiento','dano ubicacion','danos ejemplares reservas','ejemplares:ejemplar aislado','ubicación preventiva','inventario ubicacion'],
 ['diagnosticar','Diagnosticar daño','conservador','evaluación técnica','dano motivo costo','danos ejemplares','danos:diagnóstico registrado','dictamen técnico','dano costo estado'],
 ['autorizar','Autorizar restauración','director','resolución de reparación','dano partida importe','danos partidas','trabajos:trabajo autorizado','orden de restauración','trabajo importe estado'],
 ['abastecer','Registrar insumos','conservador','entrega de material','material cantidad costo','insumos','insumos:existencias ingresadas','comprobante de ingreso','material cantidad'],
 ['consumir','Imputar materiales','conservador','consumo de material','trabajo material cantidad','trabajos insumos','insumos:saldo de material,trabajos:costo imputado','costo acumulado','trabajo costo'],
 ['certificar','Certificar reparación','conservador','prueba de integridad','trabajo fecha motivo','trabajos danos','trabajos:reparación certificada','certificado de reparación','trabajo fecha estado'],
 ['reintegrar','Reintegrar ejemplar','bibliotecario','solicitud de reintegro','trabajo inventario ubicacion','trabajos ejemplares','ejemplares:ejemplar habilitado','constancia de reintegro','inventario estado'],
 ['descartar','Retirar ejemplar irrecuperable','director','acta de descarte','dano inventario fecha motivo','danos prestamos ejemplares','ejemplares:baja definitiva','constancia de baja','inventario fecha estado'],
 ['conservacion','Informar costos de conservación','director','período de conservación','desde hasta','danos trabajos insumos','','informe de conservación','cantidad costo total']
]
const stores={
 propuestas:'propuesta carnet isbn titulo autor estado motivo',partidas:'partida monto saldo fecha',
 ofertas:'oferta propuesta proveedor_id importe vencimiento',ordenes:'orden oferta partida cantidad importe referencia fecha estado',
 reclamos:'reclamo orden cantidad motivo estado',danos:'dano inventario motivo fecha estado costo',
 trabajos:'trabajo dano partida importe costo estado fecha',insumos:'material cantidad costo'
}
const labels={ordenes:'Órdenes',danos:'Daños'}
const reads={socios:'ficha de socio',obras:'datos bibliográficos',ejemplares:'ficha de ejemplar',reservas:'reservas vigentes',
 prestamos:'préstamos vigentes',propuestas:'propuesta bibliográfica',partidas:'saldo presupuestario',ofertas:'oferta editorial',
 ordenes:'orden de compra',reclamos:'reclamos pendientes',danos:'historial de daños',trabajos:'ficha de trabajo',insumos:'saldo de insumos'}
let source=readFileSync('examples/biblioteca.dfd','utf8').trimEnd()+'\n'
const add=s=>{source+=s+'\n'}
mkdirSync('out/business',{recursive:true})
for(const [index,events] of [acquisitions,preservation].entries()){
  add(index?'entity conservador "Conservador"':'entity proveedor "Proveedor"\nentity comprador "Comprador"')
  for(const id of (index?'dano trabajo material':'propuesta partida oferta orden reclamo proveedor_id').split(' '))add('term '+id+' = text')
  for(const [id,fields] of Object.entries(stores).slice(index?5:0,index?8:5)){
    add('store '+id+' "'+(labels[id]??id[0].toUpperCase()+id.slice(1))+'"')
    add('term ficha_'+id+' = record '+fields)
  }
  for(const [id,title,role,input,fields,read,write,reply,output] of events){
    add('term sol_'+id+' = record '+fields)
    add('term res_'+id+' = record '+output)
    add('event '+id+' on mov_'+id+'_1 "'+title+'"')
    let seq=0
    const flow=(a,b,t,name)=>add('flow mov_'+id+'_'+(++seq)+' '+a+' -> '+b+' : '+t+' "'+name+'"')
    flow(role,id,'sol_'+id,input)
    for(const key of read.split(' '))flow(key,id,'ficha_'+key,reads[key])
    if(write)for(const item of write.split(',')){
      const [key,name]=item.split(':')
      flow(id,key,'ficha_'+key,name)
    }
    flow(id,role,'res_'+id,reply)
  }
  const groups=index?['Evaluar deterioros','Controlar reparaciones']:['Seleccionar adquisiciones','Controlar entregas']
  for(const [i,name] of groups.entries())add('group area_'+index+'_'+i+' "'+name+'" "Responsabilidad de '+name.toLowerCase()+'." '+events.slice(i*5,i*5+5).map(r=>r[0]).join(' '))
  const count=40+10*index
  const r=analyze(source)
  assert.deepEqual([r.diagnostics,r.names,r.checks],[[],[],[]])
  assert.equal(r.matrix.length,count)
  assert.equal(new Set(r.matrix.map(e=>e.id)).size,count)
  console.log(count,r.views.preliminary.flows.length,r.views.abstract.flows.length,r.views.context.flows.length)
  writeFileSync('out/business/biblioteca-'+count+'.dfd',source)
}
