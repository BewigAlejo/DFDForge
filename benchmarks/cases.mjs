export function sample(size){
  const nodes=[],flows=[]
  function add(source,target){ flows.push({id:'f'+flows.length,source,target,term:'observation'}) }
  if(size===0){
    for(let i=0;i<3;i++){
      nodes.push({id:'p'+i},{id:'d'+i})
      for(let j=0;j<3;j++) add('p'+i,'d'+j)
    }
  } else {
    nodes.push({id:'in'},{id:'out'})
    for(let i=0;i<5;i++) nodes.push({id:'store'+i})
    for(let i=0;i<size;i++){
      const id='event'+i
      nodes.push({id})
      add('in',id); add(id,'out')
      add(id,'store'+(i%5)); add('store'+((i+1)%5),id)
    }
  }
  return {nodes,flows}
}
