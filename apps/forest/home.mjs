;(function forestHome(){
  const home=$('fgHome'),engine=$('engine'),theme=$('fgTheme'),query=$('fgSearch')
  const categories=['Todas','Modelado','Diseño','Documentos']
  const tools=[
    ['Diagrama de contexto','Delimitá el sistema y sus entidades externas.',1,'context','frontera entorno','M1 10h4v4H1zM19 10h4v4h-4zM5 12h3m8 0h3M16 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0'],
    ['DFD de eventos','Seguí las entradas y respuestas de un suceso.',1,'event/','evento disparador','M2 7h6v10H2zM8 12h7m-3-3 3 3-3 3M22 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0'],
    ['DFD preliminar','Recorré el modelo completo en anillos.',1,'preliminary','integrado procesos','M5 9l7-5 7 5-3 10H8zM5 9l11 10M19 9 8 19M10 4h4M3 9h4M17 9h4'],
    ['DFD abstracto','Revisá la Figura 0 y sus grupos funcionales.',1,'abstract','ramas abstracción','M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5'],
    ['DFD de explosión','Explorá los pasos internos de un proceso.',1,'detail/','descomposición detalle','M15 5a3 3 0 1 1-6 0a3 3 0 1 1 6 0M12 8v4H5v4m7-4h7v4M8 19a3 3 0 1 1-6 0a3 3 0 1 1 6 0M22 19a3 3 0 1 1-6 0a3 3 0 1 1 6 0'],
    ['Diagrama de estructura','Revisá módulos, llamadas y cuplas.',2,'control','diseño jerarquía','M8 2h8v6H8zM12 8v4H5v4m7-4h7v4M1 16h8v6H1zM15 16h8v6h-8z'],
    ['Diccionario de datos','Consultá términos, registros y listas.',1,'dictionary','dd definiciones','M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'],
    ['Editor PDF','Insertá diagramas y editá contenido compatible.',3,'pdf','documento texto imagen','M14 21H4V3h11l4 4v3M14 3v5h5M12 17l7-7 3 3-7 7-4 1z'],
    ['Organizar PDF','Ordená, duplicá o girá páginas de una copia.',3,'pages','rotar eliminar mover','M2 3h8v12H2zM14 9h8v12h-8zM14 4h7l-2-2M10 20H3l2 2']
  ]
  function icon(path){
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg')
    const shape=document.createElementNS(ns,'path')
    svg.setAttribute('viewBox','0 0 24 24')
    svg.setAttribute('aria-hidden','true')
    shape.setAttribute('fill','none')
    shape.setAttribute('stroke','currentColor')
    shape.setAttribute('stroke-width','1.6')
    shape.setAttribute('stroke-linejoin','round')
    shape.setAttribute('stroke-linecap','round')
    shape.setAttribute('d',path)
    svg.append(shape)
    return svg
  }
  function switchTheme(light){
    document.documentElement.dataset.forest=light?'light':'dark'
    theme.setAttribute('aria-label',light?'Activar tema oscuro':'Activar tema claro')
    theme.replaceChildren(icon(light?'M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14Z':'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2'))
  }
  let light=false
  try{light=localStorage.getItem('forest.theme')==='light'}catch{}
  switchTheme(light)
  theme.onclick=()=>{
    switchTheme(light=!light)
    try{localStorage.setItem('forest.theme',light?'light':'dark')}catch{}
  }
  function enter(key){
    if(key==='pages'||key==='pdf'){
      $('pdfTab').click()
      if(key==='pages')$('copySheet').closest('details').open=true
      return
    }
    const target=key==='control'?'detail/':key
    if(key&&key!=='docs'){
      const matches=o=>target.endsWith('/')?o.value.startsWith(target):o.value===target
      const option=[...view.selectedOptions].find(matches)||[...view.options].find(matches)
      if(!option||dirty){
        $('fgStatus').textContent=dirty?'Analizá los cambios en Studio antes de elegir otra vista.':'Esta vista necesita un modelo con más detalle. Abrí Studio o consultá la documentación.'
        $('fgStatus').scrollIntoView({block:'nearest'})
        return
      }
      view.value=option.value
    }
    home.hidden=true
    engine.hidden=false
    $(key==='docs'?'learnTab':'createTab').click()
    if(key&&key!=='docs')view.onchange()
    if(key==='control'){
      $('reviewBox').open=$('structurePanel').open=true
      $('structurePanel').querySelector('summary').focus()
    }else $(key==='docs'?'learnTab':'createTab').focus()
    window.dispatchEvent(new Event('resize'))
  }
  $('fgBrand').onclick=()=>{engine.hidden=true;home.hidden=false;window.scrollTo(0,0)}
  $('fgDocs').onclick=()=>enter('docs')
  $('fgStudio').onclick=()=>enter('')
  $('fgPdf').onclick=()=>enter('pdf')
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  let active=0
  const filters=categories.map((label,i)=>{
    const button=document.createElement('button')
    button.textContent=label
    button.onclick=()=>{active=i;filter()}
    $('fgFilters').append(button)
    return button
  })
  function filter(){
    filters.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)))
    const list=$('fgTools'),q=normalize(query.value.trim())
    list.replaceChildren()
    for(const [title,desc,category,key,alias,path] of tools){
      if(active&&active!==category||!normalize([title,desc,categories[category],alias].join(' ')).includes(q))continue
      const card=document.createElement('button'),detail=document.createElement('span')
      card.dataset.tool=key
      detail.textContent=desc
      card.append(icon(path),title,detail)
      card.onclick=()=>enter(key)
      list.append(card)
    }
    $('fgStatus').textContent=list.children.length?list.children.length+(list.children.length===1?' herramienta':' herramientas'):'Sin resultados. Probá otra categoría o limpiá la búsqueda.'
  }
  $('fgClear').onclick=()=>{active=0;query.value='';filter();query.focus()}
  query.oninput=filter
  filter()
  engine.hidden=true
})()
