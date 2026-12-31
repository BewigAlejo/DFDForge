// A bounded print experiment. Each sector is one capture event, with a handoff per pair.
import {writeFileSync,mkdirSync} from 'node:fs'
import {layout} from '../packages/layout.mjs'
import {topology} from './topologies.mjs'
import assert from 'node:assert/strict'

mkdirSync('out',{recursive:true})
for(const n of [30,40,50]){
  const nodes=[{id:'T',kind:'entity',label:'T'},{id:'D',kind:'store',label:'D'}],flows=[]
  const sectors=[]
  // Every ink box must fit inside its angular sector, with stroke allowance.
  const boxes=[[53,2.96,3],[62,3,2],[71,4,3.5],[80,3,2],[89,4,3]]
  const slack=Math.min(...boxes.map(([r,w,h])=>(r-h)*Math.tan(Math.PI/n)-w-.13))
  if(slack<=0) throw Error('Sector too narrow for these labels at 9 pt')
  for(let i=0;i<n;i++){
    const id=String(i+1), angle=i*360/n
    nodes.push({id,kind:'event',label:id})
    flows.push({id:'a'+id,source:'T',target:id,term:'A'},{id:'b'+id,source:id,target:'D',term:'B'})
    const paired=i%2===0
    if(paired)flows.push({id:'c'+id,source:id,target:String(i+2),term:'C'})
    const theta=Math.PI/n
    const gap=71*Math.sin(theta)-3.45
    const text=(r,s)=>`<text transform="translate(0 -${r}) rotate(${angle>90&&angle<=270?180:0})" y="1.1">${s}</text>`
    // Split the shafts around the flow names, leaving a clear text corridor.
    sectors.push(`<g transform="rotate(${angle})">
      <rect data-ref="T" x="-4" y="-92" width="8" height="6"/>
      <ellipse data-ref="${id}" cy="-71" rx="3.45" ry="3.45"/>
      <path data-ref="D" d="M-2.8 -56h5.6M-2.8 -50h5.6"/>
      ${i?'<path d="M2 -92l2 1.5M.8 -56l2 1.5"/>':''}
      <path data-flow="a${id}" d="M0 -86V-82M0 -78V-74.45m-1 -1.6l1 1.6 1 -1.6"/>
      <path data-flow="b${id}" d="M0 -67.55V-64M0 -60V-56m-1 -1.6l1 1.6 1 -1.6"/>
      ${text(89,'T')}${text(80,'A')}${text(71,id)}${text(62,'B')}${text(53,'D')}
    </g>
    ${paired?`<g transform="rotate(${angle+180/n}) translate(0 ${-71*Math.cos(theta)})">
      <path data-flow="c${id}" d="M${-gap} 0H${gap}m-1 -.6l1 .6 -1 .6" stroke="#b24516" stroke-width=".35"/>
    </g>`:''}`)
  }
  // Use the visible legend as the key for all recurring terms.
  const graph={nodes,flows},before=structuredClone(graph)
  const canonical=layout(graph).metrics
  assert.deepEqual(graph,before)
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="297mm" height="210mm" viewBox="0 0 297 210">
    <style>text{font:3.2px Arial;text-anchor:middle;fill:#10263c;stroke:none}</style>
    <g transform="translate(148.5 105)" fill="none" stroke="#153957" stroke-width=".24">
      ${sectors.join('')}
      <text y="-20" style="font-size:5px;font-weight:bold">DFDForge / ${n}</text>
      <text y="-12">T   Estación de telemetría</text>
      <text y="-6">A   Medición con sello de tiempo</text>
      <text y="0">1-${n}   Validar lectura por canal</text>
      <text y="6">B   Muestra normalizada</text>
      <text y="12">D   Historial de mediciones</text>
      <text y="20" style="fill:#b24516">C   Alerta entre canales (naranja)</text>
      <text y="27">Diagonal = copia visual</text>
    </g>
    <path d="M12 195v2h100v-2" stroke="#153957" stroke-width=".25" fill="none"/>
    <text x="62" y="195">100 mm</text>
  </svg>`
  assert.deepEqual([...svg.matchAll(/data-flow="([^"]+)"/g)].map(m=>m[1]),flows.map(f=>f.id))
  writeFileSync('out/rings-'+n+'.html',`<!doctype html><meta charset="utf-8"><style>@page{size:297mm 210mm;margin:0}body{margin:0}svg{display:block}</style>${svg}`)
  console.log({n,slack,canonicalCrossings:canonical.crossings})
}
console.log('Canonical K3,3 crossings',layout(topology('nonplanar',0)).metrics.crossings)
