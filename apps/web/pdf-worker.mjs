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
      const destination=insertion==='overlay'?doc.getPage(slot):doc.insertPage(index,[viewport.width,viewport.height])
      if(placement)await draw(destination,doc,placement)
      const output=await doc.save({useObjectStreams:false,updateFieldAppearances:false})
      self.postMessage({output},[output.buffer])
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
