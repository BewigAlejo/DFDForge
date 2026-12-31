// Use generated node tokens. IDs and labels remain visible inside quotes.
// ~HEX~ is reversible and never introduces active HTML or Mermaid syntax.
export function mermaidText(value){
  return Array.from(value,ch=>/^[\p{L}\p{M}\p{N} .,_:/@()+-]$/u.test(ch)?
    ch:'~'+ch.codePointAt(0).toString(16).toUpperCase()+'~').join('')
}
export function toMermaid(model,key){
  if(!model.ir||model.diagnostics.some(d=>d.severity==='error'))throw Error('INVALID_MODEL')
  if(!Object.hasOwn(model.views,key))throw Error('GRAPH_REQUIRED')
  const graph=model.views[key]
  if(!graph.nodes.length)throw Error('EMPTY_GRAPH')
  const sorted=items=>[...items].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)
  const lines=['flowchart LR','  %% Canonical view '+mermaidText(key)+' / escaped characters use ~HEX~']
  const names=new Map()
  for(const n of sorted(graph.nodes)){
    const name='n'+names.size
    names.set(n.id,name)
    const caption=mermaidText(n.kind+' / '+n.id+' / '+n.label)
    const [left,right]=n.kind==='store'?['[(',')]']:['step','event','system'].includes(n.kind)?['(',')']:['[',']']
    lines.push('  '+name+left+'"'+caption+'"'+right)
  }
  for(const f of sorted(graph.flows)){
    if(!names.has(f.source)||!names.has(f.target))throw Error('MISSING_ENDPOINT')
    lines.push('  '+names.get(f.source)+' -->|"'+mermaidText(f.id+' / '+(f.label?f.label+' / ':'')+f.term)+'"| '+names.get(f.target))
  }
  return lines.join('\n')+'\n'
}
