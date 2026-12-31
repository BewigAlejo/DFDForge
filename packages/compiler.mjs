const forms = {
  split:'i i i i *',
  system:'q', entity:'iq', store:'iq', term:'i = i *', event:'i mode arg q',
  flow:'i i -> i : i', group:'i q q i *', step:'i i q',
  link:'i i i -> i : i', module:'i i q q',
  transform:'i i i i i q', dispatch:'i i i q q', branch:'i i i q', call:'i i i i q'
}
const problem = (code, token, extra={}) => ({
  code, line:token.line, column:token.column, end:token.end,
  severity:'error', value:token.value, ...extra
})

export function lex(lineText, line=1) {
  const tokens=[]
  const pattern=/[ \t]+|#.*|->|[:=]|[A-Za-z_][A-Za-z_0-9]*|"(?:[^"\\]|\\.)*"|[\s\S]/g
  for(const match of lineText.matchAll(pattern)){
    const raw=match[0]
    if(raw.startsWith('#')) break
    if(/^[ \t]/.test(raw)) continue
    const token={line,column:match.index+1,end:match.index+1+raw.length,value:raw,type:'i'}
    if(raw.startsWith('"')){
      token.type='q'
      try { token.value=JSON.parse(raw) } catch { throw problem('LEX',token) }
      if(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff\ud800-\udfff]/u.test(token.value))throw problem('LEX',token)
      if(!token.value.trim()) throw problem('EMPTY',token)
    } else if(['->',':','='].includes(raw)) token.type=raw
    else if(!/^[A-Za-z_]/.test(raw)) throw problem('LEX',token)
    tokens.push(token)
  }
  return tokens
}

export function parse(source){
  const ast=[], diagnostics=[]
  if(source.length>262144) return {ast,diagnostics:[problem('LIMIT',{line:1,column:1,end:1})]}
  source.split(/\r?\n/).forEach((text,index)=>{
    try {
      const [head,...rest]=lex(text,index+1)
      if(!head) return
      const kind=head.value
      if(head.type!=='i'||!Object.hasOwn(forms,kind)) throw problem('STATEMENT',head)
      const fields=[]
      let pos=0
      const take=type=>{
        const token=rest[pos++]??{line:index+1,column:text.length+1,end:text.length+1}
        if(token.type!==type) throw problem('SYNTAX',token,{expected:type})
        if(type==='i'||type==='q') fields.push(token)
      }
      for(const part of forms[kind].replace(/^([iq]+)(?= |$)/,s=>[...s].join(' ')).split(' ')){
        if(part==='*'){while(pos<rest.length) take('i')}
        else if(part==='mode'){
          take('i')
          if(!['on','at'].includes(fields[1].value)) throw problem('MODE',fields[1])
        } else take(part==='arg'?(fields[1].value==='on'?'i':'q'):part)
      }
      if(['flow','link'].includes(kind)&&rest[pos]?.type==='q')take('q')
      if(pos<rest.length) throw problem('EXTRA',rest[pos])
      ast.push({kind,head,fields})
    } catch(error){ if(!error.code) throw error; diagnostics.push(error) }
  })
  return {ast,diagnostics}
}

export function compile(source){
  const {ast,diagnostics}=parse(source)
  if(diagnostics.length) return {diagnostics,ir:null}
  const decisions=[], calls=[], splits=[], assigned=new Set()
  const symbols=new Map(), nodes=[], terms=[], flows=[], groups=[], modules=[]
  const report=(code,t,extra)=>diagnostics.push(problem(code,t,extra))
  const first={line:1,column:1,end:1}
  let system
  for(const a of ast){
    const t=a.fields[0]
    if(a.kind==='system'){
      if(system) report('SYSTEM',t)
      else system=t.value
    } else if(symbols.has(t.value)) report('DUPLICATE',t,{related:symbols.get(t.value).fields[0]})
    else symbols.set(t.value,a)
  }
  if(!system) report('SYSTEM',first)
  function ref(t,...kinds){
    const found=symbols.get(t.value)
    if(!found||!kinds.includes(found.kind)){report('REFERENCE',t,{expected:kinds});return}
    return found
  }
  const grouped=new Set(), access=new Map()
  for(const [id,{kind,fields:f}] of symbols){
    const [,a,b,c,d]=f.map(t=>t.value)
    const base={id,line:f[0].line}
    if(kind==='term'){
      const args=f.slice(2)
      const min=new Map([['text',0],['number',0],['record',1],['choice',2],['optional',1],['list',1]]).get(a)
      if(min===undefined||args.length<min||(!['choice','record'].includes(a)&&args.length!==min)) report('ARITY',f[1])
      args.forEach(t=>ref(t,'term'))
      terms.push({...base,op:a,args:args.map(t=>t.value)})
    } else if(kind==='event'){
      if(a==='on'){
        const trigger=ref(f[2],'flow')
        if(trigger&&(trigger.fields[2].value!==id||symbols.get(trigger.fields[1].value)?.kind!=='entity')) report('TRIGGER',f[2])
      }
      nodes.push({...base,kind,label:c,mode:a,condition:b})
    } else if(kind==='step'){
      ref(f[1],'event')
      nodes.push({...base,kind,parent:a,label:b})
    } else if(kind==='group'){
      for(const t of f.slice(3)){
        ref(t,'event')
        if(grouped.has(t.value)) report('GROUP_OVERLAP',t)
        grouped.add(t.value)
      }
      groups.push({...base,label:a,reason:b,members:f.slice(3).map(t=>t.value)})
    } else if(kind==='split'){
      ref(f[1],'flow')
      for(const t of f.slice(2))ref(t,'link')
      for(const t of f.slice(1)){
        if(assigned.has(t.value))report('SPLIT_REUSE',t)
        assigned.add(t.value)
      }
      splits.push({...base,flow:a,parts:f.slice(2).map(t=>t.value)})
    } else if(kind==='transform'){
      ref(f[1],'event')
      for(const t of f.slice(2,5)) ref(t,'step')
      decisions.push({...base,kind,event:a,input:b,center:c,output:d,reason:f[5].value})
    } else if(kind==='dispatch'){
      ref(f[1],'event')
      ref(f[2],'step')
      decisions.push({...base,kind,event:a,selector:b,criterion:c,reason:d})
    } else if(kind==='branch'){
      ref(f[1],'dispatch')
      ref(f[2],'step')
      decisions.push({...base,kind,dispatch:a,destination:b,condition:c})
    } else if(kind==='call'){
      ref(f[1],'module')
      ref(f[2],'module')
      ref(f[3],'term')
      if(a===b) report('SELF_CALL',f[2])
      calls.push({...base,caller:a,callee:b,term:c,reason:d})
    } else if(kind==='module'){
      ref(f[1],'step')
      modules.push({...base,step:a,responsibility:b,reason:c})
    } else if(kind==='flow'||kind==='link'){
      const detail=kind==='link'
      if(detail) ref(f[1],'event')
      const [src,dst,term,caption]=f.slice(detail?2:1)
      const process=detail?'step':'event'
      const ends=[src,dst].map(t=>ref(t,process,'entity','store'))
      const count=ends.filter(x=>x?.kind===process).length
      if(!count||(!detail&&count===2)||src.value===dst.value) report('ENDPOINT',src)
      ends.forEach((x,i)=>{
        if(x?.kind==='step'&&x.fields[1].value!==a) report('PARENT',f[1])
        if(!detail&&x?.kind==='store'){
          const key=x.fields[0].value
          access.set(key,(access.get(key)||0)|(1<<i))
        }
      })
      ref(term,'term')
      flows.push({...base,...(caption?{label:caption.value}:{}),source:src.value,target:dst.value,term:term.value,parent:detail?a:null})
    } else nodes.push({...base,kind,label:a})
  }
  if(!nodes.some(n=>n.kind==='event')) report('EVENT',first)
  for(const n of nodes) if(n.kind==='store'&&access.get(n.id)!==3)
    report('STORE_ACCESS',symbols.get(n.id).fields[0],{severity:'warning'})
  // Remove leaves iteratively so deep declarations cannot overflow the call stack.
  const users=new Map(), remaining=new Map(), queue=[]
  for(const t of terms){
    remaining.set(t.id,t.args.length)
    if(!t.args.length) queue.push(t.id)
    for(const arg of t.args){
      if(!users.has(arg)) users.set(arg,[])
      users.get(arg).push(t.id)
    }
  }
  for(const key of queue) for(const id of users.get(key)??[]){
    remaining.set(id,remaining.get(id)-1)
    if(!remaining.get(id)) queue.push(id)
  }
  if(queue.length<terms.length&&!diagnostics.some(d=>d.code==='REFERENCE'))
    report('CYCLIC_TYPE',symbols.get(terms.find(t=>remaining.get(t.id)).id).fields[0])
  const ir=diagnostics.some(d=>d.severity==='error')?null:{version:1,system,nodes,terms,flows,groups,modules,decisions,calls,splits}
  return {diagnostics,ir}
}
