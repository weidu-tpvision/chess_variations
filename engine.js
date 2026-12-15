const modes = {
 classic:['Classique','8 × 8','Les règles habituelles des échecs. Mettez le roi adverse échec et mat pour gagner.','RNBQKBNR',8],
 lose:['Qui perd gagne','8 × 8','Débarrassez-vous de toutes vos pièces ou retrouvez-vous sans coup possible. Toute prise disponible est obligatoire. Le roi est une pièce ordinaire, sans roque.','RNBQKBNR',8],
 fusion:['Fusion','8 × 8','Déplacez une pièce sur une autre de votre couleur pour réunir leurs mouvements. Seules deux pièces simples peuvent fusionner, hors pions et rois. Le but reste le mat.','RNBQKBNR',8],
 mini:['Mini-échecs','6 × 6','Deux tours, un cavalier, un fou, une dame et un roi par camp, avec six pions. Jouez jusqu’au mat, sans roque ni double pas du pion.','RNQKBR',6],
 maxi:['Grand échiquier','10 × 10','Chaque camp gagne un cavalier, un fou et deux pions. Le roque déplace toujours le roi de deux cases vers la tour. Visez le mat.','RNBBQKBNNR',10],
 wing:['Aile roi','4 × 8','Seules les colonnes e à h restent en jeu. Le petit roque reste possible. Mettez le roi adverse échec et mat.','KBNR',8],
 holes:['Cases fragiles','8 × 8','Chaque arrivée compte, blancs et noirs confondus. À la troisième, la case disparaît avec la pièce. Les trous bloquent les lignes. Le roi ne peut pas tomber. Gagnez par mat.','RNBQKBNR',8]
}
const other=c=>c==='w'?'b':'w'
function initial(mode){
 const [,,,row,h]=modes[mode], w=row.length
 const b=Array(w*h).fill(null)
 for(let x=0;x<w;x++)for(const c of ['w','b']){
  b[(c==='w'?h-1:0)*w+x]={c,t:row[x]}
  b[(c==='w'?h-2:1)*w+x]={c,t:'P'}
 }
 return {mode,b,w,h,turn:'w',vis:Array(b.length).fill(0),ep:-1,quiet:0}
}
function square(s,i){return 'abcdefghij'[i%s.w+(s.mode==='wing'?4:0)]+(s.h-Math.floor(i/s.w))}
function pseudo(s,i,attack=false){
 const {w,h,b,mode,vis}=s,p=b[i],x=i%w,y=Math.floor(i/w),out=[]
 const at=(a,d)=>a<0||a>=w||d<0||d>=h?-1:d*w+a
 function add(j,extra={}){
  if(j<0||vis[j]>=3)return false
  let q=b[j]
  if(attack){out.push({j});return !q}
  if(p.t==='K'&&vis[j]===2)return false
  if(q?.c===p.c){
   if(mode==='fusion'&&p.t.length===1&&q.t.length===1&&!/[PK]/.test(p.t+q.t))out.push({i,j,fuse:true})
  }else if(q?.t!=='K'||mode==='lose')out.push({i,j,capture:!!q,...extra})
  return !q
 }
 if(p.t==='P'){
  let d=p.c==='w'?-1:1, j=at(x,y+d)
  if(!attack&&j>=0&&!b[j]&&add(j)&&mode!=='mini'&&y===(d>0?1:h-2)){
    let k=at(x,y+2*d)
    if(!b[k]&&vis[k]!==2)add(k,{ep:j})
    else if(!b[k])add(k)
  }
  for(let a of [-1,1]){
   let k=at(x+a,y+d)
   if(attack||b[k])add(k)
   else if(k>=0&&k===s.ep)add(k,{take:k-d*w,capture:true})
  }
  for(let m of out)if((y+d===0||y+d===h-1)&&vis[m.j]<2)m.promote=true
  return out
 }
 for(let a=-2;a<=2;a++)for(let d=-2;d<=2;d++){
  if(!a&&!d)continue
  if(Math.abs(a*d)===2&&p.t.includes('N'))add(at(x+a,y+d))
  if(Math.max(Math.abs(a),Math.abs(d))!==1)continue
  if(p.t==='K')add(at(x+a,y+d))
  else if(p.t.includes('Q')||p.t.includes(a*d?'B':'R')){
    for(let n=1;add(at(x+n*a,y+n*d));n++){}
  }
 }
 if(!attack&&p.t==='K'&&!p.moved&&!['lose','mini'].includes(mode)&&!checked(s,p.c)){
  for(let d of [-1,1]){
   const r=at(d<0?0:w-1,y),q=b[r]
   if(q?.t!=='R'||q.c!==p.c||q.moved||Math.abs(r-i)<3)continue
   let ok=true
   for(let k=i+d;k!==r;k+=d)if(b[k]||vis[k]>=3)ok=false
   if(ok&&vis[i+d]<2&&!checked(play(s,{i,j:i+d}),p.c))add(i+2*d,{rook:r})
  }
 }
 return out
}
function checked(s,c){
 if(s.mode==='lose')return false
 let king=s.b.findIndex(p=>p?.c===c&&p.t==='K')
 return s.b.some((p,i)=>p&&p.c!==c&&pseudo(s,i,true).some(m=>m.j===king))
}
function play(s,m){
 const {i,j,rook}=m,b=s.b.slice(),vis=s.vis.slice(),p=b[i]
 function land(k,q){b[k]=s.mode==='holes'&&++vis[k]===3?null:{...q,moved:true}}
 land(j,{c:p.c,t:m.fuse?p.t+b[j].t:m.promote?m.choice||'Q':p.t})
 b[i]=null
 if(m.take!=null)b[m.take]=null
 if(rook!=null){land((i+j)/2,b[rook]);b[rook]=null}
 return {...s,b,vis,turn:other(s.turn),ep:m.ep??-1,quiet:p.t==='P'||m.capture||m.fuse||!b[j]?0:s.quiet+1}
}
function legal(s){
 let list=[]
 s.b.forEach((p,i)=>{if(p?.c===s.turn)list.push(...pseudo(s,i))})
 if(s.mode==='lose')return list.some(m=>m.capture)?list.filter(m=>m.capture):list
 return list.filter(m=>!checked(play(s,m),s.turn))
}
function result(s,moves){
 if(!moves.length)return s.mode==='lose'?s.turn:checked(s,s.turn)?other(s.turn):'draw'
 if(s.quiet>=100||s.mode!=='lose'&&s.b.every(p=>!p||p.t==='K'))return 'draw'
}
if(typeof module!=='undefined')module.exports={initial,legal,play,checked,result,modes,square}
