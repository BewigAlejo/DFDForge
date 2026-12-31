import {compile} from './compiler.mjs'

export function analyze(source){
  const result=compile(source)
  if(!result.ir) return result
  const {nodes,flows,groups,terms,modules,system}=result.ir
  const events=nodes.filter(n=>n.kind==='event')
  const top=flows.filter(f=>!f.parent)
  const views={}
  const lookup=new Map(nodes.map(n=>[n.id,n]))
  const isExternal=id=>lookup.get(id)?.kind==='entity'
  function project(key,edges,extra=[]){
    const ids=new Set(edges.flatMap(e=>[e.source,e.target]))
    views[key]={nodes:[...new Map([...extra,...nodes.filter(n=>ids.has(n.id))].map(n=>[n.id,n])).values()],flows:edges}
  }
  project('preliminary',top,nodes.filter(n=>n.kind!=='step'))
  const root={id:'@system',kind:'system',label:system}
  project('context',top.filter(f=>isExternal(f.source)||isExternal(f.target)).map(f=>({
    ...f,source:isExternal(f.source)?f.source:root.id,target:isExternal(f.target)?f.target:root.id
  })),[root])
  const owners=new Map(groups.flatMap(g=>g.members.map(id=>[id,g.id])))
  const owner=id=>owners.get(id)??id
  const hidden=new Set()
  for(const store of nodes.filter(n=>n.kind==='store')){
    const peers=top.filter(f=>[f.source,f.target].includes(store.id)).map(f=>f.source===store.id?f.target:f.source)
    if(peers.length&&owners.has(peers[0])&&peers.every(id=>owner(id)===owner(peers[0]))) hidden.add(store.id)
  }
  project('abstract',top.filter(f=>!hidden.has(f.source)&&!hidden.has(f.target))
    .map(f=>({...f,source:owner(f.source),target:owner(f.target)})),
    [...groups.map(g=>({...g,kind:'group'})),...events.filter(e=>!owners.has(e.id))])
  // A group detail exposes internal stores, keeping each occurrence once.
  for(const group of groups){
    const members=new Set(group.members)
    project('group/'+group.id,top.filter(f=>members.has(f.source)||members.has(f.target)),
      events.filter(e=>members.has(e.id)))
  }
  const numbers=new Map()
  const roots=[...groups,...events.filter(e=>!owners.has(e.id))]
  roots.forEach((n,i)=>{
    numbers.set(n.id,'P'+(i+1))
    ;(n.members||[]).forEach((id,j)=>numbers.set(id,'P'+(i+1)+'.'+(j+1)))
  })
  for(const e of events)nodes.filter(n=>n.parent===e.id).forEach((n,i)=>numbers.set(n.id,numbers.get(e.id)+'.'+(i+1)))
  const matrix=[]
  const splitByFlow=new Map(result.ir.splits.map(s=>[s.flow,s]))
  const termById=new Map(terms.map(t=>[t.id,t]))
  const byFlow=new Map(flows.map(f=>[f.id,f]))
  const checks=[]
  const inputs=new Set(flows.map(f=>f.target)),outputs=new Set(flows.map(f=>f.source))
  for(const n of nodes.filter(n=>n.kind==='event'||n.kind==='step')){
    if(!inputs.has(n.id)&&n.mode!=='at')checks.push({id:n.id,line:n.line,review:'NO_INPUT'})
    if(!outputs.has(n.id))checks.push({id:n.id,line:n.line,review:'NO_OUTPUT'})
  }
  const validSplits=new Set()
  for(const split of result.ir.splits){
    const parent=byFlow.get(split.flow)
    const out=lookup.get(parent.source).kind==='event'
    const event=out?parent.source:parent.target
    const definition=termById.get(parent.term)
    const matches=definition.op==='record'&&definition.args.length===split.parts.length&&
      split.parts.every((id,i)=>{
        const child=byFlow.get(id)
        return child.parent===event&&child.term===definition.args[i]&&
          (out?child.target===parent.target:child.source===parent.source)
      })
    if(matches)validSplits.add(split.id)
    else result.diagnostics.push({code:'SPLIT_MISMATCH',severity:'error',line:split.line,column:1,end:6,value:split.id,parent:event})
  }
  for(const event of events){
    const id=event.id
    const boundary=top.filter(f=>f.source===id||f.target===id)
    project('event/'+id,boundary,[event])
    matrix.push({id,mode:event.mode,condition:event.condition,
      support:boundary.filter(f=>f.target===id&&(event.mode==='at'||f.id!==event.condition)).map(f=>f.id),
      outputs:boundary.filter(f=>f.source===id).map(f=>f.id)})
    const steps=nodes.filter(n=>n.parent===id)
    if(!steps.length) continue
    const detail=flows.filter(f=>f.parent===id)
    project('detail/'+id,detail,steps)
    const interfaceOf=(edges,inside)=>edges.flatMap(f=>{
      const outgoing=inside.has(f.source)
      if(outgoing===inside.has(f.target)) return []
      const key=[outgoing?'out':'in',outgoing?f.target:f.source,f.term].join('/')
      return [{key,flow:f}]
    })
    const actual=interfaceOf(detail,new Set(steps.map(s=>s.id)))
    function issue(code,item){
      result.diagnostics.push({code,severity:'error',line:item.flow.line,column:1,end:5,value:item.key,parent:id})
    }
    const expected=interfaceOf(boundary,new Set([id]))
    for(const item of expected){
      const split=splitByFlow.get(item.flow.id)
      if(!split||!validSplits.has(split.id))continue
      for(const part of split.parts){
        const pos=actual.findIndex(a=>a.flow.id===part)
        if(pos>=0)actual.splice(pos,1)
      }
    }
    for(const item of expected){
      if(validSplits.has(splitByFlow.get(item.flow.id)?.id))continue
      const index=actual.findIndex(a=>a.key===item.key&&(!item.flow.label||a.flow.label===item.flow.label))
      if(index<0) issue('MISSING_BOUNDARY',item)
      else actual.splice(index,1)
    }
    for(const item of actual) issue('EXTRA_BOUNDARY',item)
  }
  if(modules.length) views.modules={
    nodes:modules.map(m=>({...m,kind:'module',label:m.responsibility})),
    flows:result.ir.calls.map(c=>({...c,source:c.caller,target:c.callee}))
  }
  const names=reviewNames(result.ir)
  const flowIndex=top.map(f=>({id:f.id,name:f.label??f.id,source:f.source,target:f.target,definition:f.term}))
  const design=reviewDesign(result.ir,result.diagnostics)
  return {...result,views,matrix,checks,names,flowIndex,numbers:Object.fromEntries(numbers),splits:result.ir.splits,dictionary:terms,structure:modules,design,evidence:traceDesign(result.ir,result.diagnostics),
    decisions:result.ir.decisions.map(d=>({
      id:d.id,kind:d.kind,scope:d.event??d.dispatch,
      path:d.kind==='transform'?[d.input,d.center,d.output].join(' → '):d.selector??d.destination,
      criterion:d.criterion??d.condition??'',reason:d.reason??'',line:d.line
    })),calls:result.ir.calls,review:design.modules}
}

function reviewDesign({nodes,flows,decisions,modules,calls},diagnostics){
  const parent=new Map(nodes.map(n=>[n.id,n.parent]))
  const links=new Set(flows.filter(f=>f.parent).map(f=>f.source+'/'+f.target))
  const issue=(item,code,value)=>diagnostics.push({
    code,value,line:item.line,column:1,end:item.kind.length+1,severity:'error'
  })
  const branches=new Map()
  for(const item of decisions) if(item.kind==='branch'){
    if(!branches.has(item.dispatch)) branches.set(item.dispatch,[])
    branches.get(item.dispatch).push(item)
  }
  function checkLink(item,event,from,to){
    if(parent.get(to)!==event) issue(item,'DESIGN_SCOPE',to)
    else if(!links.has(from+'/'+to)) issue(item,'DESIGN_LINK',from+' → '+to)
  }
  for(const item of decisions){
    if(item.kind==='branch') continue
    const start=item.input??item.selector
    if(parent.get(start)!==item.event) issue(item,'DESIGN_SCOPE',start)
    if(item.kind==='transform'){
      if(new Set([start,item.center,item.output]).size!==3) issue(item,'DISTINCT_STEPS',item.id)
      checkLink(item,item.event,start,item.center)
      checkLink(item,item.event,item.center,item.output)
    } else {
      const options=branches.get(item.id)??[]
      if(options.length<2) issue(item,'BRANCH_COUNT',item.id)
      const seen=new Set()
      for(const b of options){
        const key=b.condition.trim().normalize('NFC')
        if(seen.has(key)) issue(b,'DUPLICATE_CONDITION',key)
        seen.add(key)
        checkLink(b,item.event,start,b.destination)
      }
    }
  }
  const outgoing=new Map(modules.map(m=>[m.id,new Set()]))
  for(const c of calls) outgoing.get(c.caller).add(c.callee)
  return {
    status:diagnostics.some(d=>d.severity==='error')?'blocked':'review',
    modules:modules.map(m=>({id:m.id,step:m.step,responsibility:m.responsibility,
      fanOut:outgoing.get(m.id).size,targets:[...outgoing.get(m.id)]})),
    questions:['Does each module have one coherent purpose?',
      'Which data or control dependencies can be reduced?',
      'Are the branch conditions exclusive and complete?']
  }
}

// Direct evidence is a projection of source declarations, never a proposed call.
function traceDesign(ir,diagnostics){
  const {decisions,modules,calls,terms,nodes,flows}=ir
  const byId=new Map([...nodes,...terms,...modules,...decisions].map(x=>[x.id,x]))
  const at=x=>x.id+'@'+x.line
  const links=new Map(), branches=new Map()
  function append(map,k,v){
    if(!map.has(k))map.set(k,[])
    map.get(k).push(v)
  }
  for(const f of flows) if(f.parent) append(links,f.source+'/'+f.target,f)
  for(const d of decisions) if(d.kind==='branch') append(branches,d.dispatch,d)
  function evidence(item,kind,steps,refs,pairs=[]){
    const matches=pairs.flatMap(([a,b])=>links.get(a+'/'+b)??[])
    const parents=[...new Set(steps.map(id=>byId.get(id).parent))]
    const lines=new Set([item,...refs,...steps.map(id=>byId.get(id)),...matches].map(x=>x.line))
    return {
      declaration:at(item),kind,
      events:parents.map(id=>at(byId.get(id))),
      steps:steps.map(id=>at(byId.get(id))),
      references:refs.map(at),
      links:matches.map(f=>at(f)+' / '+at(byId.get(f.term))),
      diagnostics:diagnostics.filter(d=>lines.has(d.line)||parents.includes(d.parent)).map(d=>d.code+'@'+d.line)
    }
  }
  const rows=[]
  for(const d of decisions){
    if(d.kind==='transform'){
      rows.push(evidence(d,d.kind,[d.input,d.center,d.output],[],[[d.input,d.center],[d.center,d.output]]))
    }else if(d.kind==='dispatch'){
      rows.push(evidence(d,d.kind,[d.selector],branches.get(d.id)??[]))
    }else{
      const dispatch=byId.get(d.dispatch)
      const pair=[dispatch.selector,d.destination]
      rows.push(evidence(d,d.kind,pair,[dispatch],[pair]))
    }
  }
  for(const m of modules)rows.push(evidence(m,'module',[m.step],[]))
  for(const c of calls){
    const refs=[byId.get(c.caller),byId.get(c.callee),byId.get(c.term)]
    rows.push(evidence(c,'call',refs.slice(0,2).map(m=>m.step),refs))
  }
  return rows.sort((a,b)=>Number(a.declaration.split('@')[1])-Number(b.declaration.split('@')[1]))
}

// Advisory only. Inflection and domain vocabulary require analyst review.
export function reviewNames(ir){
  const issues=[]
  const warn=(n,rule)=>issues.push({id:n.id,line:n.line,rule,name:n.label??n.id})
  const action=/^(?:[a-záéíóúñ]+(?:ar|er|ir)|add|read|write|modify|register|record|issue|create|update|save|check|prepare|generate|return|validate|process|manage|calculate|print|send|load|collect|compose|format|capture|review|list|remove|verify|assign|view|close)$/iu
  for(const n of [...ir.nodes,...ir.groups]){
    const words=n.label.trim().split(/\s+/)
    if(n.kind==='store'){
      if(!words.some(w=>/s$/iu.test(w)))warn(n,'STORE_PLURAL')
    }else if(n.kind==='entity'){
      if(/s$/iu.test(words[0]))warn(n,'ROLE_SINGULAR')
    }else if(words.length<2||!action.test(words[0]))warn(n,'ACTION_OBJECT')
  }
  for(const f of ir.flows){
    const name=f.label??f.id.replaceAll('_',' ')
    if(name!==name.toLowerCase()||/^(?:f|flow)\d+$/i.test(name)||
      /^(?:registrar|modificar|generar|consultar|actualizar|validar|eliminar|create|update|generate|validate|delete)\b/iu.test(name))
      warn(f,'NOMINAL_FLOW')
  }
  return issues
}
