// Geometry in physical millimetres. Font measurement is injected by the editor.
export function namedPlan(graph,numbers={},measure){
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

export function browserPlan(graph,numbers){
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
  const p=namedPlan(graph,numbers,measure)
  return !p.ok&&['CAPACITY','LABELS','GEOMETRY'].includes(p.reason)?lanePlan(graph,numbers,measure,p):p
}

export function namedSvg(plan,title,subtitle,es=false){
  if(!plan.ok)throw Error(plan.reason)
  const ns='http://www.w3.org/2000/svg'
  const svg=document.createElementNS(ns,'svg')
  const W=plan.portrait?190:277,H=plan.portrait?277:190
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
  for(const s of plan.shapes){
    const {n,x,y,w,h}=s
    const style={'data-ref':n.id,'data-kind':n.kind,stroke:'#24445b','stroke-width':.42,fill:'#f3f7fa'}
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
  text(1,H-2,plan.appearances+(es?' símbolos  /  ':' symbols  /  ')+plan.flows+(es?' flujos':' flows'),3.4,false,'start')
  text(W-1,H-2,plan.copies?(es?'Diagonal = copia visual':'Diagonal = visual copy'):plan.portrait?'A4   /   210 × 297 mm':'A4   /   297 × 210 mm',3.4,false,'end')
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
