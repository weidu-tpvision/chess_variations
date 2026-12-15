const {initial,legal,play,result,square,checked}=require('./engine')
const assert=require('node:assert/strict')
function move(s,from,to){
 const m=legal(s).find(({i,j})=>square(s,i)===from&&square(s,j)===to)
 assert.ok(m,from+to)
 return play(s,m)
}
function sequence(mode,line){
 return line.split(' ').reduce((s,p)=>move(s,p.slice(0,2),p.slice(2)),initial(mode))
}
function perft(s,d){
 return d===0?1:legal(s).reduce((a,m)=>a+perft(play(s,m),d-1),0)
}
assert.equal(perft(initial('classic'),3),8902)
let mate=sequence('classic','f2f3 e7e5 g2g4 d8h4')
assert.equal(result(mate,legal(mate)),'b')
let ep=sequence('classic','e2e4 a7a6 e4e5 d7d5 e5d6')
assert.equal(ep.b[27],null)
let castle=sequence('wing','g1f3 g8f6 e2e4 e7e5 f1e2 f8e7 e1g1')
assert.equal(castle.b[29].t,'R')
let lose=sequence('lose','e2e4 d7d5')
assert.ok(legal(lose).length&&legal(lose).every(m=>m.capture))
let fusion=sequence('fusion','a1b1 e7e5')
assert.equal(fusion.b[57].t,'RN')
assert.ok(legal(fusion).some(m=>m.i===57&&m.j===56))
assert.ok(legal(fusion).some(m=>m.i===57&&m.j===42))
let holes=sequence('holes','g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8 g1f3')
assert.equal(holes.vis[45],3)
assert.equal(holes.b[45],null)
assert.ok(!legal(holes).some(m=>m.j===45))
assert.equal(initial('maxi').b.length,100)
assert.equal(initial('mini').b.length,36)
console.log('Tests OK')
