const byId=(a,b)=>a.id<b.id?-1:a.id>b.id?1:0
const overlap=(a,b,c,d)=>Math.min(b,d)>Math.max(a,c)
const intersects=(a,b)=>overlap(a.x,a.x+a.w,b.x,b.x+b.w)&&overlap(a.y,a.y+a.h,b.y,b.y+b.h)

export function measure({nodes,routes}){
  const labels=routes.map(r=>r.labelBox)
  const boxes=[...nodes,...labels]
  const metrics={boxHits:0,nodeHits:0,labelHits:0,shared:0,crossings:0,length:0}
  for(let i=0;i<boxes.length;i++) for(let j=0;j<i;j++)
    if(intersects(boxes[i],boxes[j])) metrics.boxHits++
  const segments=[], pairs=new Set()
  for(const r of routes) for(let i=1;i<r.points.length;i++){
    const [a,b]=r.points[i-1], [c,d]=r.points[i]
    if(a!==c&&b!==d) throw Error('Expected orthogonal segments')
    const x=Math.min(a,c), y=Math.min(b,d), w=Math.abs(c-a), h=Math.abs(d-b)
    metrics.length+=w+h
    const stroke={x:x-1,y:y-1,w:w+2,h:h+2}
    for(const n of nodes) if((n.instance??n.id)!==(r.fromInstance??r.source)&&(n.instance??n.id)!==(r.toInstance??r.target)&&intersects(stroke,n)) metrics.nodeHits++
    for(const label of labels) if(intersects(stroke,label)) metrics.labelHits++
    for(const s of segments){
      if(s.id===r.id) continue
      if(w&&s.w){
        if(y===s.y&&overlap(x,x+w,s.x,s.x+s.w)) metrics.shared++
      } else if(h&&s.h){
        if(x===s.x&&overlap(y,y+h,s.y,s.y+s.h)) metrics.shared++
      } else {
        const v=w?s:{x,y,h}, u=w?{x,y,w}:s
        if(v.x>u.x&&v.x<u.x+u.w&&u.y>v.y&&u.y<v.y+v.h) {
          metrics.crossings++
          pairs.add(JSON.stringify([s.id,r.id].sort()))
        }
      }
    }
    segments.push({x,y,w,h,id:r.id})
  }
  return {...metrics,crossingPairs:pairs.size}
}

function draw(order,edges,adj){
  let y=12
  const ports=new Map()
  const nodes=order.map(n=>{
    const h=Math.max(56,36+adj.get(n.id).length*32)
    const box={...n,x:12,y,w:200,h}
    ports.set(n.id,y+52)
    y+=h+16
    return box
  })
  function port(id){
    const value=ports.get(id)
    ports.set(id,value+32)
    return value
  }
  const routes=edges.map((e,i)=>{
    const a=port(e.source),b=port(e.target),x=404+i*12
    return {...e,points:[[212,a],[x,a],[x,b],[212,b]],labelBox:{x:224,y:a-24,w:168,h:20}}
  })
  const result={nodes,routes,width:424+12*edges.length,height:y}
  return {...result,metrics:measure(result)}
}

export function legacy(graph,baseline=false){
  const nodes=[...graph.nodes].sort(byId), edges=[...graph.flows].sort(byId)
  const adj=new Map(nodes.map(n=>[n.id,[]]))
  if(adj.size!==nodes.length||new Set(edges.map(e=>e.id)).size!==edges.length) throw Error('Duplicate ID')
  for(const {source:a,target:b} of edges){
    if(a===b||!adj.has(a)||!adj.has(b)) throw Error('Invalid endpoints')
    adj.get(a).push(b)
    adj.get(b).push(a)
  }
  const base=draw(nodes,edges,adj)
  if(baseline) return base
  const anchor=new Map(nodes.map(n=>[n.id,adj.get(n.id).reduce((best,id)=>
    adj.get(id).length>adj.get(best).length?id:best,n.id)]))
  const sorted=nodes.sort((a,b)=>byId({id:anchor.get(a.id)},{id:anchor.get(b.id)})||byId(a,b))
  const rank=new Map(sorted.map((n,i)=>[n.id,i]))
  const span=e=>Math.abs(rank.get(e.source)-rank.get(e.target))
  const candidate=draw(sorted,edges.sort((a,b)=>span(a)-span(b)||byId(a,b)),adj)
  return candidate.metrics.crossings<base.metrics.crossings?candidate:base
}

// Color each component independently. The larger class occupies the spine.
function partition(nodes,adj){
  const seen=new Map(), core=[], hubs=[]
  for(const start of nodes){
    if(seen.has(start.id)) continue
    const sets=[[],[]], queue=[start.id]
    seen.set(start.id,0)
    for(const id of queue){
      const side=seen.get(id)
      sets[side].push(id)
      for(const peer of adj.get(id)){
        if(seen.get(peer)===side) return null
        if(seen.has(peer)) continue
        seen.set(peer,1-side)
        queue.push(peer)
      }
    }
    if(sets[0].length<sets[1].length) sets.reverse()
    core.push(...sets[0])
    hubs.push(...sets[1])
  }
  return {core,hubs}
}

// Count inversions between hub pairs. On opposite sides their edges cannot cross.
function splitHubs(hubs,core,adj){
  const rank=new Map(core.map((id,i)=>[id,i]))
  const positions=hubs.map(id=>adj.get(id).map(x=>rank.get(x)))
  const mean=positions.map(a=>a.reduce((s,x)=>s+x,0)/a.length)
  const order=hubs.map((_,i)=>i).sort((i,j)=>mean[i]-mean[j]||i-j)
  const weights=positions.map((a,i)=>positions.map((b,j)=>{
    if(i===j)return 0
    let count=0
    for(const x of a) for(const y of b) if(x>y) count++
    return count
  }))
  let best=Infinity, groups
  const limit=hubs.length<=10?2**Math.max(0,hubs.length-1):1
  for(let mask=0;mask<limit;mask++){
    const sides=[[],[]], loads=[0,0]
    let score=0
    for(const i of order){
      const cost=sides.map(side=>side.reduce((sum,j)=>sum+weights[j][i],0))
      const side=limit>1?(mask>>i)&1:Number(cost[0]>cost[1]||(cost[0]===cost[1]&&loads[0]>loads[1]))
      sides[side].push(i)
      loads[side]+=positions[i].length
      score+=cost[side]
    }
    const value=score+Math.abs(loads[0]-loads[1])/(1+loads[0]+loads[1])
    if(value<best){
      best=value
      groups=sides.map(side=>side.map(i=>hubs[i]))
    }
  }
  return groups
}

export function layered(graph,grouped=true){
  const nodes=[...graph.nodes].sort(byId), edges=[...graph.flows].sort(byId)
  const adj=new Map(nodes.map(n=>[n.id,[]]))
  const lookup=new Map(nodes.map(n=>[n.id,n]))
  for(const e of edges){
    adj.get(e.source).push(e.target)
    adj.get(e.target).push(e.source)
  }
  const parts=partition(nodes,adj)
  if(!parts) return null
  const {core,hubs}=parts
  const signature=new Map(core.map(id=>[id,JSON.stringify([...adj.get(id)].sort())]))
  core.sort((a,b)=>byId({id:grouped?signature.get(a):a},{id:grouped?signature.get(b):b})||byId({id:a},{id:b}))
  const sides=splitHubs(hubs,core,adj)
  const sideOf=new Map(sides.flatMap((list,i)=>list.map(id=>[id,i])))
  const portOrder=new Map(sides.flatMap(list=>list.map((id,i)=>[id,i])))
  const rows=new Map(core.map(id=>[id,[[],[]]]))
  const outer=new Map(hubs.map(id=>[id,[]]))
  for(const edge of edges){
    const forward=rows.has(edge.source)
    const hub=forward?edge.target:edge.source
    rows.get(forward?edge.source:edge.target)[sideOf.get(hub)].push({edge,hub,forward})
  }
  const boxes=[],routes=[]
  let height=16
  for(const id of core){
    const lists=rows.get(id)
    const h=32*Math.max(1,...lists.map(a=>a.length))+24
    boxes.push({...lookup.get(id),x:0,y:height,w:200,h})
    for(const list of lists){
      list.sort((a,b)=>portOrder.get(a.hub)-portOrder.get(b.hub)||byId(a.edge,b.edge))
      list.forEach((entry,i)=>{
        entry.inner=height+32+i*32
        outer.get(entry.hub).push(entry)
      })
    }
    height+=h+16
  }
  const lanes=[[],[]], sideBoxes=[[],[]]
  sides.forEach((list,i)=>{
    let y=20
    for(const id of list){
      const entries=outer.get(id)
      const h=48+entries.length*16
      sideBoxes[i].push({...lookup.get(id),x:0,y,w:200,h})
      entries.forEach((entry,k)=>{
        entry.outer=y+48+16*k
        lanes[i].push(entry)
      })
      y+=h+16
    }
    height=Math.max(height,y)
  })
  const span=lanes.map(a=>a.length?420+8*a.length:0)
  const center=16+span[0]
  for(const box of boxes) box.x=center
  lanes.forEach((list,i)=>{
    const sign=i?1:-1, start=center+(i?200:0), end=start+sign*(span[i]-200)
    for(const box of sideBoxes[i]){
      box.x=end-(i?0:200)
      boxes.push(box)
    }
    // Upward bends from top to bottom, downward bends in reverse order.
    const key=e=>e.inner>e.outer?e.inner:-e.inner
    list.sort((a,b)=>key(a)-key(b))
    list.forEach(({edge,inner,outer,forward},k)=>{
      const bend=start+sign*(196+8*k)
      const points=[[start,inner],[bend,inner],[bend,outer],[end,outer]]
      routes.push({...edge,points:forward?points:points.reverse(),
        labelBox:{x:start+(i?12:-180),y:inner-24,w:168,h:20}})
    })
  })
  const result={nodes:boxes,routes,width:232+span[0]+span[1],height}
  return {...result,metrics:measure(result)}
}

export function layout(graph,baseline=false){
  const original=legacy(graph,baseline)
  if(baseline) return original
  const candidates=[original,layered(graph,false),layered(graph,true)].filter(g=>g&&
    !['boxHits','nodeHits','labelHits','shared'].some(key=>g.metrics[key]))
  return candidates.sort((a,b)=>a.metrics.crossings-b.metrics.crossings||
    a.metrics.length-b.metrics.length||a.width*a.height-b.width*b.height)[0]??original
}

// A visual occurrence never replaces an IR identifier.
export function eventCells(graph,channels=null){
  const fallback=reason=>({...layout(graph),fallback:reason,copies:0})
  const sorted=[...graph.nodes].sort(byId)
  const index=new Map(sorted.map(n=>[n.id,n]))
  if(sorted.some(n=>!['event','entity','store'].includes(n.kind)))return fallback('node kind')
  if(sorted.some(n=>n.id.length>36))return fallback('long ID')
  const cells=new Map(sorted.filter(n=>n.kind==='event').map(n=>[n.id,new Map()]))
  const count=new Map(), serial=new Map()
  for(const edge of [...graph.flows].sort(byId)){
    const a=cells.has(edge.source), b=cells.has(edge.target)
    if(a===b)return fallback('nonlocal link')
    const peers=cells.get(a?edge.source:edge.target)
    const peer=a?edge.target:edge.source
    if(!index.has(peer))throw Error('Missing peer')
    if(!peers.has(peer)){
      peers.set(peer,[])
      count.set(peer,(count.get(peer)??0)+1)
    }
    peers.get(peer).push(edge)
  }
  for(const n of sorted) if(!cells.has(n.id)&&!count.has(n.id)) cells.set(n.id,new Map())
  const nodes=[],routes=[],blocks=[]
  const w=Math.max(208,Math.max(0,...sorted.map(n=>n.id.length))*8+32)
  const gap=192, cellWidth=3*w+2*gap+48
  const columns=channels?1:Math.max(1,Math.ceil(Math.sqrt(cells.size/3)))
  let y=56, rowHeight=0, i=0
  function occurrence(id,x,top,h){
    const total=count.get(id)??1
    const ordinal=(serial.get(id)??0)+1
    serial.set(id,ordinal)
    const node={...index.get(id),x,y:top,w,h,ordinal,total,instance:id+'@'+ordinal}
    nodes.push(node)
    return node
  }
  for(const [id,peers] of channels?channels.order.map(id=>[id,cells.get(id)]):cells){
    const col=i++%columns
    if(col===0&&i>1){y+=rowHeight;rowHeight=0}
    const left=col*cellWidth+24, mid=left+w+gap
    const sides=[[],[]], heights=[0,0]
    for(const [peer,edges] of peers){
      const s=edges[0].source===id?1:0
      const h=64+(edges.length-1)*32
      sides[s].push({peer,edges,h})
      heights[s]+=h+12
    }
    const height=Math.max(76,...heights)-12
    const extra=(channels?.ports.get(id)?.length??0)*32
    const center=occurrence(id,mid,y+12,height+extra)
    if(extra) channels.ports.get(id).forEach((edge,k)=>{
      const point=[mid+w,y+12+height+26+32*k]
      channels.endpoints.get(edge.id)[edge.source===id?0:1]=point
    })
    rowHeight=Math.max(rowHeight,height+extra+36)
    blocks.push({id,x:left-12,y,w:cellWidth-24,h:height+extra+24})
    sides.forEach((entries,s)=>{
      let top=y+12+(height+12-heights[s])/2
      for(const {peer,edges,h} of entries){
        const other=occurrence(peer,s?mid+w+gap:left,top,h)
        const start=s?mid+w:mid,end=s?other.x:other.x+w
        edges.forEach((edge,k)=>{
          const dy=top+36+k*32, forward=edge.source===id
          const points=[[start,dy],[end,dy]]
          routes.push({...edge,points:forward?points:points.reverse(),
            fromInstance:forward?center.instance:other.instance,
            toInstance:forward?other.instance:center.instance,
            labelBox:{x:Math.min(start,end)+12,y:dy-24,w:168,h:20}})
        })
        top+=h+12
      }
    })
  }
  const result={nodes,routes,blocks,width:columns*cellWidth,height:y+rowHeight+8,copies:nodes.length-sorted.length}
  return {...result,metrics:measure(result)}
}

export function hybrid(graph){
  const process=n=>n.kind==='step'||n.kind==='event'
  const ids=new Set(graph.nodes.filter(process).map(n=>n.id))
  const local=[],direct=[]
  const ports=new Map([...ids].map(id=>[id,[]]))
  const endpoints=new Map()
  const fallback=reason=>({...layout(graph),fallback:reason,copies:0})
  for(const edge of [...graph.flows].sort(byId)){
    if(ids.has(edge.source)&&ids.has(edge.target)){
      direct.push(edge)
      ports.get(edge.source).push(edge)
      ports.get(edge.target).push(edge)
      endpoints.set(edge.id,[])
    }else local.push(edge)
  }
  const normalized=graph.nodes.map(n=>process(n)?{...n,kind:'event'}:n)
  const ordered=[...ids].sort().sort((a,b)=>ports.get(a).length-ports.get(b).length)
  const order=[],seen=new Set()
  const peer=(edge,id)=>edge.source===id?edge.target:edge.source
  for(const root of ordered){
    const queue=[root]
    for(const id of queue){
      if(seen.has(id)) continue
      seen.add(id)
      order.push(id)
      for(const edge of ports.get(id))queue.push(peer(edge,id))
    }
  }
  const linked=new Set(local.flatMap(e=>[e.source,e.target]))
  for(const n of [...graph.nodes].sort(byId))if(!ids.has(n.id)&&!linked.has(n.id))order.push(n.id)
  const rank=new Map(order.map((id,i)=>[id,i]))
  for(const [id,list] of ports)list.sort((a,b)=>rank.get(peer(a,id))-rank.get(peer(b,id))||
    (rank.get(id)<rank.get(peer(a,id))?byId(a,b):byId(b,a)))
  const candidate=eventCells({nodes:normalized,flows:local},direct.length?{ports,endpoints,order}:null)
  if(candidate.fallback)return fallback(candidate.fallback)
  const original=new Map(graph.nodes.map(n=>[n.id,n.kind]))
  for(const n of candidate.nodes)n.kind=original.get(n.id)
  if(!direct.length)return candidate
  const distance=e=>Math.abs(rank.get(e.source)-rank.get(e.target))
  direct.sort((a,b)=>distance(a)-distance(b)||byId(a,b)).forEach((edge,i)=>{
    const [from,to]=endpoints.get(edge.id), lane=candidate.width+12*i
    candidate.routes.push({...edge,fromInstance:edge.source+'@1',toInstance:edge.target+'@1',
      points:[from,[lane,from[1]],[lane,to[1]],to],
      labelBox:{x:from[0]+12,y:from[1]-24,w:168,h:20}})
  })
  candidate.width+=direct.length*12+8
  candidate.metrics=measure(candidate)
  if(['boxHits','shared','nodeHits','labelHits'].some(key=>candidate.metrics[key]))return fallback('geometry')
  if(candidate.metrics.crossings){
    const canonical=layout(graph)
    if(canonical.metrics.crossings<candidate.metrics.crossings)return {...canonical,fallback:'crossings',copies:0}
  }
  return candidate
}
