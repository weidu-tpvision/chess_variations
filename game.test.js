const assert=require('node:assert/strict')
const game=require('./game')
const {initial,legal,modes}=require('./engine')
const data=new Map()
const store={
 async read(id){return structuredClone(data.get(id))},
 async write(id,room,etag){
  if(data.get(id)?.etag!==etag)throw Object.assign(Error(),{status:409})
  data.set(id,{room,etag:(etag||0)+1})
 }
}
async function test(){
 for(const mode in modes){
  const w='a'.repeat(32),b='b'.repeat(32),guest='c'.repeat(32)
  const {id}=await game(store,{action:'create',mode,token:w})
  const request=(token,action,move,ply=0)=>game(store,{token,id,action,move,ply})
  const m=legal(initial(mode))[0]
  await assert.rejects(request(w,'move',m),{status:409})
  const joins=await Promise.allSettled([request(b,'join'),request(guest,'join')])
  assert.equal(joins[0].value.color,'b')
  assert.equal(joins[1].reason.status,409)
  await assert.rejects(request(guest,'join'),{status:403})
  await assert.rejects(request(guest,'sync'),{status:403})
  await assert.rejects(request(b,'move',m),{status:409})
  await assert.rejects(request(w,'move',{i:0,j:0}),{status:422})
  const first=await request(w,'move',{...m,choice:'bad',take:999})
  assert.deepEqual(first.moves,[m])
  assert.equal(first.w,undefined)
  assert.equal(first.b,undefined)
  assert.deepEqual((await request(b,'sync')).moves,first.moves)
  const reply=legal(data.get(id).room.state)[0]
  await assert.rejects(request(b,'move',reply),{status:409})
  await request(b,'move',reply,1)
  assert.equal((await request(w,'join')).moves.length,2)
 }
 console.log('Online game tests OK')
}
test().catch(err=>{console.error(err);process.exitCode=1})
