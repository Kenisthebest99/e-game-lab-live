const $=id=>document.getElementById(id), board=$('board')
const names={cell:'電池',lamp:'燈泡',sw:'開關',fan:'風扇',clip:'迴紋針',rubber:'橡皮擦'}
const jobs=[
 ['幫奶奶點亮路燈','將電池和燈泡接成一圈，讓路燈亮起來。','電池兩端要經過燈泡連成一圈。點電池右端，再點燈泡右端。'],
 ['開關亮燈','用開關點亮燈泡。','點開關接通，再按通電測試。'],
 ['找出導電的寶物','換上能讓燈亮的材料。','點橡皮擦換成金屬迴紋針，再通電。'],
 ['兩盞燈，一條路','把兩盞燈串聯點亮。','把兩盞燈中間的接點連起來。'],
 ['麵店的雙燈','把兩盞燈並聯點亮。','把第二盞燈的左右接點分別接到電池兩端。'],
 ['讓風扇倒轉','讓風扇逆時針轉。','點電池對調正負極，再通電。'],
 ['自由實驗室','從下方加入元件。試試不同的電池接法，觀察燈泡、開關和風扇。','先把一顆電池和一盞燈接成一圈，再加入另一盞燈。線交叉不相接，要接在同一個圓點。']
]
let P=[],W=[],level=0,pick=-1,live=false,result=null,historyStack=[],win=false,drag,muted=false,ac,anim=0
let stars=[]
try{stars=JSON.parse(localStorage.getItem('glow-stars')||'[]')}catch{}
const portrait=()=>innerWidth<=580
let H=portrait()?1050:460
function tell(text,mood='wait'){
 $('msg').textContent=text;$('face').src='c-grandma-'+mood+'.webp'
}
function beep(bad=false){
 if(muted||!ac)return
 const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain()
 o.type=bad?'sawtooth':'sine';o.frequency.value=bad?280:740;o.frequency.exponentialRampToValueAtTime(bad?36:1100,t+.17)
 g.gain.value=.065;g.gain.exponentialRampToValueAtTime(.001,t+.28)
 o.connect(g).connect(ac.destination);o.start();o.stop(t+.3)
 if(bad){
 const buf=ac.createBuffer(1,ac.sampleRate*.55,ac.sampleRate),data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,2)*(Math.sin(i/550)>.6?.42:.09)
 const s=ac.createBufferSource();s.buffer=buf;s.connect(ac.destination);s.start()
 }
}
document.addEventListener('pointerdown',()=>{if(!muted&&window.AudioContext){ac??=new AudioContext();if(ac.state==='suspended')ac.resume()}})
// SVG letterboxing and page scroll are already included in the screen matrix.
function explode(index){
 const canvas=document.createElement('canvas')
 canvas.id='blast'
 canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:15'
 canvas.setAttribute('aria-hidden','true')
 document.body.append(canvas)
 const ctx=canvas.getContext('2d')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const token=++anim, start=performance.now()
 const random=Math.random
 function sprite(colors){
  const c=document.createElement('canvas')
  c.width=c.height=160
  const g=c.getContext('2d'),gradient=g.createRadialGradient(80,80,0,80,80,80)
  colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color))
  g.fillStyle=gradient;g.fillRect(0,0,160,160)
  return c
 }
 const flame=sprite(['#fffde6','#ffda61','#ff8320ef','#fb381887','#e8360000'])
 const smoke=sprite(['#342434aa','#4c34459a','#39253400'])
 const clouds=Array.from({length:14},(_,i)=>[Math.cos(i*2.4),Math.sin(i*2.4),.45+random()*.55])
 const sparks=Array.from({length:140},(_,i)=>{
  const angle=random()*Math.PI*2
  return [Math.cos(angle),Math.sin(angle),.3+random()*.95,.5+random()*.95,i%3]
 })
 // Pre-render shaded lobes once, then roll them around the rising crown.
 function lobe(colors){
  const c=document.createElement('canvas');c.width=c.height=128
  const g=c.getContext('2d'),grad=g.createRadialGradient(56,89,4,64,64,64)
  colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v))
  g.fillStyle=grad;g.fillRect(0,0,128,128)
  const pixels=g.getImageData(0,0,128,128),src=pixels.data.slice()
  for(let j=0;j<128;j++)for(let i=0;i<128;i++){
   const n=Math.sin(i*.18+Math.sin(j*.15)*3)+Math.cos(j*.27+i*.12)+.55*Math.sin(i*.49-j*.36)+random()*.55
   const u=Math.min(127,Math.max(0,Math.round(i+5*n)))
   const v=Math.min(127,Math.max(0,Math.round(j+6*n)))
   const k=4*(j*128+i),from=4*(v*128+u)
   for(let a=0;a<3;a++)pixels.data[k+a]=src[from+a]*(1+n*.11)
   pixels.data[k+3]=src[from+3]*Math.min(1,i/9,j/9,(127-i)/9,(127-j)/9)
  }
  g.putImageData(pixels,0,0)
  return c
 }
 const ash=lobe(['#ffb252','#c45d2a','#6b3830','#392938','#95807c','#44344100'])
 const ember=lobe(['#fff7ae','#ffca45','#ff7121','#bc3418','#732721','#49183000'])
 function mushroom(x,y,w,h,t){
  const rise=1-Math.exp(-2.25*t)
  const height=Math.min(h*.62,y*.74,w*.81)*rise
  const span=Math.min(w*.38,height*.63)*(1-.35*Math.exp(-t))
  const top=y-height,mid=x+(Math.max(span,Math.min(w-span,x))-x)*rise
  const fade=Math.min(1,t*3,Math.max(0,(3.37-t)/.98))
  const heat=Math.max(0,1-t/2.7)
  for(let i=0;i<24;i++){
   const f=i/24,r=span*(.18+.14*(1-f)**5+.12*f**6)
   const u=x+(mid-x)*f+Math.sin(i*2+t*4)*r*.45
   puff(ash,u,y-height*f,r,fade)
   puff(ember,u,y-height*f,r*.8,fade*heat*.43)
  }
  for(let i=0;i<32;i++){
   const u=(i/31-.5)*2
   puff(smoke,x+u*span*1.7,y+Math.sin(i*4)*span*.05,span*(.15+.15*Math.cos(u)),fade)
  }
  for(let row=0;row<3;row++)for(let i=0;i<21;i++){
   const u=((i*13)%21)/10-1,angle=t*1.5+i*2.4+row
   const r=span*(.21+.045*Math.sin(angle)+.04*row)
   const px=mid+span*(u*(.62+.07*row)+.045*Math.sin(angle))
   const py=top+span*(.17*row-.17+.18*u*u+.085*Math.cos(angle))
   puff(ash,px,py,r,fade)
   puff(ember,px,py,r*.94,fade*heat*(.65+row*.3))
  }
 }
 function puff(image,x,y,r,a){
  ctx.globalAlpha=Math.min(1,Math.max(0,a))
  ctx.drawImage(image,x-r,y-r,r*2,r*2)
 }
 function frame(now){
  const matrix=board.querySelector('[data-part="'+index+'"]')?.getScreenCTM()
  const t=Math.max(0,(now-start)/1000)
  if(!matrix||token!==anim||t>(reduced?.55:3.45)){canvas.remove();return}
  const x=matrix.e,y=matrix.f,w=canvas.clientWidth,h=canvas.clientHeight
  const scale=Math.min(devicePixelRatio||1,1.5)
  if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
   canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
  }
  ctx.setTransform(scale,0,0,scale,0,0)
  ctx.clearRect(0,0,w,h)
  const radius=Math.max(110,Math.min(w,h)*.31)
  if(reduced){
   puff(flame,x,y,85,.7*(1-t/.55))
  }else{
   const reach=Math.hypot(Math.max(x,w-x),Math.max(y,h-y))
   const wave=reach*(1-Math.exp(-3.6*t))
   ctx.globalAlpha=.32*Math.sin(Math.PI*Math.min(1,t/3.45))
   ctx.fillStyle='#240e22';ctx.fillRect(0,0,w,h)
   if(t>.08)mushroom(x,y,w,h,t-.08)
   ctx.globalCompositeOperation='lighter'
   if(t<1){
    const expansion=1-Math.exp(-7*t)
    puff(flame,x,y,radius*(.35+expansion),1-t)
    for(const [dx,dy,size] of clouds){
     puff(flame,x+dx*size*radius*expansion,y+dy*size*radius*expansion-60*t,radius*(.12+.43*size*expansion),(1-t)**2)
    }
    ctx.globalAlpha=(1-t)**2;ctx.strokeStyle='#ffcc74';ctx.lineWidth=2+10*(1-t)
    ctx.beginPath();ctx.arc(x,y,wave,0,Math.PI*2);ctx.stroke()
   }
   const distance=reach*(1-Math.exp(-2*t))
   for(const [dx,dy,speed,life,color] of sparks){
    if(t>=life)continue
    const px=x+dx*distance*speed,py=y+dy*distance*speed+290*t*t
    const tail=32*speed*Math.exp(-2*t)
    ctx.globalAlpha=1-t/life;ctx.strokeStyle=['#fff5b4','#ff9931','#ff5227'][color]
    ctx.lineWidth=1+speed*2;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-dx*tail,py-dy*tail-7*t);ctx.stroke()
   }
   ctx.globalCompositeOperation='source-over'
  }
  requestAnimationFrame(frame)
 }
 frame(start)
}
function burst(x,y){
 const c=$('fx'),ctx=c.getContext('2d');c.width=1000;c.height=H;const start=performance.now(),token=++anim
 const dots=Array.from({length:115},(_,i)=>({x:(Math.random()-.5)*940,y:-Math.random()*510,size:3+Math.random()*9,i}))
 function frame(t){
 if(token!==anim)return
 const a=(t-start)/1000;ctx.clearRect(0,0,1000,H)
 if(a>1.45)return
 ctx.save();ctx.translate(x,y);ctx.globalAlpha=Math.max(0,1-a/1.45)
 for(const p of dots){
 ctx.fillStyle=['#ffdc50','#53ffce','#ff8197','#a6baff'][p.i%4]
 ctx.beginPath()
 ctx.ellipse(p.x*a,p.y*a+340*a*a,p.size*.45,p.size,a*12+p.i,0,7)
 ctx.fill()
 }
 ctx.restore();requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
const pin=i=>[P[i>>1].x+(i%2?75:-75),P[i>>1].y+20]
function icon(p,v=0){
 const lit=Math.abs(v)>.08,brightness=Math.min(1,Math.abs(v)/1.45)
 const base='<rect x="-76" y="-40" width="152" height="90" rx="21" fill="#0a1d2b" opacity=".65"/><rect x="-75" y="-46" width="150" height="88" rx="20" fill="#ddd4bc" stroke="#fff6dc" stroke-width="4"/>'
 const body={
 cell:'<g transform="scale('+(p.flip?-1:1)+' 1)"><rect x="-54" y="-20" width="12" height="23" rx="4" fill="#798c9e"/><rect x="-46" y="-32" width="96" height="49" rx="8" fill="#1e384a"/><path d="M-40 -32H-7V17H-40Q-46 17 -46 11V-26Q-46 -32 -40 -32" fill="#ff873d"/><path d="M-40 -25H45" stroke="white" opacity=".35" stroke-width="5"/><text x="-26" y="1" fill="white">+</text><text x="32" y="1" fill="white">−</text></g><text y="36" font-size="17">1.5 V</text>',
 lamp:(lit?'<circle r="'+(62+brightness*65)+'" cy="-20" fill="url(#halo)" opacity="'+brightness+'"/>':'')+'<rect x="-17" y="3" width="34" height="30" rx="7" fill="#425569"/><path d="M-17 14H17M-17 23H17" stroke="#9baaba" stroke-width="5"/><path d="M-15 8C-16 -5 -34 -6 -34 -29A34 34 0 1 1 34 -29C34 -6 16 -5 15 8Z" fill="'+(lit?'hsl(46 100% '+(30+brightness*45)+'%)':'#a9c8d0')+'" stroke="#fff9dd" stroke-width="4"/><path d="M-8 7L-13 -23L0 -14L13 -23L8 7" fill="none" stroke="'+(lit?'white':'#45566a')+'" stroke-width="4"/><path d="M-23 -31Q-21 -46 -9 -49" fill="none" stroke="white" stroke-width="6" stroke-linecap="round"/>',
 sw:'<rect x="-52" y="-29" width="104" height="56" rx="17" fill="#2b4657"/><circle cx="'+(p.on?25:-25)+'" r="21" fill="'+(p.on?'#45efad':'#fa865c')+'"/><text x="'+(p.on?-24:24)+'" y="7" fill="white" font-size="18">'+(p.on?'開':'關')+'</text>',
 fan:'<circle r="43" fill="#135467"/><g fill="#69e2cc">'+[0,120,240].map(a=>'<path transform="rotate('+a+')" d="M0 0Q-35 -21 -13 -35Q12 -44 0 0"/>').join('')+(lit?'<animateTransform attributeName="transform" type="rotate" from="0" to="'+(v>0?360:-360)+'" dur="0.65s" repeatCount="indefinite"/>':'')+'</g><circle r="8" fill="#ffd765"/>',
 clip:'<path d="M-28 -9H26C53 -9 53 18 26 18H-28C-62 18 -62 -23 -28 -23H28" stroke="#50697d" fill="none" stroke-width="8" stroke-linecap="round"/>',
 rubber:'<g transform="rotate(-20)"><rect x="-44" y="-22" width="88" height="44" rx="6" fill="#ff8591"/><path d="M-25 -22H17V22H-25Z" fill="#4282b4"/></g>'
 }
 return base+body[p.k]
}
function draw(){
 board.setAttribute('viewBox','0 0 1000 '+H)
 const r=live?result:null
 $('power').textContent=live?'⏻ 斷電':'ϟ 通電測試';$('power').classList.toggle('live',live)
 $('status').textContent=live?'● 通電中':'○ 已斷電'
 $('undo').disabled=!historyStack.length&&pick<0
 $('msg').classList.toggle('won',win)
 $('next').hidden=!win||level===FREE
 $('badge').textContent='★ '+stars.length+' / '+FREE
 $('free').classList.toggle('active',level===FREE)
 $('title').textContent=(level<FREE?String(level+1).padStart(2,'0')+'　':'')+jobs[level][0]
 let s='<defs><radialGradient id="halo"><stop stop-color="#fffab0"/><stop offset="1" stop-color="#ffab00" stop-opacity="0"/></radialGradient></defs>'
 W.forEach(([a,b],i)=>{
 const [x,y]=pin(a),[X,Y]=pin(b),bend=y===Y?(y>H-120?-110:100):0
 const path=(a>>1)===(b>>1)?'M'+x+' '+y+' q'+(X-x)/2+' '+(y>H-120?-216:132)+' '+(X-x)+' 0':'M'+x+' '+y+' C'+x+' '+((y+Y)/2+bend)+' '+X+' '+((y+Y)/2+bend)+' '+X+' '+Y
 s+='<g data-wire="'+i+'" class="wire" stroke-linecap="round" fill="none"><path d="'+path+'" stroke="#071f2d" stroke-width="19"/><path d="'+path+'" stroke="'+['#ff785e','#5ee2ca','#ffd062','#8abaff'][i%4]+'" stroke-width="12"/>'
 if(r&&Math.abs(r.current[i])>.001)s+='<path class="flow" style="animation-direction:'+(r.current[i]>0?'normal':'reverse')+'" d="'+path+'" stroke="white" stroke-width="5"/>'
 s+='</g>'
 })
 P.forEach((p,i)=>{
 s+='<g class="part" data-part="'+i+'" transform="translate('+p.x+' '+p.y+')" text-anchor="middle" font-size="25" fill="#183548">'+icon(p,r?.v[i])+'<text y="76" fill="white" font-size="21">'+names[p.k]+(r&&p.k==='lamp'?' '+Math.abs(r.v[i]).toFixed(2)+' V':'')+'</text></g>'
 })
 P.forEach((p,i)=>[2*i,2*i+1].forEach(j=>{
 const [x,y]=pin(j),glow=pick===j||level===0&&!W.some(w=>w.includes(j))
 s+='<g class="pin" data-pin="'+j+'" transform="translate('+x+' '+y+')"><circle r="29" fill="transparent"/>'+(glow?'<circle r="23" fill="none" stroke="#ffdf58" stroke-width="5"><animate attributeName="opacity" values=".3;1;.3" dur="1.2s" repeatCount="indefinite"/></circle>':'')+'<circle r="15" fill="#f4aa43" stroke="#fff1ae" stroke-width="4"/><circle r="7" fill="#543726"/></g>'
 }))
 board.innerHTML=s+'<path id="lead" stroke="#ffd157" stroke-width="10" stroke-dasharray="12 6" fill="none" pointer-events="none"/>'
}
