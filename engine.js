// Linear DC model, each battery is a 1.5 V source with internal resistance.
// Terminal voltages are solved together, including finite resistance in each lead.
function solve(parts,wires,remove=-1){
 const n=parts.length*2
 const A=Array.from({length:n},(_,i)=>Array.from({length:n+1},(_,j)=>i===j?1e-9:0))
 function edge(a,b,r,v=0){
  const g=1/r; A[a][a]+=g; A[b][b]+=g; A[a][b]-=g; A[b][a]-=g
  A[a][n]+=v*g; A[b][n]-=v*g
 }
 const R=parts.map(({k,on},i)=>i===remove?Infinity:({cell:.14,lamp:8,fan:12,clip:.01,rubber:Infinity,sw:on?.01:Infinity})[k])
 parts.forEach(({k,flip},i)=>edge(2*i,2*i+1,R[i],k==='cell'?(flip?-1.5:1.5):0))
 wires.forEach(([a,b])=>edge(a,b,.005))
 for(let i=0;i<n;i++){
  const d=A[i][i]
  for(let j=i;j<=n;j++)A[i][j]/=d
  for(let k=0;k<n;k++)if(k!==i){
   const m=A[k][i]
   for(let j=i;j<=n;j++)A[k][j]-=m*A[i][j]
  }
 }
 const u=A.map(row=>row[n])
 const v=parts.map((p,i)=>u[2*i]-u[2*i+1])
 const hot=parts.findIndex((p,i)=>p.k==='cell'&&Math.abs(v[i]-(p.flip?-1.5:1.5))/.14>3)
 const burn=parts.findIndex((p,i)=>p.k==='lamp'&&Math.abs(v[i])>1.95)
 return {v,hot,burn,current:wires.map(([a,b])=>(u[a]-u[b])/.005)}
}
