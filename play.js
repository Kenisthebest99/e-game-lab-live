let readyPair=false,previousMessage=""
function save(){
 historyStack.push(structuredClone({P,W,level,live,seen,win,readyPair,text:pick>=0?previousMessage:$('msg').textContent}))
 if(historyStack.length>500)historyStack.shift()
}
function off(){
 live=false;pick=-1;result=null;anim++;$('fx').width=1000
}
function start(n){
 off();readyPair=false;level=n;win=false;seen=[];P=[];W=[]
 const add=(k,x,y)=>P.push({k,x,y:Math.round(y*H)})
 add('cell',500,.73)
 drag=null
 if(n>=6&&n<FREE){
 const m=missions[n-6]
 P=m.parts.map((k,i)=>({k,x:[250,750,250,750][i],y:Math.round(H*(i<2?.7:.25))}))
 W=m.wires.map(w=>[...w])
 }else if(n===FREE){add('lamp',500,.25)}
 else if(n===5)add('fan',500,.25)
 else if(n===0){add('lamp',500,.25);W=[[0,2]]}
 else{
 add('lamp',280,.26)
 add(['','sw','rubber','lamp','lamp'][n],720,.26)
 if(n===1||n===2)W=[[0,2]]
 }
 const activityMode=!!missions[n-6]?.activity
 $('labAction').hidden=!activityMode
 $('desk').hidden=activityMode
 $('tools').parentElement.style.display=activityMode?'none':''
 $('tip').hidden=activityMode
 $('face').parentElement.style.minHeight=activityMode?'240px':''
 $('next').textContent=n===FREE-1?'自由實驗 →':'下一關 →'
 $('goal').textContent=jobs[n][1]
 $('clue').textContent='提示｜'+jobs[n][2]
 showHint(false)
 tell(activityMode?'按「開始挑戰」進入任務。':n===FREE?'選擇下方元件開始實驗。':n===0?'還差一條線！點兩個閃亮接點，再按「通電測試」。':'點選兩個金色接點拉線，接好後按「通電測試」。')
 draw()
}
function mark(k){if(!seen.includes(k))seen.push(k)}
function test(){
 readyPair=false;pick=-1;result=solve(P,W)
 const {hot,burn,v}=result
 live=true;win=false
 if(hot>=0||burn>=0){
 const part=P[hot>=0?hot:burn]
 off();burst(part.x,part.y,true);beep(true)
 tell(hot>=0?'滋啪！電流太大，已自動斷電。看看正負極之間有沒有繞過燈泡的捷徑，或電池方向接反。按「上一步」再改線。':'啪！燈絲燒斷了，已自動斷電。這顆燈泡只適合約 1.5 伏。試著減少電池，模擬燈會自動換新。','angry')
 draw();return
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
 if(level===1){
 const sw=P.findIndex(p=>p.k==='sw')
 if(sw>=0&&lamps.length){
 const alt=P.map((p,i)=>i===sw?{...p,on:!p.on}:p)
 const other=Math.abs(solve(alt,W).v[lamps[0]])>.08
 if(P[sw].on&&lit.length&&!other){mark('on');text='開關接通，燈亮了！再點開關，試著關燈。'}
 else if(!P[sw].on&&!lit.length&&other){
 text='開關斷開了，電流過不去。點開關把燈打開。'
 if(seen.includes('on'))success('你控制了燈！開關切斷唯一的路，形成斷路，燈就熄了。')
 }else text='這個開關還不能控制燈。試著把它接在電流必經的路上。'
 }
 }
 if(level===2){
 const m=P.findIndex(p=>['clip','rubber'].includes(p.k))
 if(m>=0&&lamps.length){
 const alt=P.map((p,i)=>i===m?{...p,k:p.k==='clip'?'rubber':'clip'}:p)
 const other=Math.abs(solve(alt,W).v[lamps[0]])>.08
 if(P[m].k==='clip'&&lit.length&&!other||P[m].k==='rubber'&&!lit.length&&other){
 mark(P[m].k);text=(lit.length?'金屬容易導電，燈亮了！':'乾橡皮擦不易導電，燈沒亮。')+'點材料換另一種。'
 if(seen.length===2)success('你測完兩種材料了！金屬迴紋針容易導電，乾橡皮擦不容易導電。')
 }else text='讓電流一定要經過材料。接好兩端，再換材料比較。'
 }
 }
 if(level===3||level===4){
 const goal=level===3?'串聯':'並聯'
 if(pair===goal){readyPair=true;mark(goal);text+=' 點燈泡，選「拔掉燈泡」來驗證。'}
 else if(pair)text+=' 這關試試'+goal+'。拆線前可以先按「上一步」。'
 else if(lamps.length===1&&seen.includes(goal))text='試試按「上一步」還原，再拔掉一盞。'
 }
 if(level===5&&fan>=0){
 mark(Math.sign(v[fan]));text='風扇正往'+(v[fan]>0?'順':'逆')+'時針轉！點電池，把正負極對調。'
 if(seen.length===2)success('風扇反轉了！電池正負極對調，通過馬達的電流方向也反過來了。')
 }
 if(level>=6&&level<FREE){
 const m=missions[level-6]
 if(m.check&&m.check(v,lit,fan))success(m.lesson)
 else if(level===7&&seen.length===1&&lit.length)text='燈亮了！點電池對調正負極，測試另一個方向。'
 else if(level===11&&seen.includes('both')&&P[1]?.on)text='燈和風扇都在運作，現在關掉開關。'
 else if(level===12&&seen.length===1)text='已完成一種狀態，請切換開關再觀察。'
 else if(level>=8&&level<=12)text='還沒達成目標。請對照任務檢查接線、元件和開關。'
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
 const p=P[i],running=live,goal=level===3?'串聯':'並聯',verify=running&&p.k==='lamp'&&[3,4].includes(level)&&seen.includes(goal)&&P.filter(q=>q.k==='lamp').length===2&&readyPair
 save();pick=-1
 if(op==='remove'){
 P.splice(i,1);W=W.filter(w=>w.every(j=>(j>>1)!==i)).map(w=>w.map(j=>j>2*i?j-2:j))
 }else if(op==='swap')p.k=p.k==='clip'?'rubber':'clip'
 else p[op]=!p[op]
 if(running){
 test()
 if(verify&&live){
 const idx=P.findIndex(p=>p.k==='lamp')
 if((Math.abs(result.v[idx])>.08)===(level===4)){
 win=true;tell(level===3?'兩盞共用一條路，拔掉一盞就斷路，另一盞也熄了！':'另一盞還亮著！並聯的另一條路仍然接通。','happy');award();draw()
 }
 }
 }else edit('已修改。按「通電測試」看結果。')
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
 if(p.k==='sw'&&level===1)return changePart(i,'on')
 if(['clip','rubber'].includes(p.k)&&level===2)return changePart(i,'swap')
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
 if(P.length>=24)return tell('桌上已經有 24 個元件。先移走幾個吧！')
 let best=Infinity,pos
 for(let i=110;i<=890;i+=30)for(let j=90;j<=H-85;j+=20){
 if(P.some(p=>Math.abs(p.x-i)<195&&Math.abs(p.y-j)<148))continue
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
 if(type==='pin')$('lead').setAttribute('d','M'+pin(i).join(' ')+' L'+x+' '+y)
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
 if(!P.some((q,j)=>j!==i&&Math.abs(q.x-target.x)<190&&Math.abs(q.y-target.y)<132)){save();P[i]=target}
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
$('clear').onclick=()=>{save();P=[];W=[];seen=[];edit('從下方加入元件，或按「上一步」復原。')}
$('undo').onclick=()=>{
 if(pick>=0){pick=-1;tell(previousMessage);draw();return}
 if(!historyStack.length)return
 off();const s=historyStack.pop();({P,W,level,live,seen,win,readyPair}=s)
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
