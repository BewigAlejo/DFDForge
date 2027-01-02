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
 $('learnTab').onclick=()=>learn(true)
 $('createTab').onclick=()=>learn(false)
 $('tourStart').onclick=()=>{learn(false);$('tutorial').click()}
 $('dental').onclick=()=>{learn(false);businessCase(dental,'event/reservar')}
 $('pdfTab').onclick=()=>{
   learn(false)
   if($('compose').disabled)return alert('Analizá el modelo y elegí una vista A4 con nombres disponible para insertar.')
   $('compose').click()
 }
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