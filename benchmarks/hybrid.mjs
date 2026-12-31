import {topology} from './topologies.mjs'
import {hybrid,layout,legacy} from '../packages/layout.mjs'
import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'
const rows=[]
for(const size of [30,40,50,100])for(const kind of ['corpus','direct','connected','skips']){
  const g=topology(kind==='direct'?'direct':'corpus',size)
  if(['connected','skips'].includes(kind))for(let i=1;i<size;i++){
    g.flows.push({source:'event'+(i-1),target:'event'+i,id:'chain'+i,term:'batch'})
    if(kind==='skips'&&i>=4&&i%3===0)g.flows.push({source:'event'+i,target:'event'+(i-4),id:'return'+i,term:'check'})
  }
  for(const [name,fn] of Object.entries({F7:legacy,canonical:layout,hybrid})){
    const times=[]
    let r
    for(let i=0;i<3;i++){
      const now=performance.now(),run=fn(g)
      times.push(performance.now()-now)
      if(r)assert.deepEqual(run,r)
      r=run
      g.nodes.reverse();g.flows.reverse()
    }
    const signature=e=>[e.id,e.source,e.target,e.term].join('/')
    assert.deepEqual(r.routes.map(signature).sort(),g.flows.map(signature).sort())
    const {width,height,copies=0,fallback,metrics}=r
    rows.push({size,kind,name,flows:g.flows.length,fallback,copies,width,height,area:width*height,...metrics,
      ...(process.argv.includes('--time')?{medianMs:+times.sort((a,b)=>a-b)[1].toFixed(2)}:{})})
  }
}
console.log(JSON.stringify(rows,null,2))
