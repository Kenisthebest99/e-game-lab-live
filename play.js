let previousMessage=""
function save(){
 historyStack.push(structuredClone({P,W,level,live,win,text:pick>=0?previousMessage:$('msg').textContent}))
 if(historyStack.length>500)historyStack.shift()
}
function off(){
 live=false;pick=-1;result=null;anim++;$('blast')?.remove();$('fx').width=1000
}
const freeTip=$('tip').textContent
function start(n){
 off();level=n;win=false;P=[];W=[]
 const add=(k,x,y)=>P.push({k,x,y:Math.round(y*H)})
 add('cell',500,.73)
 drag=null
 if(n>=6&&n<FREE){
 const m=missions[n-6]
 P=m.parts.map((k,i)=>({k,x:[250,750,250,750][i],y:Math.round(H*(i<2?.7:.25))}))
 W=m.wires.map(w=>[...w])
 }else if(n===FREE){add('lamp',500,.25)}
 else if(n===5){add('fan',500,.25);W=[[0,2],[1,3]]}
 else if(n===0){add('lamp',500,.25);W=[[0,2]]}
 else{
 add('lamp',280,.26)
 add(['','sw','rubber','lamp','lamp'][n],720,.26)
 if(n<=2)W=[[0,2],[3,4],[5,1]]
 if(n===3)W=[[0,2],[5,1]]
 if(n===4)W=[[0,2],[1,3]]
 }
 const activityMode=!!missions[n-6]?.activity
 $('labAction').hidden=!activityMode
 $('desk').hidden=activityMode
 $('tools').parentElement.style.display=activityMode?'none':''
 $('tools').style.display=n===FREE?'':'none'
 $('tip').textContent=n===FREE?freeTip:'任務元件已鎖定。點電線可拆線，按「清空」還原本關。僅限模擬。'
 $('restart').hidden=!activityMode&&n!==FREE
 $('tip').hidden=activityMode
 $('face').parentElement.style.minHeight=activityMode?'240px':''
 $('next').textContent=n===FREE-1?'自由實驗 →':'下一關 →'
 $('goal').textContent=jobs[n][1]
 $('clue').textContent='提示｜'+jobs[n][2]
 showHint(false)
 tell(activityMode?'按「開始挑戰」進入任務。':n===FREE?'選擇下方元件開始實驗。':[1,2,5,7,9].includes(n)?jobs[n][2]:n===6?'點電池兩端之間的彎線，拆掉捷徑。':n===0?'還差一條線！點兩個閃亮接點，再按「通電測試」。':'點選兩個金色接點拉線，接好後按「通電測試」。')
 draw()
}
function test(){
 pick=-1;result=solve(P,W)
 const {hot,burn,v}=result
 live=true;win=false
 if(hot>=0||burn>=0){
 const source=hot>=0?hot:burn
 off();beep(true)
 tell(hot>=0?'滋啪！電流過大，已斷電。檢查短路或電池方向。':'啪！電壓過高，已斷電並換新燈泡。請檢查電池接法。','angry')
 draw();explode(source);return
 }
 const lamps=P.map((p,i)=>p.k==='lamp'?i:-1).filter(i=>i>=0)
 const lit=lamps.filter(i=>Math.abs(v[i])>.08)
 const fan=P.findIndex((p,i)=>p.k==='fan'&&Math.abs(v[i])>.08)
 const cell=P.some(p=>p.k==='cell')
 let text=!cell?'少了電池。從下方加入一顆電池。':lit.length?'亮了！電池兩端經過燈泡連成一圈，這就是通路。':fan>=0?'風扇轉起來了！電能讓馬達轉動。':'燈沒亮。沿著電線找一圈，哪裡斷開了？點「提示」看看。'
 let pair=''
 if(lamps.length===2&&lit.length===2){
 const [a,b]=lamps
 const depends=Math.abs(solve(P,W,a).v[b])<.08&&Math.abs(solve(P,W,b).v[a])<.08
 const net=i=>{
 const set=new Set([i])
 for(const j of set)for(const [x,y] of W)if(x===j||y===j)set.add(x===j?y:x)
 return set
 }
 const l=net(a*2),r=net(a*2+1)
 if(depends)pair='串聯'
 else if(l.has(2*b)&&r.has(2*b+1)||l.has(2*b+1)&&r.has(2*b))pair='並聯'
 if(pair)text=pair==='串聯'?'串聯！兩盞燈共用一條路，分到的電壓較少。':'並聯！每盞都有自己的路，電壓跟電池差不多。'
 }
 const success=t=>{win=true;text=t}
 if(level===FREE&&lamps.length===1&&lit.length&&P.filter(p=>p.k==='cell').length===2){
 const cells=P.flatMap((p,i)=>p.k==='cell'?[i]:[])
 const links=(a,b)=>W.some(w=>w.includes(a)&&w.includes(b))
 const [a,b]=cells.map(i=>2*i+Number(!!P[i].flip))
 if(links(a,b)&&links(a+1,b+1))text='兩顆相同電池並聯，電壓仍接近 1.5 伏。看看燈泡，和一顆電池時差不多亮！'
 }
 if(level===0&&lit.length)success('奶奶看得見路了！電流經過燈泡再回到電池，這一圈叫「通路」。')
 if(level===1||level===2){
 const alternate=P.map((p,i)=>i!==2?p:level===1?{...p,on:false}:{...p,k:'rubber'})
 if(lit.length&&Math.abs(solve(alternate,W).v[1])<.08)
  success(level===1?'開關接通，電流就能通過燈泡。':'金屬迴紋針能導電！')
 else text=jobs[level][2]
 }
 if(level===3||level===4){
 const goal=level===3?'串聯':'並聯'
 if(pair===goal)success(text)
 else text='還沒接成'+goal+'。'+jobs[level][2]
 }
 if(level===5){
 if(v[1]<-.08)success('風扇逆時針轉了！電流方向會影響馬達轉向。')
 else text=jobs[level][2]
 }
 if(level>=6&&level<FREE){
 const m=missions[level-6]
 if(m.check?.(v,lit,fan))success(m.lesson)
 else text=jobs[level][2]
 }
 tell(text,win||lit.length?'happy':'wait');beep()
 if(win)award()
 draw()
}
function award(){
 if(!stars.includes(level)){stars.push(level);try{localStorage.setItem('glow-stars',JSON.stringify(stars))}catch{}}
 burst(500,H*.55);$('next').textContent=level===FREE-1?'自由實驗 →':'下一關 →'
}
function edit(message){
 off();win=false;tell(message||'接好了嗎？按「通電測試」看看。');draw()
}
function changePart(i,op){
 if(op==='remove'&&level!==FREE)return
 const p=P[i],running=live
 save();pick=-1
 if(op==='remove'){
 P.splice(i,1);W=W.filter(w=>w.every(j=>(j>>1)!==i)).map(w=>w.map(j=>j>2*i?j-2:j))
 }else if(op==='swap')p.k=p.k==='clip'?'rubber':'clip'
 else p[op]=!p[op]
 if(running)test()
 else edit('已修改。按「通電測試」看結果。')
}
function panel(title,choices){
 $('head').textContent=title;$('levels').replaceChildren()
 for(const [label,f] of choices){
 const b=document.createElement('button');b.textContent=label;b.onclick=()=>{$('panel').close();f()};$('levels').append(b)
 }
 $('panel').showModal()
}
function inspect(i){
 const p=P[i]
 if(level!==FREE&&p.k==='cell'&&[5,7,9].includes(level))return changePart(i,'flip')
 if(p.k==='sw'&&level!==FREE)return changePart(i,'on')
 if(['clip','rubber'].includes(p.k)&&level===2)return changePart(i,'swap')
 if(level!==FREE)return tell('這是任務需要的'+names[p.k]+'。點金色接點可以拉線。')
 const choices=[]
 if(p.k==='sw')choices.push([p.on?'關掉開關':'接通開關',()=>changePart(i,'on')])
 if(p.k==='cell')choices.push(['正負極對調',()=>changePart(i,'flip')])
 if(['clip','rubber'].includes(p.k))choices.push(['換另一種材料',()=>changePart(i,'swap')])
 choices.push([p.k==='lamp'?'拔掉燈泡':'移除元件',()=>changePart(i,'remove')])
 if(p.k==='lamp'&&live&&P.filter(q=>q.k==='lamp').length===2)choices.unshift(['先猜猜看，拔掉後另一盞會怎樣？回去看電路',()=>{}])
 panel(names[p.k],choices)
 const goal=document.createElement('p');goal.textContent=jobs[level][1];$('levels').prepend(goal)
}
function point(e){
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(board.getScreenCTM().inverse())
 return [Math.round(p.x),Math.round(p.y)]
}
function clamp(x,y){return [Math.max(110,Math.min(890,x)),Math.max(90,Math.min(H-85,y))]}
function addPart(k,x,y,source={}){
 if(level!==FREE)return
 if(P.length>=24)return tell('桌上已經有 24 個元件。先移走幾個吧！')
 let best=Infinity,pos
 for(let i=110;i<=890;i+=30)for(let j=90;j<=H-85;j+=20){
 if(P.some(p=>Math.abs(p.x-i)<200&&Math.abs(p.y-j)<172))continue
 const d=Math.hypot(x-i,y-j)
 if(d<best){best=d;pos=[i,j]}
 }
 if(!pos)return tell('桌面滿了！移動或移除一些元件，再試一次。')
 save();P.push({...source,k,x:pos[0],y:pos[1]});edit('加入了'+names[k]+'。點兩個金色接點拉線。')
}
function connect(a,b){
 if(a===b){if(pick>=0)tell(previousMessage);pick=-1;draw();return}
 if(W.some(w=>w.includes(a)&&w.includes(b))){pick=-1;tell('這兩點已經連好了。試試另一個接點。');draw();return}
 save();W.push([a,b]);edit(a>>1===b>>1&&P[a>>1].k==='cell'?'這條線直接連到電池兩端。猜猜按下測試時，保護裝置會做什麼？':undefined)
}
board.onpointerdown=e=>{
 if(drag||!e.isPrimary||e.button!==0)return
 const o=e.target.closest('[data-pin],[data-wire],[data-part]')
 if(!o){if(pick>=0)tell(previousMessage);pick=-1;draw();return}
 const [type,id]=Object.entries(o.dataset)[0],i=+id
 const [x,y]=point(e)
 drag={type,i,x,y,p:{...P[i]},moved:false}
 board.setPointerCapture(e.pointerId)
}
board.onpointermove=e=>{
 if(!drag||!e.isPrimary)return
 const [x,y]=point(e),{type,i,p}=drag,dx=x-drag.x,dy=y-drag.y
 if(!drag.moved&&Math.hypot(dx,dy)<10)return
 drag.moved=true
 if(type==='pin'){
  const end=P.flatMap((_,k)=>[2*k,2*k+1]).find(j=>j!==i&&Math.hypot(pin(j)[0]-x,pin(j)[1]-y)<44)
  $('lead').setAttribute('d',end===undefined?'M'+pin(i).join(' ')+' L'+x+' '+y:wireRouter()(i,end))
 }
 if(type==='part'){[P[i].x,P[i].y]=clamp(p.x+dx,p.y+dy);draw()}
}
board.onpointercancel=()=>{if(drag?.type==='part')P[drag.i]=drag.p;drag=null;draw()}
board.onpointerup=e=>{
 if(!drag||!e.isPrimary)return
 const {type,i,p,moved}=drag;drag=null
 if(type==='pin'){
 if(moved){
 const [x,y]=point(e)
 const j=P.flatMap((_,k)=>[k*2,k*2+1]).find(k=>Math.hypot(pin(k)[0]-x,pin(k)[1]-y)<44)
 if(j!==undefined)return connect(i,j)
 }else if(pick>=0)return connect(pick,i)
 if(pick<0)previousMessage=$('msg').textContent;pick=i;tell('再點另一個金色接點，就能接上電線。');draw()
 }else if(type==='wire'&&!moved){save();W.splice(i,1);edit('電線拆下來了。可以重新接線，或按「上一步」。')}
 else if(type==='part'){
 if(!moved)return inspect(i)
 const target=P[i];P[i]=p
 if(!P.some((q,j)=>j!==i&&Math.abs(q.x-target.x)<200&&Math.abs(q.y-target.y)<172)){save();P[i]=target}
 draw()
 }
}
for(const [k,name] of Object.entries(names)){
 const b=document.createElement('button')
 b.innerHTML='<svg viewBox="-88 -67 176 119" text-anchor="middle" font-size="25">'+icon({k})+'</svg>'+name
 b.id='add-'+k
 b.onpointerdown=e=>{if(e.button===0)b.setPointerCapture(e.pointerId)}
 b.onpointerup=e=>{if(e.button!==0)return;const [x,y]=point(e);if(y>=0&&y<=H&&x>0&&x<1000)addPart(k,x,y);else addPart(k,500,H/2)}
 b.onclick=e=>{if(!e.detail)addPart(k,500,H/2)}
 $('tools').append(b)
}
$('close').onclick=()=>$('panel').close()
$('sound').onclick=()=>{muted=!muted;$('sound').textContent=muted?'音效 關':'音效 開';beep()}
$('power').onclick=()=>{save();if(live){off();tell('已斷電。可以改線，或再通電一次。');draw()}else test()}
$('clear').onclick=()=>{save();if(level!==FREE)return start(level);P=[];W=[];edit('從下方加入元件，或按「上一步」復原。')}
$('undo').onclick=()=>{
 if(pick>=0){pick=-1;tell(previousMessage);draw();return}
 if(!historyStack.length)return
 off();const s=historyStack.pop();({P,W,level,live,win}=s)
 if(live)result=solve(P,W)
 tell(s.text,win?'happy':'wait');draw()
}
function go(n){historyStack=[];start(n)}
$('map').onclick=openMap
$('free').onclick=()=>go(FREE)
$('next').onclick=()=>go(level+1)
function showHint(open){
 $('clue').hidden=!open
 $('hint').textContent=open?'收起提示':'提示'
 $('hint').setAttribute('aria-expanded',String(open))
}
$('hint').onclick=()=>showHint($('clue').hidden)
$('restart').onclick=()=>{save();start(level)}
window.onresize=()=>{
 const h=portrait()?1050:460
 if(H!==h){
 for(const s of [{P},...historyStack])for(const p of s.P)p.y=Math.max(90,Math.min(h-85,p.y*h/H))
 H=h;draw()
 }
}
start(0)
