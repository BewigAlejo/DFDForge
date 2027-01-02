import {browserPlan,namedSvg,inkFits} from '../../packages/named.mjs'
import {ringPlan,ringSvg} from '../../packages/rings.mjs'
import {toMermaid} from '../../packages/mermaid.mjs'
import {analyze} from '../../packages/views.mjs'
import {layout,hybrid} from '../../packages/layout.mjs'
const $=id=>document.getElementById(id)
const source=$('source'), view=$('view'), canvas=$('canvas')
let result, image, zoom=1, dirty=true
const historyStack=[]
const tr=(en,es)=>$('lang').value==='ES'?es:en
let paper=null
const labels={
  maintenance:['Maintenance · 3 events','Mantenimiento · 3 eventos'],purchases:['Purchasing · 6 events','Compras · 6 eventos'],libraryCase:['Library · 30 events','Biblioteca · 30 eventos'],
  eventBook:['Events PDF','PDF de eventos'],named:['A4 / Names','A4 / Nombres'],a4:['A4 draft','Borrador A4'],references:['A4 + external JSON','A4 + JSON externo'],rings:['A4 / Codes','A4 / Códigos'],
  tutorial:['Guided tour','Visita guiada'],previous:['Previous','Anterior'],next:['Next','Siguiente'],stop:['Exit tour','Salir de la guía'],
  fresh:['New','Nuevo'],open:['Open','Abrir'],undo:['Undo','Deshacer'],redo:['Redo','Rehacer'],
  guide:['Quick guide','Guía rápida'],
  instructions:['Choose New. Change the name inside quotes, then Analyze (Ctrl+Enter). Inspect context and preliminary. Remove the last flow, analyze and inspect checks. Save (Ctrl+S) and reopen the .dfd file.',
    'Elegir Nuevo. Cambiar el nombre entre comillas y pulsar Analizar (Ctrl+Enter). Explorar context y preliminary. Quitar el último flujo, analizar y consultar checks. Guardar (Ctrl+S) y volver a abrir el .dfd.'],
  wide:['Expand','Ampliar'],aliasText:["Experimental event cells","Celdas por evento · experimental"],detail:["Open event","Abrir evento"],design:["Design example","Ejemplo de diseño"],demo:['Benchmark (50)','Prueba sintética (50)'],fit:['Fit','Ajustar'],locate:['Locate','Localizar'],clear:['Clear','Limpiar'],run:['Analyze','Analizar'],save:['Source ↓','Fuente ↓'],caption:['Source','Fuente'],
  preview:['Preview','Vista'],back:['Back','Volver'],tableTitle:['Flow table','Tabla de flujos']}
const viewNames={
  preliminary:['Preliminary DFD','DFD preliminar'],context:['Context','Contexto'],abstract:['Figure 0','Figura 0'],
  group:['Group expansion','Explosión de grupo'],names:['Naming review','Revisión de nombres'],flowIndex:['Flow dictionary','Diccionario de flujos'],
  modules:['Module calls','Llamadas entre módulos'],event:['Event','Evento'],detail:['Detail','Explosión'],
  checks:['Process checks','Revisión de procesos'],splits:['Record mappings','Composición de registros'],
  dictionary:['Data dictionary','Diccionario de datos'],matrix:['Event matrix','Matriz de sucesos'],
  review:['Design review','Revisión del diseño'],decisions:['Decisions','Decisiones'],calls:['Calls','Llamadas'],
  evidence:['Evidence','Evidencia'],structure:['Responsibilities','Responsabilidades']
}
function viewName(key){
  const [kind,id]=key.split('/')
  const node=id&&result?.ir&&[...result.ir.nodes,...result.ir.groups].find(n=>n.id===id)
  return tr(...viewNames[kind])+(id?' / '+(node?[(result.numbers[id]||''),node.label].join(' '):id):'')
}
function status(state,text){
  $('status').dataset.state=state
  $('status').textContent=text
}
function localize(){
  document.documentElement.lang=$('lang').value.toLowerCase()
  for(const [key,pair] of Object.entries(labels)) $(key).textContent=tr(...pair)
  $('find').placeholder=tr('Node or flow ID','ID de nodo o flujo')
  syncFile()
  $('find').ariaLabel=$('find').placeholder
  $('less').ariaLabel=tr('Zoom out','Alejar')
  $('more').ariaLabel=tr('Zoom in','Acercar')
  const touring=!$('lesson').hidden
  if(dirty) invalidate()
  else run()
  if(touring)showLesson(lessonIndex)
}
function invalidate(){
  document.querySelector('main').classList.remove('wide')
  $('wide').setAttribute('aria-pressed','false')
  dirty=true
  paper=null
  $('paperNotice').hidden=true
  image=null
  $('modes').hidden=true
  $('tools').hidden=true
  $('lesson').hidden=true
  $('projection').textContent=''
  canvas.dataset.placeholder=source.value.trim()?tr('Analyze to update the preview.','Analizar para actualizar la vista.'):tr('Choose New, Open or Guided tour.','Elegir Nuevo, Abrir o Visita guiada.')
  status('pending',source.value.trim()?tr('Analyze changes','Analizar cambios'):tr('Empty source','Fuente vacía'))
  $('tableTitle').textContent=tr(...labels.tableTitle)
  for(const id of ['legend','issues','canvas','data','scope','ids']) $(id).replaceChildren()
  for(const id of ['json','mmd','svg','named','eventBook','a4','rings','references','back','view','less','more']) $(id).disabled=true
  historyStack.length=0
}
const columnES={name:'nombre',definition:'definición',rule:'regla',source:'origen',target:'destino',term:'término',line:'línea',mode:'modo',condition:'condición',
  support:'apoyos',outputs:'salidas',op:'operador',args:'argumentos',step:'paso',reason:'motivo',responsibility:'responsabilidad',
  scope:'ámbito',path:'trayecto',kind:'tipo',criterion:'criterio',caller:'emisor',callee:'receptor',review:'revisión',
  declaration:'declaración',events:'eventos',steps:'pasos',references:'referencias',links:'enlaces',diagnostics:'diagnósticos',
  targets:'destinos',fanOut:'destinos distintos',flow:'flujo',parts:'partes'}
function table(rows){
  const t=document.createElement('table')
  if(rows.length){
    for(const [i,values] of [Object.keys(rows[0]),...rows.map(r=>Object.values(r))].entries()){
      const row=t.insertRow()
      for(const value of values){
        const cell=document.createElement(i?'td':'th')
        if(!i){
          cell.scope='col'
          cell.textContent=tr(value,columnES[value]??value)
        }else if(view.value==='evidence'&&typeof value==='string'&&value.includes('@')){
          const button=document.createElement('button')
          button.textContent=value
          button.onclick=()=>{
            const line=Number(value.split('@')[1])
            const rows=source.value.split('\n')
            const start=rows.slice(0,line-1).reduce((a,s)=>a+s.length+1,0)
            source.focus()
            source.setSelectionRange(start,start+rows[line-1].length)
            source.scrollTop=Math.max(0,(line-3)*parseFloat(getComputedStyle(source).lineHeight))
          }
          cell.append(button)
        }else cell.textContent=String(value??'')
        row.append(cell)
      }
    }
  }else t.textContent=tr('No entries','Sin registros')
  $('data').replaceChildren(t)
}
// The optional Forest presentation policy only receives detached output nodes.
function outputCopy(svg){
  const copy=svg.cloneNode(true)
  globalThis.forestInk?.(copy)
  return copy
}
function renderSvg(graph,preview=false){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  function add(name,attrs,text){
    const el=document.createElementNS(svg.namespaceURI,name)
    for(const [key,value] of Object.entries(attrs)) el.setAttribute(key,value)
    if(text!==undefined) el.textContent=text
    el.dataset.ref=current
    svg.append(el)
    return el
  }
  svg.setAttribute('viewBox','0 0 '+graph.width+' '+graph.height)
  svg.setAttribute('role','img')
  svg.setAttribute('aria-label',view.value)
  function label(x,y,text,limit){
    const chars=Array.from(text)
    const el=add('text',{x,y,'font-size':13,'font-family':'monospace',fill:'#15374b'},chars.length>limit?chars.slice(0,limit-1).join('')+'…':text)
    const title=document.createElementNS(svg.namespaceURI,'title')
    title.textContent=text
    el.append(title)
    return el
  }
  let current
  if(graph.blocks){
    current='@legend'
    label(16,20,tr('Experimental · repeated ID = same entity or store','Experimental · ID repetido = misma entidad o depósito'),90)
    label(16,40,tr('Repeat i/n · all flows included','Repetición i/n · incluye todos los flujos'),90)
    for(const block of graph.blocks){
      current=block.id
      add('rect',{x:block.x,y:block.y,width:block.w,height:block.h,rx:8,fill:'#fff',stroke:'#91a7b3','stroke-dasharray':'5 3','data-block':block.id})
    }
  }
  const bubbles=new Map()
  current='@legend'
  if(view.value!=='modules'){
    const legend=tr('Oval = process · rectangle = external entity · parallel lines = store · arrow = flow',
      'Óvalo = proceso · rectángulo = entidad externa · líneas paralelas = almacén · flecha = flujo')
    add('desc',{},legend)
    if(preview)$('legend').textContent+=' · '+legend
  }
  for(const n of graph.nodes){
    current=n.id
    const key=n.instance??n.id, cx=n.x+n.w/2, cy=n.y+n.h/2
    const style={'data-instance':key,'data-kind':n.kind,fill:'#f2fbfa',stroke:'#124f50','stroke-width':2}
    const right=n.x+n.w, bottom=n.y+n.h
    if(n.kind==='store'){
      add('path',{...style,fill:'none',d:'M'+n.x+' '+n.y+'H'+right+'M'+n.x+' '+bottom+'H'+right})
    }else if(n.kind==='entity'||n.kind==='module'){
      add('rect',{...style,x:n.x,y:n.y,width:n.w,height:n.h,rx:n.kind==='module'?6:0})
    }else{
      bubbles.set(key,n)
      add('ellipse',{...style,cx,cy,rx:n.w/2,ry:n.h/2})
    }
    const center=(dy,text)=>label(cx,cy+dy,text,Math.floor(n.w*(bubbles.has(key) ? .76 : .9)/8)).setAttribute('text-anchor','middle')
      if(['entity','store'].includes(n.kind)&&n.ordinal>1)
        add('path',{d:'M'+(right-16)+' '+n.y+'l16 16',stroke:style.stroke,'stroke-width':2})
    center(n.total>1?-13:-5,result.numbers[n.id]??n.id)
    center(n.total>1?5:13,n.label)
    if(n.total>1) center(23,tr('repeat ','copia ')+n.ordinal+'/'+n.total)
  }
  function port(key,[x,y]){
    const n=bubbles.get(key)
    if(!n)return [x,y]
    const v=2*(y-n.y)/n.h-1
    return [n.x+n.w/2*(1+(x===n.x?-1:1)*Math.sqrt(Math.max(0,1-v*v))),y]
  }
  for(const r of graph.routes){
    current=r.id
    const from=r.fromInstance??r.source,to=r.toInstance??r.target
    const points=[port(from,r.points[0]),...r.points.slice(1,-1),port(to,r.points.at(-1))]
    add('polyline',{'data-from':from,'data-to':to,points:points.join(' '),stroke:'#345974',fill:'none','stroke-width':2})
    const [x,y]=points.at(-1)
    const tail=x+10*Math.sign(r.points.at(-2)[0]-x)
    add('polygon',{points:[x+','+y,tail+','+(y-5),tail+','+(y+5)].join(' '),fill:'#345974'})
    label(r.labelBox.x,r.labelBox.y+15,result.views[view.value].flows.find(f=>f.id===r.id)?.label??(r.id+' / '+r.term),19)
  }
  return svg
}
function resize(){
  if(!image)return
  const box=image.viewBox.baseVal
  image.setAttribute('width',Math.round(box.width*zoom))
  image.setAttribute('height',Math.round(box.height*zoom))
}
function render(){
  const key=view.value,g=result.views?.[key]
  paper=null
  canvas.classList.remove('named')
  $('paperNotice').hidden=true
  $('eventBook').disabled=!result.ir?.flows.length||!result.ir.flows.every(f=>f.label)||result.diagnostics.some(d=>d.severity==='error')
  $('named').disabled=!g||key==='modules'||result.diagnostics.some(d=>d.severity==='error')
  delete canvas.dataset.placeholder
  $('projection').textContent=viewName(key)+(g?' · '+g.nodes.length+tr(' nodes',' nodos')+' · '+g.flows.length+tr(' edges',' conexiones'):'')
  $('mmd').disabled=!g?.nodes.length||result.diagnostics.some(d=>d.severity==='error')
  $('mmd').title=$('mmd').disabled?tr('Choose a valid graph','Seleccionar un gráfico válido'):tr('Canonical flowchart','Grafo canónico')
  if(!g||g.flows.length>500||g.nodes.length>300){
    document.querySelector('main').classList.remove('wide')
    $('wide').setAttribute('aria-pressed','false')
  }
  image=null
  $('modes').hidden=true
  $('tools').hidden=true
  $('find').value=''
  $('scope').textContent=''
  $('ids').replaceChildren()
  $('legend').replaceChildren()
  $('maintenance').setAttribute('aria-pressed',String(source.value===maintenanceText))
  $('purchases').setAttribute('aria-pressed',String(source.value===purchaseText))
  $('libraryCase').setAttribute('aria-pressed',String(source.value===libraryText))
  canvas.replaceChildren()
  $('back').disabled=!historyStack.length
  $('tableTitle').textContent=g?tr(...labels.tableTitle):viewName(key)
  if(g){
    table(g.flows.map(({id,source,target,term,label})=>({id,name:label??id,source,target,term})))
    if(g.flows.length<=500&&g.nodes.length<=300){
      $('modes').hidden=key!=='preliminary'&&!key.startsWith('detail/')
      geometry=!$('modes').hidden&&$('aliases').checked?hybrid(g):layout(g)
      $('references').hidden=$('rings').hidden=key==='modules'
      $('paging').hidden=!geometry.blocks
      $('legend').textContent=geometry.blocks?
        tr('Repeat i/n = same canonical ID. Extra occurrences: ','Copia i/n = mismo ID canónico. Apariciones adicionales: ')+geometry.copies+
        tr('. Full diagram. Use arrows to center events.','. Diagrama completo. Las flechas centran eventos.'):
        (geometry.fallback?tr('Canonical fallback · ','Vista canónica · ')+geometry.fallback:tr('Canonical diagram','Diagrama canónico'))
      cellIndex=0
      updateCounter()
      const business=g.flows.some(f=>f.label)
      if(business&&!$('named').disabled&&!$('aliases').checked){
        paper=makePaper(g)
        if(!paper.ok)explainPaper(paper)
      }
      image=paper?.ok?paper.svg:renderSvg(geometry,true)
      $('tools').hidden=false
      for(const id of ['find','locate','clear']) $(id).hidden=false
      for(const item of [...g.nodes,...g.flows]) $('ids').append(new Option(item.id,item.id))
      resetFocus()
      canvas.append(image)
      if(paper?.ok){
        if(!paper.manual&&!inkFits(image)){
          paper={...paper,ok:false,reason:'TEXT'}
          explainPaper(paper)
          image=renderSvg(geometry,true)
          canvas.replaceChildren(image)
        }else{
          canvas.classList.add('named')
          $('legend').textContent=tr('Named A4 · ','A4 con nombres · ')+paper.minPt.toFixed(2)+' pt · '+paper.copies+(paper.copies===1?tr(' copy',' copia'):tr(' copies',' copias'))
          for(const id of ['find','locate','clear']) $(id).hidden=true
          zoom=Math.min(4,Math.max(1,(canvas.clientWidth-3)/image.viewBox.baseVal.width))
        }
      }
      resize()
    } else canvas.textContent=tr('Graph limit. Use table.','Límite gráfico. Consultar tabla.')
  } else {
    table(result[key]??[])
    if(['decisions','calls','review','evidence','structure'].includes(key)){
      $('scope').textContent=result.design.status==='blocked'?
        tr('Blocked · resolve errors','Bloqueado · resolver errores'):
        tr('Review responsibilities and shared state','Revisar responsabilidades y estado compartido')
    }
  }
  for(const id of ['svg','a4','rings','references','less','more']) $(id).disabled=!image
  if(g?.flows.some(f=>f.label)) $('a4').disabled=true
  globalThis.taller?.check(paper)
}
function run(){
  const previous=view.value
  invalidate()
  status('pending',tr('Analyzing…','Analizando…'))
  source.setAttribute('aria-busy','true')
  try{result=analyze(source.value)}finally{source.removeAttribute('aria-busy')}
  dirty=false
  $('json').disabled=false
  const failed=result.diagnostics.some(d=>d.severity==='error')
  status(failed?'error':'ready',failed?tr('Fix errors','Corregir errores')+' · '+result.diagnostics.length:
    result.diagnostics.length||result.checks?.length?tr('Review observations','Revisar observaciones')+' · '+(result.diagnostics.length+(result.checks?.length??0)):
    tr('Analysis complete','Análisis completo'))
  if(!result.ir)canvas.dataset.placeholder=tr('Select a diagnostic to locate the source.','Elegir un diagnóstico para localizar la declaración.')
  for(const d of result.diagnostics){
    const button=document.createElement('button')
    const hints={
      LEX:['Check quotes and escapes','Revisar comillas y escapes'],
      REFERENCE:['Check ID and declaration type','Revisar ID y tipo de declaración'],
      SYNTAX:['Check missing or misplaced field','Revisar campo faltante o desplazado'],
      STATEMENT:['Unknown declaration','Declaración desconocida'],
      DUPLICATE:['ID already declared','ID ya declarado'],
      ENDPOINT:['Check allowed endpoints','Revisar extremos permitidos'],
      MISSING_BOUNDARY:['Detail lacks a parent flow','Falta un flujo del padre en el detalle'],
      EXTRA_BOUNDARY:['Unexpected detail flow','Flujo adicional en detalle'],
      SPLIT_MISMATCH:['Check record order, direction and peer','Revisar orden del registro, dirección y contraparte'],
      STORE_ACCESS:['Check store reads and writes','Revisar lecturas y escrituras del depósito'],
      LIMIT:['Source exceeds 262144 units','Fuente superior a 262144 unidades']
    }
    const hint=tr(...(hints[d.code]??['Review this declaration','Revisar esta declaración']))
    button.textContent=d.line+':'+d.column+' · '+d.code+' '+String(d.value??'').slice(0,90)+' · '+hint
    button.onclick=()=>{
      const offset=source.value.split('\n').slice(0,d.line-1).reduce((a,l)=>a+l.length+1,0)
      source.focus()
      source.setSelectionRange(offset+d.column-1,offset+d.end-1)
      source.scrollTop=Math.max(0,(d.line-3)*parseFloat(getComputedStyle(source).lineHeight))
    }
    $('issues').append(button)
  }
  view.replaceChildren()
  if(!result.ir)return
  const keys=[...Object.keys(result.views),'matrix','checks','names','flowIndex','splits','dictionary','structure','decisions','calls','review','evidence']
  for(const key of keys) view.add(new Option(viewName(key),key))
  view.value=keys.includes(previous)?previous:'context'
  view.dataset.current=view.value
  view.disabled=false
  zoom=1
  render()
}
view.onchange=()=>{
  $('lesson').hidden=true
  historyStack.push([view.dataset.current,zoom,canvas.scrollLeft,canvas.scrollTop,cellIndex])
  view.dataset.current=view.value
  zoom=1
  render()
  canvas.scrollTo(0,0)
}
$('back').onclick=()=>{
  $('lesson').hidden=true
  const [key,z,x,y,savedCell]=historyStack.pop()
  view.value=view.dataset.current=key
  zoom=z
  render()
  cellIndex=savedCell
  updateCounter()
  canvas.scrollTo(x,y)
}
function download(ext,text){
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([text],{type:'application/octet-stream'}))
  link.download='model.'+ext
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
$('save').onclick=()=>{
  download('dfd',source.value)
  savedText=source.value
  requested=true
  syncFile()
}
$('mmd').onclick=()=>download('mmd',toMermaid(result,view.value))
$('json').onclick=()=>download('json',JSON.stringify(result,null,2))
$('references').onclick=()=>previewA4(true,true)
$('rings').onclick=()=>previewA4(true)
$('a4').onclick=()=>previewA4(false)
function previewA4(rings,separate=false){
  const plan=rings?ringPlan(result.views[view.value],separate):null
  if(rings&&!plan.ok){alert('A4 / '+plan.reason);return}
  if(!geometry)return
  const preview=window.open('','_blank')
  if(!preview){alert(tr('Allow the preview window','Permita abrir la vista previa'));return}
  preview.opener=null
  const doc=preview.document, full=rings?ringSvg(plan):renderSvg(geometry)
  doc.title='DFDForge / A4'
  const style=doc.createElement('style')
  style.textContent='@page{size:297mm 210mm;margin:0}body{margin:0;background:#e1ebef;font:16px system-ui}header{padding:12px;color:#142d42}button{padding:8px;margin-right:10px}main{background:white;box-sizing:border-box;width:297mm;height:210mm;padding:10mm}svg{display:block;width:277mm;height:190mm}@media print{header{display:none}main,body{background:transparent}}'
  doc.head.append(style)
  const bar=doc.createElement('header'), sheet=doc.createElement('main'), print=doc.createElement('button')
  print.textContent=tr('Print draft / PDF','Imprimir borrador / PDF')
  print.onclick=()=>preview.print()
  const pt=13*Math.min(277/geometry.width,190/geometry.height)*72/25.4
  const {crossings,shared,nodeHits,labelHits,boxHits}=geometry.metrics
  const shortened=[...full.querySelectorAll('text')].some(t=>t.textContent.endsWith('.'))
  const failed=pt<9||crossings||shared||nodeHits||labelHits||boxHits||shortened
  bar.append(print,(failed?tr('Check required','Revisar'):tr('Draft','Borrador'))+
    ' | A4 · 10 mm · '+pt.toFixed(2)+' pt · '+crossings+tr(' crossings',' cruces')+
    ' · '+(shared+nodeHits+labelHits+boxHits)+tr(' conflicts',' conflictos')+
    (shortened?tr(' · Possible abbreviation',' · Posible abreviatura'):''))
  globalThis.forestInk?.(full)
  sheet.append(full)
  doc.body.append(bar,sheet)
  if(rings){
    const overflow=[...full.querySelectorAll('text')].some(t=>{
      const b=t.getBBox()
      return b.x<0||b.x+b.width>Number(t.dataset.right||276)||b.y<0||b.y+b.height>190
    })
    if(overflow){
      sheet.remove()
      bar.textContent=tr('A4 failed: legend overflow','A4: leyenda demasiado larga')
    }else{
      print.textContent=tr('Print rings / PDF','Imprimir anillos / PDF')
      bar.replaceChildren(print,' A4 / 9.21 pt / '+plan.routes.length+tr(' flows',' flujos'))
      bar.append(' / '+plan.visual+tr(' symbols',' simbolos')+' / '+plan.copies+
        tr(' copies',' copias')+' / '+tr('Max. connections: ','Conexiones maximas: ')+plan.maxLoad)
      if(plan.splitReason)bar.append(tr(' / Without copies: ',' / Sin copias: ')+plan.splitReason)
      if(separate){
        const save=doc.createElement('button')
        save.textContent=tr('Save external references','Guardar referencias externas')
        save.id='saveReferences'
        save.onclick=()=>{
          const url=URL.createObjectURL(new Blob([JSON.stringify(plan.references,null,2)],{type:'application/json'}))
          const link=doc.createElement('a')
          link.href=url
          link.download='references.json'
          link.click()
          setTimeout(()=>URL.revokeObjectURL(url),1000)
        }
        bar.append(tr(' / Not self-contained. ',' / Requiere tabla aparte. '),save)
      }
    }
  }
}
$('svg').onclick=()=>{
  if(paper?.ok){
    const full=outputCopy(paper.svg)
    full.setAttribute('width',full.viewBox.baseVal.width+'mm')
    full.setAttribute('height',full.viewBox.baseVal.height+'mm')
    download('svg',new XMLSerializer().serializeToString(full))
    return
  }
  const full=renderSvg(geometry)
  const description=full.querySelector('desc')??document.createElementNS(full.namespaceURI,'desc')
  const symbols=description.textContent
  description.textContent=viewName(view.value)+' · '+tr('Arrows carry ID / term. Repeated symbols share their canonical ID.','Flechas con ID / término. Los símbolos repetidos comparten ID canónico.')
  if(symbols)description.textContent+=' '+symbols
  globalThis.forestInk?.(full)
  full.prepend(description)
  full.setAttribute('width',geometry.width)
  full.setAttribute('height',geometry.height)
  download('svg',new XMLSerializer().serializeToString(full))
}
let geometry,drag,cellIndex=0
function updateCounter(){
  const block=geometry.blocks?.[cellIndex]
  if(!block)return
  $('counter').textContent=block.id+' · '+(cellIndex+1)+' / '+geometry.blocks.length
  $('detail').disabled=!result.views['event/'+block.id]
}
function goCell(index){
  if(!geometry.blocks?.length)return
  cellIndex=(index+geometry.blocks.length)%geometry.blocks.length
  const box=geometry.blocks[cellIndex]
  resetFocus()
  $('find').value=box.id
  zoom=Math.max(.85,Math.min(1,(canvas.clientWidth-12)/box.w))
  resize()
  centerAt(box.x+box.w/2,box.y+box.h/2)
  updateCounter()
}
$('wide').onclick=()=>{
  const active=document.querySelector('main').classList.toggle('wide')
  $('wide').setAttribute('aria-pressed',String(active))
  if(paper?.ok)$('fit').click()
  else if(geometry.blocks)goCell(cellIndex)
}
$('aliases').onchange=()=>{
  zoom=1
  render()
  if(geometry.blocks)goCell(0)
  else canvas.scrollTo(0,0)
}
$('prevCell').ariaLabel='Previous cell / Celda anterior'
$('nextCell').ariaLabel='Next cell / Celda siguiente'
$('prevCell').onclick=()=>goCell(cellIndex-1)
$('nextCell').onclick=()=>goCell(cellIndex+1)
$('detail').onclick=()=>{
  const id=geometry.blocks[cellIndex].id
  view.value=result.views['detail/'+id]?'detail/'+id:'event/'+id
  view.onchange()
}
function centerAt(x,y){
  if(globalThis.forestCamera)return forestCamera.focus(x,y)
  canvas.scrollTo(x*zoom-canvas.clientWidth/2,y*zoom-canvas.clientHeight/2)
}
function scaleTo(next){
  const x=(canvas.scrollLeft+canvas.clientWidth/2)/zoom
  const y=(canvas.scrollTop+canvas.clientHeight/2)/zoom
  zoom=next
  resize()
  centerAt(x,y)
}
$('more').onclick=()=>scaleTo(Math.min(paper?.ok?10:3,zoom*1.4))
$('less').onclick=()=>scaleTo(Math.max(.01,zoom/1.4))
$('fit').onclick=()=>{
  if(!image)return
  zoom=paper?.ok?Math.min(4,(canvas.clientWidth-4)/image.viewBox.baseVal.width,((canvas.closest(".fg-viewport")?canvas.clientHeight:window.innerHeight*.59)-4)/image.viewBox.baseVal.height):Math.min(1,(canvas.clientWidth-4)/geometry.width,((canvas.closest(".fg-viewport")?canvas.clientHeight:window.innerHeight*.59)-4)/geometry.height)
  resize()
  canvas.scrollTo(0,0)
}
function resetFocus(){
  if(!image)return
  for(const el of image.children) el.removeAttribute('opacity')
  $('scope').textContent=tr('All flows','Todos los flujos')+' · '+geometry.routes.length+
    ' · '+(paper?.issues?.length?'?':paper?.ok?paper.crossings:geometry.metrics.crossings)+' '+tr('crossings','cruces')
}
$('clear').onclick=()=>{
  $('find').value=''
  resetFocus()
}
$('locate').onclick=()=>{
  if(!image)return
  resetFocus()
  const id=$('find').value.trim()
  const node=geometry.nodes.find(n=>n.id===id)
  const flow=geometry.routes.find(r=>r.id===id)
  if(!node&&!flow){
    $('scope').textContent+=tr(' · ID not found',' · ID desconocido')
    return
  }
  const related=flow?[flow]:geometry.routes.filter(r=>r.source===id||r.target===id)
  const active=new Set([id,...related.flatMap(r=>[r.id,r.source,r.target])])
  for(const el of image.children) if(el.dataset.ref!=='@legend'&&!active.has(el.dataset.ref)) el.setAttribute('opacity','.16')
  const box=node??flow.labelBox
  if(geometry.blocks){
    const index=geometry.blocks.findIndex(b=>box.x>=b.x&&box.x<b.x+b.w&&box.y>=b.y&&box.y<b.y+b.h)
    if(index>=0){cellIndex=index;updateCounter()}
  }
  zoom=1
  resize()
  centerAt(box.x+box.w/2,box.y+box.h/2)
  $('scope').textContent=tr('Highlighted','Resaltados')+' '+related.length+'/'+geometry.routes.length+
    ' · '+(flow?flow.source+' → '+flow.target+' · '+flow.term:node.label)+' · '+tr('Full SVG export','Exportación SVG completa')
}
$('find').onkeydown=e=>{if(e.key==='Enter') $('locate').click()}
canvas.onpointerdown=e=>{
  if(e.pointerType!=='mouse'||e.button!==0)return
  drag=[e.clientX+canvas.scrollLeft,e.clientY+canvas.scrollTop]
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{if(drag)canvas.scrollTo(drag[0]-e.clientX,drag[1]-e.clientY)}
canvas.onlostpointercapture=()=>{drag=null}
$('lang').onchange=localize

$('run').onclick=run
let savedText='',requested=false,cursor=0,version=0
const revisions=[]
function syncFile(){
  $('undo').disabled=cursor===0
  $('redo').disabled=cursor===revisions.length-1
  $('fileState').textContent=source.value!==savedText?tr('Unsaved changes','Cambios sin guardar'):
    requested?tr('Download requested · verify file','Descarga solicitada · verificar archivo'):
      tr('No local edits','Sin cambios locales')
}
function installText(text){
  source.value=text
  version++
  revisions.length=0
  revisions.push(source.value)
  cursor=0
  savedText=source.value
  requested=false
  syncFile()
}
source.oninput=()=>{
  if(source.value===revisions[cursor])return
  version++
  revisions.splice(cursor+1)
  revisions.push(source.value)
  if(revisions.length>40)revisions.shift()
  cursor=revisions.length-1
  invalidate()
  syncFile()
}
function restore(delta){
  if(revisions[cursor+delta]===undefined)return
  cursor+=delta
  version++
  source.value=revisions[cursor]
  invalidate()
  syncFile()
  source.focus()
}
$('undo').onclick=()=>restore(-1)
$('redo').onclick=()=>restore(1)
function replaceAllowed(){
  return source.value===savedText||confirm(tr('Replace unsaved edits?','¿Reemplazar cambios sin guardar?'))
}
$('fresh').onclick=()=>{
  if(!replaceAllowed())return
  installText('system "Seed desk"\nentity visitor "Visitor"\nterm request = text\nterm receipt = text\nevent record on form "Record request"\nflow form visitor -> record : request\nflow reply record -> visitor : receipt\n')
  run()
  source.focus()
}
$('open').onclick=()=>$('file').click()
$('file').onchange=async()=>{
  const file=$('file').files[0]
  $('file').value=''
  if(!file)return
  const before=++version
  try{
    if(file.size>1048576)throw Error('size')
    const text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())
    if(text.length>262144||text.includes('\0'))throw Error('size')
    if(before!==version||!replaceAllowed())return
    installText(text)
    run()
  }catch{
    if(before===version)$('status').textContent=tr('Check UTF-8, size and file contents','Revisar UTF-8, tamaño y contenido')
  }
}
document.addEventListener('keydown',event=>{
  if(!(event.ctrlKey||event.metaKey)||event.altKey||event.isComposing)return
  const key=event.key.toLowerCase()
  const action=key==='s'?'save':key==='enter'?'run':event.target===source?
    (key==='z'?(event.shiftKey?'redo':'undo'):key==='y'?'redo':null):null
  if(action){event.preventDefault();$(action).click()}
})
window.addEventListener('beforeunload',event=>{
  if(source.value!==savedText){event.preventDefault();event.returnValue=true}
})
const suppliesText=await (await fetch('../../examples/supplies.dfd')).text()
const lessonSteps=[
  ['matrix','Compare the workshop request with the scheduled Friday review.','Comparar la solicitud del taller con la revisión programada del viernes.'],
  ['context','Follow the request, receipt and forecast across the system boundary.','Seguir la solicitud, el recibo y la previsión a través de la frontera.'],
  ['event/register','The workshop triggers registration. The journal keeps a copy.','El taller inicia el registro. El depósito guarda una copia.'],
  ['preliminary','Two asynchronous events exchange data through journal.','Dos eventos asincrónicos intercambian datos mediante journal.'],
  ['abstract','One justified group hides the internal journal. Check the three external flows.','Un grupo justificado oculta el depósito interno. Verificar los tres flujos externos.'],
  ['detail/planning','Compare history and forecast with extract and send. Try removing link send after the tour.','Comparar history y forecast con extract y send. Al terminar, probar a quitar link send.'],
  ['dictionary','Inspect the request record and the list of totals.','Examinar el registro request y la lista de totales.'],
  ['modules','Only the declared call appears. Inspect evidence for the analyst’s rationale.','Sólo aparece la llamada declarada. Consultar evidence para rastrear la decisión.']
]
let lessonIndex=0
function showLesson(index){
  lessonIndex=index
  const [key,en,es]=lessonSteps[index]
  view.value=key
  view.onchange()
  $('lesson').hidden=false
  if(image&&canvas.clientWidth/geometry.width>=.56)$('fit').click()
  $('stepText').textContent=(index+1)+' / '+lessonSteps.length+' · '+viewName(key)+' — '+tr(en,es)
  $('previous').disabled=index===0
  $('next').disabled=index===lessonSteps.length-1
  if($('next').disabled)$('stop').focus()
  if($('previous').disabled)$('next').focus()
}
$('tutorial').onclick=()=>{
  if(!replaceAllowed())return
  installText(suppliesText)
  $('aliases').checked=false
  run()
  showLesson(0)
  $('next').focus()
}
$('previous').onclick=()=>showLesson(lessonIndex-1)
$('next').onclick=()=>showLesson(lessonIndex+1)
$('stop').onclick=()=>{$('lesson').hidden=true;view.focus()}
const designText=await (await fetch('../../examples/design.dfd')).text()
const demoText=await (await fetch('../../examples/review50.dfd')).text()
const maintenanceText=await (await fetch('../../examples/mantenimiento.dfd')).text()
const purchaseText=await (await fetch('../../examples/compras.dfd')).text()
const libraryText=await (await fetch('../../examples/biblioteca.dfd')).text()
function businessCase(text,key){
  if(!replaceAllowed())return
  installText(text)
  $('aliases').checked=false
  run()
  view.value=key
  view.onchange()
}
$('maintenance').onclick=()=>businessCase(maintenanceText,'preliminary')
$('purchases').onclick=()=>businessCase(purchaseText,'event/recibir')
$('libraryCase').onclick=()=>businessCase(libraryText,'event/prestar')
const initialText=await (await fetch('../../examples/observatory.dfd')).text()
installText(initialText)
$('instructions').textContent=labels.instructions[0]
$('design').onclick=()=>{
  if(source.value!==initialText&&source.value!==designText&&!confirm(tr('Replace current source?','¿Reemplazar la fuente actual?'))) return
  installText(designText)
  run()
  view.value='decisions'
  view.onchange()
}
$('demo').onclick=()=>{
  if(source.value!==initialText&&source.value!==demoText&&!confirm(tr('Replace current source?','¿Reemplazar la fuente actual?'))) return
  installText(demoText)
  run()
  view.value='preliminary'
  view.onchange()
  $('find').value='event17'
  $('locate').click()
}
if(location.hash==='#observatory')run()
else{
  $('lang').value='ES'
  localize()
  businessCase(purchaseText,'event/recibir')
}

function makePaper(g,key=view.value){
  if(g.flows.some(f=>!f.label))return {ok:false,reason:'UNNAMED',nodes:g.nodes.length,flows:g.flows.length}
  const indexed=globalThis.taller?.indexed()&&key===view.value&&['preliminary','abstract'].includes(key)
  let plan=browserPlan(g,result.numbers,globalThis.taller?.expanded()&&key===view.value,indexed,key===view.value&&key==='preliminary'&&globalThis.taller?.wide())
  if(indexed&&!plan.ok){
    const limits=browserPlan(g,result.numbers,false).limits
    return {...plan,limits,nodes:g.nodes.length,flows:g.flows.length}
  }
  if(plan.ok&&globalThis.taller)plan=globalThis.taller.position(plan,key)
  if(!plan.ok)return plan
  return {...plan,svg:namedSvg(plan,result.ir.system,viewName(key),$('lang').value==='ES')}
}
function indexBudget(graph){
  const ctx=document.createElement('canvas').getContext('2d')
  ctx.font='100px Arial'
  const entries=[...graph.nodes,...graph.flows]
  const area=entries.reduce((sum,n,i)=>sum+(ctx.measureText((i+1)+' '+n.label).width*3.175/100+2)*4.85,0)
  return entries.length+' referencias · '+Math.ceil(area)+' mm² estimados. '+[[277,190],[190,277]].map(([w,h],i)=>{
    const available=h-22
    // Complete columns at the sides, plus full-width rows beyond the ring.
    const slots=Math.floor((w-150)/46)*Math.floor(150/4.85)+Math.floor(w/46)*Math.floor((available-150)/4.85)
    return (i?'Vertical':'Horizontal')+' · hasta '+slots+' filas'
  }).join('. ')+'. Plantilla con círculo de 150 mm, columnas de 46 mm y una línea por nombre como mínimo.'
}
function printSectors(){
  if(dirty||globalThis.taller.pending())return alert('Analizá la fuente y resolvé las divergencias antes de imprimir.')
  const graph=result.views.preliminary
  const tasks=graph.nodes.filter(n=>n.kind==='event')
  const ids=new Set(tasks.map(t=>t.id))
  if(graph.flows.some(f=>ids.has(f.source)===ids.has(f.target)))return alert('Hay flujos que no admiten separación por evento. Usá la vista integral.')
  const buckets=new Map(),sheets=[],rows=[]
  for(const t of tasks){
    const group=result.ir.groups.find(g=>g.members.includes(t.id))?.id||'Sin grupo'
    if(!buckets.has(group))buckets.set(group,[])
    buckets.get(group).push(t.id)
  }
  const check=svg=>{
    svg.style.position='absolute'
    svg.style.visibility='hidden'
    document.body.append(svg)
    const ok=inkFits(svg)
    svg.remove()
    svg.removeAttribute('style')
    return ok
  }
  for(const [group,remaining] of buckets)while(remaining.length){
    const number=sheets.length+1
    let done=false
    for(let k=Math.min(4,remaining.length);k>=1;k--){
      const take=new Set(remaining.slice(0,k))
      const flows=graph.flows.filter(f=>take.has(f.source)||take.has(f.target))
      const used=new Set(flows.flatMap(f=>[f.source,f.target]))
      const nodes=graph.nodes.filter(n=>used.has(n.id))
      if([...take].some(id=>!used.has(id)))continue
      const plan=browserPlan({nodes,flows},result.numbers,false,k>1)
      if(!plan.ok||plan.portrait||plan.scale>1||plan.minPt<9)continue
      const svg=globalThis.taller.paint(namedSvg(plan,result.ir.system,'Sector '+number+' · '+group+' · '+k+' evento(s)',true))
      if(!check(svg))continue
      sheets.push({...plan,svg})
      for(const [i,f] of flows.entries())rows.push([k>1?number+' / '+(i+1):String(number),group,f.id,f.source,f.target,f.label])
      remaining.splice(0,k)
      done=true
      break
    }
    if(!done)return alert('Sector sin hoja válida en '+remaining[0]+'. Conservá el SVG integral.')
  }
  if(!rows.length||new Set(rows.map(r=>r[2])).size!==graph.flows.length||rows.length!==graph.flows.length)return alert('Revisá los identificadores de flujo.')
  const index=[]
  for(let i=0;i<rows.length;i+=30){
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg')
    svg.setAttribute('viewBox','0 0 277 190')
    function label(x,y,value,bold=false){
      const t=document.createElementNS(ns,'text')
      t.setAttribute('x',x)
      t.setAttribute('y',y)
      t.setAttribute('font-family','Arial')
      t.setAttribute('font-size','3.35')
      if(bold)t.setAttribute('font-weight','700')
      t.setAttribute('fill',bold?'#11685c':'#17374e')
      t.textContent=value
      svg.append(t)
    }
    label(1,5,'Índice '+(index.length+1)+' · '+rows.length+' flujos en '+sheets.length+' sectores · S / Nº indica sector y número local de flecha cuando se usa índice',true)
    const data=[['S / Nº','Rama','Flujo','Origen','Destino','Nombre'],...rows.slice(i,i+30)]
    data.forEach((row,j)=>row.forEach((v,c)=>label([1,17,54,99,140,181][c],14+5.62*j,v,j===0)))
    if(!check(svg))return alert('El índice excede el área de impresión. Revisá los nombres e identificadores.')
    index.push({svg,minPt:3.35*72/25.4})
  }
  printNamed([...index,...sheets],'Cuaderno por sectores','sector')
}
function explainPaper(p){
  const notice=$('paperNotice')
  const cause={
    INDEX_CAPACITY:'Las dos columnas no admiten esta cantidad de referencias',
    INDEX_GEOMETRY:'Sin solución concéntrica con referencias',
    INDEX_HEIGHT:'La leyenda supera la altura imprimible',
    INDEX_WIDTH:'La leyenda supera el ancho disponible',
    UNNAMED:tr('Add a caption to each flow','Agregá un nombre a cada flujo'),
    CAPACITY:tr('First layout limit: 7 processes, 30 flows or 14 connections per symbol','Límite del primer trazado: 7 procesos, 30 flujos o 14 conexiones por símbolo'),
    GEOMETRY:tr('Route conflicts','Conflictos de trazado'),
    LABELS:tr('No space for labels','Falta espacio para etiquetas'),
    TEXT:tr('Text outside the print area or overlapping','Texto fuera del área o superpuesto'),
    ISOLATED:tr('Disconnected symbol','Símbolo aislado')
  }
  notice.hidden=false
  notice.textContent=tr('Named A4 unavailable. ','A4 con nombres no disponible. ')+(cause[p.reason]??p.reason)+
    ' · '+p.nodes+tr(' nodes',' nodos')+' · '+p.flows+tr(' flows',' flujos')+
    (p.maxLoad?' · '+tr('peak connections ','máximo de conexiones ')+p.maxLoad:'')+
    (p.crossings!=null?' · '+p.crossings+tr(' crossings',' cruces')+' · '+p.conflicts+tr(' conflicts',' conflictos'):'')+
    (p.units?' · '+p.units+tr(' lanes, available pitch ',' carriles, paso disponible ')+
      p.pitch.toFixed(2)+tr(' mm landscape / ',' mm horizontal / ')+p.portraitPitch.toFixed(2)+
      tr(' mm portrait. Minimum lane pitch 6.2 mm for process bands',' mm vertical. Paso mínimo de 6,2 mm para bandas de procesos'):'')+
    (p.bound?' · '+tr('at least ','al menos ')+p.bound+tr(' copies required by edge count',' copias por cota de aristas'):'')+
    tr('. Open an event or group. The full view remains available.','. Abrí un evento o grupo. La vista completa sigue disponible.')
  if(p.limits){
    if(globalThis.taller&&view.value==='preliminary'){
      const button=document.createElement('button')
      button.textContent=globalThis.taller.wide()?'Volver al diagnóstico A4':'Explorar anillos en SVG ampliado'
      button.onclick=()=>globalThis.taller.toggleWide()
      const book=document.createElement('button')
      book.id='sectorBook'
      book.textContent='Cuaderno A4 por sectores · varias hojas'
      book.onclick=printSectors
      const budget=document.createElement('p')
      budget.textContent=indexBudget(result.views.preliminary)
      notice.append(button,book,budget)
    }
    const block=document.createElement('p')
    block.textContent='A 9 pt, el trazado con nombres requiere al menos '+Math.ceil(p.limits[0].minArea)+' mm² de círculos y rótulos. '+p.limits.map((v,i)=>(i?'Vertical':'Horizontal')+' · '+v.area+' mm² útiles · '+Math.ceil(v.diameterSum)+' mm de diámetros para '+Math.floor(v.capacity)+' mm de circunferencia inscrita').join('. ')+'. Cotas del motor, sin contar terminadores ni almacenes.'
    notice.append(block)
  }
  const group=result.ir.groups.find(g=>'group/'+g.id===view.value)
  const choices=Object.keys(result.views).filter(k=>group?
    k.startsWith('event/')&&group.members.includes(k.slice(6)):
    k.startsWith(result.ir.groups.length?'group/':'event/'))
  const links=document.createElement('div')
  links.className='row'
  for(const key of choices){
    const button=document.createElement('button')
    button.textContent=viewName(key)
    button.onclick=()=>{view.value=key;view.onchange()}
    links.append(button)
  }
  if(!group&&result.ir.groups.length){
    const book=document.createElement('button')
    book.id='groupBook'
    book.textContent=tr('Group PDF · ','PDF de grupos · ')+result.ir.groups.length+tr(' pages',' páginas')
    book.onclick=()=>projectionBook('group')
    links.prepend(book)
  }
  notice.append(links)
}
$('named').onclick=()=>{
  if(dirty||!result?.views?.[view.value])return
  const plan=paper??makePaper(result.views[view.value])
  if(!plan.ok){explainPaper(plan);$('paperNotice').scrollIntoView({block:'center'});return}
  printNamed([plan],viewName(view.value))
}
$('eventBook').onclick=()=>projectionBook('event')
function projectionBook(kind){
  if(dirty||!result?.views)return
  const plans=[]
  for(const [key,g] of Object.entries(result.views)){
    if(!key.startsWith(kind+'/'))continue
    const p=makePaper(g,key)
    if(!p.ok){
      view.value=key
      view.onchange()
      explainPaper(p)
      $('paperNotice').scrollIntoView({block:'center'})
      return
    }
    plans.push(p)
  }
  if(plans.length)printNamed(plans,kind==='group'?tr('Groups','Grupos'):tr('Events','Eventos'),kind)
}
function printNamed(plans,title,book=false){
  const preview=window.open('','_blank')
  if(!preview){alert(tr('Allow the preview window','Permita la ventana de vista previa'));return}
  preview.opener=null
  const doc=preview.document
  doc.title='DFDForge · '+title
  const style=doc.createElement('style')
  style.textContent='@page{size:297mm 210mm;margin:0}body{margin:0;background:#e6eef1;font:16px system-ui}header{padding:12px;color:#16344b;position:sticky;left:0}button{background:#05665f;color:white;padding:10px 18px;border:none;border-radius:6px;margin-right:16px;font:inherit;cursor:pointer}main+main{break-before:page}main{width:297mm;height:210mm;box-sizing:border-box;padding:10mm;background:white}svg{display:block;width:277mm;height:190mm}@media print{header{display:none}main,body{background:transparent}}'
  if(plans[0].portrait)style.textContent+='@page{size:210mm 297mm}main{width:210mm;height:297mm}svg{width:190mm;height:277mm}'
  doc.head.append(style)
  const bar=doc.createElement('header'),print=doc.createElement('button')
  print.textContent=tr('Print / Save PDF','Imprimir / Guardar PDF')
  print.onclick=()=>preview.print()
  const plan=plans[0]
  const summary=book==='sector'?plans.length+' hojas con índice y sectores':book?plans.length+(book==='group'?tr(' pages, one per group',' páginas, una por grupo'):tr(' pages, one per event',' páginas, una por evento')):
    plan.flows+tr(' flows',' flujos')+' · '+plan.copies+(plan.copies===1?tr(' copy',' copia'):tr(' copies',' copias'))
  bar.append(print,plan.portrait?tr('A4 portrait · 100% · ','A4 vertical · 100% · '):'A4 · 100% · '+Math.min(...plans.map(p=>p.minPt)).toFixed(2)+' pt · '+summary)
  doc.body.append(bar)
  for(const [index,item] of plans.entries()){
    const sheet=doc.createElement('main')
    const svg=outputCopy(item.svg)
    sheet.append(svg)
    doc.body.append(sheet)
    if(!inkFits(svg)){
      doc.body.replaceChildren(bar)
      bar.textContent=tr('Check text on page ','Revisar texto en la página ')+(index+1)
      return
    }
  }
}
