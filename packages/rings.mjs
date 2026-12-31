// Physical units in millimetres. Never mutate or merge canonical nodes or flows.
export function ringPlan(graph,separate=false){
  if(!separate&&graph.nodes.length+graph.flows.length>68)
    return {ok:false,reason:'Legend exceeds 68 rows at 9 pt'}
  if(graph.nodes.length>300||graph.flows.length>500)
    return {ok:false,reason:'Preview limit exceeded'}
  const groups=graph.nodes.filter(n=>['store','entity'].includes(n.kind))
  const search=split=>{
    let best
    for(const strategy of ['entity','store','input','links','shallow']){
      for(const spread of [1,.86,.72]){
        const c=ringCandidate(graph,separate,strategy,spread,split)
        if(c.ok)return c
        const cost=c.symbolPairs??(c.routes?c.crossings+c.overlaps:Infinity)
        if(!best||cost<best.cost)best={...c,cost}
        if(graph.nodes.length>28)break
      }
    }
    return best
  }
  const merged=search(null)
  if(merged.ok||!Number.isFinite(merged.cost)||graph.nodes.length>28)return merged
  // A single split is the search budget. Each half must serve at least two flows.
  for(const n of groups){
    if(graph.flows.filter(f=>f.source===n.id||f.target===n.id).length<4)continue
    const candidate=search(n.id)
    if(candidate.ok&&merged.cost>0){
      const rejoined=search(null)
      if(rejoined.ok)return rejoined
      return {...candidate,splitReason:rejoined.reason}
    }
  }
  return merged
}
function ringCandidate({nodes,flows},separate,strategy,spread,split){
  const by=new Map(nodes.map(n=>[n.id,n]))
  const local=n=>['entity','store'].includes(n.kind)
  const tasks=nodes.filter(n=>!local(n))
  const fail=reason=>({ok:false,reason})
  if(!tasks.length||tasks.some(n=>!['event','process','system','group','step'].includes(n.kind)))
    return fail('Unsupported projection')
  if(by.size!==nodes.length||new Set(flows.map(f=>f.id)).size!==flows.length)
    return fail('Duplicate IDs')
  const incident=new Map(nodes.map(n=>[n.id,[]]))
  for(const f of flows){
    const a=by.get(f.source),b=by.get(f.target)
    if(!a||!b||a===b||local(a)&&local(b))return fail('Unsupported endpoints')
    incident.get(a.id).push(b.id)
    incident.get(b.id).push(a.id)
  }
  const order=[],remaining=new Set(tasks.map(n=>n.id))
  const neighbours=id=>incident.get(id)
  while(remaining.size){
    const last=order.at(-1)
    function score(id){
      if(strategy==='input'||!last)return 0
      return neighbours(id).reduce((v,k)=>v+(k===last?80:
        neighbours(last).includes(k)?(by.get(k).kind===strategy?100:1):0),0)
    }
    const id=[...remaining].sort((a,b)=>score(b)-score(a))[0]
    order.push(id)
    remaining.delete(id)
  }
  const shapes=[],pairs=[],positions=new Map(),ports=new Map()
  const legend=nodes.map((n,i)=>'N'+(i+1)+'   '+n.id+' / '+n.label)
  const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length
  function add(node,x,y,w=7,copy=false){
    const shape={node,x,y,w,code:'N'+(nodes.indexOf(node)+1),copy,load:0}
    shapes.push(shape)
    return shape
  }
  // Use the upper arcs of concentric ellipses centred at (94, 171).
  function arc(x,rx,ry){return 171-ry*Math.sqrt(Math.max(0,1-((x-94)/rx)**2))}
  order.forEach((id,i)=>{
    const half=Math.min(78,(order.length-1)*27)*spread
    const x=94+half*(2*i/Math.max(1,order.length-1)-1)
    positions.set(id,add(by.get(id),x,arc(x,strategy==='shallow'?190:96,88)))
  })
  for(const kind of ['entity','store']){
    const layer=[]
    for(const node of nodes.filter(n=>n.kind===kind)){
      const links=flows.filter(f=>f.source===node.id||f.target===node.id)
      if(!links.length)return fail('Isolated external symbol')
      const other=f=>positions.get(f.source===node.id?f.target:f.source)
      links.sort((a,b)=>other(a).x-other(b).x)
      const cut=Math.floor(links.length/2)
      const chunks=node.id===split?[links.slice(0,cut),links.slice(cut)]:[links]
      chunks.forEach((part,i)=>layer.push({node,part,copy:i>0,
        x:mean(part.map(f=>other(f).x)),w:Math.max(7,2+1.6*(part.length-1))}))
    }
    layer.sort((a,b)=>a.x-b.x)
    let edge=2
    for(const l of layer){
      l.x=Math.max(edge+l.w,l.x)
      edge=l.x+l.w+3
    }
    edge=185
    for(const l of [...layer].reverse()){
      l.x=Math.min(edge-l.w,l.x)
      edge=l.x-l.w-3
    }
    for(const {node,part,x,w,copy} of layer){
      const y=kind==='entity'?arc(x,strategy==='shallow'?210:109,154):arc(x,84,9)
      const symbol=add(node,x,y,w,copy)
      part.forEach((f,i)=>{
        const p=positions.get(f.source===node.id?f.target:f.source)
        pairs.push(f.source===node.id?[f,symbol,p]:[f,p,symbol])
        ports.set(f,{x:x+3.2*(i-(part.length-1)/2),y:y+(kind==='entity'?5:-5)})
      })
    }
  }
  for(const [i,f] of flows.entries()){
    legend.push('F'+(i+1)+'   '+f.id+' / '+f.term)
    if(positions.has(f.source)&&positions.has(f.target))
      pairs.push([f,positions.get(f.source),positions.get(f.target)])
  }
  for(const [,a,b] of pairs){a.load++;b.load++}
  const stats={canonical:nodes.length,visual:shapes.length,copies:shapes.length-nodes.length,
    maxLoad:Math.max(...shapes.map(s=>s.load)),attempted:pairs.length,
    portLoads:shapes.map(s=>[s.node.id,s.load])}
  const outside=shapes.filter(s=>s.x-s.w<1||s.x+s.w>187||s.y<6||s.y>184).length
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t})
  function port(a,b){
    const dx=(b.x-a.x)/7,dy=(b.y-a.y)/5
    if(a.node.kind==='store'&&Math.abs(dx)>Math.abs(dy))
      return {x:a.x+Math.sign(dx)*7,y:a.y}
    return mix(a,b,1/(local(a.node)?Math.max(Math.abs(dx),Math.abs(dy)):Math.hypot(dx,dy)))
  }
  const boxes=shapes.map(s=>({...s,w:s.w+.3,h:5.3,owner:s}))
  const hits=(a,b)=>Math.abs(a.x-b.x)<a.w+b.w&&Math.abs(a.y-b.y)<a.h+b.h
  const symbolPairs=boxes.reduce((n,b,i)=>n+boxes.slice(0,i).filter(a=>hits(a,b)).length,0)
  // A rejected drawing has no printable routes. Count straight centre-line
  // crossings separately as a diagnostic, without treating them as routed ink.
  if(symbolPairs||outside){
    let chords=0
    for(let i=0;i<pairs.length;i++){
      const [,a,b]=pairs[i]
      for(const [,c,d] of pairs.slice(0,i)){
        if(a===c||a===d||b===c||b===d)continue
        const side=(u,v,w)=>(v.x-u.x)*(w.y-u.y)-(v.y-u.y)*(w.x-u.x)
        if(side(a,b,c)*side(a,b,d)<-1e-7&&side(c,d,a)*side(c,d,b)<-1e-7)chords++
      }
    }
    return {...fail('Symbol overlaps: '+symbolPairs+', outside: '+outside),...stats,symbolPairs,chords,outside}
  }
  const side=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)
  function touches([a,b],[c,d]){
    for(const k of ['x','y'])if(Math.min(a[k],b[k])>Math.max(c[k],d[k])+.01||
      Math.min(c[k],d[k])>Math.max(a[k],b[k])+.01)return false
    return side(a,b,c)*side(a,b,d)<=1e-6&&side(c,d,a)*side(c,d,b)<=1e-6
  }
  function clips([a,b],r){
    return Math.abs((a.x+b.x)/2-r.x)<=r.w+Math.abs(a.x-b.x)/2&&
      Math.abs((a.y+b.y)/2-r.y)<=r.h+Math.abs(a.y-b.y)/2&&
      Math.abs(side(a,b,r))<=r.w*Math.abs(a.y-b.y)+r.h*Math.abs(a.x-b.x)
  }
  const routes=[],segments=[]
  let crossings=0,overlaps=0
  for(const [f,a,b] of pairs){
    const twins=pairs.filter(([,x,y])=>(x===a&&y===b)||(x===b&&y===a))
    const offset=twins.findIndex(([edge])=>edge===f)-(twins.length-1)/2
    let best
    for(const lane of local(a.node)||local(b.node)?[0]:[0,10,-10,19,-19,30,-30]){
      const m=mix(a,b,.5),d=dist(a,b)
      m.x+=lane*(a.y-b.y)/d
      m.y+=lane*(b.x-a.x)/d
      if(m.x<7||m.x>181||m.y<5||m.y>185)continue
      const shared=ports.get(f)
      if(shared&&twins.length>1)m.x+=offset*12
      const aim=twins.length>1?m:(shared||m)
      const u=local(a.node)?shared:port(a,aim)
      const v=local(b.node)?shared:port(b,aim)
      if(!lane&&twins.length===1)Object.assign(m,mix(u,v,.5))
      if(dist(u,m)<7||dist(v,m)<7||d<14)continue
      const edges=[[u,m],[m,v]],label={...m,w:4.2,h:2.4}
      const cross=edges.reduce((n,e)=>n+segments.filter(s=>touches(e,s)).length,0)
      const conflict=boxes.filter(r=>hits(label,r)).length+
        segments.filter(s=>clips(s,label)).length+
        edges.reduce((n,e)=>n+boxes.filter(r=>r.owner!==a&&r.owner!==b&&clips(e,r)).length,0)
      const score=cross+conflict
      if(!best||score<best.score)best={score,cross,conflict,edges,label,u,m,v}
      if(!score)break
    }
    if(!best)return {...fail('Insufficient arrow or label clearance: '+f.id),...stats}
    crossings+=best.cross
    overlaps+=best.conflict
    segments.push(...best.edges)
    boxes.push(best.label)
    routes.push({flow:f,source:a.node.id,target:b.node.id,code:'F'+(flows.indexOf(f)+1),...best})
  }
  const references={
    nodes:nodes.map(({id,label,kind},i)=>({code:'N'+(i+1),id,label,kind})),
    flows:flows.map(({id,term,source,target},i)=>({code:'F'+(i+1),id,term,source,target}))
  }
  const ok=!crossings&&!overlaps&&routes.length===flows.length
  return {...stats,ok,reason:ok?'':crossings+' intersections, '+overlaps+' conflicts',crossings,overlaps,shapes,routes,legend,separate,references}
}

export function ringSvg(plan){
  if(!plan.ok)throw Error(plan.reason)
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 277 190')
  const add=(tag,attrs,text)=>{
    const el=document.createElementNS(svg.namespaceURI,tag)
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v)
    if(text!==undefined)el.textContent=text
    svg.append(el)
    return el
  }
  const label=(x,y,s,anchor='middle')=>add('text',{x,y,'text-anchor':anchor,'font-size':3.25,'font-family':'Arial',fill:'#102d42'},s)
  const pen={stroke:'#184666','stroke-width':.3,fill:'none'}
  for(const {x,y,w,node,code,copy} of plan.shapes){
    const attrs={...pen,'data-ref':node.id,'data-kind':node.kind,'data-copy':String(copy)}
    if(node.kind==='store')add('path',{...attrs,d:'M'+(x-w)+' '+(y-5)+'h'+2*w+'M'+(x-w)+' '+(y+5)+'h'+2*w})
    else if(node.kind==='entity')add('rect',{...attrs,x:x-w,y:y-5,width:2*w,height:10})
    else add('ellipse',{...attrs,cx:x,cy:y,rx:7,ry:5})
    if(copy)add('path',{...pen,d:'M'+(x+w-3)+' '+(y-5)+'l3 2.5'})
    label(x,y+1.2,code).setAttribute('font-weight','bold')
  }
  for(const {flow,u,m,v,code} of plan.routes){
    const angle=Math.atan2(v.y-m.y,v.x-m.x)*180/Math.PI
    add('polyline',{...pen,points:[u,m,v].map(p=>p.x+','+p.y).join(' '),'data-flow':flow.id})
    add('path',{d:'M0 0l-1.8 -.8v1.6Z',fill:pen.stroke,transform:'translate('+v.x+' '+v.y+') rotate('+angle+')'})
    const half=code.length>3?4.1:3.4
    add('rect',{x:m.x-half,y:m.y-2.1,width:2*half,height:4.2,fill:'white'})
    label(m.x,m.y+1.1,code)
  }
  add('path',{d:'M188 3V186',stroke:'#c3d4de','stroke-width':.3})
  const title=label(190,7,'DFDForge / A4','start')
  title.setAttribute('font-weight','bold')
  title.setAttribute('font-size',4.5)
  label(190,13,plan.separate?'Requires separate references.json':'N = ID / label     F = ID / term','start')
  label(190,19,plan.copies?'Diagonal = visual copy':'Shared symbols / 0 copies','start')
  if(!plan.separate){
    const columns=Math.ceil(plan.legend.length/34)
    const rows=Math.ceil(plan.legend.length/columns)
    const pitch=Math.min(6.6,158/Math.max(1,rows-1))
    plan.legend.forEach((s,i)=>{
      const x=190+Math.floor(i/rows)*43
      const line=label(x,26+(i%rows)*pitch,s,'start')
      if(i<plan.canonical)line.setAttribute('font-weight','bold')
      line.dataset.right=String(columns===2&&i<rows?231:276)
    })
  }
  return svg
}
