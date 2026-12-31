import {sample} from './cases.mjs'
const {flows}=sample(50)
const lines=['system "Observation review"','entity in "Requester"','entity out "Reviewer"','term observation = text']
for(let i=0;i<5;i++) lines.push('store store'+i+' "Archive '+i+'"')
for(let i=0;i<50;i++) lines.push('event event'+i+' on f'+(4*i)+' "Record sample '+i+'"')
for(const {id,source,target,term} of flows) lines.push(['flow',id,source,'->',target,':',term].join(' '))
console.log(lines.join('\n'))
