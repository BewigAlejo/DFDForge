const lines=['system "Sample processing"','entity input "Lab"','entity output "Review board"','term observation = text','term batch = text','event cycle on ext0 "Process batch"']
for(let i=0;i<5;i++)lines.push('store store'+i+' "Archive '+i+'"')
for(let i=0;i<50;i++){
  const step='event'+i
  lines.push('step '+step+' cycle "Station '+i+'"')
  const pairs=[['input',step],[step,'output'],[step,'store'+i%5],['store'+(i+1)%5,step]]
  for(const [j,[a,b]] of pairs.entries()){
    const k=4*i+j
    lines.push('flow ext'+k+' '+(a===step?'cycle':a)+' -> '+(b===step?'cycle':b)+' : observation')
    lines.push('link f'+k+' cycle '+a+' -> '+b+' : observation')
  }
  if(i)lines.push('link chain'+i+' cycle event'+(i-1)+' -> '+step+' : batch')
}
console.log(lines.join('\n'))
