// Review declared control, never infer a call from a data-flow arrow.
export function structureDraft(model,event){
  const ir=model.ir,fail=reason=>({event,reason,ok:false})
  if(!ir||model.diagnostics.some(d=>d.severity==='error'))return fail('Modelo con errores')
  const steps=ir.nodes.filter(n=>n.kind==='step'&&n.parent===event)
  if(!steps.length)return fail('Falta la explosión')
  const ids=new Set(steps.map(s=>s.id))
  const modules=ir.modules.filter(m=>ids.has(m.step))
  if(modules.length!==steps.length||new Set(modules.map(m=>m.step)).size!==steps.length)return fail('Declarar una responsabilidad por paso')
  const byId=new Map(modules.map(m=>[m.id,m]))
  const children=new Map(modules.map(m=>[m.id,[]])),incoming=new Map()
  for(const call of ir.calls){
    if(!byId.has(call.caller)&&!byId.has(call.callee))continue
    if(!byId.has(call.caller)||!byId.has(call.callee))return fail('Llamada externa al detalle')
    if(incoming.has(call.callee))return fail('Módulo con varias llamadas entrantes')
    children.get(call.caller).push(call.callee)
    incoming.set(call.callee,call)
  }
  const roots=modules.filter(m=>!incoming.has(m.id))
  if(roots.length!==1)return fail('Se requiere una raíz única')
  const queue=[[roots[0].id,0]],rows=[]
  for(const [id,depth] of queue){
    rows.push({...byId.get(id),depth,via:incoming.get(id)??null})
    for(const child of children.get(id))queue.push([child,depth+1])
  }
  if(rows.length!==modules.length)return fail('Ciclo desconectado')
  const choices=ir.decisions.filter(d=>d.event===event)
  return {event,ok:true,rows,choices,branches:ir.decisions.filter(d=>d.kind==='branch'&&choices.some(c=>c.id===d.dispatch))}
}