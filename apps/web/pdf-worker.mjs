// Isolated local writer. No DOM, file paths or network reads.
const sourceNumber=n=>1+(n-1)%60
let writer
self.onmessage=async ({data})=>{
  try{
    writer=self.PDFLib
    const {file,sequence,turns,insertion,index,slot,viewport,placement}=data
    const bytes=new Uint8Array(await file.arrayBuffer())
    if(!sequence){
      const pdf=await writer.PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true})
      if(pdf.getPageCount()>60||!pdf.getPageCount())throw Error('PAGES')
      for(const [,obj] of pdf.context.enumerateIndirectObjects()){
        if(obj instanceof writer.PDFDict&&['AcroForm','SigFlags','ByteRange','XFA','OpenAction','AA','JS','JavaScript','EmbeddedFiles','RichMediaContent'].some(k=>obj.has(writer.PDFName.of(k))))throw Error('ACTIVE')
      }
      self.postMessage({valid:true})
      return
    }
    {
      const doc=await writer.PDFDocument.load(bytes,{updateMetadata:false})
      const originalPages=doc.getPages()
      for(const [i,num] of sequence.entries()){
        if(num>60){
          const [copy]=await doc.copyPages(doc,[sourceNumber(num)-1].map(k=>doc.getPages().indexOf(originalPages[k])))
          doc.insertPage(i,copy)
          continue
        }
        const pages=doc.getPages(),j=pages.indexOf(originalPages[num-1])
        if(j===i)continue
        const item=pages[j]
        doc.removePage(j)
        doc.insertPage(i,item)
      }
      while(doc.getPageCount()>sequence.length)doc.removePage(doc.getPageCount()-1)
      sequence.forEach((num,i)=>{
        const p=doc.getPage(i)
        if(turns[num])p.setRotation(writer.degrees((p.getRotation().angle+turns[num])%360))
      })
      let inventory=[]
      for(const [i,n] of sequence.entries()){
        const current=doc.getPage(i)
        if(i===slot){
          try{inventory=(await inspectPage(current)).items.map(({type,label})=>({type,label}))}
          catch{inventory=[]}
        }
        if(data.edits?.[n])await applyEdits(doc,current,data.edits[n],data.files)
      }
      for(const [i,num] of sequence.entries()){
        for(const insertion of data.fixed?.[num]||[])await draw(doc.getPage(i),doc,insertion)
      }
      const destination=insertion==='overlay'?doc.getPage(slot):doc.insertPage(index,[viewport.width,viewport.height])
      if(placement)await draw(destination,doc,placement)
      const output=await doc.save({useObjectStreams:false,updateFieldAppearances:false})
      self.postMessage({output,inventory},[output.buffer])
    }
  }catch(error){
    self.postMessage({error:error.message})
  }
}
  function colour(hex){
    if(!hex||hex==='none')return undefined
    if(hex==='white')return writer.rgb(1,1,1)
    const h=hex.length===4?hex.slice(1).split('').map(c=>c+c).join(''):hex.slice(1)
    return writer.rgb(...[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255))
  }
  async function draw(page,doc,placement){
    const {pushGraphicsState,popGraphicsState,concatTransformationMatrix,StandardFonts}=writer
    const normal=await doc.embedFont(StandardFonts.Helvetica)
    const bold=await doc.embedFont(StandardFonts.HelveticaBold)
    const {W,H,tx,ty,ax,ay,bx,by,elements,layer,note,bitmap}=placement
    page.pushOperators(pushGraphicsState(),concatTransformationMatrix(ax-tx,ay-ty,bx-tx,by-ty,tx,ty),writer.setLineJoin(writer.LineJoinStyle.Round))
    if(layer!=='dfd'){
      if(layer==='note'){
        const text=note.trim()
        if(!text)throw Error('EMPTY')
        page.drawText(text,{x:1,y:-6,font:normal,size:5})
      }else{
        if(!bitmap)throw Error('IMAGE')
        page.drawImage(await doc.embedPng(bitmap.bytes),{x:0,y:-H,width:W,height:H})
      }
      page.pushOperators(popGraphicsState())
      return
    }
    page.drawRectangle({x:0,y:-H,width:W,height:H,color:writer.rgb(1,1,1)})
    for(const el of elements){
      const attr=a=>el.attrs[a],num=a=>Number(attr(a)??0)
      const style={color:colour(attr('fill')),borderColor:colour(attr('stroke')),borderWidth:num('stroke-width')}
      const X=num('x'),Y=-(el.baseline??num('y'))
      switch(el.localName){
        case 'title':break
        case 'rect':page.drawRectangle({...style,x:X,y:Y-num('height'),width:num('width'),height:num('height')});break
        case 'ellipse':page.drawEllipse({...style,x:num('cx'),y:-num('cy'),xScale:num('rx'),yScale:num('ry')});break
        case 'line':page.drawLine({start:{x:num('x1'),y:-num('y1')},end:{x:num('x2'),y:-num('y2')},color:style.borderColor,thickness:style.borderWidth});break
        case 'path':{
          const m=el.matrix
          if(m)page.pushOperators(pushGraphicsState(),concatTransformationMatrix(m.a,-m.b,-m.c,m.d,m.e,-m.f))
          page.drawSvgPath(attr('d'),{...style,x:0,y:0})
          if(m)page.pushOperators(popGraphicsState())
          break
        }
        case 'text':{
          const font=num('font-weight')===700?bold:normal,size=num('font-size')
          const offset=font.widthOfTextAtSize(el.textContent,size)*({start:0,middle:.5,end:1}[attr('text-anchor')]??0)
          page.drawText(el.textContent,{x:X-offset,y:Y,size,font,color:style.color})
          break
        }
        default:throw Error('SVG')
      }
    }
    page.pushOperators(popGraphicsState())
    return
  }

// Accept only complete independent q/Q blocks. Offsets refer to the original stream.
async function inspectPage(page){
  const name=writer.PDFName.of
  const get=(d,k)=>d?.lookup(name(k))
  const resources=page.node.Resources()
  if(page.node.Annots()?.size()||get(page.node,'Group')||get(page.node,'StructParents'))throw Error('UNSUPPORTED')
  const contents=page.node.Contents()
  const streams=contents instanceof writer.PDFArray?contents.asArray().map(r=>page.doc.context.lookup(r)):[contents]
  if(streams.length>256)throw Error('LIMIT')
  const parts=[],items=[]
  let budget=512*1024
  for(const stream of streams){
    if(!(stream instanceof writer.PDFRawStream)||stream.dict.keys().some(k=>!['/Length','/Filter'].includes(String(k))))throw Error('STREAM')
    let bytes=stream.getContents()
    if(bytes.length>budget)throw Error('LIMIT')
    const filter=get(stream.dict,'Filter')
    if(filter){
      if(String(filter)!=='/FlateDecode')throw Error('FILTER')
      const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate')).getReader()
      const result=new Uint8Array(budget)
      let size=0
      for(;;){
        const {value,done}=await reader.read()
        if(done)break
        if(size+value.length>budget){await reader.cancel();throw Error('LIMIT')}
        result.set(value,size)
        size+=value.length
      }
      bytes=result.subarray(0,size)
    }
    budget-=bytes.length
    if(bytes.some(b=>b>126||b<32&&![9,10,13].includes(b)))throw Error('BINARY')
    const src=new TextDecoder().decode(bytes),part=parts.length
    parts.push(src)
    const token=/\s+|\/[A-Za-z0-9_-]+|[A-Za-z]+|[-+]?(?:\d+(?:\.\d*)?|\.\d+)|<([0-9a-fA-F]{2})*>|\([^()\\]*\)|[\[\]]/y
    let pos=0,block=[]
    while(pos<src.length){
      token.lastIndex=pos
      const match=token.exec(src)
      if(!match)throw Error('TOKEN')
      const s=match[0],start=pos
      pos=token.lastIndex
      if(!s.trim())continue
      if(block.length>24||items.length>300||s.length>1024)throw Error('LIMIT')
      if(start&&/[a-zA-Z0-9.+_-]/.test(src[start-1])&&/^[a-zA-Z0-9.+_-]/.test(s))throw Error('TOKEN')
      block.push({s,start,end:pos})
      if(s!=='Q')continue
      const w=block.map(t=>t.s)
      const item={part,start:block[0].start,end:pos}
      const number=i=>Number.isFinite(+w[i])&&Math.abs(+w[i])<1e6
      if(w.length===11&&w[0]==='q'&&w[7]==='cm'&&w[9]==='Do'&&w[8].startsWith('/')&&
        [1,2,3,4,5,6].every(number)&&((+w[1]*+w[4]>0&&!+w[2]&&!+w[3])||(+w[2]*+w[3]<0&&!+w[1]&&!+w[4]))){
        const obj=get(get(resources,'XObject'),w[8].slice(1))?.dict
        if(String(get(obj,'Subtype'))!=='/Image'||['SMask','Mask','ImageMask','OC','Alternates','SMaskInData'].some(k=>obj.has(name(k))))throw Error('IMAGE')
        items.push({...item,type:'image',label:'Imagen '+get(obj,'Width')+' × '+get(obj,'Height'),a:block[8].start,b:block[8].end})
      }else{
        if(w[0]!=='q'||w[1]!=='BT'||w.at(-2)!=='ET'||![16,18].includes(w.length))throw Error('TEXT')
        const i=w[2].startsWith('/')?2:9,j=i===2?5:2
        if(w[i+2]!=='Tf'||!w[i].startsWith('/')||!number(i+1)||+w[i+1]<=0||w[j+6]!=='Tm'||
          w.slice(j,j+4).join(' ')!=='1 0 0 1'||!number(j+4)||!number(j+5))throw Error('FONT')
        const font=get(get(resources,'Font'),w[i].slice(1))
        const family=String(get(font,'BaseFont')).slice(1)
        if(!/^(?:(?:Helvetica|Courier)(?:-Bold|-Oblique|-BoldOblique)?|Times-(?:Roman|Bold|Italic|BoldItalic))$/.test(family)||String(get(font,'Encoding'))!=='/WinAnsiEncoding'||
          String(get(font,'Subtype'))!=='/Type1'||font.keys().some(k=>!['/Type','/Encoding','/Subtype','/BaseFont'].includes(String(k))))throw Error('FONT')
        const array=w.length===18
        if(array?w[12]!=='['||w[14]!==']'||w[15]!=='TJ':w[13]!=='Tj')throw Error('RUN')
        const t=block[array?13:12]
        if(!['<','('].includes(t.s[0]))throw Error('STRING')
        const raw=t.s.slice(1,-1)
        const data=t.s[0]==='<'?writer.PDFHexString.of(raw).asBytes():Uint8Array.from(raw,c=>c.charCodeAt(0))
        if(!data.length||data.some(b=>b<32||b>=127&&b<160))throw Error('ENCODING')
        items.push({...item,type:'text',family,label:new TextDecoder('windows-1252').decode(data),size:+w[i+1],a:t.start,b:t.end})
      }
      block=[]
    }
    if(block.length)throw Error('UNBALANCED')
  }
  return {parts,items}
}

async function applyEdits(doc,page,changes,files){
  const {parts,items}=await inspectPage(page)
  const key=writer.PDFName.of,ctx=doc.context
  const fonts=new Map()
  let objects
  for(const id of Object.keys(changes).map(Number).sort((a,b)=>b-a)){
    const item=items[id],edit=changes[id]
    let {part,a,b}=item,value=''
    if(edit.remove){
      a=item.start
      b=item.end
    }else if(item.type==='text'){
      if(!fonts.has(item.family))fonts.set(item.family,await doc.embedFont(item.family))
      const font=fonts.get(item.family)
      const width=s=>Array.from(s,c=>font.widthOfTextAtSize(c,item.size)).reduce((a,b)=>a+b,0)
      if(!edit.text?.trim()||/[^\x20-\x7e\xa0-\xff]/.test(edit.text)||width(edit.text)>width(item.label)+.001)throw Error('WIDTH')
      value=String(font.encodeText(edit.text))
    }else{
      if(!objects){
        const res=page.node.Resources().clone(ctx)
        objects=res.lookup(key('XObject')).clone(ctx)
        res.set(key('XObject'),objects)
        page.node.set(key('Resources'),res)
      }
      const png=await doc.embedPng(await files[edit.file].arrayBuffer())
      const k=objects.uniqueKey('Cambio')
      objects.set(k,png.ref)
      value=String(k)
    }
    parts[part]=parts[part].slice(0,a)+value+parts[part].slice(b)
  }
  page.node.set(key('Contents'),ctx.register(ctx.flateStream(parts.join('\n'))))
}
