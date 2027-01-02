// Optional module assembled in the same lexical scope as the local editor.
{
  const dialog=$('assembly'),proof=$('proof'),pageSelect=$('pdfPage')
  const controls=['pdfX','pdfY','pdfWidth','pdfAngle'].map($)
  const mode=$('pdfMode')
  let turns={},observer,bitmap,baseDiagram,serial=60
  const layer=$('layer'),sourceNumber=n=>1+(n-1)%60
  const rotated=async n=>{
    const p=await sourceDoc.getPage(sourceNumber(n))
    return p.getViewport({scale:1,rotation:(p.rotate+(turns[n]||0))%360})
  }
  let order=[],future=[],drag=null
  const mm=72/25.4
  let libraries,reader,original,sourceDoc,diagram,output,epoch=0,timer,history=[],last
  const words=()=>{$('compose').textContent=tr('Insert into PDF','Insertar en PDF')}
  words()
  $('lang').addEventListener('change',words)
  function message(s,error=false){
    $('pdfState').textContent=s
    $('pdfState').dataset.error=String(error)
  }
  const compare=$('pdfCompare'),baseCanvas=$('pdfOriginal')
  function compareView(active){
    baseCanvas.hidden=!active
    proof.hidden=active
    compare.setAttribute('aria-pressed',String(active))
    compare.textContent=active?tr('Show copy','Ver copia'):tr('Show original','Ver original')
    $('pdfSave').disabled=active||!output
  }
  compare.onclick=()=>compareView(baseCanvas.hidden)
  function discard(){
    epoch++
    cancelWrite?.()
    clearTimeout(timer)
    output=null
    candidate=null
    $('pdfPin').disabled=true
    compare.disabled=true
    compareView(false)
    $('pdfSave').disabled=true
  }
  function resetPdf(){
    discard()
    drag=null
    $('pdfGhost').hidden=true
    observer?.disconnect()
    turns={}
    edits={}
    fixed={}
    pool=[]
    $('pinCount').textContent=''
    files=[]
    populate([],0)
    serial=60
    bitmap=null
    $('bitmap').value=$('note').value=''
    layer.value=layer.querySelector('[value="dfd"]').disabled?'none':'dfd'
    $('note').hidden=$('bitmap').hidden=true
    diagram=baseDiagram
    sourceDoc?.loadingTask.destroy()
    original=sourceDoc=null
    pageSelect.replaceChildren()
    $('miniatures').replaceChildren()
    mode.value='overlay'
    order=[]
    future=[]
    $('pdfRedo').disabled=true
    history=[]
    last=null
    $('pdfUndo').disabled=true
    proof.width=proof.height=1
    delete baseCanvas.dataset.key
    baseCanvas.width=baseCanvas.height=1
    for(const el of controls)el.value=''
  }
  let workerURL
  let cancelWrite
  function writeLocal(task){
    cancelWrite?.()
    return new Promise((resolve,reject)=>{
      const worker=new Worker(workerURL)
      function finish(error,result){
        worker.terminate()
        if(cancelWrite===cancel)cancelWrite=null
        if(error)reject(Error(error))
        else resolve(result)
      }
      const cancel=()=>finish('CANCELLED')
      cancelWrite=cancel
      worker.onerror=()=>finish('WORKER')
      worker.onmessage=({data})=>finish(data.error,data)
      worker.postMessage(task)
    })
  }
  async function librariesReady(){
    if(!libraries)libraries=(async()=>{
      const urls=pdfAssets.slice(0,2).map(b=>URL.createObjectURL(new Blob([Uint8Array.from(atob(b),c=>c.charCodeAt(0))],{type:'text/javascript'})))
      reader=await import(urls[0])
      reader.GlobalWorkerOptions.workerSrc=urls[1]
      workerURL=URL.createObjectURL(new Blob([Uint8Array.from(atob(pdfAssets[2]),c=>c.charCodeAt(0)),'\n;',pdfWorkerSource],{type:'text/javascript'}))
    })()
    await libraries
  }
  $('compose').onclick=()=>{if(paper?.ok&&!dirty)openAssembly(true)}
  $('pdfTab').onclick=()=>openAssembly(false)
  function openAssembly(insert){
    const canUse=paper?.ok&&!dirty&&!$('compose').disabled&&!globalThis.taller?.pending()
    layer.querySelector('[value="dfd"]').disabled=!canUse
    baseDiagram=canUse?paper.svg.cloneNode(true):{viewBox:{baseVal:{width:277,height:190}}}
    if(!original){resetPdf();$('pdfFile').value=''}
    if(insert)layer.value='dfd'
    else if(!original||(!canUse&&layer.value==='dfd'))layer.value='none'
    if(!canUse){history=[];future=[];last=null}
    updateLayer()
    $('pdfLicenses').textContent=notices
    const labels={
      pdfModeLabel:['Placement','Inserción'],over:['On this page','Sobre la página'],before:['A4 before','A4 antes'],after:['A4 after','A4 después'],
      earlier:['↑ Move','↑ Mover'],later:['↓ Move','↓ Mover'],pdfRedo:['Redo','Rehacer'],
      pdfFileLabel:['Local document','Documento local'],pdfTarget:['Original page','Página original'],
      pdfWidthLabel:['Width · mm','Ancho · mm'],pdfAngleLabel:['Rotation · °','Giro · °'],
      pdfFit:['Fit','Ajustar'],pdfUndo:['Undo','Deshacer'],pdfClose:['Close','Cerrar'],
      pdfSave:['Download copy','Descargar copia'],
      pdfHint:['Local only · 105 MB / 60 pages. Use a plain PDF without forms, signatures or encryption.','Solo local · 105 MB / 60 páginas. Usá un PDF simple sin formularios, firmas ni cifrado.'],
      pdfNote:['X and Y from the visible top left. Drag the diagram or click to centre it. Check for covered text. The original stays unchanged.',
        'X e Y desde la esquina superior izquierda visible. Arrastrá el diagrama o pulsá para centrarlo. Revisá si cubre texto. Se conserva el original.']
    }
    for(const [id,pair] of Object.entries(labels))$(id).textContent=tr(...pair)
    $('pdfTitle').textContent='DFDForge · '+(canUse?viewName(view.value):'PDF')
    message(tr('Choose a PDF.','Elegí un PDF.'))
    dialog.showModal()
    if(original)refresh()
  }
  $('pdfClose').onclick=()=>dialog.close()
  dialog.onclose=()=>{if(!original)resetPdf();else discard()}
  $('pdfRelease').onclick=()=>{resetPdf();$('pdfFile').value='';message('Documento liberado.')}
  const openPdf=bytes=>reader.getDocument({data:bytes.slice(),isEvalSupported:false,useWasm:false,
    useSystemFonts:true,stopAtErrors:true,disableAutoFetch:true,disableStream:true,maxImageSize:16000000}).promise
  async function renderPage(page,width){
    const natural=page.getViewport({scale:1})
    const scale=Math.min(width/natural.width,2000/natural.height)
    const viewport=page.getViewport({scale}),c=document.createElement('canvas')
    c.width=Math.ceil(viewport.width)
    c.height=Math.ceil(viewport.height)
    await page.render({canvasContext:c.getContext('2d'),viewport}).promise
    return c
  }
  $('pdfFile').onchange=async()=>{
    const file=$('pdfFile').files[0]
    const chosen=layer.value
    resetPdf()
    if(chosen==='none')layer.value=chosen
    const id=epoch
    if(!file)return
    message(tr('Reading pages…','Leyendo páginas…'))
    try{
      if(file.size>105000000||file.size<12)throw Error('SIZE')
      await librariesReady()
      const bytes=new Uint8Array(await file.arrayBuffer())
      if(!new TextDecoder().decode(bytes.subarray(0,8)).startsWith('%PDF-'))throw Error('HEADER')
      if(id!==epoch)return
      await writeLocal({file})
      if(id!==epoch)return
      const doc=await openPdf(bytes)
      if(id!==epoch){await doc.loadingTask.destroy();return}
      sourceDoc=doc
      const thumbs=[]
      observer=new IntersectionObserver(entries=>{
        for(const entry of entries)if(entry.isIntersecting){
          const el=entry.target
          observer.unobserve(el)
          doc.getPage(sourceNumber(Number(el.dataset.page))).then(p=>renderPage(p,110)).then(c=>{
            if(doc===sourceDoc&&el.isConnected)el.prepend(c)
          }).catch(()=>{el.title='Miniatura no disponible'})
        }
      },{root:$('miniatures')})
      for(let i=1;i<=doc.numPages;i++){
        const p=await doc.getPage(i)
        const size=p.getViewport({scale:1})
        if(size.width<72||size.height<72||size.width>5000||size.height>5000)throw Error('PAGE_SIZE')
        if(p.userUnit!==1||![0,90,180,270].includes(p.rotate))throw Error('GEOMETRY')
        message('Revisando página '+i+' / '+doc.numPages)
        if(id!==epoch)return
        const button=document.createElement('button')
        button.dataset.page=String(i)
        button.append(String(i));observer.observe(button)
        button.onclick=()=>{pageSelect.value=String(i);fitPage()}
        thumbs.push(button)
      }
      if(id!==epoch)return
      order=thumbs.map((_,i)=>i+1)
      original=file
      $('miniatures').append(...thumbs)
      for(let i=1;i<=doc.numPages;i++)pageSelect.append(new Option(i+' / '+doc.numPages,String(i)))
      await fitPage()
    }catch(e){
      if(id!==epoch)return
      resetPdf()
      message(tr('Cannot open this PDF. Check limits, protection, forms or file integrity.','No se pudo abrir. Revisá límites, protección, formularios o integridad del PDF.'),true)
    }
  }
  let edits={},files=[],available=[],fixed={},pool=[],candidate
  $('pdfPin').onclick=()=>{
    if(!candidate||!output||mode.value!=='overlay')return
    if(pool.length>=12)return message('Límite de 12 inserciones fijadas por sesión.',true)
    const n=pageSelect.value
    fixed[n]=[...(fixed[n]||[]),pool.push(candidate)-1]
    layer.value='none'
    updateLayer()
    fitPage()
  }
  const pick=$('objectPick')
  function populate(items,n){
    const previous=pick.dataset.page===String(n)?pick.value:'0'
    pick.dataset.page=n
    available=items
    pick.replaceChildren()
    items.forEach(({label},i)=>{
      const edit=edits[n]?.[i]
      pick.add(new Option((i+1)+' · '+label+(edit?.remove?' (quitado)':edit?' (editado)':''),i))
    })
    pick.value=previous||'0'
    $('existingControls').hidden=!items.length
    $('objectInfo').textContent=!items.length?'Página sin objetos simples compatibles. Revisá fuentes, máscaras y transformaciones.':
      items.some(i=>i.type==='text')?'Objetos de la página original. Texto en fuente estándar occidental de ancho igual o menor.':'Solo imágenes. Un escaneo requiere OCR para obtener texto.'
    pick.onchange()
  }
  pick.onchange=()=>{
    const item=available[pick.value]
    if(!item)return
    const text=item.type==='text'
    $('objectText').hidden=!text
    $('objectImage').hidden=text
    $('objectImage').value=''
    const edit=edits[pageSelect.value]?.[pick.value]
    $('objectText').value=text?edit?.text??item.label:''
    $('objectReset').disabled=!edit
  }
  async function change(kind){
    const n=pageSelect.value,i=pick.value,item=available[i]
    if(!original||!item||pick.dataset.page!==n)return
    let patch
    if(kind==='remove')patch={remove:true}
    if(kind==='replace'){
      if(item.type==='text')patch={text:$('objectText').value}
      else{
        const file=$('objectImage').files[0]
        discard()
        const imageEpoch=epoch
        try{
          if(!file||file.size>5000000||files.length>=24)throw Error()
          const head=new DataView(await file.slice(0,24).arrayBuffer())
          if(head.getUint32(0)!==0x89504e47||head.getUint32(4)!==0x0d0a1a0a||head.getUint32(16)*head.getUint32(20)>12000000)throw Error()
          const bitmap=await createImageBitmap(file)
          bitmap.close()
          if(imageEpoch!==epoch)return
          patch={file:files.push(file)-1}
        }catch{
          if(epoch===imageEpoch){
            await refresh()
            if(epoch===imageEpoch+1)message('Elegí un PNG de hasta 5 MB y 12 megapíxeles. Límite de 24 cambios de imagen por sesión.',true)
          }
          return
        }
      }
    }
    edits[n]??={}
    if(patch)edits[n][i]=patch
    else delete edits[n][i]
    refresh()
  }
  $('objectReset').onclick=()=>change('restore')
  $('objectReplace').onclick=()=>change('replace')
  $('objectRemove').onclick=()=>change('remove')
  function values(){return [Number(pageSelect.value),...controls.map(e=>e.valueAsNumber),mode.value,order.join(','),JSON.stringify(turns),layer.value,$('note').value,JSON.stringify(edits),JSON.stringify(fixed)]}
  async function sheetViewport(n){
    if(mode.value==='overlay')return rotated(n)
    const width=(diagram.viewBox.baseVal.width+20)*mm,height=(diagram.viewBox.baseVal.height+20)*mm
    return {width,height,convertToPdfPoint:(x,y)=>[x,height-y]}
  }
  function setValues([page,...v]){
    if(v[5]){
      order=v[5].split(',').map(Number)
      turns=JSON.parse(v[6]);edits=JSON.parse(v[9]||'{}');fixed=JSON.parse(v[10]||'{}')
      layer.value=v[7]
      $('note').value=v[8]
      updateLayer()
      syncPages()
    }
    pageSelect.value=String(page)
    controls.forEach((el,i)=>el.value=String(Math.round(v[i]*100)/100))
    if(v[4])mode.value=v[4]
    if(v[5])order=v[5].split(',').map(Number)
  }
  async function fitPage(){
    if(!original)return
    discard()
    const id=epoch,n=Number(pageSelect.value)
    const viewport=await sheetViewport(n)
    if(id!==epoch)return
    const box=diagram.viewBox.baseVal
    const width=Math.min((viewport.width/mm-20)/box.width,(viewport.height/mm-20)/box.height,1)*box.width
    setValues([n,(viewport.width/mm-width)/2,(viewport.height/mm-width*box.height/box.width)/2,width,0])
    refresh()
  }
  function syncPages(){
    const old=Number(pageSelect.value)
    pageSelect.replaceChildren()
    const thumbs=$('miniatures')
    for(const btn of [...thumbs.children])btn.hidden=!order.includes(Number(btn.dataset.page))
    for(const n of order){
      const label=sourceNumber(n)+(n>60?' · copia '+Math.floor((n-1)/60):'')
      pageSelect.add(new Option(label,String(n)))
      if(!thumbs.querySelector('[data-page="'+n+'"]')){
        const btn=document.createElement('button')
        btn.dataset.page=n
        btn.textContent=label
        btn.onclick=()=>{pageSelect.value=n;fitPage()}
        thumbs.append(btn)
        observer.observe(btn)
      }
    }
    if(order.includes(old))pageSelect.value=old
  }
  $('rotateSheet').onclick=()=>{
    if(!original)return
    const n=pageSelect.value
    turns[n]=((turns[n]||0)+90)%360
    fitPage()
  }
  $('copySheet').onclick=()=>{
    if(!original||order.length>=60)return message('Límite de 60 páginas.',true)
    const n=Number(pageSelect.value),copy=serial+sourceNumber(n)
    serial+=60
    if(fixed[n])fixed[copy]=fixed[n].slice()
    if(edits[n])edits[copy]={...edits[n]}
    turns[copy]=turns[n]||0
    order.splice(order.indexOf(n)+1,0,copy)
    syncPages()
    pageSelect.value=copy
    refresh()
  }
  $('dropSheet').onclick=()=>{
    if(order.length<=1)return message('Conservá al menos una página.',true)
    order.splice(order.indexOf(Number(pageSelect.value)),1)
    syncPages()
    fitPage()
  }
  function updateLayer(){
    $('note').hidden=layer.value!=='note'
    $('bitmap').hidden=layer.value!=='image'
    diagram=baseDiagram
    if(layer.value==='note'||layer.value==='image'){
      const w=layer.value==='image'?100:Math.max(20,5*$('note').value.length+4)
      const h=layer.value==='image'&&bitmap?100*bitmap.height/bitmap.width:9
      diagram={viewBox:{baseVal:{width:w,height:h}}}
    }
  }
  layer.onchange=()=>{updateLayer();fitPage()}
  $('note').oninput=()=>{updateLayer();fitPage()}
  $('bitmap').onchange=async()=>{
    discard()
    const token=epoch,file=$('bitmap').files[0]
    bitmap=null
    if(!file||file.size>8000000)return message('Elegí un PNG de hasta 8 MB.',true)
    try{
      const bytes=await file.arrayBuffer(),header=new DataView(bytes)
      const width=header.getUint32(16),height=header.getUint32(20)
      if(header.getUint32(0)!==0x89504e47||!width||!height||width*height>12000000)throw Error()
      if(epoch!==token)return
      bitmap={bytes,width,height}
      history=[];future=[];last=null
      updateLayer();fitPage()
    }catch{message('PNG no válido o superior a 12 megapíxeles.',true)}
  }
  pageSelect.onchange=fitPage
  $('pdfFit').onclick=fitPage
  mode.onchange=fitPage
  function move(delta){
    const i=order.indexOf(Number(pageSelect.value)),j=i+delta
    if(i<0||j<0||j>=order.length)return
    order.splice(j,0,order.splice(i,1)[0])
    refresh()
  }
  $('earlier').onclick=()=>move(-1)
  $('later').onclick=()=>move(1)
  function restore(from,to){
    if(!from.length)return
    to.push(last)
    setValues(from.pop())
    last=values()
    refresh()
  }
  $('pdfUndo').onclick=()=>restore(history,future)
  $('pdfRedo').onclick=()=>restore(future,history)
  for(const el of controls)el.oninput=()=>{
    discard()
    message(tr('Updating…','Actualizando…'))
    timer=setTimeout(refresh,210)
  }
  proof.onpointerdown=e=>{
    if(!output||e.button!==0)return
    const [n,x,y,w,angle]=values(),box=diagram.viewBox.baseVal
    const rect=proof.getBoundingClientRect()
    const sx=rect.width/Number(proof.dataset.w),sy=rect.height/Number(proof.dataset.h)
    drag={n,x,y,w,h:w*box.height/box.width,angle,rect,sx,sy,X:e.clientX,Y:e.clientY,id:e.pointerId}
    proof.setPointerCapture(e.pointerId)
    $('pdfSave').disabled=true
  }
  proof.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return
    const d=drag,ghost=$('pdfGhost')
    Object.assign(ghost.style,{left:d.rect.left+d.x*d.sx+e.clientX-d.X+'px',top:d.rect.top+d.y*d.sy+e.clientY-d.Y+'px',
      width:d.w*d.sx+'px',height:d.h*d.sy+'px',transform:'rotate('+d.angle+'deg)'})
    ghost.hidden=false
  }
  proof.onpointercancel=()=>{
    drag=null
    $('pdfGhost').hidden=true
    $('pdfSave').disabled=!output
  }
  proof.onpointerup=e=>{
    if(!drag||e.pointerId!==drag.id)return
    const d=drag,dx=e.clientX-d.X,dy=e.clientY-d.Y
    const click=Math.hypot(dx,dy)<3
    drag=null
    $('pdfGhost').hidden=true
    setValues([d.n,click?(e.clientX-d.rect.left)/d.sx-d.w/2:d.x+dx/d.sx,
      click?(e.clientY-d.rect.top)/d.sy-d.h/2:d.y+dy/d.sy,d.w,d.angle])
    refresh()
  }
  function placementData(viewport,x,y,width,angle){
    const {width:W,height:H}=diagram.viewBox.baseVal
    const k=width*mm/W,t=angle*Math.PI/180,c=Math.cos(t),s=Math.sin(t)
    function screen(u,v){
      const a=u-W/2,b=v-H/2
      return [x*mm+k*(W/2+a*c-b*s),y*mm+k*(H/2+a*s+b*c)]
    }
    const corners=[[0,0],[W,0],[0,H],[W,H]].map(([u,v])=>screen(u,v))
    if(!(width>0)||![x,y,width,angle].every(Number.isFinite)||Math.abs(angle)>360||
       corners.some(([a,b])=>a<-.001||b<-.001||a>viewport.width+.001||b>viewport.height+.001))throw Error('CLIP')
    const toPDF=(u,v)=>viewport.convertToPdfPoint(...screen(u,v))
    const [tx,ty]=toPDF(0,0),[ax,ay]=toPDF(1,0),[bx,by]=toPDF(0,-1)
    const elements=[]
    if(layer.value==='dfd'){
      // Standard Helvetica has a taller extraction box than the browser font.
      // Re-centre each contiguous multiline run around its existing baseline mean.
      const baselines=new Map()
      for(const el of diagram.children){
        if(!el.dataset.label||baselines.has(el))continue
        const run=[el]
        let next=el.nextElementSibling
        while(next?.dataset.label===el.dataset.label&&next.getAttribute('x')===el.getAttribute('x')){
          run.push(next)
          next=next.nextElementSibling
        }
        const mean=run.reduce((sum,line)=>sum+Number(line.getAttribute('y')),0)/run.length
        run.forEach((line,i)=>baselines.set(line,mean+(i-(run.length-1)/2)*Number(el.getAttribute('font-size'))*1.42))
      }
      for(const el of diagram.children){
        const m=el.transform?.baseVal.consolidate()?.matrix
        elements.push({
          localName:el.localName,textContent:el.textContent,baseline:baselines.get(el),
          attrs:Object.fromEntries([...el.attributes].map(a=>[a.name,a.value])),
          matrix:m&&{a:m.a,b:m.b,c:m.c,d:m.d,e:m.e,f:m.f}
        })
      }
    }
    return {corners,W,H,tx,ty,ax,ay,bx,by,elements,layer:layer.value,note:$('note').value,bitmap:layer.value==='image'?bitmap:null}
  }
  // Conservative axis-aligned extent. The source can also contain unlabelled art.
  async function coversText(page,viewport,corners){
    const xs=corners.map(p=>p[0]),ys=corners.map(p=>p[1])
    const {items}=await page.getTextContent()
    return items.some(item=>{
      if(!item.str?.trim())return false
      const [a,b,,,x,y]=reader.Util.transform(viewport.transform,item.transform)
      const h=Math.hypot(a,b)||1
      const u=x+a/h*item.width,v=y+b/h*item.width
      return Math.max(x,u)+h>Math.min(...xs)&&Math.min(x,u)-h<Math.max(...xs)&&
        Math.max(y,v)+h>Math.min(...ys)&&Math.min(y,v)-h<Math.max(...ys)
    })
  }
  async function refresh(){
    discard()
    if(!original)return
    const id=epoch,state=values(),[n,x,y,w,r]=state
    if(last&&last.some((v,i)=>v!==state[i])&&last.slice(0,5).every(Number.isFinite)){
      future=[]
      history.push(last)
      if(history.length>40)history.shift()
    }
    last=state
    $('pdfUndo').disabled=!history.length
    $('pdfRedo').disabled=!future.length
    const slot=order.indexOf(n)
    $('earlier').disabled=slot<=0
    $('later').disabled=slot===order.length-1
    const thumbs=Array.from($('miniatures').children)
    for(const page of order){
      const button=thumbs.find(b=>Number(b.dataset.page)===page)
      button.setAttribute('aria-pressed',String(page===n))
      $('miniatures').append(button)
    }
    message(tr('Rendering copy…','Preparando copia…'))
    let check
    try{
      const viewport=await sheetViewport(n)
      if(id!==epoch)return
      const insertion=mode.value
      const sequence=order.slice()
      const index=slot+Number(insertion==='after')
      const placement=layer.value==='none'?null:placementData(viewport,x,y,w,r)
      const corners=placement?.corners
      const {output:bytes,inventory}=await writeLocal({fixed:Object.fromEntries(sequence.map(n=>[n,(fixed[n]||[]).map(i=>pool[i])])),edits,files,file:original,sequence,turns,insertion,index,slot,
        viewport:{width:viewport.width,height:viewport.height},placement})
      if(id!==epoch)return
      const originalPage=await sourceDoc.getPage(sourceNumber(n))
      const covered=corners&&insertion==='overlay'&&await coversText(originalPage,viewport,corners)
      if(id!==epoch)return
      if(baseCanvas.dataset.key!==String(n)){
        const plain=await renderPage(originalPage,1400)
        if(id!==epoch)return
        baseCanvas.width=plain.width
        baseCanvas.height=plain.height
        baseCanvas.getContext('2d').drawImage(plain,0,0)
        baseCanvas.dataset.key=String(n)
      }
      if(id!==epoch)return
      check=await openPdf(bytes)
      const c=await renderPage(await check.getPage(index+1),1400)
      if(id!==epoch)return
      proof.width=c.width
      proof.height=c.height
      proof.dataset.w=viewport.width/mm
      proof.dataset.h=viewport.height/mm
      proof.getContext('2d').drawImage(c,0,0)
      populate(inventory,n)
      output=bytes
      candidate=placement
      $('pdfPin').disabled=!placement||insertion!=='overlay'
      $('pinCount').textContent=' Fijadas en esta página · '+(fixed[n]?.length||0)
      compare.disabled=false
      $('pdfSave').disabled=false
      const size=layer.value==='dfd'?paper.minPt*w/diagram.viewBox.baseVal.width:layer.value==='note'?5*mm*w/diagram.viewBox.baseVal.width:Infinity
      message(tr('Output ','Salida ')+(index+1)+' / '+check.numPages+' · '+Math.round(viewport.width/mm)+' × '+Math.round(viewport.height/mm)+' mm · '+(Number.isFinite(size)?size.toFixed(1)+' pt':layer.value)+
        (size<9?tr(' · Below 9 pt, enlarge for print',' · Menos de 9 pt, ampliá para imprimir'):'')+
        (covered?tr(' · May cover text. Compare original.',' · Puede tapar texto. Compará el original.'):''),size<9||covered)
    }catch(e){
      if(id!==epoch)return
      proof.width=proof.height=1
      message(e.message==='WIDTH'?'El texto supera el ancho anterior o usa caracteres incompatibles. Acortá el texto o deshacé el cambio.':e.message==='CLIP'?tr('Outside the page. Adjust or fit.','Fuera de la hoja. Corregí o ajustá.'):
        tr('Cannot render this page or text. Check document and characters.','No se pudo representar la página o el texto. Revisá el documento y los caracteres.'),true)
    }finally{await check?.loadingTask.destroy()}
  }
  $('pdfSave').onclick=()=>{
    if(!output)return
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([output],{type:'application/pdf'}))
    link.download='DFDForge-'+Date.now()+'.pdf'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  }
}
