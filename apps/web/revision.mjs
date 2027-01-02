{
 const palette=['#8bc9ff','#8de2b2','#ffdb72','#77e1ec','#b8abfa','#ffb594','#e5b4ea','#c2e58c','#fca9af']
 let state,prior=[],colors=new Map(),roots=new Map(),current,changes=[]
 const element=(parent,tag,text)=>{
   const e=document.createElement(tag)
   e.textContent=text
   parent.append(e)
   return e
 }
 const prefs=['Entrada externa','Respuesta','Lectura','Escritura']
 let inks=[],positions=new Map(),past=[],future=[],drag
 try{inks=JSON.parse(localStorage.getItem('dfd-inks')||'[]')}catch{}
 const validInk=c=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c)
 if(!Array.isArray(inks)||!inks.every(c=>c===null||validInk(c)))inks=[]
 const pickers=prefs.map((title,i)=>{
   const label=element($('inks'),'label',title+' ')
   const input=element(label,'input','')
   input.type='color'
   input.onchange=()=>{inks[i]=input.value;applyInks()}
   return input
 })
 function applyInks(draw=true){
   pickers.forEach((e,i)=>e.value=inks[i]||['#b72035','#087145','#175cac','#175cac'][i])
   try{localStorage.setItem('dfd-inks',JSON.stringify(inks.map(c=>c||null)))}catch{}
   if(draw&&!dirty)render()
 }
 applyInks(false)
 $('black').onclick=()=>{inks=prefs.map(()=>'#000000');applyInks()}
 $('defaults').onclick=()=>{inks=[];applyInks()}
 $('sectorView').onchange=()=>{$('bands').checked=$('compactSheet').checked=false;if(!dirty)render()}
 $('bands').onchange=()=>{$('sectorView').checked=false;$('compactSheet').checked=false;if(!dirty)render()}
 $('compactSheet').onchange=()=>{$('sectorView').checked=false;$('bands').checked=false;if(!dirty)render()}
 function tint(svg){
   const kinds=new Map([...svg.querySelectorAll('[data-ref]')].map(e=>[e.dataset.ref,e.dataset.kind]))
   for(const line of svg.querySelectorAll('[data-flow]')){
     const a=kinds.get(line.dataset.source),b=kinds.get(line.dataset.target)
     const i=a==='entity'?0:b==='entity'?1:a==='store'?2:b==='store'?3:-1
     const ink=inks[i]??(inks.length===4&&inks.every(c=>c==='#000000')?'#000000':null)
     if(!ink)continue
     line.setAttribute('stroke',ink)
     line.nextElementSibling.setAttribute('fill',ink)
     for(const el of svg.querySelectorAll('[data-label]'))if(el.dataset.label===line.dataset.flow)el.setAttribute('fill',ink)
   }
 }
 function layoutKey(plan,key){return key+'|'+plan.layout+'|'+(plan.scale||1)}
 function position(plan,key){
   const code=layoutKey(plan,key),arr=positions.get(code)
   const base={...plan,code}
   if(!arr||arr.length!==plan.shapes.length||arr.some((p,i)=>p[0]!==plan.shapes[i].n.id))return base
   return moved(base,arr)
 }
 const ctx=document.createElement('canvas').getContext('2d')
 ctx.font='100px Arial'
 function labelBlock(text,width,size){
   const lines=[]
   let line=''
   const measure=s=>ctx.measureText(s).width*size/100
   for(const part of text.split(/\s+/)){
     if(line&&measure(line+' '+part)>width){lines.push(line);line=''}
     line+=(line?' ':'')+part
   }
   lines.push(line)
   return {lines,size,w:Math.max(...lines.map(measure))/2+1.2,h:lines.length*size*.64+.65,bold:false}
 }
 function moved(plan,arr){
   const shapes=plan.shapes.map((s,i)=>({...s,x:arr[i][1],y:arr[i][2]}))
   function endpoint(s,id,p){
     if(s)return shapes[plan.shapes.indexOf(s)]
     const score=q=>q.n.id!==id?Infinity:Math.hypot(q.x-p.x,q.y-p.y)
     const index=plan.shapes.reduce((best,q,i)=>score(q)<score(plan.shapes[best])?i:best,0)
     return shapes[index]
   }
   const edges=plan.records.map(r=>{
     const a=endpoint(r.a,r.f.source,r.u),b=endpoint(r.b,r.f.target,r.v)
     if(plan.layout!=='sectors')return {f:r.f,a,b}
     const shift=(p,from,to)=>({x:p.x+to.x-from.x,y:p.y+to.y-from.y})
     return {f:r.f,a,b,u:shift(r.u,r.a,a),v:shift(r.v,r.b,b)}
   })
   const free=!!globalThis.forestCamera&&shapes.some(s=>s.x-s.w<1||s.y-s.h<15||s.x+s.w>277*(plan.scale||1)-1||s.y+s.h>190*(plan.scale||1)-7)
   const routes=radialRoute(shapes,edges,labelBlock,true,plan.scale||1,!!plan.index,free)
   return {...plan,...routes,manual:true,shapes}
 }
 function check(p){
   if(!p?.ok)return
   const note=$('paperNotice')
   if(p.index&&p.manual&&[...p.shapes,...p.records.map(r=>r.label)].some(s=>s.x-s.w<50||s.x+s.w>227))p.issues.push('columnas de referencias')
   if(p.manual&&p.shapes.some(s=>s.x-s.w<1||s.y-s.h<15||s.x+s.w>p.svg.viewBox.baseVal.width-1||s.y+s.h>p.svg.viewBox.baseVal.height-7))p.issues.push('fuera de la hoja · usá Automático para recuperar la distribución')
   if(p.manual&&!inkFits(p.svg))p.issues.push('texto')
   if(p.manual||p.scale>1||p.layout==='concentric')$('legend').textContent=(p.manual?'Manual': 'Anillos concéntricos')+' · '+p.minPt.toFixed(2)+' pt · '+p.copies+' copias'
   const msg=[]
   if(p.layout==='sectors'){
     $('legend').textContent=(p.manual?'Manual':'Anillos ampliados')+' · '+p.flows+' flujos · '+p.copies+' copias · '+(p.baseline-p.copies)+' copias evitadas frente a sectores separados'
     msg.push('Solo SVG ampliado. No es una hoja A4. Seleccioná un proceso para acercarlo.')
     requestAnimationFrame(()=>{if(paper===p&&!p.manual)$('fit').click()})
   }else if(p.index)$('legend').textContent=(p.manual?'Manual · ':'')+'A4 con referencias en la hoja · '+p.minPt.toFixed(2)+' pt · '+p.copies+' copias'
   else if(p.scale>1)msg.push('SVG ampliado. Los anillos no caben en A4 a 9 pt. Probá Anillos A4 con referencias en la hoja o la alternativa por bandas.')
   else if(!p.manual&&p.layout!=='concentric'&&p.shapes.filter(s=>['event','group'].includes(s.n.kind)).length>1)msg.push('Alternativa A4 por bandas. No se encontró un trazado concéntrico válido.')
   if(p.issues?.length)msg.push('Revisá el movimiento antes de exportar. Conflictos de '+[...new Set(p.issues)].join(', ')+'.')
   if(msg.length){note.hidden=false;note.textContent=msg.join(' ')}
   if(p.layout==='sectors'){
     const focus=element(note,'select','')
     focus.id='focusSector'
     focus.add(new Option('Vista completa',''))
     for(const s of p.shapes.filter(s=>s.n.kind==='event'))focus.add(new Option(result.numbers[s.n.id]+' · '+s.n.label,s.n.id))
     focus.onchange=()=>{
       const s=p.shapes.find(s=>s.n.id===focus.value)
       if(!s)return $('fit').click()
       zoom=2.15
       resize()
       centerAt(s.x,s.y)
     }
     const exit=element(note,'button','Volver al diagnóstico A4')
     exit.onclick=()=>$('sectorView').click()
   }
   if(p.scale>1||p.issues?.length)$('named').disabled=$('compose').disabled=true
   $('posBack').disabled=!past.length
   $('posNext').disabled=!future.length
   if($('dragMode').checked)p.svg.style.cursor='move'
 }
 function commitPosition(next){
   past.push(new Map(positions))
   if(past.length>30)past.shift()
   positions=next
   future=[]
   const previous=zoom
   render()
   if(image){zoom=previous;resize()}
 }
 function revert(from,to){
   if(!from.length||dirty)return
   to.push(positions)
   positions=from.pop()
   render()
 }
 $('posBack').onclick=()=>revert(past,future)
 $('posNext').onclick=()=>revert(future,past)
 $('posReset').onclick=()=>{
   if(dirty||!paper?.ok)return
   const next=new Map(positions)
   next.delete(paper.code)
   commitPosition(next)
 }
 $('dragMode').onchange=()=>{if(!dirty)render()}
 canvas.addEventListener('pointerdown',e=>{
   if(!paper?.ok||dirty||!$('dragMode').checked||e.button!==0||!e.isPrimary)return
   const start=new DOMPoint(e.clientX,e.clientY).matrixTransform(image.getScreenCTM().inverse())
   const index=paper.shapes.findIndex(s=>Math.abs(s.x-start.x)<=s.w&&Math.abs(s.y-start.y)<=s.h)
   if(index<0)return
   e.preventDefault()
   canvas.setPointerCapture(e.pointerId)
   drag={start,index,id:e.pointerId,plan:paper,x:e.clientX,y:e.clientY}
 })
 canvas.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4)return
   const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(image.getScreenCTM().inverse())
   const {plan,index,start}=drag
   const arr=plan.shapes.map(s=>[s.n.id,s.x,s.y])
   const s=plan.shapes[index],box=image.viewBox.baseVal
   arr[index]=globalThis.forestCamera?[s.n.id,s.x+pt.x-start.x,s.y+pt.y-start.y]:[s.n.id,Math.max(s.w+2,Math.min(box.width-s.w-2,s.x+pt.x-start.x)),Math.max(s.h+16,Math.min(box.height-s.h-8,s.y+pt.y-start.y))]
   drag.arr=arr
   const temp=moved(plan,arr)
   const svg=paint(curvedPaths(namedSvg(temp,result.ir.system,viewName(view.value),true),temp))
   image.replaceChildren(...svg.childNodes)
   $('legend').textContent=temp.issues.length?'Revisar · '+temp.issues.join(', '):'Posición manual'
 })
 canvas.addEventListener('pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return
   const {plan,arr}=drag
   drag=null
   if(arr)commitPosition(new Map(positions).set(plan.code,arr))
 })
 canvas.addEventListener('pointercancel',()=>{if(drag){drag=null;render()}})
 document.addEventListener('click',e=>{
   if((drag||paper?.issues?.length)&&e.target.closest('#exportDfd,#svg,#png,#compose,#named,#eventBook,#a4,#rings,#references')){
     e.stopImmediatePropagation()
     alert('Resolvé los conflictos o restablecé la posición automática.')
   }
 },true)
 function reset(){
   if($('printColor'))$('printColor').checked=false
   globalThis.diagramStyles?.load()
   controlDesigns.clear()
   positions.clear();past=[];future=[];drag=null
   state=null
   prior=[]
   colors.clear()
   changes=[]
   $('mono').checked=false
   $('reviewBox').open=false
 }
 function paint(svg){
   tint(svg)
   for(const el of svg.querySelectorAll('ellipse[data-ref]')){
     const root=roots.get(el.dataset.ref)
     if(root)el.setAttribute('fill',$('mono').checked?'#ffffff':colors.get(root))
   }
   return svg
 }
 function review(){
   const tree=$('tree'),list=$('changes')
   const draft=$('draft')
   draft.replaceChildren()
   $('controlEditor').replaceChildren()
   tree.replaceChildren()
   list.replaceChildren()
   if(!result?.ir||dirty){
     $('pending').textContent='Analizá una fuente válida'
     return
   }
   if(view.value.startsWith('detail/')){
     showControl(view.value.slice(7),$('controlEditor'))
     const proposal=structureDraft(result,view.value.slice(7))
     if(!proposal.ok)element(draft,'p','Árbol declarado en la fuente · '+proposal.reason+'. El primer corte se revisa arriba.')
     else{
       for(const c of proposal.choices){
         element(draft,'p',c.kind==='transform'?'Transformación · '+[c.input,c.center,c.output].join(' → '):'Transacción · '+c.selector+' · '+c.criterion)
         for(const b of proposal.branches.filter(b=>b.dispatch===c.id))element(draft,'p',b.condition+' → '+b.destination)
       }
       const boxes=new Map()
       for(const row of proposal.rows){
         const parent=row.via?boxes.get(row.via.caller):draft
         const box=element(parent,'div','')
         boxes.set(row.id,box)
         box.style.cssText='margin:8px 0 4px 18px;border-left:2px solid #187469;padding:6px 12px;background:#edf6f8;overflow-wrap:anywhere'
         if(row.via)element(box,'div',row.via.caller+' → '+row.id+' · '+row.via.id+' ('+row.via.term+')')
         element(box,'b',row.id+' · '+row.responsibility)
         element(box,'div','Paso '+row.step+' · '+row.reason)
       }
     }
   }
   current=snapshot(result.views)
   state??={base:current,log:[]}
   changes=proposals(state.base,current,state.log)
   $('undoDecision').disabled=!prior.length
   $('pending').textContent=changes.length?'Vista propuesta · '+changes.length+(changes.length===1?' nivel sin resolver':' niveles sin resolver'):result.diagnostics.some(d=>d.severity==='error')?'Revisá los errores de frontera o de modelo':'Sin diferencias de proyección'
   const ir=result.ir
   roots=rootsFor(ir)
   const ids=[...new Set(roots.values())]
   const nodes=new Map([...ir.nodes,...ir.groups].map(n=>[n.id,n]))
   function navigate(key,name,depth,color){
     const b=element(tree,'button',name)
     b.style.marginLeft=depth*12+'px'
     b.style.setProperty('--branch',$('mono').checked?'#344454':color)
     b.onclick=()=>{view.value=key;view.onchange();canvas.scrollIntoView({block:'center'})}
   }
   navigate('context','Contexto',0,'#567')
   navigate('preliminary','Preliminar',0,'#567')
   navigate('abstract','Figura 0 · '+ids.length+' procesos',0,'#567')
   element(tree,'p',(ids.length<5||ids.length>9?'Fuera de 7 ± 2. ':'')+'Contrastá cada rama con los propósitos del sistema.')
   for(const [i,root] of ids.entries()){
     if(!colors.has(root))colors.set(root,palette[i%palette.length])
     const picker=element(tree,'input','')
     picker.type='color'
     picker.value=colors.get(root)
     picker.setAttribute('aria-label','Color de '+root)
     picker.onchange=()=>{colors.set(root,picker.value);render()}
     element(tree,'b',' '+root)
     for(const [id,owner] of roots)if(owner===root){
       const n=nodes.get(id)
       const title=result.numbers[id]+' · '+n.label
       if(n.kind==='step'){
         navigate('detail/'+n.parent,title,2,picker.value)
       }else if(n.members)navigate('group/'+id,title,0,picker.value)
       else navigate('event/'+id,title,1,picker.value)
     }
   }
   for(const fix of repairs(state.base,ir)){
     const button=element(list,'button','Proponer en detalle · '+fix.link+' · '+fix.from+' → '+fix.to)
     button.onclick=()=>{
       if(dirty)return alert('Analizá primero la fuente.')
       const lines=source.value.split('\n'),line=lines[fix.line-1]
       const token=lex(line).at(-1)
       if(token.type!=='q'||token.value!==fix.from)return
       lines[fix.line-1]=line.slice(0,token.column-1)+JSON.stringify(fix.to)+line.slice(token.end-1)
       source.value=lines.join('\n')
       source.dispatchEvent(new Event('input'))
       run()
     }
   }
   if(!changes.length)element(list,'p','Sin cambios pendientes. Revisá también los diagnósticos y el balance del modelo.')
   else element(list,'p','El dibujo muestra la propuesta. El rechazo conserva la base anterior y bloquea la exportación. Corregí la fuente o aceptá la nueva versión.')
   for(const change of changes){
     const box=element(list,'article','')
     element(box,'b',(result.views[change.key]?viewName(change.key):change.key)+' · '+change.status)
     for(const row of change.rows){
       const format=v=>v?v.filter(Boolean).join(' · '):'∅'
       element(box,'p',row.id+'  '+format(row.before)+' → '+format(row.after))
     }
     for(const accept of [true,false]){
       const b=element(box,'button',accept?'Aceptar':'Rechazar')
       b.disabled=!accept&&change.status==='rechazada'
       b.onclick=()=>{
         if(dirty)return alert('Analizá los cambios primero.')
         prior.push(state)
         state=decide(state,current,change,accept)
         review()
       }
     }
   }
   if(changes.length)$('reviewBox').open=true
   element(list,'p',state.log.length+' decisiones registradas.')
 }
 $('returnExample').onclick=()=>{
   businessCase(returnExample,'detail/devolver')
   $('reviewBox').open=true
   $('structurePanel').open=true
 }
 $('reportExample').onclick=()=>{
   businessCase(reportExample,'detail/informar')
   $('reviewBox').open=true
   $('structurePanel').open=true
 }
 $('mono').onchange=render
 $('undoDecision').onclick=()=>{if(prior.length&&!dirty){state=prior.pop();review()}}
 $('projectSave').onclick=()=>{
   if(dirty||!result.ir)return alert('Analizá el modelo primero.')
   download('proyecto.json',JSON.stringify({schema:1,formats:['sectorView','compactSheet','bands'].map(k=>$(k).checked),designs:[...controlDesigns],styles:globalThis.diagramStyles?.save(),positions:[...positions],inks,source:source.value,state,colors:[...colors],mono:$('mono').checked,printColor:$('printColor')?.checked}))
 }
 $('projectLoad').onclick=()=>$('projectInput').click()
 $('projectInput').onchange=async e=>{
   const file=e.target.files[0]
   if(!file)return
   e.target.value=''
   try{
     if(file.size>8000000)throw Error()
     const data=JSON.parse(await file.text())
     if(data.schema!==1||typeof data.source!=='string'||!Array.isArray(data.state.log))throw Error()
     const checked=analyze(data.source)
     if(!checked.ir)throw Error()
     const next=new Map(data.colors)
     for(const color of next.values())if(!/^#[\da-f]{6}$/i.test(color))throw Error()
     const diff=proposals(data.state.base,snapshot(checked.views),data.state.log)
     if(diff.some(c=>c.rows.some(r=>r.before&&!Array.isArray(r.before))))throw Error()
     if(!replaceAllowed())return
     const saved=new Map(data.positions||[])
     for(const arr of saved.values())if(!Array.isArray(arr)||arr.some(v=>!Array.isArray(v)||!Number.isFinite(v[1])||!Number.isFinite(v[2])))throw Error()
     installText(data.source)
     for(const [id,d] of data.designs||[])controlDesigns.set(id,d)
     for(const [i,k] of ['sectorView','compactSheet','bands'].entries())$(k).checked=data.formats?.[i]===true
     positions=saved
     globalThis.diagramStyles?.load(data.styles)
     if(Array.isArray(data.inks)&&data.inks.every(c=>c===null||validInk(c))){inks=data.inks;applyInks(false)}
     state=data.state
     colors=next
     $('mono').checked=!!data.mono
     if($('printColor'))$('printColor').checked=data.printColor===true
     run()
   }catch{alert('Proyecto inválido o superior a 8 MB.')}
 }
 $('reportChanges').onclick=()=>{
   if(dirty||!result.ir)return alert('Analizá el modelo primero.')
   download('revision.json',JSON.stringify({changes,decisions:state.log,diagnostics:result.diagnostics},null,2))
 }
 document.addEventListener('click',e=>{
   if(changes.length&&e.target.closest('#svg,#png,#exportDfd,#compose,#named,#eventBook,#references,#rings,#a4,#json,#mmd')){
     e.stopImmediatePropagation()
     $('reviewBox').open=true
     $('reviewBox').scrollIntoView()
     alert('Hay niveles sin resolver. Revisá los cambios o guardá el proyecto con sus divergencias.')
   }
 },true)
 source.addEventListener('input',()=>{$('pending').textContent='Cambios sin analizar'})
 globalThis.taller={wide:()=>$('sectorView').checked,toggleWide:()=>$('sectorView').click(),position,check,indexed:()=> $('compactSheet').checked,expanded:()=>!$('bands').checked,reset,review,paint,pending:()=>changes.length>0}
 render()
}