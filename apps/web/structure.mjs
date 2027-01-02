// Coordinates are SVG user units. Text content always uses DOM text nodes.
function controlChart(plan,title){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  function add(tag,attrs,text){
    const el=document.createElementNS(svg.namespaceURI,tag)
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v)
    if(text!==undefined)el.textContent=text
    svg.append(el)
    return el
  }
  const line=(x,y,a,b,w=1.45)=>add('path',{d:'M'+x+' '+y+' L'+a+' '+b,stroke:'#203c51','stroke-width':w,fill:'none'})
  function arrow(x,y,sign){
    add('path',{d:'M'+x+' '+y+'l-4 '+(-8*sign)+'h8Z',fill:'#203c51'})
  }
  function text(x,y,s,size=14,anchor='middle',bold=false,color='#16354b'){
    return add('text',{x,y,'font-family':'Arial, sans-serif','font-size':size,'font-weight':bold?700:400,'text-anchor':anchor,fill:color},s)
  }
  function rect(x,y,w,h,fill){
    return add('rect',{x,y,width:w,height:h,stroke:'#26465a','stroke-width':1.4,fill})
  }
  const context=document.createElement('canvas').getContext('2d')
  function measure(s){
    context.font='bold 15px Arial'
    return Math.ceil(context.measureText(s).width)
  }
  const map=new Map(plan.rows.map(r=>[r.id,{...r}]))
  const heights=[]
  function span(id){
    const row=map.get(id)
    row.kids=row.children.map(k=>map.get(k)).sort((a,b)=>a.group.localeCompare(b.group))
    row.width=Math.max(290,measure(row.name)+46,measure(row.module+' · Coordinación')+40,2*measure(row.condition||'')+45,measure(row.group)+45,
      ...row.pairs.map(p=>2*measure(p.label)+112))
    row.span=Math.max(row.width+44,row.kids.reduce((s,r)=>s+span(r.id),0))
    heights[row.level]=Math.max(heights[row.level]||0,Math.ceil(row.pairs.length/2)*49+114,row.condition?168:0)
    return row.span
  }
  const notes=plan.rows.flatMap(r=>[
    r.repeat&&r.id+' · Repetir invocación · '+r.repeat,
    r.reuse&&r.id+' · Implementación · '+r.reuse
  ].filter(Boolean))
  const width=Math.max(800,...notes.map(n=>measure(n)+60),span(plan.root)+30,measure(title)*1.5+140)
  const levels=[105]
  for(let i=1;i<heights.length;i++)levels.push(levels[i-1]+102+heights[i])
  const height=levels.at(-1)+156+notes.length*22
  svg.setAttribute('viewBox','0 0 '+width+' '+height)
  svg.setAttribute('width',width)
  svg.setAttribute('height',height)
  svg.setAttribute('aria-label','Diagrama de estructura · '+title)
  add('rect',{width,height,fill:'white'})
  text(24,30,'DIAGRAMA DE ESTRUCTURA   /   '+(plan.accepted?'REVISADO':'PRIMER CORTE'),13,'start',true,'#036c61')
  text(24,62,title,21,'start',true)
  line(24,78,width-24,78)
  function place(row,x){
    row.x=x
    row.y=levels[row.level]
    const w=row.kids.reduce((s,r)=>s+r.span,0)
    let start=x-w/2
    for(const child of row.kids){
      place(child,start+child.span/2)
      start+=child.span
    }
  }
  place(map.get(plan.root),width/2)
  for(const row of map.values()){
    const {x,y,kids,width:w}=row
    const parent=map.get(row.parent)
    const siblings=parent?.kids.filter(r=>r.group&&r.group===row.group)||[]
    const first=siblings[0],last=siblings.at(-1)
    const left=first&&first!==row?(x+siblings[siblings.indexOf(row)-1].x)/2:x-w/2
    const right=last&&last!==row?(x+siblings[siblings.indexOf(row)+1].x)/2:x+w/2
    rect(left,y,right-left,64,row.level?'#f5f9fb':'#e3f6f1').setAttribute('data-module',row.id)
    text(x,y+22,row.module+' · '+(row.level?row.role:'Coordinación'),13,'middle',false,'#226054')
    text(x,y+46,row.name,15,'middle',true)
    if(first===row){
      const end=last.x+last.width/2
      rect(left,y+64,end-left,24,'#e5eff6')
      text((left+end)/2,y+81,'Clúster · '+row.group,13)
    }
    if(!kids.length)continue
    const base=y+(row.group?88:64),bus=y+119
    line(x,base,x,bus)
    line(kids[0].x,bus,kids.at(-1).x,bus)
    if(kids.some(k=>k.condition))add('path',{d:'M'+x+' '+(bus-9)+'l9 9 -9 9 -9 -9Z',fill:'white',stroke:'#203c51'})
    for(const child of kids){
      const cx=child.x
      line(cx,bus,cx,child.y)
      arrow(cx,child.y,1)
      if(child.condition)text(cx+12,bus+18,child.condition,13,'start',true)
      child.pairs.forEach((pair,i)=>{
        const side=i%2?1:-1,px=cx+side*21,py=bus+34+Math.floor(i/2)*49
        const sign=pair.direction==='baja'?1:-1
        line(px,py,px,py+34)
        arrow(px,py+(sign===1?34:0),sign)
        if(pair.type==='modificada')arrow(px,py+(sign===1?0:34),-sign)
        else add('circle',{cx:px,cy:py+(sign===1?0:34),r:4.6,stroke:'#16354b','stroke-width':1.5,fill:pair.type==='control'?'#16354b':'white'})
        text(px+side*12,py+22,pair.label,14,side===1?'start':'end').setAttribute('data-couple',pair.ref)
      })
    }
  }
  notes.forEach((note,i)=>text(24,levels.at(-1)+105+i*22,note,14,'start'))
  line(24,height-50,width-24,height-50)
  text(24,height-22,'○  Dato      ●  Control      ↕  Modificación      ◇  Selección      ·      La jerarquía indica invocación, no secuencia.',14,'start')
  return svg
}
const controlDesigns=new Map()
function showControl(event,parent){
  const id='controlChart'
  const el=(root,tag,value='')=>{
    const e=document.createElement(tag)
    e.textContent=value
    root.append(e)
    return e
  }
  const signature=JSON.stringify([result.views['detail/'+event],result.ir.modules,result.ir.calls,result.ir.decisions,result.ir.terms])
  const old=controlDesigns.get(event)
  let design=old?.signature===signature?old:{signature}
  const renderChart=()=>{
    parent.replaceChildren()
    let plan
    try{plan=firstCut(result,event,design)}catch{
      design={signature}
      controlDesigns.delete(event)
      plan=firstCut(result,event)
    }
    const bar=el(parent,'div')
    bar.className='row'
    const title=result.ir.nodes.find(n=>n.id===event).label
    el(bar,'h3',title+' · '+(plan.accepted?'Revisado':'Primer corte'))
    function action(place,name,fn){
      const button=el(place,'button',name)
      button.onclick=()=>{if(dirty)return alert('Analizá la fuente antes de continuar.');fn()}
      return button
    }
    function patch(update,accepted=false){
      design={...design,...update,accepted}
      controlDesigns.set(event,design)
      renderChart()
    }
    function edit(key,k,fields){
      const values=new Map(design[key])
      values.set(k,{...values.get(k),...fields})
      patch({[key]:[...values]})
    }
    let svg
    if(!plan.errors.length){
      const viewport=el(parent,'div')
      viewport.id=id
      svg=controlChart(plan,title)
      viewport.append(svg)
      let scale=1
      for(const [name,mult] of [['−',.82],['+',1.22]]){
        action(bar,name,()=>{scale=Math.max(.35,Math.min(3,scale*mult));svg.style.width=scale*100+'%'})
      }
      action(bar,'Exportar estructura SVG',()=>{
        if(globalThis.taller.pending())return alert('Revisá primero las diferencias de nivel.')
        const copy=svg.cloneNode(true)
        copy.removeAttribute('style')
        download('estructura.svg',new XMLSerializer().serializeToString(copy))
      }).id='structureSvg'
      action(bar,'Imprimir / PDF',()=>{
        if(globalThis.taller.pending())return alert('Revisá las diferencias de nivel.')
        const print=window.open('','_blank')
        if(!print)return alert('Permití abrir la vista de impresión.')
        const copy=svg.cloneNode(true)
        copy.removeAttribute('style')
        const mm=Math.min(277/svg.viewBox.baseVal.width,190/svg.viewBox.baseVal.height)
        const pt=13*mm*72/25.4
        copy.setAttribute('width',svg.viewBox.baseVal.width*mm+'mm')
        copy.setAttribute('height',svg.viewBox.baseVal.height*mm+'mm')
        const doc=print.document
        doc.title='Estructura · '+title
        el(doc.head,'style','@page{size:297mm 210mm;margin:10mm}body{margin:0;font:16px system-ui}svg{display:block} @media print{header{display:none}}')
        const head=el(doc.body,'header','A4 horizontal · '+pt.toFixed(1)+' pt mínimos · ')
        if(pt>=9)action(head,'Imprimir',()=>print.print())
        else el(head,'span','No apto a 9 pt. Exportá el SVG.')
        doc.body.append(copy)
      })
      action(bar,'Evidencia JSON',()=>download('estructura.json',JSON.stringify({plan,design,divergencia:globalThis.taller.pending()},null,2)))
    }
    for(const error of new Set(plan.errors))el(parent,'p',error).className='designError'
    if(!plan.rows.length)return
    const body=el(parent,'details')
    body.open=!!plan.errors.length||!!design.editing
    el(body,'summary','Editar módulos y cuplas · '+plan.rows.length+' módulos · '+plan.pairs.length+' cuplas')
    body.ontoggle=()=>{if(body.isConnected)design.editing=body.open}
    function select(box,options,value,fn){
      const menu=el(box,'select')
      for(const [id,text] of options)menu.add(new Option(text,id))
      menu.value=value
      menu.onchange=()=>{if(!dirty)fn(menu.value)}
      return menu
    }
    function field(box,label,value,fn){
      const wrap=el(box,'label',label+' ')
      const input=el(wrap,'input')
      input.maxLength=96
      input.value=value||''
      input.onchange=()=>{if(!dirty)fn(input.value.trim())}
      return input
    }
    for(const r of plan.rows){
      const box=el(body,'div')
      box.className='row moduleLine'
      el(box,'span',r.id+' · '+r.source)
      field(box,'Función',r.name,name=>edit('modules',r.id,{name}))
      el(box,'span','Invocador')
      select(box,[['?','Elegir'],['','Raíz'],...plan.rows.filter(n=>n!==r).map(n=>[n.id,n.id])],r.parent,parent=>edit('modules',r.id,{parent})).disabled=!!r.call
      field(box,'Clúster',r.group,group=>edit('modules',r.id,{group}))
      if(r.parent)field(box,'Repetir mientras',r.repeat,repeat=>edit('modules',r.id,{repeat}))
      if(!r.children.length)field(box,'Implementación compartida',r.reuse,reuse=>edit('modules',r.id,{reuse}))
      for(const c of r.pairs){
        const entry=el(body,'div')
        entry.className='row pairLine'
        el(entry,'span',c.ref+' · '+c.label+' · '+(c.edited?'manual':c.source==='call'?'declarada':'propuesta'))
        select(entry,[['dato','Dato'],['control','Control'],['modificada','Modificada']],c.type,type=>edit('couples',c.key,{type}))
        select(entry,[['sube','Al invocador'],['baja','Al invocado']],c.direction,direction=>edit('couples',c.key,{direction})).disabled=c.type==='modificada'
      }
    }
    for(const [a,b] of plan.matches||[])action(body,'Vincular '+a+' con '+b,()=>patch({bindings:[...(design.bindings||[]),[a,b]]}))
    action(body,'Restablecer diseño',()=>{design={signature};patch({})})
    for(const warning of new Set(plan.warnings))el(parent,'p',warning)
    if(plan.errors.length)return
    const summary=el(parent,'details')
    el(summary,'summary','Trazabilidad · '+plan.boundary.length+' flujos de frontera · '+plan.trace.length+' internos')
    for(const f of plan.boundary)el(summary,'p',f.id+' · '+f.source+' → '+f.target+' · '+f.term)
    for(const t of plan.trace)el(summary,'p',t.flow+' · '+t.route.join(' → '))
    const review=el(parent,'div')
    review.className='row'
    const reason=field(review,'Motivo de diseño',design.reason,()=>{})
    reason.onchange=null
    action(review,'Confirmar diseño',()=>{
      if(!reason.value.trim()||globalThis.taller.pending()||plan.matches?.length)return alert('Justificá el diseño y resolvé las diferencias y posibles duplicados.')
      patch({reason:reason.value.trim()},true)
    })
    for(const [a,b] of plan.matches||[])action(review,'Son distintos · '+a+' y '+b,()=>patch({distinct:[...(design.distinct||[]),[a,b]]}))
  }
  renderChart()
}
