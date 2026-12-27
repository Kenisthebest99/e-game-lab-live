import {get,put} from '@vercel/blob'
import {createHash} from 'node:crypto'
const between=(n,max)=>Number.isInteger(n)&&n>=0&&n<max
function valid(s){
 return s&&between(s.level,30)&&[460,1050].includes(s.H)&&typeof s.win==='boolean'&&
 Array.isArray(s.stars)&&s.stars.length<=29&&s.stars.every(i=>between(i,29))&&
 Array.isArray(s.P)&&s.P.length<=24&&s.P.every(p=>p&&['cell','lamp','sw','fan','clip','rubber'].includes(p.k)&&
 Number.isFinite(p.x)&&p.x>=0&&p.x<=1000&&Number.isFinite(p.y)&&p.y>=0&&p.y<=s.H&&
 Object.keys(p).every(k=>['k','x','y','flip','on'].includes(k)))&&
 Array.isArray(s.W)&&s.W.length<=1128&&s.W.every(w=>Array.isArray(w)&&w.length===2&&w[0]!==w[1]&&w.every(i=>between(i,s.P.length*2)))
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store')
 const key=req.headers['x-save-code']
 if(!/^[a-f0-9]{32}$/.test(key||''))return res.status(401).end()
 const path='saves/'+createHash('sha256').update(key).digest('hex')+'.json'
 try{
  if(req.method==='GET'){
   const file=await get(path,{access:'private',useCache:false})
   if(!file)return res.status(404).end()
   return res.status(200).json(await new Response(file.stream).json())
  }
  if(req.method!=='POST')return res.status(405).end()
  const s=req.body
  if(!valid(s)||JSON.stringify(s).length>20000)return res.status(400).end()
  const {level,H,stars,P,W,win}=s
  await put(path,JSON.stringify({level,H,stars,P,W,win,updated:Date.now()}),{access:'private',allowOverwrite:true,addRandomSuffix:false,contentType:'application/json'})
  return res.status(200).json({ok:true})
 }catch{return res.status(503).json({error:'storage unavailable'})}
}
