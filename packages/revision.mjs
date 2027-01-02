// A projection is compared by identity, never by matching display labels.
export function snapshot(views){
  const state={}
  for(const [key,g] of Object.entries(views)){
    if(key==='modules')continue
    const cells=new Map()
    for(const n of g.nodes)cells.set('n:'+n.id,[n.kind,n.label,n.mode,n.condition])
    for(const f of g.flows)cells.set('f:'+f.id,[f.source,f.target,f.term,f.label])
    state[key]=Object.fromEntries([...cells].sort(([a],[b])=>a.localeCompare(b)))
  }
  return state
}
export function proposals(base,next,log=[]){
  const changes=[]
  for(const key of new Set([...Object.keys(base),...Object.keys(next)])){
    const a=base[key]??{},b=next[key]??{},rows=[]
    for(const id of new Set([...Object.keys(a),...Object.keys(b)])){
      const before=a[id]??null,after=b[id]??null
      if(JSON.stringify(before)!==JSON.stringify(after))rows.push({id,before,after})
    }
    if(!rows.length)continue
    const signature=JSON.stringify(rows)
    const prior=log.findLast(item=>item.key===key)
    changes.push({key,rows,signature,status:prior?.signature===signature&&!prior.accept?'rechazada':prior&&!prior.accept?'conflicto':'pendiente'})
  }
  return changes
}
export function decide(state,current,change,accept){
  const {key,signature}=change
  if(!proposals(state.base,current,state.log).some(c=>c.key===key&&c.signature===signature))throw Error('Propuesta desactualizada')
  const base={...state.base}
  if(accept){
    if(current[key])base[key]=current[key]
    else delete base[key]
  }
  return {base,log:[...state.log,{key,signature,accept}]}
}
export function rootsFor(ir){
  const roots=new Map()
  for(const g of ir.groups){
    roots.set(g.id,g.id)
    for(const member of g.members)roots.set(member,g.id)
  }
  for(const n of ir.nodes)if(n.kind==='event'&&!roots.has(n.id))roots.set(n.id,n.id)
  for(const n of ir.nodes)if(n.kind==='step')roots.set(n.id,roots.get(n.parent))
  return roots
}
export function repairs(base,ir){
  const result=[]
  for(const event of ir.nodes.filter(n=>n.kind==='event')){
    const old=base['event/'+event.id],detail=base['detail/'+event.id]
    if(!old||!detail)continue
    const boundary=ir.flows.filter(f=>!f.parent&&(f.source===event.id||f.target===event.id))
    for(const f of boundary){
      const prev=old['f:'+f.id]
      if(!prev||!prev[3]||!f.label||prev[3]===f.label||ir.splits.some(s=>s.flow===f.id))continue
      if(f.source!==prev[0]||f.target!==prev[1]||f.term!==prev[2])continue
      const peer=f.source===event.id?'target':'source'
      if(Object.entries(old).filter(([k,v])=>k.startsWith('f:')&&JSON.stringify(v)===JSON.stringify(prev)).length!==1)continue
      const matches=ir.flows.filter(l=>l.parent===event.id&&l[peer]===f[peer]&&l.term===f.term&&l.label===prev[3])
      if(matches.length!==1)continue
      const l=matches[0]
      if(JSON.stringify(detail['f:'+l.id])!==JSON.stringify([l.source,l.target,l.term,l.label]))continue
      result.push({flow:f.id,link:l.id,line:l.line,from:l.label,to:f.label})
    }
  }
  return result
}
