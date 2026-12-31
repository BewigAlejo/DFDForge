// Physical units in millimetres. Never mutate or merge canonical nodes or flows.
export function ringPlan(graph,separate=false){
  if(!separate&&graph.nodes.length+graph.flows.length>68)
    return {ok:false,reason:'Legend exceeds 68 rows at 9 pt'}
  if(graph.nodes.length>300||graph.flows.length>500)
    return {ok:false,reason:'Preview limit exceeded'}
  let best
  for(const angle of [0,.15,-.15,.35,-.35,.55,.8,1.1]){
    const candidate=ringCandidate(graph,angle,separate)
    if(candidate.ok)return candidate
    if(candidate.symbolPairs&&(!best||best.symbolPairs>candidate.symbolPairs))best=candidate
    if(!best||candidate.routes&&(!best.routes||candidate.crossings+candidate.overlaps<best.crossings+best.overlaps))best=candidate
  }
  return best
}
function ringCandidate({nodes,flows},rotation,separate){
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
  const degree=id=>incident.get(id).filter(x=>remaining.has(x)).length
  while(remaining.size){
    const last=order.at(-1)
    const score=id=>100*(incident.get(id).includes(last)?1:0)+degree(id)
    const id=[...remaining].sort((a,b)=>score(b)-score(a))[0]
    order.push(id)
    remaining.delete(id)
  }
  const shapes=[],pairs=[],seen=new Set(),positions=new Map()
  const legend=nodes.map((n,i)=>'N'+(i+1)+'   '+n.id+' / '+n.label)
  const add=(node,angle,r)=>{
    const s={node,x:94+r*Math.cos(angle),y:95+r*Math.sin(angle),
      code:'N'+(nodes.indexOf(node)+1),copy:seen.has(node.id)}
    shapes.push(s)
    seen.add(node.id)
    return s
  }
  const step=2*Math.PI/order.length
  order.forEach((id,i)=>{
    const angle=i*step-Math.PI/2+rotation
    const p=add(by.get(id),angle,57)
    positions.set(id,p)
    for(const kind of ['entity','store']){
      const links=flows.filter(f=>(f.source===id&&by.get(f.target).kind===kind)||
        (f.target===id&&by.get(f.source).kind===kind))
      links.forEach((f,j)=>{
        const offset=(j-(links.length-1)/2)*Math.min(kind==='store' ? .72 : .32,step*.9/links.length)
        const q=add(by.get(f.source===id?f.target:f.source),angle+offset,kind==='store'?29:86)
        pairs.push(f.source===id?[f,p,q]:[f,q,p])
      })
    }
  })
  if(seen.size!==nodes.length)return fail('Isolated external symbol')
  for(const f of flows){
    legend.push('F'+(flows.indexOf(f)+1)+'   '+f.id+' / '+f.term)
    if(positions.has(f.source)&&positions.has(f.target))
      pairs.push([f,positions.get(f.source),positions.get(f.target)])
  }
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t})
  function port(a,b){
    const dx=(b.x-a.x)/7,dy=(b.y-a.y)/5
    if(a.node.kind==='store'&&Math.abs(dx)>Math.abs(dy))
      return {x:a.x+Math.sign(dx)*7,y:a.y}
    return mix(a,b,1/(local(a.node)?Math.max(Math.abs(dx),Math.abs(dy)):Math.hypot(dx,dy)))
  }
  const boxes=shapes.map(s=>({...s,w:7.3,h:5.3,owner:s}))
  const hits=(a,b)=>Math.abs(a.x-b.x)<a.w+b.w&&Math.abs(a.y-b.y)<a.h+b.h
  const symbolPairs=boxes.reduce((n,b,i)=>n+boxes.slice(0,i).filter(a=>hits(a,b)).length,0)
  // A rejected drawing has no printable routes. Count straight centre-line
  // crossings separately as a diagnostic, without treating them as routed ink.
  if(symbolPairs){
    let chords=0
    for(let i=0;i<pairs.length;i++){
      const [,a,b]=pairs[i]
      for(const [,c,d] of pairs.slice(0,i)){
        if(a===c||a===d||b===c||b===d)continue
        const side=(u,v,w)=>(v.x-u.x)*(w.y-u.y)-(v.y-u.y)*(w.x-u.x)
        if(side(a,b,c)*side(a,b,d)<-1e-7&&side(c,d,a)*side(c,d,b)<-1e-7)chords++
      }
    }
    return {...fail('Symbol overlap: '+symbolPairs+' pairs'),symbolPairs,chords,attempted:pairs.length}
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
    let best
    for(const lane of local(a.node)||local(b.node)?[0]:[0,10,-10,19,-19,30,-30]){
      const m=mix(a,b,.5),d=dist(a,b)
      m.x+=lane*(a.y-b.y)/d
      m.y+=lane*(b.x-a.x)/d
      if(m.x<7||m.x>181||m.y<5||m.y>185)continue
      const u=port(a,m),v=port(b,m)
      if(!lane)Object.assign(m,mix(u,v,.5))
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
    if(!best)return fail('Insufficient arrow or label clearance: '+f.id)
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
  return {ok,reason:ok?'':crossings+' intersections, '+overlaps+' conflicts',crossings,overlaps,shapes,routes,legend,separate,references}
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
  for(const {x,y,node,code,copy} of plan.shapes){
    const attrs={...pen,'data-ref':node.id}
    if(node.kind==='store')add('path',{...attrs,d:'M'+(x-7)+' '+(y-5)+'h14m-14 10h14'})
    else if(node.kind==='entity')add('rect',{...attrs,x:x-7,y:y-5,width:14,height:10})
    else add('ellipse',{...attrs,cx:x,cy:y,rx:7,ry:5})
    if(copy)add('path',{...pen,d:'M'+(x+4)+' '+(y-5)+'l3 2.5'})
    label(x,y+1.1,code)
  }
  for(const {flow,u,m,v,code} of plan.routes){
    const angle=Math.atan2(v.y-m.y,v.x-m.x)*180/Math.PI
    add('polyline',{...pen,points:[u,m,v].map(p=>p.x+','+p.y).join(' '),'data-flow':flow.id})
    add('path',{d:'M0 0l-1.8 -.8v1.6Z',fill:pen.stroke,transform:'translate('+v.x+' '+v.y+') rotate('+angle+')'})
    const half=code.length>3?4.1:3.4
    add('rect',{x:m.x-half,y:m.y-2.1,width:2*half,height:4.2,fill:'white'})
    label(m.x,m.y+1.1,code)
  }
  label(190,7,'DFDForge / A4','start')
  label(190,13,plan.separate?'Requires separate references.json':'N = ID / label     F = ID / term','start')
  label(190,19,'Diagonal = visual copy','start')
  if(!plan.separate){
    const columns=Math.ceil(plan.legend.length/34)
    const rows=Math.ceil(plan.legend.length/columns)
    plan.legend.forEach((s,i)=>{
      const x=190+Math.floor(i/rows)*43
      const line=label(x,26+(i%rows)*4.8,s,'start')
      line.dataset.right=String(columns===2&&i<rows?231:276)
    })
  }
  return svg
}
