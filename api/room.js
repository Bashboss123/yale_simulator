// Short-lived WebRTC handshake only. Movement goes between the two browsers.
const {randomBytes}=require('node:crypto');
module.exports=async function room(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).end();
 if(req.headers['sec-fetch-site']==='cross-site'||!req.headers['content-type']?.startsWith('application/json'))return res.status(403).end();
 const {action,code,sdp}=req.body||{};
 if(!['host','join','reply','poll'].includes(action))return res.status(400).end();
 if(action!=='host'&&!/^[A-F0-9]{12}$/.test(code)||typeof code==='object')return res.status(400).end();
 if(['host','reply'].includes(action)&&(typeof sdp!=='string'||sdp.length>16000||!sdp.startsWith('v=0')||!/^m=application /m.test(sdp)||/^m=(audio|video) /m.test(sdp)))return res.status(400).end();
 try{
  const {getCache}=await import('@vercel/functions');
  const cache=getCache({namespace:'campus-duo-v1'});
  const id=action==='host'?randomBytes(6).toString('hex').toUpperCase():code;
  const send=data=>res.status(200).json(data);
  if(action==='host'){
   await cache.set(id,{sdp,until:Date.now()+120000},{ttl:120});return send({code:id})
  }
  const offer=await cache.get(id);
  if(!offer||Date.now()>offer.until)return res.status(404).end();
  const reply=await cache.get(id+'-reply');
  if(action==='poll')return send({sdp:reply?.sdp||null});
  if(reply)return res.status(409).end();
  if(action==='join')return send({sdp:offer.sdp});
  await cache.set(id+'-reply',{sdp},{ttl:120});return send({ok:true})
 }catch{return res.status(503).end()}
}
