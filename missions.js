const missions=[]
const sandbox=jobs.pop()
function mission(title,task,hint,parts,wires,check,lesson,activity){
 jobs.push([title,task,hint])
 missions.push({task,parts:parts.split(' '),wires:wires.map(w=>[+w[0],+w[1]]),check,lesson,activity})
}
const layout=s=>P.map(p=>p.k).join(' ')===s
const linked=(a,b)=>W.some(w=>w.includes(a)&&w.includes(b))
const loop='cell lamp'
mission('路燈維修隊','拆掉電池兩端的捷徑，讓路燈亮起來。','點電池下方的彎線拆除。短路只能在模擬器中觀察。',loop,['01','02','13'],(v,l)=>layout(loop)&&l.length===1&&W.length===2,'修好了！直接連接兩極會讓電流過大，造成電池發熱。')
mission('換個方向也會亮？','翻轉電池，讓燈泡亮起。','點電池對調正負極，再通電。',loop,['02','13'],(v,l)=>P[0].flip&&l.length,'一般燈絲燈泡不分正負極，反向也會亮。')
const double='cell cell lamp lamp'
mission('雙電池救援','將兩顆電池串聯，讓串聯的兩盞燈各得到約 1.5 V。','把左電池的負極接到右電池的正極。',double,['56','04','37'],v=>layout(double)&&W.length===4&&linked(5,6)&&v.slice(2).every(x=>Math.abs(x)>1.35)&&W.some(([a,b])=>a<4&&b<4),'電池順向串聯可增加總電壓。兩盞相同的燈串聯會分攤電壓。')
mission('沒電的手電筒','線都接好了，兩盞燈卻不亮。只翻轉一顆電池修好它。','兩顆電池的同極相接時，電壓會互相抵消。',double,['56','13','04','27'],v=>layout(double)&&['56','13','04','27'].every(w=>linked(+w[0],+w[1]))&&W.length===4&&Math.abs(v[2])>1.35,'方向修正後，電壓就能相加了！')
mission('長夜照明站','保留原線，將第二顆相同電池並聯，讓燈維持約 1.5 V。','兩顆電池正接正、負接負。只在模擬器操作。','cell cell lamp',['04','15'],v=>layout('cell cell lamp')&&W.length===4&&linked(0,2)&&linked(1,3)&&Math.abs(v[2])>1.4,'相同電池並聯時，電壓接近一顆電池，兩顆電池共同供應電流。')
const mix='cell sw lamp fan'
mission('涼亭總開關','接好總開關，讓兩個設備一起運作。','把開關右端接到風扇左端，點開關接通。',mix,['15','17','02','34'],(v,l,f)=>{
 const off=solve(P.map(p=>({...p,on:false})),W)
 return P[1].on&&l.length&&f>=0&&off.hot<0&&off.v.slice(2).every(x=>Math.abs(x)<.08)
},'總開關能一次控制兩條支路。')
mission('夜市分區控制','讓開關只控制風扇。','把開關右端接到風扇左端。',mix,['04','15','17','02'],(v,l,f)=>{
 const alt=solve(P.map(p=>({...p,on:!p.on})),W)
 return l.length&&alt.hot<0&&alt.burn<0&&Math.abs(alt.v[2])>.08&&(f>=0)===!!P[1].on&&(Math.abs(alt.v[3])>.08)!==!!P[1].on
},'開關放在風扇支路上，關掉風扇時燈仍有完整通路。')
function activity(title,task,hint,lesson,run){
 mission(title,task,hint,'cell lamp',[],null,lesson,run)
}
function finish(){
 if($('panel').open)$('panel').close()
 win=true;tell(missions[level-6].lesson,'happy');award();beep();draw()
}
function magnetic(mode){
 let cells=1,turns=10,dir=1,on=mode!==1
 function render(){
 const strength=on?turns/10*cells:0
 const magnet=mode>0
 const reading=!on?'斷電':dir>0?'通電 →':'通電 ←'
 const observation=magnet?'左端 '+(!on?'○ ━━━ ○':dir>0?'N ━━━ S':'S ━━━ N')+' 右端\n吸起 '+ '📎'.repeat(strength)+' '+strength+' 枚（示意）':'指北針 '+(!on?'↑ 指北':dir>0?'↗ 向右偏':'↖ 向左偏')
 const options=[
 ['對調電池方向',()=>dir=-1],['通電',()=>on=true],
 ['改成 20 圈',()=>turns=20],['再串聯一顆電池',()=>cells=2]]
 const complete=[dir===-1,on,turns===20,cells===2][mode]
 const [label,act]=options[mode]
 panel(jobs[level][0],complete?[['查看原理',()=>{}]]:[[label,()=>{act();render()}]])
 if(complete){win=true;award();beep();draw();tell(missions[level-6].lesson,'happy')}
 const out=document.createElement('output')
 out.textContent=reading+'　'+cells+' 顆電池'+(magnet?'　鐵芯線圈 '+turns+' 圈':'　導線在磁針上方')+'\n'+observation+''
 $('levels').prepend(out)
 const task=document.createElement('p');task.textContent=jobs[level][1];$('levels').prepend(task)
 }
 render()
}
activity('指北針的祕密','讓指北針向左偏轉。','通電後試著對調電池。','電流周圍有磁場，反向時磁針偏轉方向也改變。斷電後回到原方向。',()=>magnetic(0))
activity('磁力吊車','通電吸起迴紋針。','觀察線圈兩端的 N 和 S。','電磁鐵的磁極隨電流方向改變。斷電後磁力大幅減弱。',()=>magnetic(1))
activity('線圈繞幾圈','增加線圈圈數，吸起兩枚迴紋針。','比較吸起的迴紋針數量。','相同電流和鐵芯下，增加線圈圈數能增強磁力。數量是示意值。',()=>magnetic(2))
activity('吊車大力士','增加電池數，吸起兩枚迴紋針。','只改變串聯電池數。','相同線圈下，增加電流可增強磁力。真實線圈會發熱，請勿自行加電池。',()=>magnetic(3))
const extra=[]
function quiz(title,hint,lesson,questions){
 extra.push(questions[1])
 single(title,questions[0])
}
function single(title,[q,yes,no,why]){
 activity(title,q,why,why,()=>{
 function ask(feedback=''){
 const choices=[[yes,finish],[no,()=>ask(why)]]
 if(level%2)choices.reverse()
 panel(q,choices)
 if(feedback){const p=document.createElement('p');p.textContent=feedback;$('levels').prepend(p)}
 }
 ask()
 })
}
quiz('電線剖面偵探','找出導電與絕緣的部分。','銅芯導電，完整塑膠外皮提供絕緣。燈泡要接到兩個不同的金屬接點。',[
 ['電線哪部分讓電流通過？','內部銅線','塑膠外皮','塑膠外皮用來隔開人體與導線。'],
 ['小螺口燈泡要接哪兩處？','底部金屬點和側面螺紋','玻璃和側面螺紋','玻璃無法把電流送進燈絲。']])
quiz('浴室安全巡查','找出可以保護自己的做法。','遠離水與帶電設備，看到破損電線就停止使用並告知大人。',[
 ['手還濕著，吹風機掉進水裡怎麼辦？','遠離水面，立即找大人處理','趕快伸手撈起','水可能導電，請遠離。'],
 ['電線外皮破損露出銅線呢？','停止使用，通知大人','抓著銅線試試看','裸露導線可能使人觸電。']])
quiz('家庭電力管理員','判斷過載與節電。','多台大功率電器共用延長線容易過熱。離開時關閉不用的設備能節電。',[
 ['延長線已接電暖器，還能加電鍋嗎？','不要再接，請大人確認負載','還有空插孔就可以','空插孔數量無法表示可承受的電流。'],
 ['最後離開教室時怎麼做？','關掉不用的燈和風扇','讓風扇繼續吹，降低空教室溫度','風扇讓空氣流動，無人時繼續運轉仍會耗電。']])
quiz('能量去哪了','追蹤電的來源和用途。','太陽能板將光能轉為電能，馬達將電能轉為動能，也會產生熱。',[
 ['太陽能板靠什麼發電？','光照','風吹','風力發電機才依靠風吹動葉片。'],
 ['風扇轉動時主要發生哪種轉換？','電能轉成動能','動能轉成電能','電池供應電能，馬達帶動葉片。']])
quiz('磁鐵尋寶','判斷磁極和材料。','磁鐵同極相斥、異極相吸。鐵容易被吸引，並非所有金屬都能被吸起。',[
 ['兩個 N 極靠近會怎樣？','互相推開','互相吸引','試想 N 和 S 才是不同磁極。'],
 ['磁鐵能從銅片和鐵釘中挑出哪個？','鐵釘','銅片','能導電和能被磁鐵吸引是不同性質。']])
quiz('科學展決賽','設計公平實驗。','只改一項條件，重複測量並記錄結果，才方便比較。',[
 ['要比較燈泡串聯和並聯的亮度，怎麼做？','同一電池、相同燈泡，只改接法','換接法時也換電池數量','同時改兩項，難以分辨是哪一項造成差異。'],
 ['吊車兩次吸起的數量不同怎麼辦？','在相同條件下多測幾次並記錄','只記最好的一次','只選最好的一次，無法代表平常的表現。']])
const extraTitles=['燈泡接點','破損的電線','離開教室','風扇的能量','磁鐵選材','實驗紀錄']
extra.forEach((q,i)=>single(extraTitles[i],q))
const FREE=jobs.length
jobs.push(sandbox)
const action=document.createElement('button')
action.id='labAction';action.textContent='開始挑戰'
action.onclick=()=>missions[level-6].activity()
$('hint').before(action)
function openMap(){
 const chapters={0:'電路入門',3:'燈泡與馬達',6:'維修與電池',11:'開關設計',13:'電與磁',17:'生活與探究',23:'生活應用'}
 panel('任務地圖　★ '+stars.length+' / '+FREE,jobs.slice(0,FREE).map(([t],i)=>[(stars.includes(i)?'★ ':'☆ ')+(i+1)+'. '+t,()=>go(i)]))
 Array.from($('levels').children).forEach((b,i)=>{
 if(chapters[i]){const h=document.createElement('h3');h.textContent=chapters[i];b.before(h)}
 if(stars.includes(i))b.classList.add('done')
 if(level===i)b.classList.add('current')
 })
 $('levels').querySelector('.current')?.scrollIntoView({block:'center'})
}
