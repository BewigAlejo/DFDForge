// Studio camera. Only the container carries presentation state.
;(function worldCamera(){
  const meter=document.createElement('output')
  meter.id='worldScale'
  meter.setAttribute('aria-label','Zoom')
  $('more').after(meter)
  canvas.classList.add('world')
  canvas.setAttribute('aria-label','Lienzo. Arrastrá el fondo o usá Espacio y arrastre. Flechas para navegar, + y − para zoom, Inicio para encuadrar.')
  let x=0,y=0,k=1,key='',space=false,symbol=null
  const fingers=new Map()
  function draw(){
    if(!image)return
    const box=image.viewBox.baseVal
    canvas.style.setProperty('--world-width',box.width+'px')
    canvas.style.setProperty('--world-height',box.height+'px')
    canvas.style.setProperty('--world-transform','translate('+x+'px,'+y+'px) scale('+k+')')
    const pitch=8*k*2**Math.ceil(Math.log2(14/(8*k)))
    canvas.style.backgroundSize=pitch+'px '+pitch+'px'
    canvas.style.backgroundPosition=(x%pitch-pitch/2)+'px '+(y%pitch-pitch/2)+'px'
    meter.value=(k<.1?(100*k).toPrecision(2):Math.round(k*100))+'%'
    canvas.dataset.camera=[x,y,k].join(',')
  }
  function area(){
    const panel=$('fgSource'), r=panel.getBoundingClientRect()
    const available=r.width&&innerWidth>850&&!document.fullscreenElement
    const side=available?r.width+32:16
    const right=available&&panel.closest('main').classList.contains('fg-right')
    const left=right?16:side,end=right?side:16
    for(const [name,n] of Object.entries({left,right:end,end:side}))$('workspace').style.setProperty('--panel-'+name,n+'px')
    return {left,end,top:document.fullscreenElement?12:innerWidth<=950?130:86,bottom:innerWidth<=850?168:82}
  }
  function focus(cx,cy){
    const a=area()
    x=(canvas.clientWidth+a.left-a.end)/2-cx*k
    y=(canvas.clientHeight+a.top-a.bottom)/2-cy*k
    draw()
  }
  function fit(){
    area()
    if(!image||!canvas.clientWidth||!canvas.clientHeight)return
    const b=image.getBBox()
    if(!b.width||!b.height)return
    const a=area()
    k=Math.min(10,Math.max(50,canvas.clientWidth-a.left-a.end-44)/b.width,Math.max(60,canvas.clientHeight-a.top-a.bottom-36)/b.height)
    focus(b.x+b.width/2,b.y+b.height/2)
  }
  function magnify(ratio,a=canvas.clientWidth/2,b=canvas.clientHeight/2){
    if(symbol!==null)return
    const next=Math.max(.00001,Math.min(50,k*ratio))
    x=a-(a-x)*next/k
    y=b-(b-y)*next/k
    k=next
    draw()
  }
  $('fit').onclick=e=>{fit();if(e.isTrusted)canvas.closest('.fg-viewport').scrollIntoView({block:'nearest'})}
  $('less').onclick=()=>magnify(1/1.3)
  $('more').onclick=()=>magnify(1.3)
  globalThis.forestCamera={focus}
  function refresh(){
    if(!image||!canvas.contains(image))return
    const now=[view.value,image.dataset.layout,image.getAttribute('viewBox')].join('|')
    if(now!==key){key=now;fit()}else draw()
  }
  new MutationObserver(refresh).observe(canvas,{childList:true})
  refresh()
  function local(e){
    const b=canvas.getBoundingClientRect()
    return [e.clientX-b.left-canvas.clientLeft,e.clientY-b.top-canvas.clientTop]
  }
  canvas.onpointerdown=canvas.onpointermove=canvas.onlostpointercapture=null
  canvas.addEventListener('wheel',e=>{
    if(!image)return
    e.preventDefault()
    magnify(Math.exp(-Math.sign(e.deltaY)*Math.min(.45,Math.abs(e.deltaY)*(e.deltaMode ? .09 : .002))),...local(e))
  },{passive:false})
  canvas.addEventListener('keydown',e=>{
    if(e.code==='Space'){space=true;e.preventDefault()}
    const d={ArrowLeft:[80,0],ArrowRight:[-80,0],ArrowUp:[0,80],ArrowDown:[0,-80]}[e.key]
    if(d&&symbol===null){e.preventDefault();x+=d[0];y+=d[1];draw()}
  })
  window.addEventListener('keyup',e=>{if(e.code==='Space')space=false})
  canvas.addEventListener('blur',()=>{space=false})
  canvas.addEventListener('pointerdown',e=>{
    if(!image||e.button>1)return
    canvas.focus({preventScroll:true})
    if(symbol!==null){e.stopImmediatePropagation();return}
    if(!space&&!fingers.size&&e.button===0&&e.isPrimary&&paper?.ok&&!dirty&&$('dragMode').checked){
      const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(image.getScreenCTM().inverse())
      if(paper.shapes.some(s=>Math.abs(p.x-s.x)<=s.w&&Math.abs(p.y-s.y)<=s.h)){
        symbol=e.pointerId
        return
      }
    }
    e.stopImmediatePropagation()
    e.preventDefault()
    canvas.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId,local(e))
  },true)
  canvas.addEventListener('pointermove',e=>{
    const old=fingers.get(e.pointerId)
    if(!old)return
    const p=local(e)
    fingers.set(e.pointerId,p)
    if(fingers.size===1){x+=p[0]-old[0];y+=p[1]-old[1];draw()}
    else if(fingers.size===2){
      const other=[...fingers.values()].find(q=>q!==p)
      const dist=q=>Math.hypot(q[0]-other[0],q[1]-other[1])
      magnify(dist(p)/Math.max(.01,dist(old)),...other)
    }
  })
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    canvas.addEventListener(type,e=>{
      fingers.delete(e.pointerId)
      if(symbol===e.pointerId)symbol=null
    },true)
  }
})()
// Presentation overrides are keyed by view, kind and canonical ID.
;(function diagramInspector(){
  const fonts=['Arial','Georgia','Verdana','Courier New','IBM Plex Sans','JetBrains Mono']
  const box=document.createElement('section')
  box.id='fgInspector'
  box.hidden=true
  box.setAttribute('aria-label','Estilo del diagrama')
  box.innerHTML=`<div class="fg-row"><strong></strong><button aria-label="Cerrar estilo">×</button></div>
    <label>Línea<input type="color" name="stroke"></label>
    <label>Relleno<input type="color" name="fill"></label>
    <label>Texto<input type="color" name="text"></label>
    <label>Fuente<select name="font"></select></label>
    <label>Puntos<input name="size" type="number" min="9" max="30" step="0.1"></label>
    <label>Negrita<input name="bold" type="checkbox"></label>
    <label>Cursiva<input name="italic" type="checkbox"></label>
    <button id="styleReset">Restablecer estilo</button>`
  canvas.closest('.fg-viewport').append(box)
  const fields=[...box.querySelectorAll('input,select')]
  const warning=document.createElement('p')
  warning.id='styleWarning'
  warning.setAttribute('role','status')
  $('legend').after(warning)
  const styles=new Map()
  let chosen,press
  const close=()=>{box.hidden=true;chosen=null}
  box.querySelector('button').onclick=()=>{close();canvas.focus()}
  box.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();box.querySelector('button').click()}}
  for(const name of fonts)box.querySelector('select').add(new Option(name,name))
  function valid(k,v){
    if(['stroke','fill','text'].includes(k))return /^#[0-9a-f]{6}$/i.test(v)
    if(k==='font')return fonts.includes(v)
    if(k==='size')return typeof v==='number'&&v>=9&&v<=30
    return ['bold','italic'].includes(k)&&typeof v==='boolean'
  }
  const key=(kind,id)=>JSON.stringify([view.value,kind,id])
  function identity(el){
    if(!el?.dataset)return
    const d=el.dataset
    if(d.kind)return key(d.kind,d.ref)
    if(d.flow)return key('flow',d.flow)
    if(d.label){
      const node=[...el.ownerSVGElement.querySelectorAll('[data-kind]')].find(n=>n.dataset.ref===d.label)
      return key(node?.dataset.kind||'flow',d.label)
    }
  }
  function apply(svg){
    if(!svg?.dataset.layout)return
    for(const el of svg.querySelectorAll('[data-kind],[data-flow],[data-label]')){
      const st=styles.get(identity(el))
      if(!st)continue
      if(el.dataset.label){
        for(const [attr,value] of [['fill',st.text],['font-family',st.font],['font-size',st.size&&st.size*25.4/72],['font-weight',st.bold==null?null:st.bold?700:400],['font-style',st.italic==null?null:st.italic?'italic':'normal']]){
          if(value!=null)el.setAttribute(attr,value)
        }
      }else{
        if(st.stroke){
          el.setAttribute('stroke',st.stroke)
          if(el.dataset.flow)el.nextElementSibling?.setAttribute('fill',st.stroke)
        }
        if(st.fill&&['rect','ellipse'].includes(el.localName))el.setAttribute('fill',st.fill)
      }
    }
  }
  function refresh(){
    if(!image||!canvas.contains(image)||!image.dataset.layout){close();warning.hidden=true;return}
    apply(image)
    const list=[...image.querySelectorAll('[data-kind],[data-flow]')]
    if(chosen&&!list.some(e=>identity(e)===chosen))close()
    const changed=list.some(e=>{
      const s=styles.get(identity(e))
      return s&&(s.size||s.font||s.bold!=null||s.italic!=null)
    })
    warning.hidden=!changed
    if(changed&&!inkFits(image)){
      warning.textContent='Texto superpuesto o fuera de A4. Reducí el tamaño o restablecé el estilo antes de imprimir.'
      return
    }
    warning.textContent=changed?'Tipografía personalizada. Revisá los rótulos y el ajuste A4 antes de imprimir. El editor PDF puede sustituir fuentes.':''
  }
  new MutationObserver(refresh).observe(canvas,{childList:true,subtree:true})
  function select(id){
    if(!id||!image?.dataset.layout){close();return}
    const node=[...image.querySelectorAll('[data-kind],[data-flow]')].find(e=>identity(e)===id)
    const label=[...image.querySelectorAll('[data-label]')].find(e=>identity(e)===id)
    if(!node||!label)return close()
    chosen=id
    const get=k=>label.getAttribute(k)
    const defaults={stroke:node.getAttribute('stroke'),fill:node.getAttribute('fill'),text:get('fill'),font:get('font-family').split(',')[0],size:+(get('font-size')*72/25.4).toFixed(1),bold:+get('font-weight')>=600,italic:get('font-style')==='italic'}
    box.querySelector('strong').textContent=JSON.parse(id)[2]
    for(const el of fields){
      const v=defaults[el.name]
      el.parentElement.hidden=el.name==='fill'&&!['rect','ellipse'].includes(node.localName)
      if(el.type==='checkbox')el.checked=v
      else el.value=el.type==='color'&&!valid(el.name,v)?'#ffffff':v
    }
    box.hidden=false
    box.classList.toggle('fg-left',node.getBoundingClientRect().left>canvas.getBoundingClientRect().left+canvas.clientWidth/2)
  }
  canvas.parentElement.addEventListener('pointerdown',e=>{
    let id=identity(e.target)
    if(!id&&paper?.ok&&image){
      const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(image.getScreenCTM().inverse())
      const i=paper.shapes.findIndex(s=>Math.abs(s.x-p.x)<=s.w&&Math.abs(s.y-p.y)<=s.h)
      if(i>=0)id=identity(image.querySelector('[data-index="'+i+'"]'))
      if(!id){
        const paths=[...image.querySelectorAll('[data-flow]')]
        let min=7/Math.abs(image.getScreenCTM().a)
        for(const path of paths){
          const length=path.getTotalLength()
          const steps=path.localName==='line'?1:32
          let a=path.getPointAtLength(0)
          for(let j=1;j<=steps;j++){
            const b=path.getPointAtLength(length*j/steps)
            const dx=b.x-a.x,dy=b.y-a.y
            const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)))
            const d=Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)
            if(d<min){min=d;id=identity(path)}
            a=b
          }
        }
      }
    }
    press={id,x:e.clientX,y:e.clientY}
  },{capture:true})
  canvas.addEventListener('pointerup',e=>{
    if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<4)select(press.id)
    press=null
  })
  canvas.addEventListener('keydown',e=>{
    if(e.key==='Escape')close()
    if(e.key==='Enter'&&image?.dataset.layout){
      const keys=[...new Set([...image.querySelectorAll('[data-kind],[data-flow]')].map(identity))]
      select(keys[(keys.indexOf(chosen)+1)%keys.length])
    }
  })
  box.onchange=e=>{
    const el=e.target,k=el.name,v=el.type==='checkbox'?el.checked:el.type==='number'?el.valueAsNumber:el.value
    if(!chosen||!valid(k,v)){el.reportValidity();return}
    styles.set(chosen,{...styles.get(chosen),[k]:v})
    refresh()
  }
  $('styleReset').onclick=()=>{
    styles.delete(chosen)
    close()
    if(!dirty)render()
  }
  globalThis.diagramStyles={
    save:()=>[...styles],
    load(rows=[]){
      styles.clear()
      close()
      if(!Array.isArray(rows))return
      for(const row of rows){
        if(!Array.isArray(row)||typeof row[0]!=='string'||!row[1])continue
        styles.set(row[0],Object.fromEntries(Object.entries(row[1]).filter(([k,v])=>valid(k,v))))
      }
    }
  }
})()

// Full-width Studio. Only overlays reserve space in the fit calculation.
;(function studioSurface(){
  const workspace=$('workspace'), board=view.closest('section')
  const data=$('tableTitle').closest('details')
  const scene=canvas.parentElement
  workspace.append(scene)
  const info=document.createElement('details')
  info.id='fgInfo'
  const summary=document.createElement('summary')
  summary.textContent='Datos y salida'
  info.append(summary,$('legend'),$('styleWarning'),board.querySelector('.fg-prefs'),data)
  board.append(info)
  const update=()=>{
    document.body.classList.toggle('studio-on',!$('engine').hidden&&!workspace.hidden)
    if(!image&&$('data').querySelector('table')&&!dirty){info.open=true;data.open=true}
    else if(image&&info.open&&!info.matches(':focus-within'))info.open=false
  }
  const observer=new MutationObserver(update)
  for(const el of [workspace,$('engine')])observer.observe(el,{attributes:true,attributeFilter:['hidden']})
  observer.observe(canvas,{childList:true})
  update()
  const adjust=()=>requestAnimationFrame(()=>{if(document.body.classList.contains('studio-on'))$('fit').click()})
  window.addEventListener('resize',adjust)
  for(const d of workspace.querySelectorAll('.fg-options>details,nav>details,#fgInfo')){
    d.addEventListener('toggle',()=>{
      if(d.open)for(const other of workspace.querySelectorAll('.fg-options>details,nav>details,#fgInfo'))if(other!==d)other.open=false
    })
  }
})()
