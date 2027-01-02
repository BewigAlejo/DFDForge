// Named projections use millimetres in the printable 277 × 190 area.
function radialRoute(shapes,edges,wrap,manual=false,scale=1,indexed=false,free=false){
  const hit=(a,b)=>Math.abs(a.x-b.x)<a.w+b.w+.45&&Math.abs(a.y-b.y)<a.h+b.h+.45
  const outside=s=>s.x-s.w<1||s.x+s.w>277*scale-1||s.y-s.h<15||s.y+s.h>190*scale-7
  const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)
  function clips({u,v},s){
    const w=s.w+.5,h=s.h+.5
    return Math.min(u.x,v.x)<=s.x+w&&Math.max(u.x,v.x)>=s.x-w&&
      Math.min(u.y,v.y)<=s.y+h&&Math.max(u.y,v.y)>=s.y-h&&
      Math.abs(cross(u,v,s))<=w*Math.abs(v.y-u.y)+h*Math.abs(v.x-u.x)
  }
  const conflicts=[]
  function fail(reason){conflicts.push(reason);return !manual}
  for(let i=0;i<shapes.length;i++){
    const s=shapes[i]
    if((outside(s)||shapes.slice(0,i).some(t=>hit(s,t)))&&fail('símbolos'))return
  }
  const records=[]
  for(const {f,a,b,u:givenStart,v:givenEnd} of edges){
    const links=edges.filter(e=>(e.a===a&&e.b===b)||(e.a===b&&e.b===a))
    const sign=links[0].a===a?1:-1
    const offset=sign*(links.findIndex(e=>e.f===f)-(links.length-1)/2)*Math.min(9,Math.min(a.h,b.h)*(indexed?1:1.22)/(links.length-1||1))
    const length=Math.hypot(b.x-a.x,b.y-a.y)||1
    const dx=(b.x-a.x)/length,dy=(b.y-a.y)/length
    function port(s,k){
      const process=!['store','entity'].includes(s.n.kind)
      let shift=offset
      if(process){
        const siblings=edges.filter(e=>e.a===s||e.b===s)
        const toward=e=>e.a===s?e.b:e.a
        const angle=e=>Math.atan2(toward(e).y-s.y,toward(e).x-s.x)
        const delta=e=>angle(e)-Math.atan2(dy*k,dx*k)
        const cluster=siblings.filter(e=>Math.cos(delta(e))>.45)
        if(cluster.length>links.length){
          cluster.sort((e,g)=>Math.sin(delta(e))-Math.sin(delta(g))||k*sign*(links.indexOf(e)-links.indexOf(g)))
          const i=cluster.findIndex(e=>e.f===f)
          shift=k*(i-(cluster.length-1)/2)*Math.min(6,1.4*s.h/(cluster.length-1))
        }
      }
      const x=-dy*shift,y=dx*shift
      const ux=dx*k,uy=dy*k
      let t
      if(['store','entity'].includes(s.n.kind)){
        t=Math.min(ux?(s.w-Math.sign(ux)*x)/Math.abs(ux):Infinity,uy?(s.h-Math.sign(uy)*y)/Math.abs(uy):Infinity)
      }else{
        const A=(ux/s.w)**2+(uy/s.h)**2,B=x*ux/s.w**2+y*uy/s.h**2
        t=A?(-B+Math.sqrt(Math.max(0,B*B+A*(1-(x/s.w)**2-(y/s.h)**2))))/A:0
      }
      return {x:s.x+x+ux*t,y:s.y+y+uy*t}
    }
    const u=givenStart??port(a,1),v=givenEnd??port(b,-1),r={f,u,v,a,b}
    if(((v.x-u.x)*dx+(v.y-u.y)*dy<7||shapes.some(s=>s!==a&&s!==b&&clips(r,s)))&&fail('trayecto'))return
    for(const q of records){
      if((cross(u,v,q.u)*cross(u,v,q.v)<=0&&cross(q.u,q.v,u)*cross(q.u,q.v,v)<=0||
        [u,v].some(p=>[q.u,q.v].some(z=>Math.hypot(z.x-p.x,z.y-p.y)<1.6)))&&fail('cruce'))return
    }
    records.push(r)
  }
  const options=[]
  for(const r of records){
    const {u,v,f}=r,boxes=[]
    for(const width of [36,21,15,48]){
      if(edges.length>50&&boxes.length>10)break
      const block=wrap(f.label||f.id,width,3.25,false)
      if(block.lines.length>3)continue
      for(const t of [.5,.32,.68,.22,.78,.41,.59]){
        if(edges.length>50&&boxes.length>10)break
        for(const [i,j] of [[0,0],[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]]){
        const box={...block,x:u.x+(v.x-u.x)*t+i*(block.w-1),y:u.y+(v.y-u.y)*t+j*(block.h-1)}
        if((!free&&outside(box))||shapes.some(s=>hit(s,box))||[u,v].some(p=>hit(box,{...p,w:2.6,h:2.6})))continue
        if(!records.some(q=>q!==r&&clips(q,box)))boxes.push(box)
        }
      }
    }
    if(!boxes.length&&fail('rótulo'))return
    options.push({r,boxes})
  }
  options.sort((a,b)=>a.boxes.length-b.boxes.length)
  const used=[]
  let budget=300
  function assign(i){
    if(i===options.length)return true
    if(--budget<0)return false
    const {r,boxes}=options[i]
    for(const box of boxes){
      if(budget<=0)return false
      if(used.some(b=>hit(b,box)))continue
      used.push(box)
      r.label=box
      if(assign(i+1))return true
      used.pop()
    }
    return false
  }
  if(!assign(0)){
    if(fail('rótulos'))return
    for(const {r,boxes} of options)r.label=boxes[0]??{...wrap(r.f.label||r.f.id,28,3.25,false),x:(r.u.x+r.v.x)/2,y:(r.u.y+r.v.y)/2}
  }
  return {records,issues:[...new Set(conflicts)]}
}

function circularPlan(graph,numbers,wrap,scale=1,indexed=false){
  const {nodes,flows}=graph
  const outer=n=>['store','entity'].includes(n.kind)
  const core=nodes.filter(n=>!outer(n)),ends=nodes.filter(outer)
  const count=core.length
  if(count<2||count>7||flows.length>30||!ends.some(n=>n.kind==='entity')||!ends.some(n=>n.kind==='store'))return
  const peers=new Map(ends.map(n=>[n.id,new Set(flows.filter(f=>f.source===n.id||f.target===n.id).map(f=>f.source===n.id?f.target:f.source))]))
  const orders=[]
  function permute(order,left){
    if(!left.length){
      const cost=Array.from(peers.values()).reduce((sum,set)=>sum+order.filter((n,i)=>set.has(n.id)&&!set.has(order[(i+1)%count].id)).length,0)
      orders.push({order,cost})
    }else for(const n of left)permute([...order,n],left.filter(v=>v!==n))
  }
  permute([core[0]],core.slice(1))
  orders.sort((a,b)=>a.cost-b.cost)
  const captions=new Map(nodes.map(n=>{
    const name=(numbers[n.id]?numbers[n.id]+' ':'')+n.label
    const choices=[16,20,24,28,32].map(w=>wrap(name,w,3.25,true))
    choices.sort((a,b)=>Math.hypot(a.w,a.h)-Math.hypot(b.w,b.h))
    return [n.id,choices[0]]
  }))
  const layouts=[]
  for(const {order} of orders.slice(0,8))for(let start=0;start<count;start++){
    const seq=order.slice(start).concat(order.slice(0,start))
    for(const span of [count,3,2,1]){
      if(span>count)continue
      const clusters=ends.flatMap(n=>{
        const ids=seq.map((p,i)=>peers.get(n.id).has(p.id)?i:-1).filter(i=>i>=0)
        const parts=[]
        for(const i of ids){
          if(!parts.length||i-parts.at(-1)[0]>=span)parts.push([])
          parts.at(-1).push(i)
        }
        return parts.map((indices,j)=>({n,indices,copy:j>0}))
      })
      if(clusters.length>=ends.length)layouts.push({seq,clusters})
    }
  }
  layouts.sort((a,b)=>a.clusters.length-b.clusters.length)
  const seen=new Set()
  for(const {seq,clusters} of layouts){
    const code=JSON.stringify([seq.map(n=>n.id),clusters.map(c=>c.indices)])
    if(seen.has(code))continue
    seen.add(code)
    const profiles=indexed?[[48,21,75],[52,23,78],[47,19,74],[51,25,76],[46,23,77],[50,22,75]]:[[58,19,110],[60,21,110],[55,16,100],[60,19,105],[62,25,112],[55,20,77],[63,28,94],[54,17,80]]
    for(const [radius,inner,outerR] of profiles){
      for(const phase of [0,30,60,90,15,45,75,105,120,135,150,165]){
        const tau=Math.PI*2
        const angle=i=>phase*Math.PI/180+i*tau/count
        const place=(n,t,r,copy=false)=>{
          const caption=captions.get(n.id)
          const size=Math.max(indexed?6.8:10,Math.hypot(caption.w,caption.h)+.65)
          return {n,x:scale*(138.5+r*Math.cos(t)),y:95*scale+4+scale*r*Math.sin(t),
            w:outer(n)?caption.w+1.5:size,h:outer(n)?Math.max(indexed?4.6:6.5,caption.h+1):size,copy,caption}
        }
        const processes=seq.map((n,i)=>place(n,angle(i),radius))
        const shapes=[...processes]
        const ports=new Map()
        for(const {n,indices,copy} of clusters){
          const t=Math.atan2(indices.reduce((s,i)=>s+Math.sin(angle(i)),0),indices.reduce((s,i)=>s+Math.cos(angle(i)),0))
          const stores=clusters.filter(c=>c.n.kind==='store')
          const idx=stores.findIndex(c=>c.indices===indices)
          let theta=t
          if(idx>=0&&stores.length===2)theta=idx*Math.PI
          if(idx>=0&&stores.length>2){
            const bearings=stores.map(c=>({c,t:Math.atan2(c.indices.reduce((s,i)=>s+Math.sin(angle(i)),0),c.indices.reduce((s,i)=>s+Math.cos(angle(i)),0))})).sort((a,b)=>a.t-b.t)
            const rank=bearings.findIndex(z=>z.c.indices===indices)
            const mean=bearings.reduce((s,z,j)=>s+z.t-j*tau/stores.length,0)/stores.length
            theta=mean+(indexed?.1:0)+rank*tau/stores.length
          }
          if(idx<0&&outerR>85)theta=Math.atan2(Math.sign(Math.sin(t))*Math.min(.64,Math.abs(Math.sin(t))),Math.sign(Math.cos(t))*Math.max(.77,Math.abs(Math.cos(t))))
          const shape=place(n,theta,n.kind==='store'?inner:outerR,copy)
          shapes.push(shape)
          for(const i of indices)ports.set(n.id+'/'+seq[i].id,shape)
        }
        if(shapes.some(s=>s.n.kind==='store'&&Math.hypot(s.w,s.h)>=scale*(radius-inner)))continue
        const end=(a,b)=>ports.get(a+'/'+b)??processes.find(s=>s.n.id===a)
        const edges=flows.map(f=>({f,a:end(f.source,f.target),b:end(f.target,f.source)}))
        if(edges.some(e=>!e.a||!e.b))continue
        const routes=radialRoute(shapes,edges,wrap,false,scale,indexed)
        if(routes)return {ok:true,layout:'concentric',shapes,...routes,appearances:shapes.length,copies:shapes.length-nodes.length,
          minPt:3.25*72/25.4,nodes:nodes.length,flows:flows.length,crossings:0,conflicts:0,radii:[inner,radius,outerR]}
      }
    }
  }
}

// Geometry in physical millimetres. Font measurement is injected by the editor.
export function namedPlan(graph,numbers={},measure,scale=1){
  const {nodes,flows}=graph
  const result={nodes:nodes.length,flows:flows.length,appearances:nodes.length,copies:0}
  const fail=(reason,extra={})=>({...result,ok:false,reason,...extra})
  const ends=new Map(nodes.map(n=>[n.id,n]))
  const role=n=>n.kind==='entity'?0:n.kind==='store'?2:1
  const processes=nodes.filter(n=>role(n)===1)
  if(!processes.length||nodes.some(n=>n.kind==='module'))return fail('VIEW')
  if(ends.size!==nodes.length||new Set(flows.map(f=>f.id)).size!==flows.length||
    flows.some(f=>!ends.has(f.source)||!ends.has(f.target)||f.source===f.target))return fail('ENDPOINT')
  const adjacency=new Map(nodes.map(n=>[n.id,[]]))
  for(const f of flows){
    adjacency.get(f.source).push(f.target)
    adjacency.get(f.target).push(f.source)
  }
  const maxLoad=Math.max(...Array.from(adjacency.values(),v=>v.length))
  result.maxLoad=maxLoad
  const simple=new Set(flows.map(f=>JSON.stringify([f.source,f.target].sort())))
  const bipartite=flows.every(f=>(role(ends.get(f.source))===1)!==(role(ends.get(f.target))===1))
  result.bound=bipartite&&nodes.length>2?Math.max(0,Math.ceil((simple.size+4)/2)-nodes.length):0
  if(processes.length>7||maxLoad>14||flows.length>30)
    return fail('CAPACITY',{processes:processes.length})
  const words=new Map()
  function wrap(text,width,size,bold=false){
    const cache=JSON.stringify([text,width,size,bold])
    if(words.has(cache))return words.get(cache)
    const lines=[]
    let line=''
    for(const token of text.trim().split(/\s+/)){
      const chunk=line?line+' '+token:token
      if(measure(chunk,size,bold)>width&&line){lines.push(line);line=token}
      else line=chunk
    }
    if(line)lines.push(line)
    const w=Math.max(...lines.map(s=>measure(s,size,bold)))
    const block={lines,w:w/2+1.2,h:lines.length*size*.64+.65,size,bold}
    words.set(cache,block)
    return block
  }
  const radial=circularPlan(graph,numbers,wrap,scale,graph.indexed)
  if(radial)return {...radial,scale}
  if(scale>1)return fail('GEOMETRY')
  const point=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t})
  const hit=(a,b)=>Math.abs(a.x-b.x)<a.w+b.w+.7&&Math.abs(a.y-b.y)<a.h+b.h+.7
  const side=(u,v,w)=>(v.x-u.x)*(w.y-u.y)-(v.y-u.y)*(w.x-u.x)
  function intersects([a,b],[c,d]){
    for(const key of ['x','y'])if(Math.max(a[key],b[key])+.01<Math.min(c[key],d[key])||
      Math.max(c[key],d[key])+.01<Math.min(a[key],b[key]))return false
    return side(a,b,c)*side(a,b,d)<=1e-6&&side(c,d,a)*side(c,d,b)<=1e-6
  }
  function clips([a,b],r){
    const w=r.w+.7,h=r.h+.7
    return Math.abs((a.x+b.x)/2-r.x)<=w+Math.abs(a.x-b.x)/2&&
      Math.abs((a.y+b.y)/2-r.y)<=h+Math.abs(a.y-b.y)/2&&
      Math.abs(side(a,b,r))<=w*Math.abs(a.y-b.y)+h*Math.abs(a.x-b.x)
  }
  const within=r=>r.x-r.w>1&&r.x+r.w<276&&r.y-r.h>15&&r.y+r.h<183
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  // In a context diagram the system has no store layer. Balance external
  // roles between the two halves of the outer ellipse by incidence count.
  const context=processes.length===1&&processes[0].kind==='system'
  const lower=new Set()
  if(context){
    const loads=[0,0]
    for(const n of nodes.filter(n=>n.kind==='entity').sort((a,b)=>adjacency.get(b.id).length-adjacency.get(a.id).length)){
      const i=loads[1]<loads[0]?1:0
      if(i)lower.add(n.id)
      loads[i]+=adjacency.get(n.id).length
    }
  }
  function candidate(order,depth,split,round){
    const shapes=[],refs=new Map(),ports=new Map()
    const processX=new Map(order.map((n,i)=>[n.id,(i+.5)*277/order.length]))
    // Upper portions of three ellipses with a common centre below the diagram.
    const arc=(x,r)=>188-r*Math.sqrt(1-depth*((x-138.5)/150)**2)
    const outer=n=>role(n)!==1
    const peers=n=>flows.filter(f=>f.source===n.id||f.target===n.id)
    const other=(n,f)=>f.source===n.id?f.target:f.source
    function add(n,x,y,w,h,caption,copy=false){
      const s={n,x,y,w,h,caption,copy,ports:[]}
      shapes.push(s)
      return s
    }
    for(const n of order){
      const x=processX.get(n.id)
      const w=round?Math.min(25,132/order.length-2):context?102:Math.min(45,132/order.length-2)
      const text=(numbers[n.id]?numbers[n.id]+'  ':'')+n.label
      const block=wrap(text,w*1.49,3.85,true)
      const s=add(n,x,arc(x,92),w,round?w:Math.max(11,block.h*1.54),block)
      refs.set(n.id,s)
    }
    for(const band of [0,2]){
      const entries=[]
      for(const n of nodes.filter(n=>(lower.has(n.id)?2:role(n))===band)){
        const links=peers(n).sort((a,b)=>processX.get(other(n,a))-processX.get(other(n,b)))
        if(!links.length)return fail('ISOLATED')
        const cut=split?.cut
        const batches=split?.id===n.id?[links.slice(0,cut),links.slice(cut)]:[links]
        batches.forEach((links,i)=>entries.push({n,links,copy:i>0,
          anchor:links.reduce((sum,f)=>sum+processX.get(other(n,f)),0)/links.length}))
      }
      entries.sort((a,b)=>a.anchor-b.anchor)
      const weight=e=>Math.pow(e.links.length,.65)
      const total=entries.reduce((s,e)=>s+weight(e),0)
      let start=0
      for(const e of entries){
        const slot=277*weight(e)/total,x=start+slot/2
        start+=slot
        const w=Math.min(slot/2-3,Math.max(26,Math.min(85,e.links.length*13)))
        const block=wrap(e.n.label,2*w-8,3.65,true)
        const shape=add(e.n,x,arc(x,band===0?159:22),w,Math.max(7.6,block.h+1.5),block,e.copy)
        for(const f of e.links)ports.set(f,shape)
      }
    }
    const endpoint=(id,f)=>refs.get(id)??ports.get(f)
    const records=flows.map(f=>({f,a:endpoint(f.source,f),b:endpoint(f.target,f)}))
    for(const r of records){
      if(!r.a||!r.b||r.a===r.b)return fail('ENDPOINT')
      for(const [s,peer] of [[r.a,r.b],[r.b,r.a]]){
        const horizontal=!outer(s.n)&&!outer(peer.n)
        const edge=horizontal?(s.x<peer.x?'right':'left'):(s.y<peer.y?'bottom':'top')
        s.ports.push({r,peer,edge})
      }
    }
    for(const s of shapes){
      for(const edge of ['left','right','top','bottom']){
        const list=s.ports.filter(p=>p.edge===edge)
        const vertical=edge==='top'||edge==='bottom'
        list.sort((a,b)=>vertical?a.peer.x-b.peer.x:a.peer.y-b.peer.y)
        list.forEach(({r},i)=>{
          const t=list.length===1?0:2*i/(list.length-1)-1
          const k=outer(s.n) ? .76 : .68,sign=edge==='left'||edge==='top'?-1:1
          const factor=outer(s.n)?1:Math.sqrt(1-(k*t)**2)
          const p={x:s.x+s.w*(vertical?k*t:sign*factor),y:s.y+s.h*(vertical?sign*factor:k*t)}
          r[s===r.a?'u':'v']=p
        })
      }
    }
    let conflicts=0,crossings=0
    for(const [i,s] of shapes.entries()){
      if(round&&!outer(s.n)&&Math.hypot(s.caption.w,s.caption.h)>s.w-1)conflicts++
      if(!within(s)||s.caption.w>s.w*(outer(s.n)?.98:.88)||s.caption.h>s.h*.9)conflicts++
      conflicts+=shapes.slice(0,i).filter(o=>hit(s,o)).length
    }
    for(const [i,r] of records.entries()){
      r.segment=[r.u,r.v]
      if(distance(r.u,r.v)<9)conflicts++
      for(const s of shapes)if(s!==r.a&&s!==r.b&&clips(r.segment,s))conflicts++
      for(const q of records.slice(0,i)){
        if(intersects(r.segment,q.segment))crossings++
        if(Math.min(...q.segment.flatMap(p=>r.segment.map(v=>distance(p,v))))<1.8)conflicts++
      }
      // An edge must leave the symbol, never pass back through its interior.
      for(const [s,p,q] of [[r.a,r.u,r.v],[r.b,r.v,r.u]]){
        if(!outer(s.n)&&((p.x-s.x)*(q.x-p.x)/s.w**2+(p.y-s.y)*(q.y-p.y)/s.h**2)<=0)conflicts++
      }
    }
    const metrics={...result,crossings,conflicts,appearances:shapes.length,copies:shapes.length-nodes.length}
    if(conflicts||crossings)return fail('GEOMETRY',metrics)
    const labels=[]
    for(const r of records.slice().sort((a,b)=>distance(a.u,a.v)-distance(b.u,b.v))){
      const text=r.f.label??r.f.id.replaceAll('_',' ')
      search:for(const size of [3.6,3.3])for(const width of [40,32,24,18,52]){
        const block=wrap(text,width,size)
        if(block.lines.length>3)continue
        for(const t of [.5,.36,.64,.25,.75,.43,.57,.18,.82]){
          const box={...point(r.u,r.v,t),...block}
          if(!within(box)||[...shapes,...labels].some(o=>hit(box,o)))continue
          if(records.some(q=>q!==r&&clips(q.segment,box)))continue
          if([r.u,r.v].some(p=>hit(box,{...p,w:2.6,h:2.6})))continue
          r.label=box
          labels.push(box)
          break search
        }
      }
      if(!r.label)metrics.conflicts++
    }
    if(metrics.conflicts)return fail('LABELS',metrics)
    return {...metrics,ok:true,shapes,records,minPt:Math.min(3.4,...labels.map(l=>l.size))*72/25.4}
  }
  const orders=[processes]
  for(const kind of ['entity','store']){
    const sorted=[],todo=[...processes]
    while(todo.length){
      const prev=sorted.at(-1)
      if(prev){
        const score=n=>adjacency.get(n.id).reduce((s,id)=>s+(prev.id===id?15:
          adjacency.get(prev.id).includes(id)?(ends.get(id).kind===kind?5:1):0),0)
        todo.sort((a,b)=>score(b)-score(a))
      }
      sorted.push(todo.shift())
    }
    orders.push(sorted)
  }
  const tested=new Set()
  let best
  function search(split){
    for(const round of [true,false])for(const order of orders)for(const depth of [.12,.035,.2]){
      const key=JSON.stringify([split,order.map(n=>n.id),depth,round])
      if(tested.has(key))continue
      tested.add(key)
      const p=candidate(order,depth,split,round)
      if(p.ok)return p
      if(!best||(p.conflicts+p.crossings)<(best.conflicts+best.crossings))best=p
    }
  }
  const unique=search(null)
  if(unique)return unique
  const prior=best
  if(prior?.conflicts||prior?.crossings)for(const n of nodes){
    const degree=adjacency.get(n.id).length
    if(role(n)===1||degree<3)continue
    const cuts=Array.from({length:degree-1},(_,i)=>i+1)
    cuts.sort((a,b)=>Math.abs(degree-2*a)-Math.abs(degree-2*b))
    for(const cut of cuts){
      const split=search({id:n.id,cut})
      if(split)return {...split,unsplit:{crossings:prior.crossings,conflicts:prior.conflicts}}
    }
  }
  return prior??fail('GEOMETRY')
}

// A self-contained sheet with explicit cross-references, never a substitute
// for a named diagram. Codes address canonical identities and occurrences.
export function indexedSheet(graph,numbers,measure){
  const entries=[],counts={entity:0,store:0}
  if(graph.nodes.length+graph.flows.length>60||graph.flows.length>30)return {ok:false,reason:'INDEX_CAPACITY'}
  const nodes=graph.nodes.map(n=>{
    const role=n.kind==='store'?'A':n.kind==='entity'?'T':'P'
    const code=role==='P'?numbers[n.id]:role+(++counts[n.kind])
    entries.push({id:n.id,code,text:n.label})
    return {...n,label:code||n.id}
  })
  const flows=graph.flows.map((f,i)=>{
    const code=String(i+1)
    entries.push({id:f.id,code,text:f.label})
    return {...f,label:code}
  })
  if(entries.some(e=>!e.text||!e.code))return {ok:false,reason:'UNNAMED'}
  const plan=namedPlan({nodes,flows,indexed:true},{},measure)
  if(plan.layout!=='concentric'||!plan.ok)return {ok:false,reason:'INDEX_GEOMETRY'}
  const indexColumns=[]
  for(const row of entries){
    const indent=measure(row.code,3.25,true)+2
    const lines=[]
    let line=''
    for(const word of row.text.split(/\s+/)){
      if(line&&measure(line+' '+word,3.25,false)+indent>46){lines.push(line);line=word}
      else line=line?line+' '+word:word
    }
    lines.push(line)
    if(lines.some(s=>measure(s,3.25,false)+indent>46))return {ok:false,reason:'INDEX_WIDTH'}
    indexColumns.push({...row,lines,indent,height:lines.length*4.85+1.95})
  }
  const total=indexColumns.reduce((s,r)=>s+r.height,0)
  let split=0,left=0
  while(split<entries.length&&left+indexColumns[split].height/2<total/2)left+=indexColumns[split++].height
  if(Math.max(left,total-left)>157)return {ok:false,reason:'INDEX_HEIGHT'}
  if([...plan.shapes,...plan.records.map(r=>r.label)].some(b=>b.x-b.w<50||b.x+b.w>227))return {ok:false,reason:'INDEX_WIDTH'}
  return {...plan,index:[indexColumns.slice(0,split),indexColumns.slice(split)],layout:'indexed'}
}

export function sheetLimits(graph,numbers,measure){
  const size=9*25.4/72
  function best(text,bold,circle){
    const words=text.trim().split(/\s+/)
    // For a fixed width greedy line breaking minimizes line count.
    let best=Infinity
    if(words.length>24)return 0
    for(let i=0;i<words.length;i++)for(let j=i+1;j<=words.length;j++){
      const limit=measure(words.slice(i,j).join(' '),size,bold)
      let line='',count=1
      for(const word of words){
        if(measure(word,size,bold)>limit+.00001){count=Infinity;break}
        const next=line?line+' '+word:word
        if(measure(next,size,bold)>limit+.00001){count++;line=word}
        else line=next
      }
      const w=limit+2.4,h=count*size*1.28+1.3
      best=Math.min(best,circle?Math.max(20,Math.hypot(w,h)+1.3):w*h)
    }
    return best
  }
  const diameters=graph.nodes.filter(n=>['event','group','step'].includes(n.kind))
    .map(n=>best((numbers[n.id]?numbers[n.id]+' ':'')+n.label,true,true))
  const diameterSum=diameters.reduce((s,d)=>s+d,0)
  const labelArea=graph.flows.reduce((s,f)=>s+best(f.label||f.id,false,false),0)
  const minArea=labelArea+diameters.reduce((s,d)=>s+Math.PI*d*d/4,0)
  return [[277,190],[190,277]].map(([w,h])=>{
    const area=(w-2)*(h-22)
    // Bound for a full ring inside the usable page. Also compare against
    // the perimeter of the enclosing rectangle for sparse angular gaps.
    const capacity=Math.PI*Math.min(w-2,h-22)
    return {w,h,diameterSum,capacity,area,minArea,labelArea,
      areaExceeded:minArea>area,ringExceeded:diameters.length>=3&&diameterSum>capacity}
  })
}

export function browserPlan(graph,numbers,expanded=false,indexed=false,wide=false){
  const ctx=document.createElement('canvas').getContext('2d')
  const cache=new Map()
  const measure=(text,size,bold)=>{
    const key=[text,size,bold].join('|')
    if(!cache.has(key)){
      ctx.font=(bold?'bold ':'')+'100px Arial'
      cache.set(key,ctx.measureText(text).width*size/100)
    }
    return cache.get(key)
  }
  if(wide){
    const plan=sectorPlan(graph,numbers,(text,width,size,bold)=>{
      const lines=[]
      let line=''
      for(const word of text.split(/\s+/)){
        const next=line?line+' '+word:word
        if(line&&measure(next,size,bold)>width){lines.push(line);line=word}
        else line=next
      }
      lines.push(line)
      return {lines,w:Math.max(...lines.map(l=>measure(l,size,bold)))/2+1.2,h:lines.length*size*.64+.65,size,bold}
    })
    if(plan)return plan
  }
  if(indexed)return indexedSheet(graph,numbers,measure)
  const p=namedPlan(graph,numbers,measure)
  if(expanded&&p.layout!=='concentric'&&graph.flows.length<=30&&graph.nodes.filter(n=>n.kind==='event'||n.kind==='group').length>1){
    const big=namedPlan(graph,numbers,measure,3)
    if(big.ok&&big.layout==='concentric')return big
  }
  const chosen=!p.ok&&['CAPACITY','LABELS','GEOMETRY'].includes(p.reason)?lanePlan(graph,numbers,measure,p):p
  if(!chosen.ok&&graph.flows.length>30&&graph.flows.length<=500)chosen.limits=sheetLimits(graph,numbers,measure)
  return chosen
}

export function namedSvg(plan,title,subtitle,es=false){
  if(!plan.ok)throw Error(plan.reason)
  const ns='http://www.w3.org/2000/svg'
  const svg=document.createElementNS(ns,'svg')
  const W=plan.portrait?190:277*(plan.scale||1),H=plan.portrait?277:190*(plan.scale||1)
  svg.dataset.layout=plan.layout??'bands'
  svg.setAttribute('viewBox','0 0 '+W+' '+H)
  svg.setAttribute('width',W+'mm')
  svg.setAttribute('height',H+'mm')
  svg.setAttribute('role','img')
  svg.setAttribute('aria-label',title+' / '+subtitle)
  function add(tag,attrs,content){
    const e=document.createElementNS(ns,tag)
    for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v)
    if(content!=null)e.textContent=content
    svg.append(e)
    return e
  }
  const text=(x,y,s,size=3.6,bold=false,anchor='middle',fill='#16344b')=>
    add('text',{x,y,'font-family':'Arial, sans-serif','font-size':size,'font-weight':bold?700:400,'text-anchor':anchor,fill},s)
  const multiline=(x,y,b,id)=>{
    b.lines.forEach((s,i)=>text(x,y+(i-(b.lines.length-1)/2)*b.size*1.28+b.size*.34,s,b.size,b.bold).setAttribute('data-label',id))
  }
  add('title',{},title+' / '+subtitle)
  add('rect',{x:1,y:1,width:1.4,height:10,fill:'#047669'})
  text(5,5.5,title,4.8,true,'start')
  text(5,10.8,subtitle,3.45,false,'start','#365974')
  text(W-1,6,'DFDForge',4.1,true,'end','#047669')
  add('path',{d:'M1 13H'+(W-1)+'M1 '+(H-7)+'H'+(W-1),stroke:'#adc1cc','stroke-width':.25})
  for(const [index,s] of plan.shapes.entries()){
    const {n,x,y,w,h}=s
    const style={'data-index':index,'data-ref':n.id,'data-kind':n.kind,stroke:'#24445b','stroke-width':.42,fill:'#f3f7fa'}
    if(n.kind==='store')add('path',{...style,fill:'none',d:'M'+(x-w)+' '+(y-h)+'h'+2*w+'M'+(x-w)+' '+(y+h)+'h'+2*w})
    else if(n.kind==='entity')add('rect',{...style,rx:1.2,x:x-w,y:y-h,width:2*w,height:2*h})
    else add('ellipse',{...style,cx:x,cy:y,rx:w,ry:h,stroke:'#047669',fill:'#e2f5f0'})
    if(s.copy)add('path',{d:'M'+(x+w-4)+' '+(y-h)+'l4 3',stroke:style.stroke,'stroke-width':.45})
    multiline(x,y,s.caption,n.id)
  }
  for(const {f,u,v,label:b} of plan.records){
    const start=plan.shapes.find(s=>s.n.id===f.source)?.n
    const end=plan.shapes.find(s=>s.n.id===f.target)?.n
    const ink=end?.condition===f.id?'#b72035':end?.kind==='entity'||(end?.kind==='store'&&start?.kind==='event'&&!plan.records.some(r=>r.f.target===start.id&&r.f.source===end.id))?'#087145':'#175cac'
    add('line',{'data-flow':f.id,'data-source':f.source,'data-target':f.target,x1:u.x,y1:u.y,x2:v.x,y2:v.y,stroke:ink,'stroke-width':.36})
    add('path',{fill:ink,d:'M0 0l-2.3 -.91v1.82Z',transform:'translate('+v.x+' '+v.y+') rotate('+Math.atan2(v.y-u.y,v.x-u.x)*180/Math.PI+')'})
    add('rect',{x:b.x-b.w,y:b.y-b.h,width:b.w*2,height:b.h*2,fill:'white'})
    multiline(b.x,b.y,b,f.id)
    for(let i=0;i<b.lines.length;i++)svg.children[svg.children.length-1-i].setAttribute('fill',ink)
  }
  if(plan.index)plan.index.forEach((rows,i)=>{
    const x=i?230:1
    text(x,20,es?'Referencias':'Key',3.5,true,'start','#047669')
    let y=26
    for(const row of rows){
      text(x,y,row.code,3.25,true,'start','#047669').setAttribute('data-code',row.id)
      for(const [j,s] of row.lines.entries())text(x+row.indent,y+j*4.85,s,3.25,false,'start').setAttribute('data-name',row.id)
      y+=row.height
    }
  })
  text(1,H-2,plan.appearances+(es?' símbolos  /  ':' symbols  /  ')+plan.flows+(es?' flujos':' flows'),3.4,false,'start')
  text(W-1,H-2,plan.scale>1?'SVG / '+W+' × '+H+' mm':plan.copies?(es?'Diagonal = copia visual':'Diagonal = visual copy'):plan.portrait?'A4   /   210 × 297 mm':'A4   /   297 × 210 mm',3.4,false,'end')
  return svg
}

export function inkFits(svg){
  const labels=[...svg.querySelectorAll('text')].map(el=>el.getBBox())
  return labels.every((a,i)=>a.x>=0&&a.y>=0&&a.x+a.width<=svg.viewBox.baseVal.width&&a.y+a.height<=svg.viewBox.baseVal.height&&
    !labels.slice(0,i).some(b=>a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height))
}

// Each straight horizontal route has an exclusive ordinate. Dynamic programming
// picks the end identities of each incidence block to maximize shared runs.
export function lanePlan(graph,numbers,measure,previous){
  const {nodes,flows}=graph
  const peripheral=n=>['store','entity'].includes(n.kind)
  const core=nodes.filter(n=>!peripheral(n))
  const ends=new Map(nodes.map(n=>[n.id,n]))
  if(!core.length||flows.some(f=>peripheral(ends.get(f.source))===peripheral(ends.get(f.target))))return previous
  // Context has no store band. Partition whole roles across opposite arcs.
  const context=core.length===1&&core[0].kind==='system'
  const left=new Set()
  if(context){
    const actors=nodes.filter(n=>n.kind==='entity')
    if(actors.length>12)return previous
    const loads=actors.map(n=>flows.filter(f=>f.source===n.id||f.target===n.id).length)
    let best=Infinity,mask=0
    for(let i=1;i<2**actors.length-1;i++){
      const delta=Math.abs(loads.reduce((s,w,j)=>s+((i>>j)&1?w:-w),0))
      if(delta<best){mask=i;best=delta}
    }
    actors.forEach((n,j)=>{if((mask>>j)&1)left.add(n.id)})
  }
  const rows=core.map(n=>{
    const sides=['store','entity'].map(kind=>{
      const blocks=new Map()
      for(const f of flows){
        const id=f.source===n.id?f.target:f.target===n.id?f.source:null
        if(!id)continue
        if(context?left.has(id)!==(kind==='store'):ends.get(id)?.kind!==kind)continue
        if(!blocks.has(id))blocks.set(id,[])
        blocks.get(id).push(f)
      }
      const keys=[...blocks.keys()],options=[]
      for(const first of keys)for(const last of keys){
        if(first===last&&keys.length>1)continue
        options.push([first,...keys.filter(k=>k!==first&&k!==last),...(first===last?[]:[last])])
      }
      return {blocks,options,count:[...blocks.values()].flat().length}
    })
    return {n,sides,load:Math.max(3,...sides.map(s=>s.count))}
  })
  // Reserve a little more vertical space for long process names only
  // when every incidence still has at least the minimum lane pitch.
  const extended=rows.filter(r=>!context&&r.load===3&&r.n.label.length>23)
  if(rows.reduce((a,r)=>a+r.load,0)+extended.length<=166/6.2){
    for(const row of extended)row.load++
  }
  const units=rows.reduce((a,r)=>a+r.load,0)
  const portrait=context&&166/units<5.3
  const pitch=(portrait?253:166)/units
  const reason={...previous,units,pitch:166/units,portraitPitch:253/units,context}
  if(core.length>6||pitch<(context?5.02:6.2)||rows.some(r=>r.sides.some(s=>!s.count)))return reason
  function route(order,side){
    let states=[{cost:0,path:[]}]
    for(const r of order){
      const next=new Map()
      for(const keys of r.sides[side].options){
        const last=keys.at(-1)
        for(const st of states){
          const cost=st.cost+keys.length-Number(keys[0]===st.last)
          if(!next.has(last)||cost<next.get(last).cost)next.set(last,{cost,last,path:[...st.path,keys]})
        }
      }
      states=[...next.values()]
    }
    return states.sort((a,b)=>a.cost-b.cost)[0]
  }
  let best
  function orderRows(order,left){
    if(left.length){
      for(const r of left)orderRows([...order,r],left.filter(v=>v!==r))
      return
    }
    const sides=[route(order,0),route(order,1)]
    const cost=sides[0].cost+sides[1].cost
    if(!best||cost<best.cost)best={order,sides,cost}
  }
  orderRows([],rows)
  const shapes=[],records=[],seen=new Set()
  function caption(text,width,size,bold){
    const lines=[]
    let line=''
    for(const word of text.trim().split(/\s+/)){
      const s=line?line+' '+word:word
      if(line&&measure(s,size,bold)>width){lines.push(line);line=word}
      else line=s
    }
    lines.push(line)
    return {lines,size,bold,w:Math.max(...lines.map(s=>measure(s,size,bold)))/2+.7,h:lines.length*size*.64+.35}
  }
  const arc=(y,r)=>portrait?r-700:-700+r*Math.sqrt(1-.009*((y-99)/83)**2)
  let start=16
  const bands=[[],[]]
  for(const [i,r] of best.order.entries()){
    const {n,load}=r,h=load*pitch/2-1,y=start+load*pitch/2
    const title=(numbers[n.id]?numbers[n.id]+' ':'')+n.label
    // Preserve lane spacing and reconnect every port to the new perimeter.
    // A narrower, wrapped caption can admit a circle without losing an edge.
    const maxWidth=portrait?16:28
    let block=caption(title,portrait?26:41,3.35,true),width=maxWidth
    if(h<=maxWidth){
      for(const factor of [1.65,1.45,1.2,1.55,1.35]){
        const candidate=caption(title,h*factor,factor===1.55||factor===1.35?3.25:3.35,true)
        if(Math.hypot(candidate.w,candidate.h)<h*.97){
          width=h
          block=candidate
          break
        }
      }
    }
    const process={n,x:arc(y,portrait?795:839),y,w:width,h,caption:block}
    if((block.w/process.w)**2+(block.h/h)**2>=.97)return reason
    shapes.push(process)
    for(const [j,side] of r.sides.entries()){
      const band=bands[j]
      let index=0
      for(const id of best.sides[j].path[i]){
        if(band.at(-1)?.id!==id)band.push({id,links:[]})
        for(const f of side.blocks.get(id)){
          const ordinate=start+(index+++.5)*load*pitch/side.count
          band.at(-1).links.push({f,ordinate,process})
        }
      }
    }
    start+=load*pitch
  }
  for(const [j,band] of bands.entries())for(const {id,links} of band){
    const n=ends.get(id),y=(links[0].ordinate+links.at(-1).ordinate)/2
    const h=y-links[0].ordinate+pitch/2-.55,w=portrait?14:21
    const x=arc(y,portrait?(j?874:716):(j?953:727))
    const block=caption(n.label,portrait?25:35,3.25,true)
    if(block.h>h||block.w>w-1)return reason
    shapes.push({n,x,y,w,h,caption:block,copy:seen.has(id)})
    seen.add(id)
    for(const {f,ordinate:t,process:p} of links){
      const sign=j?1:-1
      const a={x:x-sign*w,y:t}
      const b={x:p.x+sign*p.w*Math.sqrt(1-((t-p.y)/p.h)**2),y:t}
      const label=caption(f.label,Math.abs(a.x-b.x)-8,3.25,false)
      if(label.h*2+(context?.15:.6)>pitch||label.w*2+6>Math.abs(a.x-b.x))return reason
      records.push({f,u:f.source===id?a:b,v:f.source===id?b:a,label:{...label,x:(a.x+b.x)/2,y:t}})
    }
  }
  if(records.length!==flows.length||seen.size+core.length!==nodes.length)return reason
  return {...reason,ok:true,reason:null,layout:'lanes',portrait,shapes,records,crossings:0,conflicts:0,
    appearances:shapes.length,copies:shapes.length-nodes.length,minPt:3.25*72/25.4}
}
// Wide review sheets: distribute angular space by port demand. One group
// per incidence unless neighbouring sectors can share a peripheral symbol.
function sectorPlan(graph,numbers,wrap){
  const {nodes,flows}=graph
  const peripheral=n=>['store','entity'].includes(n.kind)
  const core=nodes.filter(n=>!peripheral(n)),ends=nodes.filter(peripheral)
  if(core.length<8||core.length>60||flows.length>300)return
  const byId=new Map(nodes.map(n=>[n.id,n]))
  if(flows.some(f=>peripheral(byId.get(f.source))===peripheral(byId.get(f.target))))return
  const sectors=core.map(n=>{
    const sides=['store','entity'].map(kind=>{
      const groups=new Map()
      for(const f of flows){
        if(f.source!==n.id&&f.target!==n.id)continue
        const id=f.source===n.id?f.target:f.source
        if(byId.get(id).kind!==kind)continue
        if(!groups.has(id))groups.set(id,[])
        groups.get(id).push(f)
      }
      return groups
    })
    return {n,sides,units:Math.max(3,...sides.map(m=>[...m.values()].flat().length))}
  })
  if(sectors.some(s=>s.units>10||s.sides.some(m=>!m.size)))return
  const total=sectors.reduce((s,v)=>s+v.units,0)
  const shared=(a,b,j)=>[...a.sides[j].keys()].filter(k=>b.sides[j].has(k))
  const affinity=(a,b)=>[0,1].reduce((s,j)=>s+Math.min(1,shared(a,b,j).length),0)
  function greedy(first){
    const pending=new Set(sectors),order=[first]
    pending.delete(first)
    while(pending.size){
      let best,score=-1
      for(const other of pending){
        const value=affinity(order.at(-1),other)
        if(value>score){best=other;score=value}
      }
      order.push(best)
      pending.delete(best)
    }
    return order
  }
  const count=sectors.length
  function schedule(order){
    const join=order.map(()=>[null,null])
    for(const j of [0,1])for(let i=0;i<count;i++){
      const prev=(i+count-1)%count,next=(i+1)%count
      const common=shared(order[i],order[next],j)
      join[i][j]=common.find(k=>join[prev][j]!==k&&join[next][j]!==k)
    }
    return {order,join,saved:join.flat().filter(Boolean).length}
  }
  const schedules=[schedule(sectors),...sectors.map(n=>schedule(greedy(n)))].sort((a,b)=>b.saved-a.saved)
  const baseline=sectors.reduce((s,v)=>s+v.sides[0].size+v.sides[1].size,0)-ends.length
  function candidate({order,join},pitch,phase){
    const inner=pitch*total/(2*Math.PI),radius=inner+pitch*2.5,outer=radius+pitch*2.5
    const scale=Math.ceil((outer+85)/95)
    const shapes=[],seen=new Set(),edges=[]
    const pos=(r,t)=>({x:138.5*scale+r*Math.cos(t),y:95*scale+4+r*Math.sin(t)})
    function symbol(n,t,r,w,h){
      const caption=wrap((numbers[n.id]?numbers[n.id]+' ':'')+n.label,w*1.55,3.4,true)
      const s={n,t,...pos(r,t),w,h,caption,copy:seen.has(n.id)}
      seen.add(n.id)
      shapes.push(s)
      return s
    }
    let start=phase
    const groups=[]
    const junction=join.map(()=>[null,null])
    for(const [i,s] of order.entries()){
      const arc=s.units*2*Math.PI/total,t=start+arc/2
      const p=symbol(s.n,t,radius,20,20)
      if(Math.hypot(p.caption.w,p.caption.h)>19)return
      for(const j of [0,1]){
        const m=s.sides[j],prev=(i+count-1)%count,before=join[prev][j],after=join[i][j]
        const keys=[...m.keys()].filter(k=>k!==before&&k!==after)
        if(before)keys.unshift(before)
        if(after)keys.push(after)
        const load=[...m.values()].flat().length
        let slot=0
        for(const key of keys){
          const links=m.get(key),idx=before===key?prev:after===key?i:-1
          const angle=before===key?start:after===key?start+arc:start+arc*(slot+links.length/2)/load
          let group=idx>=0?junction[idx][j]:null
          if(!group){
            group={key,j,t:angle,links:[]}
            if(idx>=0)junction[idx][j]=group
            groups.push(group)
          }
          for(const f of links){
            const alpha=load===1?0:(2*slot/(load-1)-1)*.86
            const point=pos(radius,t)
            const phi=t+(j?alpha:Math.PI-alpha)
            point.x+=p.w*Math.cos(phi)
            point.y+=p.h*Math.sin(phi)
            group.links.push({p,point,f,order:slot+(idx===prev&&idx!==-1?20:0)})
            slot++
          }
        }
      }
      start+=arc
    }
    for(const {key,j,t,links} of groups){
      links.sort((a,b)=>a.order-b.order)
      const size=Math.max(12,links.length*5)
      const s=symbol(byId.get(key),t,j?outer:inner,Math.max(19,size),size)
      if(s.caption.w+1>s.w||s.caption.h+1>s.h)return
      for(const [i,{p,point,f}] of links.entries()){
        const a=(j?-1:1)*Math.cos(t),b=(j?-1:1)*Math.sin(t)
        const shift=links.length===1?0:(2*i/(links.length-1)-1)*size*.74
        const x=-shift*Math.sin(t),y=shift*Math.cos(t)
        const length=Math.min(a?(s.w-Math.sign(a)*x)/Math.abs(a):Infinity,b?(s.h-Math.sign(b)*y)/Math.abs(b):Infinity)
        const q={x:s.x+x+length*a,y:s.y+y+length*b}
        edges.push(f.source===key?{f,a:s,b:p,u:q,v:point}:{f,a:p,b:s,u:point,v:q})
      }
    }
    if(edges.length!==flows.length||seen.size!==nodes.length)return
    const routes=radialRoute(shapes,edges,wrap,false,scale)
    if(routes)return {ok:true,layout:'sectors',shapes,...routes,scale,appearances:shapes.length,
      copies:shapes.length-nodes.length,baseline,minPt:3.4*72/25.4,nodes:nodes.length,flows:flows.length,crossings:0,conflicts:0,
      radii:[inner,radius,outer]}
  }
  for(const scheme of schedules.slice(0,4))for(const pitch of [46,58,76,95])for(const phase of [0,.17,.52]){
    const result=candidate(scheme,pitch,phase)
    if(result)return {...result,minPt:3.25*72/25.4}
  }
}
