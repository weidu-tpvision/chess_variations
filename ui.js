const $=q=>document.querySelector(q)
const paths={
 classic:'M3 3h18v18H3z M9 3v18m6-18v18M3 9h18M3 15h18',
 lose:'M8 3h8v6a4 4 0 0 1-8 0zM8 5H3q0 6 6 6m7-6h5q0 6-6 6m-3 2v5m-5 2h10',
 fusion:'M5 21v-4c0-6 14-4 14-12M5 5c0 8 14 6 14 12v4M2 7l3-4 3 4m8 0 3-4 3 4',
 mini:'M3 9h6V3m12 6h-6V3M3 15h6v6m12-6h-6v6',
 maxi:'M3 9V3h6m12 6V3h-6M3 15v6h6m12-6v6h-6M3 3l6 6m6 6 6 6M3 21l6-6m6-6 6-6',
 wing:'M3 4h18v16H3zM12 4v16m4-16v16m-4-10h9m-9 5h9',
 holes:'M10 3H3v18h18V3h-6l-4 7 4 2-5 6',
 plus:'M12 4v16M4 12h16',book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 time:'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l4 2',
 undo:'M9 5l-6 6 6 6M3 11h11q7 0 7 8',flip:'M3 7h17l-4-4M21 17H4l4 4'}
const icon=k=>'<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const shapes={
 P:'M13 38Q13 32 19 27L18 22A8 8 0 1 1 30 22L29 27Q35 32 35 38Z M17 26H31',
 R:'M12 38L15 20L10 16V7H16V12H21V7H27V12H32V7H38V16L33 20L36 38Z M15 20H33M14 33H34',
 N:'M10 38Q11 32 20 25L22 20L12 26L6 22L15 10L14 4L21 8L26 4L27 9Q39 14 37 38Z M29 14Q35 20 33 31 M17 15L19 14',
 B:'M12 38Q20 31 18 27Q7 20 24 6Q41 20 30 27Q28 31 36 38Z M17 27H31M27 10L22 18 M24 6V4',
 Q:'M14 37L6 13L16 22L15 10L22 21L24 6L27 21L34 10L32 22L42 13L34 37Z M13 30Q24 27 35 30M14 34Q24 31 34 34',
 K:'M24 3V13M19 7H29 M13 37L12 29C-1 13 17 10 21 19Q18 12 24 12Q30 12 27 19C31 10 49 13 36 29L35 37Z M12 29Q24 25 36 29M13 33Q24 29 35 33M21 19L24 26L27 19'}
function piece({t,c},cls=''){
 let white=c==='w'
 return `<svg class="${cls}" viewBox="0 0 48 48" fill="${white?'#fffdf5':'#202832'}" stroke="#101822" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${shapes[t[0]]}"/><path d="M11 37H37L40 42H8Z"/>${white?'':'<path d="M13 37H35" stroke="#85929d" stroke-width="1.4"/>'}</svg>`
}
const notation=t=>lang==='en'?t:tr.names[t][0]
let s,options,end,selected=-1,stack=[],flipped=false,bot=false,timer
$('#logo').innerHTML=piece({t:'N',c:'b'})
function translate(){
 document.documentElement.lang=lang
 document.title=tr.brand+' Lab'
 $('#brandName').textContent=tr.brand
 $('.languages').setAttribute('aria-label',tr.language)
 for(const btn of document.querySelectorAll('.languages button'))btn.setAttribute('aria-pressed',String(btn.lang===lang))
 $('h3').textContent=tr.modes
 $('.foot').textContent='♙  '+tr.offline
 menu.setAttribute('aria-label',tr.menu)
 for(const [id,key] of Object.entries({restart:'plus',rulesTitle:'book',moveTitle:'time',undo:'undo',flip:'flip',local:null,bot:null})){
  $('#'+id).innerHTML=(key?icon(key):'')+tr[id]
 }
 for(const opt of menu.options){
  opt.text=tr.variants[opt.value][0]
  $('#'+opt.value).innerHTML=icon(opt.value)+opt.text
 }
}
function showVariant(mode){
 const [title,rules]=tr.variants[mode]
 $('h1').innerHTML=title+'<small>'+modes[mode][1]+'</small>'
 $('p').textContent=rules
 $('#legend').textContent=tr.legend[mode]||''
}
function ask(title,choices){
 const dialog=$('dialog')
 $('dialog h2').textContent=title
 $('dialog div').replaceChildren()
 choices.forEach(([label,action],index)=>{
  const btn=document.createElement('button')
  btn.textContent=label
  if(action&&(index>0||choices.length!==2))btn.className='primary'
  btn.onclick=()=>{dialog.close();action?.()}
  $('dialog div').append(btn)
 })
 dialog.showModal()
}
function confirmReset(mode,computer){
 const go=()=>{exitRoom();start(mode,computer)}
 if(room)return ask(netText().leave,[[netText().cancel],[netText().ok,go]])
 if(stack.length&&!end)ask(tr.replace,[[lang==='fr'?tr.undo:'Cancel'],[tr.reset,go]])
 else go()
}
function start(mode,computer){
 clearTimeout(timer)
 menu.value=mode;bot=computer;s=initial(mode);stack=[];flipped=false
 showVariant(mode)
 document.querySelectorAll('nav button,.tabs button').forEach(el=>el.classList.toggle('active',[mode,bot?'bot':'local'].includes(el.id)))
 update()
}
function update(){
 selected=-1
 options=legal(s);end=result(s,options)
 render()
 if(!end&&bot&&s.turn==='b')timer=setTimeout(computerMove,400)
}
function render(){
 const c=s.turn,check=checked(s,c),{side}=tr
 const message=bot&&c==='b'?tr.thinking:tr.turn(side[c])
 const warning=check?tr.check:s.mode==='lose'&&options[0]?.capture?tr.required:''
 $('#status').innerHTML=end
  ?end==='draw'?tr.draw:side[end]+tr.won+(check?tr.mate:'')
  :'<span class="dot '+c+'"></span>'+message+warning
 for(const pos of ['top','bottom']){
  const color=(pos==='bottom')!==flipped?'w':'b'
  $('#'+pos).className='player'+(!end&&c===color?' active':'')
  $('#'+pos).innerHTML='<span class="avatar">'+piece({c:color,t:'K'})+'</span>'+side[color]+(room?.color?' · '+(color===room.color?tr.you:netText().friend):bot?' · '+(color==='b'?tr.bot:tr.you):'')
 }
 renderRoom()
 const log=$('#moves')
 log.innerHTML=stack.length?stack.map((entry,i)=>i%2?'':`<div><span>${i/2+1}.</span>${moveLabel(entry)}<strong>${moveLabel(stack[i+1])}</strong></div>`).join(''):'<em>'+tr.empty+'</em>'
 log.scrollTop=log.scrollHeight
 draw()
}
function draw(){
 const board=$('#board'),last=stack.at(-1)?.m,check=checked(s,s.turn)
 board.style.gridTemplateColumns='repeat('+s.w+',1fr)'
 board.style.width=Math.min(100,100*s.w/s.h)+'%'
 board.style.margin='auto'
 board.replaceChildren()
 for(let n=0;n<s.b.length;n++){
  let i=flipped?s.b.length-1-n:n,p=s.b[i],sq=square(s,i),btn=document.createElement('button')
  let move=options.find(m=>m.i===selected&&m.j===i)
  btn.className=['cell',(i%s.w+Math.floor(i/s.w))%2?'dark':'',p?'occupied':'',last&&[last.i,last.j].includes(i)?'last':'',selected===i?'selected':'',move?'target':'',move?.fuse?'fuse':'',s.vis[i]===3?'hole':'',check&&p?.c===s.turn&&p.t==='K'?'check':''].join(' ')
  let label=sq+' '+(p?tr.side[p.c]+' '+[...p.t].map(t=>tr.names[t]).join(' + '):s.vis[i]===3?tr.hole:'')
  btn.setAttribute('aria-label',label.trim())
  btn.title=label
  btn.innerHTML=(p?piece(p,'piece'):'')+(n%s.w===0?'<i>'+sq.slice(1)+'</i>':'')+(n>=s.b.length-s.w?'<b>'+sq[0]+'</b>':'')+(s.vis[i]%3?'<span class="count">'+s.vis[i]+'</span>':'')+(p?.t.length>1?'<span class="badge">+'+notation(p.t[1])+'</span>':'')
  btn.onclick=()=>{
   if(end||bot&&s.turn==='b'||room&&(!room.ready||room.busy||room.notice||s.turn!==room.color))return
   if(move?.promote)ask(tr.promotion,[...'QRBN'].map(t=>[tr.names[t],()=>commit({...move,choice:t})]))
   else if(move)commit(move)
   else {selected=selected!==i&&options.some(m=>m.i===i)?i:-1;draw()}
  }
  board.append(btn)
 }
}
function commit(m){
 if(room)return syncRoom('move',m)
 applyMove(m)
 update()
}
function applyMove(m){
 const next=play(s,m)
 stack.push({s,m,fell:!next.b[m.j]});s=next
}
function moveLabel(entry){
 if(!entry)return ''
 const {s,m,fell}=entry
 return square(s,m.i)+(m.fuse?'+':m.capture?'×':'–')+square(s,m.j)+(m.promote?'='+notation(m.choice||'Q'):fell?' ↓':'')
}
function computerMove(){
 const value=p=>p?[...p.t].reduce((a,t)=>a+({P:1,N:3,B:3,R:5,Q:9,K:4})[t],0):0
 const score=b=>b.reduce((a,p)=>a+value(p)*(p?.c==='b'?1:-1),0)*(s.mode==='lose'?-1:1)
 let best=-Infinity,pick
 for(let m of options){
  let next=play(s,m),replies=legal(next),win=result(next,replies)
  let v=win?win==='b'?999:win==='draw'?0:-999:Math.min(...replies.map(r=>score(play(next,r).b)))
  v+=Math.random()*.4
  if(v>best){best=v;pick=m}
 }
 commit(pick)
}
$('#flip').onclick=()=>{flipped=!flipped;updatePlayers()}
function updatePlayers(){clearTimeout(timer);update()}
$('#undo').onclick=()=>{
 clearTimeout(timer)
 s=stack.pop().s
 if(bot&&s.turn==='b')s=stack.pop().s
 update()
}
$('#restart').onclick=()=>confirmReset(s.mode,bot)
$('#local').onclick=()=>(bot||room)&&confirmReset(s.mode,false)
$('#bot').onclick=()=>!bot&&confirmReset(s.mode,true)


const menu=document.createElement('select')
for(const key of Object.keys(modes)){
 menu.add(new Option('',key))
 const btn=document.createElement('button')
 btn.id=key
 btn.onclick=()=>{if(key!==s.mode)confirmReset(key,bot)}
 $('nav').append(btn)
}
for(const btn of document.querySelectorAll('.languages button'))btn.onclick=()=>{
 lang=btn.lang
 tr=translations[lang]
 try{localStorage.setItem('chessLab.language',lang)}catch{}
 translate()
 showVariant(s.mode)
 render()
}
translate()
menu.onchange=()=>{
 const key=menu.value
 menu.value=s.mode
 confirmReset(key,bot)
}
$('aside').append(menu)
start('classic',false)
setupOnline()
