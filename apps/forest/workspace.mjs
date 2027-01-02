;(function forestWorkspace(){
  const make=(tag,cls,label)=>{
    const elem=document.createElement(tag)
    if(cls)elem.className=cls
    if(label)elem.textContent=label
    return elem
  }
  const button=(label,action)=>{
    const node=make('button','',label)
    node.type='button'
    node.onclick=action
    return node
  }
  const nodes=(...ids)=>ids.map($)
  const panel=(name,...children)=>{
    const shell=make('details','fg-panel')
    shell.append(make('summary','',name),...children)
    return shell
  }
  const main=document.querySelector('#workspace main')
  const [code,board]=main.children
  const bar=document.querySelector('#workspace nav')
  const docNav=document.querySelector('.fg-nav')
  const mobile=matchMedia('(max-width:850px)')
  const store=(k,v)=>{try{localStorage.setItem('forest.'+k,v)}catch{}}
  const recall=k=>{try{return localStorage.getItem('forest.'+k)}catch{return null}}
  const theme=$('fgTheme')
  const pdfTheme=button('',()=>theme.click())
  function mirrorTheme(){
    pdfTheme.replaceChildren(theme.firstElementChild.cloneNode(true))
    pdfTheme.setAttribute('aria-label',theme.getAttribute('aria-label'))
  }
  mirrorTheme()
  theme.addEventListener('click',mirrorTheme)
  const mode=make('label','fg-option')
  const color=make('input')
  color.id='printColor'
  color.type='checkbox'
  mode.append(color,' Exportar con los colores del proyecto')
  globalThis.forestInk=svg=>{
    if(color.checked)return
    for(const el of svg.querySelectorAll('*')){
      const stroke=el.getAttribute('stroke'),fill=el.getAttribute('fill')
      if(stroke&&stroke!=='none')el.setAttribute('stroke','#000000')
      if(fill&&fill!=='none'&&!fill.startsWith('url(')){
        const empty=['rect','ellipse'].includes(el.localName)||/^(#fff(?:fff)?|white)$/i.test(fill)
        el.setAttribute('fill',empty?'#ffffff':'#000000')
      }
    }
  }
  $('toAi').onclick=e=>{
    e.preventDefault()
    $('fgDocs').click()
    $('usar-ia').open=true
    $('usar-ia').querySelector('summary').focus()
    $('examplesHelp').scrollIntoView({block:'start'})
  }
  $('getAi').onclick=()=>{
    const guide=/* embedded-guide */''
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([guide],{type:'text/markdown;charset=utf-8'}))
    a.download='DFDForge-AI-Guide.md'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  const oldHeader=$('engine').querySelector('header')
  oldHeader.hidden=true
  const tabs=$('tabs')
  tabs.insertBefore($('createTab'),$('learnTab'))
  tabs.insertBefore($('learnTab'),$('pdfTab'))
  $('createTab').textContent='Studio'
  $('learnTab').textContent='Guía'
  $('pdfTab').textContent='PDF'
  const tabDock=tabs.parentElement
  docNav.insertBefore(tabs,$('fgDocs'))
  tabs.hidden=true
  tabDock.append(tabs)
  const screen=()=>{
    tabs.hidden=$('engine').hidden
    if(tabs.hidden)tabDock.append(tabs)
    else docNav.insertBefore(tabs,$('fgDocs'))
    $('fgDocs').hidden=!tabs.hidden
    if(!tabs.hidden&&!$('workspace').hidden){
      highlight()
      requestAnimationFrame(()=>{if(!dirty&&image)$('fit').click()})
    }
  }
  new MutationObserver(screen).observe($('engine'),{attributes:true,attributeFilter:['hidden']})
  new MutationObserver(screen).observe($('workspace'),{attributes:true,attributeFilter:['hidden']})
  const project=panel('Proyecto',...nodes('fresh','open','save','projectLoad','projectSave','tutorial','lang'))
  project.id='fgProject'
  const samples=panel('Ejemplos',$('business'),...nodes('demo','design'))
  $('extraTools').querySelector('summary').textContent='Formatos'
  samples.classList.remove('fg-panel')
  $('extraTools').append(...nodes('named','eventBook'),mode)
  $('extraTools').className='fg-panel'
  const codeBar=make('div','fg-row')
  const tools=make('div','fg-row fg-history')
  tools.append(...nodes('undo','redo','run'))
  codeBar.append(code.querySelector('h2'),tools)
  code.prepend(codeBar)
  const options=make('div','fg-options')
  options.append(...nodes('wizard','visual','reviewBox'))
  $('statusLine').after(options)
  $('wizard').querySelector('summary').textContent='Asistente'
  $('visual').querySelector('summary').textContent='Dibujo'
  $('reviewBox').querySelector('summary').firstChild.textContent='Revisión '
  options.prepend($('statusLine'))
  project.append(samples)
  bar.prepend(project)
  bar.append(...nodes('exportDfd','compose','extraTools'))
  const status=$('statusLine')
  status.setAttribute('role','status')
  $('issues').setAttribute('aria-live','polite')
  const viewbar=view.parentElement
  viewbar.classList.add('fg-view')
  const zoomBar=make('div','fg-row fg-zoom')
  zoomBar.append(...nodes('less','more','fit'))
  viewbar.append(zoomBar)
  $('less').setAttribute('aria-label','Alejar')
  $('more').setAttribute('aria-label','Acercar')
  const wide=$('wide')
  const scope=panel('Buscar en el diagrama',$('tools'),$('scope'))
  scope.id='fgFind'
  viewbar.append(zoomBar)
  const prefs=make('div','fg-row fg-prefs')
  prefs.append(wide,scope)
  $('canvas').after(prefs)
  function syncFind(){scope.hidden=$('find').hidden}
  syncFind()
  new MutationObserver(syncFind).observe($('find'),{attributes:true,attributeFilter:['hidden']})
  prefs.append($('modes'))
  const grid=make('input')
  grid.type='checkbox'
  grid.id='fgGrid'
  const gridLabel=make('label','fg-option')
  gridLabel.append(grid,' Cuadrícula')
  grid.onchange=()=>canvas.classList.toggle('fg-grid',grid.checked)
  $('visual').append(gridLabel)
  const codeLabel=button('Código',()=>{
    if(mobile.matches){
      code.classList.toggle('fg-show')
      codeLabel.setAttribute('aria-expanded',String(code.classList.contains('fg-show')))
    }else{
      if(main.classList.contains('wide'))$('wide').click()
      else main.classList.toggle('fg-collapse')
      store('collapsed',String(main.classList.contains('fg-collapse')))
    }
    syncWidth()
  })
  codeLabel.id='fgCode'
  code.id='fgSource'
  codeLabel.setAttribute('aria-controls',code.id)
  project.after(codeLabel)
  const divider=make('div','fg-divider')
  divider.tabIndex=0
  divider.setAttribute('role','separator')
  divider.setAttribute('aria-label','Ancho del editor')
  divider.setAttribute('aria-orientation','vertical')
  divider.setAttribute('aria-valuemin',22)
  divider.setAttribute('aria-valuemax',58)
  main.insertBefore(divider,board)
  function setWidth(w){
    w=Math.min(58,Math.max(22,Math.round(w)))
    main.style.setProperty('--fg-width',w+'%')
    divider.setAttribute('aria-valuenow',w)
    store('width',w)
  }
  setWidth(Number(recall('width'))||34)
  if(recall('collapsed')==='true')main.classList.add('fg-collapse')
  function syncWidth(){
    codeLabel.setAttribute('aria-expanded',String(mobile.matches?code.classList.contains('fg-show'):!main.matches('.wide,.fg-collapse')))
    requestAnimationFrame(()=>{if(!dirty&&image&&!$('engine').hidden)$('fit').click()})
  }
  mobile.addEventListener('change',syncWidth)
  divider.onpointerdown=e=>divider.setPointerCapture(e.pointerId)
  divider.onpointermove=e=>{
    if(!divider.hasPointerCapture(e.pointerId))return
    const r=main.getBoundingClientRect()
    setWidth(100*(e.clientX-r.left)/r.width)
  }
  divider.onlostpointercapture=syncWidth
  divider.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    setWidth(+divider.getAttribute('aria-valuenow')+(e.key==='ArrowLeft'?-2:2))
    syncWidth()
  }
  $('wide').addEventListener('click',()=>{main.classList.remove('fg-collapse');syncWidth()})
  syncWidth()
  for(const row of [bar,options]){
    for(const d of row.querySelectorAll(':scope > details')){
      d.addEventListener('toggle',()=>{
        if(d.open)for(const other of row.querySelectorAll(':scope > details'))if(other!==d)other.open=false
      })
    }
  }
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||$('assembly').open)return
    const d=e.target.closest('details[open]')||document.querySelector('#workspace details[open].fg-panel')
    if(d){d.open=false;d.querySelector('summary').focus()}
  })
  document.addEventListener('click',e=>{
    for(const d of bar.querySelectorAll('details[open]')){
      if(!d.contains(e.target)||e.target.closest('button'))d.open=false
    }
  })
  // One editable source, with a decorative syntax layer and line gutter.
  const editor=make('div','fg-editor')
  const gutter=make('pre','fg-lines'),syntax=make('pre','fg-syntax')
  for(const part of [gutter,syntax])part.setAttribute('aria-hidden','true')
  source.before(editor)
  editor.append(gutter,syntax,source)
  source.wrap='off'
  source.setAttribute('aria-label','Código fuente del modelo')
  const suggest=button('',()=>{
    const at=source.selectionStart
    const end=source.selectionEnd
    if(at!==end||!completion)return
    source.setRangeText(completion+' ',at,end,'end')
    source.dispatchEvent(new Event('input',{bubbles:true}))
    source.focus()
  })
  let completion=''
  suggest.hidden=true
  editor.after(suggest)
  function suggestWord(){
    const prefix=source.value.slice(0,source.selectionStart).split('\n').pop()
    const word=/^[a-z]{2,}$/.test(prefix)?Object.keys(forms).find(w=>w.startsWith(prefix)&&w!==prefix):null
    completion=word?word.slice(prefix.length):''
    suggest.hidden=!word||source.selectionStart!==source.selectionEnd
    if(word)suggest.textContent='Completar «'+word+'»'
  }
  function scroll(){
    syntax.scrollTop=gutter.scrollTop=source.scrollTop
    syntax.scrollLeft=source.scrollLeft
  }
  let rendered
  function highlight(){
    if(source.value===rendered)return
    rendered=source.value
    const lines=rendered.split('\n')
    gutter.textContent=lines.map((_,i)=>i+1).join('\n')+'\n'
    syntax.replaceChildren()
    const fragment=document.createDocumentFragment()
    for(const line of lines){
      const start=line.match(/^[a-z]+/)?.[0]
      if(start&&Object.hasOwn(forms,start))fragment.append(make('span','fg-key',start),line.slice(start.length))
      else fragment.append(line)
      fragment.append('\n')
    }
    syntax.append(fragment)
    scroll()
    suggestWord()
  }
  source.addEventListener('input',highlight)
  source.addEventListener('scroll',scroll)
  source.addEventListener('keyup',suggestWord)
  source.addEventListener('click',suggestWord)
  source.addEventListener('keydown',e=>{
    if(e.key==='Escape')suggest.hidden=true
    if(e.key==='Enter'&&e.altKey&&!suggest.hidden){e.preventDefault();suggest.click()}
  })
  source.addEventListener('input',()=>{if(!source.value)suggest.hidden=true})
  new MutationObserver(highlight).observe($('fileState'),{childList:true,subtree:true,characterData:true})
  document.addEventListener('click',()=>queueMicrotask(highlight))
  highlight()
  const dialog=$('assembly'),head=dialog.querySelector('.head')
  const work=dialog.querySelector('.workspace'),aside=work.querySelector('aside'),stage=work.querySelector('.stage')
  const pages=make('div','fg-pages')
  const pageDetails=$('copySheet').closest('details')
  pageDetails.querySelector('summary').textContent='Organizar páginas'
  const content=$('layer').parentElement
  aside.insertBefore(content,pageDetails)
  content.after(...nodes('note','bitmap'))
  aside.insertBefore($('pdfMode').parentElement,content.nextElementSibling)
  const add=make('h2','','Contenido')
  aside.prepend(add)
  pages.append($('pdfFile').parentElement,$('pdfHint'),$('pdfPage').parentElement,$('earlier').parentElement,pageDetails,$('miniatures'))
  work.prepend(pages)
  const position=panel('Posición y tamaño',$('pdfX').closest('.pair'),$('pdfAngle').closest('.pair'),$('pdfFit'),$('pdfNote'))
  position.id='fgPosition'
  $('objects').before(position,$('pdfPin'),$('pinCount'))
  const undo=$('pdfUndo').parentElement
  head.prepend(make('strong','fg-pdf-label','PDF'))
  $('pdfClose').before(undo,$('pdfSave'),pdfTheme)
  pdfTheme.className='fg-theme'
  $('pdfTitle').setAttribute('aria-live','polite')
  $('pdfLicenses').closest('details').querySelector('summary').textContent='Licencias'
  const controls=make('div','fg-row fg-pdfzoom')
  const surface=make('div','fg-surface')
  const level=make('output')
  let percent=100
  function scale(value){
    percent=Math.min(250,Math.max(50,value))
    surface.style.setProperty('--page-scale',percent+'%')
    level.textContent=percent+'%'
  }
  scale(100)
  const minus=button('−',()=>scale(percent-25)),plus=button('+',()=>scale(percent+25))
  minus.setAttribute('aria-label','Alejar página')
  plus.setAttribute('aria-label','Acercar página')
  controls.append(minus,level,plus,$('pdfCompare'))
  surface.append(...nodes('pdfOriginal','proof'))
  stage.append(controls,surface,$('pdfState'))
  const empty=make('div','fg-empty')
  empty.append(make('h2','','Editar PDF'),make('p','','Elegí un documento local para empezar. Los cambios se guardan en una copia.'),button('Abrir PDF',()=>$('pdfFile').click()))
  surface.before(empty)
  const mobileBar=make('div','fg-row fg-mobile')
  const pageButton=button('Páginas',()=>setPane('pages'))
  const viewButton=button('Hoja',()=>setPane('sheet'))
  const panelButton=button('Edición',()=>setPane('edit'))
  function setPane(pane){
    dialog.dataset.pane=pane
    for(const [btn,id] of [[pageButton,'pages'],[viewButton,'sheet'],[panelButton,'edit']])btn.setAttribute('aria-pressed',String(pane===id))
  }
  mobileBar.append(pageButton,viewButton,panelButton)
  head.after(mobileBar)
  function updatePdf(){
    const loaded=$('pdfPage').options.length>0
    const placing=$('layer').value!=='none'
    empty.hidden=loaded
    surface.hidden=controls.hidden=!loaded
    position.hidden=$('pdfPin').hidden=$('pdfMode').parentElement.hidden=!placing
    $('pinCount').hidden=!loaded
    dialog.classList.toggle('fg-loaded',loaded)
    if(dialog.open&&!loaded)setPane('sheet')
  }
  new MutationObserver(updatePdf).observe($('pdfPage'),{childList:true})
  new MutationObserver(()=>{
    if(!dialog.open)return
    setPane('sheet')
    updatePdf()
  }).observe(dialog,{attributes:true,attributeFilter:['open']})
  for(const id of ['pdfUndo','pdfRedo','pdfRelease'])$(id).addEventListener('click',updatePdf)
  $('layer').addEventListener('change',updatePdf)
  $('pdfFile').addEventListener('change',()=>{scale(100);setPane('sheet')})
  $('miniatures').addEventListener('click',()=>setPane('sheet'))
  $('pdfPin').addEventListener('click',updatePdf)
  new MutationObserver(updatePdf).observe($('pdfState'),{childList:true})
  document.querySelector('[data-tool="pages"]')?.addEventListener('click',()=>queueMicrotask(()=>setPane('pages')))
  updatePdf()
})()
