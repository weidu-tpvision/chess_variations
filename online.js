const networkText={
 fr:{invite:'Inviter un ami en ligne',copy:'Copier le lien',copied:'Lien copié !',waiting:'Partagez ce lien pour inviter les Noirs.',online:'Partie en ligne',join:'Rejoindre avec les Noirs',leave:'Quitter la partie en ligne ?',cancel:'Annuler',ok:'Quitter',connecting:'Connexion…',retry:'Connexion interrompue. Nouvelle tentative…',full:'Les deux places sont prises.',missing:'Invitation expirée ou inconnue.',failure:'Connexion impossible. Réessayez.',friend:'Adversaire',sending:'Envoi…',back:'Retour',local:'Même écran'},
 en:{invite:'Invite a friend online',copy:'Copy invite link',copied:'Link copied!',waiting:'Share this link to invite Black.',online:'Online game',join:'Join as Black',leave:'Leave the online game?',cancel:'Cancel',ok:'Leave',connecting:'Connecting…',retry:'Connection lost. Retrying…',full:'Both seats are taken.',missing:'Invitation expired or unknown.',failure:'Could not connect. Please try again.',friend:'Opponent',sending:'Sending…',back:'Back',local:'Same device'}
}
const netText=()=>networkText[lang]
let room=null
function exitRoom(){
 if(!room)return
 clearTimeout(room.poll)
 room=null
 history.replaceState(null,'',location.pathname+location.search)
}
function renderRoom(){
 const t=netText()
 const online=!!room
 const waiting=online&&room.id&&room.color==='w'&&!room.ready
 $('#online').hidden=location.protocol==='file:'||online
 $('#online').textContent='↗  '+t.invite
 $('#invitation').hidden=!waiting
 $('#roomInfo').textContent=!room?'':t[room.notice]||(waiting?t.waiting:room.color?t.online+' · '+tr.side[room.color]:t.connecting)
 $('#inviteLink').value=waiting?location.href:''
 $('#copy').textContent=room?.copied?t.copied:t.copy
 $('.foot').textContent='♙  '+(online?t.online:tr.offline)
 $('#local').textContent=t.local
 $('#local').classList.toggle('active',!bot&&!room)
 $('#undo').disabled=online||!stack.length
 $('#restart').innerHTML=online?t.ok:icon('plus')+tr.restart
 if(online&&!room.ready)$('#status').textContent=''
}
function beginRoom(id){
 clearTimeout(timer)
 const token=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')
 let saved
 try{if(id)saved=localStorage.getItem('seat:'+id)}catch{}
 room={token:saved||token,id,ready:false,notice:'connecting'}
 start(s.mode,false)
 syncRoom(id?'join':'create')
}
async function syncRoom(action,move){
 const r=room
 if(!r||r.busy)return
 clearTimeout(r.poll)
 r.busy=true
 if(move){r.notice='sending';renderRoom()}
 try{
  const res=await fetch('/api/game',{
   method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({action,id:r.id,token:r.token,mode:s.mode,ply:stack.length,move}),
   signal:AbortSignal.timeout(12000)
  })
  if(room!==r)return
  if(!res.ok){
   if(res.status===409&&r.color){r.notice='retry';return}
   if(res.status>=500&&r.color)throw Error()
   return roomError(res.status)
  }
  const data=await res.json()
  if(room!==r)return
  if(!r.color){
   r.color=data.color
   r.id=data.id
   history.replaceState(null,'','#game='+r.id)
   try{localStorage.setItem('seat:'+r.id,r.token)}catch{}
   start(data.mode,false)
   flipped=r.color==='b'
  }
  r.ready=data.ready
  r.notice=''
  for(const m of data.moves.slice(stack.length))applyMove(m)
  update()
 }catch{
  if(room!==r)return
  if(!r.color)return roomError()
  r.notice='retry'
 }finally{
  r.busy=false
  if(room===r){
   renderRoom()
   if(!end&&(r.notice||!r.ready||s.turn!==r.color)){
    r.poll=setTimeout(()=>syncRoom('sync'),r.notice?5000:document.hidden?12000:2500)
   }
  }
 }
}
function roomError(code){
 const t=netText()
 exitRoom()
 start(s.mode,false)
 ask(code===403?t.full:code===404?t.missing:t.failure,[[t.back]])
}
function setupOnline(){
 $('#online').onclick=()=>{
  const go=()=>beginRoom()
  if(stack.length&&!end)ask(tr.replace,[[netText().cancel],[netText().invite,go]])
  else go()
 }
 $('#copy').onclick=async()=>{
  const r=room
  try{
   await navigator.clipboard.writeText($('#inviteLink').value)
   r.copied=true;renderRoom()
   setTimeout(()=>{r.copied=false;renderRoom()},2200)
  }catch{$('#inviteLink').select()}
 }
 $('#inviteLink').onclick=()=>$('#inviteLink').select()
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&room&&!end&&(!room.ready||room.notice||s.turn!==room.color))syncRoom('sync')
 })
 const id=location.hash.match(/^#game=([a-f0-9]{32})$/)?.[1]
 if(!id||location.protocol==='file:')return
 let saved
 try{saved=localStorage.getItem('seat:'+id)}catch{}
 if(saved)beginRoom(id)
 else {
  const t=netText()
  ask(t.online,[[t.cancel,()=>history.replaceState(null,'',location.pathname)],[t.join,()=>beginRoom(id)]])
 }
}
