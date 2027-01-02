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
// A design overlay is separate from DFD identities. Only an explicit call
// or a confirmed analyst decision can become an accepted invocation.
export function firstCut(model,event,design={}){
  const ir=model.ir
  const errors=[],warnings=[],boundary=[],pairs=[],trace=[]
  const pack={event,errors,warnings,boundary,pairs,trace,rows:[],accepted:false}
  if(!ir||model.diagnostics.some(d=>d.severity==='error')){
    errors.push('Corregí la fuente y el balance antes de diseñar.')
    return pack
  }
  const steps=ir.nodes.filter(n=>n.parent===event&&n.kind==='step')
  if(!steps.length||steps.length>60){
    errors.push('Se necesita una explosión de 1 a 60 pasos.')
    return pack
  }
  const edits=new Map(design.modules||[])
  const decisions=ir.decisions.filter(d=>d.event===event)
  const selected=decisions.length===1?decisions[0]:null
  const center=selected?.center??selected?.selector
  const branchIds=ir.decisions.filter(d=>selected&&d.kind==='branch'&&d.dispatch===selected.id)
  const external=new Set(ir.nodes.filter(n=>n.kind!=='step').map(n=>n.id))
  const map=new Map(),byModule=new Map()
  for(const step of steps){
    const declared=ir.modules.filter(m=>m.step===step.id)
    if(declared.length>1)errors.push('Varias responsabilidades para '+step.id)
    const module=declared[0],edit=edits.get(step.id)||{}
    const inputs=ir.flows.some(f=>f.parent===event&&f.target===step.id&&external.has(f.source))
    const outputs=ir.flows.some(f=>f.parent===event&&f.source===step.id&&external.has(f.target))
    const role=step.id===center?(selected.kind==='dispatch'?'Selector':'Transformación'):
      inputs&&!outputs?'Entrada':outputs&&!inputs?'Salida':'Proceso'
    const row={id:step.id,module:module?.id||'@'+step.id,
      name:edit.name??module?.responsibility??step.label,declared:!!module,role,
      repeat:edit.repeat||'',reuse:edit.reuse||'',group:edit.group||'',parent:edit.parent??'?',source:edit.parent!==undefined?'manual':'pendiente',
      condition:branchIds.find(b=>b.destination===step.id)?.condition,children:[],pairs:[]}
    if(!String(row.name).trim())errors.push('Responsabilidad vacía en '+row.id)
    map.set(step.id,row)
    byModule.set(row.module,row)
  }
  pack.rows=[...map.values()]
  pack.decisions=decisions
  for(const c of ir.calls){
    const a=byModule.get(c.caller),b=byModule.get(c.callee)
    if(!a&&!b)continue
    if(!a||!b){errors.push('Llamada fuera del detalle '+c.id);continue}
    if(b.call){errors.push('Varios invocadores para '+b.id);continue}
    b.parent=a.id
    b.source='declarada'
    b.call=c
  }
  const declaredTree=structureDraft(model,event)
  for(const row of pack.rows){
    if(row.source==='pendiente'){
      if(declaredTree.ok){row.parent='';row.source='raíz declarada'}
      else if(center&&(row.id===center||[selected.input,selected.output].includes(row.id)||row.condition)){
        row.parent=row.id===center?'':center
        row.source='propuesta'
      }
    }
    if(row.parent==='?')errors.push('Elegí invocador para '+row.id)
    else if(row.parent){
      const parent=map.get(row.parent)
      if(!parent)errors.push('Invocador desconocido en '+row.id)
      else parent.children.push(row.id)
    }
  }
  const roots=pack.rows.filter(r=>!r.parent)
  if(roots.length!==1)errors.push('Debe existir una sola raíz de coordinación.')
  for(const row of pack.rows){
    const path=[]
    let v=row
    while(v){
      if(path.includes(v.id)){errors.push('Ciclo de llamadas en '+row.id);break}
      path.push(v.id)
      v=map.get(v.parent)
    }
    row.path=path
    row.level=path.length-1
    if(row.group){
      const members=pack.rows.filter(n=>n.group===row.group)
      if(members.some(m=>m.parent!==row.parent)||members.length<2)errors.push('El clúster '+row.group+' necesita al menos dos hermanos.')
    }
    if(row.repeat&&!row.parent)errors.push('La raíz no tiene invocación que repetir.')
    if(row.reuse&&row.children.length)errors.push('La referencia reutilizable requiere una hoja en '+row.id)
    if(row.children.length>5)warnings.push('Revisar la cantidad de dependencias de '+row.id)
  }
  if(errors.length)return pack
  pack.root=roots[0].id
  const patches=new Map(design.couples||[])
  function couple(row,ref,direction,source){
    const key=JSON.stringify([row.parent,row.id,ref.id])
    const change=patches.get(key)||{}
    const pair={key,ref:ref.id,term:ref.term,label:ref.label||ref.term,
      type:change.type??'dato',direction:change.direction??direction,source,
      edited:!!patches.get(key),child:row.id,parent:row.parent}
    if(!['dato','control','modificada'].includes(pair.type)||!['sube','baja'].includes(pair.direction))errors.push('Cupla no válida')
    if(pair.type==='control')warnings.push('Verificar dependencia de control en '+ref.id)
    row.pairs.push(pair)
    pairs.push(pair)
  }
  for(const row of pack.rows)if(row.call)couple(row,row.call,'baja','call')
  for(const f of ir.flows.filter(f=>f.parent===event)){
    const a=map.get(f.source),b=map.get(f.target)
    if(!a||!b){boundary.push(f);continue}
    const common=a.path.find(id=>b.path.includes(id))
    const up=a.path.slice(0,a.path.indexOf(common))
    const down=b.path.slice(0,b.path.indexOf(common)).reverse()
    const route=[...up,common,...down]
    trace.push({flow:f.id,route})
    if(route.length>2)warnings.push('Revisar paso intermedio de '+f.id)
    for(const [segment,dir] of [[up,'sube'],[down,'baja']])for(const id of segment){
      const row=map.get(id)
      // A term match alone does not prove that a call and a link coincide.
      if(dir==='baja'&&row.call?.term===f.term&&!(design.distinct||[]).some(([l,c])=>l===f.id&&c===row.call.id)){
        const match=(design.bindings||[]).some(([link,call])=>link===f.id&&call===row.call.id)
        if(match){row.pairs[0].linked=f.id;continue}
        warnings.push('Confirmar si '+row.call.id+' y '+f.id+' comunican el mismo dato.')
        pack.matches??=[]
        pack.matches.push([f.id,row.call.id])
      }
      couple(row,f,dir,'link')
    }
  }
  const interfaces=new Map()
  for(const row of pack.rows){
    if(row.reuse){
      const signature=JSON.stringify(row.pairs.map(p=>[p.term,p.type,p.type==='modificada'?'ambas':p.direction]).sort())
      if(interfaces.has(row.reuse)&&interfaces.get(row.reuse)!==signature)errors.push('Interfaces incompatibles para '+row.reuse)
      interfaces.set(row.reuse,signature)
      warnings.push('Revisar que la implementación '+row.reuse+' cumpla la responsabilidad de '+row.id)
    }
    if(row.parent&&!row.pairs.length)warnings.push('Sin interfaz declarada en '+row.id)
    if(row.group)warnings.push('Verificar que '+row.group+' encapsule una sola abstracción.')
  }
  pack.accepted=!errors.length&&!!design.accepted&&!!design.reason?.trim()
  return pack
}
