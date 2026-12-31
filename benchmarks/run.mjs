import {layout,legacy,layered} from '../packages/layout.mjs'
import {sample} from './cases.mjs'
import assert from 'node:assert/strict'
import os from 'node:os'
const rows=[]
const timed=process.argv.includes('--time')
if(timed) console.error(process.version,os.cpus()[0].model,os.platform())
for(const n of [0,30,40,50,100]){
  const g=sample(n)
  for(const [name,fn] of Object.entries({baseline:x=>legacy(x,true),F7:legacy,
    layers:x=>layered(x,false),neighbors:layered,selected:layout})){
    let result
    const times=[]
    for(let i=0;i<10;i++){
      g.nodes.reverse();g.flows.reverse()
      const start=performance.now(), current=fn(g)
      times.push(performance.now()-start)
      if(result) assert.deepEqual(current,result)
      result=current
    }
    times.sort((a,b)=>a-b)
    const {width,height,metrics}=result
    rows.push({events:n||'K3,3',strategy:name,edges:g.flows.length,width,height,...metrics,
      ...(timed?{medianMs:+((times[4]+times[5])/2).toFixed(2),maxMs:+times[9].toFixed(2)}:{})})
  }
}
console.log(JSON.stringify(rows,null,2))
