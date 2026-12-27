// A random bearer code stays on this device unless the player shares it.
;(()=>{
 const button=$('cloud'),key='glow-save-v1'
 let record,timer,busy=false,paused=false,revision=0
 try{record=JSON.parse(localStorage.getItem(key))}catch{}
 function snapshot(){return JSON.stringify({level,H,stars,P,W,win})}
 function restore(data){
  stars=[...new Set(data.stars)]
  go(data.level)
  P=data.P.map(p=>({...p,y:Math.max(90,Math.min(H-85,p.y*H/data.H))}))
  W=data.W;win=data.win
  if(win)tell(level>=6?missions[level-6].lesson:'本關已完成，可以前往下一關。','happy')
  draw()
 }
 if(record?.state)restore(JSON.parse(record.state))
 else record={code:crypto.randomUUID().replaceAll('-',''),state:snapshot(),dirty:stars.length>0}
 function persist(){
  try{localStorage.setItem(key,JSON.stringify(record));localStorage.setItem('glow-stars',JSON.stringify(stars))}
  catch{button.textContent='本機儲存失敗'}
 }
 function status(text){button.textContent=text}
 function capture(){
  if(paused||drag)return
  const state=snapshot()
  if(state===record.state)return
  record.state=state;record.dirty=true;revision++;persist()
  status('待同步');clearTimeout(timer);timer=setTimeout(upload,1300)
 }
 async function request(code,state){
  const r=await fetch('/api/progress',{method:state?'POST':'GET',headers:{'x-save-code':code,'Content-Type':'application/json'},body:state,keepalive:!!state,cache:'no-store',signal:AbortSignal.timeout(10000)})
  if(!r.ok)throw Error(r.status===404?'找不到這組存檔碼。':'雲端暫時無法連線。')
  return r.json()
 }
 async function upload(){
  if(busy||paused||!record.dirty)return
  const rev=revision
  busy=true;status('同步中…')
  try{
   await request(record.code,record.state)
   if(rev===revision){record.dirty=false;record.remote=true;persist();status('已同步')}
  }catch{status('本機存檔')}
  finally{busy=false;if(rev!==revision)upload()}
 }
 async function load(code,manual){
  if(busy)return
  const rev=revision
  busy=true;status('讀取中…')
  try{
   const data=await request(code)
   if(revision!==rev||record.dirty)return
   if(manual&&!confirm('載入後將切換至這份存檔。請先保留目前的私人碼。'))return
   paused=true
   restore(data)
   record={code,state:snapshot(),dirty:false,remote:true}
   persist();status('已同步')
  }catch(e){
   status('本機存檔')
   if(manual)alert(e.message)
  }finally{paused=false;busy=false;if(record.dirty)upload();else if(button.textContent==='讀取中…')status('存檔')}
 }
 button.onclick=()=>{
  panel('私人存檔',[
   ['顯示我的存檔碼',()=>prompt('請保密。持有此碼即可讀寫你的進度。',record.code)],
   ['立即存檔',()=>{record.dirty=true;persist();upload()}],
   ['輸入存檔碼',async()=>{
    if(busy||record.dirty){await upload();if(busy||record.dirty)return alert('請等目前進度同步完成再切換。')}
    const code=prompt('輸入 32 位私人存檔碼')?.trim().toLowerCase()
    if(!code)return
    if(!/^[a-f0-9]{32}$/.test(code))return alert('存檔碼格式不正確。')
    load(code,true)
   }]
  ])
  const p=document.createElement('p')
  p.textContent='自動儲存星星、關卡和接線。換裝置前請保留存檔碼，確認已同步後再切換。重新進入時電路會先斷電。'
  $('levels').prepend(p)
 }
 new MutationObserver(capture).observe(board,{childList:true})
 window.addEventListener('online',upload)
 window.addEventListener('pagehide',()=>{capture();upload()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden){capture();upload()}})
 const existing=record.remote
 persist()
 if(record.dirty)upload()
 else if(existing)load(record.code,false)
})()
