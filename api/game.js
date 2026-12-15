const {head,get,put,BlobNotFoundError,BlobPreconditionFailedError}=require('@vercel/blob')
const game=require('../game')
const store={
 async read(id,writing){
  // Read the origin version before the body so a concurrent write can only cause a conflict.
  const version=writing?await head('games/'+id+'.json'):null
  const data=await get('games/'+id+'.json',{access:'private',useCache:false})
  if(!data)return null
  return {room:await new Response(data.stream).json(),etag:version?.etag}
 },
 async write(id,room,etag){
  await put('games/'+id+'.json',JSON.stringify(room),{
   access:'private',addRandomSuffix:false,contentType:'application/json',ttlDays:1,
   ...(etag?{allowOverwrite:true,ifMatch:etag}:{})
  })
 }
}
module.exports=async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store')
 if(req.method!=='POST')return res.status(405).end()
 if(!req.headers['content-type']?.startsWith('application/json'))return res.status(415).end()
 try{
  const body=req.body
  if(JSON.stringify(body||{}).length>1024)return res.status(413).end()
  res.status(200).json(await game(store,body))
 }catch(err){
  const code=err instanceof BlobNotFoundError?404:err instanceof BlobPreconditionFailedError?409:err.status||503
  if(code===503)console.error('Game storage failed',err.name,err.message)
  res.status(code).json({error:code})
 }
}

