const $=id=>document.getElementById(id), board=$('board')
const names={cell:'電池',lamp:'燈泡',sw:'開關',fan:'風扇',clip:'迴紋針',rubber:'橡皮擦'}
const jobs=[
 ['幫奶奶點亮路燈','將電池和燈泡接成一圈，讓路燈亮起來。','電池兩端要經過燈泡連成一圈。點電池右端，再點燈泡右端。'],
 ['讓奶奶能關燈','把開關接進電路，試試讓燈亮起來，再把它關掉。','把燈右端接到開關，開關另一端接電池右端。點開關切換，記得通電。'],
 ['找出導電的寶物','把橡皮擦和金屬迴紋針輪流接在缺口。兩種都測一次！','把空著的兩端分別接到材料兩側。測完點材料換另一種，接線會保留。'],
 ['兩盞燈，一條路','讓電流依序經過兩盞燈。成功後，點一盞燈試試拔掉它。','燈和燈中間接一條線，剩下的兩端分別接到電池兩端。'],
 ['麵店想自己開燈','幫兩盞燈各接一條通路。拔掉一盞時，另一盞要繼續亮。','電池正極接到兩盞燈的左端，負極接到兩盞燈的右端。同一點能接兩條線。'],
 ['讓風扇倒轉','接好風扇，觀察轉向，再點電池把正負極對調。','電池兩端分別接風扇兩端。通電後點電池，選「正負極對調」。'],
 ['自由實驗室','從下方加入元件。試試不同的電池接法，觀察燈泡、開關和風扇。','先把一顆電池和一盞燈接成一圈，再加入另一盞燈。線交叉不相接，要接在同一個圓點。']
]
let P=[],W=[],level=0,pick=-1,live=false,result=null,historyStack=[],seen=[],win=false,drag,muted=false,ac,anim=0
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
function burst(x,y,fire=false){
 const c=$('fx'),ctx=c.getContext('2d');c.width=1000;c.height=H;const start=performance.now(),token=++anim
 const dots=Array.from({length:115},(_,i)=>({x:(Math.random()-.5)*(fire?390:940),y:-Math.random()*(fire?360:510),size:3+Math.random()*9,i}))
 function frame(t){
 if(token!==anim)return
 const a=(t-start)/1000;ctx.clearRect(0,0,1000,H)
 if(a>1.45)return
 ctx.save();ctx.translate(x,y);ctx.globalAlpha=Math.max(0,1-a/1.45)
 for(const p of dots){
 const smoke=fire&&p.i<18
 ctx.fillStyle=smoke?'#c6d3df38':(fire?['#ff4321','#ffb718','#fff7a4']:['#ffdc50','#53ffce','#ff8197','#a6baff'])[p.i% (fire?3:4)]
 ctx.beginPath()
 if(smoke)ctx.arc(p.x*a*.32,p.y*a*.7,12+a*32,0,7)
 else if(fire&&p.i<53)ctx.ellipse(p.x*.16,p.y*.23*a,18*(1-a*.65),35*(1-a*.65),.3*Math.sin(a*33+p.i),0,7)
 else ctx.ellipse(p.x*a,p.y*a+340*a*a,p.size*.45,p.size,a*12+p.i,0,7)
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
