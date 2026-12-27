const contextTools=$('contextTools')
let selectedItem=null
function dismissTools(clear=false){
 contextTools.hidden=true
 if(clear){
  if(selectedItem?.node.isConnected&&$('msg').textContent.startsWith('已選取'))tell(selectedItem.message)
  selectedItem?.node.classList.remove('selected')
  selectedItem=null
 }
}
document.addEventListener('pointerdown',e=>{
 if(!contextTools.contains(e.target))dismissTools(true)
},true)
window.addEventListener('scroll',()=>dismissTools(),true)
window.addEventListener('resize',()=>dismissTools(true))
board.addEventListener('contextmenu',e=>{
 e.preventDefault()
 if(drag)return
 const target=e.target.closest('[data-part],[data-pin],[data-wire]')
 if(!target)return
 dismissTools(true)
 const wire=target.hasAttribute('data-wire')
 const i=wire?+target.dataset.wire:target.hasAttribute('data-pin')?Math.floor(+target.dataset.pin/2):+target.dataset.part
 const node=wire?target:board.querySelector('[data-part="'+i+'"]')
 selectedItem={wire,i,node,message:$('msg').textContent}
 node.classList.add('selected')
 for(const button of contextTools.querySelectorAll('button'))button.disabled=!wire&&level!==FREE&&button.dataset.command!=='select'
 contextTools.hidden=false
 contextTools.style.left=Math.max(4,Math.min(e.clientX,innerWidth-contextTools.offsetWidth-6))+'px'
 contextTools.style.top=Math.max(4,Math.min(e.clientY,innerHeight-contextTools.offsetHeight-6))+'px'
 contextTools.querySelector('button').focus({preventScroll:true})
})
function applyCommand(command){
 if(!selectedItem?.node.isConnected)return dismissTools(true)
 const {wire,i}=selectedItem
 dismissTools(command!=='select')
 if(!wire&&level!==FREE)return tell('任務元件已鎖定，可移動，不能複製或刪除。')
 if(command==='select'){
  contextTools.querySelector('button').blur()
  tell('已選取'+(wire?'電線':names[P[i].k])+'。按 Delete 刪除、Ctrl+C 複製，或 Esc 取消。')
 }else if(command==='delete'){
  if(!wire)return changePart(i,'remove')
  save();W.splice(i,1);edit('已拆下電線。可按「上一步」復原。')
 }else if(command==='copy'){
  if(!wire){
   const part=P[i]
   return addPart(part.k,part.x,part.y,part)
  }
  if(pick<0)previousMessage=$('msg').textContent
  pick=W[i][0];draw()
  tell('從閃亮的接點複製一條支線。點另一個接點完成，按 Esc 取消。')
 }
}
contextTools.onclick=e=>{
 if(e.target.dataset.command)applyCommand(e.target.dataset.command)
}
document.addEventListener('keydown',e=>{
 if($('panel').open||drag)return
 if(e.key==='Escape'){
  dismissTools(true)
  if(pick>=0){pick=-1;tell(previousMessage);draw()}
  return
 }
 if(!selectedItem?.node.isConnected||e.repeat)return
 if(e.key==='Delete')applyCommand('delete')
 else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='c'&&!window.getSelection().toString()){
  e.preventDefault();applyCommand('copy')
 }
})
