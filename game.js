const {randomBytes,createHash}=require('node:crypto')
const {initial,legal,play,result,modes}=require('./engine')
const valid=x=>typeof x==='string'&&/^[a-f0-9]{32}$/.test(x)
function reject(status){throw Object.assign(new Error('Invalid game request'),{status})}

module.exports=async function game(store,body){
 const {action,token,mode,move,ply}=body||{}
 if(!valid(token))reject(400)
 const seat=createHash('sha256').update(token).digest('hex')
 const creating=action==='create'
 const id=creating?randomBytes(16).toString('hex'):body.id
 if(!valid(id))reject(400)
 let room,etag,changed=false
 if(creating){
  if(typeof mode!=='string'||!Object.hasOwn(modes,mode))reject(400)
  room={w:seat,b:null,state:initial(mode),moves:[]}
  changed=true
 }else{
  const saved=await store.read(id,action==='join'||action==='move')
  if(!saved)reject(404)
  ;({room,etag}=saved)
  if(action==='join'&&!room.b&&room.w!==seat){
   room.b=seat
   changed=true
  }
 }
 const color=room.w===seat?'w':room.b===seat?'b':null
 if(!color)reject(403)
 if(action==='move'){
  const s=room.state
  if(!room.b||color!==s.turn||ply!==room.moves.length)reject(409)
  const list=legal(s)
  const m=list.find(m=>m.i===move?.i&&m.j===move?.j)
  if(!m||result(s,list))reject(422)
  if(m.promote){
   if(!['Q','R','B','N'].includes(move.choice))reject(422)
   m.choice=move.choice
  }
  room.state=play(s,m)
  room.moves.push(m)
  changed=true
 }else if(!['create','join','sync'].includes(action))reject(400)
 if(changed)await store.write(id,room,etag)
 return {id,color,mode:room.state.mode,ready:!!room.b,moves:room.moves}
}

