import {topology} from './topologies.mjs'
import {legacy,layout,eventCells} from '../packages/layout.mjs'
import assert from 'node:assert/strict'
const results=[]
for(const kind of ['corpus','star','chain','shared','direct','nonplanar']){
  for(const n of kind==='nonplanar'?[0]:[30,40,50,100]){
    const g=topology(kind,n)
    for(const [strategy,fn] of Object.entries({F7:legacy,canonical:layout,cells:eventCells})){
      const times=[]
      let last
      for(let i=0;i<3;i++){
        const start=performance.now()
        const current=fn(g)
        times.push(performance.now()-start)
        if(last) assert.deepEqual(current,last)
        last=current
        g.nodes.reverse();g.flows.reverse()
      }
      const {width,height,copies=0,fallback,metrics}=last
      assert.deepEqual(last.routes.map(r=>r.id).sort(),g.flows.map(f=>f.id).sort())
      results.push({kind,n:n||3,strategy,fallback,flows:g.flows.length,copies,width,height,area:width*height,...metrics,
        ...(process.argv.includes('--time')?{medianMs:+times.sort((a,b)=>a-b)[1].toFixed(2)}:{})})
    }
  }
}
console.log(JSON.stringify(results,null,2))
