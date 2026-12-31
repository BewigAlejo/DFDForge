import {sample} from './cases.mjs'
export function topology(kind,n){
  const graph=sample(n)
  if(kind==='corpus'||kind==='nonplanar'){
    for(const node of graph.nodes){
      node.kind=/^(event|p)/.test(node.id)?'event':/^(store|d)/.test(node.id)?'store':'entity'
      node.label=node.id
    }
    return graph
  }
  const nodes=[],flows=[]
  const node=(id,kind)=>nodes.push({id,kind,label:id})
  const add=(source,target)=>flows.push({id:'f'+flows.length,source,target,term:'signal'})
  if(kind==='shared')node('hub','store')
  for(let i=0;i<n;i++){
    const id='e'+i
    node(id,'event')
    if(kind==='shared'){add('hub',id);add(id,'hub')}
    if(kind==='star'){
      if(!i)node('source','entity')
      add('source',id)
    }
    if(kind==='chain'&&i){
      node('d'+i,'store')
      add('e'+(i-1),'d'+i);add('d'+i,id)
    }
    if(kind==='direct'&&i)add('e'+(i-1),id)
  }
  return {nodes,flows}
}
