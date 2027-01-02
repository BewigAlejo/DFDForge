{
 const help={
 system:'"nombre del sistema"',entity:'id "rol externo"',store:'id "nombre del almacén"',
 term:'id = tipo [campo …]',event:'id (on flujo | at "momento") "acción"',
 flow:'id origen -> destino : término ["nombre"]',group:'id "propósito" "justificación" evento …',
 step:'id evento "acción"',link:'id evento origen -> destino : término ["nombre"]',
 split:'id flujo enlace enlace …',module:'id paso "responsabilidad" "justificación"',
 transform:'id evento entrada centro salida "motivo"',dispatch:'id evento selector "criterio" "motivo"',
 branch:'id decisión paso "alternativa"',call:'id móduloOrigen móduloDestino término "motivo"'
 }
 for(const key of Object.keys(forms)){
   if(!help[key])throw Error(key)
   const line=document.createElement('p'),code=document.createElement('code')
   code.textContent=key+' '+help[key]
   line.append(code)
   $('grammar').append(line)
 }
 $('sampleDsl').textContent=dental
 function learn(active){
   $('workspace').hidden=active
   $('learn').hidden=!active
   $('learnTab').setAttribute('aria-current',String(active))
   $('createTab').setAttribute('aria-current',String(!active))
   window.scrollTo(0,0)
 }
 $('lessonReport').onclick=()=>{learn(false);$('reportExample').click()}
 $('learnTab').onclick=()=>learn(true)
 $('createTab').onclick=()=>learn(false)
 $('tourStart').onclick=()=>{learn(false);$('tutorial').click()}
 $('dental').onclick=()=>{learn(false);businessCase(dental,'event/reservar')}
 const output=document.createElement('button')
 output.id='exportDfd'
 output.textContent='Exportar DFD'
 output.onclick=()=>{if($('svg').disabled)return alert('Analizá primero el modelo.');$('svg').click()}
 $('compose').before(output)
 const png=document.createElement('button')
 png.id='png'
 png.textContent='PNG'
 $('svg').after(png)
 png.onclick=async()=>{
   const drawing=$('canvas').querySelector('svg')
   if(!drawing||dirty)return alert('Analizá primero el modelo.')
   const clone=drawing.cloneNode(true),box=drawing.viewBox.baseVal
   const scale=Math.min(4096/Math.max(box.width,box.height),2048/box.width)
   const surface=document.createElement('canvas')
   for(const dim of ['width','height']){
     surface[dim]=Math.ceil(box[dim]*scale)
     clone.setAttribute(dim,surface[dim])
   }
   const ctx=surface.getContext('2d'),img=new Image()
   img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(clone))
   await img.decode()
   ctx.fillStyle='#fff'
   ctx.fillRect(0,0,surface.width,surface.height)
   ctx.drawImage(img,0,0)
   const a=document.createElement('a')
   a.download='DFDForge.png'
   a.href=surface.toDataURL()
   a.click()
 }
}
{
 const extra=document.createElement('details'),title=document.createElement('summary')
 title.textContent='Más formatos y pruebas'
 extra.id='extraTools'
 extra.append(title)
 $('compose').after(extra)
 for(const key of ['json','svg','png','mmd','references','rings','a4','demo','design'])extra.append($(key))
 for(const key of ['maintenance','purchases','libraryCase']){
   $(key).addEventListener('click',()=>$('createTab').click())
 }
}

$('eventForm').onsubmit=e=>{
 e.preventDefault()
 const names=['roleName','requestName','actionName','replyName'].map(k=>$(k).value.trim())
 if(names.some(n=>!n))return alert('Completá los cuatro nombres.')
 const [role,request,action,reply]=names.map(n=>JSON.stringify(n))
 const model=[
   'system '+action,'entity rol '+role,'term pregunta = text','term respuesta = text',
   'event consultar on entrada '+action,
   'flow entrada rol -> consultar : pregunta '+request,
   'flow salida consultar -> rol : respuesta '+reply
 ].join('\n')+'\n'
 if(!analyze(model).ir)return alert('Revisá los nombres.')
 businessCase(model,'event/consultar')
 if(source.value===model)$('wizard').open=false
}
