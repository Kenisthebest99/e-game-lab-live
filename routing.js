// Orthogonal routing in SVG coordinates. Each component includes its caption.
function wireRouter(){
 const used=[]
 const graphs=[]
 function build(gap){
  const xs=new Set([12,988]),ys=new Set([12,H-12])
  const boxes=P.map(({x,y,k})=>{
   const left=x-gap,right=x+gap,top=y-(k==='lamp'?76:61),bottom=y+93
   for(const xx of [left,right,left-24,right+24])if(xx>=12&&xx<=988)xs.add(xx)
   for(const yy of [top,bottom,y+20,top-24,bottom+24])if(yy>=12&&yy<=H-12)ys.add(yy)
   return {left,right,top,bottom}
  })
  const nodes=new Map(),above=new Map()
  const sorted=set=>Array.from(set).sort((a,b)=>a-b)
  const columns=sorted(xs)
  function join(a,b,axis){
   if(!a)return
   const length=Math.abs(a.x-b.x)+Math.abs(a.y-b.y)
   a.edges.push([b,axis,length]);b.edges.push([a,axis,length])
  }
  for(const y of sorted(ys)){
   let prev
   for(const x of columns){
    if(boxes.some(b=>x>b.left&&x<b.right&&y>b.top&&y<b.bottom)){
     prev=null;above.delete(x);continue
    }
    const n={x,y,edges:[]}
    nodes.set(x+','+y,n)
    if(prev&&!boxes.some(b=>y>b.top&&y<b.bottom&&x>b.left&&prev.x<b.right))join(prev,n,0)
    const up=above.get(x)
    if(up&&!boxes.some(b=>x>b.left&&x<b.right&&y>b.top&&up.y<b.bottom))join(up,n,1)
    prev=n;above.set(x,n)
   }
  }
  return i=>{
   const p=P[i>>1]
   return nodes.get((p.x+(i%2?gap:-gap))+','+(p.y+20))
  }
 }
 function search(a,b,gap){
  const port=graphs[gap]??=build(gap)
  const start=port(a),end=port(b)
  if(!start||!end)return
  const scores=[new Map(),new Map()],queue=[{node:start,axis:0,cost:0}]
  while(queue.length){
   const step=queue.pop(),{node,axis,cost}=step
   if(cost>scores[axis].get(node))continue
   if(node===end){
    const points=[pin(b)]
    for(let s=step;s;s=s.prev)points.push([s.node.x,s.node.y])
    points.push(pin(a))
    return points.reverse()
   }
   for(const [next,dir,len] of node.edges){
    const line=dir?node.x:node.y,from=dir?node.y:node.x,to=dir?next.y:next.x
    const lo=Math.min(from,to),hi=Math.max(from,to)
    let total=cost+len+(axis===dir?0:36)
    for(const s of used){
     if(dir===s.dir&&Math.abs(line-s.line)<20&&hi>s.lo&&lo<s.hi)total+=len*5
     if(dir!==s.dir&&line>s.lo&&line<s.hi&&s.line>=lo&&s.line<hi)total+=46
    }
    if(total>=(scores[dir].get(next)??Infinity))continue
    scores[dir].set(next,total)
    const rank=total+Math.abs(end.x-next.x)+Math.abs(end.y-next.y)
    let l=0,r=queue.length
    while(l<r){const mid=(l+r)>>1;if(queue[mid].rank>rank)l=mid+1;else r=mid}
    queue.splice(l,0,{node:next,axis:dir,cost:total,rank,prev:step})
   }
  }
 }
 return (a,b)=>{
  const points=search(a,b,98)||search(a,b,94)||search(a,b,87)||[pin(a),pin(b)]
  const corners=[]
  for(const p of points){
   const [u,v]=corners.slice(-2)
   if(v&&((u[0]===v[0]&&v[0]===p[0])||(u[1]===v[1]&&v[1]===p[1])))corners.pop()
   corners.push(p)
  }
  let path='M'+corners[0]
  for(let i=1;i<corners.length;i++){
   const [x,y]=corners[i],[px,py]=corners[i-1],next=corners[i+1]
   const dir=Number(x===px),from=dir?py:px,to=dir?y:x
   used.push({dir,line:dir?x:y,lo:Math.min(from,to),hi:Math.max(from,to)})
   if(!next)return path+' L'+x+','+y
   const [nx,ny]=next
   const r=Math.min(11,Math.hypot(px-x,py-y)/2,Math.hypot(nx-x,ny-y)/2)
   path+=' L'+[x+Math.sign(px-x)*r,y+Math.sign(py-y)*r]+' Q'+[x,y]+' '+[x+Math.sign(nx-x)*r,y+Math.sign(ny-y)*r]
  }
  return path
 }
}
