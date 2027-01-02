// Convex hulls of subdivided cubics bound the entire curve, including
// the interval between samples. Keep the validated chord on any doubt.
function curvedPaths(svg,plan){
  if(plan.layout==='sectors')return svg
  const mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2})
  function boxes([a,b,c,d],level=4){
    if(!level){
      const x=[a.x,b.x,c.x,d.x],y=[a.y,b.y,c.y,d.y]
      return [[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]]
    }
    const ab=mid(a,b),bc=mid(b,c),cd=mid(c,d)
    const l=mid(ab,bc),r=mid(bc,cd),m=mid(l,r)
    return boxes([a,ab,l,m],level-1).concat(boxes([m,r,cd,d],level-1))
  }
  const overlaps=([a,b,c,d],[e,f,g,h])=>a<=g+.55&&b<=h+.55&&c+.55>=e&&d+.55>=f
  const bounds=s=>[s.x-s.w,s.y-s.h,s.x+s.w,s.y+s.h]
  const lines=[...svg.querySelectorAll('line[data-flow]')]
  const routes=plan.records.map(({u,v})=>boxes([u,u,v,v]))
  plan.records.forEach(({a,b,u,v,label},i)=>{
    const dy=v.y-u.y
    if(!a||!b||Math.abs(dy)<22||Math.abs(u.x-v.x)<3||Math.abs(mid(u,v).y-label.y)>.01)return
    if((u.y-a.y)*dy<=0||(v.y-b.y)*dy>=0)return
    const p={x:u.x,y:u.y+dy*.36},q={x:v.x,y:v.y-dy*.36}
    const hull=boxes([u,p,q,v])
    const obstacles=plan.shapes.filter(s=>s!==a&&s!==b).map(bounds)
    for(const [j,r] of plan.records.entries())if(j!==i)obstacles.push(bounds(r.label),...routes[j])
    if(hull.some(h=>obstacles.some(o=>overlaps(h,o))))return
    // A supporting tangent at each process must leave the entire curve outside.
    for(const [s,t,others] of [[a,u,[p,q,v]],[b,v,[q,p,u]]]){
      if(['store','entity'].includes(s.n.kind))continue
      if(others.some(o=>(t.x-s.x)*(o.x-t.x)/s.w**2+(t.y-s.y)*(o.y-t.y)/s.h**2<=0))return
    }
    const line=lines[i],path=document.createElementNS(svg.namespaceURI,'path')
    for(const attr of line.attributes)if(!/^[xy][12]$/.test(attr.name))path.setAttribute(attr.name,attr.value)
    path.setAttribute('d','M'+u.x+' '+u.y+' C'+p.x+' '+p.y+' '+q.x+' '+q.y+' '+v.x+' '+v.y)
    path.setAttribute('fill','none')
    line.nextElementSibling.setAttribute('transform','translate('+v.x+' '+v.y+') rotate('+(dy>0?90:-90)+')')
    line.replaceWith(path)
    routes[i]=hull
  })
  return svg
}